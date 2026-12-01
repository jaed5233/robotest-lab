import React, { useMemo, useState } from 'react';
import { Cpu, X, Play, CheckCircle2, Zap, Activity, Sliders } from 'lucide-react';

const DIGITAL_ICS = {
  '74HC00': {
    name: '74HC00 — Quad 2-Input NAND Gate',
    inputs: 2,
    fn: (a, b) => (a && b ? 0 : 1),
    pinsTop: ['14 VCC', '13 B4', '12 A4', '11 Y4', '10 B3', '9 A3', '8 Y3'],
    pinsBot: ['1 A1', '2 B1', '3 Y1', '4 A2', '5 B2', '6 Y2', '7 GND'],
  },
  '74HC02': {
    name: '74HC02 — Quad 2-Input NOR Gate',
    inputs: 2,
    fn: (a, b) => (a || b ? 0 : 1),
    pinsTop: ['14 VCC', '13 Y4', '12 B4', '11 A4', '10 Y3', '9 B3', '8 A3'],
    pinsBot: ['1 Y1', '2 A1', '3 B1', '4 Y2', '5 A2', '6 B2', '7 GND'],
  },
  '74HC04': {
    name: '74HC04 — Hex NOT Inverter',
    inputs: 1,
    fn: (a) => (a ? 0 : 1),
    pinsTop: ['14 VCC', '13 A6', '12 Y6', '11 A5', '10 Y5', '9 A4', '8 Y4'],
    pinsBot: ['1 A1', '2 Y1', '3 A2', '4 Y2', '5 A3', '6 Y3', '7 GND'],
  },
  '74HC08': {
    name: '74HC08 — Quad 2-Input AND Gate',
    inputs: 2,
    fn: (a, b) => (a && b ? 1 : 0),
    pinsTop: ['14 VCC', '13 B4', '12 A4', '11 Y4', '10 B3', '9 A3', '8 Y3'],
    pinsBot: ['1 A1', '2 B1', '3 Y1', '4 A2', '5 B2', '6 Y2', '7 GND'],
  },
  '74HC32': {
    name: '74HC32 — Quad 2-Input OR Gate',
    inputs: 2,
    fn: (a, b) => (a || b ? 1 : 0),
    pinsTop: ['14 VCC', '13 B4', '12 A4', '11 Y4', '10 B3', '9 A3', '8 Y3'],
    pinsBot: ['1 A1', '2 B1', '3 Y1', '4 A2', '5 B2', '6 Y2', '7 GND'],
  },
  '74HC86': {
    name: '74HC86 — Quad 2-Input XOR Gate',
    inputs: 2,
    fn: (a, b) => (a !== b ? 1 : 0),
    pinsTop: ['14 VCC', '13 B4', '12 A4', '11 Y4', '10 B3', '9 A3', '8 Y3'],
    pinsBot: ['1 A1', '2 B1', '3 Y1', '4 A2', '5 B2', '6 Y2', '7 GND'],
  },
};

