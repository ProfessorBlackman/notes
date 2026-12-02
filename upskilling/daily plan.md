# 📘 Phase 1: Strengthen Your Core – Daily Kanban Plan

kanban-plugin: basic

---

## 📅 Week 1: System Design Fundamentals

### 🗓️ Monday
- Read: Monolith vs Microservices
- Watch: Tech Dummies intro to system design
- Note: Pros & cons of monoliths vs microservices

### 🗓️ Tuesday
- Study: Load balancers (Nginx, HAProxy)
- Diagram: Load balancer architecture
- Watch: System design load balancing videos

### 🗓️ Wednesday
- Read: Horizontal vs Vertical Scaling
- Sketch: Scaling plan for one of your own systems

### 🗓️ Thursday
- Read: Throughput vs Latency differences
- Research: Which to prioritize and when
- Compare: Latency impact in your past projects

### 🗓️ Friday
- Read: *Grokking System Design Interview* – Ch. 1–2
- Summarize: Key points and patterns

### 🗓️ Saturday
- Design: Simple URL Shortener system diagram
- Task: Identify scaling/failure bottlenecks in old project

### 🗓️ Sunday
- Review: All notes from Week 1
- Explain: Key ideas aloud (Feynman technique)
- Reflect: What was confusing or difficult?

---

## 📅 Week 2: Caching, Databases, and Queues

### 🗓️ Monday
- Read: Caching basics (LRU, LFU, etc.)
- Study: Write-through vs write-behind cache
- Compare: Redis vs Memcached

### 🗓️ Tuesday
- Add Redis: To your PDF drive or image scraper
- Task: Test with sample caching logic

### 🗓️ Wednesday
- Read: SQL vs NoSQL – Use cases and examples
- Research: RDBMS vs Document/Key-Value stores

### 🗓️ Thursday
- Watch: “Kafka in 5 Minutes”
- Compare: Kafka vs RabbitMQ (features, guarantees)

### 🗓️ Friday
- Sketch: Task queue for long-running jobs (e.g., scraping, image vectorization)
- Read: System Design Primer caching section

### 🗓️ Saturday
- Integrate: Add basic queue to one of your projects
- Test: Message delay and retries

### 🗓️ Sunday
- Review: Caching, Queues, DB trade-offs
- Reflect: Which caching or queueing strategy suits your platform best?

---

## 📅 Week 3: Fault Tolerance, CAP, Consistency

### 🗓️ Monday
- Read: CAP Theorem (Martin Kleppmann blog)
- Watch: Visual explanation of CAP trade-offs

### 🗓️ Tuesday
- Study: Circuit Breakers and Retry Patterns
- Research: Exponential backoff with jitter

### 🗓️ Wednesday
- Explore: Leader Election (Raft, Zookeeper basics)
- Task: Draw component flow for high-availability system

### 🗓️ Thursday
- Read: Idempotency – why it matters
- Task: Identify idempotent vs non-idempotent operations in your projects

### 🗓️ Friday
- Design: Payment system (circuit breakers, queues, retries)
- Document: How you’d ensure reliability and consistency

### 🗓️ Saturday
- Explore: Fallbacks and failover strategies
- Add: Retry logic to an existing microservice if possible

### 🗓️ Sunday
- Review: CAP + fault-tolerance strategies
- Reflect: Where could you add circuit breakers in your apps?

---

## 📅 Week 4: DevOps + Observability

### 🗓️ Monday
- Read: Docker – basics, multi-stage builds, Dockerfiles
- Create: Dockerfile for one of your services

### 🗓️ Tuesday
- Run: Docker Compose locally for your app
- Study: Docker volumes and networking

### 🗓️ Wednesday
- Read: GitHub Actions – CI/CD fundamentals
- Create: Basic test + build workflow in `.github/workflows/ci.yml`

### 🗓️ Thursday
- Explore: Prometheus + Grafana
- Watch: Crash course on Prometheus instrumentation

### 🗓️ Friday
- Integrate: Prometheus client into app (Spring Boot, Python, etc.)
- Visualize: Basic Grafana dashboard

### 🗓️ Saturday
- Add: Logging to key services (e.g., with SLF4J or Python logging)
- Study: OpenTelemetry (optional bonus)

### 🗓️ Sunday
- Review: DevOps setup and observability stack
- Reflect: How can you automate more of your workflow?

---

## ✅ Done
<!-- Move completed tasks here -->

## 🧠 Reflections
- What was the hardest concept in this phase?
- What system did you improve the most?
- Where do you want to go deeper?
- Paste links/screenshots of your diagrams, repos, or dashboards
