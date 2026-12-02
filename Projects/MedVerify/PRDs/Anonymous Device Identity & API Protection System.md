### Product: MedVerify Backend Security Layer

### Status: Draft v1

---

# 1. Overview

## Purpose

Design and implement an authentication and protection system for MedVerify that enables anonymous access while protecting sensitive API endpoints from abuse, impersonation, spam uploads, and malicious modifications.

The system should support:

- Anonymous users without account creation
- Secure file uploads
- Secure mutation endpoints
- Device-level identity persistence
- Abuse prevention and rate limiting
- Low friction onboarding

---

# 2. Problem Statement

Traditional authentication systems require usernames, emails, or phone numbers. MedVerify aims to minimize onboarding friction by allowing users to use the platform without creating accounts.

Without authentication, the platform is vulnerable to:

- Upload spam
- Device impersonation
- Replay attacks
- API abuse
- Unauthorized data modifications
- Bot traffic
- Storage abuse via file uploads

A lightweight anonymous identity layer is required.

---

# 3. Goals

## Primary Goals

- Enable anonymous but persistent user identities
- Protect write endpoints from abuse
- Secure file uploads
- Reduce friction for first-time users
- Prevent replay attacks
- Enable moderation and banning

## Non-Goals

- User accounts
- Password authentication
- Email verification
- Social login
- Multi-device synchronization

---

# 4. User Stories

### Anonymous User

As a first-time user,

I want to use the app immediately,

So that I do not need to create an account.

---

### Returning User

As a returning user,

I want the app to recognize my device,

So that my previous activity remains associated with me.

---

### Backend System

As the backend,

I want to verify requests originate from legitimate devices,

So that malicious traffic is reduced.

---

### Operations Team

As an administrator,

I want to block abusive devices,

So that platform integrity is maintained.

---

# 5. High-Level Architecture

```text
App Install
    ↓
Generate Device Identity
    ↓
Register Device
    ↓
Receive Access Token
    ↓
Authenticated API Calls
    ↓
Protected Upload / Mutation Endpoints
```

---

# 6. Device Identity System

## Device Registration Flow

### On First Launch

Client performs:

1. Generate Device Public ID (UUID)
2. Generate Device Secret (256-bit random value)
3. Store secret securely
4. Register with backend

### Request

```json
POST /register-device

{
  "device_public_id": "uuid",
  "platform": "android",
  "app_version": "1.0.0"
}
```

### Backend Actions

- Create anonymous user identity
- Hash device secret
- Store device metadata
- Issue tokens

### Response

```json
{
   "access_token": "...",
   "refresh_token": "...",
   "user_id": "..."
}
```

---

# 7. Database Model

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

# 8. Token System

## Access Token

Purpose:

- Authenticate requests

Properties:

- JWT
- 15–60 minute expiry

Payload:

```json
{
   "sub": "user_id",
   "device": "device_public_id",
   "exp": 123456
}
```

---

## Refresh Token

Purpose:

- Renew sessions

Properties:

- Long-lived
- Rotatable
- Revocable

---

# 9. Request Signing

## Goal

Prevent:

- Replay attacks
    
- Forged requests
    
- Traffic cloning
    

---

## Required Headers

```text
Authorization: Bearer <token>

X-Device-ID: device_public_id

X-Timestamp: unix_timestamp

X-Signature: HMAC_SIGNATURE
```

---

## Signature Algorithm

```text
signature =
HMAC_SHA256(
 device_secret,
 method +
 path +
 timestamp +
 body_hash
)
```

Backend validates:

- Signature
    
- Timestamp window
    
- Token ownership
    

---

# 10. Secure File Upload System

## Requirements

Uploads must never directly hit storage.

---

## Flow

```text
Client
   ↓
Request Upload Permission
   ↓
Backend Validates Request
   ↓
Generate Presigned URL
   ↓
Client Uploads File
   ↓
Backend Verifies Upload
```

---

## Validation Rules

- Max upload size
- MIME validation
- Malware scanning
- Duplicate detection
- Allowed extensions
- Image dimension validation

---

# 11. Abuse Prevention

## Rate Limiting

Apply limits by:

- Device ID
- IP Address
- Risk score

Example Limits:

```text
Scans:
10 requests / minute

Uploads:
50 uploads / hour

Mutations:
100 requests / hour
```

---

## Risk Scoring

Increase score for:

- Upload spikes
- Invalid signatures
- Repeated failures
- Multiple IP changes

---

## Temporary Restrictions

Actions:

- Soft throttle
- Upload suspension
- Permanent block

---

# 12. Device Blocking

Admin capabilities:

- Block device
- Reset strikes
- Mark device suspicious

Blocked devices receive:

```json
{
   "error": "device_blocked"
}
```

---

# 13. Security Requirements

## Secrets Storage

Android:
- Android Keystore

iOS:
- Keychain

Backend:
- Store only hashed secrets

---

## Transport Security

Mandatory:
- HTTPS only
- TLS 1.2+

---

## Replay Protection

Reject requests when:
- Timestamp exceeds allowed skew
- Signature mismatch occurs

---

# 14. Metrics

Track:
- Registrations/day
- Upload failures
- Abuse attempts
- Device bans
- Upload volume/device
- Signature validation failures

---

# 15. Open Questions

- Device reset strategy?
- Multiple devices per anonymous identity?
- Migration path to optional accounts?
- Risk threshold tuning?
- Storage provider selection?

---

# 16. Success Metrics

System considered successful if:
- Less than 1% abusive upload rate
- Less than 0.1% unauthorized modifications
- Less than 5 second onboarding time
- Less than 2% failed legitimate requests
- 99.9% API availability