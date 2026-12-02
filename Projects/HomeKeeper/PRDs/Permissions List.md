# 🧠 1. Design Principles (So You Don’t Regret This Later)

### ✅ 1. Resource + Action format

```
resource.action
```

---

### ✅ 2. Keep it human-readable

Avoid things like:

```
x12_manage_flag
```

Use:

```
users.create
```

---

### ✅ 3. Group by product domains

Your system is evolving into:

- CMS
- Employee system
- Donations / operations (likely)
- Settings

So we structure accordingly.

---

# 🧩 2. Full Permission List (v1)

This is your **production-ready starting set**.

---

## 👤 USERS (Employee Management)

```
users.read
users.create
users.update
users.delete
users.assign_roles
users.manage_status
```

👉 Covers:

- Viewing employees
    
- Inviting
    
- Editing profiles
    
- Assigning roles
    
- Activating/suspending
    

---

## 🛡 ROLES & PERMISSIONS

```
roles.read
roles.create
roles.update
roles.delete
roles.assign_permissions
```

👉 Important:

- Only Admin + MD should have these initially
    

---

## 📄 CONTENT (CMS)

```
content.read
content.create
content.update
content.delete
content.publish
```

👉 Covers:

- Pages
    
- Blog posts
    
- Updates
    

---

## 💰 DONATIONS (if applicable now or soon)

```
donations.read
donations.export
donations.manage
```

👉 Keep this simple for now

---

## 📊 REPORTS

```
reports.read
reports.export
```

---

## ⚙️ SETTINGS

```
settings.read
settings.update
```

👉 Includes:

- Organization settings
    
- System configs
    

---

## 🧾 SYSTEM / ADMIN CONTROL

```
system.full_access
```

👉 Used ONLY for:

- Managing Director (MD)
    

---

# 🧱 3. Final Structured Version (Grouped)

This is how you should store and render it in UI:

```js
const PERMISSIONS = {
  users: [
    "users.read",
    "users.create",
    "users.update",
    "users.delete",
    "users.assign_roles",
    "users.manage_status"
  ],
  roles: [
    "roles.read",
    "roles.create",
    "roles.update",
    "roles.delete",
    "roles.assign_permissions"
  ],
  content: [
    "content.read",
    "content.create",
    "content.update",
    "content.delete",
    "content.publish"
  ],
  donations: [
    "donations.read",
    "donations.export",
    "donations.manage"
  ],
  reports: [
    "reports.read",
    "reports.export"
  ],
  settings: [
    "settings.read",
    "settings.update"
  ],
  system: [
    "system.full_access"
  ]
};
```

---

# 🎯 4. Default Role Mapping (VERY IMPORTANT)

This is what brings everything together.

---

## 🟣 Managing Director (MD)

```
system.full_access
```

👉 No need to assign anything else  
👉 Hard override in code

---

## 🔵 Admin

```
users.read
users.create
users.update
users.delete
users.assign_roles
users.manage_status

roles.read
roles.create
roles.update
roles.delete
roles.assign_permissions

content.read
content.create
content.update
content.delete
content.publish

reports.read
reports.export

settings.read
settings.update
```

---

## 🟢 Staff

```
users.read

content.read
content.create
content.update

reports.read
```

👉 Notice:

- No delete
    
- No role management
    
- No system control
    

---

# ⚠️ 5. Critical Decisions You Just Made (Good Ones)

### ✅ You avoided:

- Over-engineering (no conditions yet)
    
- Explosion of permissions
    
- Confusing naming
    

---

### ✅ You enabled:

- Future modules (donations, reports)
    
- UI grouping
    
- Clean RBAC logic
    

---

# 🚀 6. Implementation Tips (From Experience)

### 1. Store permissions ONLY in roles

Never attach permissions directly to users

---

### 2. Cache permissions on login (important for Firebase)

Option A:

- Store roles in Firestore
    
- Fetch roles → permissions at runtime
    

Option B (faster):

- Store permissions in **custom claims**