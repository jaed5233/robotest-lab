import React from 'react';
import { X, Monitor } from 'lucide-react';

/**
 * Enlarged Display Viewer modal for Display-type components:
 * - I2C LCD 16x2 (shows live 16x2 character matrix from Serial/simulation)
 * - 7-Segment Display (shows large glowing segments driven by digitalOut)
 */
export default function DisplayZoomModal({ displayComp, simState, serialLogs, onClose }) {
  if (!displayComp) return null;

  const isRunning = Boolean(simState?.running);
  const lines = (serialLogs || '')
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);
  const latestLine = lines[lines.length - 1] || '';

  const lcdLine1 = isRunning
    ? (lines.find((l) => /line\s*1|ready|hello/i.test(l)) || 'RoboTest Lab    ').slice(0, 16)
    : 'RoboTest Lab    ';
  const lcdLine2 = isRunning
    ? (latestLine || 'Running...      ').slice(0, 16)
    : 'Press Run & Test';

  // 7-segment live pin states (pins 2, 3, 4 or any active digitalOut)
  const segA = isRunning && (Boolean(simState?.digitalOut?.[2]) || Boolean(simState?.digitalOut?.[13]));
  const segB = isRunning && Boolean(simState?.digitalOut?.[3]);
  const segC = isRunning && Boolean(simState?.digitalOut?.[4]);
  const segD = isRunning && Boolean(simState?.digitalOut?.[5]);
  const segE = isRunning && Boolean(simState?.digitalOut?.[6]);
  const segF = isRunning && Boolean(simState?.digitalOut?.[7]);
  const segG = isRunning && Boolean(simState?.digitalOut?.[8]);

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-slate-900 border-2 border-amber-400/60 rounded-2xl shadow-2xl max-w-lg w-full p-5 flex flex-col gap-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <Monitor className="w-5 h-5 text-amber-300" />
            <div>
              <h3 className="text-sm font-bold text-white">
                {displayComp.label} — বড় ডিসপ্লে ভিউ
              </h3>
              <p className="text-[11px] text-slate-400">
                {isRunning ? '● লাইভ সিমুলেশন চলছে' : 'বন্ধ (Run & Test চাপুন)'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* ── ENLARGED I2C LCD 16x2 ── */}
        {displayComp.type === 'I2C LCD 16x2' && (
          <div className="bg-[#0f3d1e] border-4 border-slate-800 rounded-xl p-4 shadow-inner">
            <div className="bg-[#84cc16] border-2 border-[#365314] rounded-lg px-4 py-4 font-mono text-[#14532d] shadow-inner">
              <div className="text-xl md:text-2xl font-bold tracking-[0.18em] whitespace-pre leading-relaxed">
                {lcdLine1.padEnd(16, ' ')}
              </div>
              <div className="text-xl md:text-2xl font-bold tracking-[0.18em] whitespace-pre leading-relaxed mt-1">
                {lcdLine2.padEnd(16, ' ')}
              </div>
            </div>
            <div className="flex items-center justify-between mt-3 text-[11px] text-emerald-200/80 font-mono">
              <span>I2C Addr: 0x27</span>
              <span>SDA: A4 • SCL: A5 • 5V</span>
            </div>
          </div>
        )}

        {/* ── ENLARGED 7-SEGMENT DISPLAY ── */}
        {displayComp.type === '7-Segment Display' && (
          <div className="bg-slate-950 border-2 border-slate-800 rounded-xl p-6 flex flex-col items-center gap-3">
            <svg viewBox="0 0 120 180" className="w-40 h-56">
              {/* Segment A */}
              <polygon points="25,15 95,15 85,27 35,27" fill={segA ? '#ef4444' : '#1e293b'} />
              {/* Segment B */}
              <polygon points="98,18 108,28 104,82 94,88 88,78 92,28" fill={segB ? '#ef4444' : '#1e293b'} />
              {/* Segment C */}
              <polygon points="94,94 104,100 100,154 90,164 84,152 88,102" fill={segC ? '#ef4444' : '#1e293b'} />
              {/* Segment D */}
              <polygon points="25,165 85,165 75,153 35,153" fill={segD ? '#ef4444' : '#1e293b'} />
              {/* Segment E */}
              <polygon points="22,94 32,102 28,152 18,162 14,152 18,100" fill={segE ? '#ef4444' : '#1e293b'} />
              {/* Segment F */}
              <polygon points="26,18 36,28 32,78 22,88 18,82 22,28" fill={segF ? '#ef4444' : '#1e293b'} />
              {/* Segment G */}
              <polygon points="26,88 88,88 94,92 88,96 26,96 20,92" fill={segG ? '#ef4444' : '#1e293b'} />
              {/* DP */}
              <circle cx="110" cy="160" r="6" fill={isRunning ? '#ef4444' : '#1e293b'} />
            </svg>
            <div className="flex gap-2 text-xs font-mono">
              <span className={segA ? 'text-rose-400 font-bold' : 'text-slate-500'}>A:{segA ? 'ON' : 'OFF'}</span>
              <span className={segB ? 'text-rose-400 font-bold' : 'text-slate-500'}>B:{segB ? 'ON' : 'OFF'}</span>
              <span className={segC ? 'text-rose-400 font-bold' : 'text-slate-500'}>C:{segC ? 'ON' : 'OFF'}</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
