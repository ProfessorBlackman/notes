## Product: MedVerify Backend (FastAPI)

## Status: Draft v1

---

# 1. Purpose

Design and implement backend infrastructure that supports anonymous device identities while protecting upload endpoints and mutation endpoints from abuse.

The backend must:

- Support anonymous users
    
- Secure uploads
    
- Prevent replay attacks
    
- Limit abuse
    
- Enable moderation actions
    
- Scale efficiently
    

---

# 2. Goals

## Primary Goals

- Anonymous persistent identities
    
- Secure API mutations
    
- Secure upload workflows
    
- Device-level moderation
    
- Replay protection
    
- Abuse detection
    

## Non-Goals

- Username/password authentication
    
- Email login
    
- Social login
    
- Multi-user account management
    

---

# 3. Architecture Responsibilities

Backend owns:

- Device registration
    
- Token issuance
    
- Signature validation
    
- Upload authorization
    
- Rate limiting
    
- Risk scoring
    
- Device blocking
    
- Logging
    

---

# 4. Database Requirements

## User Table

```python
class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True)

    user_id = Column(Text, unique=True)

    device_public_id = Column(Text, unique=True)

    device_secret_hash = Column(Text)

    fcm_token = Column(Text)

    strike_count = Column(Integer)

    risk_score = Column(Float)

    is_blocked = Column(Boolean)

    created_at = Column(DateTime)

    last_seen = Column(DateTime)
```

---

# 5. Device Registration API

## Endpoint

```text
POST /register-device
```

Request:

```json
{
   "device_public_id": "uuid",
   "platform": "android",
   "app_version": "1.0.0"
}
```

Backend actions:

- Validate payload
    
- Create anonymous identity
    
- Store hashed secret
    
- Issue tokens
    

Response:

```json
{
   "access_token": "...",
   "refresh_token": "...",
   "user_id": "..."
}
```

---

# 6. Authentication Layer

## Access Tokens

Requirements:

- JWT based
    
- Expiration: 15–60 minutes
    
- Signed server-side
    

Payload:

```json
{
   "sub": "user_id",
   "device": "device_public_id"
}
```

---

## Refresh Tokens

Requirements:

- Long-lived
    
- Revocable
    
- Rotatable
    

---

# 7. Request Signature Validation

Required headers:

```text
Authorization: Bearer token

X-Device-ID: id

X-Timestamp: unix_time

X-Signature: signature
```

Validation:

- Verify JWT
    
- Verify timestamp window
    
- Verify signature
    
- Verify blocked state
    

---

# 8. Upload Protection

Flow:

```text
Client
 ↓
Request upload authorization
 ↓
Validate identity
 ↓
Generate upload URL
 ↓
Upload
 ↓
Verify file
```

Validation:

- MIME validation
    
- Malware scan
    
- File size validation
    
- Duplicate detection
    

---

# 9. Abuse Protection

Rate limit dimensions:

- Device ID
    
- IP
    
- Risk score
    

Default limits:

```text
Uploads:
50/hour

Scans:
10/minute

Mutations:
100/hour
```

---

# 10. Moderation Features

Support:

- Device blocking
    
- Strike tracking
    
- Risk scoring
    
- Soft bans
    

---

# 11. Logging Requirements

Track:

- Registration failures
    
- Signature failures
    
- Upload failures
    
- Abuse events
    
- Device bans
    

---

# 12. Success Metrics

- <1% abuse rate
    
- <0.1% unauthorized mutations
    
- 99.9% API uptime
    
- <100ms auth overhead