import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  RotateCw,
  Trash2,
  Zap,
  Tag,
  Maximize2,
  CornerDownRight,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Undo2,
  Redo2,
  Camera,
  HelpCircle,
} from 'lucide-react';
import { BOARD_SPECS } from '../../engine/boards';
import { getBreadboardGroupHoles } from '../../engine/netlist';
import { PALETTE_COMPONENTS } from './ComponentPalette';
import RealBoardSVG from './RealBoardSVG';
import DisplayZoomModal from './DisplayZoomModal';

function buildBentWirePath(points) {
  if (!points || points.length < 2) return '';
  if (points.length === 2) {
    const [p1, p2] = points;
    const midY = (p1.y + p2.y) / 2 - Math.min(45, Math.abs(p2.x - p1.x) * 0.18 + 18);
    return `M ${p1.x} ${p1.y} Q ${(p1.x + p2.x) / 2} ${midY} ${p2.x} ${p2.y}`;
  }
  let d = `M ${points[0].x} ${points[0].y}`;
  for (let i = 1; i < points.length - 1; i++) {
    const prev = points[i - 1];
    const curr = points[i];
    const next = points[i + 1];
    const dx1 = curr.x - prev.x;
    const dy1 = curr.y - prev.y;
    const dx2 = next.x - curr.x;
    const dy2 = next.y - curr.y;
    const len1 = Math.hypot(dx1, dy1) || 1;
    const len2 = Math.hypot(dx2, dy2) || 1;
    const r = Math.min(10, len1 / 3, len2 / 3);
    const sx = curr.x - (dx1 / len1) * r;
    const sy = curr.y - (dy1 / len1) * r;
    const ex = curr.x + (dx2 / len2) * r;
    const ey = curr.y + (dy2 / len2) * r;
    d += ` L ${sx.toFixed(1)} ${sy.toFixed(1)} Q ${curr.x} ${curr.y} ${ex.toFixed(1)} ${ey.toFixed(1)}`;
  }
  const last = points[points.length - 1];
  d += ` L ${last.x} ${last.y}`;
  return d;
}

// ── LAYOUT CONSTANTS ──────────────────────────────────────────────────────────
const VW = 960;
const VH = 580;

const ARD_POS = { x: 24, y: 24, w: 460, h: 118 };
const BB_POS = { x: 24, y: 178 };

const BB = {
  COLS: 30,
  HOLE_R: 4.2,
  GAP: 14.5,
  RAIL_H: 13,
  RAIL_GAP: 13,
  PAD: 14,
};

const WIRE_PALETTE = ['#ef4444', '#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#06b6d4', '#f97316'];

// ── COORDINATE HELPERS ────────────────────────────────────────────────────────
function getArduinoPinCoords(board, customBoardSpec = null, ardPos = ARD_POS) {
  const spec = customBoardSpec || BOARD_SPECS[board] || BOARD_SPECS.uno;
  const map = {};
  const topCount = spec.topPins.length;
  const botCount = spec.bottomPins.length;

  spec.topPins.forEach((p, idx) => {
    const x = ardPos.x + 28 + idx * ((ardPos.w - 56) / Math.max(1, topCount - 1));
    const y = ardPos.y + 16;
    map[`ARD_PIN_${p.label}`] = { x, y, label: p.label, num: p.num, kind: 'digital' };
  });

  spec.bottomPins.forEach((p, idx) => {
    const x = ardPos.x + 28 + idx * ((ardPos.w - 56) / Math.max(1, botCount - 1));
    const y = ardPos.y + ardPos.h - 16;
    const nodeId = p.power ? `ARD_${p.power}` : `ARD_PIN_${p.label}`;
    map[nodeId] = { x, y, label: p.label, num: p.num, power: p.power, kind: p.power ? 'power' : 'analog' };
  });

  return map;
}

function getBreadboardHoleCoords(bbPos = BB_POS) {
  const map = {};
  const { COLS, GAP, RAIL_H, RAIL_GAP, PAD } = BB;
  const topRows = ['a', 'b', 'c', 'd', 'e'];
  const botRows = ['f', 'g', 'h', 'i', 'j'];

  for (let ci = 0; ci < COLS; ci++) {
    const cx = bbPos.x + PAD + ci * GAP + GAP / 2;

    // Top power rails
    map[`railP_top-${ci}`] = { x: cx, y: bbPos.y + PAD + RAIL_H / 2 };
    map[`railN_top-${ci}`] = { x: cx, y: bbPos.y + PAD + RAIL_H + RAIL_GAP / 2 + 2 };

    // Top terminal strip (a-e)
    topRows.forEach((row, ri) => {
      const cy = bbPos.y + PAD + RAIL_H + RAIL_GAP + 10 + ri * GAP + GAP / 2;
      map[`top-${ci}-${row}`] = { x: cx, y: cy };
    });

    // Bottom terminal strip (f-j)
    botRows.forEach((row, ri) => {
      const cy = bbPos.y + PAD + RAIL_H + RAIL_GAP + 10 + topRows.length * GAP + 12 + ri * GAP + GAP / 2;
      map[`bot-${ci}-${row}`] = { x: cx, y: cy };
    });

    // Bottom power rails
    const botRailBase = bbPos.y + PAD + RAIL_H + RAIL_GAP + 10 + (topRows.length + botRows.length) * GAP + 12 + 8;
    map[`railP_bot-${ci}`] = { x: cx, y: botRailBase };
    map[`railN_bot-${ci}`] = { x: cx, y: botRailBase + RAIL_GAP };
  }

  return map;
}

function rotatePoint(dx, dy, angleDeg, cx = 30, cy = 20) {
  const rad = ((angleDeg || 0) * Math.PI) / 180;
  const cos = Math.round(Math.cos(rad));
  const sin = Math.round(Math.sin(rad));
  const rx = dx - cx;
  const ry = dy - cy;
  return {
    dx: cx + rx * cos - ry * sin,
    dy: cy + rx * sin + ry * cos,
  };
}

function getComponentPins(comp) {
  const def = PALETTE_COMPONENTS.find((p) => p.type === comp.type);
  const pins = comp.pins || def?.pins || [];
  const rot = comp.rotation || 0;
  return pins.map((p) => {
    const defPin = def?.pins?.find((dp) => dp.id === p.id);
    const r = rotatePoint(p.dx, p.dy, rot, 30, 20);
    return {
      ...p,
      short: p.short || defPin?.short || p.id,
      nodeId: `comp-${comp.id}-${p.id}`,
      x: comp.x + r.dx,
      y: comp.y + r.dy,
      relX: r.dx - 30,
      relY: r.dy - 20,
    };
  });
}

