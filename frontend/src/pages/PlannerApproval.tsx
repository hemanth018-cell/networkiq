import React, { useState } from 'react';
import { Recommendation } from '../types';
import { CheckSquare, Check, X, Edit3, ArrowRight, ShieldCheck, FileText } from 'lucide-react';

interface PlannerApprovalProps {
  recommendations: Recommendation[];
  onAction: (id: string, action: string, qty?: number, note?: string) => void;
  onSelectRec: (rec: Recommendation) => void;
}

export const PlannerApproval: React.FC<PlannerApprovalProps> = ({
  recommendations, onAction, onSelectRec
}) => {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [modQty, setModQty] = useState<number>(0);
  const [plannerNote, setPlannerNote] = useState<string>('');

  const pending = recommendations.filter(r => r.status === 'PENDING');

  const handleStartModify = (rec: Recommendation) => {
    setEditingId(rec.id);
    setModQty(rec.transfer_quantity);
    setPlannerNote('');
  };

  const handleSaveModify = (recId: string) => {
    onAction(recId, 'MODIFY', modQty, plannerNote);
    setEditingId(null);
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white tracking-tight">Human-in-the-Loop Planner Approval</h2>
          <p className="text-xs text-slate-400">Review, modify, or approve AI-generated network inventory transfers</p>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={() => pending.forEach(p => onAction(p.id, 'APPROVE'))}
            className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-500 shadow-lg transition"
          >
            Bulk Approve Pending ({pending.length})
          </button>
        </div>
      </div>

      <div className="space-y-4">
        {recommendations.map(rec => (
          <div key={rec.id} className="p-5 rounded-2xl glass-card space-y-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center space-x-2">
                  <span className="font-mono text-xs font-bold text-cyan-400">{rec.id}</span>
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-800 text-slate-300">
                    Class {rec.abc_class}
                  </span>
                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                    rec.status === 'APPROVED' ? 'bg-emerald-500/20 text-emerald-400' :
                    rec.status === 'REJECTED' ? 'bg-rose-500/20 text-rose-400' : 'bg-amber-500/20 text-amber-400'
                  }`}>
                    {rec.status}
                  </span>
                </div>
                <h3 className="text-base font-bold text-white">{rec.sku_name}</h3>
                <div className="text-xs text-slate-300 flex items-center space-x-2">
                  <span>{rec.source_name}</span>
                  <ArrowRight className="w-3.5 h-3.5 text-cyan-400" />
                  <span>{rec.dest_name}</span>
                </div>
              </div>

              <div className="flex items-center space-x-6 text-xs text-right">
                <div>
                  <div className="text-slate-400">Transfer Qty</div>
                  <div className="font-bold text-white font-mono">{rec.transfer_quantity} units</div>
                </div>
                <div>
                  <div className="text-slate-400">Net Benefit</div>
                  <div className="font-bold text-emerald-400 font-mono">₹{rec.net_benefit_inr.toLocaleString()}</div>
                </div>
                <div>
                  <div className="text-slate-400">ROI</div>
                  <div className="font-bold text-cyan-400 font-mono">{rec.roi_percentage}%</div>
                </div>
              </div>
            </div>

            {/* Editing Panel */}
            {editingId === rec.id ? (
              <div className="p-4 rounded-xl bg-slate-950 border border-cyan-500/40 space-y-3 text-xs">
                <div className="font-bold text-cyan-400">Modify Recommendation Parameters:</div>
                <div className="flex flex-col md:flex-row items-center gap-4">
                  <div className="w-full md:w-48">
                    <label className="text-slate-400 block mb-1">New Transfer Quantity:</label>
                    <input
                      type="number"
                      value={modQty}
                      onChange={(e) => setModQty(Number(e.target.value))}
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-white font-mono"
                    />
                  </div>
                  <div className="w-full flex-1">
                    <label className="text-slate-400 block mb-1">Planner Audit Note:</label>
                    <input
                      type="text"
                      placeholder="Optional note for audit trail..."
                      value={plannerNote}
                      onChange={(e) => setPlannerNote(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-white"
                    />
                  </div>
                </div>
                <div className="flex justify-end space-x-2">
                  <button onClick={() => setEditingId(null)} className="px-3 py-1.5 rounded-lg bg-slate-800 text-slate-300">Cancel</button>
                  <button onClick={() => handleSaveModify(rec.id)} className="px-3 py-1.5 rounded-lg bg-cyan-600 font-bold text-white">Save Modification</button>
                </div>
              </div>
            ) : null}

            {/* Action Bar */}
            <div className="flex items-center justify-between pt-3 border-t border-slate-800 text-xs">
              <button onClick={() => onSelectRec(rec)} className="text-cyan-400 hover:underline">
                View Rationale Breakdown
              </button>

              <div className="flex items-center space-x-2">
                <button
                  onClick={() => handleStartModify(rec)}
                  className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition flex items-center space-x-1"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>Modify</span>
                </button>
                <button
                  onClick={() => onAction(rec.id, 'REJECT')}
                  className="px-3 py-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/30 transition flex items-center space-x-1"
                >
                  <X className="w-3.5 h-3.5" />
                  <span>Reject</span>
                </button>
                <button
                  onClick={() => onAction(rec.id, 'APPROVE')}
                  className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold transition flex items-center space-x-1"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>Approve</span>
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
