**Goal:**  
👉 _A repo can be ingested and Python code blocks extracted reliably._
No AI.  
No embeddings.  
No UI polish.

---

## 🧠 Week 1 Success Criteria (read this first)

By the end of Week 1, you must be able to say:

> “I can take a public GitHub Python repo, parse its `.py` files, and store extracted functions and classes.”

If you hit this, Week 1 is a win — even if nothing else exists.

---

## 📅 Day-by-Day Breakdown

---

## **Day 1 — Project Skeleton & Ground Rules**

### Tasks
- Create GitHub repo: `bogosort-ai`
- Set up:
    - Python virtual environment
    - FastAPI app
- Project structure (simple, senior):
    ```
    bogosort_ai/
      app/
        main.py
        api/
        core/
        services/
        models/
      worker/
      tests/
    ```
- Add:
    - `.env`
    - `.gitignore`
    - `README.md` (short, honest)

### Output
- `GET /health` → `{ "status": "ok" }`

### Rule
❌ No databases  
❌ No background workers yet

Just a running server.

---

## **Day 2 — Repo Ingestion (No Parsing Yet)**

### Tasks

- Implement:
    ```http
    POST /projects
    ```
- Accept a GitHub URL
- Validate:
    - public repo
    - HTTPS GitHub URL only
- Clone repo into a temp directory
- Enforce limits:
    - repo size
    - file count

### Output
- Repo cloned locally
- Project record stored **in memory or temp file**

### Rule
❌ Do NOT parse code  
❌ Do NOT persist to DB yet

Just ingestion.

---

## **Day 3 — Python File Discovery**

### Tasks
- Walk repo directory
- Collect `.py` files
- Exclude:
    - `.venv`
    - `__pycache__`
    - migrations (optional)
- Count files
- Store:
    - file paths
    - raw file content

### Output
- Log:
    ```
    Found 87 Python files
    ```

### Rule
❌ No AST yet  
❌ No Tree-sitter yet

This day is about **filesystem correctness**.

---

## **Day 4 — Tree-sitter Setup (Isolated)**

### Tasks
- Add Tree-sitter Python grammar
- Write a **standalone script** (not in FastAPI yet) that:
    - Parses a `.py` file
    - Prints:
        - function names
        - class names

Example output:

```
Function: create_user (line 14)
Class: AuthMiddleware (line 3)
```

### Output
- Script that works on **multiple real files**

### Rule
❌ Do NOT integrate into API yet  
❌ Do NOT over-abstract

This is a spike.

---

## **Day 5 — Code Block Extraction**

### Tasks

- Using Tree-sitter:
    - Extract:
        - symbol name
        - symbol type (function/class)
        - source code snippet
        - file path
- Normalize code blocks
- Handle edge cases:
    - nested functions
    - methods inside classes

### Output
- Structured Python objects like:
    ```python
    {
      "file": "auth/middleware.py",
      "type": "class",
      "name": "AuthMiddleware",
      "code": "class AuthMiddleware(...):"
    }
    ```

### Rule
❌ No embeddings  
❌ No LLM  
❌ No relationships

Flat extraction only.

---

## **Day 6 — Persist Extracted Code Blocks**

### Tasks
- Add **SQLite** (simple, local)
- Create tables:
    - `projects`
    - `code_blocks`
- Persist extracted blocks
- Add basic indexes:
    - project_id
    - symbol_name

### Output
- You can restart the server and data survives

### Rule
❌ No migrations framework  
❌ No ORMs if they slow you down

Simple SQL is fine.

---

## **Day 7 — Glue & Sanity Check**

### Tasks
- Wire everything together:
    - `POST /projects`
    - triggers ingestion
    - parsing
    - persistence
- Add:
    - logging
    - basic error handling
- Test with:
    - 2–3 public Python repos

### Output

- End-to-end log:
    ```
    Project created → Repo cloned → 112 blocks extracted → Stored
    ```

### Rule

❌ No UI  
❌ No querying yet

That’s Week 2.

---

## 🧠 Non-Technical Rules for Week 1

- **No refactors**
- **No abstractions for future**
- **No new features**
- Keep commits small
- Write TODOs instead of code

---

## 📌 If you feel “this is too basic…”

Good. That means:

- you’re building foundations
- not toys
- not demos

This is how real systems start.

---

## ✅ End of Week 1 Checklist

-  FastAPI app runs
-  Public GitHub repo ingestion works
-  `.py` files discovered
-  Functions & classes extracted via Tree-sitter
-  Code blocks persisted

If all 5 are checked, you’re ahead of 90% of abandoned projects.