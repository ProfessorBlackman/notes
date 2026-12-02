## 1. 📌 Overview

This document defines the **financial dashboards** for the Managing Director (MD).

These dashboards transform raw financial data into **clear, actionable insights** to support:

- Daily decision-making
- Financial oversight
- Sustainability tracking

---

## 2. 🎯 Objectives

### Primary Objectives

- Provide a **real-time snapshot of financial health**
- Clearly show **income vs expenses**
- Highlight **sources of income**
- Enable quick identification of financial risks

### Secondary Objectives

- Reduce reliance on manual reports
- Improve transparency and accountability
- Support strategic planning

---

## 3. 👤 Target User

### Managing Director (MD)

- Needs quick, high-level insights
- Limited time → prefers summaries over raw data
- Focused on:
    - Sustainability
    - Risk
    - Growth

---

## 4. 🧭 Dashboard Structure

### Navigation Tabs

1. Overview (Default)
2. Income
3. Expenses
4. Business Performance
5. Donations
6. Cash Flow
7. Approvals

---

## 5. 🏠 Dashboard Modules

---

# 5.1 Executive Overview Dashboard (DEFAULT)

## 🎯 Purpose

Provide a **daily financial snapshot**.

---

## 📊 KPI Cards

- Total Income (Today / Month-to-Date)
- Total Expenses (Today / Month-to-Date)
- Net Cash Flow
    - Income - Expenses
- Cash Balance _(if enabled)_
- Pending Transactions

---

## 📈 Visualizations

- Income vs Expenses (trend chart)
- Daily financial trend (last 7–30 days)

---

## 🚨 Alerts

- High expenses today
- No income recorded today
- Pending approvals

---

## ✅ Acceptance Criteria

- MD can understand financial status within **5 seconds**
- Data updates in near real-time

---

---

# 5.2 Income Dashboard

## 🎯 Purpose

Show **where money is coming from**.

---

## 📊 Metrics

### Income by Source Type

- Business
- Donations
- Grants
- Sponsorships

---

### Income by Business Unit

- Revenue per business

---

### Key KPI

- % Income from Business vs Donations

---

## 📈 Visualizations

- Pie chart (income distribution)
- Bar chart (business unit performance)
- Monthly income trend

---

## ✅ Acceptance Criteria

- MD can identify primary income source instantly
- Clear differentiation between sustainable vs dependent income

---

---

# 5.3 Expense Dashboard

## 🎯 Purpose

Track and control spending.

---

## 📊 Metrics

### Expense by Category

- Inventory
- Salary
- Rent
- Utilities
- Logistics
- Misc

---

## 📈 Visualizations

- Category breakdown (pie chart)
- Monthly expense trend
- Category comparison (bar chart)

---

## 🚨 Alerts

- Sudden spikes in any category
- High “misc” expenses

---

## ✅ Acceptance Criteria

- MD can identify overspending areas quickly

---

---

# 5.4 Business Performance Dashboard

## 🎯 Purpose

Evaluate side businesses supporting the orphanage.

---

## 📊 Metrics (Per Business Unit)

- Revenue
- Expenses
- Profit / Loss
- Profit Margin

---

## 📈 Visualizations

- Revenue vs Expenses per business
- Profit trend over time

---

## 🚨 Alerts

- Negative profit (loss)
- Declining revenue

---

## ✅ Acceptance Criteria

- MD can identify best and worst performing businesses

---

---

# 5.5 Donations Dashboard

## 🎯 Purpose

Track donor activity and dependency.

---

## 📊 Metrics

- Total Donations (MTD / YTD)
- Number of Donors
- Average Donation Value

---

## 📈 Visualizations

- Donation trend over time
- Repeat vs new donors

---

## ✅ Acceptance Criteria

- MD can assess donation stability and trends

---

---

# 5.6 Cash Flow Dashboard (CRITICAL)

## 🎯 Purpose

Monitor inflow vs outflow and prevent cash shortages.

---

## 📊 Metrics

- Total Inflow
- Total Outflow
- Net Cash Flow

---

## 📈 Visualizations

- Inflow vs Outflow trend
- Cash flow over time

---

## 🔥 Key Metric

- Burn Rate (rate of spending)

---

## 🚨 Alerts

- Negative cash flow streak
- Low cash reserves

---

## ✅ Acceptance Criteria

- MD can quickly determine if finances are sustainable

---

---

# 5.7 Approvals & Pending Actions Dashboard

## 🎯 Purpose

Enable quick decision-making.

---

## 📋 Sections

- Pending Expenses (awaiting approval)
- Pending Income Confirmations
- Flagged Transactions

---

## ✅ Acceptance Criteria

- MD can act on pending items within seconds

---

---

## 6. 🧠 Key Metrics Definitions

- **Net Cash Flow** = Total Income - Total Expenses
- **Burn Rate** = Average daily or monthly expenses
- **Income Dependency Ratio** = Donations / Total Income
- **Profit (per business)** = Revenue - Expenses

---

## 7. ⚙️ Data Requirements

Dashboards pull from:

- Income
- Expense
- BusinessUnit
- MonetaryDonation
- Employee (for attribution)

---

## 8. 🚀 MVP Scope

### Included

- Overview dashboard
- Income dashboard
- Expense dashboard
- Basic charts and KPIs

---

### Phase 2

- Business performance dashboard
- Cash flow dashboard
- Donations dashboard

---

### Phase 3

- Alerts engine
- Forecasting
- Advanced analytics

---

## 9. 🔮 Future Enhancements

- Predictive financial insights
- Budget vs actual tracking
- Scenario simulations
- Mobile-friendly dashboards

---

## 10. 🎯 Success Criteria

- MD logs in daily and understands financial health in <10 seconds
- Reduction in financial blind spots
- Improved decision-making speed

---

## 11. ✅ Summary

This dashboard system ensures:

- Financial clarity
- Accountability
- Sustainability tracking

---

## 🔑 Core Philosophy

> **“Make financial health visible at a glance.”**

The dashboards prioritize:

- Simplicity
- Actionability
- Real-world usefulness

---

If you want next, we can:

- Design **actual UI wireframes (clean, luxury minimal style)**
    
- Define **exact queries for each widget**
    
- Or map this into a **React dashboard implementation**

m.riedel@sielaff.de