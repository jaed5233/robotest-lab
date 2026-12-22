import React, { useMemo, useState } from 'react';
import { Search, Plus, ChevronDown, X, Package } from 'lucide-react';
import { EXTRA_COMPONENTS } from '../../engine/extraComponents';

const CORE_COMPONENTS = [
  {
    type: 'Resistor',
    label: 'Resistor',
    sublabel: 'রেজিস্টর (220Ω)',
    category: 'Basic',
    color: '#d97706',
    pins: [
      { id: 'a', label: 'Terminal 1', short: 'T1', dx: 0, dy: 20 },
      { id: 'b', label: 'Terminal 2', short: 'T2', dx: 60, dy: 20 },
    ],
    defaultProps: { resistance: 220, unit: 'Ω' },
  },
  {
    type: 'LED',
    label: 'LED (বাতি)',
    sublabel: 'Light Emitting Diode',
    category: 'Output',
    color: '#ef4444',
    pins: [
      { id: 'anode', label: 'Anode (+)', short: 'A(+)', dx: 0, dy: 20 },
      { id: 'cathode', label: 'Cathode (−)', short: 'K(−)', dx: 60, dy: 20 },
    ],
    defaultProps: { color: '#ef4444', colorName: 'Red' },
  },
  {
    type: 'RGB LED',
    label: 'RGB LED',
    sublabel: 'রঙিন ৩-চ্যানেল LED',
    category: 'Output',
    color: '#ec4899',
    pins: [
      { id: 'r', label: 'Red (R)', short: 'R', dx: 8, dy: 40 },
      { id: 'gnd', label: 'Cathode (−)', short: 'GND', dx: 22, dy: 40 },
      { id: 'g', label: 'Green (G)', short: 'G', dx: 38, dy: 40 },
      { id: 'b', label: 'Blue (B)', short: 'B', dx: 52, dy: 40 },
    ],
    defaultProps: {},
  },
  {
    type: 'Diode',
    label: 'Diode',
    sublabel: 'ডায়োড (1N4007)',
    category: 'Basic',
    color: '#8b5cf6',
    pins: [
      { id: 'anode', label: 'Anode (+)', short: 'A(+)', dx: 0, dy: 20 },
      { id: 'cathode', label: 'Cathode (−)', short: 'K(−)', dx: 60, dy: 20 },
    ],
    defaultProps: {},
  },
  {
    type: 'Push Button',
    label: 'Push Button',
    sublabel: 'পুশ বাটন',
    category: 'Input',
    color: '#3b82f6',
    pins: [
      { id: '1a', label: 'Pin 1a', short: '1a', dx: 10, dy: 4 },
      { id: '1b', label: 'Pin 1b', short: '1b', dx: 50, dy: 4 },
      { id: '2a', label: 'Pin 2a', short: '2a', dx: 10, dy: 36 },
      { id: '2b', label: 'Pin 2b', short: '2b', dx: 50, dy: 36 },
    ],
    defaultProps: { pressed: false },
  },
  {
    type: 'Slide Switch',
    label: 'Slide Switch',
    sublabel: 'স্লাইড সুইচ',
    category: 'Input',
    color: '#6366f1',
    pins: [
      { id: 't1', label: 'Terminal 1', short: 'T1', dx: 10, dy: 38 },
      { id: 'com', label: 'Common', short: 'COM', dx: 30, dy: 38 },
      { id: 't2', label: 'Terminal 2', short: 'T2', dx: 50, dy: 38 },
    ],
    defaultProps: { on: false },
  },
  {
    type: 'Capacitor',
    label: 'Capacitor',
    sublabel: 'ক্যাপাসিটর (100µF)',
    category: 'Basic',
    color: '#10b981',
    pins: [
      { id: '+', label: 'Positive (+)', short: '+', dx: 0, dy: 20 },
      { id: '-', label: 'Negative (−)', short: '−', dx: 60, dy: 20 },
    ],
    defaultProps: { capacitance: '100µF' },
  },
  {
    type: 'Transistor NPN',
    label: 'NPN Transistor',
    sublabel: '2N2222 ট্রানজিস্টর',
    category: 'Basic',
    color: '#64748b',
    pins: [
      { id: 'c', label: 'Collector (C)', short: 'C', dx: 10, dy: 40 },
      { id: 'b', label: 'Base (B)', short: 'B', dx: 30, dy: 40 },
      { id: 'e', label: 'Emitter (E)', short: 'E', dx: 50, dy: 40 },
    ],
    defaultProps: {},
  },
  {
    type: 'Potentiometer',
    label: 'Potentiometer',
    sublabel: 'ভেরিয়েবল রেজিস্টর',
    category: 'Input',
    color: '#06b6d4',
    pins: [
      { id: 'vcc', label: 'VCC', short: 'VCC', dx: 8, dy: 40 },
      { id: 'out', label: 'Wiper (Out)', short: 'OUT', dx: 30, dy: 40 },
      { id: 'gnd', label: 'GND', short: 'GND', dx: 52, dy: 40 },
    ],
    defaultProps: { value: 512 },
  },
  {
    type: 'Photoresistor (LDR)',
    label: 'LDR Sensor',
    sublabel: 'আলো সেন্সর (LDR)',
    category: 'Sensors',
    color: '#eab308',
    pins: [
      { id: 'a', label: 'Terminal 1', short: 'T1', dx: 0, dy: 20 },
      { id: 'b', label: 'Terminal 2', short: 'T2', dx: 60, dy: 20 },
    ],
    defaultProps: {},
  },
  {
    type: 'Buzzer',
    label: 'Piezo Buzzer',
    sublabel: 'বাজার / সাউন্ড',
    category: 'Output',
    color: '#f59e0b',
    pins: [
      { id: '+', label: 'Positive (+)', short: '+', dx: 8, dy: 22 },
      { id: '-', label: 'Negative (−)', short: '−', dx: 52, dy: 22 },
    ],
    defaultProps: {},
  },
  {
    type: 'Servo Motor',
    label: 'Servo Motor',
    sublabel: 'সার্ভো মোটর',
    category: 'Output',
    color: '#a855f7',
    pins: [
      { id: 'sig', label: 'Signal (PWM)', short: 'SIG', dx: 10, dy: 42 },
      { id: 'vcc', label: '5V (VCC)', short: '5V', dx: 30, dy: 42 },
      { id: 'gnd', label: 'GND', short: 'GND', dx: 50, dy: 42 },
    ],
    defaultProps: {},
  },
  {
    type: 'DC Motor',
    label: 'DC Motor',
    sublabel: 'ডিসি মোটর (5V)',
    category: 'Output',
    color: '#0ea5e9',
    pins: [
      { id: '+', label: 'Positive (+)', short: '+', dx: 10, dy: 40 },
      { id: '-', label: 'Negative (−)', short: '−', dx: 50, dy: 40 },
    ],
    defaultProps: {},
  },
  {
    type: 'Relay Module',
    label: 'Relay 5V',
    sublabel: 'রিলে মডিউল (1-Ch)',
    category: 'Output',
    color: '#2563eb',
    pins: [
      { id: 'vcc', label: 'VCC (5V)', short: 'VCC', dx: 8, dy: 40 },
      { id: 'in', label: 'Signal (IN)', short: 'IN', dx: 24, dy: 40 },
      { id: 'gnd', label: 'GND', short: 'GND', dx: 40, dy: 40 },
      { id: 'no', label: 'Normally Open', short: 'NO', dx: 54, dy: 40 },
    ],
    defaultProps: {},
  },
  {
    type: 'Ultrasonic HC-SR04',
    label: 'Ultrasonic',
    sublabel: 'HC-SR04 দূরত্ব সেন্সর',
    category: 'Sensors',
    color: '#22d3ee',
    pins: [
      { id: 'vcc', label: 'VCC (5V)', short: 'VCC', dx: 6, dy: 42 },
      { id: 'trig', label: 'Trig', short: 'TRIG', dx: 22, dy: 42 },
      { id: 'echo', label: 'Echo', short: 'ECHO', dx: 38, dy: 42 },
      { id: 'gnd', label: 'GND', short: 'GND', dx: 54, dy: 42 },
    ],
    defaultProps: {},
  },
  {
    type: 'DHT11 Sensor',
    label: 'DHT11 Temp',
    sublabel: 'তাপমাত্রা ও আর্দ্রতা',
    category: 'Sensors',
    color: '#0284c7',
    pins: [
      { id: 'vcc', label: 'VCC (5V)', short: 'VCC', dx: 10, dy: 42 },
      { id: 'data', label: 'Data', short: 'DATA', dx: 30, dy: 42 },
      { id: 'gnd', label: 'GND', short: 'GND', dx: 50, dy: 42 },
    ],
    defaultProps: {},
  },
  {
    type: 'PIR Motion',
    label: 'PIR Motion',
    sublabel: 'মোশন সেন্সর',
    category: 'Sensors',
    color: '#14b8a6',
    pins: [
      { id: 'vcc', label: 'VCC (5V)', short: 'VCC', dx: 10, dy: 42 },
      { id: 'out', label: 'Output', short: 'OUT', dx: 30, dy: 42 },
      { id: 'gnd', label: 'GND', short: 'GND', dx: 50, dy: 42 },
    ],
    defaultProps: {},
  },
  {
    type: 'IR Sensor',
    label: 'IR Obstacle',
    sublabel: 'আইআর সেন্সর',
    category: 'Sensors',
    color: '#f43f5e',
    pins: [
      { id: 'vcc', label: 'VCC (5V)', short: 'VCC', dx: 10, dy: 42 },
      { id: 'out', label: 'Output', short: 'OUT', dx: 30, dy: 42 },
      { id: 'gnd', label: 'GND', short: 'GND', dx: 50, dy: 42 },
    ],
    defaultProps: {},
  },
  {
    type: '7-Segment Display',
    label: '7-Segment',
    sublabel: 'ডিজিট ডিসপ্লে',
    category: 'Output',
    color: '#ef4444',
    pins: [
      { id: 'a', label: 'Seg A', short: 'A', dx: 8, dy: 42 },
      { id: 'b', label: 'Seg B', short: 'B', dx: 22, dy: 42 },
      { id: 'com', label: 'Common', short: 'COM', dx: 36, dy: 42 },
      { id: 'c', label: 'Seg C', short: 'C', dx: 50, dy: 42 },
    ],
    defaultProps: {},
  },
  {
    type: 'I2C LCD 16x2',
    label: 'LCD 16×2 I2C',
    sublabel: 'ক্যারেক্টার ডিসপ্লে',
    category: 'Output',
    color: '#16a34a',
    pins: [
      { id: 'gnd', label: 'GND', short: 'GND', dx: 8, dy: 42 },
      { id: 'vcc', label: 'VCC (5V)', short: 'VCC', dx: 22, dy: 42 },
      { id: 'sda', label: 'I2C SDA (A4)', short: 'SDA', dx: 38, dy: 42 },
      { id: 'scl', label: 'I2C SCL (A5)', short: 'SCL', dx: 52, dy: 42 },
    ],
    defaultProps: {},
  },
  {
    type: 'Power (5V)',
    label: 'Power 5V',
    sublabel: '৫ ভোল্ট সাপ্লাই',
    category: 'Power',
    color: '#dc2626',
    pins: [{ id: 'vcc', label: '5V Out', short: '5V', dx: 20, dy: 0 }],
    defaultProps: { voltage: '5V' },
  },
  {
    type: 'Power (3.3V)',
    label: 'Power 3.3V',
    sublabel: '৩.৩ ভোল্ট সাপ্লাই',
    category: 'Power',
    color: '#ea580c',
    pins: [{ id: 'vcc33', label: '3.3V Out', short: '3.3V', dx: 20, dy: 0 }],
    defaultProps: { voltage: '3.3V' },
  },
  {
    type: 'GND',
    label: 'Ground (GND)',
    sublabel: 'গ্রাউন্ড (0V)',
    category: 'Power',
    color: '#64748b',
    pins: [{ id: 'gnd', label: 'GND', short: 'GND', dx: 20, dy: 0 }],
    defaultProps: {},
  },
];

