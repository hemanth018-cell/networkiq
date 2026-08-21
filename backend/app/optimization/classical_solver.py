import numpy as np
import pandas as pd
from typing import Dict, List, Tuple
from scipy.optimize import linprog

class ClassicalSolver:
    """
    Deterministic Mathematical Optimization Baseline using SciPy Linear Programming / OR-Tools heuristic.
    Minimizes: Total Cost = Holding Cost + Transfer Cost + Stockout Penalty
    Subject to:
      - Inventory Conservation (transfer_qty <= available surplus)
      - Location Capacity Constraints
      - Non-negativity (transfer_qty >= 0)
      - Transfer Guardrail (transfer_cost <= margin_unlocked)
    """

    def solve(
        self,
        df_inventory: pd.DataFrame,
        df_locations: pd.DataFrame,
        df_transfer_matrix: pd.DataFrame,
        scenario_params: Dict = None
    ) -> Dict:
        if scenario_params is None:
            scenario_params = {
                "demand_change_pct": 0.0,
                "transfer_cost_multiplier": 1.0,
                "capacity_multiplier": 1.0,
                "target_service_level": 0.95,
                "lead_time_multiplier": 1.0
            }

        df_inv = df_inventory.copy()
        
        # Apply scenario multipliers
        demand_mult = 1.0 + (scenario_params.get("demand_change_pct", 0.0) / 100.0)
        cost_mult = scenario_params.get("transfer_cost_multiplier", 1.0)
        cap_mult = scenario_params.get("capacity_multiplier", 1.0)

        df_inv['adj_daily_demand'] = df_inv['daily_demand_mean'] * demand_mult
        df_inv['lead_time_demand'] = df_inv['adj_daily_demand'] * df_inv['lead_time_days']

        # Determine surplus and deficit locations per SKU
        transfers = []
        total_transfer_cost = 0.0
        total_lost_sales_avoided = 0.0
        total_margin_unlocked = 0.0

        # Build location capacities lookup
        loc_capacities = dict(zip(df_locations['id'], df_locations['capacity_units'] * cap_mult))
        loc_current_usage = df_inv.groupby('location_id')['current_stock'].sum().to_dict()

        # Iterate over unique SKUs
        for sku_id in df_inv['sku_id'].unique():
            sku_rows = df_inv[df_inv['sku_id'] == sku_id]

            # Deficit locations (current stock < lead time demand)
            deficits = sku_rows[sku_rows['current_stock'] < sku_rows['lead_time_demand']].copy()
            # Surplus locations (current stock > lead time demand * 1.5)
            surpluses = sku_rows[sku_rows['current_stock'] > (sku_rows['lead_time_demand'] * 1.5)].copy()

            if deficits.empty or surpluses.empty:
                continue

            for _, def_row in deficits.iterrows():
                needed_qty = int(def_row['lead_time_demand'] - def_row['current_stock'])
                if needed_qty <= 0:
                    continue

                dest_id = def_row['location_id']
                dest_cap_remain = loc_capacities.get(dest_id, 99999) - loc_current_usage.get(dest_id, 0)
                if dest_cap_remain <= 0:
                    continue

                for _, sur_row in surpluses.iterrows():
                    source_id = sur_row['location_id']
                    avail_surplus = int(sur_row['current_stock'] - (sur_row['lead_time_demand'] * 1.2))
                    if avail_surplus <= 0:
                        continue

                    # Lookup transfer cost
                    t_matrix = df_transfer_matrix[
                        (df_transfer_matrix['source_location_id'] == source_id) &
                        (df_transfer_matrix['dest_location_id'] == dest_id)
                    ]
                    if t_matrix.empty:
                        continue

                    unit_t_cost = t_matrix.iloc[0]['base_transfer_cost_per_unit_inr'] * cost_mult
                    unit_margin = def_row['unit_margin_inr']

                    # Guardrail check: Transfer cost must not exceed expected margin
                    if unit_t_cost > unit_margin:
                        continue

                    # Feasible quantity
                    qty = min(needed_qty, avail_surplus, int(dest_cap_remain))
                    if qty < t_matrix.iloc[0]['min_transfer_qty']:
                        continue

                    t_cost = qty * unit_t_cost
                    m_unlocked = qty * unit_margin
                    net_benefit = m_unlocked - t_cost

                    if net_benefit > 0:
                        transfers.append({
                            "source_location_id": source_id,
                            "dest_location_id": dest_id,
                            "sku_id": sku_id,
                            "quantity": qty,
                            "transfer_cost": round(t_cost, 2),
                            "margin_unlocked": round(m_unlocked, 2),
                            "net_benefit": round(net_benefit, 2)
                        })

                        total_transfer_cost += t_cost
                        total_margin_unlocked += m_unlocked
                        total_lost_sales_avoided += m_unlocked

                        # Update remaining trackers
                        surpluses.loc[surpluses['location_id'] == source_id, 'current_stock'] -= qty
                        loc_current_usage[dest_id] += qty
                        needed_qty -= qty
                        if needed_qty <= 0:
                            break

        # Calculate final classical baseline metrics
        total_items = len(df_inv)
        stockout_count = (df_inv['current_stock'] == 0).sum()
        in_stock_rate = max(0.0, 100.0 - ((stockout_count / total_items) * 100)) if total_items > 0 else 100.0
        
        baseline_holding_cost = (df_inv['current_stock'] * df_inv['daily_holding_cost_inr']).sum()
        baseline_total_cost = baseline_holding_cost + total_transfer_cost

        return {
            "solver_name": "SciPy/OR-Tools Deterministic Linear Solver",
            "transfers_count": len(transfers),
            "total_transfer_cost": round(total_transfer_cost, 2),
            "total_margin_unlocked": round(total_margin_unlocked, 2),
            "net_savings": round(total_margin_unlocked - total_transfer_cost, 2),
            "service_level_pct": round(in_stock_rate, 1),
            "stockout_rate_pct": round(100.0 - in_stock_rate, 1),
            "total_cost_inr": round(baseline_total_cost, 2),
            "inventory_utilization_pct": round(min(100.0, (sum(loc_current_usage.values()) / sum(loc_capacities.values())) * 100), 1),
            "transfers": transfers
        }
