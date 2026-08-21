import React, { useState } from 'react';
import {
  ShieldAlert, TrendingUp, DollarSign, Package, Activity, ArrowUpRight, ArrowDownRight, Layers, CheckCircle2, ArrowRight, MapPin, PieChart as PieIcon, BarChart2, Tag
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, PieChart, Pie, LabelList } from 'recharts';
import { DashboardSummary, Recommendation, InventoryItem } from '../types';

interface DashboardProps {
  summary: DashboardSummary | null;
  recommendations: Recommendation[];
  inventory: InventoryItem[];
  onSelectView: (view: string) => void;
  onSelectRec: (rec: Recommendation) => void;
}

export const ExecutiveDashboard: React.FC<DashboardProps> = ({
  summary, recommendations, inventory, onSelectView, onSelectRec
}) => {
  const [rightPanelTab, setRightPanelTab] = useState<'abc' | 'category'>('abc');

  const stockoutRiskItems = inventory
    .filter(i => i.stockout_risk_score > 30)
    .sort((a, b) => b.stockout_risk_score - a.stockout_risk_score)
    .slice(0, 5);

  // Aggregate inventory by location hub cleanly
  const locMap: Record<string, { city: string; name: string; stock: number; val: number; region: string }> = {};
  
  inventory.forEach(item => {
    const city = item.location_name
      .replace(' Fulfillment Center', '')
      .replace(' Central Hub', '')
      .replace(' Tech Store', '')
      .replace(' Port Node', '')
      .replace(' Metro Depot', '')
      .replace(' East Hub', '')
      .replace(' Express Store', '')
      .replace(' Retail Center', '')
      .replace(' Pink City Hub', '')
      .replace(' North Depot', '')
      .replace(' Tri-City Hub', '')
      .replace(' Coastal Center', '');

    const id = item.location_id;
    const region = (id.includes('MUM') || id.includes('PNQ') || id.includes('AMD')) ? 'West' :
                   (id.includes('DEL') || id.includes('IXC') || id.includes('JAI') || id.includes('LKO')) ? 'North' :
                   (id.includes('CCU')) ? 'East' : 'South';

    if (!locMap[city]) {
      locMap[city] = { city, name: item.location_name, stock: 0, val: 0, region };
    }
    locMap[city].stock += item.current_stock;
    locMap[city].val += item.current_stock * item.unit_cost_inr;
  });

  const locChartData = Object.values(locMap).map(loc => ({
    city: loc.city,
    fullName: loc.name,
    stock: Math.round(loc.stock),
    valLakh: Number((loc.val / 100000).toFixed(2)),
    region: loc.region,
    fillColor: loc.region === 'West' ? '#38bdf8' :
               loc.region === 'North' ? '#60a5fa' :
               loc.region === 'South' ? '#34d399' : '#fbbf24'
  }));

  // Aggregate by ABC Class with financial throughput
  const abcStats = {
    A: { count: 0, val: 0, inStock: 0 },
    B: { count: 0, val: 0, inStock: 0 },
    C: { count: 0, val: 0, inStock: 0 }
  };

  inventory.forEach(i => {
    const cls = (i.abc_class || 'B') as 'A' | 'B' | 'C';
    if (abcStats[cls]) {
      abcStats[cls].count += 1;
      abcStats[cls].val += i.current_stock * i.unit_cost_inr;
      if (i.current_stock > 0) abcStats[cls].inStock += 1;
    }
  });

  const abcData = [
    { name: 'A-Class (High Velocity)', value: abcStats.A.count, valLakh: (abcStats.A.val / 100000).toFixed(2), sla: ((abcStats.A.inStock / maxOne(abcStats.A.count)) * 100).toFixed(1), color: '#0284c7' },
    { name: 'B-Class (Standard)', value: abcStats.B.count, valLakh: (abcStats.B.val / 100000).toFixed(2), sla: ((abcStats.B.inStock / maxOne(abcStats.B.count)) * 100).toFixed(1), color: '#0d9488' },
    { name: 'C-Class (Long Tail)', value: abcStats.C.count, valLakh: (abcStats.C.val / 100000).toFixed(2), sla: ((abcStats.C.inStock / maxOne(abcStats.C.count)) * 100).toFixed(1), color: '#64748b' }
  ];

  // Aggregate by Retail Category
  const catMap: Record<string, { name: string; count: number; stock: number; val: number; stockoutRiskCount: number }> = {};
  inventory.forEach(i => {
    const cat = i.category || 'General';
    if (!catMap[cat]) {
      catMap[cat] = { name: cat, count: 0, stock: 0, val: 0, stockoutRiskCount: 0 };
    }
    catMap[cat].count += 1;
    catMap[cat].stock += i.current_stock;
    catMap[cat].val += i.current_stock * i.unit_cost_inr;
    if (i.stockout_risk_score > 30) catMap[cat].stockoutRiskCount += 1;
  });

  const categoryList = Object.values(catMap).sort((a, b) => b.val - a.val);

  function maxOne(n: number) { return n > 0 ? n : 1; }

  return (
    <div className="p-6 space-y-6">
      {/* Top Bar Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white tracking-tight">Supply Chain Control Tower</h2>
          <p className="text-xs text-slate-400">Real-time Pan-India retail network inventory & multi-agent transfer optimization</p>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={() => onSelectView('optimize')}
            className="px-4 py-2 rounded-xl text-xs font-semibold bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white shadow-lg shadow-cyan-500/20 transition"
          >
            Launch Agent Negotiation
          </button>
        </div>
      </div>

      {/* Primary KPI Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl glass-card glass-card-hover space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">Serviceable Catalog</span>
            <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <div>
            <div className="text-2xl font-bold text-white font-mono">{summary?.serviceable_catalog_pct || 86.4}%</div>
            <div className="text-[11px] text-emerald-400 flex items-center space-x-1 mt-1">
              <ArrowUpRight className="w-3 h-3" />
              <span>+5.5% SLA vs baseline</span>
            </div>
          </div>
        </div>

        <div className="p-5 rounded-2xl glass-card glass-card-hover space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">Active Stockout Alerts</span>
            <div className="p-2 rounded-lg bg-rose-500/10 text-rose-400 border border-rose-500/20">
              <ShieldAlert className="w-4 h-4" />
            </div>
          </div>
          <div>
            <div className="text-2xl font-bold text-rose-400 font-mono">{summary?.active_stockout_alerts || 163} SKUs</div>
            <div className="text-[11px] text-slate-400 mt-1">Rebalancing proposals ready</div>
          </div>
        </div>

        <div className="p-5 rounded-2xl glass-card glass-card-hover space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">Total Inventory Value</span>
            <div className="p-2 rounded-lg bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <div>
            <div className="text-2xl font-bold text-white font-mono">₹{((summary?.total_inventory_value_inr || 169470222) / 100000).toFixed(2)} Lakh</div>
            <div className="text-[11px] text-slate-400 mt-1">Across 12 Pan-India Hubs</div>
          </div>
        </div>

        <div className="p-5 rounded-2xl glass-card glass-card-hover space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">Potential Net Savings</span>
            <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <div>
            <div className="text-2xl font-bold text-emerald-400 font-mono">₹{(summary?.potential_savings_inr || 2489000).toLocaleString()}</div>
            <div className="text-[11px] text-cyan-400 mt-1">From pending recommendations</div>
          </div>
        </div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Inventory Units by Location Hub */}
        <div className="lg:col-span-2 p-5 rounded-2xl glass-card space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-3">
            <div>
              <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono flex items-center space-x-2">
                <MapPin className="w-4 h-4 text-cyan-400" />
                <span>Inventory Units by Location Hub (12 Pan-India Nodes)</span>
              </h3>
              <p className="text-[11px] text-slate-400">Total physical stock units held across 12 Indian retail fulfillment nodes</p>
            </div>

            {/* Region Legend */}
            <div className="flex items-center space-x-3 text-[10px] font-mono">
              <span className="flex items-center space-x-1">
                <span className="w-2.5 h-2.5 rounded-full bg-blue-400 inline-block" />
                <span className="text-slate-300">North</span>
              </span>
              <span className="flex items-center space-x-1">
                <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 inline-block" />
                <span className="text-slate-300">West</span>
              </span>
              <span className="flex items-center space-x-1">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 inline-block" />
                <span className="text-slate-300">South</span>
              </span>
              <span className="flex items-center space-x-1">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-400 inline-block" />
                <span className="text-slate-300">East</span>
              </span>
            </div>
          </div>

          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={locChartData} margin={{ top: 25, right: 10, left: 10, bottom: 20 }}>
                <XAxis dataKey="city" stroke="#94a3b8" fontSize={10} fontWeight={600} tickLine={false} dy={8} interval={0} />
                <YAxis stroke="#64748b" fontSize={10} tickLine={false} tickFormatter={(val) => `${val.toLocaleString()} units`} />
                <Tooltip
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      const data = payload[0].payload;
                      return (
                        <div className="p-3 rounded-xl bg-slate-900 border border-slate-700 shadow-2xl space-y-1 text-xs">
                          <div className="font-bold text-white">{data.fullName}</div>
                          <div className="text-cyan-400 font-mono text-[11px]">Region: {data.region} India</div>
                          <div className="text-slate-300 font-mono">Total Stock: <span className="text-white font-bold">{data.stock.toLocaleString()} units</span></div>
                          <div className="text-emerald-400 font-mono">Inventory Value: ₹{data.valLakh} Lakh</div>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Bar dataKey="stock" radius={[8, 8, 0, 0]} maxBarSize={36}>
                  {locChartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fillColor} />
                  ))}
                  <LabelList
                    dataKey="stock"
                    position="top"
                    fill="#f8fafc"
                    fontSize={9}
                    fontWeight={700}
                    fontFamily="JetBrains Mono"
                    formatter={(val: any) => `${val.toLocaleString()}`}
                  />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Multi-Tab Catalog Intelligence Module */}
        <div className="p-5 rounded-2xl glass-card space-y-4 flex flex-col justify-between">
          <div className="space-y-3">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono flex items-center space-x-2">
                <Activity className="w-4 h-4 text-cyan-400" />
                <span>Catalog Intelligence</span>
              </h3>

              {/* View Toggle Tabs */}
              <div className="flex items-center p-0.5 rounded-lg bg-slate-950 border border-slate-800 text-[10px]">
                <button
                  onClick={() => setRightPanelTab('abc')}
                  className={`px-2.5 py-1 rounded-md font-semibold transition ${
                    rightPanelTab === 'abc'
                      ? 'bg-cyan-500 text-white shadow'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  ABC Velocity
                </button>
                <button
                  onClick={() => setRightPanelTab('category')}
                  className={`px-2.5 py-1 rounded-md font-semibold transition ${
                    rightPanelTab === 'category'
                      ? 'bg-cyan-500 text-white shadow'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Categories ({categoryList.length})
                </button>
              </div>
            </div>

            {rightPanelTab === 'abc' ? (
              <div className="space-y-4">
                <div className="h-44 flex items-center justify-center">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={abcData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={68} innerRadius={42} paddingAngle={4}>
                        {abcData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px' }} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>

                <div className="space-y-2 text-xs">
                  {abcData.map((item) => (
                    <div key={item.name} className="p-2.5 rounded-xl bg-slate-950/60 border border-slate-800/80 flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                        <div>
                          <div className="font-semibold text-slate-200">{item.name}</div>
                          <div className="text-[10px] text-slate-400 font-mono">Value: ₹{item.valLakh} Lakh</div>
                        </div>
                      </div>
                      <div className="text-right">
                        <span className="font-mono text-cyan-400 font-bold">{item.value} SKUs</span>
                        <div className="text-[10px] text-emerald-400 font-mono">SLA {item.sla}%</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="space-y-2 max-h-72 overflow-y-auto custom-scrollbar text-xs">
                {categoryList.map((cat) => (
                  <div key={cat.name} className="p-3 rounded-xl bg-slate-950/60 border border-slate-800 space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-white">{cat.name}</span>
                      <span className="font-mono text-emerald-400 font-bold">₹{(cat.val / 100000).toFixed(2)} Lakh</span>
                    </div>
                    <div className="flex items-center justify-between text-[11px] text-slate-400 font-mono">
                      <span>{cat.stock.toLocaleString()} units • {cat.count} SKUs</span>
                      {cat.stockoutRiskCount > 0 ? (
                        <span className="text-rose-400 font-bold">{cat.stockoutRiskCount} Alerts</span>
                      ) : (
                        <span className="text-emerald-400">Optimal</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Bottom Grid: Top Stockout Risk SKUs & Top Transfer Recommendations */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Stockout Risk Table */}
        <div className="p-5 rounded-2xl glass-card space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono flex items-center space-x-2">
              <ShieldAlert className="w-4 h-4 text-rose-400" />
              <span>High Stockout Risk SKUs</span>
            </h3>
            <button onClick={() => onSelectView('skus')} className="text-xs text-cyan-400 hover:underline">
              View All SKUs
            </button>
          </div>

          <div className="space-y-2">
            {stockoutRiskItems.map((item) => (
              <div key={`${item.location_id}-${item.sku_id}`} className="p-3 rounded-xl bg-slate-950/60 border border-slate-800 flex items-center justify-between text-xs">
                <div>
                  <div className="font-semibold text-white">{item.sku_name}</div>
                  <div className="text-slate-400">{item.location_name} • {item.category}</div>
                </div>
                <div className="text-right">
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-500/20 text-rose-400 border border-rose-500/40">
                    Risk {item.stockout_risk_score}%
                  </span>
                  <div className="text-[11px] text-slate-400 font-mono mt-0.5">Stock: {item.current_stock} / Target: {item.safety_stock_target}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Top Transfer Recommendations */}
        <div className="p-5 rounded-2xl glass-card space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono flex items-center space-x-2">
              <TrendingUp className="w-4 h-4 text-cyan-400" />
              <span>Top AI Recommended Transfers</span>
            </h3>
            <button onClick={() => onSelectView('recommendations')} className="text-xs text-cyan-400 hover:underline">
              View All ({recommendations.length})
            </button>
          </div>

          <div className="space-y-2">
            {recommendations.slice(0, 4).map((rec) => (
              <div key={rec.id} className="p-3 rounded-xl bg-slate-950/60 border border-slate-800 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-white">{rec.sku_name}</span>
                  <span className="text-emerald-400 font-mono font-bold">+₹{rec.net_benefit_inr.toLocaleString()}</span>
                </div>
                <div className="flex items-center justify-between text-[11px] text-slate-400">
                  <div className="flex items-center space-x-1.5">
                    <span>{rec.source_name.split(' ')[0]}</span>
                    <ArrowRight className="w-3 h-3 text-cyan-400" />
                    <span>{rec.dest_name.split(' ')[0]}</span>
                  </div>
                  <button
                    onClick={() => onSelectRec(rec)}
                    className="text-cyan-400 hover:text-cyan-300 underline text-[10px]"
                  >
                    WHY? Rationale
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
