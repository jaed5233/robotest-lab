import React, { useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { formatPinLabel } from '../engine/boards';

export default function SimulatorStage({
  board,
  placedComponents,
  simState,
  soundEnabled,
  onToggleSound,
  onButtonChange,
  onPotChange,
  onUltrasonicChange,
}) {
  const [latchedButtons, setLatchedButtons] = useState({});

  const setLatch = (pin, checked) => {
    setLatchedButtons((prev) => ({ ...prev, [pin]: checked }));
    onButtonChange(pin, checked);
  };

  return (
    <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-3 flex flex-col gap-2.5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-amber-300">
            ভার্চুয়াল হার্ডওয়্যার সিমুলেটর
          </h2>
          <span
            className={`text-[11px] px-2 py-0.5 rounded-full border ${
              simState.running
                ? 'bg-emerald-950 text-emerald-300 border-emerald-700/60'
                : 'bg-slate-800 text-slate-400 border-slate-700'
            }`}
          >
            {simState.running ? '● চলছে' : 'বন্ধ'}
          </span>
        </div>
        <button
          type="button"
          onClick={onToggleSound}
          className="inline-flex items-center gap-1.5 text-xs bg-slate-800 hover:bg-slate-700 text-slate-200 px-2.5 py-1 rounded-lg transition cursor-pointer"
        >
          {soundEnabled ? <Volume2 className="w-3.5 h-3.5 text-amber-300" /> : <VolumeX className="w-3.5 h-3.5 text-slate-400" />}
          {soundEnabled ? 'সাউন্ড অন' : 'মিউট'}
        </button>
      </div>

      <div className="bg-slate-950/90 border border-slate-800 rounded-xl p-3 min-h-[168px] flex flex-wrap gap-3 items-stretch">
        {placedComponents.length === 0 ? (
          <div className="m-auto text-xs text-slate-500 text-center">
            সিমুলেটর দেখতে সার্কিটে কম্পোনেন্ট যোগ করুন এবং <strong>Run &amp; Test</strong> চাপুন।
          </div>
        ) : (
          placedComponents.map((comp) => {
            if (comp.type === 'LED') {
              const pwm = simState.pwmOut?.[comp.pin];
              const active = (pwm !== undefined ? pwm > 0 : Boolean(simState.digitalOut?.[comp.pin])) && comp.hasGnd;
              const opacity = pwm !== undefined && pwm > 0 && pwm < 255 ? Math.max(0.25, pwm / 255) : 1;

              return (
                <div
                  key={comp.id}
                  className="bg-slate-900 border border-slate-800 rounded-xl p-3 flex flex-col items-center justify-between gap-2 min-w-[140px] flex-1 max-w-[200px]"
                >
                  <span className="text-xs font-medium text-slate-200">LED (পিন {comp.pinLabel})</span>
                  <div className="relative flex flex-col items-center">
                    <div
                      className="w-11 h-11 rounded-full border-2 transition-all duration-150"
                      style={{
                        opacity,
                        borderColor: active ? '#fca5a5' : '#475569',
                        background: active
                          ? 'radial-gradient(circle at 35% 35%, #fef08a, #ef4444 65%, #991b1b)'
                          : 'radial-gradient(circle at 35% 35%, #475569, #1e293b)',
                        boxShadow: active ? '0 0 22px 6px rgba(239, 68, 68, 0.7)' : 'inset 0 2px 4px rgba(0,0,0,0.6)'
                      }}
                    />
                    <div className="flex gap-3">
                      <div className="w-1 h-3 bg-slate-500" />
                      <div className="w-1 h-3 bg-slate-500" />
                    </div>
                  </div>
                  <div className="text-[11px] font-mono">
                    {!comp.hasGnd ? (
                      <span className="text-rose-400">GND নেই!</span>
                    ) : active ? (
                      <span className="text-emerald-300">
                        {pwm > 0 && pwm < 255 ? `PWM ${pwm}` : 'ON (HIGH)'}
                      </span>
                    ) : (
                      <span className="text-slate-400">OFF (LOW)</span>
                    )}
                  </div>
                </div>
              );
            }

            if (comp.type === 'Push Button') {
              const pressed = Boolean(simState.buttonPressed?.[comp.pin]);
              const latched = Boolean(latchedButtons[comp.pin]);
              return (
                <div
                  key={comp.id}
                  className="bg-slate-900 border border-slate-800 rounded-xl p-3 flex flex-col items-center justify-between gap-2 min-w-[155px] flex-1 max-w-[210px]"
                >
                  <span className="text-xs font-medium text-slate-200">Push Button (পিন {comp.pinLabel})</span>
                  <button
                    type="button"
                    onPointerDown={() => !latched && onButtonChange(comp.pin, true)}
                    onPointerUp={() => !latched && onButtonChange(comp.pin, false)}
                    onPointerLeave={() => !latched && pressed && onButtonChange(comp.pin, false)}
                    className={`px-4 py-2.5 rounded-full text-xs font-semibold border-2 transition cursor-pointer ${
                      pressed
                        ? 'bg-amber-400 text-slate-950 border-amber-200 scale-95 shadow-lg shadow-amber-500/30'
                        : 'bg-slate-800 text-slate-200 border-slate-600 hover:border-amber-400'
                    }`}
                  >
                    {pressed ? 'চাপা আছে' : 'চাপুন (Hold)'}
                  </button>
                  <label className="inline-flex items-center gap-1.5 text-[11px] text-slate-400 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={latched}
                      onChange={(e) => setLatch(comp.pin, e.target.checked)}
                      className="accent-amber-400"
                    />
                    <span>লক মোড (Toggle)</span>
                  </label>
                </div>
              );
            }

            if (comp.type === 'Servo Motor') {
              const angle = simState.servoAngles?.[comp.pin] ?? 90;
              return (
                <div
                  key={comp.id}
                  className="bg-slate-900 border border-slate-800 rounded-xl p-3 flex flex-col items-center justify-between gap-1.5 min-w-[155px] flex-1 max-w-[210px]"
                >
                  <span className="text-xs font-medium text-slate-200">Servo (পিন {comp.pinLabel})</span>
                  <svg viewBox="0 0 100 68" className="w-24 h-16">
                    <path d="M 10 58 A 40 40 0 0 1 90 58" fill="none" stroke="#334155" strokeWidth="6" strokeLinecap="round" />
                    <line
                      x1="50"
                      y1="58"
                      x2="18"
                      y2="58"
                      stroke="#fbbf24"
                      strokeWidth="5"
                      strokeLinecap="round"
                      style={{ transformOrigin: '50px 58px', transform: `rotate(${angle}deg)`, transition: 'transform 0.08s linear' }}
                    />
                    <circle cx="50" cy="58" r="6" fill="#a855f7" />
                  </svg>
                  <span className="text-xs font-mono text-amber-300">
                    {comp.powerVoltage === '3.3V' ? `${angle}° (3.3V কম!)` : `${angle}°`}
                  </span>
                </div>
              );
            }

            if (comp.type === 'Ultrasonic HC-SR04') {
              const cfg = simState.ultrasonicCfg?.[comp.pin] || { autoRandom: true, distance: 85 };
              return (
                <div
                  key={comp.id}
                  className="bg-slate-900 border border-slate-800 rounded-xl p-3 flex flex-col items-center justify-between gap-2 min-w-[175px] flex-1 max-w-[230px]"
                >
                  <span className="text-xs font-medium text-slate-200">
                    Ultrasonic ({comp.pinLabel}/{comp.echoPinLabel})
                  </span>
                  <div className="flex items-center gap-3">
                    <div className="w-6 h-6 rounded-full border-2 border-cyan-400/70 bg-slate-950" />
                    <span className="text-sm font-mono font-bold text-cyan-300">{cfg.distance} সেমি</span>
                    <div className="w-6 h-6 rounded-full border-2 border-cyan-400/70 bg-slate-950" />
                  </div>
                  <input
                    type="range"
                    min="10"
                    max="200"
                    value={cfg.distance}
                    onChange={(e) => onUltrasonicChange(comp.pin, { distance: parseInt(e.target.value, 10), autoRandom: false })}
                    className="w-full accent-cyan-400"
                  />
                  <label className="inline-flex items-center gap-1.5 text-[11px] text-slate-400 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={cfg.autoRandom}
                      onChange={(e) => onUltrasonicChange(comp.pin, { autoRandom: e.target.checked })}
                      className="accent-cyan-400"
                    />
                    <span>অটো র্যান্ডম (10–200)</span>
                  </label>
                </div>
              );
            }

            if (comp.type === 'Buzzer') {
              const freq = simState.buzzerFreqs?.[comp.pin] || 0;
              const active = freq > 0 && comp.hasGnd;
              return (
                <div
                  key={comp.id}
                  className="bg-slate-900 border border-slate-800 rounded-xl p-3 flex flex-col items-center justify-between gap-2 min-w-[140px] flex-1 max-w-[200px]"
                >
                  <span className="text-xs font-medium text-slate-200">Buzzer (পিন {comp.pinLabel})</span>
                  <div
                    className={`w-11 h-11 rounded-full bg-slate-950 border-2 flex items-center justify-center text-lg ${
                      active ? 'buzzer-pulse border-amber-400' : 'border-slate-700'
                    }`}
                  >
                    🔔
                  </div>
                  <span className={`text-[11px] font-mono ${active ? 'text-amber-300' : 'text-slate-400'}`}>
                    {active ? `বীপ: ${freq} Hz` : 'নীরব'}
                  </span>
                </div>
              );
            }

            if (comp.type === 'Potentiometer') {
              const val = simState.potValues?.[comp.pin] ?? 512;
              return (
                <div
                  key={comp.id}
                  className="bg-slate-900 border border-slate-800 rounded-xl p-3 flex flex-col items-center justify-between gap-2 min-w-[165px] flex-1 max-w-[220px]"
                >
                  <span className="text-xs font-medium text-slate-200">
                    Pot ({formatPinLabel(comp.pin, board)})
                  </span>
                  <div className="text-xs font-mono text-amber-300">
                    {val} ({((val / 1023) * 5).toFixed(2)}V)
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="1023"
                    value={val}
                    onChange={(e) => onPotChange(comp.pin, parseInt(e.target.value, 10))}
                    className="w-full accent-amber-400"
                  />
                </div>
              );
            }

            return null;
          })
        )}
      </div>
    </div>
  );
}
