# NetworkIQ System Architecture

NetworkIQ is an enterprise-grade AI & Operations Research platform designed for modern Indian retail networks. It balances SKU-level demand, location capacities, inventory availability, holding costs, transfer costs, lead times, service levels, and profit margins.

---

## 1. High-Level Architecture Diagram

```mermaid
graph TD
    Data[Indian Retail Network Data] --> Preprocessor[Data Preprocessor & ABC Classifier]
    Preprocessor --> Forecaster[Demand Forecaster Engine]
    
    subgraph Multi-Agent Platform
        Forecaster --> Agent1[Agent 1: Demand Agent]
        Forecaster --> Agent2[Agent 2: Inventory Agent]
        Preprocessor --> Agent3[Agent 3: Capacity Agent]
        Preprocessor --> Agent4[Agent 4: Service Level Agent]
        
        Agent1 & Agent2 & Agent3 & Agent4 --> Agent5[Agent 5: Transfer Agent]
        Agent5 --> Agent6[Agent 6: Cost & Margin Agent]
        Agent6 --> Agent7[Network Negotiator]
        Agent7 --> Agent8[Self-Check Auditor]
    end

    subgraph Mathematical Baseline
        Preprocessor --> ClassicalSolver[Classical Deterministic LP Solver OR-Tools / SciPy]
    end

    Agent8 --> PlannerUI[Human-in-the-Loop Planner Approval]
    ClassicalSolver --> Benchmark[Head-to-Head Benchmark]
    Agent8 --> Benchmark
```

---

## 2. Monorepo Structure

```
networkiq/
├── frontend/
│   ├── src/
│   │   ├── components/ (Navbar, Sidebar, WhyModal)
│   │   ├── pages/ (Dashboard, Network, SKUs, Optimize, Recommendations, Agents, Approval, Simulator, Benchmark, Audit, Settings)
│   │   ├── services/ (API Axios client)
│   │   ├── types/ (TypeScript definitions)
│   │   └── index.css (Glassmorphism design system)
│   └── package.json
├── backend/
│   ├── app/
│   │   ├── api/ (FastAPI REST Endpoints)
│   │   ├── agents/ (8 Specialized Cooperating Agents + Pipeline)
│   │   ├── optimization/ (Classical Solver Baseline)
│   │   ├── forecasting/ (Demand Forecaster)
│   │   ├── data_pipeline/ (Data Preprocessor & ABC Classifier)
│   │   ├── database/ (SQLAlchemy models & SQLite connection)
│   │   ├── schemas/ (Pydantic schemas)
│   │   └── main.py (FastAPI entrypoint)
│   ├── tests/ (Pytest test suite)
│   └── requirements.txt
├── data/
│   └── sample/ (Demo dataset generator & CSV files)
├── docs/ (Architecture, AI-workflow, Optimization, Demo Script)
└── README.md
```

---

## 3. Database Entity Relationship Diagram (ERD)

- **SKUs**: `id`, `name`, `category`, `unit_price_inr`, `unit_cost_inr`, `margin_rate`, `lead_time_days`, `abc_class`.
- **Locations**: `id`, `name`, `region`, `city`, `capacity_units`, `holding_cost_multiplier`.
- **Inventory**: `location_id`, `sku_id`, `current_stock`, `daily_demand_mean`, `daily_demand_std`, `stockout_risk_score`, `safety_stock_target`.
- **TransferMatrix**: `source_location_id`, `dest_location_id`, `distance_km`, `transit_lead_time_hours`, `base_transfer_cost_per_unit_inr`.
- **Recommendations**: `id`, `source_location_id`, `dest_location_id`, `sku_id`, `transfer_quantity`, `transfer_cost_inr`, `net_benefit_inr`, `status`, `reasoning_summary`, `demand_basis`, `stock_basis`.
- **AuditLogs**: `id`, `timestamp`, `actor`, `action`, `decision`, `financial_impact_inr`, `reason`.
