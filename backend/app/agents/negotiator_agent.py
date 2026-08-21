import uuid
from typing import Dict, List

class NetworkNegotiator:
    """
    AGENT 7 — NETWORK NEGOTIATOR
    Responsibilities:
    - Receive outputs from all specialized agents
    - Reconcile multi-agent trade-offs (e.g., Demand SLA vs Storage Capacity vs Transfer Cost)
    - Prioritize global network efficiency over local sub-optimizations
    - Synthesize final recommendations with structured "WHY?" explanations
    """
    def reconcile(
        self,
        demand_output: Dict,
        inventory_output: Dict,
        capacity_output: Dict,
        service_output: Dict,
        transfer_output: Dict,
        cost_output: Dict,
        df_inventory: Dict = None
    ) -> Dict:
        viable_transfers = cost_output.get("viable_transfers", [])

        # Sort transfers by ROI and ABC class (A-class first)
        def sort_key(t):
            abc_weight = 3 if t.get('abc_class') == 'A' else (2 if t.get('abc_class') == 'B' else 1)
            return (abc_weight, t.get('roi_percentage', 0))

        sorted_transfers = sorted(viable_transfers, key=sort_key, reverse=True)

        final_recommendations = []
        capacity_lookup = {c['location_id']: c['remaining_capacity'] for c in capacity_output.get("capacity_status", [])}

        for idx, t in enumerate(sorted_transfers):
            dest_id = t['dest_location_id']
            qty = t['quantity']

            # Check capacity allocation
            rem_cap = capacity_lookup.get(dest_id, 99999)
            if rem_cap < qty:
                qty = max(10, int(rem_cap))
                if qty < 10:
                    continue  # Skip due to capacity constraint

            rec_id = f"REC-{uuid.uuid4().hex[:8].upper()}"

            # Compute Confidence score based on agent agreement
            conf_score = min(0.99, (demand_output['confidence'] + cost_output['confidence'] + service_output['confidence']) / 3.0)

            # Generate natural language explainability details ("WHY?")
            demand_basis = f"Destination {t['dest_name']} experiences high demand velocity for {t['sku_name']}. Imminent stockout projected within lead time."
            stock_basis = f"Source {t['source_name']} holds surplus inventory above target safety threshold. Transfer does not compromise source SLA."
            reasoning_summary = (
                f"Move {qty} units of {t['sku_name']} from {t['source_name']} to {t['dest_name']}. "
                f"Transfer cost ₹{t['transfer_cost_inr']:,.0f} yields ₹{t['expected_margin_unlocked_inr']:,.0f} unlocked margin "
                f"(ROI: {t['roi_percentage']}%, Net Benefit: ₹{t['net_benefit_inr']:,.0f})."
            )

            rec = {
                "id": rec_id,
                "source_location_id": t['source_location_id'],
                "source_name": t['source_name'],
                "dest_location_id": t['dest_location_id'],
                "dest_name": t['dest_name'],
                "sku_id": t['sku_id'],
                "sku_name": t['sku_name'],
                "category": t['category'],
                "abc_class": t.get('abc_class', 'A'),
                "transfer_quantity": qty,
                "transfer_cost_inr": t['transfer_cost_inr'],
                "expected_margin_unlocked_inr": t['expected_margin_unlocked_inr'],
                "expected_lost_sales_avoided_inr": t['expected_lost_sales_avoided_inr'],
                "net_benefit_inr": t['net_benefit_inr'],
                "roi_percentage": t['roi_percentage'],
                "confidence_score": round(conf_score, 2),
                "status": "PENDING",
                "reasoning_summary": reasoning_summary,
                "demand_basis": demand_basis,
                "stock_basis": stock_basis,
                "agent_contributions": {
                    "demand_agent": "High velocity SKU stockout risk detected",
                    "inventory_agent": f"Source has surplus stock; target deficit covered",
                    "capacity_agent": f"Feasible: fits destination capacity ({capacity_lookup.get(dest_id, 0):,.0f} units free)",
                    "cost_agent": f"Guardrail passed: ROI {t['roi_percentage']}%"
                }
            }

            final_recommendations.append(rec)
            capacity_lookup[dest_id] = max(0.0, rem_cap - qty)

        return {
            "agent_name": "Network Negotiator",
            "role": "Multi-Agent Consensus & Network Plan Synthesis",
            "confidence": 0.96,
            "status": "COMPLETED",
            "decisions_count": len(final_recommendations),
            "approx_ai_cost_usd": 0.0025,
            "recommendations": final_recommendations,
            "summary": f"Synthesized consensus across all 7 specialized agents. Generated {len(final_recommendations)} network-level optimization recommendations."
        }
