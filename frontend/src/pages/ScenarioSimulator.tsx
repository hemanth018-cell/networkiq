import React, { useState } from 'react';
import { Sliders, RefreshCw, Zap, TrendingUp, ShieldCheck, DollarSign } from 'lucide-react';
import { ScenarioParams } from '../types';

interface ScenarioSimulatorProps {
  onRunScenario: (params: ScenarioParams) => void;
  isOptimizing: boolean;
}

export const ScenarioSimulator: React.FC<ScenarioSimulatorProps> = ({ onRunScenario, isOptimizing }) => {
  const [params, setParams] = useState<ScenarioParams>({
    demand_change_pct: 15,
    transfer_cost_multiplier: 1.0,
    capacity_multiplier: 1.0,
    target_service_level: 0.95,
    lead_time_multiplier: 1.0
  });

  const handleSliderChange = (field: keyof ScenarioParams, val: number) => {
    setParams(prev => ({ ...prev, [field]: val }));
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white tracking-tight">Interactive Scenario Simulator</h2>
          <p className="text-xs text-slate-400">Stress-test network inventory placement under demand surges, fuel cost spikes, and lead time delays</p>
        </div>

        <button
          onClick={() => onRunScenario(params)}
          disabled={isOptimizing}
          className="flex items-center space-x-2 px-6 py-3 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 shadow-xl shadow-cyan-500/25 transition transform active:scale-95 disabled:opacity-50"
        >
          <Zap className={`w-4 h-4 ${isOptimizing ? 'animate-spin' : ''}`} />
          <span>Simulate Scenario Optimization</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Sliders Control Panel */}
        <div className="p-6 rounded-2xl glass-card space-y-6">
          <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono flex items-center space-x-2">
            <Sliders className="w-4 h-4 text-cyan-400" />
            <span>Scenario Parameter Knobs</span>
          </h3>

          {/* Demand Change Slider */}
          <div className="space-y-2">
            <div className="flex justify-between text-xs">
              <span className="text-slate-300 font-medium">Demand Surge / Fluctuation:</span>
              <span className="font-mono text-cyan-400 font-bold">
                {params.demand_change_pct > 0 ? `+${params.demand_change_pct}%` : `${params.demand_change_pct}%`}
              </span>
            </div>
            <input
              type="range"
              min="-30"
              max="50"
              step="5"
              value={params.demand_change_pct}
              onChange={(e) => handleSliderChange('demand_change_pct', Number(e.target.value))}
              className="w-full accent-cyan-500 bg-slate-800 rounded-lg cursor-pointer"
            />
          </div>

          {/* Transfer Cost Multiplier */}
          <div className="space-y-2">
            <div className="flex justify-between text-xs">
              <span className="text-slate-300 font-medium">Logistics & Freight Cost Factor:</span>
              <span className="font-mono text-cyan-400 font-bold">{params.transfer_cost_multiplier}x</span>
            </div>
            <input
              type="range"
              min="0.5"
              max="2.5"
              step="0.1"
              value={params.transfer_cost_multiplier}
              onChange={(e) => handleSliderChange('transfer_cost_multiplier', Number(e.target.value))}
              className="w-full accent-cyan-500 bg-slate-800 rounded-lg cursor-pointer"
            />
          </div>

          {/* Location Capacity Multiplier */}
          <div className="space-y-2">
            <div className="flex justify-between text-xs">
              <span className="text-slate-300 font-medium">Warehouse Storage Capacity Factor:</span>
              <span className="font-mono text-cyan-400 font-bold">{params.capacity_multiplier}x</span>
            </div>
            <input
              type="range"
              min="0.6"
              max="1.5"
              step="0.1"
              value={params.capacity_multiplier}
              onChange={(e) => handleSliderChange('capacity_multiplier', Number(e.target.value))}
              className="w-full accent-cyan-500 bg-slate-800 rounded-lg cursor-pointer"
            />
          </div>

          {/* Target Service Level */}
          <div className="space-y-2">
            <div className="flex justify-between text-xs">
              <span className="text-slate-300 font-medium">Target Availability SLA:</span>
              <span className="font-mono text-cyan-400 font-bold">{(params.target_service_level * 100).toFixed(0)}%</span>
            </div>
            <input
              type="range"
              min="0.85"
              max="0.99"
              step="0.01"
              value={params.target_service_level}
              onChange={(e) => handleSliderChange('target_service_level', Number(e.target.value))}
              className="w-full accent-cyan-500 bg-slate-800 rounded-lg cursor-pointer"
            />
          </div>
        </div>

        {/* Impact Preview */}
        <div className="p-6 rounded-2xl glass-card space-y-6 flex flex-col justify-between">
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono flex items-center space-x-2">
              <TrendingUp className="w-4 h-4 text-emerald-400" />
              <span>Projected Network Impact</span>
            </h3>

            <div className="space-y-3 text-xs">
              <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800 space-y-1">
                <div className="text-slate-400">Demand Model Assumption:</div>
                <div className="text-white font-medium">
                  Simulating a {params.demand_change_pct}% demand variation across pan-India retail stores.
                </div>
              </div>

              <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800 space-y-1">
                <div className="text-slate-400">Logistics Guardrail State:</div>
                <div className="text-emerald-400 font-medium">
                  {params.transfer_cost_multiplier > 1.5 ? 'High freight cost environment — strict ROI filtering active.' : 'Standard logistics guardrails active.'}
                </div>
              </div>
            </div>
          </div>

          <button
            onClick={() => onRunScenario(params)}
            className="w-full py-3 rounded-xl text-xs font-bold text-white bg-cyan-600 hover:bg-cyan-500 shadow-lg transition"
          >
            Re-Run Multi-Agent Engine
          </button>
        </div>
      </div>
    </div>
  );
};
