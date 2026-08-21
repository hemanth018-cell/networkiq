import time
import pandas as pd
from typing import Dict, List

from app.agents.demand_agent import DemandAgent
from app.agents.inventory_agent import InventoryAgent
from app.agents.capacity_agent import CapacityAgent
from app.agents.service_agent import ServiceAgent
from app.agents.transfer_agent import TransferAgent
from app.agents.cost_margin_agent import CostMarginAgent
from app.agents.negotiator_agent import NetworkNegotiator
from app.agents.auditor_agent import SelfCheckAuditor

class MultiAgentPipeline:
    """
    Orchestrates the 8 specialized cooperating agents:
    DATA -> Demand -> Inventory -> Capacity -> Service -> Transfer -> Cost/Margin -> Negotiator -> Auditor
    """
    def run_pipeline(
        self,
        df_inventory: pd.DataFrame,
        df_locations: pd.DataFrame,
        df_transfer_matrix: pd.DataFrame,
        scenario_params: Dict = None
    ) -> Dict:
        start_time = time.time()
        agent_statuses = []

        # Step 1: Demand Agent
        t0 = time.time()
        demand_agent = DemandAgent()
        demand_res = demand_agent.run(df_inventory, scenario_params)
        agent_statuses.append({
            "agent_name": demand_res["agent_name"],
            "role": demand_res["role"],
            "status": demand_res["status"],
            "confidence": demand_res["confidence"],
            "decisions_count": demand_res["decisions_count"],
            "processing_time_ms": round((time.time() - t0) * 1000, 1),
            "approx_ai_cost_usd": demand_res["approx_ai_cost_usd"],
            "summary": demand_res["summary"]
        })

        # Step 2: Inventory Agent
        t0 = time.time()
        inv_agent = InventoryAgent()
        inv_res = inv_agent.run(df_inventory)
        agent_statuses.append({
            "agent_name": inv_res["agent_name"],
            "role": inv_res["role"],
            "status": inv_res["status"],
            "confidence": inv_res["confidence"],
            "decisions_count": inv_res["decisions_count"],
            "processing_time_ms": round((time.time() - t0) * 1000, 1),
            "approx_ai_cost_usd": inv_res["approx_ai_cost_usd"],
            "summary": inv_res["summary"]
        })

        # Step 3: Capacity Agent
        t0 = time.time()
        cap_agent = CapacityAgent()
        cap_res = cap_agent.run(df_inventory, df_locations, scenario_params)
        agent_statuses.append({
            "agent_name": cap_res["agent_name"],
            "role": cap_res["role"],
            "status": cap_res["status"],
            "confidence": cap_res["confidence"],
            "decisions_count": cap_res["decisions_count"],
            "processing_time_ms": round((time.time() - t0) * 1000, 1),
            "approx_ai_cost_usd": cap_res["approx_ai_cost_usd"],
            "summary": cap_res["summary"]
        })

        # Step 4: Service Level Agent
        t0 = time.time()
        srv_agent = ServiceAgent()
        srv_res = srv_agent.run(df_inventory, scenario_params)
        agent_statuses.append({
            "agent_name": srv_res["agent_name"],
            "role": srv_res["role"],
            "status": srv_res["status"],
            "confidence": srv_res["confidence"],
            "decisions_count": srv_res["decisions_count"],
            "processing_time_ms": round((time.time() - t0) * 1000, 1),
            "approx_ai_cost_usd": srv_res["approx_ai_cost_usd"],
            "summary": srv_res["summary"]
        })

        # Step 5: Transfer Agent
        t0 = time.time()
        trf_agent = TransferAgent()
        trf_res = trf_agent.run(df_inventory, df_transfer_matrix)
        agent_statuses.append({
            "agent_name": trf_res["agent_name"],
            "role": trf_res["role"],
            "status": trf_res["status"],
            "confidence": trf_res["confidence"],
            "decisions_count": trf_res["decisions_count"],
            "processing_time_ms": round((time.time() - t0) * 1000, 1),
            "approx_ai_cost_usd": trf_res["approx_ai_cost_usd"],
            "summary": trf_res["summary"]
        })

        # Step 6: Cost & Margin Agent
        t0 = time.time()
        cost_agent = CostMarginAgent()
        cost_res = cost_agent.run(trf_res.get("candidate_transfers", []), scenario_params)
        agent_statuses.append({
            "agent_name": cost_res["agent_name"],
            "role": cost_res["role"],
            "status": cost_res["status"],
            "confidence": cost_res["confidence"],
            "decisions_count": cost_res["decisions_count"],
            "processing_time_ms": round((time.time() - t0) * 1000, 1),
            "approx_ai_cost_usd": cost_res["approx_ai_cost_usd"],
            "summary": cost_res["summary"]
        })

        # Step 7: Network Negotiator
        t0 = time.time()
        negotiator = NetworkNegotiator()
        neg_res = negotiator.reconcile(demand_res, inv_res, cap_res, srv_res, trf_res, cost_res, df_inventory)
        agent_statuses.append({
            "agent_name": neg_res["agent_name"],
            "role": neg_res["role"],
            "status": neg_res["status"],
            "confidence": neg_res["confidence"],
            "decisions_count": neg_res["decisions_count"],
            "processing_time_ms": round((time.time() - t0) * 1000, 1),
            "approx_ai_cost_usd": neg_res["approx_ai_cost_usd"],
            "summary": neg_res["summary"]
        })

        # Step 8: Self-Check Auditor
        t0 = time.time()
        auditor = SelfCheckAuditor()
        audit_res = auditor.audit(neg_res.get("recommendations", []), df_locations)
        agent_statuses.append({
            "agent_name": audit_res["agent_name"],
            "role": audit_res["role"],
            "status": audit_res["status"],
            "confidence": audit_res["confidence"],
            "decisions_count": audit_res["validated_count"],
            "processing_time_ms": round((time.time() - t0) * 1000, 1),
            "approx_ai_cost_usd": audit_res["approx_ai_cost_usd"],
            "summary": audit_res["summary"]
        })

        total_time = time.time() - start_time
        total_ai_cost = sum(a["approx_ai_cost_usd"] for a in agent_statuses)

        return {
            "execution_time_seconds": round(total_time, 2),
            "total_ai_cost_usd": round(total_ai_cost, 4),
            "agent_statuses": agent_statuses,
            "final_recommendations": audit_res.get("validated_recommendations", []),
            "self_check_passed": audit_res.get("self_check_passed", True),
            "auditor_comments": audit_res.get("auditor_comments", [])
        }
