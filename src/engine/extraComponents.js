function makePins(pinNames, dy = 42) {
  const count = pinNames.length;
  return pinNames.map((lbl, idx) => ({
    id: lbl.toLowerCase().replace(/[^a-z0-9]/g, '') || `p${idx}`,
    label: lbl,
    short: lbl.slice(0, 4).toUpperCase(),
    dx: count === 1 ? 30 : Math.round(6 + idx * (48 / (count - 1))),
    dy,
  }));
}

function makeDIP(type, label, sublabel, category, color, topPins, botPins) {
  const tCount = topPins.length;
  const bCount = botPins.length;
  const pins = [
    ...topPins.map((lbl, idx) => ({
      id: `t_${lbl.toLowerCase().replace(/[^a-z0-9]/g, '')}_${idx}`,
      label: lbl,
      short: lbl.slice(0, 4),
      dx: tCount === 1 ? 30 : Math.round(8 + idx * (44 / (tCount - 1))),
      dy: 2,
    })),
    ...botPins.map((lbl, idx) => ({
      id: `b_${lbl.toLowerCase().replace(/[^a-z0-9]/g, '')}_${idx}`,
      label: lbl,
      short: lbl.slice(0, 4),
      dx: bCount === 1 ? 30 : Math.round(8 + idx * (44 / (bCount - 1))),
      dy: 38,
    })),
  ];
  return {
    type,
    label,
    // Circuit Builder-এ জায়গা বাঁচাতে বেশিরভাগ IC সরলীকৃত পিনে দেখানো হয়।
    // আসল DIP পিনআউট IC Tester-এ দেওয়া আছে — বাস্তবে ওয়্যারিংয়ের আগে সেটাই দেখুন।
    sublabel: `${sublabel} • সরলীকৃত`,
    category,
    color,
    pins,
    defaultProps: {},
    isIC: true,
    simplified: true,
    datasheetNote: 'সরলীকৃত রূপ — আসল পিনআউট IC Tester-এ দেখুন',
  };
}

function makeMod(type, label, sublabel, category, color, pinNames) {
  return {
    type,
    label,
    sublabel,
    category,
    color,
    pins: makePins(pinNames),
    defaultProps: {},
    isModule: true,
  };
}

