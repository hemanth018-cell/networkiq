# NetworkIQ Optimization Methodology & Classical Baseline

NetworkIQ combines deterministic mathematical optimization (OR-Tools / SciPy Linear Programming) with multi-agent qualitative reasoning.

---

## 1. Classical Optimization Baseline

The classical baseline solves a deterministic Linear Program:

$$\text{Minimize } Z = \sum_{l, k} h_l \cdot I_{l, k} + \sum_{s, d, k} c_{s,d} \cdot Q_{s,d,k} + \sum_{d, k} p_k \cdot \text{Deficit}_{d,k}$$

Subject to:
1. **Inventory Conservation**: $\sum_d Q_{s,d,k} \le \text{Surplus}_{s,k}$
2. **Storage Capacity**: $\sum_k (I_{l,k} + \sum_s Q_{s,l,k}) \le \text{Capacity}_l$
3. **Non-Negativity**: $Q_{s,d,k} \ge 0, \quad I_{l,k} \ge 0$
4. **Economic Guardrail**: $c_{s,d} \le \text{Margin}_k$

---

## 2. NetworkIQ AI Value Add

Why combine AI with mathematical optimization?
- **Numerical Feasibility**: Managed deterministically by SciPy / OR-Tools LP solver.
- **Strategic Prioritization**: AI Agents dynamically adjust SLA targets based on SKU velocity and customer lifetime value.
- **Explainability**: Translates complex linear program shadow prices into natural language "WHY?" rationale for human planners.
- **Human-in-the-Loop Negotiation**: Resolves multi-objective trade-offs that cannot be easily captured in a single static cost matrix.
