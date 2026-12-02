## 1. Executive Summary

The operational environment for Nbogne is characterized by intermittent connectivity (<40% uptime in rural areas) and constrained bandwidth. Traditional centralized architectures, which require constant connectivity to a central hub, introduce unacceptable single points of failure and latency.

This document defines a **Distributed Edge Routing Architecture**. The core principle is **"Edge-Heavy, Center-Light."** By pushing routing intelligence, queuing, and compliance logging to the physical facility (the edge), we ensure that healthcare operations can continue autonomously during network outages, synchronizing with the central network only when connectivity is restored.

## 2. High-Level System Architecture

The system is divided into two planes: the **Control Plane** (Centralized) and the **Data Plane** (Distributed). The Central Hub manages configuration and discovery, while the Edge Routers handle the actual traffic.

### 2.1 Architecture Diagram

```mermaid
graph TD
    subgraph "Central Control Plane (Cloud/Hub)"
        direction TB
        Registry[("📚 Service Registry\n(Consul/Etcd)")]
        ConfigMgr["⚙️ Configuration\nManager"]
        AuditAgg[("📜 Global Audit\nAggregator")]
        Metrics["📊 System Metrics"]
    end

    subgraph "The Data Plane (Edge Facilities)"
        direction TB
        
        subgraph "Edge Node: Clinic A"
            RouterA["⚡ Edge Router A\n(Java/Dart/Node)"]
            QueueA[("Local Queue\n(PostgreSQL)")]
            CacheA[("Local Cache")]
            RouterA <--> QueueA
            RouterA <--> CacheA
        end

        subgraph "Edge Node: Lab B"
            RouterB["⚡ Edge Router B\n(Java/Dart/Node)"]
            QueueB[("Local Queue\n(PostgreSQL)")]
            CacheB[("Local Cache")]
            RouterB <--> QueueB
            RouterB <--> CacheB
        end
    end

    %% Relationships
    Registry -.->|"1. Push Config & Routing Tables"| RouterA
    Registry -.->|"1. Push Config & Routing Tables"| RouterB
    
    RouterA <-->|"2. Direct Secure Transfer\n(Tier 2 - Peer to Peer)"| RouterB
    RouterA -.->|"3. Async Audit Sync\n(Store & Forward)"| AuditAgg
```

## 3. The Routing Engine Strategy

The Edge Router utilizes a **Three-Layer Decision Model** to optimize performance while ensuring reliability. This model prioritizes local decision-making to minimize latency.

### 3.1 Routing Logic Flow

```mermaid
flowchart TD
    Start([Incoming Message]) --> AuditIn["Log Receipt (Local DB)"]
    AuditIn --> Layer1{Layer 1: Fast Path}
    
    %% Layer 1: Cache Lookup
    Layer1 -- "Hash Match Found" --> CheckHealth{Destination Healthy?}
    CheckHealth -- Yes --> Deliver["🚀 Deliver Immediately"]
    CheckHealth -- No --> Layer2
    Layer1 -- "Cache Miss" --> Layer2{Layer 2: Dynamic Resolution}
    
    %% Layer 2: Registry Query
    Layer2 -- "Route Found" --> SelectBest["Select Best Route\n(Latency vs. Cost)"]
    SelectBest --> Transform["Execute Transformation"]
    Transform --> UpdateCache["Update Local Cache"]
    UpdateCache --> Deliver
    
    Layer2 -- "No Route / Offline" --> Layer3{Layer 3: Fallback}
    
    %% Layer 3: Fallback
    Layer3 -- "Alt Transport (SMS/USSD)" --> AltDeliver["Transmit via Backup"]
    Layer3 -- "No Connectivity" --> Queue["📥 Enqueue Locally"]
    
    Queue --> RetryWorker((Retry Worker))
    RetryWorker -.-> CheckHealth
```

- **Layer 1 (Fast Path):** An in-memory hash lookup. If a destination is known and healthy, routing happens in microseconds.
    
- **Layer 2 (Dynamic Resolution):** Queries the local copy of the Service Registry to find the best provider based on current metadata (latency, cost, region).
    
- **Layer 3 (Fallback):** The safety net. If the primary internet connection fails, the router switches to alternative transports or queues the message locally.
    

## 4. Service Registry & Discovery

To support dynamic environments, facilities must self-register. We utilize a distributed consensus system (like Consul) to ensure that every edge router has an up-to-date map of the network.

### 4.2 Registration Sequence

```mermaid
sequenceDiagram
    participant Facility as Edge Router (Clinic)
    participant Agent as Local Consul Agent
    participant Central as Central Registry
    participant Peer as Peer Router (Lab)

    Note over Facility, Agent: Startup & Registration
    Facility->>Agent: Register(ID, Capabilities, IP)
    
    loop Health Heartbeat
        Agent->>Facility: TCP/HTTP Probe
        Facility-->>Agent: 200 OK (Healthy)
    end
    
    Note over Agent, Central: State Propagation
    Agent->>Central: Sync Healthy State
    Central->>Peer: Push Update (New Route Available)
    
    Note over Peer: Update Local Routing Table
```

