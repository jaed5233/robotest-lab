export const BOARD_SPECS = {
  uno: {
    id: 'uno',
    name: 'Arduino Uno',
    mcu: 'ATmega328P',
    digitalMin: 0,
    digitalMax: 13,
    analogBase: 14,
    analogCount: 6,
    maxPin: 19,
    voltage: '5V',
    pwmPins: [3, 5, 6, 9, 10, 11],
    inputOnly: [],
    pcbColor: '#0f4c5c',
    topPins: [
      { label: '13', num: 13 },
      { label: '12', num: 12 },
      { label: '11~', num: 11 },
      { label: '10~', num: 10 },
      { label: '9~', num: 9 },
      { label: '8', num: 8 },
      { label: '7', num: 7 },
      { label: '6~', num: 6 },
      { label: '5~', num: 5 },
      { label: '4', num: 4 },
      { label: '3~', num: 3 },
      { label: '2', num: 2 },
      { label: '1', num: 1 },
      { label: '0', num: 0 }
    ],
    bottomPins: [
      { label: '5V', power: '5V' },
      { label: '3.3V', power: '3.3V' },
      { label: 'GND', power: 'GND' },
      { label: 'A0', num: 14 },
      { label: 'A1', num: 15 },
      { label: 'A2', num: 16 },
      { label: 'A3', num: 17 },
      { label: 'A4', num: 18 },
      { label: 'A5', num: 19 }
    ]
  },
  nano: {
    id: 'nano',
    name: 'Arduino Nano',
    mcu: 'ATmega328P (Compact)',
    digitalMin: 0,
    digitalMax: 13,
    analogBase: 14,
    analogCount: 8,
    maxPin: 21,
    voltage: '5V',
    pwmPins: [3, 5, 6, 9, 10, 11],
    inputOnly: [],
    pcbColor: '#1e3a8a',
    topPins: [
      { label: '13', num: 13 },
      { label: '12', num: 12 },
      { label: '11~', num: 11 },
      { label: '10~', num: 10 },
      { label: '9~', num: 9 },
      { label: '8', num: 8 },
      { label: '7', num: 7 },
      { label: '6~', num: 6 },
      { label: '5~', num: 5 },
      { label: '4', num: 4 },
      { label: '3~', num: 3 },
      { label: '2', num: 2 }
    ],
    bottomPins: [
      { label: '5V', power: '5V' },
      { label: 'GND', power: 'GND' },
      { label: 'A0', num: 14 },
      { label: 'A1', num: 15 },
      { label: 'A2', num: 16 },
      { label: 'A3', num: 17 },
      { label: 'A4', num: 18 },
      { label: 'A5', num: 19 },
      { label: 'A6', num: 20 },
      { label: 'A7', num: 21 }
    ]
  },
  mega: {
    id: 'mega',
    name: 'Arduino Mega 2560',
    mcu: 'ATmega2560',
    digitalMin: 0,
    digitalMax: 53,
    analogBase: 54,
    analogCount: 16,
    maxPin: 69,
    voltage: '5V',
    pwmPins: [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 44, 45, 46],
    inputOnly: [],
    pcbColor: '#0e7490',
    topPins: [
      { label: '13~', num: 13 },
      { label: '12~', num: 12 },
      { label: '11~', num: 11 },
      { label: '10~', num: 10 },
      { label: '9~', num: 9 },
      { label: '8~', num: 8 },
      { label: '7~', num: 7 },
      { label: '6~', num: 6 },
      { label: '5~', num: 5 },
      { label: '4~', num: 4 },
      { label: '3~', num: 3 },
      { label: '2~', num: 2 },
      { label: '22', num: 22 },
      { label: '30', num: 30 },
      { label: '53', num: 53 }
    ],
    bottomPins: [
      { label: '5V', power: '5V' },
      { label: '3.3V', power: '3.3V' },
      { label: 'GND', power: 'GND' },
      { label: 'A0', num: 54 },
      { label: 'A1', num: 55 },
      { label: 'A2', num: 56 },
      { label: 'A3', num: 57 },
      { label: 'A4', num: 58 },
      { label: 'A5', num: 59 },
      { label: 'A15', num: 69 }
    ]
  },
  esp32: {
    id: 'esp32',
    name: 'ESP32 DevKit',
    mcu: 'Xtensa Dual-Core 3.3V',
    digitalMin: 0,
    digitalMax: 39,
    analogBase: 32,
    analogCount: 8,
    maxPin: 39,
    voltage: '3.3V',
    pwmPins: null,
    inputOnly: [34, 35, 36, 39],
    pcbColor: '#1f2937',
    topPins: [
      { label: 'G23', num: 23 },
      { label: 'G22', num: 22 },
      { label: 'G21', num: 21 },
      { label: 'G19', num: 19 },
      { label: 'G18', num: 18 },
      { label: 'G5', num: 5 },
      { label: 'G17', num: 17 },
      { label: 'G16', num: 16 },
      { label: 'G4', num: 4 },
      { label: 'G2', num: 2 },
      { label: 'G13', num: 13 },
      { label: 'G12', num: 12 },
      { label: 'G14', num: 14 },
      { label: 'G27', num: 27 }
    ],
    bottomPins: [
      { label: 'VIN(5V)', power: '5V' },
      { label: '3.3V', power: '3.3V' },
      { label: 'GND', power: 'GND' },
      { label: 'G32', num: 32 },
      { label: 'G33', num: 33 },
      { label: 'G34*', num: 34 },
      { label: 'G35*', num: 35 },
      { label: 'G25', num: 25 },
      { label: 'G26', num: 26 }
    ]
  }
};

