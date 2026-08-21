import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { Database, RefreshCw, Cloud, CheckCircle, XCircle, Server, FileText, BarChart2, Layers } from 'lucide-react';

export const SettingsPage: React.FC = () => {
  const [dbStatus, setDbStatus] = useState<any>(null);
  const [datasetInfo, setDatasetInfo] = useState<any>(null);
  const [mongoUri, setMongoUri] = useState('');
  const [mongoTestResult, setMongoTestResult] = useState<any>(null);
  const [testing, setTesting] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [syncMsg, setSyncMsg] = useState('');

  useEffect(() => {
    api.getDatabaseStatus().then(setDbStatus);
    fetch('/api/dataset/info').then(r => r.json()).then(setDatasetInfo).catch(() => setDatasetInfo(null));
  }, []);

  const handleTestMongo = async () => {
    setTesting(true);
    setMongoTestResult(null);
    const res = await api.testMongoDB(mongoUri);
    setMongoTestResult(res);
    setTesting(false);
  };

  const handleSync = async () => {
    setSyncing(true);
    setSyncMsg('');
    const res = await api.syncToMongoDB();
    setSyncMsg(res.message || (res.success ? 'Sync complete.' : 'Sync failed.'));
    setSyncing(false);
    api.getDatabaseStatus().then(setDbStatus);
  };

  const handleReset = async () => {
    setResetting(true);
    await api.resetDemoData();
    setResetting(false);
    api.getDatabaseStatus().then(setDbStatus);
  };

  const sqlite = dbStatus?.sqlite;
  const mongo = dbStatus?.mongodb;

  const FILE_DESCRIPTIONS: Record<string, string> = {
    'skus.csv': 'SKU master — product names, categories, pricing (₹), margin rates. Derived from Indian Store Data product catalog.',
    'inventory.csv': 'Per-hub per-SKU inventory levels, daily demand mean/std, stockout & overstock risk scores, safety stock targets.',
    'locations.csv': '12 Indian fulfillment hubs — Mumbai, Delhi, Bengaluru, Chennai, Hyderabad, Kolkata, Pune, Ahmedabad, Jaipur, Lucknow, Chandigarh, Kochi.',
    'transfer_matrix.csv': 'Inter-hub transfer routes: distance (km), transit hours, cost per unit (₹), min transfer qty.',
  };

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-100 flex items-center gap-3">
          <Server className="w-7 h-7 text-cyan-400" /> Settings & Data Management
        </h1>
        <p className="text-slate-400 text-sm mt-1">
          System configuration, database status, and Kaggle dataset details
        </p>
      </div>

      {/* ── Active Dataset Section ─────────────────────────────────── */}
      <div className="bg-slate-900/60 border border-slate-700/50 rounded-2xl p-5 space-y-4">
        <div className="flex items-center gap-2 mb-2">
          <Layers className="w-5 h-5 text-cyan-400" />
          <h2 className="text-base font-bold text-slate-200">Active Dataset — Kaggle Sources</h2>
          <span className="ml-auto px-3 py-1 bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-xs font-bold rounded-full">
            LIVE
          </span>
        </div>

        <div className="grid grid-cols-2 gap-4 text-sm">
          <div className="bg-slate-800/60 rounded-xl p-4 border border-slate-700/40 space-y-1">
            <div className="text-xs font-bold text-cyan-400 uppercase tracking-wider mb-2">Dataset 1</div>
            <div className="text-slate-200 font-semibold">Indian Store Data</div>
            <div className="text-slate-400 text-xs">100,000 rows · 2019–2023 · ₹ Sales & Profit</div>
            <div className="text-slate-500 text-xs">By Abu Humza Khan · kaggle.com/datasets/abuhumzakhan/indian-store-data</div>
            <div className="text-slate-400 text-xs mt-2">
              <span className="font-medium text-slate-300">Provides:</span> Real Indian categories, regional order volumes, SKU-level sales, discount rates, profit margins, Tier 1/2/village demand mix
            </div>
          </div>
          <div className="bg-slate-800/60 rounded-xl p-4 border border-slate-700/40 space-y-1">
            <div className="text-xs font-bold text-cyan-400 uppercase tracking-wider mb-2">Dataset 2</div>
            <div className="text-slate-200 font-semibold">High-Dimensional Supply Chain Inventory</div>
            <div className="text-slate-400 text-xs">SKU-level daily inventory · Warehouse-resolved</div>
            <div className="text-slate-500 text-xs">kaggle.com/datasets — supply chain inventory dataset</div>
            <div className="text-slate-400 text-xs mt-2">
              <span className="font-medium text-slate-300">Provides:</span> SKU inventory levels, supplier lead times, reorder points, stockout flags, daily demand mean/std, seasonal indicators
            </div>
          </div>
        </div>
      </div>

      {/* ── Input Data Files ───────────────────────────────────────── */}
      <div className="bg-slate-900/60 border border-slate-700/50 rounded-2xl p-5 space-y-4">
        <div className="flex items-center gap-2 mb-2">
          <FileText className="w-5 h-5 text-violet-400" />
          <h2 className="text-base font-bold text-slate-200">Input Data Files</h2>
          <span className="text-slate-500 text-xs ml-auto">Generated from Kaggle datasets · data/sample/</span>
        </div>

        <div className="space-y-2">
          {datasetInfo?.files ? (
            datasetInfo.files.map((f: any) => (
              <div key={f.file} className="bg-slate-800/60 rounded-xl p-4 border border-slate-700/40 flex items-start gap-4">
                <div className="mt-0.5 w-8 h-8 bg-violet-500/15 border border-violet-500/30 rounded-lg flex items-center justify-center shrink-0">
                  <FileText className="w-4 h-4 text-violet-400" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-3 mb-1">
                    <span className="text-slate-100 font-semibold text-sm font-mono">{f.file}</span>
                    <span className="text-xs bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 px-2 py-0.5 rounded font-bold">
                      {f.rows.toLocaleString('en-IN')} rows
                    </span>
                  </div>
                  <p className="text-slate-400 text-xs leading-relaxed">
                    {FILE_DESCRIPTIONS[f.file] || `Columns: ${f.columns?.join(', ')}`}
                  </p>
                  {f.columns && (
                    <div className="flex flex-wrap gap-1 mt-2">
                      {f.columns.slice(0, 6).map((c: string) => (
                        <span key={c} className="text-[10px] bg-slate-700/60 text-slate-400 px-1.5 py-0.5 rounded font-mono">{c}</span>
                      ))}
                      {f.columns.length > 6 && <span className="text-[10px] text-slate-500">+{f.columns.length - 6} more</span>}
                    </div>
                  )}
                </div>
              </div>
            ))
          ) : (
            // Static fallback when backend not available
            ['skus.csv', 'locations.csv', 'inventory.csv', 'transfer_matrix.csv'].map(f => (
              <div key={f} className="bg-slate-800/60 rounded-xl p-4 border border-slate-700/40 flex items-start gap-4">
                <div className="w-8 h-8 bg-violet-500/15 border border-violet-500/30 rounded-lg flex items-center justify-center shrink-0">
                  <FileText className="w-4 h-4 text-violet-400" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-1">
                    <span className="text-slate-100 font-semibold text-sm font-mono">{f}</span>
                    <span className="text-xs text-slate-500">Kaggle-generated</span>
                  </div>
                  <p className="text-slate-400 text-xs">{FILE_DESCRIPTIONS[f]}</p>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="pt-2">
          <button
            onClick={handleReset}
            disabled={resetting}
            className="flex items-center gap-2 px-4 py-2.5 bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 rounded-xl text-sm font-semibold hover:bg-cyan-500/20 transition disabled:opacity-40"
          >
            <RefreshCw className={`w-4 h-4 ${resetting ? 'animate-spin' : ''}`} />
            {resetting ? 'Reloading Kaggle Data…' : 'Reload & Re-Optimize from Kaggle CSVs'}
          </button>
        </div>
      </div>

      {/* ── Network Stats ─────────────────────────────────────────── */}
      <div className="bg-slate-900/60 border border-slate-700/50 rounded-2xl p-5">
        <div className="flex items-center gap-2 mb-4">
          <BarChart2 className="w-5 h-5 text-emerald-400" />
          <h2 className="text-base font-bold text-slate-200">Network Statistics</h2>
        </div>
        <div className="grid grid-cols-3 gap-3">
          {[
            { label: 'Real SKUs', value: sqlite?.tables?.skus ?? 88, color: 'text-cyan-400' },
            { label: 'Hub Locations', value: sqlite?.tables?.locations ?? 12, color: 'text-violet-400' },
            { label: 'Inventory Records', value: (sqlite?.tables?.inventory ?? 1056).toLocaleString(), color: 'text-emerald-400' },
            { label: 'Transfer Routes', value: sqlite?.tables?.transfer_matrix ?? 132, color: 'text-amber-400' },
            { label: 'Recommendations', value: sqlite?.tables?.recommendations ?? 0, color: 'text-rose-400' },
            { label: 'Audit Events', value: sqlite?.tables?.audit_logs ?? 0, color: 'text-slate-300' },
          ].map(({ label, value, color }) => (
            <div key={label} className="bg-slate-800/50 rounded-xl p-3 text-center">
              <div className={`text-2xl font-black ${color}`}>{value}</div>
              <div className="text-slate-400 text-xs mt-1">{label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* ── SQLite DB ─────────────────────────────────────────────── */}
      <div className="bg-slate-900/60 border border-slate-700/50 rounded-2xl p-5 space-y-3">
        <div className="flex items-center gap-2 mb-2">
          <Database className="w-5 h-5 text-cyan-400" />
          <h2 className="text-base font-bold text-slate-200">SQLite Database (Primary)</h2>
          <CheckCircle className="w-4 h-4 text-emerald-400 ml-auto" />
          <span className="text-emerald-400 text-xs font-bold">CONNECTED</span>
        </div>
        <div className="space-y-1 text-sm">
          <div className="flex items-center justify-between py-2 border-b border-slate-700/40">
            <span className="text-slate-400">Engine</span>
            <span className="text-slate-200 font-mono text-xs">{sqlite?.engine ?? 'SQLite + SQLAlchemy 2.0 ORM'}</span>
          </div>
          <div className="flex items-center justify-between py-2 border-b border-slate-700/40">
            <span className="text-slate-400">File Location</span>
            <span className="text-slate-200 font-mono text-xs">{sqlite?.file_location ?? 'data/networkiq.db'}</span>
          </div>
          <div className="flex items-center justify-between py-2">
            <span className="text-slate-400">Connection Module</span>
            <span className="text-slate-200 font-mono text-xs">{sqlite?.connection_module ?? 'backend/app/database/database.py'}</span>
          </div>
        </div>
      </div>

      {/* ── MongoDB Atlas ─────────────────────────────────────────── */}
      <div className="bg-slate-900/60 border border-slate-700/50 rounded-2xl p-5 space-y-4">
        <div className="flex items-center gap-2 mb-2">
          <Cloud className="w-5 h-5 text-violet-400" />
          <h2 className="text-base font-bold text-slate-200">MongoDB Atlas (Cloud Sync)</h2>
          <span className={`ml-auto flex items-center gap-1.5 text-xs font-bold ${mongo?.connected ? 'text-emerald-400' : 'text-amber-400'}`}>
            {mongo?.connected ? <CheckCircle className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
            {mongo?.connected ? 'CONNECTED' : 'DISCONNECTED'}
          </span>
        </div>
        <div className="text-xs text-slate-400 pb-1">
          {mongo?.status ?? 'MongoDB is an optional cloud sync layer. SQLite remains the primary store.'}
        </div>
        <div className="flex gap-2">
          <input
            type="text"
            placeholder="mongodb+srv://user:pass@cluster.mongodb.net"
            value={mongoUri}
            onChange={e => setMongoUri(e.target.value)}
            className="flex-1 bg-slate-800 text-slate-100 border border-slate-600 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-violet-500 font-mono"
          />
          <button
            onClick={handleTestMongo}
            disabled={testing || !mongoUri}
            className="px-4 py-2 bg-violet-500/10 border border-violet-500/30 text-violet-400 rounded-xl text-xs font-bold hover:bg-violet-500/20 transition disabled:opacity-40"
          >
            {testing ? 'Testing…' : 'Test Connection'}
          </button>
        </div>
        {mongoTestResult && (
          <div className={`text-xs p-2 rounded-lg ${mongoTestResult.connected ? 'bg-emerald-500/10 text-emerald-400' : 'bg-rose-500/10 text-rose-400'}`}>
            {mongoTestResult.message}
          </div>
        )}
        <button
          onClick={handleSync}
          disabled={syncing || !mongo?.connected}
          className="flex items-center gap-2 px-4 py-2.5 bg-violet-500/10 border border-violet-500/30 text-violet-400 rounded-xl text-sm font-semibold hover:bg-violet-500/20 transition disabled:opacity-40"
        >
          <Cloud className={`w-4 h-4 ${syncing ? 'animate-pulse' : ''}`} />
          {syncing ? 'Syncing…' : 'Sync SQLite → MongoDB Atlas'}
        </button>
        {syncMsg && <div className="text-xs text-slate-300 bg-slate-800/60 px-3 py-2 rounded-lg">{syncMsg}</div>}
      </div>
    </div>
  );
};
