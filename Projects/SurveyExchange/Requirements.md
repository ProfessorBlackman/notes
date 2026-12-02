## Functional requirements
### Authentication

- User can register with email, password, name, institution, and field of study 
- New accounts receive 10 credit signup bonus automatically on registration 
- User can log in and receive a JWT token valid for 24 hours 
- All non-auth endpoints require a valid Bearer token 

### Survey management

- User can create a survey with a title, description, category, estimated time, and target response count 
- Survey questions support 5 types: multiple choice, checkbox, short text, rating (1–5), yes/no 
- User can view all surveys they have created with response counts and progress 
- User can view a single survey with all its questions before responding 
### Survey feed

- Feed shows only surveys from other users that the current user has not yet responded to
- Boosted surveys (with a valid boost expiry) always appear above non-boosted surveys in the feed 
- Feed is paginated (10 per page) and filterable by category 

### Responding to surveys

- User can submit answers to a survey, with one response per user per survey enforced 
- Submitting a response awards the respondent +1 credit and increments the survey's response count 
- A user cannot respond to their own survey 

### Credits & boosting

- User can boost one of their own surveys for 5 credits; boost lasts 24 hours 
- Boost is rejected if the user's credit balance is below 5 
- Every credit change (earn, spend, signup bonus) is recorded as an immutable transaction log entry 
- User can view their full credit transaction history in reverse chronological order

## Non-functional requirements

### Security

- Passwords   be hashed with BCrypt before storage — never stored in plain text 
- JWT secret   be at least 256 bits and stored in config, not hardcoded in source 
- CORS must only allow requests from configured frontend orig ust

### Data integrity

- Credit deduction and response recording must be atomic — a failed delivery never silently grants credits 
- One-response-per-user-per-survey constraint must be enforced at the database level (unique index), not just application level 
- Credit transaction records must never be updated or deleted — append-only 

### Performance

- Feed query must use database-level ordering (boosted first) — not in-memory sort after fetch 
- API responses for the feed and survey detail should return within 500ms under normal load 

### Maintainability

- Backend uses a layered architecture: controller → service → repository — no business logic in controllers 
- Database schema is managed by JPA/Hibernate — no manual SQL migration scripts for the MVP 

### Usability
- API returns meaningful error messages with appropriate HTTP status codes (400, 401, 403, 404)
- Frontend credit balance updates immediately after a survey is filled or a boost is purchased — no page reload required


30 requirements total across both categories. A few things worth noting:

The most critical non-functional ones to get right are the **data integrity** trio — atomic credit transactions, the DB-level unique constraint on responses, and append-only credit logs. These are the easiest to skip under time pressure but the most likely to cause embarrassing demo bugs (e.g. someone filling a survey twice and getting double credits).

For the feed ordering NFR, the JPQL query in the scaffolded code already handles this at the DB level with the `CASE WHEN isBoosted` ordering — so that's already done.

Everything marked **must** is already implemented in the scaffold. The **should** items are mostly polish — credit history page, proper error responses, and instant balance refresh — which are also already in the code. So you're actually in good shape to start building on top of what's there.