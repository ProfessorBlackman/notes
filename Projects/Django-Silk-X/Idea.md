# Forking django-silk: yappi Integration & Improvement Plan

## Background & The Problem

django-silk is a profiling and inspection tool for Django that intercepts requests, SQL queries, and profiling data. Its Python profiling feature relies on `cProfile`, Python's built-in profiler.

**The core issue:** As of Python 3.12, `cProfile` cannot run concurrently. If two requests arrive simultaneously, silk will silently skip profiling the second request because `cProfile` is effectively a per-process singleton at the C level. The django-silk maintainers acknowledged this and patched it by gracefully skipping concurrent profiles, not actually solving the problem.

**The right fix:** Replace `cProfile` with `yappi`, a profiler written in C that is multithreading, asyncio, and gevent aware.

---

## Why yappi Solves It

- Completely written in C, minimal overhead
- Designed for long-running, multi-threaded applications
- Profiler can be started once globally; stats can be extracted per-thread at any time without stopping the profiler
- Per-thread stats are retrieved via `ctx_id`, mapping cleanly to concurrent Django requests
- `yappi.convert2pstats()` converts its output to `pstats`-compatible format, meaning silk's existing `.prof` storage, SnakeViz compatibility, and gprof2dot visualizations continue working unchanged

---

## Approach: Fork, Don't Rewrite

The changes needed to fix the core concurrency problem are **localized to 2–3 files** in the silk codebase. Everything else, models, SQL interception, cursor wrapping, the UI, stays untouched.

### Files to change

|File|What changes|
|---|---|
|`silk/profiling/profiler.py`|Replace `cProfile.Profile()` with yappi integration|
|`silk/middleware.py`|Adjust start/stop lifecycle to match yappi's global model|
|`silk/views/collector.py`|Extract per-request stats by `ctx_id` instead of from a per-request profiler instance|

### The mental model shift

silk's current design calls `enable()` / `disable()` per request, which matches cProfile's per-instance model.

yappi works differently, you start it **once globally** and extract stats per-thread at response time:

```python
import yappi
import threading

# Once at startup (e.g. AppConfig.ready())
yappi.start(builtins=False)

# At response time, extract stats for just this request's thread
func_stats = yappi.get_func_stats(filter={"ctx_id": <thread_ctx_id>})
pstats_obj = yappi.convert2pstats(func_stats)  # drop-in for existing silk storage
```

### Things to watch out for

