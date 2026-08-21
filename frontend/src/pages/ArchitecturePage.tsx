import React from 'react';
import {
  Database, Cpu, Bot, ArrowRight, BarChart3, Globe, ShieldCheck,
  Zap, Package, TrendingUp, Server, Cloud, Layers, CheckCircle2,
  FileText, MapPin, DollarSign, AlertTriangle, Network
} from 'lucide-react';

const Card: React.FC<{ className?: string; children: React.ReactNode }> = ({ className = '', children }) => (
  <div className={`bg-slate-900/70 border border-slate-700/50 rounded-2xl p-5 ${className}`}>
    {children}
  </div>
);

const Badge: React.FC<{ color: string; children: React.ReactNode }> = ({ color, children }) => {
  const colors: Record<string, string> = {
    cyan:    'bg-cyan-500/15 border-cyan-500/30 text-cyan-400',
    emerald: 'bg-emerald-500/15 border-emerald-500/30 text-emerald-400',
    violet:  'bg-violet-500/15 border-violet-500/30 text-violet-400',
    amber:   'bg-amber-500/15 border-amber-500/30 text-amber-400',
    rose:    'bg-rose-500/15 border-rose-500/30 text-rose-400',
    sky:     'bg-sky-500/15 border-sky-500/30 text-sky-400',
  };
  return (
    <span className={`inline-block px-2.5 py-0.5 rounded-full border text-[10px] font-bold uppercase tracking-wide ${colors[color] ?? colors.cyan}`}>
      {children}
    </span>
  );
};

const AGENTS = [
  { name: 'Demand Agent',        color: 'cyan',   icon: TrendingUp,  role: 'Velocity & Risk Forecasting',       desc: 'Reads 100K Indian Store Data orders. Computes daily demand mean ± std, ABC velocity class, and stockout risk score per hub-SKU pair.' },
  { name: 'Inventory Agent',     color: 'sky',    icon: Package,     role: 'Imbalance Detection',                desc: 'Compares available_stock vs safety_stock_target + lead-time buffer. Flags DEFICIT (needs restock) or SURPLUS (transfer candidate) nodes.' },
  { name: 'Capacity Agent',      color: 'violet', icon: Server,      role: 'Physical Storage Feasibility',       desc: 'Validates incoming transfer quantity against destination hub capacity_units. Blocks any transfer that would exceed the hub ceiling.' },
  { name: 'Service Level Agent', color: 'emerald',icon: ShieldCheck, role: 'SLA Protection',                    desc: 'Applies stricter guardrails to ABC Class-A SKUs. Ensures Class-A stockout hubs are prioritised in transfer queue above Class-B/C.' },
  { name: 'Transfer Agent',      color: 'amber',  icon: Globe,       role: 'Route Optimisation',                 desc: 'Matches every DEFICIT hub to available SURPLUS hubs for the same SKU. Pulls realistic transport costs from the transfer matrix (₹60–400/unit by distance).' },
  { name: 'Cost & Margin Agent', color: 'rose',   icon: DollarSign,  role: 'Economic Guardrail',                 desc: 'Hard rule: transfer_cost_inr < margin_unlocked_inr. Rejects any transfer where net_benefit ≤ 0. The only agent with veto power.' },
  { name: 'Network Negotiator',  color: 'cyan',   icon: Network,     role: 'Multi-Agent Consensus',              desc: 'Reconciles conflicts between agent outputs (e.g. Capacity says "no" but Demand says "critical"). Applies weighted consensus and outputs final ranked recommendations.' },
  { name: 'Self-Check Auditor',  color: 'emerald',icon: CheckCircle2, role: 'Deterministic Validation',          desc: 'Final deterministic pass. Re-validates every recommendation: net_benefit > 0, transfer qty ≥ min_batch, source SLA not compromised. Rejects failures.' },
];

