# Technical Architecture Plan

## 1. Backend (Django)

### Core Apps Structure
```
backend/
├── accounts/          # User management
├── budgets/           # Budget and pot management
├── transactions/      # Transaction handling
├── analytics/         # Future: Financial analysis
├── integrations/      # Future: External service connections 
└── api/              # API endpoints
```

### Key Components

#### Accounts App
- Custom User Model
  ```python
  class User(AbstractUser):
      phone_number = models.CharField(max_length=15, unique=True)
      preferred_currency = models.CharField(max_length=3, default='GHS')
      notification_preferences = models.JSONField(default=dict)
```

#### Budgets App
- Models
  ```python
  class Budget(models.Model):
      user = models.ForeignKey(User, on_delete=models.CASCADE)
      name = models.CharField(max_length=100)
      start_date = models.DateField()
      end_date = models.DateField()
      total_amount = models.DecimalField(max_digits=10, decimal_places=2)
      created_at = models.DateTimeField(auto_now_add=True)

  class Pot(models.Model):
      budget = models.ForeignKey(Budget, on_delete=models.CASCADE)
      name = models.CharField(max_length=100)
      allocated_amount = models.DecimalField(max_digits=10, decimal_places=2)
      current_balance = models.DecimalField(max_digits=10, decimal_places=2)
      category = models.CharField(max_length=50)  # e.g., 'groceries', 'utilities'
```

#### Transactions App
- Models
  ```python
  class Transaction(models.Model):
      pot = models.ForeignKey(Pot, on_delete=models.CASCADE)
      amount = models.DecimalField(max_digits=10, decimal_places=2)
      transaction_type = models.CharField(max_length=10)  # 'income' or 'expense'
      description = models.TextField()
      date = models.DateTimeField()
      category = models.CharField(max_length=50)
      status = models.CharField(max_length=20)  # 'pending', 'completed', 'failed'
```

### API Structure (DRF)
```
api/
├── v1/
│   ├── auth/
│   │   ├── login/
│   │   ├── register/
│   │   └── password-reset/
│   ├── budgets/
│   ├── pots/
│   └── transactions/
```

## 2. Frontend (Next.js)

### Project Structure
```
frontend/
├── app/
│   ├── dashboard/
│   ├── budgets/
│   ├── transactions/
│   └── settings/
├── components/
│   ├── ui/              # Reusable UI components
│   ├── forms/           # Form components
│   ├── charts/          # Financial charts
│   └── layouts/         # Layout components
├── lib/
│   ├── api/            # API client
│   ├── utils/          # Utility functions
│   └── hooks/          # Custom hooks
└── types/              # TypeScript types
```

### Key Features Implementation

#### Authentication Flow
1. JWT-based authentication
2. Token refresh mechanism
3. Protected routes
4. Session management

#### State Management
```typescript
// Using React Query for server state
export function useBudget(budgetId: string) {
  return useQuery(['budget', budgetId], () => 
    api.budgets.get(budgetId));
}

// Local state management with Zustand
interface AuthStore {
  user: User | null;
  setUser: (user: User | null) => void;
}

export const useAuthStore = create<AuthStore>((set) => ({
  user: null,
  setUser: (user) => set({ user }),
}));
```

## 3. Security Measures

### Backend Security
1. Django Security Middleware
2. CORS configuration
3. Rate limiting
4. Input validation
5. SQL injection prevention

### Frontend Security
1. XSS prevention
2. CSRF protection
3. Secure local storage handling
4. Input sanitization

## 4. Database Design

### Tables and Relationships
```sql
-- Key relationships and constraints
ALTER TABLE budgets
ADD CONSTRAINT fk_user
FOREIGN KEY (user_id) REFERENCES users(id);

ALTER TABLE pots
ADD CONSTRAINT fk_budget
FOREIGN KEY (budget_id) REFERENCES budgets(id);

ALTER TABLE transactions
ADD CONSTRAINT fk_pot
FOREIGN KEY (pot_id) REFERENCES pots(id);
```

## 5. API Endpoints

### Core Endpoints
```
POST   /api/v1/auth/login
POST   /api/v1/auth/register
GET    /api/v1/budgets
POST   /api/v1/budgets
GET    /api/v1/budgets/{id}
GET    /api/v1/budgets/{id}/pots
POST   /api/v1/pots/{id}/transactions
GET    /api/v1/transactions
```

## 6. Development Workflow

### Setup Steps
1. Initialize Django project with poetry
2. Set up Next.js with TypeScript
3. Configure development environment
4. Set up linting and formatting
5. Initialize test environment

### Development Process
1. Feature branch workflow
2. PR reviews
3. Automated testing
4. Staging deployment
5. Production deployment