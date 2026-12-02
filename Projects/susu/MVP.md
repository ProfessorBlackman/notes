1. Database Design:
   ```
   MVP Database Entities:
   - Users (id, name, email, password)
   - Budgets (id, user_id, name, period_start, period_end)
   - Pots (id, budget_id, name, allocated_amount, current_balance)
   - Transactions (id, pot_id, amount, type[income/expense], description, date)
   ```

2. Technical Implementation Plan:

A. Authentication System
   - User registration
   - Login/logout functionality
   - Password reset (basic email)

B. Budget Management
   - Create new budget
   - Set budget period
   - Basic budget overview dashboard

C. Pot System
   - Create pots within a budget
   - Allocate money to pots
   - Display pot balances
   - Basic pot transaction validation (prevent overspending)

D. Transaction Management
   - Add new transactions
   - Categorize transactions by pot
   - Update pot balances on transaction
   - View transaction history

E. Basic Reporting
   - Current balance per pot
   - Simple transaction list
   - Basic spending overview

Development Order:
1. Set up project structure and basic auth
2. Implement budget creation
3. Add pot management
4. Build transaction system
5. Create basic reporting