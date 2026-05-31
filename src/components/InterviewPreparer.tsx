import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { HelpCircle, ChevronDown, ChevronUp, BookOpen, AlertCircle, Award, Star, Settings } from 'lucide-react';
import { INTERVIEW_GUIDE } from '../data/interviewGuide';

export const InterviewPreparer: React.FC = () => {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [expandedIndex, setExpandedIndex] = useState<number | null>(0);
  const [activeStrategy, setActiveStrategy] = useState<string | null>(null);

  // List of extra design challenge cards
  const DESIGN_CHALLENGES = [
    {
      id: "bulk_load",
      title: "Write Amplification & Batch Commits",
      scenario: "During active DDoS storms, the pipeline experiences a rush of 200,000 events/minute, creating extreme lock contention and write log bottlenecks on the single-node PostgreSQL database.",
      resolution: "Buffer transaction batches on worker states. Instead of individual immediate INSERT blocks, workers utilize Python deque buffers to aggregate logs for 200ms or 500 items, committing them in optimized transactions via raw SQL COPY commands. Reduces transaction logs overhead by 12x."
    },
    {
      id: "cache_warm",
      title: "Cache Warming & Cold Start Latency",
      scenario: "When worker autoscalers boot 10 new instances during traffic spikes, initial sliding window calculation latencies spike because the C++ circular queues are empty, leading to temporary z-score evaluation blindness.",
      resolution: "Implement pre-warm routines. Before joining the live consumer pool, newly registered workers query historical events from PostgreSQL's active partition spanning the previous 5 minutes. The buffer is hydrated with historical datasets prior to initiating live XREADGROUP consumption, securing statistical consistency from millisecond-one."
    },
    {
      id: "backpressure",
      title: "Active Backpressure & Slow-Consumers",
      scenario: "Under extreme loads, if our PostgreSQL database experiences disk block flushing locks, workers take longer to acknowledge stream items. How do we prevent memory pooling exhaustion?",
      resolution: "Configure active backpressure on the Edge Ingestion layer. By checking the stream depth via XLEN, the FastAPI rate limiter dynamically tightens the leaky bucket capacity dynamically. This slows down client log acceptance at the threshold, giving PostgreSQL time to drain the active queues safely."
    }
  ];

  const categories = ['All', 'Distributed', 'Storage', 'Reliability', 'Performance'];

  const filteredQuestions = selectedCategory === 'All'
    ? INTERVIEW_GUIDE
    : INTERVIEW_GUIDE.filter(item => item.category === selectedCategory);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4" id="interview_preparer_root">
      
      {/* System Design Challenges Sandboxes Left */}
      <div className="lg:col-span-4 space-y-4">
        
        {/* Scenario simulator card */}
        <div className="bg-[#161B22] rounded border border-[#2D3139] p-4 shadow relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-[#F27D26]/5 rounded-full blur-2xl pointer-events-none" />

          <div className="flex items-center gap-1.5 mb-3 border-b border-[#2D3139] pb-2">
            <Settings className="w-4 h-4 text-indigo-400" />
            <span className="font-mono text-xs uppercase tracking-widest text-[#F27D26] font-bold">Design Challenges Sandbox</span>
          </div>

          <p className="text-[11px] text-[#8B949E] leading-relaxed mb-4 font-sans">
            Explore advanced distributed architecture trade-offs discussed during Staff and Bar-Raiser reviews at companies like Stripe, Amazon, and Datadog.
          </p>

          <div className="space-y-3">
            {DESIGN_CHALLENGES.map((challenge) => {
              const isOpen = activeStrategy === challenge.id;
              return (
                <div 
                  key={challenge.id}
                  className={`p-2.5 rounded border transition-all cursor-pointer ${
                    isOpen 
                      ? "bg-[#1F242C] border-indigo-700 text-slate-200" 
                      : "bg-[#0D1117] border-[#2D3139] hover:border-[#30363D] text-[#BEC5D0]"
                  }`}
                  onClick={() => setActiveStrategy(isOpen ? null : challenge.id)}
                >
                  <div className="flex justify-between items-center text-[11px] font-semibold">
                    <span className={isOpen ? "text-[#F27D26]" : ""}>{challenge.title}</span>
                    <span className="text-[8px] px-1.5 py-0.5 rounded bg-[#161B22] text-[#8B949E] border border-[#2D3139] uppercase font-mono font-bold">SYS CHALLENGE</span>
                  </div>
                  
                  <p className="text-[11px] leading-relaxed mt-1.5 text-[#8B949E] font-sans">
                    {challenge.scenario}
                  </p>

                  <AnimatePresence>
                    {isOpen && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="overflow-hidden mt-2.5 pt-2.5 border-t border-[#2D3139] text-[11px] leading-relaxed text-[#3FB950] font-mono"
                      >
                        <span className="block font-bold text-[8px] uppercase tracking-wider text-[#8B949E] mb-1">PRO-ENGINEER MITIGATION PLAN:</span>
                        {challenge.resolution}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>

        {/* Technical standards card */}
        <div className="bg-[#161B22] rounded border border-[#2D3139] p-4 shadow">
          <span className="font-mono text-[9px] text-[#8B949E] font-bold block mb-2 uppercase tracking-wide">SYSTEM STATISTICAL TARGETS</span>
          <div className="space-y-2 font-mono text-xs">
            <div className="p-2 rounded bg-[#0D1117] border border-[#2D3139] flex justify-between">
              <span className="text-[#8B949E]">P95 Ingest Delay</span>
              <span className="font-bold text-[#3FB950]">&lt; 14ms</span>
            </div>
            <div className="p-2 rounded bg-[#0D1117] border border-[#2D3139] flex justify-between">
              <span className="text-[#8B949E]">C++ Sliding Speedup</span>
              <span className="font-bold text-sky-400">37x Faster</span>
            </div>
            <div className="p-2 rounded bg-[#0D1117] border border-[#2D3139] flex justify-between">
              <span className="text-[#8B949E]">Transactional Capacity</span>
              <span className="font-bold text-[#F27D26]">20,000 msg/sec</span>
            </div>
          </div>
        </div>

      </div>

      {/* Structured Interview Guides Right */}
      <div className="lg:col-span-8 bg-[#161B22] rounded border border-[#2D3139] p-4 shadow flex flex-col justify-between">
        
        <div>
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#2D3139] pb-3 mb-3">
            <div className="flex items-center gap-1.5">
              <BookOpen className="w-4 h-4 text-[#F27D26]" />
              <div>
                <h3 className="text-sm font-bold text-white font-sans tracking-tight">System Design & QA Handbook</h3>
                <p className="text-[10px] text-[#8B949E]">Expert panel discussions compiled for technical assessments.</p>
              </div>
            </div>

            {/* Categorization filter */}
            <div className="flex flex-wrap gap-1 font-mono text-[9px] bg-[#0D1117] p-1 rounded border border-[#2D3139]">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-2 py-0.5 rounded transition-all cursor-pointer font-bold ${
                    selectedCategory === cat
                      ? "bg-[#F27D26] text-white"
                      : "text-[#8B949E] hover:text-[#E0E0E0]"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Collapsible QA modules */}
          <div className="space-y-3">
            {filteredQuestions.map((qa, index) => {
              const isExpanded = expandedIndex === index;
              return (
                <div 
                  key={qa.question + index}
                  className="rounded border border-[#2D3139] bg-[#0D1117] overflow-hidden transition-all"
                >
                  {/* Header click bar */}
                  <div 
                    onClick={() => setExpandedIndex(isExpanded ? null : index)}
                    className="flex justify-between items-center p-3 cursor-pointer hover:bg-[#161B22]/50 select-none transition-colors"
                  >
                    <div className="space-y-1 pr-4">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-[8px] bg-[#161B22] text-[#F27D26] border border-[#F27D26]/20 px-1.5 py-0.5 rounded font-bold font-mono">
                          {qa.category.toUpperCase()}
                        </span>
                        
                        {/* Seniority badge */}
                        <span className="text-[8px] bg-indigo-950/40 text-indigo-300 border border-indigo-900/45 px-1.5 py-0.5 rounded font-bold font-mono flex items-center gap-1">
                          <Award className="w-2.5 h-2.5 text-indigo-400" /> {qa.level}
                        </span>
                      </div>
                      
                      <h4 className="text-xs font-bold text-white tracking-tight">
                        {qa.question}
                      </h4>
                    </div>

                    <div className="text-slate-500 shrink-0">
                      {isExpanded ? <ChevronUp className="w-3.5 h-3.5 text-[#F27D26]" /> : <ChevronDown className="w-3.5 h-3.5" />}
                    </div>
                  </div>

                  {/* Body expanded text */}
                  <AnimatePresence>
                    {isExpanded && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="overflow-hidden"
                      >
                        <div className="p-3 border-t border-[#2D3139] bg-[#161B22]/30 text-[11px] text-[#BEC5D0] leading-relaxed font-sans space-y-3">
                          <p className="text-xs font-semibold text-white font-sans border-b border-[#2D3139] pb-1.5 flex items-center gap-1">
                            <Star className="w-3.5 h-3.5 text-[#F27D26]" /> Core Architecture Insight: {qa.answerTitle}
                          </p>
                          
                          <div className="whitespace-pre-line font-medium leading-relaxed font-sans prose prose-invert text-[#BEC5D0]">
                            {qa.answerMarkdown}
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>

        {/* Bottom bar indicator */}
        <div className="mt-6 border-t border-[#2D3139] pt-3 flex gap-2 items-center text-[10px] text-[#8B949E] bg-[#0D1117]/50 p-2.5 rounded border border-[#2D3139]">
          <AlertCircle className="w-3.5 h-3.5 text-[#F27D26] shrink-0 mt-0.5" />
          <p className="font-sans leading-relaxed">
            <span className="font-bold text-[#F27D26]">Interview Target:</span> Use these structured breakdowns to frame architectural conversations around message visibility guarantees, caching optimizations, partition mechanics, and storage bottlenecks. Keep responses structured around **Profile, Constraint, Design, Trade-off**.
          </p>
        </div>

      </div>

    </div>
  );
};
