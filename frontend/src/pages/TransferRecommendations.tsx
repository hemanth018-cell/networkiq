import React, { useState } from 'react';
import { Recommendation } from '../types';
import { Truck, ArrowRight, ShieldCheck, DollarSign, TrendingUp, CheckCircle2, AlertTriangle, Layers, MapPin, Navigation } from 'lucide-react';

interface TransferProps {
  recommendations: Recommendation[];
  onSelectRec: (rec: Recommendation) => void;
  onAction: (id: string, action: string, modifiedQty?: number, plannerNote?: string) => void;
}

export const TransferRecommendations: React.FC<TransferProps> = ({
  recommendations, onSelectRec, onAction
}) => {
  const [filterRegion, setFilterRegion] = useState('ALL');
  const [filterStatus, setFilterStatus] = useState('ALL');
  const [search, setSearch] = useState('');

  // Helper to get region pair string
  const getRegionPair = (rec: Recommendation) => {
    const getReg = (locId: string) => {
      if (locId.includes('MUM') || locId.includes('PNQ') || locId.includes('AMD')) return 'West';
      if (locId.includes('DEL') || locId.includes('IXC') || locId.includes('JAI') || locId.includes('LKO')) return 'North';
      if (locId.includes('CCU')) return 'East';
      return 'South';
    };
    const sReg = getReg(rec.source_location_id);
    const dReg = getReg(rec.dest_location_id);
    return { sReg, dReg, isIntra: sReg === dReg, pairStr: `${sReg} ➔ ${dReg}` };
  };

  const filtered = recommendations.filter(rec => {
    const { sReg, dReg, isIntra } = getRegionPair(rec);
    const matchesRegion = filterRegion === 'ALL' ||
                          (filterRegion === 'INTRA' && isIntra) ||
                          (filterRegion === 'INTER' && !isIntra) ||
                          sReg === filterRegion || dReg === filterRegion;

    const matchesStatus = filterStatus === 'ALL' || rec.status === filterStatus;
    const matchesSearch = rec.sku_name.toLowerCase().includes(search.toLowerCase()) ||
                          rec.source_name.toLowerCase().includes(search.toLowerCase()) ||
                          rec.dest_name.toLowerCase().includes(search.toLowerCase());

    return matchesRegion && matchesStatus && matchesSearch;
  });

  const totalTransferCost = recommendations.reduce((acc, r) => acc + r.transfer_cost_inr, 0);
  const totalMarginUnlocked = recommendations.reduce((acc, r) => acc + r.expected_margin_unlocked_inr, 0);
  const totalNetBenefit = recommendations.reduce((acc, r) => acc + r.net_benefit_inr, 0);

  const intraRecs = recommendations.filter(r => getRegionPair(r).isIntra);
  const interRecs = recommendations.filter(r => !getRegionPair(r).isIntra);

  const avgIntraUnitCost = intraRecs.length > 0 ? (intraRecs.reduce((acc, r) => acc + (r.transfer_cost_inr / maxOne(r.transfer_quantity)), 0) / intraRecs.length).toFixed(1) : "12.5";
  const avgInterUnitCost = interRecs.length > 0 ? (interRecs.reduce((acc, r) => acc + (r.transfer_cost_inr / maxOne(r.transfer_quantity)), 0) / interRecs.length).toFixed(1) : "30.0";

  function maxOne(n: number) { return n > 0 ? n : 1; }

  return (
    <div className="p-6 space-y-6 font-sans">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white tracking-tight">AI Inter-Area Inventory Transfer Recommendations</h2>
          <p className="text-xs text-slate-400">Evaluated surplus-to-deficit rebalancing paths with economic ROI guardrails (Cost ≤ Margin Unlocked)</p>
        </div>
      </div>

      {/* Inter-Area Logistics Transfer Cost KPI Summary */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="p-4 rounded-2xl glass-card space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Total Logistics Transfer Cost</span>
            <Truck className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="text-2xl font-bold text-white font-mono">₹{totalTransferCost.toLocaleString(undefined, { maximumFractionDigits: 0 })}</div>
          <div className="text-[11px] text-slate-400">Across {recommendations.length} recommended routes</div>
        </div>

        <div className="p-4 rounded-2xl glass-card space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Unlocked Gross Margin</span>
            <DollarSign className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-bold text-emerald-400 font-mono">₹{totalMarginUnlocked.toLocaleString(undefined, { maximumFractionDigits: 0 })}</div>
          <div className="text-[11px] text-emerald-400">Prevented lost sales & stockouts</div>
        </div>

        <div className="p-4 rounded-2xl glass-card space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Intra-Area Transit Cost</span>
            <Navigation className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="text-2xl font-bold text-cyan-400 font-mono">₹{avgIntraUnitCost} <span className="text-xs font-normal text-slate-400">/ unit</span></div>
          <div className="text-[11px] text-cyan-400">Same Region (12h - 24h lead time)</div>
        </div>

        <div className="p-4 rounded-2xl glass-card space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Inter-Area Transit Cost</span>
            <TrendingUp className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-2xl font-bold text-amber-400 font-mono">₹{avgInterUnitCost} <span className="text-xs font-normal text-slate-400">/ unit</span></div>
          <div className="text-[11px] text-amber-400">Cross-Region (48h - 72h lead time)</div>
        </div>
      </div>

      {/* Filters Bar */}
      <div className="p-4 rounded-2xl glass-card flex flex-col md:flex-row items-center justify-between gap-4">
        <input
          type="text"
          placeholder="Search SKU name, source, or destination hub..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full md:w-80 bg-slate-950 border border-slate-700 rounded-xl px-4 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
        />

        <div className="flex flex-wrap items-center space-x-3 w-full md:w-auto text-xs font-mono">
          <select
            value={filterRegion}
            onChange={(e) => setFilterRegion(e.target.value)}
            className="bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-slate-300 focus:outline-none focus:border-cyan-500"
          >
            <option value="ALL">All Logistics Routes ({recommendations.length})</option>
            <option value="INTRA">Intra-Area Routes (Same Region)</option>
            <option value="INTER">Inter-Area Routes (Cross Region)</option>
            <option value="North">North Region Routes</option>
            <option value="West">West Region Routes</option>
            <option value="South">South Region Routes</option>
            <option value="East">East Region Routes</option>
          </select>

          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-slate-300 focus:outline-none focus:border-cyan-500"
          >
            <option value="ALL">All Decision Statuses</option>
            <option value="PENDING">PENDING Planner Review</option>
            <option value="APPROVED">APPROVED</option>
            <option value="REJECTED">REJECTED</option>
          </select>
        </div>
      </div>

      {/* Transfer Recommendations Table */}
      <div className="p-5 rounded-2xl glass-card overflow-hidden">
        <div className="overflow-x-auto custom-scrollbar">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400 font-mono uppercase text-[10px]">
                <th className="pb-3 px-3">SKU & Category</th>
                <th className="pb-3 px-3">Source Hub ➔ Destination Hub</th>
                <th className="pb-3 px-3">Logistics Area Route</th>
                <th className="pb-3 px-3 text-right">Transfer Qty</th>
                <th className="pb-3 px-3 text-right">Transit Cost (₹)</th>
                <th className="pb-3 px-3 text-right">Unlocked Margin (₹)</th>
                <th className="pb-3 px-3 text-right">Net Benefit (₹)</th>
                <th className="pb-3 px-3 text-center">ROI Guardrail</th>
                <th className="pb-3 px-3 text-center">Actions / WHY?</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-sans">
              {filtered.map((rec) => {
                const { sReg, dReg, isIntra, pairStr } = getRegionPair(rec);
                const unitCost = (rec.transfer_cost_inr / maxOne(rec.transfer_quantity)).toFixed(1);

                return (
                  <tr key={rec.id} className="hover:bg-slate-800/40 transition">
                    <td className="py-3 px-3">
                      <div className="font-semibold text-white">{rec.sku_name}</div>
                      <div className="text-[10px] text-slate-400">{rec.category} • Class {rec.abc_class}</div>
                    </td>

                    <td className="py-3 px-3">
                      <div className="flex items-center space-x-1.5 font-medium text-slate-200">
                        <span>{rec.source_name}</span>
                        <ArrowRight className="w-3 h-3 text-cyan-400" />
                        <span>{rec.dest_name}</span>
                      </div>
                    </td>

                    <td className="py-3 px-3">
                      <span className={`inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold font-mono ${
                        isIntra
                          ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/40'
                          : 'bg-amber-500/20 text-amber-400 border border-amber-500/40'
                      }`}>
                        <span>{pairStr}</span>
                        <span>(₹{unitCost}/unit)</span>
                      </span>
                    </td>

                    <td className="py-3 px-3 text-right font-mono font-bold text-white">
                      {rec.transfer_quantity.toLocaleString()} units
                    </td>

                    <td className="py-3 px-3 text-right font-mono text-amber-400">
                      ₹{rec.transfer_cost_inr.toLocaleString()}
                    </td>

                    <td className="py-3 px-3 text-right font-mono text-emerald-400">
                      ₹{rec.expected_margin_unlocked_inr.toLocaleString()}
                    </td>

                    <td className="py-3 px-3 text-right font-mono font-bold text-emerald-400">
                      +₹{rec.net_benefit_inr.toLocaleString()}
                    </td>

                    <td className="py-3 px-3 text-center font-mono">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/40">
                        ROI {rec.roi_percentage.toFixed(0)}%
                      </span>
                    </td>

                    <td className="py-3 px-3 text-center space-x-2 font-mono">
                      <button
                        onClick={() => onSelectRec(rec)}
                        className="px-2.5 py-1 rounded bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-400 border border-cyan-500/40 text-[10px] font-bold transition"
                      >
                        WHY?
                      </button>

                      {rec.status === 'PENDING' ? (
                        <>
                          <button
                            onClick={() => onAction(rec.id, 'APPROVED')}
                            className="px-2 py-1 rounded bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-400 border border-emerald-500/40 text-[10px] font-bold transition"
                          >
                            Approve
                          </button>
                          <button
                            onClick={() => onAction(rec.id, 'REJECTED')}
                            className="px-2 py-1 rounded bg-rose-500/20 hover:bg-rose-500/30 text-rose-400 border border-rose-500/40 text-[10px] font-bold transition"
                          >
                            Reject
                          </button>
                        </>
                      ) : (
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          rec.status === 'APPROVED' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-rose-500/20 text-rose-400'
                        }`}>
                          {rec.status}
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
