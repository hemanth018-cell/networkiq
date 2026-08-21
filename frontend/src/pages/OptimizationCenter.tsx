import React, { useState } from 'react';
import { Zap, CheckCircle2, Play, Cpu, Bot, ShieldCheck, ArrowRight } from 'lucide-react';
import { AgentStatusInfo } from '../types';

interface OptimizationCenterProps {
  onRunOptimization: () => void;
  isOptimizing: boolean;
  agentsStatus: AgentStatusInfo[];
}

export const OptimizationCenter: React.FC<OptimizationCenterProps> = ({
  onRunOptimization, isOptimizing, agentsStatus
}) => {
  const [activeTab, setActiveTab] = useState<'pipeline' | 'agents'>('pipeline');

  const pipelineSteps = [
    { name: '1. Demand Forecasting & Velocity', agent: 'Demand Agent', desc: 'Predicts SKU demand volatility and identifies stockout risk nodes' },
    { name: '2. Stock Imbalance Detection', agent: 'Inventory Agent', desc: 'Identifies overstock surplus and safety stock target deficits' },
    { name: '3. Capacity Feasibility Check', agent: 'Capacity Agent', desc: 'Validates physical storage boundaries for 8 fulfillment locations' },
    { name: '4. High-Velocity SLA Protection', agent: 'Service Level Agent', desc: 'Prioritizes A-Class SKUs for 98%+ customer availability' },
    { name: '5. Inter-Location Routing', agent: 'Transfer Agent', desc: 'Ranks surplus-to-deficit location pairs and transfer routes' },
    { name: '6. ROI Guardrail Verification', agent: 'Cost & Margin Agent', desc: 'Enforces Transfer Cost <= Expected Margin Unlocked guardrail' },
    { name: '7. Multi-Agent Consensus', agent: 'Network Negotiator', desc: 'Reconciles agent trade-offs for network-wide optimal placement' },
    { name: '8. Self-Check Audit', agent: 'Self-Check Auditor', desc: 'Deterministic sanity check validating non-negativity and constraints' }
  ];

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white tracking-tight">Optimization Execution Center</h2>
          <p className="text-xs text-slate-400">Trigger 8 specialized cooperating agents + deterministic classical optimization solver</p>
        </div>

        <button
          onClick={onRunOptimization}
          disabled={isOptimizing}
          className="flex items-center space-x-2 px-6 py-3 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 shadow-xl shadow-cyan-500/25 transition transform active:scale-95 disabled:opacity-50"
        >
          <Play className={`w-4 h-4 ${isOptimizing ? 'animate-spin' : ''}`} />
          <span>{isOptimizing ? 'Executing Multi-Agent Negotiation...' : 'Run Full Network Optimization'}</span>
        </button>
      </div>

      {/* Live Pipeline Visual Progress */}
      <div className="p-6 rounded-2xl glass-card space-y-6">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono flex items-center space-x-2">
            <Cpu className="w-4 h-4 text-cyan-400" />
            <span>8-Agent Cooperating Pipeline Workflow</span>
          </h3>
          <span className="text-xs text-emerald-400 font-mono">Status: {isOptimizing ? 'EXECUTING' : 'IDLE / READY'}</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
          {pipelineSteps.map((step, idx) => {
            const agentInfo = agentsStatus.find(a => a.agent_name.includes(step.agent.split(' ')[0]));
            return (
              <div
                key={idx}
                className={`p-4 rounded-xl border transition ${
                  isOptimizing ? 'bg-slate-900 border-cyan-500/50 animate-pulse' : 'bg-slate-950/60 border-slate-800'
                }`}
              >
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="text-slate-400 font-mono">{step.agent}</span>
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                </div>
                <div className="font-semibold text-white text-xs">{step.name}</div>
                <p className="text-[11px] text-slate-400 mt-1 leading-snug">{step.desc}</p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