export const PALETTE_COMPONENTS = [...CORE_COMPONENTS, ...EXTRA_COMPONENTS];

function ComponentPreviewSVG({ type, color }) {
  const c = color;
  switch (type) {
    case 'Resistor':
      return (
        <svg viewBox="0 0 60 28" width="50" height="22">
          <line x1="0" y1="14" x2="12" y2="14" stroke="#94a3b8" strokeWidth="2" />
          <rect x="12" y="7" width="36" height="14" rx="3" fill="#fde68a" stroke="#b45309" strokeWidth="1.5" />
          <line x1="20" y1="7" x2="20" y2="21" stroke="#dc2626" strokeWidth="2" />
          <line x1="27" y1="7" x2="27" y2="21" stroke="#dc2626" strokeWidth="2" />
          <line x1="34" y1="7" x2="34" y2="21" stroke="#92400e" strokeWidth="2" />
          <line x1="48" y1="14" x2="60" y2="14" stroke="#94a3b8" strokeWidth="2" />
        </svg>
      );
    case 'LED':
      return (
        <svg viewBox="0 0 50 34" width="42" height="28">
          <line x1="19" y1="25" x2="19" y2="33" stroke="#cbd5e1" strokeWidth="2" />
          <line x1="31" y1="25" x2="31" y2="30" stroke="#cbd5e1" strokeWidth="2" />
          <rect x="14" y="22" width="22" height="3.5" fill={c} />
          <path d="M 15 23 L 15 13 A 10 10 0 0 1 35 13 L 35 23 Z" fill={c} fillOpacity="0.75" stroke={c} strokeWidth="1.5" />
          <ellipse cx="21" cy="10" rx="2.6" ry="4" fill="#fff" opacity="0.5" transform="rotate(-18 21 10)" />
        </svg>
      );
    case 'RGB LED':
      return (
        <svg viewBox="0 0 50 34" width="44" height="28">
          <circle cx="25" cy="15" r="10" fill="#1e293b" stroke="#cbd5e1" strokeWidth="1.5" />
          <circle cx="21" cy="14" r="3" fill="#ef4444" />
          <circle cx="29" cy="14" r="3" fill="#22c55e" />
          <circle cx="25" cy="19" r="3" fill="#3b82f6" />
        </svg>
      );
    case 'Diode':
      return (
        <svg viewBox="0 0 60 28" width="50" height="22">
          <line x1="0" y1="14" x2="16" y2="14" stroke="#cbd5e1" strokeWidth="2" />
          <rect x="16" y="8" width="28" height="12" rx="3" fill="#171717" stroke="#404040" />
          <rect x="38" y="8" width="4" height="12" fill="#e5e7eb" />
          <line x1="44" y1="14" x2="60" y2="14" stroke="#cbd5e1" strokeWidth="2" />
        </svg>
      );
    case 'Push Button':
      return (
        <svg viewBox="0 0 50 34" width="42" height="28">
          <rect x="8" y="6" width="34" height="22" rx="4" fill="#0f172a" stroke="#64748b" strokeWidth="1.5" />
          <circle cx="25" cy="17" r="7" fill={c} />
        </svg>
      );
    case 'Slide Switch':
      return (
        <svg viewBox="0 0 50 30" width="42" height="26">
          <rect x="8" y="8" width="34" height="14" rx="3" fill="#0f172a" stroke="#64748b" strokeWidth="1.5" />
          <rect x="13" y="10" width="12" height="10" rx="2" fill={c} />
        </svg>
      );
    case 'Capacitor':
      return (
        <svg viewBox="0 0 44 32" width="36" height="26">
          <line x1="17" y1="26" x2="17" y2="31" stroke="#cbd5e1" strokeWidth="2" />
          <line x1="27" y1="26" x2="27" y2="29" stroke="#cbd5e1" strokeWidth="2" />
          <rect x="12" y="5" width="20" height="22" rx="2.5" fill="#1e3a8a" stroke="#93c5fd" />
          <ellipse cx="22" cy="6" rx="10" ry="2.4" fill="#cbd5e1" />
          <rect x="26" y="8" width="5" height="19" fill="#e2e8f0" />
          <text x="28.5" y="15" textAnchor="middle" fill="#1e3a8a" fontSize="7" fontWeight="bold">−</text>
        </svg>
      );
    case 'Transistor NPN':
      return (
        <svg viewBox="0 0 44 32" width="38" height="28">
          <path d="M 11 23 L 11 12 A 11 10 0 0 1 33 12 L 33 23 Z" fill="#171717" stroke="#525252" strokeWidth="1.4" />
          <text x="22" y="19" textAnchor="middle" fill="#d4d4d8" fontSize="5" fontFamily="monospace">2N2222</text>
          <line x1="15" y1="23" x2="15" y2="31" stroke="#cbd5e1" strokeWidth="2" />
          <line x1="22" y1="23" x2="22" y2="31" stroke="#cbd5e1" strokeWidth="2" />
          <line x1="29" y1="23" x2="29" y2="31" stroke="#cbd5e1" strokeWidth="2" />
        </svg>
      );
    case 'Photoresistor (LDR)':
      return (
        <svg viewBox="0 0 50 30" width="42" height="26">
          <circle cx="25" cy="15" r="10" fill="#78350f" stroke={c} strokeWidth="1.5" />
          <path d="M 18 15 Q 21 10 25 15 T 32 15" fill="none" stroke="#fde047" strokeWidth="1.5" />
        </svg>
      );
    case 'Buzzer':
      return (
        <svg viewBox="0 0 44 32" width="36" height="26">
          <circle cx="22" cy="16" r="12" fill="#0f172a" stroke={c} strokeWidth="2" />
          <circle cx="22" cy="16" r="5" fill={c} opacity="0.6" />
        </svg>
      );
    case 'Potentiometer':
      return (
        <svg viewBox="0 0 50 34" width="42" height="28">
          <rect x="8" y="4" width="34" height="22" rx="4" fill="#0f172a" stroke={c} strokeWidth="2" />
          <circle cx="25" cy="15" r="6" fill="none" stroke={c} strokeWidth="2" />
          <line x1="25" y1="15" x2="25" y2="9" stroke="#fbbf24" strokeWidth="2" />
        </svg>
      );
    case 'Servo Motor':
      return (
        <svg viewBox="0 0 50 32" width="42" height="26">
          <rect x="6" y="8" width="38" height="18" rx="3" fill="#0f172a" stroke={c} strokeWidth="2" />
          <circle cx="34" cy="17" r="5" fill={c} />
          <line x1="34" y1="17" x2="44" y2="10" stroke="#fbbf24" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );
    case 'DC Motor':
      return (
        <svg viewBox="0 0 50 32" width="42" height="26">
          <circle cx="25" cy="16" r="11" fill="#0f172a" stroke={c} strokeWidth="2" />
          <text x="25" y="20" textAnchor="middle" fill={c} fontSize="10" fontWeight="bold">M</text>
        </svg>
      );
    case 'Relay Module':
      return (
        <svg viewBox="0 0 50 32" width="42" height="26">
          <rect x="8" y="5" width="34" height="22" rx="3" fill="#1d4ed8" stroke="#60a5fa" strokeWidth="1.5" />
          <text x="25" y="19" textAnchor="middle" fill="#fff" fontSize="8" fontWeight="bold">5V RELAY</text>
        </svg>
      );
    case 'Ultrasonic HC-SR04':
      return (
        <svg viewBox="0 0 56 30" width="46" height="24">
          <rect x="4" y="4" width="48" height="22" rx="3" fill="#0e7490" stroke={c} strokeWidth="1.5" />
          <circle cx="17" cy="15" r="6" fill="#0f172a" stroke={c} strokeWidth="1.5" />
          <circle cx="39" cy="15" r="6" fill="#0f172a" stroke={c} strokeWidth="1.5" />
        </svg>
      );
    case 'DHT11 Sensor':
      return (
        <svg viewBox="0 0 44 32" width="38" height="26">
          <rect x="10" y="4" width="24" height="24" rx="3" fill={c} stroke="#7dd3fc" strokeWidth="1.5" />
          <line x1="15" y1="10" x2="29" y2="10" stroke="#0f172a" strokeWidth="1.5" />
          <line x1="15" y1="16" x2="29" y2="16" stroke="#0f172a" strokeWidth="1.5" />
          <line x1="15" y1="22" x2="29" y2="22" stroke="#0f172a" strokeWidth="1.5" />
        </svg>
      );
    case 'PIR Motion':
      return (
        <svg viewBox="0 0 44 32" width="38" height="26">
          <circle cx="22" cy="16" r="11" fill="#f8fafc" stroke={c} strokeWidth="2" />
          <circle cx="22" cy="16" r="6" fill="none" stroke="#94a3b8" strokeDasharray="2 2" />
        </svg>
      );
    case 'IR Sensor':
      return (
        <svg viewBox="0 0 50 30" width="42" height="24">
          <rect x="8" y="6" width="34" height="18" rx="3" fill="#1e293b" stroke={c} strokeWidth="1.5" />
          <circle cx="18" cy="15" r="4" fill="#0f172a" stroke="#94a3b8" />
          <circle cx="32" cy="15" r="4" fill="#e2e8f0" />
        </svg>
      );
    case '7-Segment Display':
      return (
        <svg viewBox="0 0 40 32" width="34" height="26">
          <rect x="9" y="3" width="22" height="26" rx="2" fill="#0f172a" stroke="#475569" strokeWidth="1.5" />
          <text x="20" y="21" textAnchor="middle" fill={c} fontSize="14" fontFamily="monospace" fontWeight="bold">8</text>
        </svg>
      );
    case 'I2C LCD 16x2':
      return (
        <svg viewBox="0 0 56 30" width="46" height="24">
          <rect x="4" y="4" width="48" height="22" rx="3" fill="#14532d" stroke={c} strokeWidth="1.5" />
          <rect x="9" y="8" width="38" height="14" rx="1" fill="#84cc16" />
        </svg>
      );
    case 'Power (5V)':
    case 'Power (3.3V)':
      return (
        <svg viewBox="0 0 36 32" width="30" height="26">
          <circle cx="18" cy="16" r="12" fill="#0f172a" stroke={c} strokeWidth="2" />
          <text x="18" y="20" textAnchor="middle" fill={c} fontSize="8" fontWeight="bold">
            {type === 'Power (5V)' ? '5V' : '3.3'}
          </text>
        </svg>
      );
    case 'GND':
      return (
        <svg viewBox="0 0 36 30" width="30" height="24">
          <line x1="18" y1="2" x2="18" y2="12" stroke="#94a3b8" strokeWidth="2" />
          <line x1="6" y1="12" x2="30" y2="12" stroke={c} strokeWidth="2.5" />
          <line x1="10" y1="17" x2="26" y2="17" stroke={c} strokeWidth="2" />
          <line x1="14" y1="22" x2="22" y2="22" stroke={c} strokeWidth="1.5" />
        </svg>
      );
    default:
      if (type.startsWith('IC ')) {
        return (
          <svg viewBox="0 0 54 30" width="46" height="24">
            <rect x="6" y="6" width="42" height="18" rx="2" fill="#171717" stroke="#525252" strokeWidth="1.4" />
            <path d="M 6 11 A 4 4 0 0 1 6 19" fill="#0a0a0a" stroke="#525252" />
            <circle cx="11" cy="10" r="1.6" fill="#e5e7eb" />
            {[12, 22, 32, 42].map((px) => (
              <React.Fragment key={px}>
                <line x1={px} y1="2" x2={px} y2="6" stroke="#cbd5e1" strokeWidth="1.5" />
                <line x1={px} y1="24" x2={px} y2="28" stroke="#cbd5e1" strokeWidth="1.5" />
              </React.Fragment>
            ))}
            <text x="27" y="18" textAnchor="middle" fill="#e2e8f0" fontSize="6.5" fontFamily="monospace" fontWeight="bold">
              {type.replace('IC ', '').slice(0, 7)}
            </text>
          </svg>
        );
      }
      return (
        <svg viewBox="0 0 54 30" width="46" height="24">
          <rect x="5" y="4" width="44" height="22" rx="3" fill="#14532d" stroke={c} strokeWidth="1.6" />
          <rect x="20" y="8" width="18" height="9" rx="1" fill="#171717" />
          <circle cx="14" cy="15" r="3.5" fill={c} opacity="0.7" />
          <line x1="22" y1="12" x2="43" y2="12" stroke="#94a3b8" strokeWidth="1.5" />
          <line x1="22" y1="18" x2="38" y2="18" stroke="#64748b" strokeWidth="1.5" />
          <text x="27" y="24" textAnchor="middle" fill="#f8fafc" fontSize="5" fontFamily="monospace" fontWeight="bold">
            {type.slice(0, 12)}
          </text>
        </svg>
      );
  }
}

