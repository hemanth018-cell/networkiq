export interface SKU {
  id: string;
  name: string;
  category: string;
  unit_price_inr: number;
  unit_cost_inr: number;
  margin_rate: number;
  weight_kg: number;
  lead_time_days: number;
  shelf_life_days: number;
  abc_class: 'A' | 'B' | 'C';
}

export interface Location {
  id: string;
  name: string;
  region: string;
  city: string;
  capacity_units: number;
  holding_cost_multiplier: number;
}

export interface InventoryItem {
  location_id: string;
  location_name: string;
  sku_id: string;
  sku_name: string;
  category: string;
  current_stock: number;
  reserved_stock: number;
  available_stock: number;
  daily_demand_mean: number;
  daily_demand_std: number;
  unit_cost_inr: number;
  unit_price_inr: number;
  unit_margin_inr: number;
  daily_holding_cost_inr: number;
  lead_time_days: number;
  stockout_risk_score: number;
  overstock_risk_score: number;
  safety_stock_target: number;
  abc_class?: string;
}

export interface Recommendation {
  id: string;
  source_location_id: string;
  source_name: string;
  dest_location_id: string;
  dest_name: string;
  sku_id: string;
  sku_name: string;
  category: string;
  abc_class: string;
  transfer_quantity: number;
  transfer_cost_inr: number;
  expected_margin_unlocked_inr: number;
  expected_lost_sales_avoided_inr: number;
  net_benefit_inr: number;
  roi_percentage: number;
  confidence_score: number;
  status: 'PENDING' | 'APPROVED' | 'REJECTED' | 'MODIFIED';
  reasoning_summary: string;
  demand_basis: string;
  stock_basis: string;
  agent_contributions?: Record<string, string>;
  created_at?: string;
}

export interface AgentStatusInfo {
  agent_name: string;
  role: string;
  status: string;
  confidence: number;
  decisions_count: number;
  processing_time_ms: number;
  approx_ai_cost_usd: number;
  summary: string;
}

export interface DashboardSummary {
  total_locations: number;
  total_skus: number;
  serviceable_catalog_pct: number;
  in_stock_rate_pct: number;
  stockout_rate_pct: number;
  total_inventory_value_inr: number;
  daily_holding_cost_inr: number;
  potential_savings_inr: number;
  inventory_utilization_pct: number;
  high_velocity_availability_pct: number;
  active_stockout_alerts: number;
}

export interface BenchmarkItem {
  metric: string;
  classical: string;
  networkiq: string;
  delta: string;
}

export interface AuditLog {
  id: number;
  timestamp: string;
  actor: string;
  action: string;
  recommendation_id?: string;
  before_state?: string;
  after_state?: string;
  decision: string;
  financial_impact_inr: number;
  reason: string;
}

export interface ScenarioParams {
  demand_change_pct: number;
  transfer_cost_multiplier: number;
  capacity_multiplier: number;
  target_service_level: number;
  lead_time_multiplier: number;
}