- **`yappi.start()` is global**, called once per process, not per request. The per-request lifecycle shifts to: always-on profiler, extract-per-request at response time.
- **`clear_stats()` timing**, yappi accumulates stats in memory unless explicitly cleared. A strategy is needed (e.g. clear after writing each request's stats to DB, or on a rolling window) to prevent unbounded memory growth.
- **`SILKY_PYTHON_PROFILER` guard**, silk gates profiling behind a settings flag. This flag can be kept, but its semantics change slightly since yappi runs globally regardless once started.
- **Gunicorn workers**, with multiple _processes_, each worker runs its own yappi instance independently (fine). Threaded workers (`--threads N`) is where the fix actually demonstrates its value over cProfile.

---

## Design Decision: Configurable Profiler Backend

Rather than hardcoding yappi, the profiler should be **fully configurable**. There are valid reasons to prefer other backends:

- **cProfile**, zero extra dependencies, slightly less overhead, appropriate for single-threaded dev servers (`runserver`). Some teams also pipe `.prof` files into tooling that expects cProfile's exact output format.
- **yappi**, the default for any multi-threaded or concurrent setup
- **pyinstrument**, lower-overhead sampling profiler, useful for running in staging without significant performance impact

### The Protocol

Define a formal interface that all backends must satisfy:

```python
# silk/profiling/base.py
from typing import Protocol
import pstats

class ProfilerBackend(Protocol):
    def start(self, request_id: str) -> None: ...
    def stop(self, request_id: str) -> None: ...
    def get_stats(self, request_id: str) -> pstats.Stats: ...
    def clear(self, request_id: str) -> None: ...
    def is_running(self) -> bool: ...
```

### Backend Implementations

```python
# silk/profiling/backends/yappi_backend.py
class YappiBackend:
    def start(self, request_id: str) -> None:
        # no-op after first call; yappi is global
        if not yappi.is_running():
            yappi.start(builtins=False)

    def get_stats(self, request_id: str) -> pstats.Stats:
        thread_id = ...  # resolved from request_id via context map
        func_stats = yappi.get_func_stats(filter={"ctx_id": thread_id})
        return yappi.convert2pstats(func_stats)

# silk/profiling/backends/cprofile_backend.py
class CProfileBackend:
    # essentially the existing silk profiling code, unchanged
    ...

# silk/profiling/backends/pyinstrument_backend.py
class PyinstrumentBackend:
    def get_stats(self, request_id: str) -> pstats.Stats:
        # convert pyinstrument's session to pstats-compatible output
        ...
```

### Settings

```python
# settings.py
SILKY_PROFILER_BACKEND = "silk.profiling.backends.yappi_backend.YappiBackend"
```

The backend is resolved via a Django-style dotted-path importer, the same pattern used for `AUTH_USER_MODEL`, storage backends, etc.

### Critical Design Note: start/stop semantics differ per backend

|Backend|`start()` behaviour|`stop()` behaviour|
|---|---|---|
|cProfile|Creates and enables a per-request `Profile()` instance|Disables and reads stats from that instance|
|yappi|No-op if already running; global start on first call|No-op; stats extracted by `ctx_id` at read time|
|pyinstrument|Creates a per-request `Profiler()` instance (thread-safe)|Stops and reads from that instance|

The middleware always calls `start(request_id)` and `stop(request_id)`, the backend handles the differences internally. This abstraction boundary is the most important thing to get right.

---

## Additional Improvements to Consider

### 1. Async / ASGI Support

silk was built for WSGI and doesn't properly handle `async def` views. With yappi already in place (which is coroutine-aware), the remaining work is:

- Make the middleware properly async-capable (Django supports dual sync/async middleware)
- Replace thread-locals with `contextvars.ContextVar` for correlating SQL queries and profiling data back to the request, thread identity breaks down in async contexts

This future-proofs the fork as Django's async story continues to mature.

### 2. Replace Singleton DataCollector with contextvars

silk uses a `Singleton` pattern for `DataCollector` backed by thread-local storage. It works but is fragile, this combination is exactly what causes subtle bugs with concurrent requests. Replacing it with `contextvars.ContextVar` is cleaner, works for both sync and async, and makes the concurrent story solid end-to-end, not just in the profiling layer.

### 3. N+1 Query Detection

silk already collects all SQL queries per request with full timing. A built-in N+1 detector is one step away:

- Detect repeated query fingerprints within a single request (same query structure, differing only in a parameter)
- Surface a warning in the UI with a repetition count and stack trace
- Optionally raise a `SilkyN1Warning` in test/dev mode

Django Debug Toolbar has a weaker version of this. A proper N+1 detector built on silk's richer data model would be a standout feature.

### 4. Sampling Mode / Rate Limiting

silk profiles every request, which is expensive. Two improvements here:

**Request sampling:**

```python
SILKY_INTERCEPT_PERCENT = 25  # only profile 25% of requests
```

silk has a basic hook (`SILKY_INTERCEPT_FUNC`) but no built-in percentage sampler. Route-based filtering (e.g. only profile `/api/` paths) would also be a useful ergonomic addition.

**Profiler sampling via pyinstrument backend:**

The pyinstrument backend (see above) acts as a low-overhead sampling profiler, periodically snapshots the call stack rather than tracing every call. This makes it viable to leave enabled in staging environments.

```python
# Dev/staging, full tracing
SILKY_PROFILER_BACKEND = "silk.profiling.backends.yappi_backend.YappiBackend"

# Staging with lower overhead
SILKY_PROFILER_BACKEND = "silk.profiling.backends.pyinstrument_backend.PyinstrumentBackend"
```

### 5. Better Flamegraph Support

silk's current visualization uses gprof2dot + viz.js, which produces call graphs. Flamegraphs are dramatically more readable for real profiling work. Options:

- Export to `speedscope` JSON format (speedscope is free and browser-based)
- Integrate `flameprof` to generate SVG flamegraphs rendered inline in the UI

The profiling data is already there, this is a purely additive UI improvement.

### 6. Automatic Data Retention / TTL

silk accumulates data indefinitely unless you manually run `silk_clear_request_log`. This is easy to forget. Improvements:

```python
SILKY_MAX_REQUEST_AGE_SECONDS = 86400  # auto-purge requests older than 24h
```

Or a rolling window with a max row count. At minimum, document how to wire the existing management command into a Celery Beat task or cron job.

### 7. OpenTelemetry Export (Forward-looking)

For teams running an observability stack (Grafana, Jaeger, Datadog, Sentry), being able to export silk's request traces and SQL query timings as OTel spans would be a significant differentiator. silk's data model maps well to OTel spans, each request is a root span, SQL queries are child spans with durations.

Non-trivial work, but would make the tool viable beyond local dev.

---

## Suggested Priority Order

|Priority|Item|Rationale|
|---|---|---|
|1|**yappi backend swap**|The reason for forking|
|2|**Configurable backend protocol**|Do this alongside #1, not after|
|3|**contextvars / async middleware**|Future-proofs the whole tool|
|4|**N+1 query detection**|Highest-visibility day-to-day feature|
|5|**Request sampling rate**|Makes it safe to leave on in staging|
|6|**Flamegraph support**|Best UX improvement for actual profiling work|
|7|**TTL / auto-purge**|Operational quality of life|
|8|**OTel export**|When/if the project gains traction|

---

## Summary

The core fix (yappi swap) is surgical, under 100 lines changed across 2–3 files, with the rest of silk untouched. Building the configurable backend protocol alongside it adds minimal extra effort but makes the project significantly more useful and extensible. The additional improvements are independent and can be tackled incrementally, in priority order, after the core is stable.