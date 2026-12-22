import React from 'react';
import { BOARD_SPECS } from '../../engine/boards';

/**
 * Renders realistic hardware SVG views for Arduino Uno, Nano, Mega 2560, and ESP32 DevKit,
 * with clickable pin sockets for wiring on the Tinkercad-style workbench.
 */
export default function RealBoardSVG({
  board,
  customSpec = null,
  pos,
  simState,
  pinCoords,
  onPinClick,
  wireStartNode,
}) {
  const spec = customSpec || BOARD_SPECS[board] || BOARD_SPECS.uno;
  const { x, y, w, h } = pos;
  const pin13High = Boolean(simState?.digitalOut?.[13] || simState?.digitalOut?.[2]);
  const isRunning = Boolean(simState?.running);

  // Common clickable pin header socket renderer
  const renderPinSockets = () =>
    Object.entries(pinCoords).map(([nodeId, info]) => {
      const isStart = wireStartNode === nodeId;
      const isHigh = info.num !== undefined && Boolean(simState?.digitalOut?.[info.num]);
      const isPwm = info.num !== undefined && (simState?.pwmOut?.[info.num] || 0) > 0;
      const isPower5 = info.power === '5V' || info.power === 'VIN(5V)';
      const isPower33 = info.power === '3.3V';
      const isGnd = info.power === 'GND';

      const socketFill = isStart
        ? '#fbbf24'
        : isHigh || isPwm
          ? '#10b981'
          : isPower5
            ? '#dc2626'
            : isPower33
              ? '#ea580c'
              : isGnd
                ? '#334155'
                : '#090d16';

      const ringColor = isStart
        ? '#fef08a'
        : isHigh || isPwm
          ? '#6ee7b7'
          : board === 'esp32'
            ? '#eab308'
            : '#94a3b8';

      return (
        <g
          key={nodeId}
          onClick={(e) => {
            e.stopPropagation();
            onPinClick(nodeId, info.x, info.y);
          }}
          style={{ cursor: 'crosshair' }}
        >
          {/* Header plastic housing */}
          <rect
            x={info.x - 7}
            y={info.y - 7}
            width="14"
            height="14"
            rx="2"
            fill="#0f172a"
            stroke={ringColor}
            strokeWidth={isStart ? 1.8 : 1}
          />
          {/* Inner metal socket / gold pad */}
          <rect
            x={info.x - 4}
            y={info.y - 4}
            width="8"
            height="8"
            rx={board === 'esp32' || board === 'nano' ? 4 : 1.5}
            fill={socketFill}
          />
          {/* Pin label */}
          <text
            x={info.x}
            y={info.kind === 'digital' ? info.y + 16 : info.y - 11}
            textAnchor="middle"
            fill={isHigh ? '#fde047' : '#f1f5f9'}
            fontSize="7.5"
            fontFamily="monospace"
            fontWeight="bold"
          >
            {info.label}
          </text>
          <title>{`${spec.name} • Pin ${info.label}`}</title>
        </g>
      );
    });

  return (
    <g>
      {/* ── ARDUINO UNO R3 REAL VIEW ─────────────────────────────────────────── */}
      {board === 'uno' && (
        <g>
          {/* Classic Uno PCB with right-edge notch */}
          <path
            d={`M ${x + 8} ${y} H ${x + w - 18} L ${x + w - 6} ${y + 12} V ${y + h - 18} L ${x + w - 18} ${y + h} H ${x + 8} Q ${x} ${y + h} ${x} ${y + h - 8} V ${y + 8} Q ${x} ${y} ${x + 8} ${y} Z`}
            fill="#006d77"
            stroke="#38bdf8"
            strokeOpacity="0.45"
            strokeWidth="1.5"
          />
          {/* Mounting holes */}
          {[
            [x + 62, y + 10],
            [x + w - 26, y + 16],
            [x + w - 26, y + h - 16],
            [x + 68, y + h - 10],
          ].map(([mx, my], i) => (
            <circle key={i} cx={mx} cy={my} r="4.5" fill="#020617" stroke="#eab308" strokeWidth="1.3" />
          ))}

          {/* Silver USB-B Port */}
          <rect x={x - 14} y={y + 18} width="42" height="36" rx="3" fill="#cbd5e1" stroke="#475569" strokeWidth="1.5" />
          <rect x={x - 10} y={y + 24} width="12" height="24" rx="1.5" fill="#64748b" />

          {/* Black DC Barrel Jack */}
          <rect x={x - 10} y={y + h - 46} width="38" height="28" rx="3" fill="#1e293b" stroke="#475569" strokeWidth="1.5" />
          <circle cx={x + 6} cy={y + h - 32} r="6" fill="#090d16" />

          {/* Reset Button */}
          <rect x={x + 14} y={y + 4} width="16" height="12" rx="2" fill="#e2e8f0" stroke="#475569" strokeWidth="1" />
          <circle cx={x + 22} cy={y + 10} r="3.5" fill="#ef4444" />

          {/* Voltage Regulator */}
          <rect x={x + 42} y={y + h - 42} width="22" height="16" rx="1.5" fill="#0f172a" stroke="#94a3b8" strokeWidth="1" />
          <rect x={x + 45} y={y + h - 46} width="16" height="4" fill="#cbd5e1" />

          {/* 16MHz Crystal */}
          <rect x={x + 115} y={y + 46} width="24" height="10" rx="5" fill="#cbd5e1" stroke="#64748b" strokeWidth="1" />

          {/* ATmega328P 28-pin DIP IC */}
          <rect x={x + 195} y={y + 44} width="170" height="32" rx="2" fill="#0f172a" stroke="#334155" strokeWidth="1.5" />
          <path d={`M ${x + 195} ${y + 54} A 6 6 0 0 1 ${x + 195} ${y + 66}`} fill="#334155" />
          {Array.from({ length: 14 }).map((_, i) => (
            <React.Fragment key={i}>
              <rect x={x + 203 + i * 11.5} y={y + 40} width="5" height="4" fill="#cbd5e1" />
              <rect x={x + 203 + i * 11.5} y={y + 76} width="5" height="4" fill="#cbd5e1" />
            </React.Fragment>
          ))}
          <text x={x + 280} y={y + 63} textAnchor="middle" fill="#cbd5e1" fontSize="8.5" fontFamily="monospace">
            ATMEGA328P-PU
          </text>

          {/* Silkscreen Branding */}
          <text x={x + 108} y={y + 64} fill="#f8fafc" fontSize="11" fontWeight="bold" fontFamily="sans-serif">
            ARDUINO
          </text>
          <text x={x + 110} y={y + 75} fill="#bae6fd" fontSize="8" fontFamily="monospace" fontWeight="bold">
            UNO R3 • 5V
          </text>

          {/* Status LEDs: ON & L(13) */}
          <circle cx={x + w - 42} cy={y + 46} r="4.5" fill={isRunning ? '#22c55e' : '#14532d'} />
          <text x={x + w - 42} y={y + 58} textAnchor="middle" fill="#e2e8f0" fontSize="7" fontFamily="monospace">ON</text>
          <circle
            cx={x + 166}
            cy={y + 56}
            r="4.5"
            fill={pin13High ? '#fbbf24' : '#451a03'}
            style={pin13High ? { filter: 'drop-shadow(0 0 6px #fbbf24)' } : undefined}
          />
          <text x={x + 166} y={y + 68} textAnchor="middle" fill="#fde68a" fontSize="7" fontFamily="monospace">L</text>

          {/* ICSP Header */}
          {[0, 1, 2].map((c) =>
            [0, 1].map((r) => (
              <circle key={`${c}-${r}`} cx={x + w - 26 + r * 7} cy={y + 48 + c * 7} r="2" fill="#eab308" />
            ))
          )}
        </g>
      )}

      {/* ── ARDUINO NANO REAL VIEW ───────────────────────────────────────────── */}
      {board === 'nano' && (
        <g>
          <rect x={x + 16} y={y + 4} width={w - 32} height={h - 8} rx="8" fill="#1e3a8a" stroke="#60a5fa" strokeOpacity="0.5" strokeWidth="1.5" />
          {/* Mini-USB Connector */}
          <rect x={x} y={y + h / 2 - 18} width="32" height="36" rx="3" fill="#cbd5e1" stroke="#475569" strokeWidth="1.5" />
          <rect x={x + 3} y={y + h / 2 - 12} width="8" height="24" rx="1" fill="#64748b" />

          {/* Diamond-rotated ATmega328P TQFP */}
          <g transform={`translate(${x + 210}, ${y + h / 2}) rotate(45)`}>
            <rect x="-18" y="-18" width="36" height="36" rx="2" fill="#0f172a" stroke="#475569" strokeWidth="1.2" />
            <circle cx="-11" cy="-11" r="2" fill="#94a3b8" />
          </g>

          {/* White Reset Button */}
          <rect x={x + 135} y={y + h / 2 - 9} width="18" height="18" rx="3" fill="#f1f5f9" stroke="#64748b" strokeWidth="1" />
          <circle cx={x + 144} cy={y + h / 2} r="4" fill="#cbd5e1" />

          {/* Branding */}
          <text x={x + 295} y={y + h / 2 - 2} fill="#f8fafc" fontSize="11" fontWeight="bold" fontFamily="sans-serif">
            ARDUINO NANO
          </text>
          <text x={x + 295} y={y + h / 2 + 10} fill="#93c5fd" fontSize="8" fontFamily="monospace">
            ATmega328P • 5V
          </text>

          {/* LEDs */}
          <circle cx={x + 92} cy={y + h / 2 - 8} r="4" fill={isRunning ? '#22c55e' : '#14532d'} />
          <text x={x + 105} y={y + h / 2 - 5} fill="#e2e8f0" fontSize="7" fontFamily="monospace">PWR</text>
          <circle
            cx={x + 92}
            cy={y + h / 2 + 8}
            r="4"
            fill={pin13High ? '#fbbf24' : '#451a03'}
            style={pin13High ? { filter: 'drop-shadow(0 0 6px #fbbf24)' } : undefined}
          />
          <text x={x + 105} y={y + h / 2 + 11} fill="#fde68a" fontSize="7" fontFamily="monospace">L</text>

          {/* ICSP 2x3 Header */}
          {[0, 1].map((c) =>
            [0, 1, 2].map((r) => (
              <circle key={`${c}-${r}`} cx={x + w - 42 + c * 7} cy={y + h / 2 - 7 + r * 7} r="2.2" fill="#eab308" />
            ))
          )}
        </g>
      )}

      {/* ── ARDUINO MEGA 2560 REAL VIEW ──────────────────────────────────────── */}
      {board === 'mega' && (
        <g>
          <rect x={x} y={y} width={w} height={h} rx="10" fill="#0e7490" stroke="#22d3ee" strokeOpacity="0.45" strokeWidth="1.5" />
          {/* USB-B & Barrel Jack */}
          <rect x={x - 14} y={y + 18} width="42" height="36" rx="3" fill="#cbd5e1" stroke="#475569" strokeWidth="1.5" />
          <rect x={x - 10} y={y + h - 46} width="38" height="28" rx="3" fill="#1e293b" stroke="#475569" strokeWidth="1.5" />

          {/* Large ATmega2560 100-pin QFP */}
          <rect x={x + 185} y={y + 38} width="48" height="44" rx="2" fill="#0f172a" stroke="#475569" strokeWidth="1.5" />
          {Array.from({ length: 8 }).map((_, i) => (
            <React.Fragment key={i}>
              <rect x={x + 190 + i * 5} y={y + 34} width="2.5" height="4" fill="#cbd5e1" />
              <rect x={x + 190 + i * 5} y={y + 82} width="2.5" height="4" fill="#cbd5e1" />
              <rect x={x + 181} y={y + 42 + i * 4.5} width="4" height="2.5" fill="#cbd5e1" />
              <rect x={x + 233} y={y + 42 + i * 4.5} width="4" height="2.5" fill="#cbd5e1" />
            </React.Fragment>
          ))}
          <text x={x + 209} y={y + 62} textAnchor="middle" fill="#94a3b8" fontSize="6.5" fontFamily="monospace">
            ATmega2560
          </text>

          {/* Reset & Crystal */}
          <rect x={x + 14} y={y + 4} width="16" height="12" rx="2" fill="#e2e8f0" />
          <circle cx={x + 22} cy={y + 10} r="3.5" fill="#ef4444" />
          <rect x={x + 115} y={y + 52} width="24" height="10" rx="5" fill="#cbd5e1" />

          {/* Branding */}
          <text x={x + 255} y={y + 57} fill="#f8fafc" fontSize="11" fontWeight="bold" fontFamily="sans-serif">
            MEGA 2560
          </text>
          <text x={x + 255} y={y + 70} fill="#a5f3fc" fontSize="8" fontFamily="monospace">
            54 Digital • 16 Analog • 5V
          </text>

          {/* LEDs */}
          <circle cx={x + w - 42} cy={y + 52} r="4.5" fill={isRunning ? '#22c55e' : '#14532d'} />
          <text x={x + w - 42} y={y + 64} textAnchor="middle" fill="#e2e8f0" fontSize="7" fontFamily="monospace">ON</text>
          <circle
            cx={x + 162}
            cy={y + 58}
            r="4.5"
            fill={pin13High ? '#fbbf24' : '#451a03'}
            style={pin13High ? { filter: 'drop-shadow(0 0 6px #fbbf24)' } : undefined}
          />
          <text x={x + 162} y={y + 70} textAnchor="middle" fill="#fde68a" fontSize="7" fontFamily="monospace">L</text>
        </g>
      )}

      {/* ── ESP32 DEVKIT V1 REAL VIEW ────────────────────────────────────────── */}
      {board === 'esp32' && (
        <g>
          <rect x={x + 8} y={y + 2} width={w - 16} height={h - 4} rx="8" fill="#18181b" stroke="#52525b" strokeWidth="1.5" />
          {/* Micro-USB Port */}
          <rect x={x - 4} y={y + h / 2 - 14} width="24" height="28" rx="3" fill="#d4d4d8" stroke="#52525b" strokeWidth="1.5" />

          {/* EN & BOOT Tactile Buttons */}
          <rect x={x + 28} y={y + 26} width="14" height="14" rx="2" fill="#e4e4e7" stroke="#52525b" />
          <circle cx={x + 35} cy={y + 33} r="3.5" fill="#27272a" />
          <text x={x + 48} y={y + 36} fill="#a1a1aa" fontSize="6.5" fontFamily="monospace">EN</text>

          <rect x={x + 28} y={y + h - 40} width="14" height="14" rx="2" fill="#e4e4e7" stroke="#52525b" />
          <circle cx={x + 35} cy={y + h - 33} r="3.5" fill="#27272a" />
          <text x={x + 48} y={y + h - 30} fill="#a1a1aa" fontSize="6.5" fontFamily="monospace">BOOT</text>

          {/* CP2102 USB-UART & Regulator */}
          <rect x={x + 92} y={y + h / 2 - 12} width="24" height="24" rx="2" fill="#09090b" stroke="#3f3f46" />
          <rect x={x + 135} y={y + h / 2 - 10} width="18" height="20" rx="2" fill="#09090b" stroke="#71717a" />

          {/* Iconic Metal ESP-WROOM-32 RF Shield */}
          <rect x={x + 240} y={y + 28} width="136" height="62" rx="4" fill="#d4d4d8" stroke="#71717a" strokeWidth="1.5" />
          <rect x={x + 246} y={y + 33} width="124" height="52" rx="2" fill="#e4e4e7" />
          <text x={x + 308} y={y + 54} textAnchor="middle" fill="#18181b" fontSize="9.5" fontWeight="bold" fontFamily="monospace">
            ESP-WROOM-32
          </text>
          <text x={x + 308} y={y + 68} textAnchor="middle" fill="#3f3f46" fontSize="7.5" fontFamily="monospace">
            Wi-Fi + BLE • 3.3V
          </text>

          {/* PCB Meander Antenna */}
          <rect x={x + 376} y={y + 28} width="54" height="62" rx="2" fill="#09090b" stroke="#3f3f46" />
          <path
            d={`M ${x + 382} ${y + 78} V ${y + 38} H ${x + 392} V ${y + 74} H ${x + 402} V ${y + 38} H ${x + 412} V ${y + 74} H ${x + 422} V ${y + 38}`}
            fill="none"
            stroke="#eab308"
            strokeWidth="2.5"
          />

          {/* Status LEDs */}
          <circle cx={x + 178} cy={y + 48} r="4" fill={isRunning ? '#ef4444' : '#450a0a'} />
          <text x={x + 190} y={y + 51} fill="#fca5a5" fontSize="7" fontFamily="monospace">PWR</text>
          <circle
            cx={x + 178}
            cy={y + 68}
            r="4"
            fill={pin13High ? '#3b82f6' : '#172554'}
            style={pin13High ? { filter: 'drop-shadow(0 0 6px #3b82f6)' } : undefined}
          />
          <text x={x + 190} y={y + 71} fill="#93c5fd" fontSize="7" fontFamily="monospace">IO2</text>
        </g>
      )}

      {/* ── CUSTOM ADMIN-ADDED BOARD REAL VIEW ───────────────────────────────── */}
      {!['uno', 'nano', 'mega', 'esp32'].includes(board) && (
        <g>
          <rect
            x={x + 4}
            y={y + 2}
            width={w - 8}
            height={h - 4}
            rx="10"
            fill={spec.pcbColor || '#14532d'}
            stroke="#fbbf24"
            strokeOpacity="0.5"
            strokeWidth="1.5"
          />
          <rect x={x - 8} y={y + h / 2 - 16} width="28" height="32" rx="3" fill="#cbd5e1" stroke="#475569" strokeWidth="1.5" />
          <text x={x + 6} y={y + h / 2 + 24} textAnchor="middle" fill="#cbd5e1" fontSize="6" fontFamily="monospace">{spec.usb || 'USB'}</text>
          {spec.antenna && (
            <path d={`M ${x + w - 70} ${y + 34} V ${y + 84} H ${x + w - 60} V ${y + 38} H ${x + w - 50} V ${y + 84} H ${x + w - 40} V ${y + 38}`}
              fill="none" stroke="#eab308" strokeWidth="2.5" />
          )}
          <rect x={x + 165} y={y + 38} width="130" height="42" rx="4" fill="#0f172a" stroke="#475569" strokeWidth="1.5" />
          <text x={x + 230} y={y + 56} textAnchor="middle" fill="#f8fafc" fontSize="9.5" fontFamily="monospace" fontWeight="bold">
            {spec.name}
          </text>
          <text x={x + 230} y={y + 70} textAnchor="middle" fill="#94a3b8" fontSize="7.5" fontFamily="monospace">
            {spec.chip || spec.mcu || 'Custom MCU'} • {spec.voltage || '5V'}
          </text>
          {spec.info && (
            <text x={x + 230} y={y + 92} textAnchor="middle" fill="#e2e8f0" fontSize="6.5" fontFamily="sans-serif">
              {spec.info.slice(0, 64)}
            </text>
          )}
          <circle cx={x + w - 38} cy={y + h / 2} r="4.5" fill={isRunning ? '#22c55e' : '#14532d'} />
          <text x={x + w - 38} y={y + h / 2 + 12} textAnchor="middle" fill="#e2e8f0" fontSize="7" fontFamily="monospace">PWR</text>
        </g>
      )}

      {/* Render Clickable Pin Header Sockets */}
      {renderPinSockets()}
    </g>
  );
}
