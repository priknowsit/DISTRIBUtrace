import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Shield, Activity, Code, BookOpen, AlertTriangle, Play, Pause, Server, Database, RefreshCw, Layers } from 'lucide-react';
import { Worker, Metrics, LogEntry } from './types';
import { ArchitectureView } from './components/ArchitectureView';
import { SimulatorDashboard } from './components/SimulatorDashboard';
import { WorkspaceExplorer } from './components/WorkspaceExplorer';
import { InterviewPreparer } from './components/InterviewPreparer';

export default function App() {
  const [activeTab, setActiveTab] = useState<'interactive_simulator' | 'architecture' | 'workspace_explorer' | 'interview_prep'>('interactive_simulator');
  const [simulationRate, setSimulationRate] = useState<number>(4000); // events per minute
  const [isSimulating, setIsSimulating] = useState<boolean>(true);
  const [isRedisFailing, setIsRedisFailing] = useState<boolean>(false);

  // Initialize distributed nodes
  const [workers, setWorkers] = useState<Worker[]>([
    { id: 1, name: 'node-01', status: 'active', processedCount: 140020, failedCount: 2, cpu: 12, memory: 124, activeThreads: 4, lastHeartbeat: "11:09:12" },
    { id: 2, name: 'node-02', status: 'active', processedCount: 139110, failedCount: 3, cpu: 14, memory: 121, activeThreads: 4, lastHeartbeat: "11:09:14" },
    { id: 3, name: 'node-03', status: 'active', processedCount: 142104, failedCount: 1, cpu: 8, memory: 128, activeThreads: 3, lastHeartbeat: "11:09:10" },
    { id: 4, name: 'node-04', status: 'active', processedCount: 138120, failedCount: 0, cpu: 11, memory: 119, activeThreads: 4, lastHeartbeat: "11:09:15" }
  ]);

  // Initial stats indicators
  const [metrics, setMetrics] = useState<Metrics>({
    eventsProcessedTotal: 559354,
    eventsFailedTotal: 6,
    queueDepth: 0,
    dlqDepth: 0,
    p95LatencyMs: 14.8,
    totalAlerts: 144,
    totalIncidents: 12,
    ingestionRate: 66
  });

  // Initial logs to create contextual realism from loading
  const [logs, setLogs] = useState<LogEntry[]>([
    { id: '1', timestamp: '11:09:00', level: 'INFO', component: 'Ingestion', message: 'Edge API Ingestion router starting up successfully.' },
    { id: '2', timestamp: '11:09:01', level: 'INFO', component: 'PostgreSQL', message: 'Established resilient database migration schema version 2.4.1.' },
    { id: '3', timestamp: '11:09:02', level: 'INFO', component: 'RedisStream', message: 'Primary cluster connected to cache bus port 6379 under stream ID security_events.' },
    { id: '4', timestamp: '11:09:04', level: 'INFO', component: 'WorkerPool', message: 'Consumer group worker-group-1 verified. Discovered 4 active workers dynamically in pool registry.' }
  ]);

  // State tracker for generating simulated attack chains
  const [lastAttackStepIp, setLastAttackStepIp] = useState<string | null>(null);
  const [attackProgressState, setAttackProgressState] = useState<number>(0);

  // Toggle single worker node active/failed state
  const handleToggleWorker = (id: number) => {
    setWorkers((prevWorkers) =>
      prevWorkers.map((w) => {
        if (w.id === id) {
          const nextStatus = w.status === 'active' ? 'failed' : 'active';
          
          // Generate customized operational logs
          const component = 'WorkerPool';
          const level = nextStatus === 'active' ? 'INFO' : 'WARNING';
          const message = nextStatus === 'active' 
            ? `Worker node node-0${id} successfully redeployed. Executing XCLAIM sweeping on active group PEL offsets...`
            : `Worker node node-0${id} exited with kernel segregation trap fault (SIGSEGV). Dropping task processing bounds.`;
            
          logEvent(level, component, message);
          return { ...w, status: nextStatus };
        }
        return w;
      })
    );
  };

  // Toggle Redis Failure state
  const handleToggleRedisFailure = () => {
    setIsRedisFailing((prev) => {
      const nextFail = !prev;
      const severity = nextFail ? 'CRITICAL' : 'INFO';
      const message = nextFail 
        ? 'Redis Master Node suffered connection network partition timeout state. Disk writes blocked.'
        : 'Redis Streams recovery established. Master Node returned from isolation. Resuming consumer polling.';
      logEvent(severity, 'RedisStream', message);
      return nextFail;
    });
  };

  // Sub-routine to push logs dynamically
  const logEvent = (level: 'INFO' | 'WARNING' | 'ERROR' | 'CRITICAL', component: LogEntry['component'], message: string) => {
    const timeStr = new Date().toLocaleTimeString('en-US', { hour12: false });
    const newLog: LogEntry = {
      id: Math.random().toString(),
      timestamp: timeStr,
      level,
      component,
      message
    };
    setLogs((prev) => [...prev.slice(-90), newLog]); // Cap logs pool to 90 to protect system layout memory
  };

  const handleClearLogs = () => {
    setLogs([]);
  };

  // Main simulation process timer
  useEffect(() => {
    if (!isSimulating) return;

    const interval = setInterval(() => {
      const timeStr = new Date().toLocaleTimeString('en-US', { hour12: false });
      
      // If redis stream is failing
      if (isRedisFailing) {
        logEvent('CRITICAL', 'Ingestion', 'HTTP/503: Inability to write event queue: Redis IO disk partition block active.');
        logEvent('ERROR', 'RecoverySystem', 'Failed polling worker offsets: Stream connection timeout.');
        setMetrics((prev) => ({
          ...prev,
          eventsFailedTotal: prev.eventsFailedTotal + Math.floor(simulationRate / 1000) + 1,
          ingestionRate: 0
        }));
        return;
      }

      const activeWorkersCount = workers.filter(w => w.status === 'active').length;

      // Adjust queue backpressure depth
      if (activeWorkersCount === 0) {
        const backlogAdd = Math.floor(simulationRate / 2000) + 1;
        setMetrics((prev) => ({
          ...prev,
          queueDepth: prev.queueDepth + backlogAdd,
          ingestionRate: Math.floor(simulationRate / 60)
        }));
        logEvent('WARNING', 'RedisStream', `Backpressure alert: Queue buffer accumulating +${backlogAdd} tasks due to unavailable worker clusters.`);
        return;
      }

      // Generate simulated event logs
      const sources: ('Firewall' | 'IDS' | 'Authentication' | 'Endpoint')[] = ['Firewall', 'IDS', 'Authentication', 'Endpoint'];
      const currentSource = sources[Math.floor(Math.random() * sources.length)];
      const ips = ['198.51.100.42', '192.168.1.104', '10.0.0.4', '172.16.42.18'];
      const activeIp = ips[Math.floor(Math.random() * ips.length)];
      const riskScore = Math.floor(Math.random() * 45) + (currentSource === 'IDS' || currentSource === 'Endpoint' ? 40 : 10);
      
      const activeNodeIds = workers.filter(w => w.status === 'active').map(w => w.id);
      const workerId = activeNodeIds[Math.floor(Math.random() * activeNodeIds.length)];

      // Standardize processed items metrics
      setMetrics((prev) => {
        let nextBacklog = prev.queueDepth;
        if (nextBacklog > 0) {
          nextBacklog = Math.max(0, nextBacklog - activeWorkersCount * 2);
        }
        return {
          ...prev,
          eventsProcessedTotal: prev.eventsProcessedTotal + 1,
          queueDepth: nextBacklog,
          ingestionRate: Math.floor(simulationRate / 60),
          p95LatencyMs: 10 + (prev.queueDepth > 10 ? Math.min(40, prev.queueDepth * 1.5) : Number((Math.random() * 4).toFixed(1)))
        };
      });

      // Update particular worker execution counts
      setWorkers((prevWorkers) =>
        prevWorkers.map((w) => {
          if (w.id === workerId) {
            return {
              ...w,
              processedCount: w.processedCount + 1,
              cpu: Math.min(95, Math.floor(10 + (simulationRate / 500) + (Math.random() * 15)))
            };
          }
          return w;
        })
      );

      // Raw message trace logging
      const msgHex = Math.random().toString(16).substring(2, 6).toUpperCase();
      logEvent('INFO', 'Ingestion', `Accepted Security Event source=${currentSource} client_ip=${activeIp} risk_score=${riskScore}. Stream ID: ${msgHex}`);

      // Evaluate C++ Anomaly Core (Z-Score)
      if (riskScore >= 82) {
        const threshold = (Math.random() * 2 + 2.1).toFixed(2);
        logEvent('CRITICAL', 'CorrelationEngine', `[Z-SCORE TRIGGER] Sliding mean deviation high on client ${activeIp}. Z-Score=${threshold} (Limit: 2.0). Flagging Event.`);
        setMetrics((prev) => ({
          ...prev,
          totalAlerts: prev.totalAlerts + 1
        }));
      }

      // Attack state-machine simulation representing correlational chain rules
      if (currentSource === 'Authentication' && riskScore > 65) {
        setLastAttackStepIp(activeIp);
        setAttackProgressState(1);
        logEvent('WARNING', 'CorrelationEngine', `Failed Auth attempt matched state machine step 1 on user: root from IP: ${activeIp}`);
      } else if (attackProgressState === 1 && lastAttackStepIp === activeIp && currentSource === 'Authentication') {
        setAttackProgressState(2);
        logEvent('WARNING', 'CorrelationEngine', `Failed Auth threshold matched state machine step 2. Client ${activeIp} locked out - brute force fingerprints accumulated.`);
      } else if (attackProgressState === 2 && lastAttackStepIp === activeIp && currentSource === 'Endpoint') {
        // Severe attack escalated!
        setAttackProgressState(0);
        setLastAttackStepIp(null);
        setMetrics((prev) => ({
          ...prev,
          totalIncidents: prev.totalIncidents + 1
        }));
        logEvent('CRITICAL', 'CorrelationEngine', `🚨 [CRITICAL ALERT] Threat chain reconciled! client_ip=${activeIp} brute-forced credentials successfully and ran administrative escalate command within window. Incident INC-${Math.random().toString(16).slice(2, 8).toUpperCase()} stored in PostgreSQL.`);
      }

    }, Math.max(400, 3000 - (simulationRate / 5)));

    return () => clearInterval(interval);
  }, [isSimulating, simulationRate, workers, isRedisFailing, attackProgressState, lastAttackStepIp]);

  // Adjust active simulator rate change
  const handleRateChange = (newRate: number) => {
    setSimulationRate(newRate);
    logEvent('INFO', 'Ingestion', `Telemetry rates scale dynamic targets: now executing ${newRate.toLocaleString()} events/min.`);
  };

  const handleToggleSimulating = () => {
    setIsSimulating((prev) => !prev);
    logEvent('INFO', 'RecoverySystem', `Simulation state flipped: is_active=${!isSimulating}`);
  };

  return (
    <div className="min-h-screen bg-[#0B0E14] text-[#E0E0E0] font-sans selection:bg-[#F27D26]/30 selection:text-white" id="main_app_root">
      
      {/* Dynamic Navigation Top bar */}
      <header className="sticky top-0 z-50 bg-[#161B22] border-b border-[#2D3139] px-6 py-3">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-4">
          
          <div className="flex items-center gap-2.5">
            <div className="p-1.5 bg-[#F27D26]/10 border border-[#F27D26]/35 rounded">
              <Shield className="w-5 h-5 text-[#F27D26]" />
            </div>
            <div>
              <h1 className="text-base font-bold font-sans text-white tracking-tight flex items-center gap-2">
                DISTRIBUTRACE
                <span className="text-[10px] font-mono font-medium text-[#F27D26] bg-[#F27D26]/10 border border-[#F27D26]/30 px-2 py-0.5 rounded uppercase tracking-wider">
                  v2.4.0-prod
                </span>
                <span className="flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-wider text-[#3FB950] ml-3">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#3FB950] shadow-[0_0_8px_#3FB950]"></span>
                  SYSTEM HEALTHY
                </span>
              </h1>
              <p className="text-[10px] text-[#8B949E] font-mono">Distributed Fault-Tolerant Security Event Pipeline</p>
            </div>
          </div>

          {/* Navigation Control Modules */}
          <nav className="flex items-center gap-1 bg-[#0D1117] p-1 rounded border border-[#2D3139] text-xs font-mono">
            
            <button
              id="tab_btn_simulator"
              onClick={() => setActiveTab('interactive_simulator')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-xs transition-all cursor-pointer ${
                activeTab === 'interactive_simulator'
                  ? "bg-[#1F242C] text-white font-bold border border-[#30363D] shadow-sm"
                  : "text-[#8B949E] hover:text-white hover:bg-[#161B22] border border-transparent"
              }`}
            >
              <Activity className="w-3.5 h-3.5 shrink-0" />
              <span>Interactive Simulator</span>
            </button>

            <button
              id="tab_btn_architecture"
              onClick={() => setActiveTab('architecture')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-xs transition-all cursor-pointer ${
                activeTab === 'architecture'
                  ? "bg-[#1F242C] text-white font-bold border border-[#30363D] shadow-sm"
                  : "text-[#8B949E] hover:text-white hover:bg-[#161B22] border border-transparent"
              }`}
            >
              <Layers className="w-3.5 h-3.5 shrink-0" />
              <span>System Topology</span>
            </button>

            <button
              id="tab_btn_code"
              onClick={() => setActiveTab('workspace_explorer')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-xs transition-all cursor-pointer ${
                activeTab === 'workspace_explorer'
                  ? "bg-[#1F242C] text-white font-bold border border-[#30363D] shadow-sm"
                  : "text-[#8B949E] hover:text-white hover:bg-[#161B22] border border-transparent"
              }`}
            >
              <Code className="w-3.5 h-3.5 shrink-0" />
              <span>Codebase Repository</span>
            </button>

            <button
              id="tab_btn_interview"
              onClick={() => setActiveTab('interview_prep')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-xs transition-all cursor-pointer ${
                activeTab === 'interview_prep'
                  ? "bg-[#1F242C] text-white font-bold border border-[#30363D] shadow-sm"
                  : "text-[#8B949E] hover:text-white hover:bg-[#161B22] border border-transparent"
              }`}
            >
              <BookOpen className="w-3.5 h-3.5 shrink-0" />
              <span>System Design QA</span>
            </button>

          </nav>
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-7xl mx-auto px-6 py-8">
        
        {/* Dynamic page contents */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
          >
            {activeTab === 'interactive_simulator' && (
              <SimulatorDashboard 
                metrics={metrics}
                workers={workers}
                logs={logs}
                simulationRate={simulationRate}
                onRateChange={handleRateChange}
                isSimulating={isSimulating}
                onToggleSimulating={handleToggleSimulating}
                onToggleWorker={handleToggleWorker}
                isRedisFailing={isRedisFailing}
                onToggleRedisFailure={handleToggleRedisFailure}
                onClearLogs={handleClearLogs}
              />
            )}

            {activeTab === 'architecture' && (
              <ArchitectureView 
                workerStatuses={workers.reduce((acc, current) => {
                  acc[current.id] = current.status;
                  return acc;
                }, {} as Record<number, string>)}
                isRedisFailing={isRedisFailing}
                onToggleWorker={handleToggleWorker}
                simulationRate={simulationRate}
              />
            )}

            {activeTab === 'workspace_explorer' && (
              <WorkspaceExplorer />
            )}

            {activeTab === 'interview_prep' && (
              <InterviewPreparer />
            )}
          </motion.div>
        </AnimatePresence>

      </main>

      {/* Developer footer */}
      <footer className="bg-[#0D1117] border-t border-[#2D3139] py-4 px-6 flex flex-col md:flex-row items-center justify-between gap-3 text-[10px] text-[#8B949E] font-mono">
        <div className="flex flex-wrap gap-x-6 gap-y-1.5 justify-center md:justify-start">
          <div className="flex items-center gap-1.5">
            <span className="text-[#F27D26]">●</span>
            <span>REDIS_STREAMS: CLUSTER_READY</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="text-[#3FB950]">●</span>
            <span>PGSQL_SYNC: ACTIVE (SLOT_0)</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="text-[#3FB950]">●</span>
            <span>K8S_DEPLOY: 1.25.4 (DESIRED: 4, ACTUAL: 4)</span>
          </div>
        </div>
        <div className="text-center md:text-right flex items-center gap-4">
          <span>PORT: 3000</span>
          <span>UPTIME: 142d 12h 44m</span>
        </div>
      </footer>

    </div>
  );
}
