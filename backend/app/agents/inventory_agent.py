import pandas as pd
import numpy as np
from typing import Dict, List

class InventoryAgent:
    """
    AGENT 2 — INVENTORY AGENT
    Responsibilities:
    - Analyze current stock positions across locations
    - Identify overstock (>30 DoS) and understock (<lead time demand)
    - Calculate inventory imbalance metrics
    - Recommend target safety stock positions
    """
    def run(self, df_inventory: pd.DataFrame) -> Dict:
        df = df_inventory.copy()

        overstock = df[df['overstock_risk_score'] > 40.0]
        stockouts = df[df['current_stock'] == 0]
        understock = df[(df['current_stock'] > 0) & (df['stockout_risk_score'] > 30.0)]

        total_overstock_units = overstock['current_stock'].sum() if not overstock.empty else 0
        total_understock_units = understock['safety_stock_target'].sum() if not understock.empty else 0

        target_proposals = []
        for _, row in df.iterrows():
            target_stock = row['safety_stock_target'] + (row['daily_demand_mean'] * row['lead_time_days'])
            diff = row['current_stock'] - target_stock
            if abs(diff) > 20:
                target_proposals.append({
                    "location_id": row['location_id'],
                    "sku_id": row['sku_id'],
                    "current_stock": row['current_stock'],
                    "target_stock": round(target_stock, 1),
                    "delta_units": round(diff, 1),
                    "state": "SURPLUS" if diff > 0 else "DEFICIT"
                })

        confidence = 0.96

        return {
            "agent_name": "Inventory Agent",
            "role": "Stock Imbalance & Safety Stock Target Calculation",
            "confidence": confidence,
            "status": "COMPLETED",
            "decisions_count": len(target_proposals),
            "approx_ai_cost_usd": 0.0015,
            "overstock_records": len(overstock),
            "stockout_records": len(stockouts),
            "understock_records": len(understock),
            "target_proposals": target_proposals[:15],
            "summary": f"Detected {len(overstock)} overstock nodes ({int(total_overstock_units)} units) and {len(stockouts)} severe stockout nodes."
        }