export const COMPONENT_TYPES = [
  { type: 'LED', label: 'LED', icon: '💡', defaultPin: '13', note: '২২০Ω রেজিস্টর দরকার' },
  { type: 'Push Button', label: 'Push Button', icon: '🔘', defaultPin: '2', note: 'Pull-up/Pull-down সেটিং' },
  { type: 'Ultrasonic HC-SR04', label: 'Ultrasonic', icon: '📡', defaultPin: '7', note: 'Trig/Echo + 5V দরকার' },
  { type: 'Servo Motor', label: 'Servo Motor', icon: '⚙️', defaultPin: '9', note: 'PWM + 5V দরকার' },
  { type: 'Buzzer', label: 'Buzzer', icon: '🔔', defaultPin: '6', note: 'PWM/Tone আউটপুট' },
  { type: 'Potentiometer', label: 'Potentiometer', icon: '🎛️', defaultPin: 'A0', note: 'অ্যানালগ (A0–A5)' }
];

export function resolvePinToken(rawToken, board = 'uno', symbols = {}) {
  if (rawToken === undefined || rawToken === null) return null;
  let token = String(rawToken).trim();
  if (!token) return null;

  if (Object.prototype.hasOwnProperty.call(symbols, token)) {
    token = String(symbols[token]).trim();
  }

  if (token === 'LED_BUILTIN') {
    return { num: 13, label: '13', isAnalog: false };
  }

  const spec = BOARD_SPECS[board] || BOARD_SPECS.uno;

  const gpioMatch = /^(?:GPIO|G|D)(\d+)$/i.exec(token);
  if (gpioMatch) {
    token = gpioMatch[1];
  }

  const analogMatch = /^A(\d+)$/i.exec(token);
  if (analogMatch) {
    const idx = parseInt(analogMatch[1], 10);
    return {
      num: spec.analogBase + idx,
      label: `A${idx}`,
      isAnalog: true,
      analogIndex: idx
    };
  }

  if (/^-?\d+$/.test(token)) {
    const num = parseInt(token, 10);
    const isAnalog = num >= spec.analogBase && num < spec.analogBase + spec.analogCount;
    const label = isAnalog ? `A${num - spec.analogBase}` : String(num);
    return { num, label, isAnalog, analogIndex: isAnalog ? num - spec.analogBase : undefined };
  }

  return null;
}

export function formatPinLabel(pinNum, board = 'uno') {
  const spec = BOARD_SPECS[board] || BOARD_SPECS.uno;
  if (pinNum >= spec.analogBase && pinNum < spec.analogBase + spec.analogCount) {
    return `A${pinNum - spec.analogBase}`;
  }
  return String(pinNum);
}
