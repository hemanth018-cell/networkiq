import numpy as np
import pandas as pd
from typing import Dict, List, Tuple

class DemandForecaster:
    """
    Forecasting engine calculating expected daily demand, demand volatility, 
    and confidence intervals for location-SKU pairs.
    """
    @staticmethod
    def forecast_sku_demand(
        daily_mean: float,
        daily_std: float,
        horizon_days: int = 7,
        demand_change_pct: float = 0.0
    ) -> Dict:
        adjusted_mean = daily_mean * (1.0 + (demand_change_pct / 100.0))
        total_expected_demand = adjusted_mean * horizon_days
        
        # 95% Confidence Interval
        std_error = (daily_std / np.sqrt(horizon_days)) if horizon_days > 0 else daily_std
        ci_lower = max(0.0, total_expected_demand - (1.96 * std_error * horizon_days))
        ci_upper = total_expected_demand + (1.96 * std_error * horizon_days)

        confidence_score = max(0.5, min(0.98, 1.0 - (daily_std / (daily_mean + 1.0))))

        return {
            "daily_mean_forecast": round(adjusted_mean, 2),
            "horizon_days": horizon_days,
            "total_forecasted_demand": round(total_expected_demand, 1),
            "ci_lower_95": round(ci_lower, 1),
            "ci_upper_95": round(ci_upper, 1),
            "confidence_score": round(confidence_score, 2)
        }
