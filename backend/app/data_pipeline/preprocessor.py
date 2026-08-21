import pandas as pd
import numpy as np
from typing import Dict, List, Tuple

class DataPreprocessor:
    @staticmethod
    def classify_abc(df_inventory: pd.DataFrame) -> pd.DataFrame:
        """
        Classifies SKUs into ABC categories based on value throughput (demand_mean * unit_price).
        A: High-value / Top velocity (rank 1 or top 70% cumulative value) -> Deep reasoning
        B: Medium-value -> Standard optimization
        C: Long-tail -> Deterministic/classical optimization
        """
        df = df_inventory.copy()
        
        df['daily_value'] = df['daily_demand_mean'] * df['unit_price_inr']
        sku_value = df.groupby('sku_id', as_index=False)['daily_value'].sum()
        sku_value = sku_value.rename(columns={'daily_value': 'total_daily_value'})
        sku_value = sku_value.sort_values(by='total_daily_value', ascending=False).reset_index(drop=True)

        total_val = sku_value['total_daily_value'].sum()
        if total_val > 0:
            sku_value['cum_value'] = sku_value['total_daily_value'].cumsum()
            sku_value['cum_pct'] = sku_value['cum_value'] / total_val
        else:
            sku_value['cum_pct'] = 1.0

        n_skus = len(sku_value)
        sku_value['rank'] = sku_value.index

        def assign_class(row):
            if row['rank'] == 0 or row['cum_pct'] <= 0.70:
                return 'A'
            elif row['cum_pct'] <= 0.90 or (row['rank'] / max(1, n_skus)) <= 0.50:
                return 'B'
            else:
                return 'C'

        sku_value['abc_class'] = sku_value.apply(assign_class, axis=1)
        abc_map = dict(zip(sku_value['sku_id'], sku_value['abc_class']))
        
        df['abc_class'] = df['sku_id'].map(abc_map).fillna('B')
        if 'daily_value' in df.columns:
            df = df.drop(columns=['daily_value'])
        return df

    @staticmethod
    def calculate_inventory_metrics(df_inventory: pd.DataFrame, service_level_z: float = 1.65) -> pd.DataFrame:
        df = df_inventory.copy()

        df['safety_stock_target'] = (
            service_level_z * df['daily_demand_std'] * np.sqrt(np.maximum(df['lead_time_days'], 1))
        ).round(1)

        df['target_inventory_level'] = (
            (df['daily_demand_mean'] * df['lead_time_days']) + df['safety_stock_target']
        ).round(1)

        df['days_of_supply'] = np.where(
            df['daily_demand_mean'] > 0,
            df['current_stock'] / df['daily_demand_mean'],
            999.0
        ).round(1)

        lead_time_demand = df['daily_demand_mean'] * df['lead_time_days']
        stockout_condition = np.where(
            df['current_stock'] < lead_time_demand,
            (1.0 - (df['current_stock'] / np.maximum(lead_time_demand, 1.0))),
            0.0
        )
        df['stockout_risk_score'] = (np.clip(stockout_condition, 0, 1) * 100).round(1)

        overstock_condition = np.where(
            df['days_of_supply'] > 30,
            np.minimum((df['days_of_supply'] - 30) / 30.0, 1.0),
            0.0
        )
        df['overstock_risk_score'] = (np.clip(overstock_condition, 0, 1) * 100).round(1)

        return df

    @staticmethod
    def aggregate_network_kpis(df_inventory: pd.DataFrame, df_locations: pd.DataFrame) -> Dict:
        total_items = len(df_inventory)
        in_stock_items = (df_inventory['current_stock'] > 0).sum()
        in_stock_rate = (in_stock_items / total_items * 100) if total_items > 0 else 0.0
        stockout_items = (df_inventory['current_stock'] == 0).sum()
        stockout_rate = (stockout_items / total_items * 100) if total_items > 0 else 0.0

        total_value = (df_inventory['current_stock'] * df_inventory['unit_cost_inr']).sum()
        daily_holding = df_inventory['daily_holding_cost_inr'].sum()

        high_velocity = df_inventory[df_inventory['abc_class'] == 'A']
        hv_in_stock = (high_velocity['current_stock'] > 0).sum()
        hv_avail_pct = (hv_in_stock / len(high_velocity) * 100) if len(high_velocity) > 0 else 100.0

        return {
            "total_locations": len(df_locations),
            "total_skus": df_inventory['sku_id'].nunique(),
            "serviceable_catalog_pct": round(in_stock_rate, 1),
            "in_stock_rate_pct": round(in_stock_rate, 1),
            "stockout_rate_pct": round(stockout_rate, 1),
            "total_inventory_value_inr": round(total_value, 2),
            "daily_holding_cost_inr": round(daily_holding, 2),
            "high_velocity_availability_pct": round(hv_avail_pct, 1),
            "active_stockout_alerts": int(stockout_items)
        }
