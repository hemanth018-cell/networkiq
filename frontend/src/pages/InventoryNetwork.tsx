import React, { useState } from 'react';
import { MapPin, ArrowRight, Building2 } from 'lucide-react';
import { Location, Recommendation, InventoryItem } from '../types';

interface InventoryNetworkProps {
  locations: Location[];
  recommendations: Recommendation[];
  inventory: InventoryItem[];
  onSelectRec: (rec: Recommendation) => void;
}

// 12 Pan-India Hub Geographic Coordinates on SVG Map (Width: 650, Height: 580)
const HUB_COORDINATES: Record<string, { x: number; y: number; name: string; city: string; region: string }> = {
  LOC_IXC: { x: 310, y: 110, name: "Chandigarh Tri-City Hub", city: "Chandigarh", region: "North" },
  LOC_DEL: { x: 330, y: 155, name: "Delhi NCR Fulfillment Center", city: "Delhi", region: "North" },
  LOC_JAI: { x: 285, y: 190, name: "Jaipur Pink City Hub", city: "Jaipur", region: "North" },
  LOC_LKO: { x: 395, y: 200, name: "Lucknow North Depot", city: "Lucknow", region: "North" },
  LOC_AMD: { x: 205, y: 260, name: "Ahmedabad Retail Center", city: "Ahmedabad", region: "West" },
  LOC_CCU: { x: 485, y: 265, name: "Kolkata East Hub", city: "Kolkata", region: "East" },
  LOC_MUM: { x: 235, y: 320, name: "Mumbai Central Hub", city: "Mumbai", region: "West" },
  LOC_PNQ: { x: 255, y: 350, name: "Pune Express Store", city: "Pune", region: "West" },
  LOC_HYD: { x: 340, y: 355, name: "Hyderabad Metro Depot", city: "Hyderabad", region: "South" },
  LOC_BLR: { x: 320, y: 435, name: "Bengaluru Tech Store", city: "Bengaluru", region: "South" },
  LOC_MAA: { x: 365, y: 445, name: "Chennai Port Node", city: "Chennai", region: "South" },
  LOC_COK: { x: 305, y: 495, name: "Kochi Coastal Center", city: "Kochi", region: "South" }
};

