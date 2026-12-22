const dp = (label, num) => ({ label, num });
const pp = (label, power) => ({ label, power });
const digitalRow = (pins) => pins.map((n) => dp(String(n), n));
const analogRow = (base, count) => Array.from({ length: count }, (_, i) => dp(`A${i}`, base + i));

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
  },
  leonardo: {
    id: 'leonardo', name: 'Arduino Leonardo', mcu: 'ATmega32U4', chip: 'ATmega32U4', usb: 'Micro-USB',
    digitalMin: 0, digitalMax: 13, analogBase: 14, analogCount: 6, maxPin: 19, voltage: '5V',
    pwmPins: [3, 5, 6, 9, 10, 11, 13], inputOnly: [], pcbColor: '#0f766e',
    info: 'Native USB (কীবোর্ড/মাউস HID) • Digital 0–13 • Analog A0–A5 (A6–A11 ডিজিটাল পিনে)',
    topPins: digitalRow([13,12,11,10,9,8,7,6,5,4,3,2,1,0]),
    bottomPins: [pp('5V','5V'), pp('3.3V','3.3V'), pp('GND','GND'), ...analogRow(14,6)],
  },
  promini: {
    id: 'promini', name: 'Arduino Pro Mini', mcu: 'ATmega328P (5V/16MHz)', chip: 'ATmega328P', usb: 'FTDI header (USB নেই)',
    digitalMin: 0, digitalMax: 13, analogBase: 14, analogCount: 8, maxPin: 21, voltage: '5V',
    pwmPins: [3, 5, 6, 9, 10, 11], inputOnly: [], pcbColor: '#9d174d',
    info: 'ছোট বোর্ড • Digital 0–13 • Analog A0–A7 • প্রোগ্রাম করতে FTDI অ্যাডাপ্টার লাগে (3.3V সংস্করণও আছে)',
    topPins: digitalRow([13,12,11,10,9,8,7,6,5,4,3,2]),
    bottomPins: [pp('VCC','5V'), pp('GND','GND'), ...analogRow(14,8)],
  },
  nodemcu: {
    id: 'nodemcu', name: 'NodeMCU ESP8266', mcu: 'ESP-12E Wi-Fi', chip: 'ESP-12E', usb: 'Micro-USB', antenna: true,
    digitalMin: 0, digitalMax: 16, analogBase: 17, analogCount: 1, maxPin: 17, voltage: '3.3V',
    pwmPins: [0,1,2,3,4,5,12,13,14,15], inputOnly: [], pcbColor: '#1e293b',
    info: 'Wi-Fi • GPIO 3.3V (5V দেবেন না) • D0–D8 • একটিমাত্র Analog A0 (0–3.3V)',
    pinAliases: { D0:16, D1:5, D2:4, D3:0, D4:2, D5:14, D6:12, D7:13, D8:15, RX:3, TX:1 },
    topPins: [dp('D8',15),dp('D7',13),dp('D6',12),dp('D5',14),dp('D4',2),dp('D3',0),dp('D2',4),dp('D1',5),dp('D0',16),dp('RX',3),dp('TX',1)],
    bottomPins: [pp('VIN','5V'), pp('3.3V','3.3V'), pp('GND','GND'), dp('A0',17)],
  },
  pico: {
    id: 'pico', name: 'Raspberry Pi Pico', mcu: 'RP2040 Dual-Core', chip: 'RP2040', usb: 'Micro-USB',
    digitalMin: 0, digitalMax: 22, analogBase: 26, analogCount: 3, maxPin: 28, voltage: '3.3V',
    pwmPins: null, inputOnly: [], pcbColor: '#166534',
    info: 'GP0–GP22 • Analog GP26–GP28 (A0–A2) • GPIO 3.3V • সব GPIO-তে PWM',
    pinAliases: Object.fromEntries(Array.from({length:29},(_,i)=>[`GP${i}`,i])),
    topPins: [22,21,20,19,18,17,16,15,14,13,12,11,10,9].map((n)=>dp(`GP${n}`,n)),
    bottomPins: [pp('VBUS','5V'), pp('3.3V','3.3V'), pp('GND','GND'), dp('GP26/A0',26), dp('GP27/A1',27), dp('GP28/A2',28), dp('GP8',8), dp('GP7',7), dp('GP6',6), dp('GP5',5), dp('GP4',4), dp('GP3',3), dp('GP2',2), dp('GP1',1), dp('GP0',0)],
  },
  bluepill: {
    id: 'bluepill', name: 'STM32 Blue Pill', mcu: 'STM32F103C8T6', chip: 'STM32F103C8', usb: 'Micro-USB',
    digitalMin: 0, digitalMax: 31, analogBase: 32, analogCount: 10, maxPin: 41, voltage: '3.3V',
    pwmPins: null, inputOnly: [], pcbColor: '#1d4ed8',
    info: 'PA0–PA15, PB0–PB15 • Analog A0–A9 (PA0–PA7, PB0–PB1) • 3.3V লজিক',
    pinAliases: {
      ...Object.fromEntries(Array.from({length:16},(_,i)=>[`PA${i}`,i])),
      ...Object.fromEntries(Array.from({length:16},(_,i)=>[`PB${i}`,16+i])),
      PC13: 45,
    },
    topPins: [dp('PB15',31),dp('PB14',30),dp('PB13',29),dp('PB12',28),dp('PA12',12),dp('PA11',11),dp('PA10',10),dp('PA9',9),dp('PA8',8)],
    bottomPins: [pp('5V','5V'), pp('3.3V','3.3V'), pp('GND','GND'), dp('PA0/A0',32), dp('PA1/A1',33), dp('PA2/A2',34), dp('PA3/A3',35), dp('PA4/A4',36), dp('PA5/A5',37), dp('PA6/A6',38), dp('PA7/A7',39), dp('PB0/A8',40), dp('PB1/A9',41)],
  },
  due: {
    id: 'due', name: 'Arduino Due', mcu: 'SAM3X8E ARM Cortex-M3', chip: 'SAM3X8E', usb: 'Micro-USB ×2',
    digitalMin: 0, digitalMax: 53, analogBase: 54, analogCount: 12, maxPin: 65, voltage: '3.3V',
    pwmPins: [2,3,4,5,6,7,8,9,10,11,12,13], inputOnly: [], pcbColor: '#0e7490',
    info: 'Digital 0–53 • Analog A0–A11 • সতর্কতা: শুধু 3.3V, 5V দিলে বোর্ড নষ্ট হবে',
    topPins: digitalRow([13,12,11,10,9,8,7,6,5,4,3,2,22,30,53]),
    bottomPins: [pp('5V','5V'), pp('3.3V','3.3V'), pp('GND','GND'), ...analogRow(54,12)],
  },
  zero: {
    id: 'zero', name: 'Arduino Zero', mcu: 'SAMD21 Cortex-M0+', chip: 'SAMD21G18', usb: 'Micro-USB ×2',
    digitalMin: 0, digitalMax: 13, analogBase: 14, analogCount: 6, maxPin: 19, voltage: '3.3V',
    pwmPins: [2,3,4,5,6,7,8,9,10,11,12,13], inputOnly: [], pcbColor: '#0f766e',
    info: 'Digital 0–13 • Analog A0–A5 • 3.3V লজিক • বিল্ট-ইন ডিবাগার (EDBG)',
    topPins: digitalRow([13,12,11,10,9,8,7,6,5,4,3,2,1,0]),
    bottomPins: [pp('5V','5V'), pp('3.3V','3.3V'), pp('GND','GND'), ...analogRow(14,6)],
  },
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

  const alias = spec.pinAliases?.[token.toUpperCase()];
  if (alias !== undefined) {
    const isAnalog = alias >= spec.analogBase && alias < spec.analogBase + spec.analogCount;
    return { num: alias, label: token.toUpperCase(), isAnalog, analogIndex: isAnalog ? alias - spec.analogBase : undefined };
  }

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