## 5. Data Transformation Pipeline

Data transformation (e.g., HL7v2 to FHIR) is implemented as a pipeline of isolated, stateless functions. This approach allows for granular error handling and easier testing of individual steps.

### 5.1 Transformation Block Diagram

```mermaid
graph LR
    subgraph "Transformation Pipeline"
        direction LR
        Input[Raw Payload] --> Validator{"Format Check"}
        Validator -- Invalid --> ErrorQ[Dead Letter Queue]
        Validator -- Valid --> Extract["Step 1: Extract Metadata"]
        Extract --> Normalize["Step 2: Normalize Dates/IDs"]
        Normalize --> MapCodes["Step 3: Map Clinical Codes\n(LOINC -> SNOMED)"]
        MapCodes --> Serialize["Step 4: Serialize Output"]
    end
    
    Serialize --> Output["Standardized Message"]
```

## 6. Reliability: The Local Queue

Given the single-developer constraint and the need for absolute reliability, **PostgreSQL** is chosen as the backing store for the message queue. It offers transactional guarantees that memory-based queues (like Redis) cannot, without the operational complexity of Kafka.

### 6.1 Queue Schema (Entity-Relationship)

```mermaid
erDiagram
    MESSAGE_QUEUE {
        bigint id PK
        uuid message_id "Unique Tracing ID"
        string destination
        jsonb payload "Encrypted Content"
        int priority "1=Critical, 5=Background"
        int attempts "Retry Count"
        timestamp next_attempt_at
        string status "PENDING, PROCESSING, FAILED"
    }
    
    MESSAGE_QUEUE }|--|| ROUTING_RULE : "Applies"
```

### 6.2 Queue Processing State Machine

```mermaid
stateDiagram-v2
    [*] --> PENDING: Enqueue (Offline)
    
    state PENDING {
        [*] --> WAITING
        WAITING --> READY: Time >= NextAttempt
    }

    READY --> PROCESSING: Worker Lock (SKIP LOCKED)
    
    PROCESSING --> COMPLETED: Delivery Success
    PROCESSING --> FAILED: Delivery Error
    
    FAILED --> PENDING: Attempts < Max
    FAILED --> DEAD_LETTER: Attempts >= Max
    
    COMPLETED --> [*]
```

## 7. Compliance: The Audit Layer

To meet regulatory requirements (e.g., Data Protection Act), every transaction is logged locally in an append-only format. These logs are immutable and are synchronized to the central hub when connectivity permits.

### 7.1 Audit Log Schema

```mermaid
erDiagram
    AUDIT_LOG {
        bigint id PK
        timestamp created_at "Indexed"
        string event_type "SENT, RECEIVED, ERROR"
        string actor_id
        string content_hash "SHA-256 (Tamper Check)"
        jsonb metadata "Routing Decisions"
    }

    NOTE for AUDIT_LOG "Constraints: Append-Only (No Update/Delete)"
```

## 8. Implementation Strategy

### 8.1 Technology Stack Recommendation

For a single developer requiring high performance and reliability, we recommend the following stack. This avoids the learning curve of Rust/Go while delivering superior performance to standard scripting languages.

|Component|Recommended Technology|Justification|
|---|---|---|
|**Edge Router**|**Java (Quarkus/Spring Boot)** OR **Dart (AOT)**|**Java:** Industry standard for high-concurrency, stable, enterprise systems.<br><br>**Dart:** Compiles to native machine code (fast startup, low memory), efficient async model, and familiar to you.|
|**Service Registry**|**Consul**|Simple single-binary deployment, DNS interface, built-in health checks.|
|**Data Store**|**PostgreSQL**|Handles both the **Queue** and **Audit Log**. Robust, transactional, and easy to back up.|
|**Load Balancer**|**Nginx**|Standard, lightweight TLS termination and rate limiting.|

### 8.2 Architecture Stack Visual

```mermaid
block-beta
    columns 3
    block:Gateway
        LB["Nginx\n(TLS/Ingress)"]
    end
    space
    space

    block:Logic
        Router["Edge Router\n(Java / Dart)"]
        Engine["Transformation\nEngine"]
    end

    block:Storage
        DB[("PostgreSQL\n(Queue + Audit)")]
        Consul["Consul Agent\n(Discovery)"]
        Cache[("In-Memory\nCache")]
    end

    LB --> Router
    Router --> Engine
    Router --> DB
    Router --> Consul
    Router --> Cache
```

ok, let's talk more about the PostgreSQL approach.
The service registry is what facilities/organizations will register on. Then when they setup their edge router their local database will perform it's first sync with the central core, this sync will either provide data on all the services available in the registry or data on the services it requests for (I'm undecided on this, not sure which is better)
The edge routers will also send a heartbeat to the registry to let it know they're alive
What do you think? Is there anything else I can add to improve this? Is it good enough?