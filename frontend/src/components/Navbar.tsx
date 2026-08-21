import React from 'react';
import { Network, Zap, RefreshCw, CheckCircle2, ShieldAlert, Cpu } from 'lucide-react';

interface NavbarProps {
  onRunOptimization: () => void;
  onResetDemo: () => void;
  isOptimizing: boolean;
}

export const Navbar: React.FC<NavbarProps> = ({ onRunOptimization, onResetDemo, isOptimizing }) => {
  return (
    <header className="h-16 border-b border-slate-800 bg-slate-900/90 backdrop-blur-md px-6 flex items-center justify-between sticky top-0 z-40">
      <div className="flex items-center space-x-3">
        <div className="p-2 bg-gradient-to-tr from-cyan-600 to-blue-600 rounded-xl shadow-lg shadow-cyan-500/20">
          <Network className="w-6 h-6 text-white" />
        </div>
        <div>
          <div className="flex items-center space-x-2">
            <h1 className="text-xl font-bold tracking-tight text-white font-mono">
              NETWORK<span className="text-cyan-400">IQ</span>
            </h1>
            <span className="text-xs px-2 py-0.5 rounded-full bg-cyan-950 text-cyan-400 border border-cyan-800/60 font-medium">
              v1.0 MVP
            </span>
          </div>
          <p className="text-xs text-slate-400">AI-Powered Multi-Agent Inventory Control Tower</p>
        </div>
      </div>

      <div className="flex items-center space-x-4">
        <div className="hidden md:flex items-center space-x-2 px-3 py-1.5 rounded-lg bg-slate-800/70 border border-slate-700/60 text-xs">
          <Cpu className="w-4 h-4 text-cyan-400" />
          <span className="text-slate-300">Engine:</span>
          <span className="text-emerald-400 font-medium">8 Cooperating Agents + OR-Tools</span>
        </div>

        <button
          onClick={onResetDemo}
          className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Reset Demo</span>
        </button>

        <button
          onClick={onRunOptimization}
          disabled={isOptimizing}
          className="flex items-center space-x-2 px-4 py-2 rounded-xl text-xs font-semibold text-white bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 shadow-lg shadow-cyan-500/25 transition transform active:scale-95 disabled:opacity-50"
        >
          <Zap className={`w-4 h-4 ${isOptimizing ? 'animate-spin' : ''}`} />
          <span>{isOptimizing ? 'Agents Negotiating...' : 'Run Optimization'}</span>
        </button>
      </div>
    </header>
  );
};
