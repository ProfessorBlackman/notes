**Author:** Methuselah Nwodobeh **Date:** November 2026 **Status:** Draft (exploratory) **Supersedes:** v0.1 (November 2025)

---

## 1. Introduction

The **Stenographic Message Protocol (SMP)** is a compact, text-safe encoding for structured messages, intended for channels where every byte is expensive: SMS, USSD, LoRa, and metered or degraded mobile data.

SMP uses **shared codebooks** (dictionaries and message templates) that both sender and receiver hold in advance. Instead of transmitting a full message, the sender transmits short references into the codebook plus only the values that change from one message to the next.

The name comes from stenography. A court stenographer's keyboard has very few keys; a single _chord_ (several keys pressed together) stands for a whole word or phrase. SMP applies the same idea to messages: a short code stands for a whole known structure, so only the parts that differ need to be spelled out.

### 1.1 What SMP is not

SMP reduces **message size**. It does **not** make delivery reliable.

A dropped connection loses an SMP message just as easily as an uncompressed one. Reliable delivery over unstable networks comes from the transport and routing layer: durable local queues, retries with backoff, idempotent delivery using message IDs, acknowledgements, and chunked, resumable transfer.

SMP is designed to sit **on top of** such a layer, as an optional payload encoding, not to replace it.

### 1.2 Background

SMP began as my first idea for moving health data across unreliable networks while designing an offline-first health data router. Working through the problem showed that the core requirement was reliability (no message loss across outages), which compression does not provide. The router's final design solved that with local durable queues, layered routing, and a sync engine, and SMP was set aside.

The size problem remains real, though, especially for SMS fallback paths. This proposal revisits SMP as a self-contained payload layer and sets out how to test whether it is worth building.

---

## 2. Goals

- Reduce the encoded size of structured, repetitive messages, measured in **bytes** and in **SMS segments**.
- Produce output that is **text-safe** for SMS (GSM-7 basic character set) and USSD without a separate binary-to-text step.
- Guarantee **lossless, deterministic round-trips**: `decode(encode(m)) == m` for every valid input.
- Make **dictionary and template mismatches detectable**, so a receiver never silently decodes a message into the wrong meaning.
- Let developers define **domain codebooks** (for example, health, logistics, telemetry) without changing the core protocol.

## 3. Non-goals

- **Reliable delivery.** Handled by the transport or routing layer (see 1.1).
- **Confidentiality.** SMP is not encryption. See Section 9 for how it interacts with encryption.
- **Compressing arbitrary prose.** SMP targets structured, templated messages. General-purpose compressors already handle free text well.
- **Human readability without the codebook.** An encoded message such as `@rq @pt` is readable only to someone who holds the dictionary, in the same way protobuf is readable only with its schema. SMP aims for **inspectability with tooling**, not readability by eye.

---

## 4. Prior Art

SMP's core technique is **dictionary (codebook) compression**: replacing known strings or structures with short references to a table both sides share. This is well-established, and SMP must be measured against it.

|Prior art|Relevance to SMP|
|---|---|
|**HPACK / QPACK** (HTTP/2, HTTP/3)|Common headers are sent as indexes into a static table: essentially SMP's base dictionary, already standardised.|
|**zstd with trained dictionaries**|A dictionary trained on sample messages gives large gains on small, repetitive payloads. The main baseline to beat.|
|**Brotli**|Ships a built-in static dictionary of common web strings.|
|**Protocol Buffers**|Replaces field names with integer tags using a shared schema.|
|**CBOR, CoAP, SenML**|Compact encodings designed for constrained IoT devices and links.|

Earlier drafts described SMP as _semantic compression_. That term usually refers to encoding meaning, often lossily. SMP is lossless and operates on known strings and structures, so this draft uses **dictionary** and **template** encoding instead.

**Where SMP might add something:** domain-specific _message templates_ (Section 5.3) that encode an entire known message shape as one short code, combined with output that is native to SMS. Whether that beats the baselines above is an open question that Section 10 is designed to answer.

---

## 5. Core Concepts

### 5.1 Tokens

A **token** is a short code that stands for a fixed word, phrase, key, or structural element.

|Token|Expansion|
|---|---|
|`@rq`|request|
|`@rs`|response|
|`@ok`|success|
|`@er`|error|
|`@id`|identifier|
|`@dt`|data|