const MINIMUM_TYPES = new Set([
  'Resistor',
  'LED',
  'Diode',
  'Push Button',
  'Capacitor',
  'Potentiometer',
  'Buzzer',
  'Power (5V)',
  'GND',
]);

const CATEGORIES = ['All', 'Minimum', 'Digital IC', 'Analog IC', 'Sensors', 'Output', 'Input', 'Basic', 'Power'];

export default function ComponentPalette({ onQuickAdd, disabledTools = [], customTools = [] }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');

  const allTools = useMemo(() => [...PALETTE_COMPONENTS, ...customTools], [customTools]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allTools.filter((c) => {
      if (disabledTools.includes(c.type)) return false;
      const catOk =
        category === 'All' ||
        (category === 'Minimum' ? MINIMUM_TYPES.has(c.type) : c.category === category);
      if (!catOk) return false;
      if (!q) return true;
      return (
        c.label.toLowerCase().includes(q) ||
        (c.sublabel || '').toLowerCase().includes(q) ||
        c.type.toLowerCase().includes(q) ||
        (c.category || '').toLowerCase().includes(q) ||
        (c.keywords || '').toLowerCase().includes(q)
      );
    });
  }, [allTools, query, category, disabledTools]);

  const handleDragStart = (e, comp) => {
    e.dataTransfer.setData('application/json', JSON.stringify(comp));
    e.dataTransfer.effectAllowed = 'copy';
  };

  return (
    <div className="relative z-30">
      {/* Compact Dropdown Trigger + Quick Search Trigger */}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className={`inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-lg border transition cursor-pointer shadow ${
          open
            ? 'bg-amber-400 text-slate-950 border-amber-300'
            : 'bg-slate-900 hover:bg-slate-800 text-amber-300 border-purple-600/60'
        }`}
      >
        <Package className="w-3.5 h-3.5" />
        <span>Components ({allTools.length})</span>
        <ChevronDown className={`w-3.5 h-3.5 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      {/* Dropdown Menu Panel */}
      {open && (
        <div className="absolute right-0 mt-2 w-[310px] sm:w-[360px] max-h-[70vh] bg-slate-900/98 backdrop-blur-md border border-slate-700 rounded-xl shadow-2xl flex flex-col overflow-hidden">
          {/* Header: Search + Category Dropdown */}
          <div className="p-2.5 border-b border-slate-800 bg-slate-950/80 flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-amber-300">
                কম্পোনেন্ট মেনু ({filtered.length}/{allTools.length})
              </span>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="p-1 rounded hover:bg-slate-800 text-slate-400 hover:text-white cursor-pointer"
                title="বন্ধ করুন"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="flex gap-1.5">
              <div className="relative flex-1">
                <Search className="w-3.5 h-3.5 text-slate-500 absolute left-2.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="খুঁজুন (LED, 555, 74HC08, OLED)..."
                  autoFocus
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg pl-8 pr-2 py-1.5 text-[11px] text-white placeholder:text-slate-500 focus:outline-none focus:border-amber-400"
                />
              </div>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="bg-slate-900 border border-slate-700 rounded-lg px-2 py-1.5 text-[11px] text-amber-300 font-semibold focus:outline-none focus:border-amber-400 cursor-pointer"
                aria-label="ক্যাটাগরি"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat} className="bg-slate-900 text-white">
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Scrollable Component Grid inside Dropdown */}
          <div className="flex-1 p-2 grid grid-cols-3 gap-1.5 overflow-y-auto content-start">
            {filtered.length === 0 ? (
              <div className="col-span-3 text-center py-6 text-xs text-slate-500">
                কোনো কম্পোনেন্ট পাওয়া যায়নি
              </div>
            ) : (
              filtered.map((comp) => (
                <div
                  key={comp.type}
                  draggable
                  onDragStart={(e) => handleDragStart(e, comp)}
                  onClick={() => onQuickAdd && onQuickAdd(comp)}
                  className="group relative bg-slate-800/75 hover:bg-slate-700/90 border border-slate-700 hover:border-amber-400/70 rounded-lg p-1.5 flex flex-col items-center justify-between gap-1 cursor-grab active:cursor-grabbing transition-all select-none"
                  title={`${comp.label} — ক্লিক বা Drag করে ওয়ার্কশপে নিন`}
                >
                  <span className="absolute top-1 right-1 w-4 h-4 rounded bg-amber-400/90 text-slate-950 flex items-center justify-center opacity-80 group-hover:opacity-100">
                    <Plus className="w-3 h-3" />
                  </span>
                  <div className="h-7 flex items-center justify-center">
                    <ComponentPreviewSVG type={comp.type} color={comp.color} />
                  </div>
                  <div className="text-center w-full">
                    <div className="text-[10px] font-semibold text-slate-200 group-hover:text-white leading-tight truncate">
                      {comp.label}
                    </div>
                    <div className="text-[8.5px] text-slate-400 leading-tight truncate">
                      {comp.sublabel}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Footer Tip */}
          <div className="px-2.5 py-1.5 border-t border-slate-800 bg-slate-950/60 text-[10px] text-slate-400">
            💡 যেকোনো পার্টসে <strong>ক্লিক</strong> অথবা <strong>Drag &amp; Drop</strong> করে ওয়ার্কশপে নিন।
          </div>
        </div>
      )}
    </div>
  );
}
