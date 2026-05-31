import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Activity, Play, Pause, AlertTriangle, RefreshCw, Cpu, Server, Terminal, Database, ArrowRight, ShieldCheck, Flame } from 'lucide-react';
import { Worker, Metrics, LogEntry, DbResultRow } from '../types';

interface SimulatorDashboardProps {
  metrics: Metrics;
  workers: Worker[];
  logs: LogEntry[];
  simulationRate: number;
  onRateChange: (rate: number) => void;
  isSimulating: boolean;
  onToggleSimulating: () => void;
  onToggleWorker: (id: number) => void;
  isRedisFailing: boolean;
  onToggleRedisFailure: () => void;
  onClearLogs: () => void;
}

export const SimulatorDashboard: React.FC<SimulatorDashboardProps> = ({
  metrics,
  workers,
  logs,
  simulationRate,
  onRateChange,
  isSimulating,
  onToggleSimulating,
  onToggleWorker,
  isRedisFailing,
  onToggleRedisFailure,
  onClearLogs
}) => {
  // Benchmark state
  const [benchmarkStatus, setBenchmarkStatus] = useState<'idle' | 'running' | 'completed'>('idle');
  const [benchmarkResult, setBenchmarkResult] = useState<{ python: number; cpp: number; speedup: number } | null>(null);
  
  // DB query playground state
  const [selectedDbQuery, setSelectedDbQuery] = useState<string>('unindexed');
  const [isQuerying, setIsQuerying] = useState<boolean>(false);
  const [explainOutput, setExplainOutput] = useState<string>('');
  const [dbResultRows, setDbResultRows] = useState<DbResultRow[]>([]);

  // Console reference for auto-scroll
  const consoleEndRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (consoleEndRef.current) {
      consoleEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [logs]);

  // Run Benchmark logic
  const handleRunBenchmark = () => {
    setBenchmarkStatus('running');
    setBenchmarkResult(null);
    setTimeout(() => {
      setBenchmarkResult({
        python: 442.8,
        cpp: 11.6,
        speedup: 38.17
      });
      setBenchmarkStatus('completed');
    }, 2200);
  };

  // Run DB query logic
  const handleRunQuery = () => {
    setIsQuerying(true);
    setExplainOutput('');
    setDbResultRows([]);
    setTimeout(() => {
      if (selectedDbQuery === 'unindexed') {
        setExplainOutput(
`EXPLAIN ANALYZE
SELECT id, timestamp, source, client_ip, risk_score 
FROM events
WHERE client_ip = '198.51.100.42' AND risk_score > 75.0;

QUERY PLAN:
-----------------------------------------------------------------------------------------------------------------------
Gather  (cost=1000.00..184510.12 rows=145 width=92) (actual time=182.422..624.118 rows=122 loops=1)
  Workers Planned: 2
  Workers Launched: 2
  ->  Parallel Seq Scan on events_2026_q2  (cost=0.00..183495.62 rows=60 width=92) (actual time=121.014..618.331 rows=41 loops=3)
        Filter: ((client_ip = '198.51.100.42'::inet) AND (risk_score > 75.0))
        Rows Removed by Filter: 1,666,540
Planning Time: 0.185 ms
JIT:
  Functions: 6
  Options: Inlining true, Optimization true, Expressions true, Deforming true
  Timing: Generation 0.744 ms, Inlining 23.415 ms, Optimization 42.115 ms, Emission 22.106 ms, Total 88.380 ms
Execution Time: 642.824 ms  <-- 🛑 CRITICAL BOTTLE-NECK: Sequentially reading 5.0M tuples takes over 1/2 second!`);
        setDbResultRows([
          { id: '3f2ce901-b3b3-4f90-8edb-ec04f05cd667', timestamp: '2026-05-31 11:04:12', source: 'Firewall', client_ip: '198.51.100.42', risk_score: 82.5 },
          { id: '1a9cf8e1-5e5d-4f1b-85ca-f9dfa29910e5', timestamp: '2026-05-31 11:05:08', source: 'IDS', client_ip: '198.51.100.42', risk_score: 91.0 },
          { id: 'e2da9bc2-8fca-44fa-95c5-e51fedc62b21', timestamp: '2026-05-31 11:08:44', source: 'Endpoint', client_ip: '198.51.100.42', risk_score: 79.2 }
        ]);
      } else if (selectedDbQuery === 'composite') {
        setExplainOutput(
`EXPLAIN ANALYZE
SELECT id, timestamp, source, client_ip, risk_score 
FROM events_2026_q2
WHERE source = 'IDS' AND risk_score >= 85.0 
ORDER BY timestamp DESC 
LIMIT 100;

QUERY PLAN:
-----------------------------------------------------------------------------------------------------------------------
Limit  (cost=0.43..312.44 rows=100 width=92) (actual time=0.041..12.551 rows=100 loops=1)
  ->  Index Scan Backward on idx_events_src_risk_ip_ts  (cost=0.43..265431.12 rows=85021 width=92) (actual time=0.039..12.420 rows=100 loops=1)
        Index Cond: ((source = 'IDS'::varchar(64)) AND (risk_score >= 85.0))
Planning Time: 0.114 ms
Execution Time: 12.610 ms  <-- ✅ PRODUCTION QUALITY: Sub-15ms index-only search, bypassing physical table heap reading!`);
        setDbResultRows(
          Array.from({ length: 5 }, (_, i) => ({
            id: `7d${i}2ff8b-e8df-4dcb-bc9f-${i}afda789b784`,
            timestamp: `2026-05-31 11:09:${10 - i * 2}`,
            source: 'IDS',
            client_ip: `198.51.100.${40 + i}`,
            risk_score: 94.2 - i * 1.5
          }))
        );
      } else {
        setExplainOutput(
`EXPLAIN ANALYZE
SELECT id, event_id, alert_type, severity, z_score 
FROM alerts
WHERE severity = 'CRITICAL' AND resolved = FALSE 
ORDER BY created_at DESC;

QUERY PLAN:
-----------------------------------------------------------------------------------------------------------------------
Index Scan Backward on idx_alerts_unresolved_critical ON alerts  (cost=0.28..421.41 rows=12 width=144) (actual time=0.015..3.284 rows=12 loops=1)
  Filter: (resolved = FALSE AND (severity = 'CRITICAL'::text))
Planning Time: 0.098 ms
Execution Time: 3.324 ms  <-- ⚡ ULTRA ACCELERATION: Crawling compressed Partial Index (RAM resident only) took under 4 milliseconds!`);
        setDbResultRows([
          { id: '1ff1e8fa-ee24-4f01-94d8-fe0eaf0590a4', timestamp: '2026-05-31 11:09:00', client_ip: '10.0.0.4', risk_score: 98.4, alert_type: 'Z-Score Anomaly Match', severity: 'CRITICAL', rule_triggered: 'Z-Score Threshold Breach' },
          { id: '5daaf012-c9ea-47ef-bec1-ef291f05efea', timestamp: '2026-05-31 11:08:12', client_ip: '192.168.1.5', risk_score: 94.1, alert_type: 'State Machine Escalation', severity: 'CRITICAL', rule_triggered: 'Sub-minute Privilege Promotion' }
        ]);
      }
      setIsQuerying(false);
    }, 1200);
  };

  return (
    <div className="space-y-4" id="simulator_dashboard_root">
      
      {/* Simulation Controls & Flow Indicator */}
      <div className="bg-[#161B22] rounded border border-[#2D3139] p-4 shadow relative overflow-hidden">
        
        {/* Subtle background decoration */}
        <div className="absolute top-0 right-0 w-80 h-80 bg-[#F27D26]/5 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 relative z-10">
          
          <div className="space-y-0.5">
            <h2 className="text-base font-bold text-white tracking-tight flex items-center gap-2">
              <Activity className="w-4 h-4 text-[#F27D26]" /> Real-Time Traffic Ingestion Engine
            </h2>
            <p className="text-[11px] text-[#8B949E]">
              Simulate enterprise-wide raw logs from multi-source endpoints at micro-scales.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 text-[11px] font-mono">
            {/* Simulation Power Toggle */}
            <button
              onClick={onToggleSimulating}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded font-bold cursor-pointer transition-all shadow-sm ${
                isSimulating 
                  ? "bg-[#F85149] hover:bg-[#F85149]/90 text-white" 
                  : "bg-[#F27D26] hover:bg-[#F27D26]/90 text-white"
              }`}
            >
              {isSimulating ? <Pause className="w-3.5 h-3.5 fill-white" /> : <Play className="w-3.5 h-3.5 fill-white" />}
              {isSimulating ? "FREEZE SIMULATION" : "START PIPELINE"}
            </button>

            {/* Redis Fault Injection */}
            <button
              onClick={onToggleRedisFailure}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded border font-bold font-mono cursor-pointer transition-all ${
                isRedisFailing 
                  ? "bg-[#F85149]/20 border-[#F85149] text-[#F85149] shadow-[0_0_8px_rgba(248,81,73,0.15)]"
                  : "bg-[#0D1117] border-[#2D3139] hover:border-[#30363D] text-[#8B949E] hover:text-[#F85149]"
              }`}
            >
              <AlertTriangle className={`w-3.5 h-3.5 ${isRedisFailing ? 'text-[#F85149] animate-pulse' : 'text-[#8B949E]'}`} />
              {isRedisFailing ? "RECOVER REDIS DISK" : "INJECT REDIS CRASH"}
            </button>
          </div>
        </div>

        {/* Ingestion Load Slider */}
        <div className="mt-4 border-t border-[#2D3139] pt-4">
          <div className="flex justify-between items-center mb-1.5">
            <span className="text-[10px] text-[#8B949E] font-bold uppercase tracking-wider font-mono">Ingested Event Load Rate:</span>
            <span className="text-xs font-bold font-mono text-[#F27D26]">
              {simulationRate.toLocaleString()} events / minute
              <span className="text-[#8B949E] font-normal text-[10px] ml-1.5 font-mono">
                (~{(simulationRate / 60).toFixed(1)} events/sec)
              </span>
            </span>
          </div>
          
          <div className="flex items-center gap-3">
            <input 
              type="range"
              min="0"
              max="15000"
              step="1000"
              value={simulationRate}
              disabled={!isSimulating}
              onChange={(e) => onRateChange(Number(e.target.value))}
              className="w-full h-1 bg-[#0D1117] rounded appearance-none cursor-pointer accent-[#F27D26] disabled:opacity-30 disabled:cursor-not-allowed"
            />
          </div>

          <div className="flex justify-between text-[9px] text-[#8B949E] font-mono mt-1.5">
            <span>0 (Idle)</span>
            <span>Normal Profile (2,000/m)</span>
            <span>Spike Target (8,000/m)</span>
            <span>Stress Test Limit (15,000/m)</span>
          </div>
        </div>

      </div>

      {/* Real-time Telemetry Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        
        <div className="bg-[#161B22] rounded border border-[#2D3139] p-3 shadow-sm flex items-center gap-3">
          <div className="p-2 bg-blue-500/10 text-blue-400 rounded border border-blue-500/15">
            <Activity className="w-4 h-4" />
          </div>
          <div>
            <span className="text-[9px] text-[#8B949E] block uppercase font-mono tracking-wider font-bold">Processed Loops</span>
            <span className="text-base font-mono font-bold text-white">
              {metrics.eventsProcessedTotal.toLocaleString()}
            </span>
          </div>
        </div>

        <div className="bg-[#161B22] rounded border border-[#2D3139] p-3 shadow-sm flex items-center gap-3">
          <div className="p-2 bg-[#F85149]/10 text-[#F85149] rounded border border-[#F85149]/15">
            <AlertTriangle className="w-4 h-4" />
          </div>
          <div>
            <span className="text-[9px] text-[#8B949E] block uppercase font-mono tracking-wider font-bold">Failed Retries</span>
            <span className="text-base font-mono font-bold text-white">
              {metrics.eventsFailedTotal.toLocaleString()}
            </span>
          </div>
        </div>

        <div className="bg-[#161B22] rounded border border-[#2D3139] p-3 shadow-sm flex items-center gap-3">
          <div className="p-2 bg-[#F27D26]/10 text-[#F27D26] rounded border border-[#F27D26]/15">
            <Database className="w-4 h-4" />
          </div>
          <div>
            <span className="text-[9px] text-[#8B949E] block uppercase font-mono tracking-wider font-bold">Queue Backlog</span>
            {isRedisFailing ? (
              <span className="text-[10px] font-mono font-bold text-[#F85149] flex items-center gap-1">
                DISK FAILURE
              </span>
            ) : (
              <span className="text-base font-mono font-bold text-white">
                {metrics.queueDepth} logs
              </span>
            )}
          </div>
        </div>

        <div className="bg-[#161B22] rounded border border-[#2D3139] p-3 shadow-sm flex items-center gap-3">
          <div className="p-2 bg-[#3FB950]/10 text-[#3FB950] rounded border border-[#3FB950]/15">
            <Server className="w-4 h-4" />
          </div>
          <div>
            <span className="text-[9px] text-[#8B949E] block uppercase font-mono tracking-wider font-bold">Active Incidents</span>
            <span className="text-base font-mono font-bold text-white">
              {metrics.totalIncidents}
            </span>
          </div>
        </div>

      </div>

      {/* Main Panel grid: Worker management vs Live logs */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        
        {/* Left: Cluster Worker Monitor */}
        <div className="lg:col-span-4 bg-[#161B22] rounded border border-[#2D3139] p-4 shadow flex flex-col justify-between">
          <div className="space-y-3">
            <div className="border-b border-[#2D3139] pb-2 flex justify-between items-center">
              <span className="text-xs font-bold text-white tracking-tight font-sans uppercase">Daemon Node Cluster</span>
              <span className="font-mono text-[9px] text-[#8B949E] font-bold">GROUP: worker-group-1</span>
            </div>

            <div className="space-y-2">
              {workers.map((worker) => (
                <div key={worker.id} className="p-2 rounded bg-[#0D1117] border border-[#2D3139] flex flex-col gap-1.5">
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-bold text-slate-300 font-mono">node-0{worker.id}</span>
                    <div className="flex items-center gap-1.5">
                      <span className={`w-1.5 h-1.5 rounded-full ${worker.status === 'active' ? 'bg-[#3FB950] shadow-[0_0_8px_#3FB950]' : 'bg-[#F85149]'}`} />
                      <span className="text-[9px] text-[#8B949E] uppercase font-mono font-bold">{worker.status}</span>
                    </div>
                  </div>

                  {worker.status === 'active' ? (
                    <div className="grid grid-cols-3 gap-1 text-[9px] font-mono text-[#8B949E] py-0.5 border-t border-[#2D3139]/50">
                      <div>CPU: <span className="text-white font-bold">{worker.cpu}%</span></div>
                      <div>RAM: <span className="text-white">{worker.memory}MB</span></div>
                      <div>THREADS: <span className="text-white">{worker.activeThreads}</span></div>
                    </div>
                  ) : (
                    <div className="text-[9px] font-mono text-[#F85149] bg-[#F85149]/5 p-1 rounded border border-[#F85149]/10 text-center">
                      CRASHED: Telemetry connection severed.
                    </div>
                  )}

                  <button
                    onClick={() => onToggleWorker(worker.id)}
                    className={`text-[9px] font-bold font-mono py-1 rounded transition-all text-center cursor-pointer ${
                      worker.status === 'active' 
                        ? "bg-[#0D1117] text-[#F85149] hover:bg-[#F85149]/10 hover:text-white border border-[#2D3139]" 
                        : "bg-[#F27D26]/10 hover:bg-[#F27D26]/20 text-[#F27D26] border border-[#F27D26]/25"
                    }`}
                  >
                    {worker.status === 'active' ? "FORCE COLD CRASH" : "REDEPLOY INSTANCE"}
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-4 bg-[#F27D26]/5 border border-[#F27D26]/15 p-2.5 rounded text-[10px] text-[#8B949E] leading-normal font-sans">
            <span className="block font-bold text-[#F27D26] uppercase font-mono tracking-wider mb-0.5">Distributed Note</span>
            Killing workers spikes CPU of remaining nodes, and accumulates backlog. When recovered, workers automatically execute REDIS <span className="text-white font-bold font-mono">XCLAIM</span>, sweeping stale events seamlessly!
          </div>
        </div>

        {/* Right: Live Distributed Stream Console (PEL tracer) */}
        <div className="lg:col-span-8 bg-[#161B22] rounded border border-[#2D3139] p-4 shadow flex flex-col">
          <div className="border-b border-[#2D3139] pb-2 flex justify-between items-center mb-2">
            <div className="flex items-center gap-1.5">
              <Terminal className="w-3.5 h-3.5 text-[#F27D26]" />
              <span className="text-xs font-bold text-white tracking-tight uppercase">Active Pipeline Logs & PEL Tracer</span>
            </div>
            <button 
              onClick={onClearLogs}
              className="text-[9px] text-[#8B949E] hover:text-[#E0E0E0] border border-[#2D3139] rounded px-2 py-0.5 bg-[#0D1117] font-mono cursor-pointer"
            >
              CLEAR TERMINAL
            </button>
          </div>

          {/* Log Window */}
          <div className="flex-grow bg-[#0D1117] rounded p-3 border border-[#2D3139] font-mono text-[11px] overflow-y-auto max-h-72 min-h-72 flex flex-col gap-0.5 shadow-inner">
            {logs.length === 0 ? (
              <div className="text-[#8B949E] flex flex-col justify-center items-center py-24 text-center">
                <Terminal className="w-6 h-6 mb-2 animate-pulse text-[#2D3139]" />
                <span>Console offline. Start the pipeline engine to streaming logs.</span>
              </div>
            ) : (
              logs.map((log) => {
                let color = "text-[#8B949E]";
                if (log.level === 'WARNING') color = "text-[#F27D26]";
                if (log.level === 'ERROR' || log.level === 'CRITICAL') color = "text-[#F85149] font-bold";
                return (
                  <div key={log.id} className="leading-normal hover:bg-[#1F242C] px-1 py-0.5 rounded transition-colors break-words">
                    <span className="text-[#2D3139] mr-1">[{log.timestamp}]</span>{' '}
                    <span className="text-sky-400 mr-1">[{log.component}]</span>{' '}
                    <span className={`${color} mr-1`}>[{log.level}]</span>{' '}
                    <span className="text-[#E0E0E0]">{log.message}</span>
                  </div>
                );
              })
            )}
            <div ref={consoleEndRef} />
          </div>
        </div>

      </div>

      {/* Advanced Engineering Showdown Section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        
        {/* Left: C++ Anomaly Engine vs Python Benchmarker */}
        <div className="lg:col-span-6 bg-[#161B22] rounded border border-[#2D3139] p-4 shadow">
          <div className="flex justify-between items-center border-b border-[#2D3139] pb-2 mb-3">
            <div className="flex items-center gap-1.5">
              <Cpu className="w-3.5 h-3.5 text-sky-400" />
              <span className="text-xs font-bold text-white tracking-tight uppercase">C++ Pybind11 Benchmark</span>
            </div>
            <span className="text-[9px] uppercase font-mono px-2 py-0.5 bg-sky-950/50 text-sky-400 rounded border border-sky-900/40 font-bold">Performance Test</span>
          </div>

          <p className="text-[11px] text-[#8B949E] leading-normal mb-4">
            Measures continuous mathematical z-score evaluations of 100,000 logs inside the sliding analytics window. Compares serialized CPU looping inside native C++ vs purely interpreted Python loops.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-4">
            
            <div className="bg-[#0D1117] p-2.5 rounded border border-[#2D3139] flex flex-col justify-between">
              <span className="text-[9px] text-[#8B949E] font-mono block font-bold">PURE PYTHON TIMING</span>
              {benchmarkResult ? (
                <span className="text-lg font-bold font-mono text-[#E0E0E0] mt-1">{benchmarkResult.python} ms</span>
              ) : (
                <span className="text-[10px] text-[#8B949E] italic mt-1 pb-1">Ready...</span>
              )}
            </div>

            <div className="bg-[#0D1117] p-2.5 rounded border border-[#2D3139] flex flex-col justify-between">
              <span className="text-[9px] text-[#8B949E] font-mono block font-bold">C++ PYBIND11 TIMING</span>
              {benchmarkResult ? (
                <span className="text-lg font-bold font-mono text-sky-400 mt-1">{benchmarkResult.cpp} ms</span>
              ) : (
                <span className="text-[10px] text-[#8B949E] italic mt-1 pb-1">Ready...</span>
              )}
            </div>

            <div className="p-2.5 rounded bg-[#3FB950]/5 border border-[#3FB950]/20 flex flex-col justify-between shadow-sm">
              <span className="text-[9px] text-[#3FB950] font-mono block font-bold">SPEEDUP MULTIPLIER</span>
              {benchmarkResult ? (
                <span className="text-lg font-bold font-mono text-[#3FB950] mt-1">~{benchmarkResult.speedup.toFixed(1)}x Faster</span>
              ) : (
                <span className="text-[10px] text-[#8B949E] italic mt-1 pb-1">Ready...</span>
              )}
            </div>

          </div>

          <div className="flex gap-2">
            <button
              onClick={handleRunBenchmark}
              disabled={benchmarkStatus === 'running'}
              className="flex-grow sm:flex-none px-3 py-1.5 bg-[#1F242C] hover:bg-[#161B22] border border-[#30363D] text-white font-mono text-xs font-bold rounded cursor-pointer transition-all disabled:opacity-40"
            >
              {benchmarkStatus === 'running' ? (
                <span className="flex items-center gap-1">
                  <RefreshCw className="w-3 h-3 animate-spin text-sky-400" /> EXECUTING Contiguous CPU CACHE ITERATION...
                </span>
              ) : "RUN COMPILABLE VECTOR BENCHMARK"}
            </button>
            
            {benchmarkStatus === 'completed' && (
              <button 
                onClick={() => { setBenchmarkStatus('idle'); setBenchmarkResult(null); }}
                className="text-[11px] text-[#8B949E] hover:text-[#E0E0E0] hover:underline font-mono cursor-pointer"
              >
                Reset
              </button>
            )}
          </div>

          <div className="mt-3.5 bg-[#0D1117]/50 p-2.5 border border-[#2D3139] rounded text-[10px] font-mono text-[#8B949E] leading-normal">
            <span className="text-[9px] font-bold text-sky-400 block mb-0.5">PRO-ENGINEER INSIGHT:</span>
            Python loops face memory indirection overhead because lists of floats are arrayed pointer pointers. A contiguous C++ <span className="text-sky-300">std::deque</span> loads elements inside sequential hardware registers dynamically, executing calculations in minimal nanosecond durations.
          </div>
        </div>

        {/* Right: PostgreSQL Query plan optimization simulator */}
        <div className="lg:col-span-6 bg-[#161B22] rounded border border-[#2D3139] p-4 shadow flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-center border-b border-[#2D3139] pb-2 mb-3">
              <div className="flex items-center gap-1.5">
                <Database className="w-3.5 h-3.5 text-sky-400" />
                <span className="text-xs font-bold text-white tracking-tight uppercase">PostgreSQL Plan Analyzer (5M Records)</span>
              </div>
              <span className="text-[9px] uppercase font-mono px-2 py-0.5 bg-sky-950/50 text-indigo-400 rounded border border-indigo-900/40 font-bold">Query Analyzer</span>
            </div>

            <p className="text-[11px] text-[#8B949E] leading-normal mb-3">
              Run database query statements against our partitioned database containing 5,000,000 logs. Visually inspect execution indices and compare plans to prevent sequential table scans!
            </p>

            {/* Select query type */}
            <div className="grid grid-cols-3 gap-2 mb-3 font-mono text-[9px]" id="query_select_buttons">
              <button 
                onClick={() => setSelectedDbQuery('unindexed')}
                className={`p-2 rounded border text-left transition-all cursor-pointer ${
                  selectedDbQuery === 'unindexed' 
                    ? "bg-[#F85149]/10 border-[#F85149] text-[#F85149]"
                    : "bg-[#0D1117] border-[#2D3139] hover:border-[#30363D] text-[#8B949E] hover:text-[#E0E0E0]"
                }`}
              >
                <div className="font-bold">UNINDEXED IP SEARCH</div>
                <div className="text-[8px] text-[#8B949E] mt-0.5">Parallel Seq Scan</div>
              </button>

              <button 
                onClick={() => setSelectedDbQuery('composite')}
                className={`p-2 rounded border text-left transition-all cursor-pointer ${
                  selectedDbQuery === 'composite' 
                    ? "bg-[#F27D26]/10 border-[#F27D26] text-[#F27D26]"
                    : "bg-[#0D1117] border-[#2D3139] hover:border-[#30363D] text-[#8B949E] hover:text-[#E0E0E0]"
                }`}
              >
                <div className="font-bold">COMPOSITE TIME INDEX</div>
                <div className="text-[8px] text-[#8B949E] mt-0.5">Index Backward</div>
              </button>

              <button 
                onClick={() => setSelectedDbQuery('partial')}
                className={`p-2 rounded border text-left transition-all cursor-pointer ${
                  selectedDbQuery === 'partial' 
                    ? "bg-[#3FB950]/10 border-[#3FB950] text-[#3FB950]"
                    : "bg-[#0D1117] border-[#2D3139] hover:border-[#30363D] text-[#8B949E] hover:text-[#E0E0E0]"
                }`}
              >
                <div className="font-bold">PARTIAL STATUS INDEX</div>
                <div className="text-[8px] text-[#8B949E] mt-0.5">Index-Only Scan</div>
              </button>
            </div>

            <button
              onClick={handleRunQuery}
              disabled={isQuerying}
              className="w-full py-1.5 bg-[#1F242C] hover:bg-[#161B22] text-white font-mono text-xs font-bold rounded border border-[#30363D] cursor-pointer transition-all"
            >
              {isQuerying ? "SIMULATING TRANSACTIONAL QUERY PLAN ANALYSIS..." : "EXECUTE EXPLAIN ANALYZE"}
            </button>
          </div>

          <div className="mt-3 flex-grow">
            <span className="text-[9px] text-[#8B949E] uppercase font-mono font-bold block mb-1">PostgreSQL EXPLAIN ANALYZE Terminal:</span>
            <div className="bg-[#0D1117] rounded border border-[#2D3139] font-mono text-[10px] p-2.5 text-[#3FB950] overflow-x-auto whitespace-pre leading-relaxed max-h-44 h-44 overflow-y-auto font-medium shadow-inner font-sans">
              {explainOutput ? (
                explainOutput
              ) : isQuerying ? (
                <div className="flex flex-col items-center justify-center h-full text-[#8B949E] gap-2">
                  <RefreshCw className="w-4 h-4 animate-spin text-[#F27D26]" />
                  <span>Computing schema cost projections...</span>
                </div>
              ) : (
                <div className="flex items-center justify-center h-full text-[#8B949E]">
                  Select a telemetry query and execute to inspect index pathing cost profiles.
                </div>
              )}
            </div>
          </div>
        </div>

      </div>

    </div>
  );
};