**Proposed token grammar:** `@` followed by 2–3 lowercase ASCII letters or digits. All of these characters are in the GSM-7 basic set, and `@` encodes as a single GSM-7 character.

### 5.2 Dictionaries

A **dictionary** maps tokens to their expansions. Every dictionary has:

- an **ID** (for example, `health-core`)
- an integer **version**, incremented on any change
- a **content hash**, computed over a canonical serialization of the mapping

```yaml
id: health-core
version: 3
entries:
  "@rq": request
  "@rs": response
  "@pt": patient
  "@rx": prescription
  "@up": update
```

Dictionary types:

- **Base dictionary**: a small set of tokens shared across domains.
- **Domain dictionary**: tokens for one domain or project.
- **Namespaced tokens**: a prefix prevents collisions between dictionaries, for example `health.@pt` and `log.@pt`.

A message must declare every dictionary it uses (Section 6.1). A receiver must never fall back to a default dictionary.

### 5.3 Templates (chords)

Structured systems rarely send sentences. They send records with fixed shapes, such as FHIR resources, HL7 segments, or telemetry readings. Within one domain, most messages follow a small number of shapes in which only the values change.

A **template** captures one such shape. It is the closest match to a stenographic chord: one code stands for the whole structure.

```yaml
id: health-templates
version: 1
templates:
  lr:                       # "lab result"
    version: 3
    fields: [patient_id, loinc_code, value, unit, observed_at]
    expands_to: fhir/Observation   # skeleton defined by the codebook
```

An encoded lab result then carries only the template code and the field values:

```
#lr3;P-00451;718-7;12.4;g/dL;2026-11-05T09:12Z
```

Each field is encoded according to its declared type (Section 6.4).

### 5.4 Encoding and Decoding

**Encoding:**

1. Select a template if the message matches one. Otherwise, fall back to token substitution.
2. For token substitution, use **longest-match**: prefer the longest dictionary phrase that matches at the current position.
3. Escape any literal characters that would otherwise be read as protocol syntax (Section 6.3).
4. Prepend the header and compute the checksum (Section 6.1).

**Decoding:**

1. Parse the header.
2. Verify that every declared dictionary or template ID, version, and hash matches a locally available codebook. If any do not match, **reject** the message and do not decode it.
3. Verify the checksum. If it fails, **reject** the message.
4. Expand tokens or templates and unescape literals.

---

## 6. Wire Format (Proposed)

### 6.1 Header

Every SMP message begins with a single header line:

```
SMP1 d=health-core.3.9f2c t=health-templates.1.41aa c=7b3e
```

|Field|Meaning|
|---|---|
|`SMP1`|Protocol and wire-format version|
|`d=`|Dictionary: `id.version.hash` (hash truncated to 4 hex characters; may repeat)|
|`t=`|Template codebook: `id.version.hash` (optional; may repeat)|
|`c=`|Checksum of the body (proposed CRC-16/CCITT, 4 hex characters)|

The body follows on the next line. Truncated hashes and a 16-bit checksum are deliberate trade-offs for SMS size budgets. Section 11 lists them as open questions.

### 6.2 Body

The body contains tokens, template invocations (`#<code><version>;<fields>`), and literal text, as defined in Sections 5.1–5.3.

### 6.3 Escaping

- A literal `@` is written as `@@`.
- A literal `#` at the start of a body segment is written as `##`.
- A literal `;` inside a template field is written as `@;`.
- No other escapes are defined.

These rules ensure that any input text, including text that looks like a token, round-trips without loss.

### 6.4 Field Encoding

