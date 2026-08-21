import React from 'react';
import { X, HelpCircle, ArrowRight, ShieldCheck, TrendingUp, DollarSign, Bot, Scale } from 'lucide-react';
import { Recommendation } from '../types';

interface WhyModalProps {
  recommendation: Recommendation | null;
  onClose: () => void;
}

export const WhyModal: React.FC<WhyModalProps> = ({ recommendation, onClose }) => {
  if (!recommendation) return null;

  const contributions = recommendation.agent_contributions || {};

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-700/80 rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl glass-card custom-scrollbar">
        <div className="p-6 border-b border-slate-800 flex items-center justify-between sticky top-0 bg-slate-900/90 backdrop-blur-md">
          <div className="flex items-center space-x-3">
            <div className="p-2 rounded-xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/30">
              <HelpCircle className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white flex items-center space-x-2">
                <span>Multi-Agent Recommendation Rationale</span>
                <span className="text-xs px-2 py-0.5 rounded bg-slate-800 text-slate-400 font-mono">
                  {recommendation.id}
                </span>
              </h2>
              <p className="text-xs text-slate-400">Why NetworkIQ recommends this inventory transfer</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Main Action Header */}
          <div className="p-4 rounded-xl bg-slate-800/80 border border-slate-700 flex items-center justify-between">
            <div className="space-y-1">
              <div className="text-xs text-cyan-400 font-medium uppercase tracking-wider font-mono">
                {recommendation.category} • ABC Class {recommendation.abc_class}
              </div>
              <div className="text-base font-bold text-white">
                {recommendation.sku_name} ({recommendation.transfer_quantity} units)
              </div>
              <div className="text-xs text-slate-300 flex items-center space-x-2">
                <span>{recommendation.source_name}</span>
                <ArrowRight className="w-3.5 h-3.5 text-cyan-400" />
                <span>{recommendation.dest_name}</span>
              </div>
            </div>

            <div className="text-right">
              <div className="text-xs text-slate-400">Net Financial Benefit</div>
              <div className="text-lg font-bold text-emerald-400 font-mono">
                +₹{recommendation.net_benefit_inr.toLocaleString()}
              </div>
              <div className="text-[11px] text-cyan-400">ROI: {recommendation.roi_percentage}%</div>
            </div>
          </div>

          {/* Reasoning Summary */}
          <div className="space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 font-mono flex items-center space-x-2">
              <TrendingUp className="w-4 h-4 text-cyan-400" />
              <span>Core Recommendation Summary</span>
            </h3>
            <p className="text-xs text-slate-200 bg-slate-950/60 p-3 rounded-lg border border-slate-800 leading-relaxed">
              {recommendation.reasoning_summary}
            </p>
          </div>

          {/* Basis Breakdown */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 rounded-xl bg-slate-950/40 border border-slate-800 space-y-2">
              <div className="text-xs font-semibold text-rose-400 flex items-center space-x-1.5">
                <ShieldCheck className="w-4 h-4" />
                <span>Demand Basis</span>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">{recommendation.demand_basis}</p>
            </div>

            <div className="p-4 rounded-xl bg-slate-950/40 border border-slate-800 space-y-2">
              <div className="text-xs font-semibold text-emerald-400 flex items-center space-x-1.5">
                <Scale className="w-4 h-4" />
                <span>Stock Basis</span>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">{recommendation.stock_basis}</p>
            </div>
          </div>

          {/* Financial Breakdown Table */}
          <div className="space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 font-mono flex items-center space-x-2">
              <DollarSign className="w-4 h-4 text-emerald-400" />
              <span>Economic Guardrail Breakdown</span>
            </h3>
            <div className="grid grid-cols-3 gap-3">
              <div className="p-3 rounded-lg bg-slate-800/40 border border-slate-700/60 text-center">
                <div className="text-[11px] text-slate-400">Transfer Cost</div>
                <div className="text-sm font-bold text-rose-400 font-mono">₹{recommendation.transfer_cost_inr.toLocaleString()}</div>
              </div>
              <div className="p-3 rounded-lg bg-slate-800/40 border border-slate-700/60 text-center">
                <div className="text-[11px] text-slate-400">Margin Unlocked</div>
                <div className="text-sm font-bold text-emerald-400 font-mono">₹{recommendation.expected_margin_unlocked_inr.toLocaleString()}</div>
              </div>
              <div className="p-3 rounded-lg bg-slate-800/40 border border-slate-700/60 text-center">
                <div className="text-[11px] text-slate-400">Net Benefit</div>
                <div className="text-sm font-bold text-cyan-400 font-mono">₹{recommendation.net_benefit_inr.toLocaleString()}</div>
              </div>
            </div>
          </div>

          {/* Agent Contributions */}
          <div className="space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 font-mono flex items-center space-x-2">
              <Bot className="w-4 h-4 text-cyan-400" />
              <span>Specialized Agent Contributions</span>
            </h3>
            <div className="space-y-2">
              {Object.entries(contributions).map(([agent, thought]) => (
                <div key={agent} className="p-2.5 rounded-lg bg-slate-950/60 border border-slate-800/80 flex items-start space-x-3 text-xs">
                  <span className="px-2 py-0.5 rounded bg-cyan-950 text-cyan-400 border border-cyan-800/50 font-mono text-[10px] font-semibold uppercase">
                    {agent.replace('_', ' ')}
                  </span>
                  <span className="text-slate-300">{thought}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="p-4 border-t border-slate-800 bg-slate-900/90 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-white transition"
          >
            Close Rationale
          </button>
        </div>
      </div>
    </div>
  );
};
