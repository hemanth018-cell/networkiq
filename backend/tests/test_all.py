import pandas as pd
import numpy as np

from app.data_pipeline.preprocessor import DataPreprocessor
from app.optimization.classical_solver import ClassicalSolver
from app.agents.pipeline import MultiAgentPipeline
from app.agents.cost_margin_agent import CostMarginAgent
from app.agents.auditor_agent import SelfCheckAuditor

def test_abc_classification():
    sample_inventory = pd.DataFrame([
        {"sku_id": "SKU_1", "daily_demand_mean": 100.0, "unit_price_inr": 1000.0},
        {"sku_id": "SKU_2", "daily_demand_mean": 10.0, "unit_price_inr": 100.0},
        {"sku_id": "SKU_3", "daily_demand_mean": 1.0, "unit_price_inr": 10.0},
    ])
    res = DataPreprocessor.classify_abc(sample_inventory)
    assert 'abc_class' in res.columns
    assert res[res['sku_id'] == 'SKU_1']['abc_class'].iloc[0] == 'A'

def test_inventory_metrics():
    sample_inventory = pd.DataFrame([
        {
            "sku_id": "SKU_1",
            "current_stock": 5,
            "daily_demand_mean": 20.0,
            "daily_demand_std": 5.0,
            "lead_time_days": 3,
            "unit_cost_inr": 100.0,
            "unit_price_inr": 150.0,
            "daily_holding_cost_inr": 0.1
        }
    ])
    res = DataPreprocessor.calculate_inventory_metrics(sample_inventory)
    assert res['stockout_risk_score'].iloc[0] > 50.0
    assert res['safety_stock_target'].iloc[0] > 0

def test_cost_margin_guardrail():
    agent = CostMarginAgent()
    candidates = [
        {
            "sku_id": "SKU_1",
            "quantity": 10,
            "base_unit_cost": 15.0,  # Total cost 150
            "unit_margin": 50.0      # Total margin 500 -> Viable
        },
        {
            "sku_id": "SKU_2",
            "quantity": 10,
            "base_unit_cost": 100.0, # Total cost 1000
            "unit_margin": 20.0      # Total margin 200 -> Unviable
        }
    ]
    res = agent.run(candidates)
    assert len(res["viable_transfers"]) == 1
    assert res["viable_transfers"][0]["sku_id"] == "SKU_1"

def test_self_check_auditor():
    auditor = SelfCheckAuditor()
    valid_recs = [
        {
            "id": "REC-1",
            "source_location_id": "LOC_A",
            "dest_location_id": "LOC_B",
            "sku_id": "SKU_1",
            "transfer_quantity": 50,
            "transfer_cost_inr": 200.0,
            "expected_margin_unlocked_inr": 800.0
        }
    ]
    audit_res = auditor.audit(valid_recs)
    assert audit_res["self_check_passed"] == True
    assert len(audit_res["validated_recommendations"]) == 1
