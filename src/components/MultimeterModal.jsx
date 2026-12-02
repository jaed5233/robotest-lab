import React, { useEffect, useMemo, useRef, useState } from 'react';
import { X, Activity, Gauge, Zap, Pause, Play, RotateCcw, Radio } from 'lucide-react';
import { BOARD_SPECS } from '../engine/boards';

function buildPinOptions(board, customBoardSpec) {
  const spec = customBoardSpec || BOARD_SPECS[board] || BOARD_SPECS.uno;
  const maxV = parseFloat(spec.voltage) || 5;
  const list = [];
  const seen = new Set();

  const pushUnique = (opt) => {
    if (seen.has(opt.id)) return;
    seen.add(opt.id);
    list.push(opt);
  };

  // Power rails first
  pushUnique({ id: 'ARD_5V', label: '5V (VCC)', num: null, power: '5V', voltage: 5.0 });
  pushUnique({ id: 'ARD_3.3V', label: '3.3V', num: null, power: '3.3V', voltage: 3.3 });
  pushUnique({ id: 'ARD_GND', label: 'GND (0V)', num: null, power: 'GND', voltage: 0.0 });

  (spec.topPins || []).forEach((p) => {
    const id = `ARD_PIN_${p.label}`;
    pushUnique({ id, label: p.label, num: p.num, kind: 'digital', maxV });
  });

  (spec.bottomPins || []).forEach((p) => {
    if (p.power) return;
    const id = `ARD_PIN_${p.label}`;
    pushUnique({ id, label: p.label, num: p.num, kind: 'analog', maxV });
  });

  return { list, maxV, boardName: spec.name };
}

function samplePinReading(pinOpt, simState, maxV) {
  if (!pinOpt) return { voltage: 0, duty: 0, mode: 'LOW', isPwm: false };
  if (pinOpt.power === '5V') return { voltage: 5.0, duty: 100, mode: '5V RAIL', isPwm: false };
  if (pinOpt.power === '3.3V') return { voltage: 3.3, duty: 100, mode: '3.3V RAIL', isPwm: false };
  if (pinOpt.power === 'GND') return { voltage: 0.0, duty: 0, mode: 'GND', isPwm: false };

  const num = pinOpt.num;
  const pwm = simState?.pwmOut?.[num];
  if (pwm !== undefined && pwm > 0) {
    const duty = Math.round((pwm / 255) * 100);
    return { voltage: Number(((pwm / 255) * maxV).toFixed(2)), duty, mode: `PWM (${duty}%)`, isPwm: true };
  }

  const dig = simState?.digitalOut?.[num];
  if (dig) {
    return { voltage: maxV, duty: 100, mode: 'HIGH', isPwm: false };
  }

  const buzzer = simState?.buzzerFreqs?.[num];
  if (buzzer && buzzer > 0) {
    return { voltage: Number((maxV * 0.5).toFixed(2)), duty: 50, mode: `TONE ${buzzer}Hz`, isPwm: true, freq: buzzer };
  }

  const analogIn = simState?.analogIn?.[num];
  if (analogIn !== undefined) {
    const v = Number(((analogIn / 1023) * maxV).toFixed(2));
    return { voltage: v, duty: Math.round((analogIn / 1023) * 100), mode: `ANALOG (${analogIn})`, isPwm: false };
  }

  return { voltage: 0, duty: 0, mode: 'LOW (0V)', isPwm: false };
}

