import React from 'react';
import {
  LayoutDashboard, Network, Package, Zap, ArrowLeftRight, Bot, CheckSquare,
  Sliders, LineChart, FileText, Settings, Layers, BarChart3
} from 'lucide-react';

interface SidebarProps {
  currentView: string;
  onSelectView: (view: string) => void;
  pendingCount: number;
}

export const Sidebar: React.FC<SidebarProps> = ({ currentView, onSelectView, pendingCount }) => {
  const menuItems = [
    { id: 'dashboard',       label: 'Executive Dashboard',        icon: LayoutDashboard },
    { id: 'network',         label: 'Inventory Network',          icon: Network },
    { id: 'skus',            label: 'SKU Explorer',               icon: Package },
    { id: 'demand',          label: 'Demand Analysis',            icon: BarChart3 },
    { id: 'optimize',        label: 'Optimization Center',        icon: Zap },
    { id: 'recommendations', label: 'Transfer Recommendations',   icon: ArrowLeftRight, badge: pendingCount },
    { id: 'agents',          label: 'Agent Control Center',       icon: Bot },
    { id: 'approval',        label: 'Planner Approval',           icon: CheckSquare, badge: pendingCount },
    { id: 'simulator',       label: 'Scenario Simulator',         icon: Sliders },
    { id: 'benchmark',       label: 'AI vs Classical Benchmark',  icon: LineChart },
    { id: 'architecture',    label: 'System Architecture',        icon: Layers },
    { id: 'audit',           label: 'Audit Log',                  icon: FileText },
    { id: 'settings',        label: 'Settings & Data',            icon: Settings },
  ];

  return (
    <aside className="w-64 border-r border-slate-800 bg-slate-900/60 backdrop-blur-md flex flex-col justify-between py-4 custom-scrollbar overflow-y-auto">
      <div className="space-y-1 px-3">
        <div className="px-3 py-2 text-[10px] font-bold uppercase tracking-wider text-slate-500 font-mono">
          Control Tower Navigation
        </div>
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentView === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onSelectView(item.id)}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-medium transition ${
                isActive
                  ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/30 shadow-sm shadow-cyan-500/10'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
              }`}
            >
              <div className="flex items-center space-x-3">
                <Icon className={`w-4 h-4 ${isActive ? 'text-cyan-400' : 'text-slate-500'}`} />
                <span>{item.label}</span>
              </div>
              {item.badge !== undefined && item.badge > 0 && (
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-cyan-500/20 text-cyan-400 border border-cyan-500/40">
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      <div className="px-4 pt-4 border-t border-slate-800/60 text-[11px] text-slate-500 space-y-1">
        <div className="flex items-center justify-between">
          <span>Active Region:</span>
          <span className="text-slate-300 font-medium">Pan-India (8 Hubs)</span>
        </div>
        <div className="flex items-center justify-between">
          <span>Optimization Mode:</span>
          <span className="text-cyan-400 font-medium">Multi-Agent</span>
        </div>
      </div>
    </aside>
  );
};
