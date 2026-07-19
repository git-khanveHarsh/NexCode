import React from 'react';
import { History, FileCode, ChevronRight } from 'lucide-react';

export default function HistoryPanel({ records, handleRestoreSubmission }) {
  return (
    <div className="flex flex-col h-full bg-[#181825] border border-[#313244] rounded-lg overflow-hidden font-mono text-xs">
      <div className="flex items-center gap-2 px-4 py-3 bg-[#11111b] border-b border-[#313244]">
        <History className="w-4 h-4 text-blue-400" />
        <span className="font-semibold text-[#cdd6f4]">SUBMISSION_LOGS_HISTORY</span>
      </div>
      <div className="flex-grow overflow-y-auto divide-y divide-[#313244] max-h-[300px] lg:max-h-none">
        {records.length === 0 ? (
          <div className="p-4 text-[#585b70] text-center italic">No prior compilation state payloads identified in this local trace session.</div>
        ) : (
          records.map((record) => (
            <div
              key={record._id || record.timestamp}
              onClick={() => handleRestoreSubmission(record)}
              className="p-3 hover:bg-[#1e1e2e] cursor-pointer group transition flex items-center justify-between"
            >
              <div className="space-y-1 flex-grow pr-2 truncate">
                <div className="flex items-center gap-2">
                  <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-[#313244] text-[#cdd6f4] uppercase">
                    {record.language}
                  </span>
                  <span className={`text-[11px] font-semibold ${record.verdict === 'Accepted' ? 'text-emerald-400' : 'text-rose-400'}`}>
                    {record.verdict}
                  </span>
                </div>
                <div className="text-[11px] text-[#9399b2] truncate flex items-center gap-1">
                  <FileCode className="w-3 h-3 text-[#585b70]" />
                  <span>{record.code ? record.code.slice(0, 35).replace(/\n/g, ' ') : ''}...</span>
                </div>
                <div className="text-[9px] text-[#585b70]">
                  {new Date(record.timestamp).toLocaleTimeString()}
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-[#585b70] group-hover:text-blue-400 transition transform group-hover:translate-x-0.5" />
            </div>
          ))
        )}
      </div>
    </div>
  );
}