export const InventoryNetwork: React.FC<InventoryNetworkProps> = ({
  locations, recommendations, inventory, onSelectRec
}) => {
  const [selectedHubId, setSelectedHubId] = useState<string | null>('LOC_MUM');

  // Compute hub stock & utilization metrics
  const hubMetrics: Record<string, { totalStock: number; itemCount: number; totalVal: number }> = {};
  inventory.forEach(i => {
    if (!hubMetrics[i.location_id]) {
      hubMetrics[i.location_id] = { totalStock: 0, itemCount: 0, totalVal: 0 };
    }
    hubMetrics[i.location_id].totalStock += i.current_stock;
    hubMetrics[i.location_id].itemCount += 1;
    hubMetrics[i.location_id].totalVal += i.current_stock * i.unit_cost_inr;
  });

  const selectedLoc = locations.find(l => l.id === selectedHubId) || locations[0];
  const selectedMetrics = hubMetrics[selectedHubId || ''] || { totalStock: 0, itemCount: 0, totalVal: 0 };

  const hubRecs = recommendations.filter(
    r => r.source_location_id === selectedHubId || r.dest_location_id === selectedHubId
  );

  return (
    <div className="p-6 space-y-6 font-sans">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white tracking-tight">Pan-India Network Visual Topology</h2>
          <p className="text-xs text-slate-400">All 12 fulfillment hubs and active AI transfer routes</p>
        </div>

        {/* Region Legend */}
        <div className="flex flex-wrap items-center gap-3 text-xs font-mono bg-slate-950 p-2.5 rounded-xl border border-slate-800">
          <span className="flex items-center space-x-1.5">
            <span className="w-3 h-3 rounded-full bg-blue-400 inline-block" />
            <span className="text-slate-300">North</span>
          </span>
          <span className="flex items-center space-x-1.5">
            <span className="w-3 h-3 rounded-full bg-cyan-400 inline-block" />
            <span className="text-slate-300">West</span>
          </span>
          <span className="flex items-center space-x-1.5">
            <span className="w-3 h-3 rounded-full bg-emerald-400 inline-block" />
            <span className="text-slate-300">South</span>
          </span>
          <span className="flex items-center space-x-1.5">
            <span className="w-3 h-3 rounded-full bg-amber-400 inline-block" />
            <span className="text-slate-300">East</span>
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* SVG India Network Canvas */}
        <div className="lg:col-span-2 p-5 rounded-2xl glass-card relative overflow-hidden flex flex-col justify-between">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-2">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono flex items-center space-x-2">
              <MapPin className="w-4 h-4 text-cyan-400" />
              <span>Geographic Hub Map</span>
            </h3>
            <span className="text-xs font-mono text-cyan-400 font-bold">12 Active Nodes</span>
          </div>

          <div className="relative w-full h-[520px] flex items-center justify-center bg-slate-950 rounded-xl border border-slate-800">
            <svg viewBox="0 0 650 580" className="w-full h-full">
              {/* Clean Map Outline */}
              <path
                d="M 290 80 L 350 75 L 370 120 L 410 160 L 460 210 L 520 250 L 530 290 L 470 300 L 440 330 L 380 440 L 320 520 L 295 520 L 255 420 L 220 350 L 180 280 L 195 230 L 250 170 Z"
                fill="#090d16"
                stroke="#1e293b"
                strokeWidth="1.5"
              />

              {/* Clean Transfer Route Lines */}
              {recommendations.slice(0, 10).map((rec, idx) => {
                const srcCoords = HUB_COORDINATES[rec.source_location_id];
                const dstCoords = HUB_COORDINATES[rec.dest_location_id];
                if (!srcCoords || !dstCoords) return null;

                const isSelected = rec.source_location_id === selectedHubId || rec.dest_location_id === selectedHubId;

                return (
                  <line
                    key={`route-${rec.id}-${idx}`}
                    x1={srcCoords.x}
                    y1={srcCoords.y}
                    x2={dstCoords.x}
                    y2={dstCoords.y}
                    stroke={isSelected ? '#38bdf8' : '#334155'}
                    strokeWidth={isSelected ? 2 : 1}
                    opacity={isSelected ? 0.9 : 0.4}
                  />
                );
              })}

              {/* 12 Hub Nodes */}
              {Object.entries(HUB_COORDINATES).map(([hubId, coords]) => {
                const isSelected = selectedHubId === hubId;

                const nodeColor = coords.region === 'West' ? '#38bdf8' :
                                  coords.region === 'North' ? '#60a5fa' :
                                  coords.region === 'South' ? '#34d399' : '#fbbf24';

                return (
                  <g
                    key={hubId}
                    className="cursor-pointer"
                    onClick={() => setSelectedHubId(hubId)}
                  >
                    <circle
                      cx={coords.x}
                      cy={coords.y}
                      r={isSelected ? 9 : 6}
                      fill={nodeColor}
                      stroke="#020617"
                      strokeWidth="2"
                    />

                    <text
                      x={coords.x + 10}
                      y={coords.y + 4}
                      fill={isSelected ? '#ffffff' : '#94a3b8'}
                      fontSize={isSelected ? "11" : "10"}
                      fontWeight={isSelected ? "700" : "500"}
                      fontFamily="JetBrains Mono, monospace"
                    >
                      {coords.city}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        </div>

        {/* Selected Hub Inspector */}
        <div className="p-5 rounded-2xl glass-card space-y-5 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="border-b border-slate-800 pb-3">
              <div className="flex items-center space-x-2 text-xs font-mono text-cyan-400">
                <Building2 className="w-4 h-4" />
                <span>Selected Fulfillment Node</span>
              </div>
              <h3 className="text-lg font-bold text-white mt-1">{selectedLoc?.name || "Mumbai Central Hub"}</h3>
              <p className="text-xs text-slate-400">{selectedLoc?.city}, {selectedLoc?.region} Region • ID: {selectedLoc?.id}</p>
            </div>

            {/* Hub Metrics Grid */}
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
                <span className="text-[10px] text-slate-400">Total Stock Held</span>
                <div className="text-base font-bold text-white font-mono mt-0.5">{selectedMetrics.totalStock.toLocaleString()} units</div>
              </div>

              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
                <span className="text-[10px] text-slate-400">Inventory Valuation</span>
                <div className="text-base font-bold text-emerald-400 font-mono mt-0.5">₹{(selectedMetrics.totalVal / 100000).toFixed(2)} Lakh</div>
              </div>

              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
                <span className="text-[10px] text-slate-400">Design Capacity</span>
                <div className="text-base font-bold text-cyan-400 font-mono mt-0.5">{(selectedLoc?.capacity_units || 25000).toLocaleString()} units</div>
              </div>

              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
                <span className="text-[10px] text-slate-400">Capacity Utilization</span>
                <div className="text-base font-bold text-amber-400 font-mono mt-0.5">
                  {(((selectedMetrics.totalStock / (selectedLoc?.capacity_units || 25000))) * 100).toFixed(1)}%
                </div>
              </div>
            </div>

            {/* Active Transfer Recommendations for Selected Hub */}
            <div className="space-y-2">
              <h4 className="text-xs font-bold text-slate-300 font-mono uppercase tracking-wider">
                Active Routes for {selectedLoc?.city} ({hubRecs.length})
              </h4>

              <div className="space-y-2 max-h-60 overflow-y-auto custom-scrollbar">
                {hubRecs.length === 0 ? (
                  <div className="p-3 text-center text-xs text-slate-500 font-mono">No active transfers for this node.</div>
                ) : (
                  hubRecs.map(rec => {
                    const isSource = rec.source_location_id === selectedHubId;
                    return (
                      <div key={rec.id} className="p-3 rounded-xl bg-slate-950 border border-slate-800 space-y-1.5 text-xs">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-white">{rec.sku_name}</span>
                          <span className="font-mono text-emerald-400 font-bold">+₹{rec.net_benefit_inr.toLocaleString()}</span>
                        </div>

                        <div className="flex items-center justify-between text-[11px] text-slate-400">
                          <div className="flex items-center space-x-1.5 font-mono">
                            <span className={isSource ? "text-cyan-400 font-bold" : "text-slate-300"}>{rec.source_name.split(' ')[0]}</span>
                            <ArrowRight className="w-3 h-3 text-cyan-400" />
                            <span className={!isSource ? "text-cyan-400 font-bold" : "text-slate-300"}>{rec.dest_name.split(' ')[0]}</span>
                          </div>
                          <span className="font-mono text-slate-300 font-bold">{rec.transfer_quantity} units</span>
                        </div>

                        <button
                          onClick={() => onSelectRec(rec)}
                          className="text-[10px] text-cyan-400 hover:underline flex items-center space-x-1 pt-1"
                        >
                          <span>View WHY? Rationale</span>
                        </button>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
