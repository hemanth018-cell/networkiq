import React, { useEffect, useState } from 'react';
import { Navbar } from './components/Navbar';
import { Sidebar } from './components/Sidebar';
import { WhyModal } from './components/WhyModal';
import { ExecutiveDashboard } from './pages/ExecutiveDashboard';
import { InventoryNetwork } from './pages/InventoryNetwork';
import { SKUExplorer } from './pages/SKUExplorer';
import { OptimizationCenter } from './pages/OptimizationCenter';
import { TransferRecommendations } from './pages/TransferRecommendations';
import { AgentControlCenter } from './pages/AgentControlCenter';
import { PlannerApproval } from './pages/PlannerApproval';
import { ScenarioSimulator } from './pages/ScenarioSimulator';
import { BenchmarkPage } from './pages/BenchmarkPage';
import { ArchitecturePage } from './pages/ArchitecturePage';
import { AuditLogPage } from './pages/AuditLogPage';
import { SettingsPage } from './pages/SettingsPage';
import { DemandAnalysisPage } from './pages/DemandAnalysisPage';
import { api } from './services/api';
import { DashboardSummary, SKU, Location, InventoryItem, Recommendation, AgentStatusInfo, ScenarioParams } from './types';

export const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<string>('dashboard');
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [skus, setSkus] = useState<SKU[]>([]);
  const [locations, setLocations] = useState<Location[]>([]);
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [recommendations, setRecommendations] = useState<Recommendation[]>([]);
  const [agentsStatus, setAgentsStatus] = useState<AgentStatusInfo[]>([]);
  const [selectedRec, setSelectedRec] = useState<Recommendation | null>(null);
  const [isOptimizing, setIsOptimizing] = useState<boolean>(false);

  const loadData = async () => {
    try {
      const [sumData, skuData, locData, invData, recData, agentData] = await Promise.all([
        api.getDashboard(),
        api.getSKUs(),
        api.getLocations(),
        api.getInventory(),
        api.getRecommendations(),
        api.getAgentsStatus()
      ]);
      setSummary(sumData);
      setSkus(skuData);
      setLocations(locData);
      setInventory(invData);
      setRecommendations(recData);
      setAgentsStatus(agentData);
      // Auto-run optimization if no recommendations (fresh DB)
      if (recData.length === 0) {
        setIsOptimizing(true);
        try {
          await api.postOptimize();
          const [freshRecs, freshSum] = await Promise.all([api.getRecommendations(), api.getDashboard()]);
          setRecommendations(freshRecs);
          setSummary(freshSum);
        } catch (e) {
          console.error("Auto-optimize error:", e);
        } finally {
          setIsOptimizing(false);
        }
      }
    } catch (e) {
      console.error("Data loading error:", e);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleRunOptimization = async () => {
    setIsOptimizing(true);
    try {
      await api.postOptimize();
      await loadData();
    } catch (e) {
      console.error("Optimization execution error:", e);
    } finally {
      setIsOptimizing(false);
    }
  };

  const handleRunScenario = async (params: ScenarioParams) => {
    setIsOptimizing(true);
    try {
      await api.postScenario(params);
      await loadData();
    } catch (e) {
      console.error("Scenario execution error:", e);
    } finally {
      setIsOptimizing(false);
    }
  };

  const handleResetDemo = async () => {
    try {
      await api.resetDemoData();
      await loadData();
    } catch (e) {
      console.error("Reset demo error:", e);
    }
  };

  const handleRecAction = async (id: string, action: string, qty?: number, note?: string) => {
    try {
      await api.updateRecommendationAction(id, action, qty, note);
      await loadData();
    } catch (e) {
      console.error("Action error:", e);
    }
  };

  const pendingCount = recommendations.filter(r => r.status === 'PENDING').length;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans">
      <Navbar
        onRunOptimization={handleRunOptimization}
        onResetDemo={handleResetDemo}
        isOptimizing={isOptimizing}
      />

      <div className="flex flex-1 overflow-hidden">
        <Sidebar
          currentView={currentView}
          onSelectView={setCurrentView}
          pendingCount={pendingCount}
        />

        <main className="flex-1 overflow-y-auto custom-scrollbar bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950">
          {currentView === 'dashboard' && (
            <ExecutiveDashboard
              summary={summary}
              recommendations={recommendations}
              inventory={inventory}
              onSelectView={setCurrentView}
              onSelectRec={setSelectedRec}
            />
          )}

          {currentView === 'network' && (
            <InventoryNetwork
              locations={locations}
              recommendations={recommendations}
              inventory={inventory}
              onSelectRec={setSelectedRec}
            />
          )}

          {currentView === 'skus' && (
            <SKUExplorer inventory={inventory} />
          )}

          {currentView === 'demand' && (
            <DemandAnalysisPage inventory={inventory} locations={locations} skus={skus} />
          )}

          {currentView === 'optimize' && (
            <OptimizationCenter
              onRunOptimization={handleRunOptimization}
              isOptimizing={isOptimizing}
              agentsStatus={agentsStatus}
            />
          )}

          {currentView === 'recommendations' && (
            <TransferRecommendations
              recommendations={recommendations}
              onSelectRec={setSelectedRec}
              onAction={handleRecAction}
            />
          )}

          {currentView === 'agents' && (
            <AgentControlCenter agentsStatus={agentsStatus} />
          )}

          {currentView === 'approval' && (
            <PlannerApproval
              recommendations={recommendations}
              onAction={handleRecAction}
              onSelectRec={setSelectedRec}
            />
          )}

          {currentView === 'simulator' && (
            <ScenarioSimulator
              onRunScenario={handleRunScenario}
              isOptimizing={isOptimizing}
            />
          )}

          {currentView === 'benchmark' && (
            <BenchmarkPage />
          )}

          {currentView === 'architecture' && (
            <ArchitecturePage />
          )}

          {currentView === 'audit' && (
            <AuditLogPage />
          )}

          {currentView === 'settings' && (
            <SettingsPage />
          )}
        </main>
      </div>

      <WhyModal
        recommendation={selectedRec}
        onClose={() => setSelectedRec(null)}
      />
    </div>
  );
};