export default function ICTesterModal({ open, onClose }) {
  const [mode, setMode] = useState('digital'); // 'digital' | 'analog'

  // ── Digital IC State ──
  const [digIc, setDigIc] = useState('74HC08');
  const [inA, setInA] = useState(0);
  const [inB, setInB] = useState(0);
  const [autoResult, setAutoResult] = useState(null);

  // ── Analog IC State ──
  const [analogIc, setAnalogIc] = useState('NE555'); // 'NE555' | 'LM741' | 'LM7805'
  // NE555 Astable params
  const [r1K, setR1K] = useState(10);
  const [r2K, setR2K] = useState(47);
  const [capUf, setCapUf] = useState(10);
  // LM741 / LM393 Op-Amp params
  const [vPlus, setVPlus] = useState(3.2);
  const [vMinus, setVMinus] = useState(2.5);
  const [gain, setGain] = useState(5);
  // LM7805 / LM317 Regulator params
  const [vin, setVin] = useState(9);
  const [regR2, setRegR2] = useState(720);

  const icSpec = DIGITAL_ICS[digIc];
  const digOut = icSpec.fn(inA, inB);

  const truthRows = useMemo(() => {
    if (icSpec.inputs === 1) {
      return [
        { a: 0, b: null, y: icSpec.fn(0, 0) },
        { a: 1, b: null, y: icSpec.fn(1, 0) },
      ];
    }
    return [
      { a: 0, b: 0, y: icSpec.fn(0, 0) },
      { a: 0, b: 1, y: icSpec.fn(0, 1) },
      { a: 1, b: 0, y: icSpec.fn(1, 0) },
      { a: 1, b: 1, y: icSpec.fn(1, 1) },
    ];
  }, [icSpec]);

  const handleAutoTest = () => {
    setAutoResult('testing');
    setTimeout(() => {
      setAutoResult(`✓ ${digIc} ALL ${truthRows.length}/${truthRows.length} STATES PASSED — IC GOOD!`);
    }, 500);
  };

  // NE555 Calculations
  const ne555Freq = 1.44 / (((r1K + 2 * r2K) * 1000) * (capUf * 1e-6));
  const ne555Duty = ((r1K + r2K) / (r1K + 2 * r2K)) * 100;

  // LM741 Calculations
  const opAmpRaw = (vPlus - vMinus) * gain;
  const opAmpOut = Math.max(0, Math.min(12, opAmpRaw));
  const compHigh = vPlus > vMinus;

  // Regulator Calculations
  const v7805Out = vin >= 7 ? 5.0 : Math.max(0, vin - 2);
  const v317Out = Math.min(Math.max(0, vin - 1.5), 1.25 * (1 + regR2 / 240));

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-sm flex items-center justify-center p-3 md:p-4"
      onClick={onClose}
    >
      <div
        className="bg-slate-900 border border-cyan-500/50 rounded-2xl shadow-2xl max-w-3xl w-full max-h-[90vh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-3.5 bg-gradient-to-r from-cyan-950 via-slate-950 to-purple-950 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Cpu className="w-5 h-5 text-cyan-300" />
            <div>
              <h2 className="text-sm font-bold text-white">Digital &amp; Analog IC Tester Lab</h2>
              <p className="text-[11px] text-cyan-200/80">
                74xx ডিজিটাল লজিক গেট ও NE555 / LM741 / LM7805 অ্যানালগ আইসি লাইভ টেস্ট করুন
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

        {/* Mode Switch */}
        <div className="grid grid-cols-2 bg-slate-950/70 border-b border-slate-800 text-xs font-bold">
          <button
            type="button"
            onClick={() => setMode('digital')}
            className={`py-2.5 flex items-center justify-center gap-1.5 border-b-2 transition cursor-pointer ${
              mode === 'digital'
                ? 'border-cyan-400 text-cyan-300 bg-slate-900'
                : 'border-transparent text-slate-400 hover:text-white'
            }`}
          >
            <Zap className="w-3.5 h-3.5" />
            Digital IC Tester (74HCxx)
          </button>
          <button
            type="button"
            onClick={() => setMode('analog')}
            className={`py-2.5 flex items-center justify-center gap-1.5 border-b-2 transition cursor-pointer ${
              mode === 'analog'
                ? 'border-amber-400 text-amber-300 bg-slate-900'
                : 'border-transparent text-slate-400 hover:text-white'
            }`}
          >
            <Activity className="w-3.5 h-3.5" />
            Analog IC Tester (555 / Op-Amp / Reg)
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-4 md:p-5 flex flex-col gap-4">
          {/* ── DIGITAL IC TESTER ── */}
          {mode === 'digital' && (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <select
                  value={digIc}
                  onChange={(e) => {
                    setDigIc(e.target.value);
                    setAutoResult(null);
                  }}
                  className="bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white font-semibold focus:outline-none focus:border-cyan-400"
                >
                  {Object.entries(DIGITAL_ICS).map(([k, v]) => (
                    <option key={k} value={k}>
                      {v.name}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={handleAutoTest}
                  className="inline-flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold px-3.5 py-2 rounded-lg cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  Auto-Test IC
                </button>
              </div>

              {autoResult && (
                <div className="bg-emerald-950/70 border border-emerald-600/60 text-emerald-200 text-xs px-3.5 py-2 rounded-lg flex items-center gap-2 font-mono">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  {autoResult === 'testing' ? 'Testing all logic gates...' : autoResult}
                </div>
              )}

              {/* Visual 14-Pin DIP IC */}
              <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex flex-col items-center gap-2 overflow-x-auto">
                <div className="flex gap-2">
                  {icSpec.pinsTop.map((p) => (
                    <span
                      key={p}
                      className="text-[9.5px] font-mono bg-slate-900 border border-slate-700 px-1.5 py-0.5 rounded text-cyan-300"
                    >
                      {p}
                    </span>
                  ))}
                </div>
                <div className="w-full max-w-md h-16 bg-slate-900 border-2 border-slate-600 rounded-md flex items-center justify-center relative">
                  <div className="w-4 h-8 rounded-r-full bg-slate-800 border-r border-slate-600 absolute left-0" />
                  <span className="font-mono text-sm font-bold text-slate-200 tracking-widest">
                    {digIc}N • 5V CMOS
                  </span>
                </div>
                <div className="flex gap-2">
                  {icSpec.pinsBot.map((p) => (
                    <span
                      key={p}
                      className="text-[9.5px] font-mono bg-slate-900 border border-slate-700 px-1.5 py-0.5 rounded text-amber-300"
                    >
                      {p}
                    </span>
                  ))}
                </div>
              </div>

              {/* Interactive Inputs + Output LED + Truth Table */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex flex-col items-center justify-center gap-4">
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setInA((v) => (v ? 0 : 1))}
                      className={`px-4 py-2 rounded-xl border-2 text-xs font-mono font-bold cursor-pointer transition ${
                        inA
                          ? 'bg-amber-400 text-slate-950 border-amber-200'
                          : 'bg-slate-900 text-slate-300 border-slate-700'
                      }`}
                    >
                      Input A = {inA} ({inA ? 'HIGH' : 'LOW'})
                    </button>
                    {icSpec.inputs === 2 && (
                      <button
                        type="button"
                        onClick={() => setInB((v) => (v ? 0 : 1))}
                        className={`px-4 py-2 rounded-xl border-2 text-xs font-mono font-bold cursor-pointer transition ${
                          inB
                            ? 'bg-amber-400 text-slate-950 border-amber-200'
                            : 'bg-slate-900 text-slate-300 border-slate-700'
                        }`}
                      >
                        Input B = {inB} ({inB ? 'HIGH' : 'LOW'})
                      </button>
                    )}
                  </div>

                  <div className="flex items-center gap-3">
                    <div
                      className="w-12 h-12 rounded-full border-2 transition-all"
                      style={{
                        borderColor: digOut ? '#86efac' : '#475569',
                        background: digOut
                          ? 'radial-gradient(circle at 35% 35%, #fef08a, #22c55e 65%, #14532d)'
                          : 'radial-gradient(circle at 35% 35%, #475569, #1e293b)',
                        boxShadow: digOut ? '0 0 22px 6px rgba(34,197,94,0.6)' : 'none',
                      }}
                    />
                    <div className="font-mono">
                      <div className="text-xs text-slate-400">Output Y</div>
                      <div className={`text-lg font-bold ${digOut ? 'text-emerald-300' : 'text-slate-500'}`}>
                        {digOut} ({digOut ? 'HIGH • 5V' : 'LOW • 0V'})
                      </div>
                    </div>
                  </div>
                </div>

                {/* Truth Table */}
                <div className="bg-slate-950 border border-slate-800 rounded-xl p-3">
                  <div className="text-[11px] font-bold uppercase text-cyan-300 mb-2">
                    Live Truth Table
                  </div>
                  <table className="w-full text-xs font-mono text-center">
                    <thead>
                      <tr className="border-b border-slate-800 text-slate-400">
                        <th className="py-1">A</th>
                        {icSpec.inputs === 2 && <th className="py-1">B</th>}
                        <th className="py-1 text-emerald-300">Output Y</th>
                      </tr>
                    </thead>
                    <tbody>
                      {truthRows.map((row, idx) => {
                        const active = row.a === inA && (icSpec.inputs === 1 || row.b === inB);
                        return (
                          <tr
                            key={idx}
                            className={
                              active
                                ? 'bg-amber-400/20 text-amber-200 font-bold'
                                : 'text-slate-400 border-t border-slate-900'
                            }
                          >
                            <td className="py-1.5">{row.a}</td>
                            {icSpec.inputs === 2 && <td className="py-1.5">{row.b}</td>}
                            <td className="py-1.5">{row.y}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}

          {/* ── ANALOG IC TESTER ── */}
          {mode === 'analog' && (
            <>
              <div className="flex flex-wrap gap-2">
                {[
                  ['NE555', 'NE555 Timer (Astable)'],
                  ['LM741', 'LM741 / LM393 Op-Amp'],
                  ['LM7805', 'LM7805 / LM317 Regulator'],
                ].map(([id, label]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setAnalogIc(id)}
                    className={`px-3 py-1.5 rounded-lg border text-xs font-semibold cursor-pointer transition ${
                      analogIc === id
                        ? 'bg-amber-400 text-slate-950 border-amber-300'
                        : 'bg-slate-950 text-slate-300 border-slate-700 hover:border-slate-500'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              {analogIc === 'NE555' && (
                <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex flex-col gap-4">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                    <div>
                      <label className="text-slate-400">R1: <strong className="text-amber-300">{r1K} kΩ</strong></label>
                      <input type="range" min="1" max="100" value={r1K} onChange={(e) => setR1K(Number(e.target.value))} className="w-full accent-amber-400 mt-1" />
                    </div>
                    <div>
                      <label className="text-slate-400">R2: <strong className="text-amber-300">{r2K} kΩ</strong></label>
                      <input type="range" min="1" max="200" value={r2K} onChange={(e) => setR2K(Number(e.target.value))} className="w-full accent-amber-400 mt-1" />
                    </div>
                    <div>
                      <label className="text-slate-400">C: <strong className="text-cyan-300">{capUf} µF</strong></label>
                      <input type="range" min="1" max="220" value={capUf} onChange={(e) => setCapUf(Number(e.target.value))} className="w-full accent-cyan-400 mt-1" />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3 text-center">
                    <div className="bg-slate-900 border border-slate-800 rounded-xl p-3">
                      <div className="text-[11px] text-slate-400">Output Frequency (Pin 3)</div>
                      <div className="text-xl font-mono font-bold text-emerald-300 mt-0.5">
                        {ne555Freq.toFixed(2)} Hz
                      </div>
                    </div>
                    <div className="bg-slate-900 border border-slate-800 rounded-xl p-3">
                      <div className="text-[11px] text-slate-400">Duty Cycle</div>
                      <div className="text-xl font-mono font-bold text-amber-300 mt-0.5">
                        {ne555Duty.toFixed(1)}%
                      </div>
                    </div>
                  </div>
                  {/* Square Wave Scope Preview */}
                  <svg viewBox="0 0 360 70" className="w-full h-20 bg-slate-900 rounded-lg border border-slate-800">
                    <path
                      d="M 10 55 H 35 V 15 H 95 V 55 H 125 V 15 H 185 V 55 H 215 V 15 H 275 V 55 H 305 V 15 H 350"
                      fill="none"
                      stroke="#22c55e"
                      strokeWidth="2.5"
                    />
                    <text x="14" y="13" fill="#94a3b8" fontSize="9" fontFamily="monospace">
                      Pin 3 Square Wave ({ne555Freq.toFixed(2)} Hz)
                    </text>
                  </svg>
                </div>
              )}

              {analogIc === 'LM741' && (
                <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex flex-col gap-4">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                    <div>
                      <label className="text-slate-400">V+ (Non-Inv): <strong className="text-emerald-300">{vPlus.toFixed(1)}V</strong></label>
                      <input type="range" min="0" max="12" step="0.1" value={vPlus} onChange={(e) => setVPlus(Number(e.target.value))} className="w-full accent-emerald-400 mt-1" />
                    </div>
                    <div>
                      <label className="text-slate-400">V− (Inv): <strong className="text-rose-300">{vMinus.toFixed(1)}V</strong></label>
                      <input type="range" min="0" max="12" step="0.1" value={vMinus} onChange={(e) => setVMinus(Number(e.target.value))} className="w-full accent-rose-400 mt-1" />
                    </div>
                    <div>
                      <label className="text-slate-400">Gain (Av): <strong className="text-amber-300">{gain}×</strong></label>
                      <input type="range" min="1" max="20" value={gain} onChange={(e) => setGain(Number(e.target.value))} className="w-full accent-amber-400 mt-1" />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3 text-center">
                    <div className="bg-slate-900 border border-slate-800 rounded-xl p-3">
                      <div className="text-[11px] text-slate-400">LM741 Amplifier Vout</div>
                      <div className="text-xl font-mono font-bold text-amber-300 mt-0.5">
                        {opAmpOut.toFixed(2)} V
                      </div>
                    </div>
                    <div className="bg-slate-900 border border-slate-800 rounded-xl p-3">
                      <div className="text-[11px] text-slate-400">LM393 Comparator State</div>
                      <div className={`text-xl font-mono font-bold mt-0.5 ${compHigh ? 'text-emerald-300' : 'text-rose-400'}`}>
                        {compHigh ? 'HIGH (V+ > V−)' : 'LOW (V+ ≤ V−)'}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {analogIc === 'LM7805' && (
                <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex flex-col gap-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <div>
                      <label className="text-slate-400">Input Voltage (Vin): <strong className="text-amber-300">{vin}V</strong></label>
                      <input type="range" min="3" max="24" step="0.5" value={vin} onChange={(e) => setVin(Number(e.target.value))} className="w-full accent-amber-400 mt-1" />
                    </div>
                    <div>
                      <label className="text-slate-400">LM317 R2: <strong className="text-cyan-300">{regR2} Ω</strong></label>
                      <input type="range" min="100" max="3000" step="20" value={regR2} onChange={(e) => setRegR2(Number(e.target.value))} className="w-full accent-cyan-400 mt-1" />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3 text-center">
                    <div className="bg-slate-900 border border-slate-800 rounded-xl p-3">
                      <div className="text-[11px] text-slate-400">LM7805 Fixed Output</div>
                      <div className="text-xl font-mono font-bold text-emerald-300 mt-0.5">
                        {v7805Out.toFixed(2)} V
                      </div>
                      <div className="text-[10px] text-slate-400 mt-0.5">
                        {vin < 7 ? '⚠️ Vin ৭V-এর কম (Dropout!)' : '✓ Stable 5.00V'}
                      </div>
                    </div>
                    <div className="bg-slate-900 border border-slate-800 rounded-xl p-3">
                      <div className="text-[11px] text-slate-400">LM317 Adjustable Output</div>
                      <div className="text-xl font-mono font-bold text-cyan-300 mt-0.5">
                        {v317Out.toFixed(2)} V
                      </div>
                      <div className="text-[10px] text-slate-400 mt-0.5">R1 = 240Ω</div>
                    </div>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