// ── COMPONENT BODY RENDERER ──────────────────────────────────────────────────
function CanvasComponent({
  comp,
  selected,
  simState,
  serialLogs,
  status,
  wireMode,
  showPinLabels,
  pluggedPins,
  onSelect,
  onMouseDown,
  onPinClick,
  onButtonPress,
  onButtonRelease,
}) {
  const { type, x, y, color, id, rotation = 0 } = comp;
  const ledColor = comp.props?.color || comp.defaultProps?.color || color || '#ef4444';
  const linkedPin = status?.linkedPin;

  const pinLevel = (p) => {
    if (p === null || p === undefined) return 0;
    const pwm = simState?.pwmOut?.[p];
    if (pwm !== undefined && pwm > 0) return Math.min(255, pwm);
    return simState?.digitalOut?.[p] ? 255 : 0;
  };

  const isLedActive =
    type === 'LED' &&
    linkedPin !== null &&
    linkedPin !== undefined &&
    status?.hasGnd &&
    pinLevel(linkedPin) > 0;

  const isBuzzerActive =
    type === 'Buzzer' &&
    linkedPin !== null &&
    linkedPin !== undefined &&
    status?.hasGnd &&
    (simState?.buzzerFreqs?.[linkedPin] || 0) > 0;

  const isButtonPressed =
    type === 'Push Button' &&
    linkedPin !== null &&
    linkedPin !== undefined &&
    Boolean(simState?.buttonPressed?.[linkedPin]);

  const servoAngle =
    type === 'Servo Motor' && linkedPin !== null && linkedPin !== undefined
      ? simState?.servoAngles?.[linkedPin] ?? 90
      : 90;

  // RGB LED live mixed color
  const rgbR = type === 'RGB LED' ? pinLevel(status?.rPin) : 0;
  const rgbG = type === 'RGB LED' ? pinLevel(status?.gPin) : 0;
  const rgbB = type === 'RGB LED' ? pinLevel(status?.bPin) : 0;
  const isRgbActive = type === 'RGB LED' && (rgbR + rgbG + rgbB > 0) && (status?.hasGnd || true);
  const rgbHex = `rgb(${rgbR}, ${rgbG}, ${rgbB})`;

  // DC Motor live spin state & direction
  const motorPosLvl = type === 'DC Motor' ? pinLevel(status?.posPin) : 0;
  const motorNegLvl = type === 'DC Motor' ? pinLevel(status?.negPin) : 0;
  const motorDirectPower = type === 'DC Motor' && Boolean(simState?.running && status?.has5V && status?.hasGnd);
  const motorDir =
    motorPosLvl > 0 && motorNegLvl === 0
      ? 1
      : motorNegLvl > 0 && motorPosLvl === 0
      ? -1
      : motorDirectPower
      ? 1
      : 0;
  const motorSpeedDur = motorDir !== 0 ? `${Math.max(0.28, 1.1 - (Math.max(motorPosLvl, motorNegLvl, 180) / 255) * 0.75).toFixed(2)}s` : '0s';

  // Relay live energized state
  const isRelayOn =
    type === 'Relay Module' &&
    linkedPin !== null &&
    linkedPin !== undefined &&
    pinLevel(linkedPin) > 0;

  // OLED 0.96 I2C live screen state
  const isOledOn =
    type === 'OLED 0.96 I2C' &&
    Boolean(simState?.running) &&
    (status?.has5V || status?.linkedPin !== null);
  const oledLastLog =
    type === 'OLED 0.96 I2C' && Array.isArray(serialLogs) && serialLogs.length > 0
      ? String(serialLogs[serialLogs.length - 1]?.text || serialLogs[serialLogs.length - 1] || '').slice(0, 10)
      : 'READY';

  // 8x8 LED Matrix live state
  const isMatrixOn =
    type === 'LED Matrix 8x8' &&
    Boolean(simState?.running) &&
    (pinLevel(status?.dinPin) > 0 || pinLevel(status?.clkPin) > 0 || (status?.has5V && status?.hasGnd));

  const pins = getComponentPins(comp);

  return (
    <g
      onMouseDown={(e) => onMouseDown(e, comp)}
      onClick={(e) => {
        e.stopPropagation();
        onSelect(id);
      }}
      style={{ cursor: wireMode ? 'crosshair' : 'grab', userSelect: 'none' }}
    >
      {/* Rotated visual body */}
      <g transform={`translate(${x},${y}) rotate(${rotation}, 30, 20)`}>
        {selected && (
          <rect
            x="-6"
            y="-6"
            width="72"
            height="54"
            rx="6"
            fill="rgba(251,191,36,0.06)"
            stroke="#fbbf24"
            strokeWidth="1.5"
            strokeDasharray="4 2"
          />
        )}

        {type === 'Resistor' && (
          <>
            <line x1="0" y1="20" x2="13" y2="20" stroke="#cbd5e1" strokeWidth="2" />
            <rect x="12" y="12.5" width="36" height="15" rx="7" fill="#e8c39a" stroke="#a16207" strokeWidth="1.2" />
            <rect x="15" y="14" width="30" height="3.5" rx="1.7" fill="#fff7ed" opacity="0.55" />
            <rect x="19" y="12.8" width="3.4" height="14.4" fill="#dc2626" />
            <rect x="25" y="12.8" width="3.4" height="14.4" fill="#dc2626" />
            <rect x="31" y="12.8" width="3.4" height="14.4" fill="#92400e" />
            <rect x="40" y="12.8" width="2.6" height="14.4" fill="#d4af37" />
            <line x1="47" y1="20" x2="60" y2="20" stroke="#cbd5e1" strokeWidth="2" />
            <text x="30" y="8" textAnchor="middle" fill="#fbbf24" fontSize="8" fontFamily="monospace" fontWeight="bold">
              {comp.props?.resistance ?? comp.defaultProps?.resistance ?? 220}Ω
            </text>
          </>
        )}

        {type === 'LED' && (
          <g style={isLedActive ? { filter: `drop-shadow(0 0 10px ${ledColor})` } : undefined}>
            <line x1="22" y1="30" x2="22" y2="42" stroke="#cbd5e1" strokeWidth="2" />
            <line x1="38" y1="30" x2="38" y2="37" stroke="#cbd5e1" strokeWidth="2" />
            <rect x="17" y="26" width="26" height="4.5" rx="1" fill={ledColor} opacity="0.9" />
            <path d="M 18 27 L 18 16 A 12 12 0 0 1 42 16 L 42 27 Z"
              fill={isLedActive ? ledColor : ledColor}
              fillOpacity={isLedActive ? 0.95 : 0.45}
              stroke={ledColor} strokeWidth="1.6" />
            <ellipse cx="25" cy="13" rx="3.2" ry="5" fill="#ffffff" opacity="0.5" transform="rotate(-18 25 13)" />
            <path d="M 24 27 L 28 17 L 32 27" fill="none" stroke="#e2e8f0" strokeWidth="1.4" opacity="0.8" />
            <text x="14" y="40" fill="#fca5a5" fontSize="7" fontFamily="monospace">+</text>
            <text x="42" y="40" fill="#93c5fd" fontSize="7" fontFamily="monospace">−</text>
            {isLedActive && (
              <>
                <line x1="44" y1="8" x2="50" y2="2" stroke={ledColor} strokeWidth="1.8" strokeLinecap="round" />
                <line x1="16" y1="8" x2="10" y2="2" stroke={ledColor} strokeWidth="1.8" strokeLinecap="round" />
              </>
            )}
          </g>
        )}

        {type === 'Diode' && (
          <>
            <line x1="0" y1="20" x2="15" y2="20" stroke="#cbd5e1" strokeWidth="2" />
            <rect x="15" y="13.5" width="30" height="13" rx="3" fill="#171717" stroke="#404040" strokeWidth="1.2" />
            <rect x="17" y="15" width="24" height="3" rx="1.5" fill="#ffffff" opacity="0.18" />
            <rect x="38" y="13.5" width="4" height="13" fill="#e5e7eb" />
            <text x="26" y="23.5" textAnchor="middle" fill="#d4d4d8" fontSize="5.5" fontFamily="monospace">1N4007</text>
            <line x1="45" y1="20" x2="60" y2="20" stroke="#cbd5e1" strokeWidth="2" />
          </>
        )}

        {type === 'Push Button' && (
          <>
            <line x1="10" y1="4" x2="10" y2="12" stroke="#94a3b8" strokeWidth="2" />
            <line x1="50" y1="4" x2="50" y2="12" stroke="#94a3b8" strokeWidth="2" />
            <line x1="10" y1="28" x2="10" y2="36" stroke="#94a3b8" strokeWidth="2" />
            <line x1="50" y1="28" x2="50" y2="36" stroke="#94a3b8" strokeWidth="2" />
            <rect x="10" y="8" width="40" height="24" rx="4" fill="#1e293b" stroke="#64748b" strokeWidth="1.5" />
            <circle
              cx="30"
              cy="20"
              r="8"
              fill={isButtonPressed ? '#fbbf24' : color}
              stroke="#e2e8f0"
              strokeWidth="1.5"
              style={{ cursor: 'pointer' }}
              onPointerDown={(e) => {
                if (linkedPin !== null && linkedPin !== undefined && onButtonPress) {
                  e.stopPropagation();
                  onButtonPress(linkedPin);
                }
              }}
              onPointerUp={(e) => {
                if (linkedPin !== null && linkedPin !== undefined && onButtonRelease) {
                  e.stopPropagation();
                  onButtonRelease(linkedPin);
                }
              }}
            />
          </>
        )}

        {type === 'Capacitor' && (
          <>
            <line x1="24" y1="32" x2="24" y2="42" stroke="#cbd5e1" strokeWidth="2" />
            <line x1="36" y1="32" x2="36" y2="38" stroke="#cbd5e1" strokeWidth="2" />
            <rect x="18" y="6" width="24" height="27" rx="3" fill="#1e3a8a" stroke="#93c5fd" strokeWidth="1.2" />
            <ellipse cx="30" cy="7" rx="12" ry="3" fill="#cbd5e1" stroke="#94a3b8" strokeWidth="1" />
            <path d="M 24 7 L 36 7 M 30 4.5 L 30 9.5" stroke="#64748b" strokeWidth="1" />
            <rect x="35" y="9" width="6" height="24" fill="#e2e8f0" opacity="0.9" />
            <text x="38" y="18" textAnchor="middle" fill="#1e3a8a" fontSize="8" fontWeight="bold">−</text>
            <text x="27" y="22" textAnchor="middle" fill="#ffffff" fontSize="6" fontFamily="monospace">
              {comp.defaultProps?.capacitance || '100µF'}
            </text>
          </>
        )}

        {type === 'Buzzer' && (
          <g style={isBuzzerActive ? { filter: 'drop-shadow(0 0 8px #f59e0b)' } : undefined}>
            <circle cx="30" cy="22" r="15" fill="#0f172a" stroke={isBuzzerActive ? '#fbbf24' : color} strokeWidth="2" />
            <circle cx="30" cy="22" r="6" fill={isBuzzerActive ? '#fbbf24' : color} opacity={isBuzzerActive ? 1 : 0.45} />
            <line x1="8" y1="22" x2="15" y2="22" stroke="#94a3b8" strokeWidth="2" />
            <line x1="45" y1="22" x2="52" y2="22" stroke="#94a3b8" strokeWidth="2" />
            <text x="30" y="45" textAnchor="middle" fill={color} fontSize="7" fontFamily="monospace">
              BUZZER
            </text>
          </g>
        )}

        {type === 'Potentiometer' && (
          <>
            <rect x="6" y="4" width="48" height="30" rx="5" fill="#0f172a" stroke={color} strokeWidth="2" />
            <circle cx="30" cy="19" r="8" fill="none" stroke={color} strokeWidth="2" />
            <line x1="30" y1="19" x2="30" y2="11" stroke="#fbbf24" strokeWidth="2" />
            <line x1="8" y1="34" x2="8" y2="40" stroke="#94a3b8" strokeWidth="2" />
            <line x1="30" y1="34" x2="30" y2="40" stroke="#94a3b8" strokeWidth="2" />
            <line x1="52" y1="34" x2="52" y2="40" stroke="#94a3b8" strokeWidth="2" />
          </>
        )}

        {type === 'Servo Motor' && (
          <>
            <rect x="6" y="6" width="48" height="28" rx="4" fill="#0f172a" stroke={color} strokeWidth="2" />
            <circle cx="36" cy="20" r="7" fill="#1e293b" stroke={color} strokeWidth="1.5" />
            <line
              x1="36"
              y1="20"
              x2="36"
              y2="8"
              stroke="#fbbf24"
              strokeWidth="3"
              strokeLinecap="round"
              style={{ transformOrigin: '36px 20px', transform: `rotate(${servoAngle - 90}deg)` }}
            />
            <line x1="10" y1="34" x2="10" y2="42" stroke="#f59e0b" strokeWidth="2" />
            <line x1="30" y1="34" x2="30" y2="42" stroke="#ef4444" strokeWidth="2" />
            <line x1="50" y1="34" x2="50" y2="42" stroke="#64748b" strokeWidth="2" />
          </>
        )}

        {type === 'Ultrasonic HC-SR04' && (
          <>
            <rect x="2" y="6" width="56" height="28" rx="4" fill="#0e7490" stroke="#22d3ee" strokeWidth="1.5" />
            <circle cx="16" cy="20" r="8" fill="#0f172a" stroke="#cbd5e1" strokeWidth="1.5" />
            <circle cx="44" cy="20" r="8" fill="#0f172a" stroke="#cbd5e1" strokeWidth="1.5" />
            <line x1="6" y1="34" x2="6" y2="42" stroke="#ef4444" strokeWidth="2" />
            <line x1="22" y1="34" x2="22" y2="42" stroke="#22d3ee" strokeWidth="2" />
            <line x1="38" y1="34" x2="38" y2="42" stroke="#a855f7" strokeWidth="2" />
            <line x1="54" y1="34" x2="54" y2="42" stroke="#64748b" strokeWidth="2" />
          </>
        )}

        {type === 'Power (5V)' && (
          <>
            <line x1="20" y1="0" x2="20" y2="8" stroke="#94a3b8" strokeWidth="2" />
            <circle cx="20" cy="22" r="14" fill="#0f172a" stroke={color} strokeWidth="2" />
            <text x="20" y="26" textAnchor="middle" fill={color} fontSize="10" fontWeight="bold">5V</text>
          </>
        )}

        {type === 'Power (3.3V)' && (
          <>
            <line x1="20" y1="0" x2="20" y2="8" stroke="#94a3b8" strokeWidth="2" />
            <circle cx="20" cy="22" r="14" fill="#0f172a" stroke={color} strokeWidth="2" />
            <text x="20" y="25" textAnchor="middle" fill={color} fontSize="8.5" fontWeight="bold">3.3V</text>
          </>
        )}

        {type === 'RGB LED' && (
          <g style={isRgbActive ? { filter: `drop-shadow(0 0 11px ${rgbHex})` } : undefined}>
            <circle
              cx="30"
              cy="18"
              r="13"
              fill={isRgbActive ? rgbHex : '#1e293b'}
              fillOpacity={isRgbActive ? 0.92 : 0.85}
              stroke={isRgbActive ? '#ffffff' : '#cbd5e1'}
              strokeWidth="1.8"
            />
            <circle cx="24" cy="16" r="3.6" fill="#ef4444" opacity={rgbR > 0 ? 1 : 0.35} />
            <circle cx="36" cy="16" r="3.6" fill="#22c55e" opacity={rgbG > 0 ? 1 : 0.35} />
            <circle cx="30" cy="23" r="3.6" fill="#3b82f6" opacity={rgbB > 0 ? 1 : 0.35} />
            {isRgbActive && (
              <>
                <line x1="40" y1="6" x2="46" y2="1" stroke={rgbHex} strokeWidth="1.8" strokeLinecap="round" />
                <line x1="20" y1="6" x2="14" y2="1" stroke={rgbHex} strokeWidth="1.8" strokeLinecap="round" />
              </>
            )}
            <line x1="8" y1="30" x2="8" y2="40" stroke="#ef4444" strokeWidth="2" />
            <line x1="22" y1="30" x2="22" y2="40" stroke="#64748b" strokeWidth="2" />
            <line x1="38" y1="30" x2="38" y2="40" stroke="#22c55e" strokeWidth="2" />
            <line x1="52" y1="30" x2="52" y2="40" stroke="#3b82f6" strokeWidth="2" />
          </g>
        )}

        {type === 'Slide Switch' && (
          <>
            <rect x="6" y="10" width="48" height="18" rx="4" fill="#0f172a" stroke="#64748b" strokeWidth="1.5" />
            <rect x="12" y="13" width="16" height="12" rx="2" fill={color} />
            <line x1="10" y1="28" x2="10" y2="38" stroke="#94a3b8" strokeWidth="2" />
            <line x1="30" y1="28" x2="30" y2="38" stroke="#94a3b8" strokeWidth="2" />
            <line x1="50" y1="28" x2="50" y2="38" stroke="#94a3b8" strokeWidth="2" />
          </>
        )}

        {type === 'Transistor NPN' && (
          <>
            <path d="M 15 30 L 15 16 A 15 13 0 0 1 45 16 L 45 30 Z" fill="#171717" stroke="#525252" strokeWidth="1.4" />
            <rect x="15" y="27" width="30" height="3" fill="#262626" />
            <ellipse cx="23" cy="13" rx="3" ry="5" fill="#ffffff" opacity="0.16" transform="rotate(-16 23 13)" />
            <text x="30" y="22" textAnchor="middle" fill="#d4d4d8" fontSize="6.5" fontFamily="monospace">2N2222</text>
            <line x1="20" y1="30" x2="20" y2="42" stroke="#cbd5e1" strokeWidth="2" />
            <line x1="30" y1="30" x2="30" y2="42" stroke="#cbd5e1" strokeWidth="2" />
            <line x1="40" y1="30" x2="40" y2="42" stroke="#cbd5e1" strokeWidth="2" />
          </>
        )}

        {type === 'Photoresistor (LDR)' && (
          <>
            <line x1="0" y1="20" x2="16" y2="20" stroke="#94a3b8" strokeWidth="2.5" />
            <circle cx="30" cy="20" r="13" fill="#78350f" stroke="#eab308" strokeWidth="2" />
            <path d="M 21 20 Q 25 13 30 20 T 39 20" fill="none" stroke="#fde047" strokeWidth="2" />
            <line x1="44" y1="20" x2="60" y2="20" stroke="#94a3b8" strokeWidth="2.5" />
          </>
        )}

        {type === 'DC Motor' && (
          <g style={motorDir !== 0 ? { filter: 'drop-shadow(0 0 8px rgba(14,165,233,0.7))' } : undefined}>
            <circle cx="30" cy="18" r="14" fill="#0f172a" stroke={motorDir !== 0 ? '#38bdf8' : color} strokeWidth="2" />
            {/* Spinning rotor blades */}
            <g>
              <line x1="30" y1="7" x2="30" y2="29" stroke={motorDir !== 0 ? '#38bdf8' : '#475569'} strokeWidth="2" strokeLinecap="round" />
              <line x1="19" y1="18" x2="41" y2="18" stroke={motorDir !== 0 ? '#38bdf8' : '#475569'} strokeWidth="2" strokeLinecap="round" />
              {motorDir !== 0 && (
                <animateTransform
                  attributeName="transform"
                  type="rotate"
                  from={motorDir > 0 ? '0 30 18' : '360 30 18'}
                  to={motorDir > 0 ? '360 30 18' : '0 30 18'}
                  dur={motorSpeedDur}
                  repeatCount="indefinite"
                />
              )}
            </g>
            <circle cx="30" cy="18" r="5" fill="#1e293b" stroke={motorDir !== 0 ? '#fbbf24' : '#64748b'} strokeWidth="1.5" />
            <text x="30" y="21" textAnchor="middle" fill={motorDir !== 0 ? '#fef08a' : color} fontSize="7" fontWeight="bold">
              M
            </text>
            {motorDir !== 0 && (
              <text x="30" y="2" textAnchor="middle" fill="#38bdf8" fontSize="6.5" fontFamily="monospace" fontWeight="bold">
                {motorDir > 0 ? '↻ FWD' : '↺ REV'}
              </text>
            )}
            <line x1="10" y1="30" x2="10" y2="40" stroke="#ef4444" strokeWidth="2" />
            <line x1="50" y1="30" x2="50" y2="40" stroke="#64748b" strokeWidth="2" />
          </g>
        )}

        {type === 'Relay Module' && (
          <g style={isRelayOn ? { filter: 'drop-shadow(0 0 8px rgba(34,197,94,0.65))' } : undefined}>
            <rect
              x="4"
              y="4"
              width="52"
              height="30"
              rx="4"
              fill={isRelayOn ? '#1d4ed8' : '#1e3a8a'}
              stroke={isRelayOn ? '#4ade80' : '#60a5fa'}
              strokeWidth="1.6"
            />
            {/* Status LED */}
            <circle cx="11" cy="11" r="2.6" fill={isRelayOn ? '#4ade80' : '#334155'} />
            {/* Animated internal switch contact */}
            <line x1="18" y1="12" x2="27" y2={isRelayOn ? '8' : '15'} stroke={isRelayOn ? '#fef08a' : '#94a3b8'} strokeWidth="1.6" strokeLinecap="round" />
            <circle cx="29" cy="8" r="1.5" fill={isRelayOn ? '#4ade80' : '#64748b'} />
            <circle cx="29" cy="15" r="1.5" fill={!isRelayOn ? '#fbbf24' : '#64748b'} />
            <text x="43" y="13" textAnchor="middle" fill={isRelayOn ? '#86efac' : '#cbd5e1'} fontSize="6.5" fontFamily="monospace" fontWeight="bold">
              {isRelayOn ? 'ON' : 'OFF'}
            </text>
            <text x="30" y="27" textAnchor="middle" fill="#fff" fontSize="7" fontFamily="monospace" fontWeight="bold">
              RELAY 5V
            </text>
            <line x1="8" y1="34" x2="8" y2="40" stroke="#ef4444" strokeWidth="2" />
            <line x1="24" y1="34" x2="24" y2="40" stroke="#fbbf24" strokeWidth="2" />
            <line x1="40" y1="34" x2="40" y2="40" stroke="#64748b" strokeWidth="2" />
            <line x1="54" y1="34" x2="54" y2="40" stroke="#22c55e" strokeWidth="2" />
          </g>
        )}

        {type === 'DHT11 Sensor' && (
          <>
            <rect x="10" y="4" width="40" height="30" rx="4" fill="#0284c7" stroke="#7dd3fc" strokeWidth="1.5" />
            <line x1="17" y1="12" x2="43" y2="12" stroke="#0f172a" strokeWidth="2" />
            <line x1="17" y1="19" x2="43" y2="19" stroke="#0f172a" strokeWidth="2" />
            <line x1="17" y1="26" x2="43" y2="26" stroke="#0f172a" strokeWidth="2" />
            <line x1="10" y1="34" x2="10" y2="42" stroke="#ef4444" strokeWidth="2" />
            <line x1="30" y1="34" x2="30" y2="42" stroke="#22d3ee" strokeWidth="2" />
            <line x1="50" y1="34" x2="50" y2="42" stroke="#64748b" strokeWidth="2" />
          </>
        )}

        {type === 'PIR Motion' && (
          <>
            <rect x="6" y="6" width="48" height="28" rx="4" fill="#0f766e" stroke="#2dd4bf" strokeWidth="1.5" />
            <circle cx="30" cy="20" r="11" fill="#f8fafc" stroke="#94a3b8" strokeWidth="1.5" />
            <circle cx="30" cy="20" r="6" fill="none" stroke="#94a3b8" strokeDasharray="2 2" />
            <line x1="10" y1="34" x2="10" y2="42" stroke="#ef4444" strokeWidth="2" />
            <line x1="30" y1="34" x2="30" y2="42" stroke="#fbbf24" strokeWidth="2" />
            <line x1="50" y1="34" x2="50" y2="42" stroke="#64748b" strokeWidth="2" />
          </>
        )}

        {type === 'IR Sensor' && (
          <>
            <rect x="6" y="6" width="48" height="28" rx="4" fill="#1e293b" stroke={color} strokeWidth="1.5" />
            <circle cx="20" cy="20" r="5" fill="#0f172a" stroke="#94a3b8" strokeWidth="1.5" />
            <circle cx="40" cy="20" r="5" fill="#e2e8f0" stroke="#94a3b8" strokeWidth="1.5" />
            <line x1="10" y1="34" x2="10" y2="42" stroke="#ef4444" strokeWidth="2" />
            <line x1="30" y1="34" x2="30" y2="42" stroke="#fbbf24" strokeWidth="2" />
            <line x1="50" y1="34" x2="50" y2="42" stroke="#64748b" strokeWidth="2" />
          </>
        )}

        {type === '7-Segment Display' && (
          <>
            <rect x="10" y="2" width="40" height="32" rx="3" fill="#0f172a" stroke="#475569" strokeWidth="1.5" />
            <text x="30" y="26" textAnchor="middle" fill="#ef4444" fontSize="22" fontFamily="monospace" fontWeight="bold">8</text>
            <line x1="8" y1="34" x2="8" y2="42" stroke="#94a3b8" strokeWidth="2" />
            <line x1="22" y1="34" x2="22" y2="42" stroke="#94a3b8" strokeWidth="2" />
            <line x1="36" y1="34" x2="36" y2="42" stroke="#64748b" strokeWidth="2" />
            <line x1="50" y1="34" x2="50" y2="42" stroke="#94a3b8" strokeWidth="2" />
          </>
        )}

        {type === 'I2C LCD 16x2' && (
          <>
            <rect x="2" y="4" width="56" height="30" rx="4" fill="#14532d" stroke="#22c55e" strokeWidth="1.5" />
            <rect x="7" y="9" width="46" height="18" rx="2" fill="#84cc16" />
            <text x="30" y="20" textAnchor="middle" fill="#14532d" fontSize="6.5" fontFamily="monospace" fontWeight="bold">LCD 16x2</text>
            <line x1="8" y1="34" x2="8" y2="42" stroke="#64748b" strokeWidth="2" />
            <line x1="22" y1="34" x2="22" y2="42" stroke="#ef4444" strokeWidth="2" />
            <line x1="38" y1="34" x2="38" y2="42" stroke="#38bdf8" strokeWidth="2" />
            <line x1="52" y1="34" x2="52" y2="42" stroke="#a855f7" strokeWidth="2" />
          </>
        )}

        {type === 'GND' && (
          <>
            <line x1="20" y1="0" x2="20" y2="12" stroke="#94a3b8" strokeWidth="2" />
            <line x1="6" y1="12" x2="34" y2="12" stroke={color} strokeWidth="2.5" />
            <line x1="10" y1="18" x2="30" y2="18" stroke={color} strokeWidth="2" />
            <line x1="14" y1="24" x2="26" y2="24" stroke={color} strokeWidth="1.5" />
          </>
        )}

        {type === 'OLED 0.96 I2C' && (
          <g style={isOledOn ? { filter: 'drop-shadow(0 0 8px rgba(34,211,238,0.6))' } : undefined}>
            <rect x="2" y="2" width="56" height="33" rx="4" fill="#0f172a" stroke="#22d3ee" strokeWidth="1.6" />
            <rect x="6" y="6" width="48" height="24" rx="2" fill="#020617" stroke="#1e293b" strokeWidth="1" />
            {/* Dual-color OLED top yellow bar */}
            <text x="30" y="13" textAnchor="middle" fill={isOledOn ? '#facc15' : '#475569'} fontSize="5.5" fontFamily="monospace" fontWeight="bold">
              {isOledOn ? 'OLED 128x64' : 'OLED 0.96"'}
            </text>
            <text x="30" y="24" textAnchor="middle" fill={isOledOn ? '#22d3ee' : '#334155'} fontSize="6" fontFamily="monospace" fontWeight="bold">
              {isOledOn ? oledLastLog : 'OFF'}
            </text>
            {(comp.pins || []).map((p) => (
              <line key={p.id} x1={p.dx} y1="35" x2={p.dx} y2={p.dy} stroke="#94a3b8" strokeWidth="2" />
            ))}
          </g>
        )}

        {type === 'LED Matrix 8x8' && (
          <g style={isMatrixOn ? { filter: 'drop-shadow(0 0 8px rgba(239,68,68,0.65))' } : undefined}>
            <rect x="4" y="2" width="52" height="33" rx="3" fill="#0f172a" stroke="#ef4444" strokeWidth="1.5" />
            {/* 8x8 mini dot matrix grid */}
            {Array.from({ length: 64 }).map((_, idx) => {
              const r = Math.floor(idx / 8);
              const c = idx % 8;
              // Heart/smile pattern lit when active
              const heartPixels = new Set([
                9, 10, 13, 14,
                16, 17, 18, 19, 20, 21, 22, 23,
                24, 25, 26, 27, 28, 29, 30, 31,
                33, 34, 35, 36, 37, 38,
                42, 43, 44, 45,
                51, 52,
              ]);
              const lit = isMatrixOn && heartPixels.has(idx);
              return (
                <circle
                  key={idx}
                  cx={11 + c * 5.4}
                  cy={6.5 + r * 3.4}
                  r="1.35"
                  fill={lit ? '#ff3b3b' : '#291518'}
                />
              );
            })}
            {(comp.pins || []).map((p) => (
              <line key={p.id} x1={p.dx} y1="35" x2={p.dx} y2={p.dy} stroke="#94a3b8" strokeWidth="2" />
            ))}
          </g>
        )}

        {(comp.isCustom || (comp.isModule && type !== 'OLED 0.96 I2C' && type !== 'LED Matrix 8x8')) && (
          <>
            <rect x="3" y="3" width="54" height="32" rx="3" fill="#14532d" stroke={color || '#22c55e'} strokeWidth="1.6" />
            <rect x="18" y="9" width="24" height="13" rx="1.5" fill="#171717" stroke="#404040" strokeWidth="1" />
            <circle cx="21.5" cy="12" r="1.4" fill="#d4d4d8" />
            <circle cx="8" cy="8" r="2" fill="#fbbf24" stroke="#92400e" strokeWidth="0.8" />
            <circle cx="52" cy="8" r="2" fill="#fbbf24" stroke="#92400e" strokeWidth="0.8" />
            <text x="30" y="30" textAnchor="middle" fill="#ffffff" fontSize="6.2" fontFamily="monospace" fontWeight="bold">
              {(comp.label || comp.type).slice(0, 12)}
            </text>
            {(comp.pins || []).map((p) => (
              <g key={p.id}>
                <rect x={p.dx - 2} y="33" width="4" height="4" fill="#111" />
                <line x1={p.dx} y1="35" x2={p.dx} y2={p.dy} stroke="#fbbf24" strokeWidth="2" />
              </g>
            ))}
          </>
        )}

        {comp.isIC && (
          <>
            {(comp.pins || []).map((p) => (
              <path
                key={p.id}
                d={p.dy < 20 ? `M ${p.dx} 8 L ${p.dx} 3 L ${p.dx + 2} 3` : `M ${p.dx} 32 L ${p.dx} 37 L ${p.dx + 2} 37`}
                fill="none" stroke="#d4d4d8" strokeWidth="2.2"
              />
            ))}
            <rect x="4" y="8" width="52" height="24" rx="2" fill="#171717" stroke="#525252" strokeWidth="1.4" />
            <rect x="6" y="9.5" width="48" height="3" rx="1.5" fill="#ffffff" opacity="0.10" />
            <path d="M 4 15 A 5 5 0 0 1 4 25" fill="#0a0a0a" stroke="#525252" strokeWidth="1" />
            <circle cx="10" cy="13" r="1.8" fill="#e5e7eb" />
            <text x="32" y="21" textAnchor="middle" fill="#f5f5f5" fontSize="7" fontFamily="monospace" fontWeight="bold" letterSpacing="0.5">
              {comp.type.replace('IC ', '').slice(0, 9)}
            </text>
            <text x="32" y="29" textAnchor="middle" fill="#a3a3a3" fontSize="4.8" fontFamily="monospace">
              সরলীকৃত
            </text>
          </>
        )}
      </g>

      {/* Status badge if wired to an Arduino pin */}
      {linkedPin !== null && linkedPin !== undefined && (
        <g transform={`translate(${x + 30}, ${y - 10})`}>
          <rect x="-18" y="-8" width="36" height="13" rx="4" fill="#0f172a" stroke="#334155" strokeWidth="1" />
          <text x="0" y="1" textAnchor="middle" fill="#34d399" fontSize="7.5" fontFamily="monospace">
            Pin {status.pinLabel}
          </text>
        </g>
      )}

      {/* Clickable Pin Terminals + Pin Name Badges */}
      {pins.map((pin) => {
        const labelText = pin.short || pin.id;
        const badgeW = Math.max(16, labelText.length * 5.2 + 6);
        const lx = pin.relX < -10 ? pin.x - badgeW / 2 - 7 : pin.relX > 10 ? pin.x + badgeW / 2 + 7 : pin.x;
        const ly = pin.relY < -8 ? pin.y - 11 : pin.relY > 8 ? pin.y + 13 : pin.y + 13;
        const pluggedHole = pluggedPins?.[pin.nodeId];

        return (
          <g
            key={pin.id}
            onClick={(e) => {
              e.stopPropagation();
              onPinClick(pin.nodeId, pin.x, pin.y);
            }}
            style={{ cursor: 'crosshair' }}
          >
            {pluggedHole && (
              <circle
                cx={pin.x}
                cy={pin.y}
                r="8"
                fill="rgba(34,197,94,0.22)"
                stroke="#22c55e"
                strokeWidth="1.5"
              />
            )}
            <circle
              cx={pin.x}
              cy={pin.y}
              r="5.5"
              fill={pluggedHole ? '#14532d' : '#0f172a'}
              stroke={pluggedHole ? '#4ade80' : '#fbbf24'}
              strokeWidth="1.5"
              opacity="0.95"
            />
            <circle cx={pin.x} cy={pin.y} r="2.2" fill={pluggedHole ? '#4ade80' : '#fbbf24'} />
            {(showPinLabels || selected) && (
              <g pointerEvents="none">
                <rect
                  x={lx - badgeW / 2}
                  y={ly - 6}
                  width={badgeW}
                  height="11"
                  rx="3"
                  fill="#0f172a"
                  fillOpacity="0.92"
                  stroke={pluggedHole ? '#22c55e' : '#475569'}
                  strokeWidth="0.8"
                />
                <text
                  x={lx}
                  y={ly + 2}
                  textAnchor="middle"
                  fill={pluggedHole ? '#86efac' : '#fde68a'}
                  fontSize="6.8"
                  fontFamily="monospace"
                  fontWeight="bold"
                >
                  {labelText}
                </text>
              </g>
            )}
            <title>
              {`${comp.label}: ${pin.label} (${labelText})${pluggedHole ? ` — Breadboard-এ সংযুক্ত (${pluggedHole})` : ''}`}
            </title>
          </g>
        );
      })}
    </g>
  );
}