export default function MultimeterModal({
  open,
  onClose,
  board,
  customBoardSpec,
  simState,
  areNodesConnected,
}) {
  const { list: pinOptions, maxV, boardName } = useMemo(
    () => buildPinOptions(board, customBoardSpec),
    [board, customBoardSpec]
  );

  const [mode, setMode] = useState('volt'); // 'volt' | 'pwm' | 'continuity'
  const [redPinId, setRedPinId] = useState(() => pinOptions.find((p) => p.num === 13)?.id || 'ARD_5V');
  const [blackPinId, setBlackPinId] = useState('ARD_GND');
  const [paused, setPaused] = useState(false);
  const [timebase, setTimebase] = useState(1); // 1x or 2x
  const [samples, setSamples] = useState(() => Array(64).fill(0));
  const phaseRef = useRef(0);

  const redPin = useMemo(() => pinOptions.find((p) => p.id === redPinId) || pinOptions[0], [pinOptions, redPinId]);
  const blackPin = useMemo(() => pinOptions.find((p) => p.id === blackPinId) || pinOptions[2], [pinOptions, blackPinId]);

  const redReading = samplePinReading(redPin, simState, maxV);
  const blackReading = samplePinReading(blackPin, simState, maxV);
  const diffVoltage = Number((redReading.voltage - blackReading.voltage).toFixed(2));

  const continuity = useMemo(() => {
    if (!areNodesConnected) return { connected: false, resistanceOhm: null };
    return areNodesConnected(redPinId, blackPinId);
  }, [areNodesConnected, redPinId, blackPinId]);

  // Live Oscilloscope sampler
  useEffect(() => {
    if (!open || paused) return;
    const intervalMs = timebase === 2 ? 45 : 80;
    const id = setInterval(() => {
      phaseRef.current = (phaseRef.current + 1) % 10;
      let val = diffVoltage;
      if (redReading.isPwm) {
        const threshold = Math.max(1, Math.round((redReading.duty / 100) * 10));
        val = phaseRef.current < threshold ? maxV - blackReading.voltage : 0 - blackReading.voltage;
      }
      setSamples((prev) => [...prev.slice(1), val]);
    }, intervalMs);
    return () => clearInterval(id);
  }, [open, paused, timebase, diffVoltage, redReading.isPwm, redReading.duty, blackReading.voltage, maxV]);

  // Active pins quick list
  const activePins = useMemo(() => {
    return pinOptions.filter((p) => {
      if (p.num === null || p.num === undefined) return false;
      return (
        Boolean(simState?.digitalOut?.[p.num]) ||
        (simState?.pwmOut?.[p.num] || 0) > 0 ||
        (simState?.buzzerFreqs?.[p.num] || 0) > 0
      );
    });
  }, [pinOptions, simState]);

  if (!open) return null;

  // Build SVG polyline for oscilloscope
  const W = 540;
  const H = 160;
  const yForV = (v) => {
    const clamped = Math.max(-5.5, Math.min(5.5, v));
    // Map -1V..+5.5V into H..14
    const norm = (clamped + 1) / 6.5;
    return H - 14 - norm * (H - 28);
  };

  const pointsStr = samples
    .map((v, i) => {
      const x = (i / (samples.length - 1)) * W;
      return `${x.toFixed(1)},${yForV(v).toFixed(1)}`;
    })
    .join(' ');

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-3">
      <div className="bg-slate-900 border border-cyan-500/40 rounded-2xl shadow-2xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 bg-slate-950 border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-cyan-500/15 border border-cyan-500/40 flex items-center justify-center text-cyan-400">
              <Gauge className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-white flex items-center gap-2">
                Virtual Multimeter & Mini Oscilloscope
                <span className="text-[10px] font-mono bg-cyan-500/15 text-cyan-300 border border-cyan-500/30 px-1.5 py-0.5 rounded">
                  {boardName}
                </span>
              </h2>
              <p className="text-[11px] text-slate-400">
                লাইভ পিন ভোল্টেজ, PWM ওয়েভফর্ম এবং কন্টিনিউটি টেস্ট করুন
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-white p-1.5 rounded-lg hover:bg-slate-800 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 overflow-y-auto flex flex-col gap-4">
          {/* Mode Tabs */}
          <div className="grid grid-cols-3 gap-2">
            {[
              { id: 'volt', label: 'DC Voltmeter (V)', icon: Zap },
              { id: 'pwm', label: 'PWM & Logic', icon: Activity },
              { id: 'continuity', label: 'Continuity (Ω)', icon: Radio },
            ].map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setMode(tab.id)}
                  className={`flex items-center justify-center gap-1.5 text-xs font-semibold py-2 rounded-xl border transition cursor-pointer ${
                    mode === tab.id
                      ? 'bg-cyan-500/20 border-cyan-400 text-cyan-200'
                      : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Digital Multimeter Display + Probe Selectors */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {/* LCD Readout */}
            <div className="bg-[#0b1d14] border-2 border-emerald-700/60 rounded-xl p-4 flex flex-col justify-between shadow-inner">
              <div className="flex items-center justify-between text-[10px] font-mono text-emerald-400/80">
                <span>ROBOTEST DMM-200</span>
                <span className="px-1.5 py-0.5 rounded bg-emerald-500/15 border border-emerald-500/30">
                  {simState?.running ? '● LIVE' : 'IDLE'}
                </span>
              </div>
              <div className="my-2 text-right font-mono">
                {mode === 'continuity' ? (
                  <>
                    <div
                      className={`text-3xl font-bold tracking-wider ${
                        continuity.connected ? 'text-emerald-300' : 'text-amber-400'
                      }`}
                    >
                      {continuity.connected ? `${continuity.resistanceOhm} Ω` : 'OL (Open)'}
                    </div>
                    <div className="text-[11px] text-emerald-400/90 mt-1">
                      {continuity.connected
                        ? '🔊 BEEP! দুটি পিন ইলেকট্রিক্যালি যুক্ত আছে'
                        : 'সংযোগ নেই (Open Circuit)'}
                    </div>
                  </>
                ) : mode === 'pwm' ? (
                  <>
                    <div className="text-3xl font-bold text-emerald-300 tracking-wider">
                      {redReading.duty}% <span className="text-base text-emerald-400">DUTY</span>
                    </div>
                    <div className="text-[11px] text-emerald-400/90 mt-1">
                      State: {redReading.mode} • Avg {redReading.voltage.toFixed(2)}V
                    </div>
                  </>
                ) : (
                  <>
                    <div className="text-4xl font-bold text-emerald-300 tracking-wider">
                      {diffVoltage >= 0 ? '+' : ''}
                      {diffVoltage.toFixed(2)} <span className="text-xl text-emerald-400">V</span>
                    </div>
                    <div className="text-[11px] text-emerald-400/90 mt-1">
                      {redPin?.label} ({redReading.mode}) → {blackPin?.label}
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* Probe Selectors */}
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-3 flex flex-col gap-2.5 justify-center">
              <label className="flex flex-col gap-1 text-xs">
                <span className="text-rose-400 font-semibold flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-500 inline-block" />
                  Red Probe (+ / Signal)
                </span>
                <select
                  value={redPinId}
                  onChange={(e) => setRedPinId(e.target.value)}
                  className="bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-white text-xs focus:outline-none focus:border-rose-400"
                >
                  {pinOptions.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.label}
                    </option>
                  ))}
                </select>
              </label>

              <label className="flex flex-col gap-1 text-xs">
                <span className="text-slate-300 font-semibold flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-slate-400 inline-block" />
                  Black Probe (− / COM)
                </span>
                <select
                  value={blackPinId}
                  onChange={(e) => setBlackPinId(e.target.value)}
                  className="bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-white text-xs focus:outline-none focus:border-slate-400"
                >
                  {pinOptions.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.label}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          </div>

          {/* Quick Active Pins Strip */}
          <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
            <span className="text-slate-400 font-medium">সক্রিয় পিন (ক্লিক করে প্রোব করুন):</span>
            {activePins.length === 0 ? (
              <span className="text-slate-500 italic">
                কোনো পিন HIGH নেই — সিমুলেশন Run করলে এখানে লাইভ পিন দেখাবে
              </span>
            ) : (
              activePins.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setRedPinId(p.id)}
                  className={`px-2 py-0.5 rounded-full border font-mono cursor-pointer transition ${
                    redPinId === p.id
                      ? 'bg-emerald-500/25 border-emerald-400 text-emerald-200'
                      : 'bg-slate-800 border-slate-700 text-emerald-300 hover:border-emerald-500'
                  }`}
                >
                  {p.label}
                </button>
              ))
            )}
          </div>

          {/* Mini Oscilloscope */}
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-3 flex flex-col gap-2">
            <div className="flex items-center justify-between text-xs">
              <div className="flex items-center gap-2 text-cyan-300 font-semibold">
                <Activity className="w-3.5 h-3.5" />
                Mini Oscilloscope (CH1: {redPin?.label})
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setTimebase((t) => (t === 1 ? 2 : 1))}
                  className="text-[11px] bg-slate-900 border border-slate-700 hover:border-cyan-500 text-slate-200 px-2 py-0.5 rounded cursor-pointer"
                >
                  Speed: {timebase}x
                </button>
                <button
                  type="button"
                  onClick={() => setPaused((p) => !p)}
                  className="inline-flex items-center gap-1 text-[11px] bg-slate-900 border border-slate-700 hover:border-amber-400 text-amber-300 px-2 py-0.5 rounded cursor-pointer"
                >
                  {paused ? <Play className="w-3 h-3" /> : <Pause className="w-3 h-3" />}
                  {paused ? 'Resume' : 'Hold'}
                </button>
                <button
                  type="button"
                  onClick={() => setSamples(Array(64).fill(0))}
                  className="text-[11px] bg-slate-900 border border-slate-700 hover:border-slate-500 text-slate-300 p-1 rounded cursor-pointer"
                  title="Clear trace"
                >
                  <RotateCcw className="w-3 h-3" />
                </button>
              </div>
            </div>

            <div className="relative rounded-lg overflow-hidden border border-cyan-900/50 bg-[#040d14]">
              <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-40 block">
                {/* Grid lines */}
                {[0, 1, 2, 3, 4, 5].map((v) => {
                  const y = yForV(v);
                  return (
                    <g key={v}>
                      <line
                        x1="0"
                        y1={y}
                        x2={W}
                        y2={y}
                        stroke={v === 0 ? '#334155' : '#0f293a'}
                        strokeWidth={v === 0 ? '1.2' : '0.8'}
                        strokeDasharray={v === 0 ? undefined : '3 3'}
                      />
                      <text x="6" y={y - 3} fill="#475569" fontSize="9" fontFamily="monospace">
                        {v}V
                      </text>
                    </g>
                  );
                })}
                {[1, 2, 3, 4, 5, 6, 7].map((c) => (
                  <line
                    key={c}
                    x1={(c * W) / 8}
                    y1="0"
                    x2={(c * W) / 8}
                    y2={H}
                    stroke="#0f293a"
                    strokeWidth="0.8"
                  />
                ))}

                {/* Waveform trace */}
                <polyline
                  fill="none"
                  stroke="#22d3ee"
                  strokeWidth="2.2"
                  strokeLinejoin="round"
                  points={pointsStr}
                  style={{ filter: 'drop-shadow(0 0 4px rgba(34,211,238,0.75))' }}
                />
              </svg>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
