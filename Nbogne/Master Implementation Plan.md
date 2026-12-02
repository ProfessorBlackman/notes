# Master Implementation Plan: Nbogne Distributed Routing System

## 1. Executive Summary and Architecture Overview

The Nbogne system is built to solve the **Interoperability and Reliability Crisis** by establishing a **Distributed Edge Routing Architecture**. The core principle is **"Edge-Heavy, Center-Light,"** ensuring local autonomy and continuous operation during network outages.

### 1.1 Architectural Division

|Component|Role|Key Functions|
|---|---|---|
|**Facility Router (The Edge)**|**Execute & Preserve**|Ingests, transforms, applies rules, enforces mTLS, **queues messages locally** during failure, handles retries, and logs all events immutably.|
|**Central Service (The Control Plane)**|**Govern & Coordinate**|Defines and tests policies, applies **cryptographic signatures** to configs, manages the **Service Registry (Source of Truth)**, and aggregates global audit logs.|

### 1.2 The Edge Router Logic Flow

The router uses a **Three-Layer Decision Model** to optimize for speed and resilience, prioritizing local checks.

```mermaid
flowchart TD
    Start([Incoming Message]) --> AuditIn["Log Receipt (Local DB)"]
    AuditIn --> Layer1{Layer 1: Fast Path Cache Lookup}
    
    %% Layer 1
    Layer1 -- "Hash Match Found" --> CheckHealth{Destination Healthy?}
    CheckHealth -- Yes --> Deliver["🚀 Deliver Immediately"]
    CheckHealth -- No --> Layer2
    Layer1 -- "Cache Miss" --> Layer2{Layer 2: Dynamic Resolution Registry Query}
    
    %% Layer 2
    Layer2 -- "Route Found" --> Transform["Execute Transformation"]
    Transform --> UpdateCache["Update Local Cache"]
    UpdateCache --> Deliver
    
    Layer2 -- "No Route / Offline" --> Layer3{Layer 3: Fallback}
    
    %% Layer 3
    Layer3 -- "No Connectivity" --> Queue["📥 Enqueue Locally (PostgreSQL)"]
    
    Queue --> RetryWorker((Retry Worker))
    RetryWorker -.-> CheckHealth
```

## 2. Governance and Change Control

The **Secure Configuration Distribution Pipeline** ensures that only cryptographically approved routing rules and transformation scripts are executed by Edge Routers.

### 2.1 Mandatory Roles

- **Configuration Engineers:** Write and test rules/scripts.
    
- **Change Review Board (CRB):** Review, assess risk, and authorize deployment.
    
- **System Owners:** Define mandatory security and compliance policies.
    

### 2.2 The 5-Step Secure Configuration Distribution Workflow

|Step|Description|Key Gate/Security Feature|
|---|---|---|
|**Step 1: Development & Testing**|Engineers update code in VCS and test on staging routers.|Unit/Integration Testing.|
|**Step 2: Package Creation & Signing**|Central Control Plane bundles the configuration, assigns a **Version ID**, and generates a **Digital Signature** using the **Central Private Key**.|**Digital Signature Creation.**|
|**Step 3: Formal Approval (CRB)**|CRB reviews and authorizes movement to the Production Deployment Repository.|**CRB Approval Gate.**|
|**Step 4: Configuration Distribution**|Central Registry advertises the new Version ID and Signature. Edge Routers pull the package.|**Edge Polling & Secure Download.**|
|**Step 5: Edge Verification & Deployment**|Edge Router uses the baked-in **Public Key** to verify the signature.|**Security Alert / Deployment Gate.**|

#### Edge Verification Logic

If the signature is **VALID**, the new configuration is loaded. If the signature is **INVALID**, the router **rejects the package**, logs a critical `SECURITY_ALERT`, and **continues operating on the last known valid configuration.**

## 3. Security Implementation

Security measures are enforced at the Edge Router to guarantee confidentiality, integrity, and non-repudiation.

### 3.1 Transport and System Integrity

|Principle|Technical Solution|Enforcement Details|
|---|---|---|
|**Confidentiality (In-Transit)**|**Mutual TLS (mTLS)**|All P2P and Edge-to-Center communication requires both parties to verify the other's certificate (from the Central PKI). Connections without valid mTLS are rejected.|
|**System Integrity**|**Configuration Cryptographic Signing**|Edge Routers use a read-only Public Key (baked into the binary) to verify the digital signature of incoming configuration packages (Step 5 of Change Control).|
|**Confidentiality (At-Rest)**|**AES-256 Encryption**|Patient data stored in the local **PostgreSQL Queue** must be symmetrically encrypted using a dedicated key stored securely on the hardware.|

### 3.2 Data Integrity and Non-Repudiation

1. **Content Hashing:** Immediately upon message ingestion, the raw payload is hashed using **SHA-256**.
    
2. **Logging:** The `content_hash` is logged immediately in the local `AUDIT_LOG` (`MESSAGE_RECEIVED` event).
    
3. **Verification:** The destination router verifies the hash upon receipt, proving the message content was not tampered with during transit, establishing **Non-Repudiation**.
    

## 4. Compliance and Auditing

The **Audit Layer** is built on the principles of **Immutability, Locality, and Verifiability** to ensure a non-repudiable chain of custody.

### 4.1 Edge Router Audit Implementation

The local PostgreSQL instance serves as the transactional, append-only Audit Log.

|Feature|Enforcement|
|---|---|
|**Immutability**|Database user for the Audit Log **must only** have `INSERT` and `SELECT` permissions. **NO DML** (`UPDATE`, `DELETE`) operations are permitted.|
|**Locality**|Logs are created and persisted instantly at the Edge Router, even if offline.|

#### Key Audit Log Events

Critical events must be logged, including: `MESSAGE_RECEIVED`, `RULE_MATCHED`, `TRANSFORM_SUCCESS` (logging the hash of the transformed output), `MESSAGE_SENT`, and critically, **`SECURITY_ALERT`** (for invalid signature/tampering).

### 4.2 Central Audit Aggregation

Audit records are synchronized from the Edge to the Central Audit Aggregator using a **dedicated background worker** over **mTLS/gRPC Streaming** with exponential backoff for retries.

- **Global Audit Dashboard:** Provides forensic tools like **Chain of Custody Lookup** (reconstructing a message's journey using its `message_id`) and **Compliance Reporting**.
    

## 5. Integrated Implementation Roadmap

The security and governance tasks are integrated directly into the architectural development phases.

|Phase|Duration|Key Architectural Deliverables|Integrated Security & Governance Tasks|
|---|---|---|---|
|**Phase 1: Foundation**|Weeks 1-2|Consul setup, Basic Router (Fast Path), PostgreSQL Queue, Audit Logging.|**Establish Central PKI (mTLS)** and distribute initial certificates. Implement **Content Hashing** and log `MESSAGE_RECEIVED` event.|
|**Phase 2: Intelligence**|Weeks 3-4|Dynamic Service Selection, Multi-criteria Routing, Transformation Pipelines (JSON support).|Implement **AES-256 Encryption** for the local `MESSAGE_QUEUE`. **Hard-code the Central Public Key** into the router binary.|
|**Phase 3: Reliability**|Weeks 5-6|Circuit Breakers, Retry Logic, Monitoring & Alerting.|Implement **Digital Signature Verification** logic (Step 5 of Change Control). Integrate `SECURITY_ALERT` into central monitoring.|
|**Phase 4: Production**|Weeks 7-8|Load Testing, Documentation Finalization.|Full Security Audit (Pen Testing). Finalize Key Rotation and mTLS certificate renewal processes.|