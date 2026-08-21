import React from 'react';
import { AgentStatusInfo } from '../types';
import { Bot, CheckCircle2, Cpu, ShieldCheck, DollarSign, Clock } from 'lucide-react';

interface AgentControlCenterProps {
  agentsStatus: AgentStatusInfo[];
}

export const AgentControlCenter: React.FC<AgentControlCenterProps> = ({ agentsStatus }) => {
  const totalCost = agentsStatus.reduce((acc, a) => acc + a.approx_ai_cost_usd, 0);

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white tracking-tight">Agent Control Center</h2>
          <p className="text-xs text-slate-400">Monitoring 8 specialized cooperating agents and reasoning cost metrics</p>
        </div>

        <div className="flex items-center space-x-3 px-4 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs">
          <DollarSign className="w-4 h-4 text-emerald-400" />
          <span className="text-slate-400">Total Run AI API Cost:</span>
          <span className="text-emerald-400 font-mono font-bold">${totalCost.toFixed(4)} USD</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {agentsStatus.map((agent, idx) => (
          <div key={idx} className="p-5 rounded-2xl glass-card space-y-3 flex flex-col justify-between">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold font-mono px-2 py-0.5 rounded bg-cyan-950 text-cyan-400 border border-cyan-800/60">
                  AGENT {idx + 1}
                </span>
                <span className="flex items-center space-x-1 text-emerald-400 text-xs font-semibold">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>{agent.status}</span>
                </span>
              </div>

              <div>
                <h3 className="text-sm font-bold text-white">{agent.agent_name}</h3>
                <p className="text-xs text-slate-400 mt-0.5">{agent.role}</p>
              </div>
            </div>

            <div className="space-y-2 pt-2 border-t border-slate-800/80 text-xs font-mono">
              <div className="flex items-center justify-between text-slate-300">
                <span>Confidence:</span>
                <span className="text-cyan-400 font-bold">{(agent.confidence * 100).toFixed(0)}%</span>
              </div>
              <div className="flex items-center justify-between text-slate-300">
                <span>Decisions:</span>
                <span className="text-white font-bold">{agent.decisions_count}</span>
              </div>
              <div className="flex items-center justify-between text-slate-300">
                <span>Latency:</span>
                <span className="text-slate-400">{agent.processing_time_ms} ms</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
