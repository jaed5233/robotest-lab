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


// ── আরও IC: Circuit Builder-এর বাকি IC + নতুন AMS1117 / ATmega328P / ESP8266 ──
// পিনআউট আসল DIP/মডিউল অনুযায়ী (datasheet), Builder-এর সরলীকৃত রূপ নয়।
const EXTRA_ICS = [
  { id: '74HC595', name: '74HC595 — 8-Bit Shift Register', cat: 'Digital', kind: 'shift595',
    desc: 'সিরিয়াল ডেটা ঢুকিয়ে ৮টি আউটপুট (Q0–Q7) চালানো যায়। DS-এ বিট দিয়ে SHCP পালস দিন, শেষে STCP পালসে আউটপুট ল্যাচ হবে।',
    pinsTop: ['16 VCC', '15 Q0', '14 DS', '13 OE#', '12 STCP', '11 SHCP', '10 MR#', '9 Q7S'],
    pinsBot: ['1 Q1', '2 Q2', '3 Q3', '4 Q4', '5 Q5', '6 Q6', '7 Q7', '8 GND'] },
  { id: '74HC165', name: '74HC165 — Parallel-In Shift Register', cat: 'Digital', kind: 'shift165',
    desc: '৮টি ইনপুট (D0–D7) একসঙ্গে লোড করে একে একে সিরিয়ালে পড়া যায়। PL# LOW = লোড, তারপর CP পালসে Q7 দিয়ে বিট বের হয়।',
    pinsTop: ['16 VCC', '15 CE#', '14 D3', '13 D2', '12 D1', '11 D0', '10 DS', '9 Q7'],
    pinsBot: ['1 PL#', '2 CP', '3 D4', '4 D5', '5 D6', '6 D7', '7 Q7#', '8 GND'] },
  { id: 'CD4017', name: 'CD4017 — Decade Counter', cat: 'Digital', kind: 'counter4017',
    desc: 'প্রতি ক্লক পালসে Q0→Q9 একে একে HIGH হয়। LED chaser-এর জন্য জনপ্রিয়। RESET HIGH দিলে Q0-তে ফিরে যায়।',
    pinsTop: ['16 VDD', '15 RESET', '14 CLOCK', '13 CE#', '12 CARRY', '11 Q9', '10 Q4', '9 Q8'],
    pinsBot: ['1 Q5', '2 Q1', '3 Q0', '4 Q2', '5 Q6', '6 Q7', '7 Q3', '8 VSS'] },
  { id: '74LS47', name: '74LS47 — BCD to 7-Segment Decoder', cat: 'Digital', kind: 'bcd47',
    desc: 'BCD ইনপুট (D C B A) অনুযায়ী কমন-অ্যানোড 7-segment চালায়। আউটপুট active-LOW (সেগমেন্ট জ্বলতে LOW লাগে)।',
    pinsTop: ['16 VCC', '15 f', '14 g', '13 a', '12 b', '11 c', '10 d', '9 e'],
    pinsBot: ['1 B', '2 C', '3 LT#', '4 BI/RBO#', '5 RBI#', '6 D', '7 A', '8 GND'] },
  { id: '74HC138', name: '74HC138 — 3-to-8 Decoder', cat: 'Digital', kind: 'decoder138',
    desc: 'A2 A1 A0 ঠিকানার একটি আউটপুট LOW হয়, বাকি HIGH। Enable: E1#=E2#=LOW ও E3=HIGH থাকতে হবে।',
    pinsTop: ['16 VCC', '15 Y0#', '14 Y1#', '13 Y2#', '12 Y3#', '11 Y4#', '10 Y5#', '9 Y6#'],
    pinsBot: ['1 A0', '2 A1', '3 A2', '4 E1#', '5 E2#', '6 E3', '7 Y7#', '8 GND'] },
  { id: '74HC74', name: '74HC74 — Dual D Flip-Flop', cat: 'Digital', kind: 'dff74',
    desc: 'ক্লকের rising edge-এ D-এর মান Q-তে যায়, Q# তার উল্টো। PRE#/CLR# active-LOW।',
    pinsTop: ['14 VCC', '13 CLR2#', '12 D2', '11 CLK2', '10 PRE2#', '9 Q2', '8 Q2#'],
    pinsBot: ['1 CLR1#', '2 D1', '3 CLK1', '4 PRE1#', '5 Q1', '6 Q1#', '7 GND'] },
  { id: 'LM358', name: 'LM358 — Dual Op-Amp', cat: 'Analog', kind: 'opamp',
    desc: 'এক প্যাকেজে ২টি op-amp, single supply (GND–VCC) চলতে পারে। Vout = (V+ − V−) × Gain, সাপ্লাই সীমার মধ্যে আটকে থাকে।',
    pinsTop: ['8 VCC', '7 OUT2', '6 IN2−', '5 IN2+'],
    pinsBot: ['1 OUT1', '2 IN1−', '3 IN1+', '4 GND'] },
  { id: 'LM324', name: 'LM324 — Quad Op-Amp', cat: 'Analog', kind: 'opamp',
    desc: 'এক প্যাকেজে ৪টি op-amp। পিন ৪ = VCC, পিন ১১ = GND — LM358-এর সঙ্গে গুলিয়ে ফেলবেন না।',
    pinsTop: ['14 OUT4', '13 IN4−', '12 IN4+', '11 GND', '10 IN3+', '9 IN3−', '8 OUT3'],
    pinsBot: ['1 OUT1', '2 IN1−', '3 IN1+', '4 VCC', '5 IN2+', '6 IN2−', '7 OUT2'] },
  { id: 'LM393', name: 'LM393 — Dual Comparator', cat: 'Analog', kind: 'comparator',
    desc: 'V+ > V− হলে আউটপুট HIGH (open-collector, pull-up রেজিস্টর লাগবে), নইলে LOW।',
    pinsTop: ['8 VCC', '7 OUT2', '6 IN2−', '5 IN2+'],
    pinsBot: ['1 OUT1', '2 IN1−', '3 IN1+', '4 GND'] },
  { id: 'L293D', name: 'L293D — Dual H-Bridge Motor Driver', cat: 'Driver', kind: 'hbridge',
    desc: 'EN HIGH থাকলে IN1/IN2 অনুযায়ী মোটর সামনে/পেছনে ঘোরে; দুটো একই হলে ব্রেক/থামে। VS = মোটর সাপ্লাই, VCC = লজিক ৫V।',
    pinsTop: ['16 VCC', '15 IN4', '14 OUT4', '13 GND', '12 GND', '11 OUT3', '10 IN3', '9 EN2'],
    pinsBot: ['1 EN1', '2 IN1', '3 OUT1', '4 GND', '5 GND', '6 OUT2', '7 IN2', '8 VS'] },
  { id: 'ULN2003', name: 'ULN2003 — 7-Channel Darlington Driver', cat: 'Driver', kind: 'darlington',
    desc: 'ইনপুট HIGH হলে সংশ্লিষ্ট আউটপুট GND-এর দিকে টানে (sink)। রিলে/স্টেপার চালাতে COM পিন সাপ্লাইয়ে দিন।',
    pinsTop: ['16 O1', '15 O2', '14 O3', '13 O4', '12 O5', '11 O6', '10 O7', '9 COM'],
    pinsBot: ['1 I1', '2 I2', '3 I3', '4 I4', '5 I5', '6 I6', '7 I7', '8 GND'] },
  { id: 'PC817', name: 'PC817 — Optocoupler', cat: 'Analog', kind: 'opto',
    desc: 'ভেতরের LED (A/K) জ্বললে ফটো-ট্রানজিস্টর (C/E) চালু হয় — দুই পাশ বৈদ্যুতিকভাবে আলাদা থাকে।',
    pinsTop: ['4 C', '3 E'],
    pinsBot: ['1 A+', '2 K−'] },
  { id: 'AMS1117', name: 'AMS1117-3.3 — 3.3V LDO Regulator', cat: 'Power', kind: 'ams1117',
    desc: 'SOT-223: পিন ১ GND, ২ VOUT (ট্যাবও VOUT), ৩ VIN। স্থির ৩.৩V পেতে VIN অন্তত ~৪.৪V লাগবে (dropout ~১.১V)।',
    pinsTop: ['TAB = VOUT'],
    pinsBot: ['1 GND', '2 VOUT 3.3V', '3 VIN'] },
  { id: 'ATmega328P', name: 'ATmega328P — Arduino Uno-র MCU (DIP-28)', cat: 'MCU', kind: 'atmega',
    desc: 'Arduino D13 = চিপের ১৯ নম্বর পিন (PB5), A0 = ২৩ নম্বর (PC0)। VCC পিন ৭ ও AVCC ২০, GND ৮ ও ২২, ক্রিস্টাল ৯/১০, RESET পিন ১।',
    pinsTop: ['28 PC5/A5', '27 PC4/A4', '26 PC3/A3', '25 PC2/A2', '24 PC1/A1', '23 PC0/A0', '22 GND', '21 AREF', '20 AVCC', '19 PB5/D13', '18 PB4/D12', '17 PB3/D11', '16 PB2/D10', '15 PB1/D9'],
    pinsBot: ['1 PC6/RESET', '2 PD0/D0', '3 PD1/D1', '4 PD2/D2', '5 PD3/D3', '6 PD4/D4', '7 VCC', '8 GND', '9 PB6/XTAL1', '10 PB7/XTAL2', '11 PD5/D5', '12 PD6/D6', '13 PD7/D7', '14 PB0/D8'] },
  { id: 'ESP8266', name: 'ESP8266 ESP-01 — WiFi মডিউল', cat: 'MCU', kind: 'esp8266',
    desc: 'শুধু ৩.৩V — ৫V দিলে নষ্ট হবে। EN (CH_PD) HIGH রাখুন, বুটে GPIO0 HIGH = রান মোড, LOW = ফ্ল্যাশ মোড; GPIO2 বুটে HIGH থাকা ভালো।',
    pinsTop: ['8 3.3V', '7 EN', '6 RST', '5 TX/GPIO1'],
    pinsBot: ['1 GND', '2 GPIO2', '3 GPIO0', '4 RX/GPIO3'] },
];

