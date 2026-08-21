# NetworkIQ Multi-Agent Workflow & Governance

NetworkIQ uses a team of **8 specialized cooperating agents** rather than relying on a single generic LLM prompt. Each agent has explicit domain responsibilities, structured JSON inputs/outputs, confidence scoring, and strict economic guardrails.

---

## 1. The 8 Cooperating Agents

1. **Demand Agent**: Analyzes SKU demand velocity, volatility, and confidence intervals. Identifies high-risk stockout candidates.
2. **Inventory Agent**: Evaluates current stock positions, calculates target safety stocks ($SS = Z \times \sigma_d \times \sqrt{L}$), and detects overstock/understock nodes.
3. **Capacity Agent**: Enforces physical storage limits across fulfillment centers and retail locations.
4. **Service Level Agent**: Ensures high-velocity A-Class SKUs achieve 98%+ customer availability.
5. **Transfer Agent**: Matches surplus locations with deficit locations and constructs feasible transit routes.
6. **Cost & Margin Agent**: Evaluates holding costs vs transfer costs, enforcing the strict economic guardrail:
   $$\text{Transfer Cost} \le \text{Expected Margin Unlocked}$$
7. **Network Negotiator Agent**: Reconciles trade-offs between agents and synthesizes network-wide recommendations with structured "WHY?" rationale breakdowns.
8. **Self-Check Auditor Agent**: Performs deterministic sanity validation (non-negativity, capacity limits, guardrail compliance) before returning recommendations to human planners.

---

## 2. Tiered Reasoning (AI Cost Optimization)

To prevent unnecessary API expenses:
- **A-Class SKUs (Top 20% Revenue/Demand)**: Full multi-agent reasoning, deep LLM explanation generation, detailed ROI analysis.
- **B-Class SKUs (Next 30% Revenue/Demand)**: Standard multi-agent optimization with template-assisted rationale.
- **C-Class SKUs (Bottom 50% Long-Tail)**: Deterministic mathematical optimization solver (SciPy / OR-Tools).
