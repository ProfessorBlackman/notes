**Date:** November 19, 2025 **Topic:** Comparative Analysis of Routing Architectures **Context:** High-latency, unreliable infrastructure with strict compliance requirements.

---

## 1. Explanation: Technical & Conceptual Differences

The fundamental difference between these approaches is **where the "brain" lives** and **how tightly coupled the components are.**

### **A. Microservices Architecture (The "Cloud-Native" Approach)**

- **Concept:** The system is broken down into dozens of small, single-purpose services (e.g., `Auth-Service`, `Routing-Service`, `Audit-Service`, `HL7-Parser`). These communicate over a network (HTTP/gRPC), often managed by a "Service Mesh."
    
- **Technical Reality:** Requires a robust, always-on orchestrator (like Kubernetes). State is usually externalized to shared databases (Redis/SQL).
    
- **Analogy:** A **Swarm of Drones**. Each drone does one tiny task perfectly. If they stay connected, they are powerful. If the signal cuts, the swarm collapses.
    

### **B. OpenHIM + Mediators (The "Global Health" Standard)**

- **Concept:** A "Hub-and-Spoke" model. OpenHIM acts as a monolithic fortress at the center. It handles entry, security, and logging (ATNA). It delegates specific tasks to "Mediators" (scripts) but remains the orchestrator of every transaction.
    
- **Technical Reality:** Centralized. Heavily reliant on the hub being online. Mediators are usually loosely coupled services sitting behind the hub.
    
- **Analogy:** A **Traffic Cop at a Roundabout**. Every car must stop at the cop (OpenHIM). The cop checks their ID and points them to their exit (Mediator). If the cop goes on break, traffic stops.
    

### **C. Distributed "Smart Edge" Router (The "Edge-Heavy" Approach)**

_(Based on your notes in `Untitled.md`)_

- **Concept:** The "brain" is pushed to the edge (the facility). A lightweight binary runs locally, containing its own routing logic, transformation pipeline, and queue. The center is used only for synchronization, not traffic flow.
    
- **Technical Reality:** Uses local databases (PostgreSQL) for queuing and caching. Prioritizes "Fast Path" local decisions (microseconds) over network calls.
    
- **Analogy:** A **Fleet of Delivery Trucks with Offline GPS**. The driver knows the route. If the HQ radio dies, the driver keeps delivering packages and uploads the log later.
    

---

## 2. Visuals: Architecture Diagrams

### **Option A: Microservices (Cloud Native)**

_High complexity, High reliance on stable network._

Code snippet

```
graph TD
    subgraph "Cloud Cluster (Kubernetes)"
        Ingress[API Gateway] --> Mesh((Service Mesh))
        
        Mesh --> Auth[Auth Svc]
        Mesh --> Router[Routing Svc]
        Mesh --> Audit[Audit Svc]
        Mesh --> Transform[Transform Svc]
        
        Router -.-> Redis[(State Cache)]
        Audit -.-> DB[(Audit DB)]
    end
    
    Clinic --> Ingress
```

### **Option B: OpenHIM + Mediators**

_Centralized control, Single Point of Failure._

Code snippet

```
graph TD
    subgraph "The Hub (OpenHIM)"
        Core[OpenHIM Core]
        Core --> |Log| Mongo[(MongoDB Audit)]
    end
    
    subgraph "Mediator Layer"
        Core --> |HTTP| Med1[Orchestrator Mediator]
        Med1 --> |HTTP| Med2[HL7 Parser Mediator]
    end
    
    Clinic --> |HTTPS| Core
    Med2 --> LabSystem
```

### **Option C: Distributed Smart Edge (Recommended)**

_Offline resilient, Local intelligence._

Code snippet

```
graph TD
    subgraph "The Edge (Local Facility)"
        direction TB
        Input[Facility System]
        
        subgraph "Nbogne Node (Go/Rust)"
            FastPath{Cache Hit?}
            Logic[Routing Logic]
            Queue[Postgres Queue]
        end
        
        Input --> FastPath
        FastPath -- Yes --> Destination
        FastPath -- No --> Logic
        Logic -- Offline --> Queue
    end
    
    subgraph "The Center (Lightweight)"
        Consul[Service Registry]
        MasterLog[Audit Aggregator]
    end
    
    Queue -.-> |Async Sync| Destination
    Logic -.-> |Background Sync| MasterLog
    Consul -.-> |Config Push| Logic
```

---

## 3. Evaluation: How well do they fit our routing concern?

We evaluate based on Nbogne's core problem: **Interoperability in unreliable infrastructure.**

