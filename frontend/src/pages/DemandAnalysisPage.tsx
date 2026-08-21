import React, { useState, useMemo } from 'react';
import { InventoryItem, Location, SKU } from '../types';
import {
  TrendingUp, TrendingDown, AlertTriangle, CheckCircle, MapPin,
  Package, BarChart3, Truck, DollarSign, ArrowRight, Zap, Target
} from 'lucide-react';

interface Props {
  inventory: InventoryItem[];
  locations: Location[];
  skus: SKU[];
}

const fmt = (n: number) => `₹${Math.round(n).toLocaleString('en-IN')}`;
const fmtN = (n: number, d = 1) => n.toFixed(d);

const REGION_COST: Record<string, number> = {
  'North-North': 80,  'South-South': 100, 'West-West':  70,  'East-East': 80,
  'North-West': 160,  'West-North':  160,
  'North-East': 180,  'East-North':  180,
  'South-West': 200,  'West-South':  200,
  'South-East': 220,  'East-South':  220,
  'East-West':  310,  'West-East':   310,
  'North-South': 280, 'South-North': 280,
};
const getTransferCost = (r1: string, r2: string) => REGION_COST[`${r1}-${r2}`] ?? 22;

export const DemandAnalysisPage: React.FC<Props> = ({ inventory, locations, skus }) => {
  const uniqueLocations = useMemo(() =>
    locations.length > 0 ? locations :
    [...new Map(inventory.map(i => [i.location_id, { id: i.location_id, name: i.location_name }])).values()],
  [locations, inventory]);

  const uniqueSkus = useMemo(() =>
    skus.length > 0 ? skus :
    [...new Map(inventory.map(i => [i.sku_id, { id: i.sku_id, name: i.sku_name, category: i.category }])).values()],
  [skus, inventory]);

  const [selLocId, setSelLocId] = useState(uniqueLocations[0]?.id ?? '');
  const [selSkuId, setSelSkuId] = useState(uniqueSkus[0]?.id ?? '');

  // Get region for a location id
  const getRegion = (locId: string) => {
    const loc = locations.find(l => l.id === locId);
    if (loc) return loc.region;
    if (locId.includes('MUM') || locId.includes('PNQ') || locId.includes('AMD')) return 'West';
    if (locId.includes('DEL') || locId.includes('IXC') || locId.includes('JAI') || locId.includes('LKO')) return 'North';
    if (locId.includes('CCU')) return 'East';
    return 'South';
  };

  // Target inventory record
  const target = useMemo(() =>
    inventory.find(i => i.location_id === selLocId && i.sku_id === selSkuId),
  [inventory, selLocId, selSkuId]);

  const targetRegion = getRegion(selLocId);

  // All surplus hubs for same SKU
  const surplusHubs = useMemo(() => {
    if (!target) return [];
    const demand = target.daily_demand_mean || 1;
    const safetyStock = target.safety_stock_target || demand * target.lead_time_days * 1.5;
    const qtyNeeded = Math.max(0, safetyStock - target.available_stock);

    return inventory
      .filter(i => i.sku_id === selSkuId && i.location_id !== selLocId && i.available_stock > 20)
      .map(i => {
        const srcRegion = getRegion(i.location_id);
        const costPerUnit = getTransferCost(srcRegion, targetRegion);
        const qtyToTransfer = Math.max(10, Math.round(Math.min(i.available_stock * 0.4, qtyNeeded > 0 ? qtyNeeded : demand * 7)));
        const transferCost = qtyToTransfer * costPerUnit;
        const marginUnlocked = qtyToTransfer * target.unit_margin_inr;
        const netBenefit = marginUnlocked - transferCost;
        const roi = (netBenefit / Math.max(1, transferCost)) * 100;
        return {
          location_id: i.location_id,
          location_name: i.location_name,
          region: srcRegion,
          available_stock: i.available_stock,
          cost_per_unit: costPerUnit,
          qty_to_transfer: qtyToTransfer,
          transfer_cost: transferCost,
          margin_unlocked: marginUnlocked,
          net_benefit: netBenefit,
          roi,
          is_profitable: netBenefit > 0,
          is_recommended: netBenefit > 0 && roi > 50,
        };
      })
      .sort((a, b) => b.net_benefit - a.net_benefit);
  }, [inventory, selLocId, selSkuId, target, targetRegion]);

  const daysOfStock = target ? (target.current_stock / Math.max(target.daily_demand_mean, 0.01)) : 0;
  const status = !target ? 'NO DATA' :
    target.current_stock === 0 ? 'CRITICAL STOCKOUT' :
    daysOfStock < 3 ? 'LOW STOCK' :
    daysOfStock > 21 ? 'OVERSTOCK' : 'ADEQUATE';

  const statusStyle = {
    'CRITICAL STOCKOUT': { bg: 'bg-rose-500/10 border-rose-500/40', text: 'text-rose-400', dot: 'bg-rose-500' },
    'LOW STOCK': { bg: 'bg-amber-500/10 border-amber-500/40', text: 'text-amber-400', dot: 'bg-amber-500' },
    'OVERSTOCK': { bg: 'bg-violet-500/10 border-violet-500/40', text: 'text-violet-400', dot: 'bg-violet-500' },
    'ADEQUATE': { bg: 'bg-emerald-500/10 border-emerald-500/40', text: 'text-emerald-400', dot: 'bg-emerald-500' },
    'NO DATA': { bg: 'bg-slate-700/30 border-slate-600/30', text: 'text-slate-400', dot: 'bg-slate-500' },
  }[status];

  const stockBarPct = Math.min(100, (daysOfStock / 30) * 100);
  const stockBarColor = daysOfStock === 0 ? 'bg-rose-500' : daysOfStock < 3 ? 'bg-amber-500' : daysOfStock > 21 ? 'bg-violet-500' : 'bg-emerald-500';

  const totalSurplus = surplusHubs.reduce((s, h) => s + h.available_stock, 0);
  const profitableCount = surplusHubs.filter(h => h.is_profitable).length;
  const bestROI = surplusHubs.length > 0 ? surplusHubs[0] : null;

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-100 flex items-center gap-3">
          <BarChart3 className="w-7 h-7 text-cyan-400" />
          Demand Analysis & Surplus Finder
        </h1>
        <p className="text-slate-400 text-sm mt-1">
          Detailed demand ratio for any hub-SKU pair — and find the nearest profitable surplus source
        </p>
      </div>

      {/* Selectors */}
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-slate-900/60 border border-slate-700/50 rounded-2xl p-4">
          <label className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 block">
            <MapPin className="w-3.5 h-3.5 inline mr-1 text-cyan-400" />Select Hub
          </label>
          <select
            value={selLocId}
            onChange={e => setSelLocId(e.target.value)}
            className="w-full bg-slate-800 text-slate-100 border border-slate-600 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-cyan-500"
          >
            {uniqueLocations.map((l: any) => (
              <option key={l.id} value={l.id}>{l.name}</option>
            ))}
          </select>
        </div>
        <div className="bg-slate-900/60 border border-slate-700/50 rounded-2xl p-4">
          <label className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 block">
            <Package className="w-3.5 h-3.5 inline mr-1 text-cyan-400" />Select SKU
          </label>
          <select
            value={selSkuId}
            onChange={e => setSelSkuId(e.target.value)}
            className="w-full bg-slate-800 text-slate-100 border border-slate-600 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-cyan-500"
          >
            {uniqueSkus.map((s: any) => (
              <option key={s.id} value={s.id}>{s.name} ({s.category})</option>
            ))}
          </select>
        </div>
      </div>

      {target ? (
        <>
          {/* Status Banner */}
          <div className={`flex items-center gap-3 p-4 rounded-2xl border ${statusStyle.bg}`}>
            <div className={`w-2.5 h-2.5 rounded-full ${statusStyle.dot} animate-pulse`} />
            <span className={`text-base font-bold ${statusStyle.text}`}>{status}</span>
            <span className="text-slate-400 text-sm">— {target.sku_name} @ {target.location_name}</span>
            <span className={`ml-auto px-3 py-1 rounded-full text-xs font-bold border ${statusStyle.bg} ${statusStyle.text}`}>
              ABC Class {target.abc_class}
            </span>
          </div>

          {/* Main Demand Analysis Card */}
          <div className="grid grid-cols-3 gap-4">
            {/* Stock & Days */}
            <div className="col-span-1 bg-slate-900/60 border border-slate-700/50 rounded-2xl p-5 space-y-5">
              <div className="text-xs font-bold text-slate-400 uppercase tracking-wider">Current Stock</div>
              <div className={`text-5xl font-black ${target.current_stock === 0 ? 'text-rose-400' : daysOfStock < 3 ? 'text-amber-400' : 'text-emerald-400'}`}>
                {target.current_stock.toLocaleString('en-IN')}
              </div>
              <div className="text-slate-400 text-xs">
                Available: <span className="text-slate-200 font-semibold">{target.available_stock.toLocaleString()}</span>
                &nbsp;· Reserved: <span className="text-slate-200 font-semibold">{target.reserved_stock.toLocaleString()}</span>
              </div>
              <div>
                <div className="flex justify-between text-xs mb-1.5">
                  <span className="text-slate-400">Days of Stock Remaining</span>
                  <span className={`font-bold ${stockBarColor.replace('bg-', 'text-')}`}>{fmtN(daysOfStock)} days</span>
                </div>
                <div className="h-2.5 bg-slate-700 rounded-full overflow-hidden">
                  <div className={`h-full ${stockBarColor} rounded-full transition-all`} style={{ width: `${stockBarPct}%` }} />
                </div>
                <div className="text-[10px] text-slate-500 mt-1">Cap: 30 days · Safety Stock: {Math.round(target.safety_stock_target)} units</div>
              </div>
            </div>

            {/* Demand Metrics */}
            <div className="col-span-1 bg-slate-900/60 border border-slate-700/50 rounded-2xl p-5 space-y-4">
              <div className="text-xs font-bold text-slate-400 uppercase tracking-wider">Demand Metrics</div>
              <div className="space-y-3">
                <div className="flex items-center justify-between py-2 border-b border-slate-700/40">
                  <span className="text-slate-400 text-xs">Daily Demand Mean</span>
                  <span className="text-slate-100 font-bold text-sm">{fmtN(target.daily_demand_mean)} <span className="text-slate-500 font-normal text-xs">± {fmtN(target.daily_demand_std)} units/day</span></span>
                </div>
                <div className="flex items-center justify-between py-2 border-b border-slate-700/40">
                  <span className="text-slate-400 text-xs">Weekly Demand</span>
                  <span className="text-cyan-300 font-bold text-sm">{fmtN(target.daily_demand_mean * 7, 0)} units</span>
                </div>
                <div className="flex items-center justify-between py-2 border-b border-slate-700/40">
                  <span className="text-slate-400 text-xs">Monthly Demand</span>
                  <span className="text-cyan-300 font-bold text-sm">{fmtN(target.daily_demand_mean * 30, 0)} units</span>
                </div>
                <div className="flex items-center justify-between py-2 border-b border-slate-700/40">
                  <span className="text-slate-400 text-xs">Lead Time</span>
                  <span className="text-slate-100 font-bold text-sm">{target.lead_time_days} days</span>
                </div>
                <div className="flex items-center justify-between py-2">
                  <span className="text-slate-400 text-xs">Safety Stock Target</span>
                  <span className="text-violet-300 font-bold text-sm">{Math.round(target.safety_stock_target)} units</span>
                </div>
              </div>
            </div>

            {/* Risk & Financials */}
            <div className="col-span-1 bg-slate-900/60 border border-slate-700/50 rounded-2xl p-5 space-y-4">
              <div className="text-xs font-bold text-slate-400 uppercase tracking-wider">Risk & Economics</div>
              <div className="space-y-3">
                <div>
                  <div className="flex justify-between text-xs mb-1.5">
                    <span className="text-slate-400">Stockout Risk</span>
                    <span className={`font-bold ${target.stockout_risk_score > 70 ? 'text-rose-400' : target.stockout_risk_score > 30 ? 'text-amber-400' : 'text-emerald-400'}`}>
                      {fmtN(target.stockout_risk_score)}%
                    </span>
                  </div>
                  <div className="h-2 bg-slate-700 rounded-full">
                    <div className={`h-full rounded-full ${target.stockout_risk_score > 70 ? 'bg-rose-500' : target.stockout_risk_score > 30 ? 'bg-amber-500' : 'bg-emerald-500'}`}
                      style={{ width: `${target.stockout_risk_score}%` }} />
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-xs mb-1.5">
                    <span className="text-slate-400">Overstock Risk</span>
                    <span className={`font-bold ${target.overstock_risk_score > 60 ? 'text-violet-400' : 'text-slate-300'}`}>
                      {fmtN(target.overstock_risk_score)}%
                    </span>
                  </div>
                  <div className="h-2 bg-slate-700 rounded-full">
                    <div className={`h-full rounded-full ${target.overstock_risk_score > 60 ? 'bg-violet-500' : 'bg-slate-500'}`}
                      style={{ width: `${target.overstock_risk_score}%` }} />
                  </div>
                </div>
                <div className="pt-1 border-t border-slate-700/40 space-y-2">
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-400">Unit Price</span>
                    <span className="text-slate-100 font-semibold">{fmt(target.unit_price_inr)}</span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-400">Unit Cost</span>
                    <span className="text-slate-100 font-semibold">{fmt(target.unit_cost_inr)}</span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-emerald-400">Margin / Unit</span>
                    <span className="text-emerald-400 font-bold">{fmt(target.unit_margin_inr)}</span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-400">Daily Holding Cost</span>
                    <span className="text-amber-400 font-semibold">{fmt(target.daily_holding_cost_inr)}/unit</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Demand Ratio Visual */}
          <div className="bg-slate-900/60 border border-slate-700/50 rounded-2xl p-5">
            <h3 className="text-sm font-bold text-slate-200 mb-4 flex items-center gap-2">
              <Target className="w-4 h-4 text-cyan-400" /> Demand Coverage Ratio
            </h3>
            <div className="grid grid-cols-4 gap-4">
              {[
                { label: 'Today', days: 1 },
                { label: '3 Days', days: 3 },
                { label: '1 Week', days: 7 },
                { label: '1 Month', days: 30 },
              ].map(({ label, days }) => {
                const needed = target.daily_demand_mean * days;
                const coverage = Math.min(100, (target.available_stock / Math.max(needed, 1)) * 100);
                const coverageColor = coverage >= 100 ? 'text-emerald-400' : coverage >= 50 ? 'text-amber-400' : 'text-rose-400';
                const barColor = coverage >= 100 ? 'bg-emerald-500' : coverage >= 50 ? 'bg-amber-500' : 'bg-rose-500';
                return (
                  <div key={label} className="bg-slate-800/50 rounded-xl p-3 text-center space-y-2">
                    <div className="text-xs text-slate-400 font-medium">{label}</div>
                    <div className={`text-2xl font-black ${coverageColor}`}>{Math.round(coverage)}%</div>
                    <div className="h-1.5 bg-slate-700 rounded-full">
                      <div className={`h-full ${barColor} rounded-full`} style={{ width: `${coverage}%` }} />
                    </div>
                    <div className="text-[10px] text-slate-500">Need {Math.round(needed)} · Have {target.available_stock}</div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Surplus Finder Section */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-100 flex items-center gap-2">
                <Truck className="w-5 h-5 text-cyan-400" />
                Nearest Profitable Surplus — Can We Transfer Without a Loss?
              </h2>
            </div>

            {/* Summary bar */}
            <div className="grid grid-cols-3 gap-3">
              <div className="bg-slate-900/60 border border-slate-700/50 rounded-xl p-3 text-center">
                <div className="text-xs text-slate-400 mb-1">Total Network Surplus</div>
                <div className="text-xl font-black text-cyan-300">{totalSurplus.toLocaleString('en-IN')} units</div>
              </div>
              <div className="bg-slate-900/60 border border-slate-700/50 rounded-xl p-3 text-center">
                <div className="text-xs text-slate-400 mb-1">Profitable Transfers</div>
                <div className={`text-xl font-black ${profitableCount > 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                  {profitableCount} / {surplusHubs.length}
                </div>
              </div>
              <div className="bg-slate-900/60 border border-slate-700/50 rounded-xl p-3 text-center">
                <div className="text-xs text-slate-400 mb-1">Best ROI Source</div>
                <div className="text-sm font-bold text-amber-300 truncate">{bestROI?.location_name ?? '—'}</div>
                {bestROI && <div className="text-xs text-emerald-400 font-bold">{fmtN(bestROI.roi, 1)}% ROI</div>}
              </div>
            </div>

            {surplusHubs.length === 0 ? (
              <div className="bg-slate-900/60 border border-slate-700/50 rounded-2xl p-8 text-center">
                <Package className="w-10 h-10 text-slate-600 mx-auto mb-3" />
                <p className="text-slate-400 font-medium">No surplus available for this SKU in any other hub</p>
                <p className="text-slate-500 text-sm mt-1">All other hubs have ≤20 available units for this SKU</p>
              </div>
            ) : (
              <div className="space-y-2">
                {surplusHubs.map((hub, idx) => (
                  <div key={hub.location_id}
                    className={`rounded-2xl border p-4 transition-all ${
                      hub.is_recommended
                        ? 'bg-emerald-500/5 border-emerald-500/30 hover:border-emerald-400/50'
                        : hub.is_profitable
                        ? 'bg-slate-900/60 border-slate-700/50 hover:border-cyan-500/30'
                        : 'bg-rose-500/5 border-rose-500/20 hover:border-rose-400/40'
                    }`}>
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center gap-3">
                        <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-black ${
                          idx === 0 ? 'bg-amber-500/20 text-amber-400' : 'bg-slate-700 text-slate-300'
                        }`}>{idx + 1}</div>
                        <div>
                          <div className="text-slate-100 font-semibold text-sm">{hub.location_name}</div>
                          <div className="flex items-center gap-2 mt-0.5">
                            <span className="text-xs text-slate-400">{hub.region} Region</span>
                            <span className="text-[10px] bg-slate-700 px-2 py-0.5 rounded text-slate-300">{fmt(hub.cost_per_unit)}/unit</span>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {hub.is_recommended && (
                          <span className="px-2.5 py-1 bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 text-[10px] font-black rounded-lg">
                            ★ RECOMMENDED
                          </span>
                        )}
                        <span className={`px-3 py-1 rounded-lg text-xs font-black border ${
                          hub.is_profitable
                            ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-400'
                            : 'bg-rose-500/15 border-rose-500/40 text-rose-400'
                        }`}>
                          {hub.is_profitable ? '✓ PROFIT' : '✗ LOSS'}
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-5 gap-3 text-center">
                      <div className="bg-slate-800/60 rounded-xl p-2.5">
                        <div className="text-[10px] text-slate-400 mb-1">Surplus Available</div>
                        <div className="text-sm font-bold text-slate-200">{hub.available_stock.toLocaleString()}</div>
                        <div className="text-[10px] text-slate-500">units</div>
                      </div>
                      <div className="bg-slate-800/60 rounded-xl p-2.5">
                        <div className="text-[10px] text-slate-400 mb-1">Transfer Qty</div>
                        <div className="text-sm font-bold text-cyan-300">{hub.qty_to_transfer.toLocaleString()}</div>
                        <div className="text-[10px] text-slate-500">units</div>
                      </div>
                      <div className="bg-slate-800/60 rounded-xl p-2.5">
                        <div className="text-[10px] text-slate-400 mb-1">Transfer Cost</div>
                        <div className="text-sm font-bold text-amber-400">{fmt(hub.transfer_cost)}</div>
                        <div className="text-[10px] text-slate-500">total</div>
                      </div>
                      <div className="bg-slate-800/60 rounded-xl p-2.5">
                        <div className="text-[10px] text-slate-400 mb-1">Margin Unlocked</div>
                        <div className="text-sm font-bold text-emerald-400">{fmt(hub.margin_unlocked)}</div>
                        <div className="text-[10px] text-slate-500">total</div>
                      </div>
                      <div className={`rounded-xl p-2.5 ${hub.net_benefit >= 0 ? 'bg-emerald-500/10' : 'bg-rose-500/10'}`}>
                        <div className="text-[10px] text-slate-400 mb-1">Net Benefit</div>
                        <div className={`text-sm font-black ${hub.net_benefit >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                          {hub.net_benefit >= 0 ? '+' : ''}{fmt(hub.net_benefit)}
                        </div>
                        <div className={`text-[10px] font-bold ${hub.net_benefit >= 0 ? 'text-emerald-500' : 'text-rose-500'}`}>
                          ROI {fmtN(hub.roi, 1)}%
                        </div>
                      </div>
                    </div>

                    {/* Profit/Loss bar */}
                    <div className="mt-3 flex items-center gap-2">
                      <span className="text-[10px] text-slate-500 shrink-0">Cost</span>
                      <div className="flex-1 h-1.5 bg-slate-700 rounded-full overflow-hidden flex">
                        <div className="h-full bg-amber-500/60 rounded-l-full"
                          style={{ width: `${Math.min(100, (hub.transfer_cost / Math.max(hub.margin_unlocked, 1)) * 100)}%` }} />
                        <div className="h-full bg-emerald-500/60"
                          style={{ width: `${Math.max(0, 100 - (hub.transfer_cost / Math.max(hub.margin_unlocked, 1)) * 100)}%` }} />
                      </div>
                      <span className="text-[10px] text-slate-500 shrink-0">Margin</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      ) : (
        <div className="bg-slate-900/60 border border-slate-700/50 rounded-2xl p-12 text-center">
          <BarChart3 className="w-12 h-12 text-slate-600 mx-auto mb-4" />
          <p className="text-slate-400 font-medium text-lg">No inventory record found for this hub-SKU pair</p>
          <p className="text-slate-500 text-sm mt-2">Try selecting a different hub or SKU combination</p>
        </div>
      )}
    </div>
  );
};
