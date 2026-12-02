# SurveyXchange

A survey exchange platform for Ghanaian students. Fill others' surveys to earn credits. Use credits to publish yours or boost it to the top.

---

## Tech Stack

|Layer|Technology|
|---|---|
|Backend|Java 21 + Spring Boot 3.2|
|Database|PostgreSQL|
|Auth|JWT (JJWT)|
|Frontend|React 18 + Vite|

---

## Getting Started

### Prerequisites

- Java 21+
- Maven
- PostgreSQL
- Node.js 18+

### 1. Database Setup

```sql
CREATE DATABASE surveyexchange;
```

### 2. Backend

```bash
cd backend

# Update credentials in:
# src/main/resources/application.properties

mvn spring-boot:run
# Runs on http://localhost:8080
```

Spring Boot will auto-create all tables on first run (`ddl-auto=update`).

### 3. Frontend

```bash
cd frontend
npm install
npm run dev
# Runs on http://localhost:5173
```

The Vite dev server proxies `/api` → `http://localhost:8080` automatically.

---

## API Endpoints

### Auth

|Method|Endpoint|Description|
|---|---|---|
|POST|`/api/auth/register`|Register + get 10 credit bonus|
|POST|`/api/auth/login`|Login, returns JWT|

### Surveys

|Method|Endpoint|Description|
|---|---|---|
|GET|`/api/surveys/feed`|Paginated feed (boosted first)|
|GET|`/api/surveys/mine`|Your surveys|
|POST|`/api/surveys`|Create a survey|
|GET|`/api/surveys/:id`|Get survey with questions|
|POST|`/api/surveys/:id/respond`|Submit answers (+1 credit)|
|POST|`/api/surveys/:id/boost`|Boost survey 24h (-5 credits)|
|GET|`/api/surveys/credits/history`|Credit transaction log|
|GET|`/api/surveys/me`|Current user profile|

---

## Credit System

|Action|Credits|
|---|---|
|Sign up|+10|
|Fill a survey|+1|
|Boost a survey|-5|

---

## Project Structure

```
surveyexchange/
├── backend/
│   └── src/main/java/com/surveyexchange/
│       ├── model/          # JPA entities
│       ├── repository/     # Spring Data repositories
│       ├── service/        # Business logic
│       ├── controller/     # REST controllers
│       ├── dto/            # Request/response objects
│       ├── security/       # JWT filter + UserDetailsService
│       └── config/         # Security + CORS config
└── frontend/
    └── src/
        ├── api/            # Axios client
        ├── context/        # Auth context
        ├── components/     # Layout, shared UI
        └── pages/          # Feed, MySurveys, Create, TakeSurvey, Credits
```



With nearly four years of backend engineering experience building high-throughput, fault-tolerant systems, including implementing a standalone Kafka telemetry ingestion service and executing a live migration of 94 million production rows, I am targeting PLN 180/h net. My background directly matches RITS's requirements for event streaming, large-scale data migrations, and robust transaction processing, allowing me to bring immediate architectural value to the team from day one.