export const EXTRA_COMPONENTS = [
  // ── DIGITAL LOGIC ICs (12) ─────────────────────────────────────────────────
  makeDIP('IC 74HC00', '74HC00 NAND', 'Quad 2-Input NAND IC', 'Digital IC', '#38bdf8', ['VCC', 'B2', 'A2', 'Y2'], ['A1', 'B1', 'Y1', 'GND']),
  makeDIP('IC 74HC02', '74HC02 NOR', 'Quad 2-Input NOR IC', 'Digital IC', '#38bdf8', ['VCC', 'Y2', 'A2', 'B2'], ['Y1', 'A1', 'B1', 'GND']),
  makeDIP('IC 74HC04', '74HC04 NOT', 'Hex Inverter IC', 'Digital IC', '#38bdf8', ['VCC', 'A3', 'Y3', 'A2'], ['A1', 'Y1', 'Y2', 'GND']),
  makeDIP('IC 74HC08', '74HC08 AND', 'Quad 2-Input AND IC', 'Digital IC', '#38bdf8', ['VCC', 'B2', 'A2', 'Y2'], ['A1', 'B1', 'Y1', 'GND']),
  makeDIP('IC 74HC32', '74HC32 OR', 'Quad 2-Input OR IC', 'Digital IC', '#38bdf8', ['VCC', 'B2', 'A2', 'Y2'], ['A1', 'B1', 'Y1', 'GND']),
  makeDIP('IC 74HC86', '74HC86 XOR', 'Quad 2-Input XOR IC', 'Digital IC', '#38bdf8', ['VCC', 'B2', 'A2', 'Y2'], ['A1', 'B1', 'Y1', 'GND']),
  makeDIP('IC 74HC595', '74HC595 Shift', '8-Bit Shift Register', 'Digital IC', '#818cf8', ['VCC', 'Q0', 'DS', 'SHCP'], ['Q1', 'Q2', 'STCP', 'GND']),
  makeDIP('IC 74HC165', '74HC165 PISO', 'Parallel-In Shift Reg', 'Digital IC', '#818cf8', ['VCC', 'CLK', 'QH', 'PL'], ['D0', 'D1', 'D2', 'GND']),
  makeDIP('IC CD4017', 'CD4017 Counter', 'Decade Counter IC', 'Digital IC', '#818cf8', ['VCC', 'CLK', 'RST', 'Q0'], ['Q1', 'Q2', 'Q3', 'GND']),
  makeDIP('IC 74LS47', '74LS47 BCD', 'BCD to 7-Seg Decoder', 'Digital IC', '#818cf8', ['VCC', 'A', 'B', 'C'], ['D', 'a', 'b', 'GND']),
  makeDIP('IC 74HC138', '74HC138 Dec', '3-to-8 Line Decoder', 'Digital IC', '#818cf8', ['VCC', 'Y0', 'Y1', 'Y2'], ['A0', 'A1', 'A2', 'GND']),
  makeDIP('IC 74HC74', '74HC74 D-FF', 'Dual D Flip-Flop IC', 'Digital IC', '#818cf8', ['VCC', 'CLR', 'D', 'CLK'], ['Q', 'Q#', 'PRE', 'GND']),

  // ── ANALOG & POWER ICs (11) ────────────────────────────────────────────────
  makeDIP('IC NE555', 'NE555 Timer', 'Precision Timer IC', 'Analog IC', '#f59e0b', ['VCC', 'DIS', 'THR', 'CV'], ['GND', 'TRIG', 'OUT', 'RST']),
  makeDIP('IC LM741', 'LM741 OpAmp', 'General Purpose Op-Amp', 'Analog IC', '#f59e0b', ['V+', 'OUT', 'NC', 'OF2'], ['OF1', 'IN-', 'IN+', 'V-']),
  makeDIP('IC LM358', 'LM358 OpAmp', 'Dual Low-Power Op-Amp', 'Analog IC', '#f59e0b', ['VCC', 'OUT2', 'IN2-', 'IN2+'], ['OUT1', 'IN1-', 'IN1+', 'GND']),
  makeDIP('IC LM324', 'LM324 Quad', 'Quad Op-Amp IC', 'Analog IC', '#f59e0b', ['VCC', 'IN2+', 'IN2-', 'OUT2'], ['OUT1', 'IN1-', 'IN1+', 'GND']),
  makeDIP('IC LM393', 'LM393 Comp', 'Dual Voltage Comparator', 'Analog IC', '#f59e0b', ['VCC', 'OUT2', 'IN2-', 'IN2+'], ['OUT1', 'IN1-', 'IN1+', 'GND']),
  makeMod('IC LM7805', 'LM7805 (5V)', '5V Voltage Regulator', 'Analog IC', '#f97316', ['IN', 'GND', 'OUT']),
  makeMod('IC LM317', 'LM317 Adj', 'Adjustable Regulator', 'Analog IC', '#f97316', ['ADJ', 'OUT', 'IN']),
  makeDIP('IC L293D', 'L293D Driver', 'Dual H-Bridge Motor IC', 'Analog IC', '#ec4899', ['VCC', 'IN4', 'OUT4', 'EN2'], ['EN1', 'IN1', 'OUT1', 'GND']),
  makeDIP('IC ULN2003', 'ULN2003 Array', '7-Ch Darlington Driver', 'Analog IC', '#ec4899', ['COM', 'O1', 'O2', 'O3'], ['I1', 'I2', 'I3', 'GND']),
  makeDIP('IC PC817', 'PC817 Opto', 'Optocoupler Isolator', 'Analog IC', '#14b8a6', ['C', 'E'], ['A+', 'K-']),
  makeMod('IC AMS1117', 'AMS1117 3.3V', '3.3V LDO Regulator', 'Analog IC', '#f97316', ['VIN', 'GND', 'VOUT']),
  makeMod('ESP8266 ESP-01', 'ESP8266 WiFi', 'ESP-01 WiFi মডিউল (3.3V)', 'Sensors', '#2563eb', ['3V3', 'GND', 'TX', 'RX', 'GPIO0', 'GPIO2', 'EN', 'RST']),

  // ── SENSORS & WIRELESS MODULES (14) ────────────────────────────────────────
  makeMod('MQ-2 Gas Sensor', 'MQ-2 Gas', 'গ্যাস ও ধোঁয়া সেন্সর', 'Sensors', '#ef4444', ['VCC', 'GND', 'DO', 'AO']),
  makeMod('Soil Moisture', 'Soil Sensor', 'মাটির আর্দ্রতা সেন্সর', 'Sensors', '#84cc16', ['VCC', 'GND', 'DO', 'AO']),
  makeMod('Rain Sensor', 'Rain Drop', 'বৃষ্টি সেন্সর মডিউল', 'Sensors', '#38bdf8', ['VCC', 'GND', 'DO', 'AO']),
  makeMod('Flame Sensor', 'Flame IR', 'আগুন শনাক্তকারী সেন্সর', 'Sensors', '#f97316', ['VCC', 'GND', 'DO', 'AO']),
  makeMod('Sound Sensor', 'Mic Sound', 'শব্দ / ক্ল্যাপ সেন্সর', 'Sensors', '#a855f7', ['VCC', 'GND', 'DO', 'AO']),
  makeMod('MPU6050 Gyro', 'MPU6050 IMU', '৬-অ্যাক্সিস জাইরোস্কোপ', 'Sensors', '#06b6d4', ['VCC', 'GND', 'SCL', 'SDA']),
  makeMod('BMP280 Pressure', 'BMP280 Baro', 'চাপ ও উচ্চতা সেন্সর', 'Sensors', '#0ea5e9', ['VCC', 'GND', 'SCL', 'SDA']),
  makeMod('DS18B20 Temp', 'DS18B20', 'ওয়াটারপ্রুফ টেম্প সেন্সর', 'Sensors', '#22d3ee', ['GND', 'DQ', 'VCC']),
  makeMod('Hall Effect', 'Hall Magnet', 'ম্যাগনেটিক ফিল্ড সেন্সর', 'Sensors', '#14b8a6', ['VCC', 'GND', 'OUT']),
  makeMod('Touch TTP223', 'Touch TTP223', 'ক্যাপাসিটিভ টাচ সেন্সর', 'Input', '#f43f5e', ['VCC', 'I/O', 'GND']),
  makeMod('Bluetooth HC-05', 'HC-05 BT', 'ব্লুটুথ সিরিয়াল মডিউল', 'Sensors', '#3b82f6', ['VCC', 'GND', 'TXD', 'RXD']),
  makeMod('RFID RC522', 'RFID RC522', 'স্মার্ট কার্ড রিডার', 'Sensors', '#6366f1', ['SDA', 'SCK', 'MOSI', 'GND']),
  makeMod('RTC DS3231', 'RTC DS3231', 'রিয়েল-টাইম ক্লক মডিউল', 'Sensors', '#eab308', ['VCC', 'GND', 'SDA', 'SCL']),
  makeMod('GPS NEO-6M', 'GPS NEO-6M', 'জিপিএস লোকেশন মডিউল', 'Sensors', '#10b981', ['VCC', 'RX', 'TX', 'GND']),

  // ── DISPLAYS, ACTUATORS & BASIC DISCRETE PARTS (12) ────────────────────────
  makeMod('OLED 0.96 I2C', 'OLED 0.96"', '১২৮×৬৪ OLED ডিসপ্লে', 'Output', '#22d3ee', ['GND', 'VCC', 'SCL', 'SDA']),
  makeMod('LED Matrix 8x8', '8x8 Matrix', 'MAX7219 ডট ম্যাট্রিক্স', 'Output', '#ef4444', ['VCC', 'GND', 'DIN', 'CLK']),
  makeMod('NeoPixel Ring', 'NeoPixel LED', 'WS2812B RGB রিং', 'Output', '#ec4899', ['VCC', 'DIN', 'GND']),
  makeMod('Stepper 28BYJ', 'Stepper Motor', '৫V স্টেপার মোটর', 'Output', '#a855f7', ['IN1', 'IN2', 'IN3', 'IN4']),
  makeMod('L298N Driver', 'L298N Board', 'ডুয়াল মোটর ড্রাইভার', 'Output', '#dc2626', ['IN1', 'IN2', '12V', 'GND']),
  makeMod('Keypad 4x4', 'Keypad 4×4', '১৬-কী ম্যাট্রিক্স কিপ্যাড', 'Input', '#6366f1', ['R1', 'R2', 'C1', 'C2']),
  makeMod('Joystick Module', 'Joystick XY', '২-অ্যাক্সিস জয়স্টিক', 'Input', '#06b6d4', ['VCC', 'VRX', 'VRY', 'GND']),
  makeMod('Rotary Encoder', 'Rotary Enc', 'KY-040 রোটরি এনকোডার', 'Input', '#3b82f6', ['CLK', 'DT', 'SW', 'GND']),
  makeMod('Transistor PNP', 'PNP 2N2907', 'পিএনপি ট্রানজিস্টর', 'Basic', '#94a3b8', ['E', 'B', 'C']),
  makeMod('MOSFET IRF540N', 'MOSFET 540N', 'পাওয়ার N-MOSFET', 'Basic', '#64748b', ['G', 'D', 'S']),
  makeMod('Zener Diode', 'Zener 5.1V', 'জেনার ভোল্টেজ ডায়োড', 'Basic', '#a855f7', ['A+', 'K-']),
  makeMod('Inductor 100uH', 'Inductor', '১০০µH কয়েল ইন্ডাক্টর', 'Basic', '#d97706', ['L1', 'L2']),
];