- Values are written as plain text in the GSM-7 basic set.
- Characters in the GSM-7 extension table (for example `|`, `{`, `}`, `[`, `]`, `~`, `\`, `^`, `€`) cost two characters each in an SMS, so SMP syntax avoids them.
- Characters outside GSM-7 force an SMS into UCS-2 encoding, which drops the per-segment limit from 160 to 70 characters. Encoders should report when a message will trigger this.
- Templates may declare typed fields (integer, decimal, date, code) so that encoders can use compact representations, such as compact timestamps.

### 6.5 Binary Variant (bSMP)

For channels that carry raw bytes (LoRa, MQTT, raw TCP), a binary variant can replace text tokens with byte-sized codes and use varint-encoded fields. bSMP is out of scope for this draft and will be considered only if text SMP shows value in the evaluation.

---

## 7. Transport

SMP is transport-agnostic. Intended placements:

- **SMS / USSD**: the primary target, where text-safe output and segment count matter most.
- **HTTP, WebSocket, MQTT**: as an optional payload encoding, negotiated or declared through content type.
- **Offline buffers**: as a compact at-rest format in local queues.

In every case, SMP should be layered over a mechanism that provides acknowledgements, retries, and message IDs. For messages longer than one SMS segment, the transport must handle chunking and reassembly.

---

## 8. Example (Python sketch)

```python
from stenolang import Codebook, encode, decode

health = Codebook.load("health-core", version=3)
templates = Codebook.load("health-templates", version=1)

msg = {
    "template": "lr",
    "patient_id": "P-00451",
    "loinc_code": "718-7",
    "value": "12.4",
    "unit": "g/dL",
    "observed_at": "2026-11-05T09:12Z",
}

wire = encode(msg, dictionaries=[health], templates=[templates])
# SMP1 d=health-core.3.9f2c t=health-templates.1.41aa c=7b3e
# #lr3;P-00451;718-7;12.4;g/dL;2026-11-05T09:12Z

decoded = decode(wire, dictionaries=[health], templates=[templates])
assert decoded == msg

# A receiver holding health-core v2 instead of v3 raises
# CodebookMismatch instead of returning a wrong message.
```

---

## 9. Security Considerations

- **Integrity.** Compact encodings increase the damage from corruption: one changed character can turn one valid token into another (for example, `@pt` into `@px`). The checksum in 6.1 detects accidental corruption only. It does not protect against tampering. Where tampering is a risk, use a MAC or signature at the transport or envelope layer.
- **Compression and encryption.** Encoding before encrypting is the correct order, but compressing data that mixes secrets with attacker-influenced content can leak information through ciphertext length (the CRIME and BREACH attacks are examples). Deployments that encrypt SMP payloads should assess this risk and consider padding.
- **Codebook distribution.** Codebooks are part of the trust boundary. A tampered codebook changes the meaning of every message decoded with it, so codebooks should be distributed through an authenticated channel and verified by hash.
- **Health data.** SMP provides no confidentiality. Patient data sent over SMS must be protected by measures at another layer and must comply with applicable data protection regulations.

---

## 10. Evaluation Plan

This step comes before any further specification work. SMP is worth building only if it measurably beats existing options for its target use.

**Corpus:** a few hundred realistic messages from the target domain, such as synthetic FHIR Observation, Patient, and Encounter resources and HL7 v2 lab result messages.

**Encodings compared:**

1. Raw JSON
2. gzip
3. zstd with a dictionary trained on the corpus
4. CBOR
5. Protocol Buffers
6. SMP, token substitution only
7. SMP, with templates

For SMS comparisons, binary outputs (2–5) are base64-encoded, since base64 uses only GSM-7 basic characters.

**Metrics:**

- Encoded size in bytes
- SMS segments per message (GSM-7)
- Encode and decode time
- Round-trip fidelity (must be 100%)
- Behaviour on codebook mismatch and on corrupted input

**Success criterion (proposed):** SMP with templates uses meaningfully fewer SMS segments than base64(zstd with a trained dictionary) across the corpus. If it does not, SMP remains a learning project and the results are published as a write-up.

---

## 11. Open Questions

- Are 4-hex-character truncated hashes enough to detect codebook mismatches in practice, or is the risk of collision too high for health data?
- Is CRC-16 an adequate checksum for SMS-sized payloads, or should the header carry a longer one?
- Should codebook versions be negotiated between peers, or only declared by the sender?
- How should templates evolve, for example when fields are added? Should old template versions be kept indefinitely?
- How should optional and repeated fields in templates be represented?
- Can templates be generated automatically from a corpus or from FHIR profiles, rather than written by hand?

---

## 12. Roadmap

1. **Benchmark harness and corpus** (Section 10).
2. **Reference encoder and decoder in Python** (`stenolang-python`), with property-based round-trip tests.
3. **Template codebook** for a small set of health message types.
4. **Publish results**, whichever way they go.
5. Only if the results justify it: a JavaScript implementation, bSMP, and a formal specification.