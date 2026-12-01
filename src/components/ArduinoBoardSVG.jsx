import React from 'react';
import { BOARD_SPECS } from '../engine/boards';

export default function ArduinoBoardSVG({
  board,
  simState,
  placedComponents,
  codePins,
  mismatchedPins,
  onPinClick,
}) {
  const spec = BOARD_SPECS[board] || BOARD_SPECS.uno;

  const getPinStatus = (pin) => {
    if (pin.power) return 'power';
    const isPlaced = placedComponents.some(
      (c) => c.pin === pin.num || c.echoPin === pin.num
    );
    const isInCode = codePins?.has(pin.num);
    const isMismatch = mismatchedPins?.has(pin.num);
    const isHigh = Boolean(simState.digitalOut?.[pin.num]);

    if (isMismatch) return 'mismatch';
    if (isHigh) return 'high';
    if (isPlaced && isInCode) return 'connected';
    if (isPlaced) return 'placed';
    if (isInCode) return 'codeOnly';
    return 'idle';
  };

  const pinColor = (status, power) => {
    if (power === '5V') return '#ef4444';
    if (power === '3.3V') return '#f59e0b';
    if (power === 'GND') return '#334155';
    switch (status) {
      case 'high': return '#fbbf24';
      case 'connected': return '#10b981';
      case 'mismatch': return '#f43f5e';
      case 'placed': return '#a855f7';
      case 'codeOnly': return '#38bdf8';
      default: return '#1e293b';
    }
  };

  const topCount = spec.topPins.length;
  const bottomCount = spec.bottomPins.length;
  const width = 660;
  const height = 215;
  const builtinOn = Boolean(simState.digitalOut?.[13]);

  return (
    <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-3">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-amber-300">ইন্টারঅ্যাক্টিভ বোর্ড পিনআউট</span>
          <span className="text-[11px] text-slate-400">({spec.name} • {spec.mcu})</span>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-[10px] text-slate-400">
          <span className="inline-flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-emerald-500" />সংযুক্ত</span>
          <span className="inline-flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-amber-400" />HIGH</span>
          <span className="inline-flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-rose-500" />মিলছে না</span>
          <span className="text-slate-500">• পিনে ক্লিক করে পিন সিলেক্ট করুন</span>
        </div>
      </div>

      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-auto max-h-52 select-none"
        role="img"
        aria-label={`${spec.name} Pinout`}
      >
        {/* Board PCB */}
        <rect
          x="52"
          y="16"
          width={width - 70}
          height={height - 32}
          rx="14"
          fill={spec.pcbColor}
          stroke="#475569"
          strokeWidth="2"
        />

        {/* USB Connector */}
        <rect x="18" y="54" width="46" height="52" rx="4" fill="#94a3b8" stroke="#475569" strokeWidth="1.5" />
        <rect x="22" y="62" width="12" height="36" rx="2" fill="#64748b" />

        {/* Power Barrel Jack (for Uno/Mega) */}
        {board !== 'nano' && board !== 'esp32' && (
          <rect x="20" y="132" width="42" height="38" rx="4" fill="#1e293b" stroke="#475569" strokeWidth="1.5" />
        )}

        {/* MCU Chip */}
        <rect x="275" y="76" width="150" height="64" rx="6" fill="#0f172a" stroke="#334155" strokeWidth="1.5" />
        <text x="350" y="105" textAnchor="middle" fill="#cbd5e1" fontSize="11" fontWeight="bold" fontFamily="monospace">
          {spec.name.toUpperCase()}
        </text>
        <text x="350" y="122" textAnchor="middle" fill="#94a3b8" fontSize="9.5" fontFamily="monospace">
          {spec.mcu} • {spec.voltage}
        </text>

        {/* Power ON LED */}
        <circle cx="595" cy="96" r="5" fill={simState.running ? '#22c55e' : '#14532d'} />
        <text x="595" y="112" textAnchor="middle" fill="#cbd5e1" fontSize="8" fontFamily="monospace">ON</text>

        {/* Built-in L (Pin 13) LED */}
        <circle
          cx="185"
          cy="74"
          r="5.5"
          fill={builtinOn ? '#fbbf24' : '#451a03'}
          stroke="#78350f"
          strokeWidth="1"
        />
        {builtinOn && (
          <circle cx="185" cy="74" r="10" fill="rgba(251,191,36,0.35)" />
        )}
        <text x="185" y="90" textAnchor="middle" fill="#fde68a" fontSize="8" fontFamily="monospace">L(13)</text>

        {/* Top Pin Header Row */}
        {spec.topPins.map((pin, idx) => {
          const x = 110 + idx * ((width - 150) / Math.max(1, topCount - 1));
          const y = 30;
          const status = getPinStatus(pin);
          const fill = pinColor(status);
          const clickValue = String(pin.num);
          const attached = placedComponents.find((c) => c.pin === pin.num || c.echoPin === pin.num);

          return (
            <g
              key={`top-${pin.label}`}
              className="cursor-pointer group"
              onClick={() => onPinClick?.(clickValue)}
            >
              <title>
                {`পিন ${pin.label}${attached ? ` — ${attached.type}` : ''}`}
              </title>
              <rect
                x={x - 12}
                y={y - 10}
                width="24"
                height="24"
                rx="4"
                fill={fill}
                stroke={status === 'high' ? '#fef08a' : '#94a3b8'}
                strokeWidth={status === 'idle' ? 1 : 1.8}
              />
              <circle cx={x} cy={y + 2} r="3.2" fill="#0f172a" />
              <text
                x={x}
                y={y + 26}
                textAnchor="middle"
                fill={status === 'high' ? '#fde047' : '#e2e8f0'}
                fontSize="8.5"
                fontFamily="monospace"
                fontWeight="bold"
              >
                {pin.label}
              </text>
            </g>
          );
        })}

        {/* Bottom Pin Header Row */}
        {spec.bottomPins.map((pin, idx) => {
          const x = 140 + idx * ((width - 210) / Math.max(1, bottomCount - 1));
          const y = height - 30;
          const status = getPinStatus(pin);
          const fill = pinColor(status, pin.power);
          const clickValue = !pin.power
            ? (pin.label.startsWith('A') ? pin.label : String(pin.num))
            : null;
          const attached = !pin.power
            ? placedComponents.find((c) => c.pin === pin.num || c.echoPin === pin.num)
            : null;

          return (
            <g
              key={`bot-${pin.label}`}
              className={pin.power ? 'cursor-default' : 'cursor-pointer'}
              onClick={() => clickValue && onPinClick?.(clickValue)}
            >
              <title>
                {pin.power
                  ? `পাওয়ার পিন: ${pin.label}`
                  : `পিন ${pin.label}${attached ? ` — ${attached.type}` : ''}`}
              </title>
              <rect
                x={x - 14}
                y={y - 12}
                width="28"
                height="24"
                rx="4"
                fill={fill}
                stroke={status === 'high' ? '#fef08a' : '#94a3b8'}
                strokeWidth={status === 'idle' ? 1 : 1.6}
              />
              <circle cx={x} cy={y} r="3.2" fill="#0f172a" />
              <text
                x={x}
                y={y - 17}
                textAnchor="middle"
                fill="#e2e8f0"
                fontSize="8.5"
                fontFamily="monospace"
                fontWeight="bold"
              >
                {pin.label}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