// ── REALISTIC TINKERCAD BREADBOARD ───────────────────────────────────────────
function Breadboard({ bbPos = BB_POS, holeCoords, hoveredHole, onHoverHole, onHoleClick, activeConnections, onStartDrag }) {
  const { COLS, HOLE_R, GAP, RAIL_H, RAIL_GAP, PAD } = BB;
  const topRows = ['a', 'b', 'c', 'd', 'e'];
  const botRows = ['f', 'g', 'h', 'i', 'j'];

  const bbWidth = COLS * GAP + PAD * 2;
  const bbHeight = PAD * 2 + RAIL_H + RAIL_GAP + 10 + (topRows.length + botRows.length) * GAP + 12 + 8 + RAIL_GAP + 12;

  const highlightedHoles = useMemo(
    () => new Set(getBreadboardGroupHoles(hoveredHole)),
    [hoveredHole]
  );

  const renderHole = (id, defaultColor = '#1e293b') => {
    const pt = holeCoords[id];
    if (!pt) return null;
    const isHoveredGroup = highlightedHoles.has(id);
    const isWired = activeConnections?.has(id);

    return (
      <g
        key={id}
        onMouseEnter={() => onHoverHole(id)}
        onMouseLeave={() => onHoverHole(null)}
        onClick={(e) => {
          e.stopPropagation();
          onHoleClick(id, pt.x, pt.y);
        }}
        style={{ cursor: 'crosshair' }}
      >
        {isHoveredGroup && (
          <circle cx={pt.x} cy={pt.y} r={HOLE_R + 2.5} fill="none" stroke="#4ade80" strokeWidth="1.6" />
        )}
        <rect
          x={pt.x - HOLE_R}
          y={pt.y - HOLE_R}
          width={HOLE_R * 2}
          height={HOLE_R * 2}
          rx="1.5"
          fill={isWired ? '#fbbf24' : defaultColor}
          stroke="#0f172a"
          strokeWidth="1"
        />
      </g>
    );
  };

  return (
    <g>
      {/* Breadboard body (draggable) */}
      <rect
        x={bbPos.x}
        y={bbPos.y}
        width={bbWidth}
        height={bbHeight}
        rx="8"
        fill="#f1f5f9"
        stroke="#94a3b8"
        strokeWidth="2"
        style={{ cursor: 'grab' }}
        onMouseDown={onStartDrag}
        onPointerDown={onStartDrag}
      />
      {/* Top & bottom power rail stripes */}
      <line
        x1={bbPos.x + PAD}
        y1={bbPos.y + PAD + 2}
        x2={bbPos.x + bbWidth - PAD}
        y2={bbPos.y + PAD + 2}
        stroke="#ef4444"
        strokeWidth="1.5"
        pointerEvents="none"
      />
      <line
        x1={bbPos.x + PAD}
        y1={bbPos.y + PAD + RAIL_H + RAIL_GAP + 6}
        x2={bbPos.x + bbWidth - PAD}
        y2={bbPos.y + PAD + RAIL_H + RAIL_GAP + 6}
        stroke="#3b82f6"
        strokeWidth="1.5"
        pointerEvents="none"
      />

      {/* Center IC ravine */}
      <rect
        x={bbPos.x + PAD}
        y={bbPos.y + PAD + RAIL_H + RAIL_GAP + 10 + topRows.length * GAP + 2}
        width={COLS * GAP}
        height="8"
        rx="2"
        fill="#cbd5e1"
        pointerEvents="none"
      />

      {/* Row labels */}
      {topRows.map((row, ri) => (
        <text
          key={row}
          x={bbPos.x + 7}
          y={bbPos.y + PAD + RAIL_H + RAIL_GAP + 10 + ri * GAP + GAP / 2 + 3}
          fill="#475569"
          fontSize="8"
          fontFamily="monospace"
          fontWeight="bold"
          pointerEvents="none"
        >
          {row}
        </text>
      ))}
      {botRows.map((row, ri) => (
        <text
          key={row}
          x={bbPos.x + 7}
          y={bbPos.y + PAD + RAIL_H + RAIL_GAP + 10 + topRows.length * GAP + 12 + ri * GAP + GAP / 2 + 3}
          fill="#475569"
          fontSize="8"
          fontFamily="monospace"
          fontWeight="bold"
          pointerEvents="none"
        >
          {row}
        </text>
      ))}

      {/* Holes */}
      {Array.from({ length: COLS }).map((_, ci) => (
        <React.Fragment key={ci}>
          {renderHole(`railP_top-${ci}`, '#b91c1c')}
          {renderHole(`railN_top-${ci}`, '#1d4ed8')}
          {topRows.map((row) => renderHole(`top-${ci}-${row}`))}
          {botRows.map((row) => renderHole(`bot-${ci}-${row}`))}
          {renderHole(`railP_bot-${ci}`, '#b91c1c')}
          {renderHole(`railN_bot-${ci}`, '#1d4ed8')}
        </React.Fragment>
      ))}
    </g>
  );
}

