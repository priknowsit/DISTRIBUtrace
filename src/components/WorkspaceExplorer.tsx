import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Folder, File, Code, Copy, Check, Terminal, ExternalLink, Key, HelpCircle } from 'lucide-react';
import { PRODUCTION_CODEBASE } from '../data/codebase';
import { CodeFile } from '../types';

export const WorkspaceExplorer: React.FC = () => {
  const [selectedFile, setSelectedFile] = useState<CodeFile>(PRODUCTION_CODEBASE[0]);
  const [copied, setCopied] = useState<boolean>(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(selectedFile.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Groups files into a folder structure dynamically for visual explorer
  const folders: Record<string, CodeFile[]> = {};
  PRODUCTION_CODEBASE.forEach((file) => {
    const parts = file.path.split('/');
    const folderName = parts.length > 1 ? parts[0] : 'root';
    if (!folders[folderName]) {
      folders[folderName] = [];
    }
    folders[folderName].push(file);
  });

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4" id="workspace_explorer_root">
      
      {/* File Tree Hierarchy Left */}
      <div className="lg:col-span-4 bg-[#161B22] rounded border border-[#2D3139] p-4 shadow flex flex-col font-mono text-xs">
        <div className="flex items-center gap-2 mb-3 border-b border-[#2D3139] pb-2">
          <Terminal className="w-4 h-4 text-[#F27D26]" />
          <span className="font-bold text-white uppercase tracking-wider text-xs">DISTRIBUTED_PROJECT_TREE</span>
        </div>

        {/* Dynamic folders */}
        <div className="space-y-3 overflow-y-auto max-h-[500px] pr-1.5">
          {Object.entries(folders).map(([folderName, files]) => (
            <div key={folderName}>
              <div className="flex items-center gap-1.5 text-[#8B949E] font-bold mb-1.5">
                <Folder className="w-3.5 h-3.5 text-[#F27D26] shrink-0" />
                <span className="truncate">{folderName === 'root' ? '/' : `${folderName}/`}</span>
              </div>
              
              <div className="pl-3 space-y-0.5">
                {files.map((file) => {
                  const isSelected = selectedFile.path === file.path;
                  return (
                    <div
                      key={file.path}
                      onClick={() => {
                        setSelectedFile(file);
                        setCopied(false);
                      }}
                      className={`group flex items-center justify-between p-1.5 rounded cursor-pointer transition-all ${
                        isSelected 
                          ? "bg-[#1F242C] text-[#F27D26] border-l-2 border-[#F27D26]"
                          : "text-[#8B949E] hover:bg-[#1F242C]/50 hover:text-[#E0E0E0]"
                      }`}
                    >
                      <div className="flex items-center gap-1.5 truncate">
                        <File className={`w-3 h-3 shrink-0 ${isSelected ? 'text-[#F27D26]' : 'text-[#8B949E]'}`} />
                        <span className="truncate text-[11px] font-mono">{file.name}</span>
                      </div>
                      
                      <span className="hidden group-hover:inline-block text-[8px] bg-[#0D1117] text-[#8B949E] px-1 py-0.5 rounded border border-[#2D3139] uppercase">
                        {file.language}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        <div className="mt-6 border-t border-[#2D3139] pt-3 text-[10px] text-[#8B949E] leading-relaxed font-sans">
          <span className="font-bold text-[#F27D26] font-mono block mb-1">Architecture Reference:</span>
          All codebase templates use absolute industry constructs. The FastAPI, Python streams, and Pybind11 layouts represent actual production-ready configurations suitable for technical reviews.
        </div>
      </div>

      {/* Code Editor Window Right */}
      <div className="lg:col-span-8 bg-[#161B22] rounded border border-[#2D3139] shadow flex flex-col justify-between overflow-hidden">
        
        {/* Editor tab top bar */}
        <div className="flex justify-between items-center bg-[#0D1117] px-4 py-2 border-b border-[#2D3139] font-mono text-xs">
          <div className="flex items-center gap-1.5">
            <Code className="w-3.5 h-3.5 text-sky-400" />
            <span className="text-[#8B949E] font-bold text-[11px]">{selectedFile.path}</span>
            <span className="text-[#2D3139]">|</span>
            <span className="text-sky-400 capitalize text-[10px] font-medium">{selectedFile.language} Source File</span>
          </div>

          <button
            onClick={handleCopy}
            className="flex items-center gap-1 bg-[#161B22] border border-[#2D3139] hover:border-[#30363D] text-[#BEC5D0] hover:text-white px-2 py-1 rounded text-[10px] transition-colors cursor-pointer"
          >
            {copied ? <Check className="w-3 h-3 text-[#3FB950]" /> : <Copy className="w-3 h-3" />}
            {copied ? "COPIED" : "COPY CODE"}
          </button>
        </div>

        {/* Code Content Window with customized syntax colors */}
        <div className="flex-grow bg-[#0D1117]/80 p-4 font-mono text-[11px] overflow-auto max-h-[450px] h-[450px] leading-relaxed shadow-inner">
          <pre className="text-[#E0E0E0]">
            <code>
              {selectedFile.content.split('\n').map((line, idx) => {
                // VERY basic tokenized visual coloring representing high-level code highlights in an elite developer view
                let classes = "text-[#BEC5D0]";
                
                if (line.trim().startsWith('#') || line.trim().startsWith('//') || line.trim().startsWith('--')) {
                  classes = "text-slate-500 italic"; // Comments
                } else if (line.includes('def ') || line.includes('class ') || line.includes('PYBIND11_MODULE') || line.includes('CREATE TABLE')) {
                  classes = "text-[#3FB950] font-bold"; // Declarations
                } else if (line.includes('import ') || line.includes('from ') || line.includes('#include') || line.includes('using namespace')) {
                  classes = "text-teal-400"; // Imports
                } else if (line.includes('return ') || line.includes('raise ') || line.includes('yield ')) {
                  classes = "text-[#F85149]"; // Flows
                }

                return (
                  <div key={idx} className="flex hover:bg-[#1F242C]/40 py-[0.5px]">
                    <span className="w-8 text-[#2D3139] select-none text-right pr-3 font-mono text-[10px]">{idx + 1}</span>
                    <span className={classes}>{line}</span>
                  </div>
                );
              })}
            </code>
          </pre>
        </div>

        {/* File explanation description at footer */}
        <div className="bg-[#161B22] p-4 border-t border-[#2D3139] font-sans">
          <div className="flex gap-2 items-start">
            <HelpCircle className="w-4 h-4 text-[#F27D26] shrink-0 mt-0.5" />
            <div>
              <h4 className="text-[10px] uppercase font-mono font-bold tracking-wider text-[#8B949E] mb-1">Engineering Intent & Code Mechanics:</h4>
              <p className="text-xs text-[#BEC5D0] leading-relaxed">
                {selectedFile.explanation}
              </p>
            </div>
          </div>
        </div>

      </div>

    </div>
  );
};
