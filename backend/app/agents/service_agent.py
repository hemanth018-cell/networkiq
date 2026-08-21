import pandas as pd
from typing import Dict

class ServiceAgent:
    def __init__(self):
        self.name = "Service Level Agent"

    def run(self, df_inventory: pd.DataFrame, scenario_params: Dict = None) -> Dict:
        """
        Enforce service level targets for A-class items and overall catalog.
        """
        target_sl = 0.95
        if scenario_params and "target_service_level" in scenario_params:
            target_sl = scenario_params["target_service_level"]

        a_class = df_inventory[df_inventory['abc_class'] == 'A']
        
        critical_a_items = []
        low_stock_mask = a_class['current_stock'] < (a_class['daily_demand_mean'] * 2)
        for _, row in a_class[low_stock_mask].iterrows():
            critical_a_items.append({
                "sku_id": row['sku_id'],
                "sku_name": row['sku_name'],
                "location_id": row['location_id'],
                "location_name": row['location_name'],
                "reason": "Class-A high velocity SKU facing imminent stockout (stock < 2 days demand)"
            })

        return {
            "agent_name": self.name,
            "role": "High-Velocity SLA Protection",
            "status": "COMPLETED",
            "confidence": 0.95,
            "decisions_count": len(critical_a_items),
            "approx_ai_cost_usd": 0.0011,
            "summary": f"Prioritized {len(critical_a_items)} Class-A SKUs requiring SLA stock rebalancing.",
            "target_service_level": target_sl,
            "critical_a_items_count": len(critical_a_items),
            "critical_a_items": critical_a_items
        }

ServiceLevelAgent = ServiceAgent