// ── MAIN WORKSPACE ───────────────────────────────────────────────────────────
export default function CircuitWorkspace({
  board,
  customBoardSpec = null,
  placedComponents,
  wires,
  onWiresChange,
  onDrop,
  onMove,
  onMoveMany,
  onUndo,
  onRedo,
  canUndo = false,
  canRedo = false,
  onUpdateProps,
  onRotate,
  onDelete,
  onLoadStarter,
  simState,
  serialLogs,
  componentStatus,
  onBreadboardLinksChange,
  onButtonPress,
  onButtonRelease,
}) {
  const svgRef = useRef(null);
  const [selectedId, setSelectedId] = useState(null);
  const [selectedWireId, setSelectedWireId] = useState(null);
  const [dragging, setDragging] = useState(null);
  const [draggingBend, setDraggingBend] = useState(null); // { wireId, idx }
  const [wireStart, setWireStart] = useState(null); // { nodeId, pt, waypoints: [] }
  const [hoverPt, setHoverPt] = useState(null);
  const [hoveredHole, setHoveredHole] = useState(null);
  const [wireColor, setWireColor] = useState(WIRE_PALETTE[0]);
  const [showPinLabels, setShowPinLabels] = useState(true);
  const [zoomedDisplayId, setZoomedDisplayId] = useState(null);
  const [showShortcuts, setShowShortcuts] = useState(false);

  // ── Draggable Mainboard, Draggable Breadboard & Full Workspace Zoom/Pan ──
  const [ardPos, setArdPos] = useState(ARD_POS);
  const [bbPos, setBbPos] = useState(BB_POS);
  const [draggingBoard, setDraggingBoard] = useState(null); // { target: 'ard' | 'bb', offX, offY }
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [panning, setPanning] = useState(null); // { startClientX, startClientY, startPanX, startPanY }

  const ardPinCoords = useMemo(() => getArduinoPinCoords(board, customBoardSpec, ardPos), [board, customBoardSpec, ardPos]);
  const bbHoleCoords = useMemo(() => getBreadboardHoleCoords(bbPos), [bbPos]);

  // Snap component's first pin magnetically to nearest breadboard hole (within 15px)
  const snapToBreadboard = useCallback(
    (comp, rawX, rawY) => {
      const testPins = getComponentPins({ ...comp, x: rawX, y: rawY });
      if (!testPins.length) return { x: Math.round(rawX), y: Math.round(rawY) };
      const firstPin = testPins[0];
      let bestHole = null;
      let bestDist = 15;
      for (const holePt of Object.values(bbHoleCoords)) {
        const dist = Math.hypot(firstPin.x - holePt.x, firstPin.y - holePt.y);
        if (dist < bestDist) {
          bestDist = dist;
          bestHole = holePt;
        }
      }
      if (bestHole) {
        return {
          x: Math.round(rawX + (bestHole.x - firstPin.x)),
          y: Math.round(rawY + (bestHole.y - firstPin.y)),
        };
      }
      return { x: Math.round(rawX), y: Math.round(rawY) };
    },
    [bbHoleCoords]
  );

  // Detect all component pins currently plugged directly into breadboard holes (within 9px)
  const { pluggedPins, breadboardLinks } = useMemo(() => {
    const map = {};
    const links = [];
    const holeEntries = Object.entries(bbHoleCoords);
    for (const comp of placedComponents) {
      for (const pin of getComponentPins(comp)) {
        let bestId = null;
        let bestDist = 9;
        for (const [holeId, hPt] of holeEntries) {
          const d = Math.hypot(pin.x - hPt.x, pin.y - hPt.y);
          if (d < bestDist) {
            bestDist = d;
            bestId = holeId;
          }
        }
        if (bestId) {
          map[pin.nodeId] = bestId;
          links.push({ pinNodeId: pin.nodeId, holeId: bestId });
        }
      }
    }
    return { pluggedPins: map, breadboardLinks: links };
  }, [placedComponents, bbHoleCoords]);

  useEffect(() => {
    if (onBreadboardLinksChange) {
      onBreadboardLinksChange(breadboardLinks);
    }
  }, [breadboardLinks, onBreadboardLinksChange]);

  // Build dynamic map of all nodeId -> { x, y }
  const allNodeCoords = useMemo(() => {
    const map = { ...ardPinCoords, ...bbHoleCoords };
    for (const comp of placedComponents) {
      for (const pin of getComponentPins(comp)) {
        map[pin.nodeId] = { x: pin.x, y: pin.y };
      }
    }
    return map;
  }, [ardPinCoords, bbHoleCoords, placedComponents]);

  const activeConnections = useMemo(() => {
    const set = new Set();
    wires.forEach((w) => {
      set.add(w.fromNode);
      set.add(w.toNode);
    });
    breadboardLinks.forEach((l) => {
      set.add(l.holeId);
    });
    return set;
  }, [wires, breadboardLinks]);

  const getSVGPoint = (e) => {
    const svg = svgRef.current;
    if (!svg) return { x: 0, y: 0 };
    const rect = svg.getBoundingClientRect();
    const vb = svg.viewBox.baseVal;
    return {
      x: vb.x + (e.clientX - rect.left) * (vb.width / rect.width),
      y: vb.y + (e.clientY - rect.top) * (vb.height / rect.height),
    };
  };

  const handleZoomChange = (delta) => {
    setZoom((z) => Math.max(0.5, Math.min(2.5, Number((z + delta).toFixed(2)))));
  };

  const handleResetView = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
    setArdPos(ARD_POS);
    setBbPos(BB_POS);
  };

  const handleExportSVG = () => {
    const svg = svgRef.current;
    if (!svg) return;
    const serializer = new XMLSerializer();
    const source = serializer.serializeToString(svg);
    const blob = new Blob([source], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `robotest-circuit-${board}.svg`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleStartDragBoard = (target) => (e) => {
    if (wireStart) return;
    e.stopPropagation();
    const pt = getSVGPoint(e);
    const base = target === 'ard' ? ardPos : bbPos;
    const pluggedCompIds =
      target === 'bb'
        ? Array.from(
            new Set(
              breadboardLinks
                .map((l) => {
                  const m = /^comp-(\d+)-/.exec(l.pinNodeId);
                  return m ? Number(m[1]) : null;
                })
                .filter((id) => id !== null)
            )
          )
        : [];
    setDraggingBoard({
      target,
      offX: pt.x - base.x,
      offY: pt.y - base.y,
      lastX: base.x,
      lastY: base.y,
      pluggedCompIds,
    });
  };

  const handleMouseDown = (e, comp) => {
    if (wireStart) return;
    e.stopPropagation();
    const pt = getSVGPoint(e);
    setDragging({ id: comp.id, offX: pt.x - comp.x, offY: pt.y - comp.y });
    setSelectedId(comp.id);
    setSelectedWireId(null);
  };

  const handleMouseMove = useCallback(
    (e) => {
      if (panning && svgRef.current) {
        const rect = svgRef.current.getBoundingClientRect();
        const vb = svgRef.current.viewBox.baseVal;
        const dx = (e.clientX - panning.startClientX) * (vb.width / rect.width);
        const dy = (e.clientY - panning.startClientY) * (vb.height / rect.height);
        setPan({ x: Math.round(panning.startPanX - dx), y: Math.round(panning.startPanY - dy) });
        return;
      }
      const pt = getSVGPoint(e);
      if (draggingBoard) {
        const nx = Math.round(pt.x - draggingBoard.offX);
        const ny = Math.round(pt.y - draggingBoard.offY);
        const dx = nx - draggingBoard.lastX;
        const dy = ny - draggingBoard.lastY;
        if (dx !== 0 || dy !== 0) {
          if (draggingBoard.target === 'ard') {
            setArdPos((p) => ({ ...p, x: nx, y: ny }));
          } else {
            setBbPos({ x: nx, y: ny });
            if (draggingBoard.pluggedCompIds?.length > 0 && onMoveMany) {
              onMoveMany(draggingBoard.pluggedCompIds, dx, dy);
            }
          }
          setDraggingBoard((prev) => (prev ? { ...prev, lastX: nx, lastY: ny } : null));
        }
        return;
      }
      if (dragging) {
        const compObj = placedComponents.find((c) => c.id === dragging.id);
        const snapped = compObj
          ? snapToBreadboard(compObj, pt.x - dragging.offX, pt.y - dragging.offY)
          : { x: Math.round(pt.x - dragging.offX), y: Math.round(pt.y - dragging.offY) };
        onMove(dragging.id, snapped.x, snapped.y);
      }
      if (draggingBend) {
        onWiresChange(
          wires.map((w) => {
            if (w.id !== draggingBend.wireId) return w;
            const nextWp = [...(w.waypoints || [])];
            nextWp[draggingBend.idx] = { x: Math.round(pt.x), y: Math.round(pt.y) };
            return { ...w, waypoints: nextWp };
          })
        );
      }
      if (wireStart) {
        setHoverPt(pt);
      }
    },
    [panning, draggingBoard, dragging, draggingBend, wireStart, wires, onMove, onWiresChange]
  );

  const handleMouseUp = useCallback(() => {
    setDragging(null);
    setDraggingBend(null);
    setDraggingBoard(null);
    setPanning(null);
  }, []);

  const handleDragOver = (e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'copy';
  };

  const handleDropOnCanvas = (e) => {
    e.preventDefault();
    const raw = e.dataTransfer.getData('application/json');
    if (!raw) return;
    const comp = JSON.parse(raw);
    const pt = getSVGPoint(e);
    const snapped = snapToBreadboard(comp, pt.x - 30, pt.y - 20);
    onDrop(comp, snapped.x, snapped.y);
  };

  const handleNodeClick = (nodeId, x, y) => {
    if (!wireStart) {
      setWireStart({ nodeId, pt: { x, y }, waypoints: [] });
      setHoverPt({ x, y });
    } else {
      if (wireStart.nodeId === nodeId) {
        setWireStart(null);
        setHoverPt(null);
        return;
      }
      const newWire = {
        id: Date.now() + Math.floor(Math.random() * 1000),
        fromNode: wireStart.nodeId,
        toNode: nodeId,
        waypoints: wireStart.waypoints || [],
        color: wireColor,
      };
      onWiresChange([...wires, newWire]);
      setWireStart(null);
      setHoverPt(null);
    }
  };

  const handleAddBendToWire = (wireId, customPt = null) => {
    onWiresChange(
      wires.map((w) => {
        if (w.id !== wireId) return w;
        const p1 = allNodeCoords[w.fromNode];
        const p2 = allNodeCoords[w.toNode];
        if (!p1 || !p2) return w;
        const pts = [p1, ...(w.waypoints || []), p2];
        const mid = customPt || {
          x: Math.round((pts[0].x + pts[pts.length - 1].x) / 2),
          y: Math.round((pts[0].y + pts[pts.length - 1].y) / 2 - 24),
        };
        return { ...w, waypoints: [...(w.waypoints || []), mid] };
      })
    );
  };

  const handleKeyDown = useCallback(
    (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && document.activeElement.tagName !== 'INPUT') {
        e.preventDefault();
        if (e.shiftKey) onRedo?.();
        else onUndo?.();
        return;
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y' && document.activeElement.tagName !== 'INPUT') {
        e.preventDefault();
        onRedo?.();
        return;
      }
      if (e.key === 'Escape') {
        setWireStart(null);
        setHoverPt(null);
        setSelectedId(null);
        setSelectedWireId(null);
      }
      if ((e.key === 'r' || e.key === 'R') && selectedId && document.activeElement.tagName !== 'INPUT') {
        onRotate(selectedId);
      }
      if ((e.key === 'Delete' || e.key === 'Backspace') && document.activeElement.tagName !== 'INPUT') {
        if (selectedId) {
          onDelete(selectedId);
          setSelectedId(null);
        } else if (selectedWireId) {
          onWiresChange(wires.filter((w) => w.id !== selectedWireId));
          setSelectedWireId(null);
        }
      }
    },
    [selectedId, selectedWireId, wires, onDelete, onRotate, onWiresChange]
  );

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  const selectedComp = placedComponents.find((c) => c.id === selectedId);
  const displayComps = placedComponents.filter(
    (c) => c.type === 'I2C LCD 16x2' || c.type === '7-Segment Display'
  );
  const zoomedDisplayComp = placedComponents.find((c) => c.id === zoomedDisplayId) || null;

  return (
    <div
      className="relative flex-1 min-h-[360px] md:min-h-0 bg-slate-950 rounded-xl border border-slate-700/70 overflow-hidden"
      onDragOver={handleDragOver}
      onDrop={handleDropOnCanvas}
    >
      {/* Top-left Toolbar */}
      <div className="absolute top-2.5 left-3 z-10 flex flex-wrap items-center gap-2">
        <span
          className={`text-[11px] px-2.5 py-1 rounded-full border backdrop-blur-sm ${
            wireStart
              ? 'bg-amber-950/90 border-amber-400 text-amber-200 font-medium'
              : 'bg-slate-900/80 border-slate-700 text-slate-300'
          }`}
        >
          {wireStart
            ? '⚡ বাঁক দিতে খালি জায়গায় ক্লিক করুন • শেষ করতে পিন/হোল ক্লিক করুন • Esc বাতিল'
            : '🔌 পিন/হোল ক্লিক করে তার টানুন (ডাবল-ক্লিক তার = বাঁক) • ডান থেকে পার্টস ড্র্যাগ করুন'}
        </span>

        {/* Wire color picker */}
        <div className="flex items-center gap-1 bg-slate-900/85 border border-slate-700 rounded-full px-2 py-1">
          <span className="text-[10px] text-slate-400 mr-1">Wire:</span>
          {WIRE_PALETTE.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => {
                setWireColor(c);
                if (selectedWireId) {
                  onWiresChange(wires.map((w) => (w.id === selectedWireId ? { ...w, color: c } : w)));
                }
              }}
              className={`w-3.5 h-3.5 rounded-full transition cursor-pointer ${
                wireColor === c ? 'ring-2 ring-white scale-110' : 'opacity-75 hover:opacity-100'
              }`}
              style={{ backgroundColor: c }}
              title="Wire color"
            />
          ))}
        </div>

        {onLoadStarter && (
          <button
            type="button"
            onClick={onLoadStarter}
            className="inline-flex items-center gap-1 text-[11px] bg-purple-700/90 hover:bg-purple-600 text-white px-2.5 py-1 rounded-full border border-purple-500/50 transition cursor-pointer"
          >
            <Zap className="w-3 h-3 text-amber-300" />
            Demo LED সার্কিট
          </button>
        )}

        <button
          type="button"
          onClick={() => setShowPinLabels((v) => !v)}
          className={`inline-flex items-center gap-1 text-[11px] px-2.5 py-1 rounded-full border transition cursor-pointer ${
            showPinLabels
              ? 'bg-amber-950/90 border-amber-400/60 text-amber-200'
              : 'bg-slate-900/80 border-slate-700 text-slate-400 hover:text-white'
          }`}
          title="সব কম্পোনেন্টের পিনের নাম দেখান/লুকান"
        >
          <Tag className="w-3 h-3" />
          পিন নাম: {showPinLabels ? 'ON' : 'OFF'}
        </button>

        {displayComps.length > 0 && (
          <button
            type="button"
            onClick={() => setZoomedDisplayId(displayComps[0].id)}
            className="inline-flex items-center gap-1 text-[11px] bg-emerald-700/90 hover:bg-emerald-600 text-white px-2.5 py-1 rounded-full border border-emerald-400/50 transition cursor-pointer shadow"
            title="ডিসপ্লে বড় করে দেখুন"
          >
            <Maximize2 className="w-3 h-3" />
            📺 ডিসপ্লে বড় দেখুন
          </button>
        )}
      </div>

      {/* Floating Inspector for Selected Component or Wire */}
      {(selectedComp || selectedWireId) && (
        <div className="absolute top-2.5 right-3 z-10 flex items-center gap-2 bg-slate-900/95 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs shadow-xl">
          {selectedComp && (
            <>
              <span className="font-semibold text-amber-300">{selectedComp.label}</span>
              {selectedComp.type === 'Resistor' && (
                <select
                  value={selectedComp.props?.resistance ?? 220}
                  onChange={(e) => onUpdateProps(selectedComp.id, { resistance: Number(e.target.value) })}
                  className="bg-slate-800 border border-slate-700 rounded px-1.5 py-0.5 text-[11px] text-white"
                >
                  <option value={220}>220Ω</option>
                  <option value={470}>470Ω</option>
                  <option value={1000}>1kΩ</option>
                  <option value={10000}>10kΩ</option>
                </select>
              )}
              {selectedComp.type === 'LED' && (
                <select
                  value={selectedComp.props?.color ?? '#ef4444'}
                  onChange={(e) => onUpdateProps(selectedComp.id, { color: e.target.value })}
                  className="bg-slate-800 border border-slate-700 rounded px-1.5 py-0.5 text-[11px] text-white"
                >
                  <option value="#ef4444">Red</option>
                  <option value="#22c55e">Green</option>
                  <option value="#eab308">Yellow</option>
                  <option value="#3b82f6">Blue</option>
                </select>
              )}
              {(selectedComp.type === 'I2C LCD 16x2' || selectedComp.type === '7-Segment Display') && (
                <button
                  type="button"
                  onClick={() => setZoomedDisplayId(selectedComp.id)}
                  className="inline-flex items-center gap-1 bg-emerald-700 hover:bg-emerald-600 text-white px-2 py-0.5 rounded cursor-pointer"
                >
                  <Maximize2 className="w-3 h-3" />
                  বড় দেখুন
                </button>
              )}
              <button
                type="button"
                onClick={() => onRotate(selectedComp.id)}
                className="inline-flex items-center gap-1 bg-slate-800 hover:bg-slate-700 text-slate-200 px-2 py-0.5 rounded cursor-pointer"
                title="Rotate 90° (R)"
              >
                <RotateCw className="w-3 h-3" />
                Rotate
              </button>
              <button
                type="button"
                onClick={() => {
                  onDelete(selectedComp.id);
                  setSelectedId(null);
                }}
                className="inline-flex items-center gap-1 bg-rose-900/70 hover:bg-rose-700 text-rose-200 px-2 py-0.5 rounded cursor-pointer"
              >
                <Trash2 className="w-3 h-3" />
              </button>
            </>
          )}
          {selectedWireId && !selectedComp && (
            <>
              <span className="text-slate-300 text-[11px]">Wire Selected</span>
              <button
                type="button"
                onClick={() => handleAddBendToWire(selectedWireId)}
                className="inline-flex items-center gap-1 bg-slate-800 hover:bg-slate-700 text-amber-300 px-2 py-0.5 rounded cursor-pointer"
                title="তারে একটি বাঁক যোগ করুন"
              >
                <CornerDownRight className="w-3 h-3" />
                + বাঁক
              </button>
              <button
                type="button"
                onClick={() => {
                  onWiresChange(wires.filter((w) => w.id !== selectedWireId));
                  setSelectedWireId(null);
                }}
                className="inline-flex items-center gap-1 bg-rose-900/70 hover:bg-rose-700 text-rose-200 px-2 py-0.5 rounded cursor-pointer"
              >
                <Trash2 className="w-3 h-3" />
                Delete Wire
              </button>
            </>
          )}
        </div>
      )}

      <svg
        ref={svgRef}
        viewBox={`${pan.x} ${pan.y} ${VW / zoom} ${VH / zoom}`}
        width="100%"
        height="100%"
        onWheel={(e) => {
          e.preventDefault();
          handleZoomChange(e.deltaY < 0 ? 0.12 : -0.12);
        }}
        onMouseDown={(e) => {
          if (wireStart) return;
          if (e.target === svgRef.current || e.target.getAttribute('data-bg') === 'true') {
            setPanning({
              startClientX: e.clientX,
              startClientY: e.clientY,
              startPanX: pan.x,
              startPanY: pan.y,
            });
          }
        }}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onPointerMove={handleMouseMove}
        onPointerUp={handleMouseUp}
        onClick={(e) => {
          if (wireStart) {
            const pt = getSVGPoint(e);
            setWireStart((prev) => ({
              ...prev,
              waypoints: [...(prev.waypoints || []), { x: Math.round(pt.x), y: Math.round(pt.y) }],
            }));
            return;
          }
          if (!dragging && !draggingBend && !draggingBoard) {
            setSelectedId(null);
            setSelectedWireId(null);
          }
        }}
        style={{ touchAction: 'none', cursor: panning ? 'grabbing' : 'default' }}
      >
        {/* Background dot grid */}
        <defs>
          <pattern id="bb-grid" x="0" y="0" width="20" height="20" patternUnits="userSpaceOnUse">
            <circle cx="10" cy="10" r="0.9" fill="#1e293b" />
          </pattern>
        </defs>
        <rect x={pan.x - 1000} y={pan.y - 1000} width={VW * 4} height={VH * 4} fill="url(#bb-grid)" data-bg="true" />

        {/* Realistic Draggable Board View on Workbench */}
        <g
          onMouseDown={handleStartDragBoard('ard')}
          onPointerDown={handleStartDragBoard('ard')}
          style={{ cursor: wireStart ? 'crosshair' : 'grab' }}
        >
          <RealBoardSVG
            board={board}
            customSpec={customBoardSpec}
            pos={ardPos}
            simState={simState}
            pinCoords={ardPinCoords}
            onPinClick={handleNodeClick}
            wireStartNode={wireStart?.nodeId}
          />
        </g>

        {/* Draggable Breadboard */}
        <Breadboard
          bbPos={bbPos}
          holeCoords={bbHoleCoords}
          hoveredHole={hoveredHole}
          onHoverHole={setHoveredHole}
          onHoleClick={handleNodeClick}
          activeConnections={activeConnections}
          onStartDrag={handleStartDragBoard('bb')}
        />

        {/* Placed Components */}
        {placedComponents.map((comp) => (
          <CanvasComponent
            key={comp.id}
            comp={comp}
            selected={selectedId === comp.id}
            simState={simState}
            serialLogs={serialLogs}
            status={componentStatus?.[comp.id]}
            wireMode={Boolean(wireStart)}
            showPinLabels={showPinLabels}
            pluggedPins={pluggedPins}
            onSelect={setSelectedId}
            onMouseDown={handleMouseDown}
            onPinClick={handleNodeClick}
            onButtonPress={onButtonPress}
            onButtonRelease={onButtonRelease}
          />
        ))}

        {/* Bendable Jumper Wires */}
        {wires.map((w) => {
          const p1 = allNodeCoords[w.fromNode];
          const p2 = allNodeCoords[w.toNode];
          if (!p1 || !p2) return null;
          const pts = [p1, ...(w.waypoints || []), p2];
          const d = buildBentWirePath(pts);
          const isSel = selectedWireId === w.id;

          return (
            <g
              key={w.id}
              onClick={(e) => {
                e.stopPropagation();
                setSelectedWireId(w.id);
                setSelectedId(null);
              }}
              onDoubleClick={(e) => {
                e.stopPropagation();
                const pt = getSVGPoint(e);
                setSelectedWireId(w.id);
                handleAddBendToWire(w.id, { x: Math.round(pt.x), y: Math.round(pt.y) });
              }}
              style={{ cursor: 'pointer' }}
            >
              {isSel && (
                <path d={d} fill="none" stroke="#fbbf24" strokeWidth="7" strokeLinecap="round" opacity="0.55" />
              )}
              <path d={d} fill="none" stroke={w.color} strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
              <path d={d} fill="none" stroke="transparent" strokeWidth="12" />
              <circle cx={p1.x} cy={p1.y} r="3" fill={w.color} stroke="#0f172a" strokeWidth="1" />
              <circle cx={p2.x} cy={p2.y} r="3" fill={w.color} stroke="#0f172a" strokeWidth="1" />

              {/* Draggable bend point handles when wire is selected */}
              {isSel &&
                (w.waypoints || []).map((wp, idx) => (
                  <circle
                    key={idx}
                    cx={wp.x}
                    cy={wp.y}
                    r="5.5"
                    fill="#fbbf24"
                    stroke="#0f172a"
                    strokeWidth="1.5"
                    style={{ cursor: 'move' }}
                    onMouseDown={(e) => {
                      e.stopPropagation();
                      setDraggingBend({ wireId: w.id, idx });
                    }}
                  />
                ))}
            </g>
          );
        })}

        {/* Live multi-bend wire preview */}
        {wireStart && hoverPt && (
          <path
            d={buildBentWirePath([wireStart.pt, ...(wireStart.waypoints || []), hoverPt])}
            fill="none"
            stroke={wireColor}
            strokeWidth="2.5"
            strokeDasharray="6 3"
            strokeLinecap="round"
            pointerEvents="none"
          />
        )}
      </svg>

      {/* Bottom-Right Floating Workspace Zoom, Undo/Redo, Export & Help Bar */}
      <div className="absolute bottom-3 right-3 z-20 flex items-center gap-1 bg-slate-900/95 border border-slate-700 rounded-xl p-1 shadow-xl backdrop-blur-sm">
        <button
          type="button"
          onClick={onUndo}
          disabled={!canUndo}
          className="p-1.5 rounded-lg hover:bg-slate-800 disabled:opacity-35 text-slate-200 cursor-pointer transition"
          title="Undo (Ctrl+Z)"
        >
          <Undo2 className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={onRedo}
          disabled={!canRedo}
          className="p-1.5 rounded-lg hover:bg-slate-800 disabled:opacity-35 text-slate-200 cursor-pointer transition"
          title="Redo (Ctrl+Y)"
        >
          <Redo2 className="w-3.5 h-3.5" />
        </button>
        <div className="w-px h-4 bg-slate-700 mx-0.5" />
        <button
          type="button"
          onClick={() => handleZoomChange(-0.2)}
          className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-200 cursor-pointer transition"
          title="Zoom Out"
        >
          <ZoomOut className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => {
            setZoom(1);
            setPan({ x: 0, y: 0 });
          }}
          className="px-2 py-1 text-[11px] font-mono font-bold text-amber-300 hover:bg-slate-800 rounded-lg cursor-pointer"
          title="Reset Zoom to 100%"
        >
          {Math.round(zoom * 100)}%
        </button>
        <button
          type="button"
          onClick={() => handleZoomChange(0.2)}
          className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-200 cursor-pointer transition"
          title="Zoom In"
        >
          <ZoomIn className="w-4 h-4" />
        </button>
        <div className="w-px h-4 bg-slate-700 mx-0.5" />
        <button
          type="button"
          onClick={handleExportSVG}
          className="p-1.5 rounded-lg hover:bg-slate-800 text-emerald-300 cursor-pointer transition"
          title="সার্কিট ছবি হিসেবে ডাউনলোড করুন (SVG)"
        >
          <Camera className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={handleResetView}
          className="p-1.5 rounded-lg hover:bg-slate-800 text-cyan-300 cursor-pointer transition"
          title="বোর্ড, ব্রেডবোর্ড ও জুম রিসেট করুন"
        >
          <RotateCcw className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={() => setShowShortcuts((v) => !v)}
          className={`p-1.5 rounded-lg cursor-pointer transition ${
            showShortcuts ? 'bg-amber-400 text-slate-950' : 'hover:bg-slate-800 text-slate-300'
          }`}
          title="কীবোর্ড শর্টকাট গাইড"
        >
          <HelpCircle className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Keyboard Shortcuts Popover */}
      {showShortcuts && (
        <div className="absolute bottom-14 right-3 z-20 bg-slate-900/98 border border-slate-700 rounded-xl p-3 shadow-2xl text-[11px] text-slate-300 w-60">
          <div className="font-bold text-amber-300 mb-1.5">কীবোর্ড ও মাউস শর্টকাট</div>
          <div className="flex flex-col gap-1">
            <div><kbd className="bg-slate-800 px-1 rounded text-amber-200">R</kbd> — সিলেক্টেড পার্ট ঘোরান (90°)</div>
            <div><kbd className="bg-slate-800 px-1 rounded text-amber-200">Del</kbd> — পার্ট বা তার মুছুন</div>
            <div><kbd className="bg-slate-800 px-1 rounded text-amber-200">Ctrl+Z / Y</kbd> — Undo / Redo</div>
            <div><kbd className="bg-slate-800 px-1 rounded text-amber-200">Esc</kbd> — তার টানা বাতিল করুন</div>
            <div><kbd className="bg-slate-800 px-1 rounded text-amber-200">Scroll</kbd> — জুম ইন / জুম আউট</div>
            <div><kbd className="bg-slate-800 px-1 rounded text-amber-200">Double-Click তার</kbd> — বাঁক যোগ করুন</div>
          </div>
        </div>
      )}

      {/* Enlarged Display Modal */}
      <DisplayZoomModal
        displayComp={zoomedDisplayComp}
        simState={simState}
        serialLogs={serialLogs}
        onClose={() => setZoomedDisplayId(null)}
      />
    </div>
  );
}
