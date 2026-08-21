from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any
from datetime import datetime

class SKUBase(BaseModel):
    id: str
    name: str
    category: str
    unit_price_inr: float
    unit_cost_inr: float
    margin_rate: float
    weight_kg: float
    lead_time_days: int
    shelf_life_days: int
    abc_class: str = "B"

class LocationBase(BaseModel):
    id: str
    name: str
    region: str
    city: str
    capacity_units: float
    holding_cost_multiplier: float

class InventoryBase(BaseModel):
    location_id: str
    location_name: str
    sku_id: str
    sku_name: str
    category: str
    current_stock: float
    reserved_stock: float
    available_stock: float
    daily_demand_mean: float
    daily_demand_std: float
    unit_cost_inr: float
    unit_price_inr: float
    unit_margin_inr: float
    daily_holding_cost_inr: float
    lead_time_days: int
    stockout_risk_score: float = 0.0
    overstock_risk_score: float = 0.0
    safety_stock_target: float = 0.0

class RecommendationResponse(BaseModel):
    id: str
    source_location_id: str
    source_name: str
    dest_location_id: str
    dest_name: str
    sku_id: str
    sku_name: str
    category: str
    transfer_quantity: int
    transfer_cost_inr: float
    expected_margin_unlocked_inr: float
    expected_lost_sales_avoided_inr: float
    net_benefit_inr: float
    roi_percentage: float
    confidence_score: float
    status: str
    reasoning_summary: str
    demand_basis: str
    stock_basis: str
    agent_contributions: Optional[Dict[str, Any]] = None
    created_at: Optional[datetime] = None
    abc_class: str = "A"

class RecommendationActionRequest(BaseModel):
    action: str  # APPROVE, REJECT, MODIFY
    modified_quantity: Optional[int] = None
    planner_note: Optional[str] = None

class ScenarioRequest(BaseModel):
    demand_change_pct: float = 0.0
    transfer_cost_multiplier: float = 1.0
    capacity_multiplier: float = 1.0
    target_service_level: float = 0.95
    lead_time_multiplier: float = 1.0

class BenchmarkMetrics(BaseModel):
    metric_name: str
    classical_baseline: float
    networkiq_ai: float
    improvement_pct: float
    unit: str

class OptimizationRunResponse(BaseModel):
    run_id: str
    total_recommendations: int
    approved_recommendations: int
    total_transfer_cost: float
    total_net_benefit: float
    estimated_ai_cost_usd: float
    execution_time_seconds: float
    benchmark_comparison: List[BenchmarkMetrics]
    recommendations: List[RecommendationResponse]
    self_check_passed: bool
    auditor_comments: List[str]

class AgentStatus(BaseModel):
    agent_name: str
    role: str
    status: str  # ACTIVE, IDLE, COMPLETED
    confidence: float
    decisions_count: int
    processing_time_ms: float
    approx_ai_cost_usd: float
    summary: str

class DashboardSummary(BaseModel):
    total_locations: int
    total_skus: int
    serviceable_catalog_pct: float
    in_stock_rate_pct: float
    stockout_rate_pct: float
    total_inventory_value_inr: float
    daily_holding_cost_inr: float
    potential_savings_inr: float
    inventory_utilization_pct: float
    high_velocity_availability_pct: float
    active_stockout_alerts: int
