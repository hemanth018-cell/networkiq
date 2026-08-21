import React, { useEffect, useState } from 'react';
import { AuditLog } from '../types';
import { api } from '../services/api';
import { FileText, ShieldCheck, User, Bot, Clock } from 'lucide-react';

export const AuditLogPage: React.FC = () => {
  const [logs, setLogs] = useState<AuditLog[]>([]);

  useEffect(() => {
    api.getAuditLog().then(setLogs);
  }, []);

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white tracking-tight">Audit Trail & Governance Log</h2>
          <p className="text-xs text-slate-400">Complete chronological audit trail of human planner decisions and system optimizations</p>
        </div>
      </div>

      <div className="p-6 rounded-2xl glass-card space-y-4">
        <div className="overflow-x-auto custom-scrollbar">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400 font-mono uppercase text-[10px]">
                <th className="pb-3 px-3">Timestamp</th>
                <th className="pb-3 px-3">Actor</th>
                <th className="pb-3 px-3">Action</th>
                <th className="pb-3 px-3">Decision</th>
                <th className="pb-3 px-3">Financial Impact</th>
                <th className="pb-3 px-3">Audit Reason</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-mono">
              {logs.map((log) => (
                <tr key={log.id} className="hover:bg-slate-800/40 transition">
                  <td className="py-3 px-3 text-slate-400 text-[11px]">
                    {new Date(log.timestamp).toLocaleString()}
                  </td>
                  <td className="py-3 px-3 text-white font-sans font-semibold flex items-center space-x-1.5">
                    {log.actor.includes('Planner') ? (
                      <User className="w-3.5 h-3.5 text-cyan-400" />
                    ) : (
                      <Bot className="w-3.5 h-3.5 text-emerald-400" />
                    )}
                    <span>{log.actor}</span>
                  </td>
                  <td className="py-3 px-3 text-slate-300">{log.action}</td>
                  <td className="py-3 px-3">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      log.decision.includes('APPROVED') ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40' :
                      log.decision.includes('REJECTED') ? 'bg-rose-500/20 text-rose-400 border border-rose-500/40' :
                      'bg-cyan-500/20 text-cyan-400 border border-cyan-500/40'
                    }`}>
                      {log.decision}
                    </span>
                  </td>
                  <td className="py-3 px-3 text-emerald-400 font-bold">
                    ₹{log.financial_impact_inr.toLocaleString()}
                  </td>
                  <td className="py-3 px-3 text-slate-300 font-sans">{log.reason}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