const STACK = [
  { layer: 'Data Layer',       items: ['Indian Store Data (Kaggle · 100K rows)', 'Supply Chain Inventory (Kaggle · SKU-level)', '88 Real SKUs · 12 Indian Hubs · 132 Routes'], icon: Database, color: 'violet' },
  { layer: 'Backend',          items: ['FastAPI + Uvicorn (Python)', 'SQLite + SQLAlchemy 2.0 ORM', 'MongoDB Atlas (optional cloud sync)', 'pandas · numpy for pipeline'], icon: Server, color: 'sky' },
  { layer: 'AI Engine',        items: ['8 Cooperating Agents (Rule-Based)', 'Classical Solver (SciPy/OR-Tools)', 'No LLM API calls — deterministic', '~12ms pipeline end-to-end'], icon: Cpu, color: 'cyan' },
  { layer: 'Frontend',         items: ['React 18 + TypeScript + Vite', 'TailwindCSS dark theme', 'Lucide React icons', 'Axios for REST API'], icon: Layers, color: 'emerald' },
];

const FLOW = [
  { step: '01', label: 'Ingest', detail: 'Kaggle CSVs parsed by DataPreprocessor → ABC class, risk scores, demand velocity calculated', color: 'violet' },
  { step: '02', label: 'Seed DB', detail: 'SQLite populated: skus, locations, inventory (1,056 records), transfer_matrix (132 routes)', color: 'sky' },
  { step: '03', label: 'Run Agents', detail: 'All 8 agents execute sequentially: Demand → Inventory → Capacity → Service → Transfer → Cost → Negotiator → Auditor', color: 'cyan' },
  { step: '04', label: 'Recommendations', detail: 'Net-positive transfers stored in DB with confidence scores, ROI %, and full reasoning from each agent', color: 'amber' },
  { step: '05', label: 'Planner Review', detail: 'Human planner approves / modifies / rejects. All actions written to audit log with financial impact', color: 'emerald' },
  { step: '06', label: 'Cloud Sync', detail: 'Approved actions synced to MongoDB Atlas for multi-region reporting and analytics', color: 'rose' },
];