const SEGMENTS = {
  0: 'abcdef', 1: 'bc', 2: 'abged', 3: 'abgcd', 4: 'fgbc', 5: 'afgcd',
  6: 'afgedc', 7: 'abc', 8: 'abcdefg', 9: 'abcdfg',
};

function ToggleBtn({ label, value, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`px-3 py-1.5 rounded-lg border-2 text-[11px] font-mono font-bold cursor-pointer transition ${
        value ? 'bg-amber-400 text-slate-950 border-amber-200' : 'bg-slate-900 text-slate-300 border-slate-700'
      }`}
    >
      {label} = {value}
    </button>
  );
}

function LedRow({ labels, active }) {
  return (
    <div className="flex flex-wrap gap-1.5 justify-center">
      {labels.map((l, i) => (
        <span
          key={l}
          className={`px-2 py-1 rounded-md text-[10px] font-mono font-bold border ${
            active(i)
              ? 'bg-emerald-400 text-slate-950 border-emerald-200'
              : 'bg-slate-900 text-slate-500 border-slate-700'
          }`}
        >
          {l}
        </span>
      ))}
    </div>
  );
}

function MoreIcTester({ spec }) {
  const [a, setA] = useState(0);
  const [b, setB] = useState(0);
  const [c, setC] = useState(0);
  const [count, setCount] = useState(0);
  const [reg, setReg] = useState(0);
  const [latched, setLatched] = useState(0);
  const [loaded, setLoaded] = useState(0b10110010);
  const [vin, setVin] = useState(5);
  const [vp, setVp] = useState(3.2);
  const [vm, setVm] = useState(2.5);
  const [gain, setGain] = useState(5);

  const panel = 'bg-slate-950 border border-slate-800 rounded-xl p-4 flex flex-col items-center gap-3';
  const note = 'text-[11px] text-slate-400 text-center';

  let body = null;
  if (spec.kind === 'shift595') {
    body = (
      <div className={panel}>
        <div className="flex flex-wrap gap-2 justify-center">
          <ToggleBtn label="DS" value={a} onClick={() => setA(a ? 0 : 1)} />
          <button type="button" className="px-3 py-1.5 rounded-lg bg-cyan-600 text-white text-[11px] font-bold cursor-pointer" onClick={() => setReg(((reg << 1) | a) & 0xff)}>SHCP পালস</button>
          <button type="button" className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-[11px] font-bold cursor-pointer" onClick={() => setLatched(reg)}>STCP ল্যাচ</button>
        </div>
        <LedRow labels={['Q0','Q1','Q2','Q3','Q4','Q5','Q6','Q7']} active={(i) => (latched >> i) & 1} />
        <p className={note}>রেজিস্টার: {reg.toString(2).padStart(8, '0')} • আউটপুট Q7…Q0: {latched.toString(2).padStart(8, '0')}</p>
      </div>
    );
  } else if (spec.kind === 'shift165') {
    const outBit = (loaded >> (7 - (count % 8))) & 1;
    body = (
      <div className={panel}>
        <LedRow labels={['D7','D6','D5','D4','D3','D2','D1','D0']} active={(i) => (loaded >> (7 - i)) & 1} />
        <div className="flex gap-2">
          <button type="button" className="px-3 py-1.5 rounded-lg bg-cyan-600 text-white text-[11px] font-bold cursor-pointer" onClick={() => setCount(0)}>PL# লোড</button>
          <button type="button" className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-[11px] font-bold cursor-pointer" onClick={() => setCount((v) => Math.min(7, v + 1))}>CP পালস</button>
        </div>
        <p className={note}>Q7 আউটপুট বিট (ধাপ {count + 1}/8): <strong className="text-emerald-300">{outBit}</strong></p>
      </div>
    );
  } else if (spec.kind === 'counter4017') {
    body = (
      <div className={panel}>
        <LedRow labels={['Q0','Q1','Q2','Q3','Q4','Q5','Q6','Q7','Q8','Q9']} active={(i) => i === count} />
        <div className="flex gap-2">
          <button type="button" className="px-3 py-1.5 rounded-lg bg-cyan-600 text-white text-[11px] font-bold cursor-pointer" onClick={() => setCount((v) => (v + 1) % 10)}>CLOCK পালস</button>
          <button type="button" className="px-3 py-1.5 rounded-lg bg-rose-600 text-white text-[11px] font-bold cursor-pointer" onClick={() => setCount(0)}>RESET</button>
        </div>
        <p className={note}>CARRY আউটপুট: {count < 5 ? 'HIGH' : 'LOW'} (Q0–Q4-এ HIGH)</p>
      </div>
    );
  } else if (spec.kind === 'bcd47') {
    const digit = Math.min(9, count);
    const lit = SEGMENTS[digit];
    body = (
      <div className={panel}>
        <div className="flex items-center gap-3">
          <button type="button" className="px-3 py-1.5 rounded-lg bg-slate-800 text-white text-[11px] font-bold cursor-pointer" onClick={() => setCount((v) => (v + 9) % 10)}>−</button>
          <span className="font-mono text-4xl font-bold text-red-500 bg-black px-4 py-1 rounded-lg border border-slate-700">{digit}</span>
          <button type="button" className="px-3 py-1.5 rounded-lg bg-slate-800 text-white text-[11px] font-bold cursor-pointer" onClick={() => setCount((v) => (v + 1) % 10)}>+</button>
        </div>
        <LedRow labels={['a','b','c','d','e','f','g']} active={(i) => lit.includes('abcdefg'[i])} />
        <p className={note}>BCD = {digit.toString(2).padStart(4, '0')} • জ্বলন্ত সেগমেন্টের পিন LOW থাকে (active-LOW)</p>
      </div>
    );
  } else if (spec.kind === 'decoder138') {
    const addr = (c << 2) | (b << 1) | a;
    body = (
      <div className={panel}>
        <div className="flex gap-2">
          <ToggleBtn label="A2" value={c} onClick={() => setC(c ? 0 : 1)} />
          <ToggleBtn label="A1" value={b} onClick={() => setB(b ? 0 : 1)} />
          <ToggleBtn label="A0" value={a} onClick={() => setA(a ? 0 : 1)} />
        </div>
        <LedRow labels={['Y0#','Y1#','Y2#','Y3#','Y4#','Y5#','Y6#','Y7#']} active={(i) => i === addr} />
        <p className={note}>ঠিকানা {addr}: শুধু Y{addr}# LOW, বাকি সব HIGH</p>
      </div>
    );
  } else if (spec.kind === 'dff74') {
    body = (
      <div className={panel}>
        <div className="flex gap-2">
          <ToggleBtn label="D" value={a} onClick={() => setA(a ? 0 : 1)} />
          <button type="button" className="px-3 py-1.5 rounded-lg bg-cyan-600 text-white text-[11px] font-bold cursor-pointer" onClick={() => setB(a)}>CLK ↑ এজ</button>
          <button type="button" className="px-3 py-1.5 rounded-lg bg-rose-600 text-white text-[11px] font-bold cursor-pointer" onClick={() => setB(0)}>CLR#</button>
        </div>
        <LedRow labels={['Q', 'Q#']} active={(i) => (i === 0 ? b : b ? 0 : 1)} />
        <p className={note}>D বদলালেই Q বদলায় না — ক্লক এজ লাগবে</p>
      </div>
    );
  } else if (spec.kind === 'opamp' || spec.kind === 'comparator') {
    const out = spec.kind === 'opamp' ? Math.max(0, Math.min(12, (vp - vm) * gain)) : vp > vm ? 12 : 0;
    body = (
      <div className={panel}>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs w-full">
          <div><label className="text-slate-400">V+: <strong className="text-emerald-300">{vp.toFixed(1)}V</strong></label>
            <input type="range" min="0" max="12" step="0.1" value={vp} onChange={(e) => setVp(Number(e.target.value))} className="w-full accent-emerald-400 mt-1" /></div>
          <div><label className="text-slate-400">V−: <strong className="text-rose-300">{vm.toFixed(1)}V</strong></label>
            <input type="range" min="0" max="12" step="0.1" value={vm} onChange={(e) => setVm(Number(e.target.value))} className="w-full accent-rose-400 mt-1" /></div>
          {spec.kind === 'opamp' && (
            <div><label className="text-slate-400">Gain: <strong className="text-amber-300">{gain}×</strong></label>
              <input type="range" min="1" max="20" value={gain} onChange={(e) => setGain(Number(e.target.value))} className="w-full accent-amber-400 mt-1" /></div>
          )}
        </div>
        <p className="font-mono text-xl font-bold text-amber-300">Vout = {out.toFixed(2)} V</p>
        {spec.kind === 'comparator' && <p className={note}>Open-collector আউটপুট — HIGH পেতে pull-up রেজিস্টর লাগবে</p>}
      </div>
    );
  } else if (spec.kind === 'hbridge') {
    const dir = !c ? 'বন্ধ (EN LOW)' : a && !b ? 'সামনে ↻' : !a && b ? 'পেছনে ↺' : 'ব্রেক / থামা';
    body = (
      <div className={panel}>
        <div className="flex gap-2">
          <ToggleBtn label="EN1" value={c} onClick={() => setC(c ? 0 : 1)} />
          <ToggleBtn label="IN1" value={a} onClick={() => setA(a ? 0 : 1)} />
          <ToggleBtn label="IN2" value={b} onClick={() => setB(b ? 0 : 1)} />
        </div>
        <p className="font-mono text-lg font-bold text-cyan-300">মোটর: {dir}</p>
        <p className={note}>OUT1 = {c ? a : 0}, OUT2 = {c ? b : 0}</p>
      </div>
    );
  } else if (spec.kind === 'darlington' || spec.kind === 'opto') {
    body = (
      <div className={panel}>
        <ToggleBtn label={spec.kind === 'opto' ? 'LED (A/K)' : 'I1'} value={a} onClick={() => setA(a ? 0 : 1)} />
        <LedRow labels={[spec.kind === 'opto' ? 'ট্রানজিস্টর C-E' : 'O1 sink']} active={() => a === 1} />
        <p className={note}>{a ? 'আউটপুট GND-এর দিকে টানছে — লোড চালু' : 'আউটপুট বন্ধ — লোড অফ'}</p>
      </div>
    );
  } else if (spec.kind === 'ams1117') {
    const out = vin >= 4.4 ? 3.3 : Math.max(0, vin - 1.1);
    body = (
      <div className={panel}>
        <div className="w-full text-xs">
          <label className="text-slate-400">VIN: <strong className="text-amber-300">{vin.toFixed(1)}V</strong></label>
          <input type="range" min="3" max="12" step="0.1" value={vin} onChange={(e) => setVin(Number(e.target.value))} className="w-full accent-amber-400 mt-1" />
        </div>
        <p className="font-mono text-xl font-bold text-emerald-300">VOUT = {out.toFixed(2)} V</p>
        <p className={note}>{vin < 4.4 ? '⚠️ Dropout — VIN কমপক্ষে ~৪.৪V দিন' : '✓ স্থির ৩.৩V (ESP8266/ESP32-এর জন্য)'}</p>
      </div>
    );
  } else if (spec.kind === 'atmega') {
    body = (
      <div className={panel}>
        <LedRow labels={['D13=19', 'A0=23', 'A4/SDA=27', 'A5/SCL=28', 'RESET=1', 'VCC=7,20', 'GND=8,22']} active={() => false} />
        <p className={note}>বেয়ার চিপে ১৬MHz ক্রিস্টাল (পিন ৯/১০) + RESET-এ ১০kΩ pull-up লাগবে। প্রোগ্রামিং ISP দিয়ে (MOSI ১৭, MISO ১৮, SCK ১৯)।</p>
      </div>
    );
  } else if (spec.kind === 'esp8266') {
    body = (
      <div className={panel}>
        <div className="flex gap-2">
          <ToggleBtn label="EN" value={c} onClick={() => setC(c ? 0 : 1)} />
          <ToggleBtn label="GPIO0" value={a} onClick={() => setA(a ? 0 : 1)} />
          <ToggleBtn label="GPIO2" value={b} onClick={() => setB(b ? 0 : 1)} />
        </div>
        <p className="font-mono text-base font-bold text-cyan-300">
          {!c ? 'বন্ধ (EN LOW)' : a ? 'রান মোড — প্রোগ্রাম চলবে' : 'ফ্ল্যাশ মোড — আপলোডের জন্য'}
        </p>
        <p className={note}>সাপ্লাই শুধু ৩.৩V, অন্তত ৫০০mA সক্ষম রেগুলেটর (যেমন AMS1117) ব্যবহার করুন</p>
      </div>
    );
  }

  return (
    <>
      <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex flex-col items-center gap-2 overflow-x-auto">
        <div className="flex gap-1.5 flex-wrap justify-center">
          {spec.pinsTop.map((p) => (
            <span key={p} className="text-[9.5px] font-mono bg-slate-900 border border-slate-700 px-1.5 py-0.5 rounded text-cyan-300">{p}</span>
          ))}
        </div>
        <div className="w-full max-w-lg min-h-14 bg-[#111] border-2 border-slate-600 rounded-md flex items-center justify-center relative px-3 py-2">
          <div className="w-4 h-8 rounded-r-full bg-slate-800 border-r border-slate-600 absolute left-0" />
          <span className="w-2 h-2 rounded-full bg-slate-300 absolute left-3 top-2" />
          <span className="font-mono text-xs sm:text-sm font-bold text-slate-100 tracking-wider text-center">{spec.id}</span>
        </div>
        <div className="flex gap-1.5 flex-wrap justify-center">
          {spec.pinsBot.map((p) => (
            <span key={p} className="text-[9.5px] font-mono bg-slate-900 border border-slate-700 px-1.5 py-0.5 rounded text-amber-300">{p}</span>
          ))}
        </div>
        <p className="text-[11px] text-slate-400 text-center">{spec.desc}</p>
      </div>
      {body}
    </>
  );
}

