import React from 'react';
import { Play, Loader2, AlertTriangle, Cpu, HardDrive } from 'lucide-react';

export default function Console({ stdin, setStdin, outputDetails, isRunning, handleTriggerExecution }) {
  return (
    <div className="flex flex-col h-full bg-[#181825] border border-[#313244] rounded-lg overflow-hidden font-mono">
      <div className="flex items-center justify-between px-4 py-2 bg-[#11111b] border-b border-[#313244]">
        <span className="text-xs font-semibold text-[#cdd6f4]">EXECUTION_IO_PANEL</span>
        <button
          onClick={handleTriggerExecution}
          disabled={isRunning}
          className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 disabled:bg-emerald-800/40 text-white font-semibold text-xs px-4 py-1.5 rounded transition shadow-md disabled:cursor-not-allowed"
        >
          {isRunning ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Play className="w-3.5 h-3.5 fill-current" />}
          {isRunning ? 'EXECUTING...' : 'RUN CODE'}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 flex-grow h-full divide-y md:divide-y-0 md:divide-x divide-[#313244]">
        {/* Standard Input Segment */}
        <div className="flex flex-col p-3">
          <label className="text-[11px] uppercase font-bold text-[#a6adc8] mb-1">Standard Input (stdin)</label>
          <textarea
            value={stdin}
            onChange={(e) => setStdin(e.target.value)}
            placeholder="Provide parameters to pipe into stdin during runtime execution..."
            className="w-full flex-grow p-2.5 bg-[#1e1e2e] text-[#cdd6f4] border border-[#45475a] rounded text-xs focus:outline-none focus:border-blue-500 resize-none min-h-[100px]"
          />
        </div>

        {/* Console Standard Output Console Segment */}
        <div className="flex flex-col p-3 bg-[#11111b]/50">
          <label className="text-[11px] uppercase font-bold text-[#a6adc8] mb-1">Standard Output (stdout)</label>
          <div className="w-full flex-grow p-2.5 bg-[#1e1e2e] border border-[#45475a] rounded text-xs text-[#cdd6f4] overflow-y-auto font-mono min-h-[120px] max-h-[250px] md:max-h-none">
            {isRunning && (
              <div className="flex items-center gap-2 text-[#a6adc8] animate-pulse">
                <Loader2 className="w-4 h-4 animate-spin text-blue-400" />
                <span>Synchronizing execution pipeline arrays...</span>
              </div>
            )}
            
            {!isRunning && !outputDetails && (
              <span className="text-[#585b70] italic">Console runtime inactive. Awaiting code execution pipeline dispatch...</span>
            )}

            {!isRunning && outputDetails && (
              <div className="space-y-2">
                {/* Compile Diagnostics Checks */}
                {outputDetails.compileOutput && (
                  <div className="p-2 bg-amber-950/40 border border-amber-800 text-amber-300 rounded text-[11px] whitespace-pre-wrap">
                    <div className="flex items-center gap-1 font-bold mb-1"><AlertTriangle className="w-3 h-3"/> COMPILER_DIAGNOSTICS:</div>
                    {outputDetails.compileOutput}
                  </div>
                )}
                
                {/* Runtime System Error Reports */}
                {outputDetails.stderr && (
                  <div className="p-2 bg-red-950/40 border border-red-800 text-red-400 rounded text-[11px] whitespace-pre-wrap">
                    <div className="flex items-center gap-1 font-bold mb-1"><AlertTriangle className="w-3 h-3"/> RUNTIME_EXCEPTION_STDERR:</div>
                    {outputDetails.stderr}
                  </div>
                )}

                {/* Standard Process Log Returns */}
                {outputDetails.stdout && (
                  <pre className="text-emerald-400 whitespace-pre-wrap font-mono bg-[#11111b] p-2 rounded border border-[#313244]">{outputDetails.stdout}</pre>
                )}

                {/* Zero Output Normal Termination Fallback */}
                {!outputDetails.stdout && !outputDetails.stderr && !outputDetails.compileOutput && (
                  <div className="text-gray-400 italic font-mono">Process terminated with exit code 0 (No standard output captured).</div>
                )}
              </div>
            )}
          </div>

          {/* Core Telemetry Performance Readout Metrics HUD */}
          {outputDetails && !isRunning && (
            <div className="flex flex-wrap gap-4 mt-2 px-1 text-[11px] text-[#bac2de] border-t border-[#313244]/40 pt-2">
              <span className="flex items-center gap-1">
                Verdict: <b className={outputDetails.verdict === 'Accepted' ? 'text-emerald-400' : 'text-amber-400'}>{outputDetails.verdict}</b>
              </span>
              <span className="flex items-center gap-1">
                <Cpu className="w-3 h-3 text-blue-400"/> Time: <b>{outputDetails.time}s</b>
              </span>
              <span className="flex items-center gap-1">
                <HardDrive className="w-3 h-3 text-purple-400"/> Memory: <b>{outputDetails.memory} KB</b>
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}