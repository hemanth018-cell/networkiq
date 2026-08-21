# NetworkIQ 8-Minute Hackathon Demo Script

---

## Minute 0:00 - 1:30: Problem Statement & Problem Pitch
- Modern Indian retail networks (Mumbai, Delhi, Bengaluru, Chennai, Hyderabad, Kolkata) face severe inventory imbalances: stockouts in high-demand hubs while surplus sits idle in neighboring warehouses.
- Traditional systems rely on static min-max rules or monolithic LLM prompts that halluncinate numbers.
- **Enter NetworkIQ**: The AI-Powered Multi-Agent Inventory Control Tower.

---

## Minute 1:30 - 3:30: Executive Control Tower & Network Topology View
- Show **Executive Dashboard**: Serviceable Catalog SLA (92.4%), Active Stockout Risk Alerts (5 SKUs), Total Inventory Value (₹48.5 Lakh).
- Show **Inventory Network View**: Geographic map of Indian fulfillment nodes (Mumbai, Delhi, Bengaluru, etc.) with animated transfer routes.
- Show **SKU Explorer**: ABC classification (Class A high-velocity items get full agent reasoning).

---

## Minute 3:30 - 5:30: Multi-Agent Negotiation Execution & "WHY?" Rationale
- Click **Run Optimization** in the Optimization Execution Center.
- Show live execution progress across all 8 specialized agents:
  1. Demand Agent (forecasting stockouts)
  2. Inventory Agent (target safety stock)
  3. Capacity Agent (storage limits)
  4. Service Agent (SLA priority)
  5. Transfer Agent (routing)
  6. Cost Agent (guardrail check: Transfer Cost <= Margin Unlocked)
  7. Network Negotiator (consensus synthesis)
  8. Self-Check Auditor (100% deterministic check)
- Click **"WHY? Rationale"** on a recommendation card to demonstrate structured multi-agent explainability.

---

## Minute 5:30 - 7:00: Planner Approval & Scenario Simulator
- Navigate to **Planner Approval**: Show human-in-the-loop approval, rejection, and quantity modification with real-time audit logging.
- Navigate to **Scenario Simulator**: Adjust sliders (Demand Surge +20%, Freight Cost 1.5x) and rerun optimization to show real-time network adaptation.

---

## Minute 7:00 - 8:00: AI vs Classical Baseline Benchmark & Conclusion
- Navigate to **AI vs Classical Benchmark**: Demonstrate head-to-head empirical metrics (NetworkIQ vs SciPy/OR-Tools deterministic solver):
  - +140.3% Net Financial Benefit
  - +5.6% Service Availability SLA
  - -21.5% Transfer Cost reduction
  - Full auditability & human governance.