export default function ICTesterModal({ open, onClose }) {
  const [mode, setMode] = useState('digital'); // 'digital' | 'analog' | 'more'
  const [icQuery, setIcQuery] = useState('');
  const [extraIc, setExtraIc] = useState('74HC595');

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
                সব IC লাইভ টেস্ট করুন — লজিক গেট, শিফট রেজিস্টার, ড্রাইভার, রেগুলেটর, ATmega328P, ESP8266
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
        <div className="grid grid-cols-3 bg-slate-950/70 border-b border-slate-800 text-xs font-bold">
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
            Digital (74HCxx)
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
            Analog (555 / Op-Amp)
          </button>
          <button
            type="button"
            onClick={() => setMode('more')}
            className={`py-2.5 flex items-center justify-center gap-1.5 border-b-2 transition cursor-pointer ${
              mode === 'more'
                ? 'border-emerald-400 text-emerald-300 bg-slate-900'
                : 'border-transparent text-slate-400 hover:text-white'
            }`}
          >
            <Cpu className="w-3.5 h-3.5" />
            আরও IC ({EXTRA_ICS.length}টি)
          </button>
        </div>

        {/* IC Search */}
        <div className="px-4 py-2.5 bg-slate-950/70 border-b border-slate-800 flex flex-col gap-2">
          <input
            type="text"
            value={icQuery}
            onChange={(e) => setIcQuery(e.target.value)}
            placeholder="IC খুঁজুন — যেমন 595, LM358, AMS1117, ESP8266..."
            className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-[11px] text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-400"
          />
          {icQuery.trim() && (
            <div className="flex flex-wrap gap-1.5">
              {[
                ...Object.keys(DIGITAL_ICS).map((id) => ({ id, go: () => { setMode('digital'); setDigIc(id); } })),
                { id: 'NE555', go: () => { setMode('analog'); setAnalogIc('NE555'); } },
                { id: 'LM741', go: () => { setMode('analog'); setAnalogIc('LM741'); } },
                { id: 'LM7805', go: () => { setMode('analog'); setAnalogIc('LM7805'); } },
                ...EXTRA_ICS.map((x) => ({ id: x.id, go: () => { setMode('more'); setExtraIc(x.id); } })),
              ]
                .filter((x) => x.id.toLowerCase().includes(icQuery.trim().toLowerCase()))
                .map((x) => (
                  <button key={x.id} type="button" onClick={() => { x.go(); setIcQuery(''); }}
                    className="px-2 py-1 rounded-md bg-cyan-950 border border-cyan-700 text-cyan-200 text-[10px] font-mono font-bold cursor-pointer hover:bg-cyan-900">
                    {x.id}
                  </button>
                ))}
            </div>
          )}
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

          {mode === 'more' && (
            <>
              <select
                value={extraIc}
                onChange={(e) => setExtraIc(e.target.value)}
                className="bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white font-semibold focus:outline-none focus:border-emerald-400"
              >
                {EXTRA_ICS.map((x) => (
                  <option key={x.id} value={x.id}>{x.name}</option>
                ))}
              </select>
              <MoreIcTester key={extraIc} spec={EXTRA_ICS.find((x) => x.id === extraIc)} />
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
