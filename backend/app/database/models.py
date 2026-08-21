from sqlalchemy import Column, Integer, String, Float, DateTime, Boolean, ForeignKey, Text
from datetime import datetime
from app.database.database import Base

class SKUModel(Base):
    __tablename__ = "skus"

    id = Column(String, primary_key=True)
    name = Column(String, nullable=False)
    category = Column(String, nullable=False)
    unit_price_inr = Column(Float, nullable=False)
    unit_cost_inr = Column(Float, nullable=False)
    margin_rate = Column(Float, nullable=False)
    weight_kg = Column(Float, default=1.0)
    lead_time_days = Column(Integer, default=3)
    shelf_life_days = Column(Integer, default=365)
    abc_class = Column(String, default="B")

class LocationModel(Base):
    __tablename__ = "locations"

    id = Column(String, primary_key=True)
    name = Column(String, nullable=False)
    region = Column(String, nullable=False)
    city = Column(String, nullable=False)
    capacity_units = Column(Float, nullable=False)
    holding_cost_multiplier = Column(Float, default=1.0)

class InventoryModel(Base):
    __tablename__ = "inventory"

    id = Column(Integer, primary_key=True, autoincrement=True)
    location_id = Column(String, ForeignKey("locations.id"), nullable=False)
    location_name = Column(String)
    sku_id = Column(String, ForeignKey("skus.id"), nullable=False)
    sku_name = Column(String)
    category = Column(String)
    current_stock = Column(Float, nullable=False)
    reserved_stock = Column(Float, default=0.0)
    available_stock = Column(Float, default=0.0)
    daily_demand_mean = Column(Float, nullable=False)
    daily_demand_std = Column(Float, default=1.0)
    unit_cost_inr = Column(Float, nullable=False)
    unit_price_inr = Column(Float, nullable=False)
    unit_margin_inr = Column(Float, nullable=False)
    daily_holding_cost_inr = Column(Float, nullable=False)
    lead_time_days = Column(Integer, default=3)
    stockout_risk_score = Column(Float, default=0.0)
    overstock_risk_score = Column(Float, default=0.0)
    safety_stock_target = Column(Float, default=0.0)
    abc_class = Column(String, default="B")

class TransferMatrixModel(Base):
    __tablename__ = "transfer_matrix"

    id = Column(Integer, primary_key=True, autoincrement=True)
    source_location_id = Column(String, nullable=False)
    source_name = Column(String)
    dest_location_id = Column(String, nullable=False)
    dest_name = Column(String)
    distance_km = Column(Float, default=100.0)
    transit_lead_time_hours = Column(Integer, default=24)
    base_transfer_cost_per_unit_inr = Column(Float, nullable=False)
    min_transfer_qty = Column(Integer, default=10)

class RecommendationModel(Base):
    __tablename__ = "recommendations"

    id = Column(String, primary_key=True)
    source_location_id = Column(String, nullable=False)
    source_name = Column(String)
    dest_location_id = Column(String, nullable=False)
    dest_name = Column(String)
    sku_id = Column(String, nullable=False)
    sku_name = Column(String)
    category = Column(String)
    transfer_quantity = Column(Integer, nullable=False)
    transfer_cost_inr = Column(Float, nullable=False)
    expected_margin_unlocked_inr = Column(Float, nullable=False)
    expected_lost_sales_avoided_inr = Column(Float, nullable=False)
    net_benefit_inr = Column(Float, nullable=False)
    roi_percentage = Column(Float, nullable=False)
    confidence_score = Column(Float, nullable=False)
    status = Column(String, default="PENDING")
    reasoning_summary = Column(Text)
    demand_basis = Column(Text)
    stock_basis = Column(Text)
    agent_contributions = Column(Text)
    created_at = Column(DateTime, default=datetime.utcnow)
    abc_class = Column(String, default="A")

class AuditLogModel(Base):
    __tablename__ = "audit_logs"

    id = Column(Integer, primary_key=True, autoincrement=True)
    timestamp = Column(DateTime, default=datetime.utcnow)
    actor = Column(String, default="Planner")
    action = Column(String, nullable=False)
    recommendation_id = Column(String, nullable=True)
    before_state = Column(Text, nullable=True)
    after_state = Column(Text, nullable=True)
    decision = Column(String, nullable=False)
    financial_impact_inr = Column(Float, default=0.0)
    reason = Column(Text)

class ScenarioConfigModel(Base):
    __tablename__ = "scenario_configs"

    id = Column(String, primary_key=True)
    name = Column(String, nullable=False)
    demand_change_pct = Column(Float, default=0.0)
    transfer_cost_multiplier = Column(Float, default=1.0)
    capacity_multiplier = Column(Float, default=1.0)
    target_service_level = Column(Float, default=0.95)
    lead_time_multiplier = Column(Float, default=1.0)
    created_at = Column(DateTime, default=datetime.utcnow)