export const ArchitecturePage: React.FC = () => {
  return (
    <div className="p-6 space-y-6">

      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-100 flex items-center gap-3">
          <Layers className="w-7 h-7 text-cyan-400" />
          System Architecture
        </h1>
        <p className="text-slate-400 text-sm mt-1">
          NetworkIQ — AI-powered multi-agent inventory optimisation platform for Indian retail networks
        </p>
      </div>

      {/* Top KPI strip */}
      <div className="grid grid-cols-6 gap-3">
        {[
          { label: 'Real Data Rows', value: '100K', color: 'text-cyan-400' },
          { label: 'AI Agents',      value: '8',    color: 'text-violet-400' },
          { label: 'Real SKUs',      value: '88',   color: 'text-emerald-400' },
          { label: 'Indian Hubs',    value: '12',   color: 'text-amber-400' },
          { label: 'Transfer Routes',value: '132',  color: 'text-sky-400' },
          { label: 'Currency',       value: '₹ INR',color: 'text-rose-400' },
        ].map(({ label, value, color }) => (
          <Card key={label} className="text-center">
            <div className={`text-2xl font-black ${color}`}>{value}</div>
            <div className="text-slate-400 text-xs mt-1">{label}</div>
          </Card>
        ))}
      </div>

      {/* Pipeline Flow */}
      <Card>
        <h2 className="text-sm font-bold text-slate-200 mb-4 flex items-center gap-2">
          <Zap className="w-4 h-4 text-cyan-400" /> Optimization Pipeline — End-to-End Flow
        </h2>
        <div className="flex items-start gap-0 overflow-x-auto pb-2">
          {FLOW.map((f, i) => {
            const borderColors: Record<string, string> = {
              violet: 'border-violet-500/40 bg-violet-500/5',
              sky:    'border-sky-500/40 bg-sky-500/5',
              cyan:   'border-cyan-500/40 bg-cyan-500/5',
              amber:  'border-amber-500/40 bg-amber-500/5',
              emerald:'border-emerald-500/40 bg-emerald-500/5',
              rose:   'border-rose-500/40 bg-rose-500/5',
            };
            const textColors: Record<string, string> = {
              violet: 'text-violet-400', sky: 'text-sky-400', cyan: 'text-cyan-400',
              amber: 'text-amber-400', emerald: 'text-emerald-400', rose: 'text-rose-400',
            };
            return (
              <React.Fragment key={f.step}>
                <div className={`flex-1 min-w-[140px] border rounded-xl p-3 ${borderColors[f.color]}`}>
                  <div className={`text-xs font-black font-mono ${textColors[f.color]} mb-1`}>STEP {f.step}</div>
                  <div className="text-sm font-bold text-slate-200 mb-2">{f.label}</div>
                  <p className="text-slate-400 text-[11px] leading-relaxed">{f.detail}</p>
                </div>
                {i < FLOW.length - 1 && (
                  <div className="flex items-center px-1 shrink-0 mt-6">
                    <ArrowRight className="w-4 h-4 text-slate-600" />
                  </div>
                )}
              </React.Fragment>
            );
          })}
        </div>
      </Card>

      {/* Data Sources */}
      <div className="grid grid-cols-2 gap-4">
        <Card>
          <h2 className="text-sm font-bold text-slate-200 mb-3 flex items-center gap-2">
            <Database className="w-4 h-4 text-violet-400" /> Dataset 1 — Indian Store Data
          </h2>
          <div className="space-y-2 text-xs">
            <div className="flex justify-between py-1.5 border-b border-slate-700/40">
              <span className="text-slate-400">Source</span>
              <span className="text-slate-200 font-mono">Kaggle · abuhumzakhan/indian-store-data</span>
            </div>
            <div className="flex justify-between py-1.5 border-b border-slate-700/40">
              <span className="text-slate-400">Rows</span>
              <span className="text-violet-300 font-bold">100,000</span>
            </div>
            <div className="flex justify-between py-1.5 border-b border-slate-700/40">
              <span className="text-slate-400">Period</span>
              <span className="text-slate-200">2019 – 2023</span>
            </div>
            <div className="flex justify-between py-1.5 border-b border-slate-700/40">
              <span className="text-slate-400">Regions</span>
              <span className="text-slate-200">North / South / East / West</span>
            </div>
            <div className="flex justify-between py-1.5 border-b border-slate-700/40">
              <span className="text-slate-400">Currency</span>
              <span className="text-emerald-400 font-bold">₹ INR (Sales & Profit)</span>
            </div>
            <div className="py-1.5">
              <span className="text-slate-400">Used for</span>
              <p className="text-slate-300 mt-1">SKU product names, categories, regional demand signals, realistic Indian pricing, discount rates, margin computation</p>
            </div>
          </div>
        </Card>

        <Card>
          <h2 className="text-sm font-bold text-slate-200 mb-3 flex items-center gap-2">
            <Database className="w-4 h-4 text-sky-400" /> Dataset 2 — Supply Chain Inventory
          </h2>
          <div className="space-y-2 text-xs">
            <div className="flex justify-between py-1.5 border-b border-slate-700/40">
              <span className="text-slate-400">Source</span>
              <span className="text-slate-200 font-mono">Kaggle · supply-chain-inventory-dataset</span>
            </div>
            <div className="flex justify-between py-1.5 border-b border-slate-700/40">
              <span className="text-slate-400">Granularity</span>
              <span className="text-sky-300 font-bold">SKU × Warehouse (daily)</span>
            </div>
            <div className="flex justify-between py-1.5 border-b border-slate-700/40">
              <span className="text-slate-400">Key Columns</span>
              <span className="text-slate-200">On_Hand_Inventory, Lead_Time_Days</span>
            </div>
            <div className="flex justify-between py-1.5 border-b border-slate-700/40">
              <span className="text-slate-400">Stockout Flag</span>
              <span className="text-slate-200">Binary 0/1 per record</span>
            </div>
            <div className="flex justify-between py-1.5 border-b border-slate-700/40">
              <span className="text-slate-400">Demand Stats</span>
              <span className="text-slate-200">Daily mean ± std deviation</span>
            </div>
            <div className="py-1.5">
              <span className="text-slate-400">Used for</span>
              <p className="text-slate-300 mt-1">Per-hub inventory levels, reorder points, safety stock targets, lead times, seasonal indicators</p>
            </div>
          </div>
        </Card>
      </div>

      {/* 8 Agents Grid */}
      <div>
        <h2 className="text-sm font-bold text-slate-200 mb-3 flex items-center gap-2">
          <Bot className="w-4 h-4 text-cyan-400" /> The 8 Cooperating AI Agents
        </h2>
        <div className="grid grid-cols-2 gap-3">
          {AGENTS.map((a, i) => {
            const Icon = a.icon;
            const iconColors: Record<string, string> = {
              cyan: 'text-cyan-400 bg-cyan-500/10', sky: 'text-sky-400 bg-sky-500/10',
              violet: 'text-violet-400 bg-violet-500/10', emerald: 'text-emerald-400 bg-emerald-500/10',
              amber: 'text-amber-400 bg-amber-500/10', rose: 'text-rose-400 bg-rose-500/10',
            };
            return (
              <Card key={a.name} className="flex gap-4">
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${iconColors[a.color]}`}>
                  <Icon className={`w-4.5 h-4.5 ${iconColors[a.color].split(' ')[0]}`} />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2 mb-1 flex-wrap">
                    <span className="text-slate-100 font-semibold text-sm">Agent {i + 1} — {a.name}</span>
                    <Badge color={a.color}>{a.role}</Badge>
                  </div>
                  <p className="text-slate-400 text-xs leading-relaxed">{a.desc}</p>
                </div>
              </Card>
            );
          })}
        </div>
      </div>

      {/* Tech Stack */}
      <div>
        <h2 className="text-sm font-bold text-slate-200 mb-3 flex items-center gap-2">
          <Server className="w-4 h-4 text-emerald-400" /> Technology Stack
        </h2>
        <div className="grid grid-cols-4 gap-3">
          {STACK.map(({ layer, items, icon: Icon, color }) => {
            const iconColors: Record<string, string> = {
              violet: 'text-violet-400 bg-violet-500/10 border-violet-500/20',
              sky:    'text-sky-400 bg-sky-500/10 border-sky-500/20',
              cyan:   'text-cyan-400 bg-cyan-500/10 border-cyan-500/20',
              emerald:'text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
            };
            const textColor = iconColors[color].split(' ')[0];
            return (
              <Card key={layer}>
                <div className={`w-8 h-8 rounded-xl border flex items-center justify-center mb-3 ${iconColors[color].split(' ').slice(1).join(' ')}`}>
                  <Icon className={`w-4 h-4 ${textColor}`} />
                </div>
                <div className={`text-xs font-bold uppercase tracking-wider mb-2 ${textColor}`}>{layer}</div>
                <ul className="space-y-1.5">
                  {items.map(item => (
                    <li key={item} className="text-xs text-slate-400 flex items-start gap-1.5">
                      <span className={`w-1 h-1 rounded-full mt-1.5 shrink-0 ${textColor.replace('text', 'bg')}`} />
                      {item}
                    </li>
                  ))}
                </ul>
              </Card>
            );
          })}
        </div>
      </div>

      {/* Transfer Cost Model */}
      <Card>
        <h2 className="text-sm font-bold text-slate-200 mb-4 flex items-center gap-2">
          <MapPin className="w-4 h-4 text-amber-400" /> Realistic Transfer Cost Model (Indian B2B Logistics)
        </h2>
        <div className="grid grid-cols-4 gap-3 mb-4">
          {[
            { range: '< 300 km', cost: '₹60 – ₹80 / unit',  example: 'Mumbai ↔ Pune (150 km)', color: 'emerald' },
            { range: '300–600 km', cost: '₹80 – ₹130 / unit', example: 'Mumbai ↔ Ahmedabad (524 km)', color: 'amber' },
            { range: '600–1200 km', cost: '₹130 – ₹220 / unit', example: 'Mumbai ↔ Bengaluru (984 km)', color: 'rose' },
            { range: '> 1200 km',  cost: '₹220 – ₹400 / unit', example: 'Mumbai ↔ Delhi (1415 km)', color: 'violet' },
          ].map(({ range, cost, example, color }) => {
            const styles: Record<string, string> = {
              emerald: 'border-emerald-500/30 bg-emerald-500/5 text-emerald-400',
              amber:   'border-amber-500/30 bg-amber-500/5 text-amber-400',
              rose:    'border-rose-500/30 bg-rose-500/5 text-rose-400',
              violet:  'border-violet-500/30 bg-violet-500/5 text-violet-400',
            };
            return (
              <div key={range} className={`rounded-xl border p-3 ${styles[color]}`}>
                <div className="text-xs font-bold mb-1">{range}</div>
                <div className="text-base font-black text-slate-100 mb-1">{cost}</div>
                <div className="text-[10px] text-slate-400">{example}</div>
              </div>
            );
          })}
        </div>
        <div className="bg-slate-800/60 rounded-xl p-3 text-xs text-slate-400 leading-relaxed">
          <span className="text-slate-200 font-semibold">Basis:</span> Indian B2B LTL (Less-than-Truckload) rates. Formula:{' '}
          <code className="bg-slate-700 px-1.5 py-0.5 rounded font-mono text-amber-300">
            cost = max(min_vehicle_floor, distance_km × 0.18) × weight_factor
          </code>
          {' '}where min vehicle floor = ₹60/unit for same-region, ₹100 for cross-region.
          Minimum shipment ₹3,000 (same region) → ₹12,000 (cross-region). ROI guardrail: transfer only when{' '}
          <code className="bg-slate-700 px-1.5 py-0.5 rounded font-mono text-emerald-300">margin_unlocked &gt; transfer_cost</code>.
        </div>
      </Card>

      {/* Guardrails */}
      <Card>
        <h2 className="text-sm font-bold text-slate-200 mb-3 flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-rose-400" /> Economic Guardrails & Business Rules
        </h2>
        <div className="grid grid-cols-3 gap-3">
          {[
            { rule: 'Net Positive Only', detail: 'margin_unlocked > transfer_cost. No transfer ever generates a loss.', icon: DollarSign, color: 'emerald' },
            { rule: 'SLA Protection',    detail: 'Source hub must retain ≥ 1.2× safety stock after transfer. Destination SLA not harmed.', icon: ShieldCheck, color: 'amber' },
            { rule: 'Capacity Check',    detail: 'Transfer quantity + destination stock ≤ destination capacity_units.', icon: Server, color: 'sky' },
            { rule: 'Min Batch Size',    detail: 'No transfer < 10 units (min_transfer_qty from matrix). Avoids uneconomical micro-shipments.', icon: Package, color: 'violet' },
            { rule: 'ABC Priority',      detail: 'Class-A deficit hubs queued before Class-B/C in transfer matching.', icon: BarChart3, color: 'cyan' },
            { rule: 'Self-Check Audit',  detail: 'Final deterministic validator re-checks all 5 rules before persisting to DB.', icon: CheckCircle2, color: 'rose' },
          ].map(({ rule, detail, icon: Icon, color }) => {
            const iconColors: Record<string, string> = {
              emerald: 'text-emerald-400 bg-emerald-500/10',
              amber:   'text-amber-400 bg-amber-500/10',
              sky:     'text-sky-400 bg-sky-500/10',
              violet:  'text-violet-400 bg-violet-500/10',
              cyan:    'text-cyan-400 bg-cyan-500/10',
              rose:    'text-rose-400 bg-rose-500/10',
            };
            return (
              <div key={rule} className="bg-slate-800/50 rounded-xl p-3 flex gap-3">
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${iconColors[color]}`}>
                  <Icon className={`w-4 h-4 ${iconColors[color].split(' ')[0]}`} />
                </div>
                <div>
                  <div className="text-sm font-semibold text-slate-200 mb-0.5">{rule}</div>
                  <p className="text-xs text-slate-400 leading-relaxed">{detail}</p>
                </div>
              </div>
            );
          })}
        </div>
      </Card>

    </div>
  );
};
