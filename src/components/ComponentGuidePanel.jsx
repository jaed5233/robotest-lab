import React from 'react';
import { Wrench, ChevronRight } from 'lucide-react';
import { COMPONENT_TYPES } from '../engine/boards';

const COMPONENT_GUIDE = {
  'LED': {
    icon: '💡',
    summary: 'Light Emitting Diode (ডায়োড)',
    pinType: 'ডিজিটাল OUTPUT (অন/অফ) বা PWM',
    wiring: ['আনোড (+) → পিন (220Ω রেজিস্টর দিয়ে)', 'ক্যাথোড (−) → GND'],
    warning: '220Ω রেজিস্টর না লাগালে LED পুড়ে যাবে!',
    code: 'pinMode(13, OUTPUT);\ndigitalWrite(13, HIGH); // ON\ndigitalWrite(13, LOW);  // OFF'
  },
  'Push Button': {
    icon: '🔘',
    summary: 'Momentary Push Button (মুহূর্তিক বাটন)',
    pinType: 'ডিজিটাল INPUT / INPUT_PULLUP',
    wiring: ['এক দিক → পিন', 'অন্য দিক → GND (INPUT_PULLUP ব্যবহারে)'],
    warning: 'INPUT_PULLUP ছাড়া floating pin হয় — শব্দ আসতে পারে!',
    code: 'pinMode(2, INPUT_PULLUP);\nint val = digitalRead(2); // LOW = চাপা'
  },
  'Ultrasonic HC-SR04': {
    icon: '📡',
    summary: 'Ultrasonic Distance Sensor HC-SR04',
    pinType: 'Trig (OUTPUT) + Echo (INPUT)',
    wiring: ['VCC → 5V', 'GND → GND', 'Trig → পিন (Trig)', 'Echo → পিন (Echo)'],
    warning: '3.3V বোর্ডে (ESP32) ভোল্টেজ ডিভাইডার দরকার!',
    code: '#include <Ultrasonic.h>\nUltrasonic us(7, 8);\nlong d = us.read(); // সেমিতে দূরত্ব'
  },
  'Servo Motor': {
    icon: '⚙️',
    summary: 'Servo Motor (PWM কন্ট্রোল)',
    pinType: 'PWM পিন (3, 5, 6, 9, 10, 11)',
    wiring: ['লাল তার → 5V (বাহ্যিক)', 'বাদামি/কালো → GND', 'কমলা/সাদা → PWM পিন'],
    warning: 'Arduino 5V থেকে সরাসরি পাওয়ার নেওয়া বিপজ্জনক — বাহ্যিক 5V ব্যবহার করুন!',
    code: '#include <Servo.h>\nServo s;\ns.attach(9);\ns.write(90); // ডিগ্রি (0–180)'
  },
  'Buzzer': {
    icon: '🔔',
    summary: 'Passive/Active Buzzer',
    pinType: 'ডিজিটাল OUTPUT বা PWM/tone()',
    wiring: ['+ দিক → পিন', '− দিক → GND'],
    warning: 'Active Buzzer-এ tone() কাজ নাও করতে পারে — Passive Buzzer ব্যবহার করুন।',
    code: 'tone(6, 440);   // A4 নোট বাজান\nnoTone(6);       // বন্ধ করুন'
  },
  'Potentiometer': {
    icon: '🎛️',
    summary: 'Potentiometer (ভেরিয়েবল রেজিস্টর)',
    pinType: 'অ্যানালগ INPUT (A0–A5)',
    wiring: ['বাম পা → GND', 'মাঝ পা → A0 (ডেটা)', 'ডান পা → 5V / 3.3V'],
    warning: 'analogRead() 0–1023 রিটার্ন করে; map() দিয়ে রেঞ্জ পরিবর্তন করুন।',
    code: 'int v = analogRead(A0);\nint f = map(v, 0, 1023, 200, 1200);'
  }
};

export default function ComponentGuidePanel({ activeType, solutions, onApplyFix }) {
  const guide = COMPONENT_GUIDE[activeType];

  return (
    <div className="bg-slate-900/90 border border-slate-800 rounded-xl overflow-hidden">
      {/* Tabs: active type guide */}
      <div className="flex overflow-x-auto border-b border-slate-800 bg-slate-950/60 px-2 pt-1 gap-1">
        {COMPONENT_TYPES.map((item) => (
          <button
            key={item.type}
            type="button"
            onClick={() => onApplyFix?.('selectType', item.type)}
            className={`shrink-0 px-2.5 py-1.5 text-[11px] font-medium rounded-t-md border-b-2 transition cursor-pointer ${
              activeType === item.type
                ? 'border-amber-400 text-amber-300'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            {item.icon} {item.label}
          </button>
        ))}
      </div>

      <div className="p-3 grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
        {/* Component info */}
        {guide && (
          <div className="space-y-2">
            <div className="font-semibold text-slate-100 text-sm">
              {guide.icon} {activeType}
              <span className="ml-2 text-[11px] text-slate-400 font-normal">{guide.summary}</span>
            </div>
            <div>
              <span className="text-slate-400">পিন টাইপ: </span>
              <span className="text-amber-300">{guide.pinType}</span>
            </div>
            <div>
              <div className="text-slate-400 mb-1">ওয়্যারিং:</div>
              <ul className="space-y-0.5">
                {guide.wiring.map((w, i) => (
                  <li key={i} className="flex items-center gap-1.5 text-slate-200">
                    <ChevronRight className="w-3 h-3 text-amber-400 shrink-0" />
                    {w}
                  </li>
                ))}
              </ul>
            </div>
            {guide.warning && (
              <div className="bg-amber-950/40 border border-amber-700/50 rounded-lg px-2.5 py-1.5 text-amber-200">
                ⚠️ {guide.warning}
              </div>
            )}
          </div>
        )}

        {/* Code snippet + auto-fix suggestions */}
        <div className="space-y-2">
          {guide && (
            <div>
              <div className="text-slate-400 mb-1">উদাহরণ কোড:</div>
              <pre className="bg-black/70 border border-slate-800 rounded-lg p-2 text-emerald-400 font-mono text-[11px] overflow-x-auto whitespace-pre">
                {guide.code}
              </pre>
            </div>
          )}

          {solutions && solutions.length > 0 && (
            <div>
              <div className="flex items-center gap-1.5 text-amber-300 font-semibold mb-1.5">
                <Wrench className="w-3.5 h-3.5" />
                দ্রুত সমাধান
              </div>
              <ul className="space-y-1.5">
                {solutions.slice(0, 4).map((s, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="text-amber-400 shrink-0">•</span>
                    <span className="text-slate-200">{s}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {solutions && solutions.length === 0 && (
            <div className="flex items-center gap-2 bg-emerald-950/40 border border-emerald-700/50 rounded-lg px-2.5 py-2 text-emerald-300">
              ✅ কোড ও সার্কিটে কোনো সমস্যা নেই!
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
