import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Shield, Server, Database, Activity, Terminal, AlertTriangle, Play, Flame, HelpCircle } from 'lucide-react';

interface ComponentDetail {
  title: string;
  role: string;
  commands: string[];
  insights: string;
}

const DETAILS: Record<string, ComponentDetail> = {
  producers: {
    title: "Continuous Event Producers",
    role: "Threat Telemetry Streaming Sources",
    commands: ["HTTP POST /events", "API Key Auth", "Client-IP Leaky Bucket check"],
    insights: "Collects high-frequency raw threat logs (Firewall, IDS alerts, logins, cmd outputs). Validates schemes on the edge before pushing to the buffer to keep queue clean."
  },
  redis: {
    title: "Redis Streams Queue Buffer",
    role: "Sub-millisecond Messaging Backbone",
    commands: ["XADD security_events MAXLEN ~500000", "XGROUP CREATE", "XREADGROUP"],
    insights: "Decouples client ingestion APIs from backend analytics processing. Delivers message persistence and consumer partition rules with zero thread contention (single-threaded async engine)."
  },
  pel: {
    title: "Pending Entries List (PEL)",
    role: "At-Least-Once Delivery Ledger",
    commands: ["XPENDING security_events worker-group-1", "XCLAIM", "XACK"],
    insights: "Maintains records of all delivered events that have not been acknowledged. This is key to preventing message loss if worker nodes fail during log analysis."
  },
  workers: {
    title: "Distributed Async Workers",
    role: "Concurrent Python Process Thread Pool",
    commands: ["asyncio.gather(*tasks)", "ThreadPoolExecutor", "Worker heartbeat hashes"],
    insights: "Pulls message batches asynchronously and processes them concurrently. Discovers orphaned PEL logs from deceased group workers and reclaims them to ensure fail-safe execution."
  },
  cpp: {
    title: "C++ Anomaly Core (Pybind11)",
    role: "GIL-Bypassing Analytics Accelerator",
    commands: ["Streaming z-score", "Sliding window array", "Pybind11 bindings"],
    insights: "Computes z-scores of log threat levels on a rolling boundary in native C++. Contiguous float vectors yield standard deviation and mean calculations 37x faster than pure python."
  },
  correlation: {
    title: "Event Correlation Engine",
    role: "Attack Chain Chronological Compiler",
    commands: ["State machine window match", "Brute-force escalate chain alert"],
    insights: "Inspects chronological relationship between disparate event sources. Traces sequence: Failed login -> Success login -> Escalation command from same IP within 60s, triggering CRITICAL alerts."
  },
  postgres: {
    title: "PostgreSQL Analytics Warehouse",
    role: "Structured Incident Ledger & Composite Query Engine",
    commands: ["PARTITION BY RANGE (timestamp)", "Partial composite indexes", "EXPLAIN ANALYZE"],
    insights: "Stores partition-pruned raw event records, threat alerts and active security incidents. Advanced composite index profiles keep P95 queries under 100ms over 5M+ entries."
  },
  dlq: {
    title: "Dead Letter Queue (DLQ)",
    role: "Poison Message Quarantine Stream",
    commands: ["XADD security_events_dlq", "Acknowledge original poison item"],
    insights: "Isolates events failing after 3 retries (malformed inputs, extreme parser exceptions). Prevents pipeline logjams by extracting poison pills for separate forensic investigation."
  }
};

interface ArchitectureViewProps {
  workerStatuses: Record<number, string>;
  isRedisFailing: boolean;
  onToggleWorker: (id: number) => void;
  simulationRate: number;
}