|Criterion|**A. Microservices**|**B. OpenHIM**|**C. Distributed Router**|
|---|---|---|---|
|**Offline Capabilities**|❌ **Fail.** Microservices chatter constantly over the network. If internet drops, services timeout.|⚠️ **Weak.** Can "store and forward," but the hub itself must be reachable to start the process.|✅ **Perfect.** Uses local PostgreSQL to queue messages until connectivity returns.|
|**Latency**|⚠️ **High.** Multiple hops between services (Mesh -> Auth -> Router -> Transform) adds ms.|❌ **Variable.** All traffic funnels through one bottleneck (the Hub).|✅ **Low.** "Fast Path" lookup happens in nanoseconds locally.|
|**Compliance (Audit)**|⚠️ **Hard.** You must aggregate logs from 10+ services to trace one transaction.|✅ **Excellent.** Native support for ATNA logging and centralized visibility.|⚠️ **Manual.** Must build the audit sync mechanism yourself, though local logs are secure.|
|**Maintenance**|❌ **Heavy.** Requires DevOps experts (K8s, Istio).|🟢 **Standard.** Known tech stack (Node.js/Java/Mongo).|🟢 **Low.** Single binary deployment + standard Postgres.|

Export to Sheets

---

## 4. What more do we need to know? (Unknowns & Risks)

Before finalizing, we must answer these "Known Unknowns":

1. **For OpenHIM:**
    
    - _Throughput Limit:_ At what volume of messages does the monolithic OpenHIM instance crash? (We need to benchmark this).
        
    - _Customization:_ How hard is it to modify OpenHIM's core routing logic to support dynamic lookups without breaking its update path?.
        
2. **For Distributed Router:**
    
    - _Hardware Access:_ Do we actually have permission to install a binary and a PostgreSQL container on the hospital's local server? If the hospital uses a cloud EMR, the "Edge" concept moves back to the cloud, negating some benefits.
        
    - _Version Drift:_ How do we ensure the Router at Clinic A isn't running v1.0 while Clinic B is running v2.0? (Need a remote update strategy).
        
3. **For Microservices:**
    
    - _Cost:_ What is the cloud bill for running a control plane (EKS/AKS) 24/7? It is likely overkill for the current stage.
        

---

## 5. Which approach is worth it?

**Verdict: The "Hybrid" Approach (Distributed Router wrapped in Compliance).**

We should **reject** Pure Microservices. It solves problems we don't have (massive scale) and creates problems we can't afford (complexity/network reliance).

We should **adopt** the **Distributed Smart Edge** (Approach C) as the core engineering strategy because it uniquely solves the _African Connectivity Crisis_ (uptime <40%).

However, to satisfy stakeholders/regulators, we should integrate it with **OpenHIM concepts**:

- Use the **Distributed Router** logic (Go/Rust + Postgres) for the actual work.
    
- Ensure the central aggregator **looks and acts like OpenHIM** (exposing compliant audit logs).
    

**Why?**

- The technical documentation proves that simple Hub-Spoke models (OpenHIM) create bottlenecks.
    
- Your notes prove that a 3-layer routing model (Fast/Dynamic/Fallback) is far more performant.
    

---

## 6. How to transform this into a PoC?

We will build a **"Vertical Slice" PoC**: One Clinic, One Lab, One Hub.

### **Phase 1: The Foundation (Weeks 1-2)**

- **Goal:** Prove the "Edge" works offline.
    
- **Tasks:**
    
    1. Spin up a local **PostgreSQL** instance (Docker).
        
    2. Write the **Local Queue** logic in Go/Rust (`INSERT` to queue, `SELECT ... SKIP LOCKED` to process).
        
    3. Simulate "Cable Pull": Disconnect internet, generate 100 messages, reconnect, watch them sync.
        

### **Phase 2: The Intelligence (Weeks 3-4)**

- **Goal:** Prove Dynamic Routing.
    
- **Tasks:**
    
    1. Deploy **Consul** (or simple JSON server) as the Registry.
        
    2. Implement the **"Fast Path"** cache.
        
    3. Register two mock services ("Lab A" and "Lab B").
        
    4. Route messages based on a "Capability Tag" (e.g., `X-RAY` goes to Lab A, `BLOOD` goes to Lab B).
        

### **Phase 3: The Compliance Wrapper (Weeks 5-6)**

- **Goal:** Prove Auditability.
    
- **Tasks:**
    
    1. Create the Central Audit Database.
        
    2. Have the Edge Router async-push its logs to the center.
        
    3. Generate a PDF report from the Central DB that _looks_ like an OpenHIM ATNA report.
        

### **Success Criteria for PoC:**

1. **Resilience:** Zero messages lost during a 1-hour network outage.
    
2. **Speed:** Routing decision < 5ms (using Fast Path).
    
3. **Audit:** 100% of offline transactions eventually appear in the central log.