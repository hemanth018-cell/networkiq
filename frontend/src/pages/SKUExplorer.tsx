import React, { useState } from 'react';
import { InventoryItem } from '../types';
import { Search, Filter, Package, AlertTriangle, ShieldCheck, Zap, Cpu, CheckCircle2, ChevronLeft, ChevronRight, Layers } from 'lucide-react';

interface SKUExplorerProps {
  inventory: InventoryItem[];
}

export const SKUExplorer: React.FC<SKUExplorerProps> = ({ inventory }) => {
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [abcFilter, setAbcFilter] = useState('ALL');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 50;

  const categories = Array.from(new Set(inventory.map(i => i.category))).filter(Boolean);

  const getAbcClass = (item: InventoryItem) => {
    if (item.abc_class && ['A', 'B', 'C'].includes(item.abc_class)) {
      return item.abc_class;
    }
    const val = item.daily_demand_mean * item.unit_price_inr;
    return val > 3000 ? 'A' : (val > 1000 ? 'B' : 'C');
  };

  const filtered = inventory.filter(item => {
    const abc = getAbcClass(item);
    const matchesSearch = item.sku_name.toLowerCase().includes(search.toLowerCase()) ||
                          item.location_name.toLowerCase().includes(search.toLowerCase()) ||
                          item.sku_id.toLowerCase().includes(search.toLowerCase());
    const matchesCat = categoryFilter === 'ALL' || item.category === categoryFilter;
    const matchesAbc = abcFilter === 'ALL' || abc === abcFilter;
    return matchesSearch && matchesCat && matchesAbc;
  });

  const totalPages = Math.max(1, Math.ceil(filtered.length / itemsPerPage));
  const currentItems = filtered.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  const aCount = inventory.filter(i => getAbcClass(i) === 'A').length;
  const bCount = inventory.filter(i => getAbcClass(i) === 'B').length;
  const cCount = inventory.filter(i => getAbcClass(i) === 'C').length;

  const handleFilterChange = (setter: React.Dispatch<React.SetStateAction<any>>, value: any) => {
    setter(value);
    setCurrentPage(1);
  };

  return (
    <div className="p-6 space-y-6 font-sans">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white tracking-tight">SKU Catalog & Inventory Explorer</h2>
          <p className="text-xs text-slate-400">Showing all {inventory.length.toLocaleString()} physical inventory positions across 100 SKUs and 12 Pan-India hubs</p>
        </div>
      </div>

      {/* Tiered Reasoning ABC Summary Filter Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div
          onClick={() => handleFilterChange(setAbcFilter, 'ALL')}
          className={`p-4 rounded-2xl glass-card cursor-pointer transition border ${
            abcFilter === 'ALL' ? 'border-cyan-500 bg-cyan-500/10 shadow-lg' : 'border-slate-800 hover:border-slate-700'
          }`}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <div className="p-2 rounded-xl bg-slate-800 text-white border border-slate-700">
                <Layers className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-xs font-bold text-white">All Inventory Rows</h3>
                <p className="text-[11px] text-slate-400">Total Positions</p>
              </div>
            </div>
            <span className="text-lg font-bold text-white font-mono">{inventory.length.toLocaleString()}</span>
          </div>
        </div>

        <div
          onClick={() => handleFilterChange(setAbcFilter, abcFilter === 'A' ? 'ALL' : 'A')}
          className={`p-4 rounded-2xl glass-card cursor-pointer transition border ${
            abcFilter === 'A' ? 'border-cyan-500 bg-cyan-500/10 shadow-lg shadow-cyan-500/10' : 'border-slate-800 hover:border-cyan-500/40'
          }`}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <div className="p-2 rounded-xl bg-cyan-500/20 text-cyan-400 border border-cyan-500/40">
                <Zap className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-xs font-bold text-white">Class A (High Velocity)</h3>
                <p className="text-[11px] text-cyan-400">8-Agent Reasoning</p>
              </div>
            </div>
            <span className="text-lg font-bold text-cyan-400 font-mono">{aCount.toLocaleString()}</span>
          </div>
        </div>

        <div
          onClick={() => handleFilterChange(setAbcFilter, abcFilter === 'B' ? 'ALL' : 'B')}
          className={`p-4 rounded-2xl glass-card cursor-pointer transition border ${
            abcFilter === 'B' ? 'border-emerald-500 bg-emerald-500/10 shadow-lg shadow-emerald-500/10' : 'border-slate-800 hover:border-emerald-500/40'
          }`}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <div className="p-2 rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/40">
                <CheckCircle2 className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-xs font-bold text-white">Class B (Standard)</h3>
                <p className="text-[11px] text-emerald-400">Standard Optimization</p>
              </div>
            </div>
            <span className="text-lg font-bold text-emerald-400 font-mono">{bCount.toLocaleString()}</span>
          </div>
        </div>

        <div
          onClick={() => handleFilterChange(setAbcFilter, abcFilter === 'C' ? 'ALL' : 'C')}
          className={`p-4 rounded-2xl glass-card cursor-pointer transition border ${
            abcFilter === 'C' ? 'border-amber-500 bg-amber-500/10 shadow-lg' : 'border-slate-800 hover:border-amber-500/40'
          }`}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <div className="p-2 rounded-xl bg-amber-500/20 text-amber-400 border border-amber-500/40">
                <Cpu className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-xs font-bold text-white">Class C (Long Tail)</h3>
                <p className="text-[11px] text-amber-400">Deterministic Solver</p>
              </div>
            </div>
            <span className="text-lg font-bold text-amber-400 font-mono">{cCount.toLocaleString()}</span>
          </div>
        </div>
      </div>

      {/* Filters Bar & Pagination Header */}
      <div className="p-4 rounded-2xl glass-card flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            placeholder="Search SKU name, location, ID..."
            value={search}
            onChange={(e) => handleFilterChange(setSearch, e.target.value)}
            className="w-full bg-slate-950/80 border border-slate-700/80 rounded-xl pl-9 pr-4 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
          />
        </div>

        <div className="flex flex-wrap items-center space-x-3 w-full md:w-auto">
          <select
            value={categoryFilter}
            onChange={(e) => handleFilterChange(setCategoryFilter, e.target.value)}
            className="bg-slate-950/80 border border-slate-700/80 rounded-xl px-3 py-2 text-xs text-slate-300 focus:outline-none focus:border-cyan-500"
          >
            <option value="ALL">All Categories ({categories.length})</option>
            {categories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
          </select>

          <select
            value={abcFilter}
            onChange={(e) => handleFilterChange(setAbcFilter, e.target.value)}
            className="bg-slate-950/80 border border-slate-700/80 rounded-xl px-3 py-2 text-xs text-slate-300 focus:outline-none focus:border-cyan-500"
          >
            <option value="ALL">All ABC Classes</option>
            <option value="A">Class A (High Velocity)</option>
            <option value="B">Class B (Standard)</option>
            <option value="C">Class C (Long Tail)</option>
          </select>

          {/* Pagination Controls */}
          <div className="flex items-center space-x-2 bg-slate-950 px-3 py-1.5 rounded-xl border border-slate-800 text-xs font-mono">
            <span className="text-slate-400">Page {currentPage} of {totalPages} ({filtered.length} items)</span>
            <button
              onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
              disabled={currentPage === 1}
              className="p-1 rounded bg-slate-800 hover:bg-slate-700 text-white disabled:opacity-30"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
              disabled={currentPage === totalPages}
              className="p-1 rounded bg-slate-800 hover:bg-slate-700 text-white disabled:opacity-30"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* SKU Inventory Table */}
      <div className="p-5 rounded-2xl glass-card overflow-hidden">
        <div className="overflow-x-auto custom-scrollbar">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400 font-mono uppercase text-[10px]">
                <th className="pb-3 px-3">SKU Name & ID</th>
                <th className="pb-3 px-3">Category</th>
                <th className="pb-3 px-3">Location Hub</th>
                <th className="pb-3 px-3">ABC Velocity Classification</th>
                <th className="pb-3 px-3 text-right">Current Stock</th>
                <th className="pb-3 px-3 text-right">Daily Demand</th>
                <th className="pb-3 px-3 text-right">Target Safety</th>
                <th className="pb-3 px-3 text-right">Unit Margin</th>
                <th className="pb-3 px-3 text-center">Stockout Risk</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-sans">
              {currentItems.map((item, idx) => {
                const abc = getAbcClass(item);
                return (
                  <tr key={`${item.location_id}-${item.sku_id}-${idx}`} className="hover:bg-slate-800/40 transition">
                    <td className="py-3 px-3">
                      <div className="font-semibold text-white">{item.sku_name}</div>
                      <div className="text-[10px] text-slate-500 font-mono">{item.sku_id}</div>
                    </td>
                    <td className="py-3 px-3 text-slate-300">{item.category}</td>
                    <td className="py-3 px-3 text-slate-300 font-medium">{item.location_name}</td>
                    <td className="py-3 px-3">
                      <span className={`inline-flex items-center space-x-1.5 px-2.5 py-1 rounded-lg text-[11px] font-bold font-mono ${
                        abc === 'A' ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/40' :
                        abc === 'B' ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40' :
                        'bg-amber-500/20 text-amber-400 border border-amber-500/40'
                      }`}>
                        {abc === 'A' ? <Zap className="w-3 h-3 text-cyan-400" /> :
                         abc === 'B' ? <CheckCircle2 className="w-3 h-3 text-emerald-400" /> :
                         <Cpu className="w-3 h-3 text-amber-400" />}
                        <span>Class {abc} • {abc === 'A' ? 'High Velocity' : abc === 'B' ? 'Standard' : 'Long Tail'}</span>
                      </span>
                    </td>
                    <td className="py-3 px-3 text-right font-mono text-white font-bold">{item.current_stock.toLocaleString()}</td>
                    <td className="py-3 px-3 text-right font-mono text-slate-300">{item.daily_demand_mean.toFixed(1)}/day</td>
                    <td className="py-3 px-3 text-right font-mono text-slate-300">{item.safety_stock_target}</td>
                    <td className="py-3 px-3 text-right font-mono text-emerald-400">₹{item.unit_margin_inr}</td>
                    <td className="py-3 px-3 text-center font-mono">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        item.stockout_risk_score > 50 ? 'bg-rose-500/20 text-rose-400 border border-rose-500/40' :
                        item.stockout_risk_score > 20 ? 'bg-amber-500/20 text-amber-400 border border-amber-500/40' :
                        'bg-slate-800 text-slate-400'
                      }`}>
                        {item.stockout_risk_score}%
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Bottom Pagination Bar */}
        <div className="flex items-center justify-between pt-4 border-t border-slate-800/80 text-xs text-slate-400 font-mono">
          <div>
            Showing {(currentPage - 1) * itemsPerPage + 1} to {Math.min(filtered.length, currentPage * itemsPerPage)} of {filtered.length.toLocaleString()} positions
          </div>
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
              disabled={currentPage === 1}
              className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold disabled:opacity-30 transition flex items-center space-x-1"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              <span>Previous</span>
            </button>
            <span>Page {currentPage} of {totalPages}</span>
            <button
              onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
              disabled={currentPage === totalPages}
              className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold disabled:opacity-30 transition flex items-center space-x-1"
            >
              <span>Next</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
