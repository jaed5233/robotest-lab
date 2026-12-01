import React from 'react';
import { CheckCircle2, AlertTriangle, XCircle, Terminal, FileCheck2, ShieldAlert } from 'lucide-react';

export default function ReportAndChecks({
  activeTab,
  onTabChange,
  validation,
  serialLogs,
  onClearSerial,
}) {
  const { score, validationMessages, connectionMessages, reportItems, solutions } = validation;
  const allMessages = [...validationMessages, ...connectionMessages];
  const issueCount = allMessages.filter((m) => m.level !== 'pass').length;

  const scoreColor = score >= 80 ? 'text-emerald-400' : score >= 50 ? 'text-amber-300' : 'text-rose-400';
  const barColor = score >= 80 ? 'bg-emerald-500' : score >= 50 ? 'bg-amber-400' : 'bg-rose-500';

  return (
    <div className="bg-slate-900/90 border border-slate-800 rounded-xl overflow-hidden flex flex-col flex-1 min-h-[230px]">
      {/* Inspector Tabs */}
      <div className="flex items-center justify-between border-b border-slate-800 bg-slate-950/60 px-2 pt-2">
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => onTabChange('checks')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-t-lg border-b-2 transition cursor-pointer ${
              activeTab === 'checks'
                ? 'border-amber-400 text-amber-300 bg-slate-900'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <ShieldAlert className="w-3.5 h-3.5" />
            ভ্যালিডেশন ও কানেকশন
            {issueCount > 0 && (
              <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-rose-500/20 text-rose-300 border border-rose-500/40">
                {issueCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => onTabChange('report')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-t-lg border-b-2 transition cursor-pointer ${
              activeTab === 'report'
                ? 'border-amber-400 text-amber-300 bg-slate-900'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <FileCheck2 className="w-3.5 h-3.5" />
            টেস্ট রিপোর্ট ({score}/100)
          </button>

          <button
            type="button"
            onClick={() => onTabChange('serial')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-t-lg border-b-2 transition cursor-pointer ${
              activeTab === 'serial'
                ? 'border-amber-400 text-amber-300 bg-slate-900'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Terminal className="w-3.5 h-3.5" />
            Serial Monitor
            {serialLogs.length > 0 && (
              <span className="w-2 h-2 rounded-full bg-emerald-400" />
            )}
          </button>
        </div>

        {activeTab === 'serial' && (
          <button
            type="button"
            onClick={onClearSerial}
            className="text-[11px] text-slate-400 hover:text-white px-2 py-1 cursor-pointer"
          >
            মুছুন
          </button>
        )}
      </div>

      {/* Tab Content */}
      <div className="p-3 overflow-auto flex-1 max-h-60">
        {activeTab === 'checks' && (
          <div className="space-y-1.5 text-xs">
            {allMessages.length === 0 ? (
              <div className="flex items-center gap-2 text-emerald-400">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>কোড ও কানেকশনে কোনো ত্রুটি পাওয়া যায়নি।</span>
              </div>
            ) : (
              allMessages.map((m, idx) => (
                <div
                  key={idx}
                  className={`flex items-start gap-2 p-2 rounded-lg border ${
                    m.level === 'fail'
                      ? 'bg-rose-950/30 border-rose-800/50 text-rose-300'
                      : m.level === 'warning'
                        ? 'bg-amber-950/30 border-amber-800/50 text-amber-200'
                        : 'bg-emerald-950/30 border-emerald-800/50 text-emerald-300'
                  }`}
                >
                  {m.level === 'fail' ? (
                    <XCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-400" />
                  ) : m.level === 'warning' ? (
                    <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-300" />
                  ) : (
                    <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-400" />
                  )}
                  <span>{m.text}</span>
                </div>
              ))
            )}
          </div>
        )}

        {activeTab === 'report' && (
          <div className="space-y-3 text-xs">
            <div className="flex items-center justify-between">
              <span className={`text-base font-bold ${scoreColor}`}>স্কোর: {score}/100</span>
              <span className="text-slate-400">
                {score === 100 ? 'সব পরীক্ষা উত্তীর্ণ ✅' : 'সমাধানগুলো অনুসরণ করুন'}
              </span>
            </div>
            <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
              <div className={`h-full ${barColor} transition-all duration-300`} style={{ width: `${score}%` }} />
            </div>

            <div>
              <div className="font-semibold text-slate-300 mb-1">পরীক্ষার ফলাফল:</div>
              <ul className="divide-y divide-slate-800/70">
                {reportItems.map((item, idx) => (
                  <li key={idx} className="py-1.5 flex items-center justify-between gap-2">
                    <div>
                      <span className="font-medium text-slate-200">{item.label}: </span>
                      <span className="text-slate-400">{item.detail}</span>
                    </div>
                    <span
                      className={`px-1.5 py-0.5 rounded text-[10px] font-semibold border shrink-0 ${
                        item.status === 'PASS'
                          ? 'bg-emerald-950 text-emerald-300 border-emerald-700/60'
                          : item.status === 'WARNING'
                            ? 'bg-amber-950 text-amber-300 border-amber-700/60'
                            : 'bg-rose-950 text-rose-300 border-rose-700/60'
                      }`}
                    >
                      {item.status}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <div className="font-semibold text-slate-300 mb-1">সরাসরি সমাধান:</div>
              <ul className="space-y-1">
                {solutions.length === 0 ? (
                  <li className="text-emerald-300">• কোনো সমাধানের প্রয়োজন নেই — হার্ডওয়্যার ও কোড প্রস্তুত!</li>
                ) : (
                  solutions.map((s, idx) => (
                    <li key={idx} className="text-amber-200">• {s}</li>
                  ))
                )}
              </ul>
            </div>
          </div>
        )}

        {activeTab === 'serial' && (
          <pre className="bg-black/90 border border-slate-800 rounded-lg p-2.5 text-emerald-400 font-mono text-xs min-h-[160px] max-h-48 overflow-auto whitespace-pre-wrap">
            {serialLogs || 'Serial Monitor (9600 baud) প্রস্তুত... কোডে Serial.println() চালালে আউটপুট এখানে আসবে।'}
          </pre>
        )}
      </div>
    </div>
  );
}