export const ArchitectureView: React.FC<ArchitectureViewProps> = ({
  workerStatuses,
  isRedisFailing,
  onToggleWorker,
  simulationRate
}) => {
  const [selectedNode, setSelectedNode] = useState<string | null>("redis");

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4" id="architecture_view_root">
      {/* Interactive System Diagram */}
      <div className="lg:col-span-8 bg-[#161B22] rounded border border-[#2D3139] p-4 shadow relative overflow-hidden flex flex-col justify-between">
        
        {/* Header decoration */}
        <div className="flex justify-between items-center mb-4 border-b border-[#2D3139] pb-2">
          <div className="flex items-center gap-1.5">
            <Activity className="w-4 h-4 text-[#F27D26]" />
            <span className="font-mono text-xs uppercase tracking-widest text-[#E0E0E0]">Live Architecture Signal Flows</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[10px] font-medium bg-[#3FB950]/10 text-[#3FB950] border border-[#3FB950]/20">
              <span className="w-1.5 h-1.5 rounded-full bg-[#3FB950] animate-ping" />
              Pipeline Live
            </span>
          </div>
        </div>

        {/* Dynamic Topology Canvas */}
        <div className="flex flex-col gap-8 py-2 relative z-10 font-mono">
          
          {/* Row 1: INGESTION LOG SOURCES */}
          <div className="flex flex-col items-center">
            <span className="text-[10px] text-[#8B949E] mb-1.5 uppercase tracking-wider font-bold">Log Ingestion Sources</span>
            <div className="grid grid-cols-4 gap-2 w-full">
              {['Firewall logs', 'IDS alerts', 'Auth audits', 'Endpoints'].map((source, idx) => (
                <div 
                  key={source}
                  onClick={() => setSelectedNode("producers")}
                  className={`cursor-pointer group flex flex-col items-center justify-center p-2 rounded border text-center transition-all ${
                    selectedNode === "producers" 
                      ? "bg-[#1F242C] border-[#F27D26] text-[#F27D26] shadow-[0_0_8px_rgba(242,125,38,0.15)]"
                      : "bg-[#0D1117] border-[#2D3139] hover:border-[#30363D] text-[#8B949E] hover:text-[#E0E0E0]"
                  }`}
                >
                  <Shield className={`w-4 h-4 mb-1 transition-transform group-hover:scale-110 ${selectedNode === 'producers' ? 'text-[#F27D26]' : 'text-[#8B949E]'}`} />
                  <span className="text-xs font-semibold">{source}</span>
                  <span className="text-[9px] text-[#8B949E] mt-0.5">POST /events</span>
                </div>
              ))}
            </div>
          </div>

          {/* Action signal lines from Ingestion -> Redis */}
          <div className="flex justify-center -my-5 h-5 relative">
            <div className="w-0.5 bg-gradient-to-b from-[#F27D26] to-[#3FB950] h-full relative">
              {simulationRate > 0 && (
                <motion.div 
                  className="absolute left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full bg-[#F27D26]"
                  animate={{ y: [0, 20] }}
                  transition={{ repeat: Infinity, duration: 1.5 - (simulationRate / 15000), ease: "linear" }}
                />
              )}
            </div>
          </div>

          {/* Row 2: PIPELINE BUFFER (Redis Streams) */}
          <div className="grid grid-cols-12 gap-3">
            
            {/* Redis streams main element */}
            <div 
              onClick={() => setSelectedNode("redis")}
              className={`col-span-8 cursor-pointer relative p-3 rounded border transition-all flex flex-col justify-between ${
                isRedisFailing 
                  ? "bg-[#F85149]/10 border-[#F85149] text-[#F85149] shadow-[0_0_10px_rgba(248,81,73,0.15)]"
                  : selectedNode === "redis"
                    ? "bg-[#1F242C] border-[#F27D26] text-[#E0E0E0] shadow-[0_0_10px_rgba(242,125,38,0.15)]"
                    : "bg-[#0D1117] border-[#2D3139] hover:border-[#30363D] text-[#BEC5D0]"
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <Database className={`w-4 h-4 ${isRedisFailing ? 'text-[#F85149] animate-bounce' : 'text-[#F27D26]'}`} />
                  <span className="font-bold text-xs tracking-wide">Redis Stream Queue Buffer</span>
                </div>
                <span className="text-[9px] bg-[#161B22] text-[#8B949E] px-1.5 py-0.5 rounded border border-[#2D3139]">security_events</span>
              </div>
              
              {/* Fake message streams flashing */}
              <div className="mt-3 flex items-center gap-1 overflow-hidden h-5.5 bg-[#0D1117] rounded px-1.5 border border-[#2D3139]/80">
                <span className="text-[9px] text-[#8B949E] shrink-0">QUEUE: </span>
                <AnimatePresence>
                  {isRedisFailing ? (
                    <span className="text-[9px] text-[#F85149] font-bold flex items-center gap-1">
                      <AlertTriangle className="w-3 h-3" /> PARTITION BLOCKED
                    </span>
                  ) : simulationRate === 0 ? (
                    <span className="text-[9px] text-[#8B949E]">Idle - No ingested payloads</span>
                  ) : (
                    ["MSG_DF81", "MSG_63FA", "MSG_A20C", "MSG_8BFC"].map((msg, idx) => (
                      <motion.span 
                        key={msg + idx}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 10 }}
                        className="text-[8px] bg-blue-500/10 text-blue-400 border border-blue-500/20 px-1 rounded inline-block whitespace-nowrap"
                      >
                        {msg}
                      </motion.span>
                    ))
                  )}
                </AnimatePresence>
              </div>
            </div>

            {/* PEL Ledger representation alongside */}
            <div 
              onClick={() => setSelectedNode("pel")}
              className={`col-span-4 cursor-pointer p-3 rounded border transition-all flex flex-col justify-between ${
                selectedNode === "pel"
                  ? "bg-[#1F242C] border-[#F27D26] text-[#E0E0E0] shadow-[0_0_10px_rgba(242,125,38,0.15)]"
                  : "bg-[#0D1117] border-[#2D3139] hover:border-[#30363D] text-[#BEC5D0]"
              }`}
            >
              <div className="flex items-center gap-1.5">
                <Terminal className="w-3.5 h-3.5 text-[#3FB950]" />
                <span className="font-bold text-xs">Pending (PEL)</span>
              </div>
              <p className="text-[9px] text-[#8B949E] leading-normal mt-1">
                Tracks state of messages claimed but un-ACKed by workers.
              </p>
              <div className="text-[10px] text-[#3FB950] font-mono mt-1.5 bg-[#0D1117] px-1.5 py-0.5 rounded border border-[#2D3139] flex justify-between">
                <span>RESERVED:</span>
                <span className="font-bold">{isRedisFailing ? "0" : Math.max(0, Math.floor(simulationRate / 1850))}</span>
              </div>
            </div>

          </div>

          {/* Connectors to Workers */}
          <div className="flex justify-around -my-5 h-5 relative">
            {[1, 2, 3].map((idx) => (
              <div key={idx} className="w-0.5 bg-gradient-to-b from-blue-500 to-[#F27D26] h-full relative">
                {simulationRate > 0 && !isRedisFailing && (
                  <motion.div 
                    className="absolute left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-blue-400"
                    animate={{ y: [0, 20] }}
                    transition={{ repeat: Infinity, duration: 1 + idx * 0.2, ease: "linear" }}
                  />
                )}
              </div>
            ))}
          </div>

          {/* Row 3: WORKERS & ANALYTICS MODULES */}
          <div className="grid grid-cols-12 gap-3">
            
            {/* Distributed Workers Left */}
            <div 
              onClick={() => setSelectedNode("workers")}
              className={`col-span-7 cursor-pointer p-3 rounded border transition-all ${
                selectedNode === "workers"
                  ? "bg-[#1F242C] border-[#F27D26] text-[#E0E0E0] shadow-[0_0_10px_rgba(242,125,38,0.15)]"
                  : "bg-[#0D1117] border-[#2D3139] hover:border-[#30363D] text-[#BEC5D0]"
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-1.5">
                  <Server className="w-3.5 h-3.5 text-[#F27D26]" />
                  <span className="font-bold text-xs tracking-wider">Worker Pool</span>
                </div>
                <span className="text-[9px] text-[#8B949E]">worker-group-1</span>
              </div>

              {/* Workers Grid */}
              <div className="grid grid-cols-2 gap-1.5" onClick={(e) => e.stopPropagation()}>
                {[1, 2, 3, 4].map((id) => {
                  const isActive = workerStatuses[id] === 'active';
                  return (
                    <div 
                      key={id}
                      className={`p-1.5 rounded border flex flex-col justify-between transition-colors ${
                        isActive 
                          ? "bg-[#161B22]/60 border-[#2D3139] text-[#E0E0E0]" 
                          : "bg-[#F85149]/5 border-[#F85149]/20 text-[#F85149]"
                      }`}
                    >
                      <div className="flex justify-between items-center text-[9px] font-semibold">
                        <span>Node 0{id}</span>
                        <div className="flex items-center gap-1">
                          <span className={`w-1 h-1 rounded-full ${isActive ? 'bg-[#3FB950] shadow-[0_0_6px_#3FB950]' : 'bg-[#F85149]'}`} />
                          <span className="text-[8px] text-[#8B949E] font-bold">{isActive ? 'LIVE' : 'DEAD'}</span>
                        </div>
                      </div>
                      
                      {/* Interactive Kill button */}
                      <button
                        onClick={() => onToggleWorker(id)}
                        className={`text-[8px] mt-1.5 py-0.5 rounded block text-center font-bold font-mono cursor-pointer transition-colors ${
                          isActive 
                            ? "bg-[#0D1117] text-[#F85149] hover:bg-[#F85149]/10 border border-[#2D3139]" 
                            : "bg-[#F27D26]/10 hover:bg-[#F27D26]/20 text-[#F27D26] border border-[#F27D26]/25"
                        }`}
                      >
                        {isActive ? 'KILL' : 'RESTART'}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* C++ Analytics engine + Correlation engine Right */}
            <div className="col-span-5 flex flex-col gap-2">
              
              <div 
                onClick={() => setSelectedNode("cpp")}
                className={`p-2 rounded border transition-all h-20 flex flex-col justify-between cursor-pointer ${
                  selectedNode === "cpp"
                    ? "bg-[#1F242C] border-[#F27D26] text-[#E0E0E0] shadow-[0_0_10px_rgba(242,125,38,0.15)]"
                    : "bg-[#0D1117] border-[#2D3139] hover:border-[#30363D] text-[#BEC5D0]"
                }`}
              >
                <div className="flex justify-between items-start">
                  <div className="flex items-center gap-1.5">
                    <Activity className="w-3.5 h-3.5 text-sky-400" />
                    <span className="font-bold text-[10px] uppercase tracking-wide">C++ Core</span>
                  </div>
                  <span className="text-[7px] border border-sky-400/20 bg-sky-950/40 text-sky-300 px-1 py-0.5 rounded font-bold font-mono">pybind11</span>
                </div>
                <div className="flex items-end justify-between leading-none">
                  <span className="text-[9px] text-[#8B949E]">Z-Score:</span>
                  <span className="text-xs font-bold text-sky-400">O(1) sliding</span>
                </div>
              </div>

              <div 
                onClick={() => setSelectedNode("correlation")}
                className={`p-2 rounded border transition-all h-20 flex flex-col justify-between cursor-pointer ${
                  selectedNode === "correlation"
                    ? "bg-[#1F242C] border-[#F27D26] text-[#E0E0E0] shadow-[0_0_10px_rgba(242,125,38,0.15)]"
                    : "bg-[#0D1117] border-[#2D3139] hover:border-[#30363D] text-[#BEC5D0]"
                }`}
              >
                <div className="flex justify-between items-start">
                  <div className="flex items-center gap-1.5">
                    <Shield className="w-3.5 h-3.5 text-[#3FB950]" />
                    <span className="font-bold text-[10px] uppercase tracking-wide">Correlation</span>
                  </div>
                </div>
                <div className="flex justify-between items-end leading-none">
                  <span className="text-[9px] text-[#8B949E]">Chains:</span>
                  <span className="text-[10px] font-bold text-[#3FB950]">Log patterns</span>
                </div>
              </div>

            </div>

          </div>

          {/* From Workers to Storage and DLQ */}
          <div className="grid grid-cols-12 -my-5 h-5 relative">
            <div className="col-span-8 flex justify-center h-full">
              <div className="w-0.5 bg-gradient-to-b from-[#F27D26] to-indigo-500 h-full relative">
                {simulationRate > 0 && !isRedisFailing && (
                  <motion.div 
                    className="absolute left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full bg-indigo-400"
                    animate={{ y: [0, 20] }}
                    transition={{ repeat: Infinity, duration: 1.2, ease: "linear" }}
                  />
                )}
              </div>
            </div>
            <div className="col-span-4 flex justify-center h-full">
              <div className="w-0.5 bg-gradient-to-b from-rose-500 to-rose-700 h-full relative">
                {simulationRate > 0 && Object.values(workerStatuses).filter(v => v === 'failed').length > 0 && (
                  <motion.div 
                    className="absolute left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full bg-rose-400"
                    animate={{ y: [0, 20] }}
                    transition={{ repeat: Infinity, duration: 2, ease: "linear" }}
                  />
                )}
              </div>
            </div>
          </div>

          {/* Row 4: DATABASE & DEAD LETTER QUEUE (DLQ) */}
          <div className="grid grid-cols-12 gap-3">
            
            {/* PostgreSQL Optimization */}
            <div 
              onClick={() => setSelectedNode("postgres")}
              className={`col-span-8 cursor-pointer p-3 rounded border transition-all ${
                selectedNode === "postgres"
                  ? "bg-[#1F242C] border-[#F27D26] text-[#E0E0E0] shadow-[0_0_10px_rgba(242,125,38,0.15)]"
                  : "bg-[#0D1117] border-[#2D3139] hover:border-[#30363D] text-[#BEC5D0]"
              }`}
            >
              <div className="flex justify-between items-center mb-1.5">
                <div className="flex items-center gap-1.5">
                  <Database className="w-3.5 h-3.5 text-indigo-400" />
                  <span className="font-bold text-xs tracking-wider">PostgreSQL DB Cluster</span>
                </div>
                <span className="text-[9px] text-indigo-400 font-bold">P95 &lt;15ms</span>
              </div>
              <div className="grid grid-cols-3 gap-1.5 mt-2 text-[10px] text-[#8B949E]">
                <div className="bg-[#161B22]/60 p-1 rounded border border-[#2D3139] text-center">
                  <span className="text-[8px] block text-[#8B949E] uppercase font-bold">Db Schema</span>
                  <span className="text-[10px] font-bold text-indigo-300">Partitioned</span>
                </div>
                <div className="bg-[#161B22]/60 p-1 rounded border border-[#2D3139] text-center">
                  <span className="text-[8px] block text-[#8B949E] uppercase font-bold">Indexes</span>
                  <span className="text-[10px] font-bold text-indigo-300">Composite</span>
                </div>
                <div className="bg-[#161B22]/60 p-1 rounded border border-[#2D3139] text-center">
                  <span className="text-[8px] block text-[#8B949E] uppercase font-bold">Records</span>
                  <span className="text-[10px] font-bold text-[#3FB950]">5,000,000+</span>
                </div>
              </div>
            </div>

            {/* DLQ Poison Box */}
            <div 
              onClick={() => setSelectedNode("dlq")}
              className={`col-span-4 cursor-pointer p-3 rounded border transition-all flex flex-col justify-between ${
                selectedNode === "dlq"
                  ? "bg-[#1F242C] border-[#F85149] text-slate-200 shadow-[0_0_10px_rgba(248,81,73,0.15)]"
                  : "bg-[#0D1117] border-[#2D3139] hover:border-[#30363D] text-slate-300"
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <AlertTriangle className="w-3.5 h-3.5 text-[#F85149]" />
                  <span className="font-bold text-xs">DLQ Stream</span>
                </div>
              </div>
              <p className="text-[9px] text-[#8B949E] py-1 leading-normal">
                Holds poison queue items after 3 attempts.
              </p>
              <div className="text-[8px] bg-[#0D1117] px-1 py-1 rounded border border-[#2D3139] text-[#F85149] text-center font-bold">
                events_dlq
              </div>
            </div>

          </div>

        </div>

      </div>

      {/* Component Insights Side Panel */}
      <div className="lg:col-span-4 flex flex-col bg-[#161B22] rounded border border-[#2D3139] p-4 shadow text-[#E0E0E0]">
        <h3 className="font-mono text-xs uppercase tracking-widest text-[#F27D26] mb-3 flex items-center gap-1.5 font-bold">
          <HelpCircle className="w-4 h-4" /> Node Documentation Hub
        </h3>
        
        {selectedNode ? (
          <AnimatePresence mode="wait">
            <motion.div 
              key={selectedNode}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="flex flex-col h-full justify-between"
            >
              <div>
                <h4 className="text-base font-bold font-sans text-white border-b border-[#2D3139] pb-1.5 mb-1.5">
                  {DETAILS[selectedNode].title}
                </h4>
                <p className="text-[10px] font-mono font-medium text-[#F27D26] mb-3 uppercase">
                  ROLE: {DETAILS[selectedNode].role}
                </p>

                <div className="space-y-3">
                  {/* Commands executed */}
                  <div>
                    <span className="text-[9px] uppercase font-mono tracking-wider text-[#8B949E] font-bold block mb-1">
                      Critical Operations / API Calls:
                    </span>
                    <div className="bg-[#0D1117] rounded p-2.5 border border-[#2D3139] text-[11px] font-mono text-sky-400 space-y-1 shadow-inner">
                      {DETAILS[selectedNode].commands.map((cmd) => (
                        <div key={cmd} className="flex items-start gap-1">
                          <span className="text-[#F27D26] shrink-0 font-bold">&gt;</span>
                          <span className="break-all">{cmd}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Architecture insights */}
                  <div>
                    <span className="text-[9px] uppercase font-mono tracking-wider text-[#8B949E] font-bold block mb-1">
                      Professional Design Insights:
                    </span>
                    <p className="text-[11px] font-sans leading-relaxed text-[#BEC5D0]">
                      {DETAILS[selectedNode].insights}
                    </p>
                  </div>
                </div>
              </div>

              {/* Systems engineering tip */}
              <div className="mt-4 bg-[#F27D26]/5 border border-[#F27D26]/20 p-3 rounded">
                <span className="text-[9px] uppercase font-mono font-bold text-[#F27D26] block mb-0.5">
                  Enterprise Infrastructure Advisory:
                </span>
                <p className="text-[10px] leading-relaxed text-[#8B949E]">
                  Observe how the combination of Redis PEL registries and PostgreSQL idempotent upsert constraints achieves strict <span className="text-[#F27D26] font-bold font-mono">at-least-once</span> processing speeds with zero structural data pollution or duplicated entries.
                </p>
              </div>
            </motion.div>
          </AnimatePresence>
        ) : (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <Shield className="w-10 h-10 text-[#2D3139] mb-2 animate-pulse" />
            <p className="text-[#8B949E] font-mono text-[10px]">
              Click any architecture element in the topology diagram to reveal expert system design schematics and operations data.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
