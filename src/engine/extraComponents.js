function makePins(pinNames, dy = 42) {
  const count = pinNames.length;
  const seen = new Set();
  return pinNames.map((lbl, idx) => {
    let id = lbl.toLowerCase().replace(/[^a-z0-9]/g, '') || `p${idx}`;
    if (seen.has(id)) id = `${id}_${idx}`;
    seen.add(id);
    return {
    id,
    label: lbl,
    short: lbl.slice(0, 4).toUpperCase(),
    dx: count === 1 ? 30 : Math.round(6 + idx * (48 / (count - 1))),
    dy,
    };
  });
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

function makeMod(type, label, sublabel, category, color, pinNames, keywords = '') {
  return {
    type,
    label,
    sublabel,
    category,
    color,
    pins: makePins(pinNames),
    defaultProps: {},
    isModule: true,
    keywords,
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
  makeMod('Bluetooth HC-05', 'HC-05 BT', 'ব্লুটুথ সিরিয়াল মডিউল (RXD 3.3V)', 'Sensors', '#3b82f6', ['EN', 'VCC', 'GND', 'TXD', 'RXD', 'STATE']),
  makeMod('RFID RC522', 'RFID RC522', 'স্মার্ট কার্ড রিডার (3.3V, SPI)', 'Sensors', '#6366f1', ['SDA', 'SCK', 'MOSI', 'MISO', 'IRQ', 'GND', 'RST', '3.3V']),
  makeMod('RTC DS3231', 'RTC DS3231', 'রিয়েল-টাইম ক্লক মডিউল (I2C)', 'Sensors', '#eab308', ['VCC', 'GND', 'SDA', 'SCL', 'SQW']),
  makeMod('GPS NEO-6M', 'GPS NEO-6M', 'জিপিএস লোকেশন মডিউল', 'Sensors', '#10b981', ['VCC', 'RX', 'TX', 'GND', 'PPS']),

  // ── DISPLAYS, ACTUATORS & BASIC DISCRETE PARTS (12) ────────────────────────
  makeMod('OLED 0.96 I2C', 'OLED 0.96"', '১২৮×৬৪ OLED ডিসপ্লে', 'Output', '#22d3ee', ['GND', 'VCC', 'SCL', 'SDA']),
  makeMod('LED Matrix 8x8', '8x8 Matrix', 'MAX7219 ডট ম্যাট্রিক্স', 'Output', '#ef4444', ['VCC', 'GND', 'DIN', 'CLK']),
  makeMod('NeoPixel Ring', 'NeoPixel LED', 'WS2812B RGB রিং', 'Output', '#ec4899', ['VCC', 'DIN', 'GND']),
  makeMod('Stepper 28BYJ', 'Stepper Motor', '28BYJ-48 + ULN2003 ড্রাইভার বোর্ড', 'Output', '#a855f7', ['IN1', 'IN2', 'IN3', 'IN4', 'VCC', 'GND']),
  makeMod('L298N Driver', 'L298N Board', 'ডুয়াল মোটর ড্রাইভার বোর্ড', 'Output', '#dc2626', ['ENA', 'IN1', 'IN2', 'IN3', 'IN4', 'ENB', '12V', 'GND', '5V', 'OUT1', 'OUT2']),
  makeMod('Keypad 4x4', 'Keypad 4×4', '১৬-কী ম্যাট্রিক্স কিপ্যাড (R1–R4, C1–C4)', 'Input', '#6366f1', ['R1', 'R2', 'R3', 'R4', 'C1', 'C2', 'C3', 'C4']),
  makeMod('Joystick Module', 'Joystick XY', '২-অ্যাক্সিস জয়স্টিক', 'Input', '#06b6d4', ['VCC', 'VRX', 'VRY', 'GND']),
  makeMod('Rotary Encoder', 'Rotary Enc', 'KY-040 রোটরি এনকোডার', 'Input', '#3b82f6', ['CLK', 'DT', 'SW', 'GND']),
  makeMod('Transistor PNP', 'PNP 2N2907', 'পিএনপি ট্রানজিস্টর', 'Basic', '#94a3b8', ['E', 'B', 'C']),
  makeMod('MOSFET IRF540N', 'MOSFET 540N', 'পাওয়ার N-MOSFET', 'Basic', '#64748b', ['G', 'D', 'S']),
  makeMod('Zener Diode', 'Zener 5.1V', 'জেনার ভোল্টেজ ডায়োড', 'Basic', '#a855f7', ['A+', 'K-']),
  makeMod('Inductor 100uH', 'Inductor', '১০০µH কয়েল ইন্ডাক্টর', 'Basic', '#d97706', ['L1', 'L2']),
  // ── আরও সেন্সর ও ইনপুট ─────────────────────────────────────────────────────
  makeMod('DHT22 Sensor', 'DHT22 Temp', 'তাপমাত্রা ও আর্দ্রতা (DHT11-এর চেয়ে নির্ভুল)', 'Sensors', '#0369a1', ['VCC', 'DATA', 'NC', 'GND'], 'dht22 am2302 temperature humidity'),
  makeMod('Thermistor NTC', 'Thermistor', 'NTC 10K তাপমাত্রা সেন্সর (ভোল্টেজ ডিভাইডার)', 'Sensors', '#f59e0b', ['T1', 'T2'], 'ntc thermistor temperature'),
  makeMod('IR Receiver', 'IR Receiver', 'VS1838B রিমোট রিসিভার', 'Input', '#7c3aed', ['OUT', 'GND', 'VCC'], 'ir receiver remote vs1838 tsop'),
  makeMod('IR LED Sender', 'IR LED', 'ইনফ্রারেড LED ট্রান্সমিটার', 'Output', '#6d28d9', ['A+', 'K-'], 'ir led transmitter sender'),
  makeMod('Photodiode', 'Photodiode', 'আলো-সংবেদনশীল ডায়োড', 'Sensors', '#eab308', ['A+', 'K-'], 'photodiode light sensor'),
  makeMod('TCRT5000 Sensor', 'TCRT5000', 'লাইন ফলোয়ার IR সেন্সর', 'Sensors', '#111827', ['VCC', 'GND', 'DO', 'AO'], 'tcrt5000 line follower'),
  makeMod('Ultrasonic JSN-SR04T', 'JSN-SR04T', 'ওয়াটারপ্রুফ আল্ট্রাসনিক সেন্সর', 'Sensors', '#0891b2', ['VCC', 'TRIG', 'ECHO', 'GND'], 'jsn waterproof ultrasonic'),
  makeMod('Weight Sensor HX711', 'HX711 Load Cell', 'ওজন মাপার মডিউল + লোড সেল', 'Sensors', '#65a30d', ['VCC', 'GND', 'DT', 'SCK', 'E+', 'E-', 'A-', 'A+'], 'hx711 load cell weight scale'),
  makeMod('Current Sensor ACS712', 'ACS712 Current', 'কারেন্ট সেন্সর মডিউল (5A/20A/30A)', 'Sensors', '#0d9488', ['VCC', 'OUT', 'GND', 'IP+', 'IP-'], 'acs712 current sensor'),
  makeMod('Voltage Sensor', 'Voltage Sensor', 'ভোল্টেজ সেন্সর মডিউল (0–25V)', 'Sensors', '#b45309', ['S', '+', '-', 'VCC', 'GND'], 'voltage sensor divider'),

  // ── ওয়্যারলেস ও স্টোরেজ মডিউল ──────────────────────────────────────────────
  makeMod('nRF24L01 Module', 'nRF24L01', '2.4GHz ওয়্যারলেস মডিউল (3.3V, SPI)', 'Sensors', '#15803d', ['GND', 'VCC', 'CE', 'CSN', 'SCK', 'MOSI', 'MISO', 'IRQ'], 'nrf24 wireless radio spi'),
  makeMod('SD Card Module', 'SD Card', 'microSD কার্ড মডিউল (SPI)', 'Sensors', '#334155', ['GND', 'VCC', 'MISO', 'MOSI', 'SCK', 'CS'], 'sd card microsd storage spi'),
  makeMod('SIM800L GSM', 'SIM800L GSM', 'GSM/GPRS মডিউল (3.7–4.2V, আলাদা পাওয়ার)', 'Sensors', '#be123c', ['VCC', 'GND', 'TXD', 'RXD', 'RST'], 'sim800 gsm gprs sms call'),
  makeMod('LoRa SX1278', 'LoRa SX1278', 'লং-রেঞ্জ LoRa মডিউল (3.3V, SPI)', 'Sensors', '#166534', ['GND', 'VCC', 'SCK', 'MISO', 'MOSI', 'NSS', 'RST', 'DIO0'], 'lora sx1278 long range'),

  // ── ডিসপ্লে ────────────────────────────────────────────────────────────────
  makeMod('LCD 16x2 Parallel', 'LCD 16×2', 'প্যারালাল LCD (I2C ছাড়া)', 'Output', '#16a34a', ['VSS', 'VDD', 'V0', 'RS', 'E', 'D4', 'D5', 'D6', 'D7', 'A', 'K'], 'lcd 1602 parallel display'),
  makeMod('7-Segment 4-Digit', '7-Seg 4-Digit', 'TM1637 ৪-ডিজিট ডিসপ্লে', 'Output', '#dc2626', ['CLK', 'DIO', 'VCC', 'GND'], 'tm1637 4 digit 7 segment clock'),
  makeMod('TFT 1.8 ST7735', 'TFT 1.8"', 'রঙিন TFT ডিসপ্লে (SPI)', 'Output', '#0284c7', ['GND', 'VCC', 'SCL', 'SDA', 'RES', 'DC', 'CS', 'BL'], 'tft st7735 color display spi'),
  makeMod('MAX7219 7-Segment', 'MAX7219 8-Digit', '৮-ডিজিট 7-সেগমেন্ট মডিউল', 'Output', '#991b1b', ['VCC', 'GND', 'DIN', 'CS', 'CLK'], 'max7219 8 digit display'),

  // ── মোটর, অ্যাকচুয়েটর ও ড্রাইভার ────────────────────────────────────────────
  makeMod('Stepper Driver A4988', 'A4988 Driver', 'স্টেপার ড্রাইভার (NEMA17)', 'Output', '#7e22ce', ['VMOT', 'GND', '2B', '2A', '1A', '1B', 'VDD', 'STEP', 'DIR', 'EN'], 'a4988 stepper driver nema'),
  makeMod('Servo SG90', 'Servo SG90', 'ছোট সার্ভো মোটর (5V)', 'Output', '#2563eb', ['SIG', 'VCC', 'GND'], 'sg90 micro servo'),
  makeMod('Vibration Motor', 'Vibration Motor', 'ভাইব্রেশন মোটর (3V)', 'Output', '#475569', ['+', '-'], 'vibration motor coin'),
  makeMod('Water Pump 5V', 'Water Pump', 'ছোট পানির পাম্প (রিলে/ট্রানজিস্টর দিয়ে চালান)', 'Output', '#0891b2', ['+', '-'], 'water pump dc'),
  makeMod('Solenoid Lock', 'Solenoid', 'সোলেনয়েড লক (12V, রিলে দরকার)', 'Output', '#92400e', ['+', '-'], 'solenoid lock door'),

  // ── বেসিক পার্টস ───────────────────────────────────────────────────────────
  makeMod('Transistor BC547', 'BC547 NPN', 'সাধারণ NPN ট্রানজিস্টর (C-B-E)', 'Basic', '#64748b', ['C', 'B', 'E'], 'bc547 npn transistor'),
  makeMod('MOSFET IRF540', 'IRF540 MOSFET', 'N-চ্যানেল পাওয়ার MOSFET (G-D-S)', 'Basic', '#475569', ['G', 'D', 'S'], 'irf540 mosfet'),
  makeMod('Crystal 16MHz', 'Crystal 16MHz', 'কোয়ার্টজ ক্রিস্টাল অসিলেটর', 'Basic', '#94a3b8', ['X1', 'X2'], 'crystal oscillator 16mhz'),
  makeMod('Fuse', 'Fuse 1A', 'ফিউজ (সুরক্ষা)', 'Basic', '#b45309', ['F1', 'F2'], 'fuse protection'),
  makeMod('Toggle Switch', 'Toggle Switch', 'টগল সুইচ (ON/OFF)', 'Input', '#334155', ['T1', 'COM', 'T2'], 'toggle switch on off'),
  makeMod('Limit Switch', 'Limit Switch', 'লিমিট সুইচ (COM/NO/NC)', 'Input', '#0f766e', ['COM', 'NO', 'NC'], 'limit switch endstop'),
  makeMod('Speaker 8 Ohm', 'Speaker', 'স্পিকার 8Ω (অ্যাম্প দরকার হতে পারে)', 'Output', '#111827', ['+', '-'], 'speaker audio sound'),
  makeMod('Electret Mic', 'Mic Module', 'MAX4466 মাইক্রোফোন মডিউল', 'Input', '#9333ea', ['VCC', 'GND', 'OUT'], 'microphone mic max4466 sound'),

  // ── পাওয়ার ─────────────────────────────────────────────────────────────────
  makeMod('Battery 9V', 'Battery 9V', '৯V ব্যাটারি (VIN দিয়ে বোর্ডে দিন)', 'Power', '#111827', ['+', '-'], '9v battery power'),
  makeMod('Li-ion 18650', '18650 Cell', 'লিথিয়াম-আয়ন সেল 3.7V (TP4056 দিয়ে চার্জ)', 'Power', '#15803d', ['+', '-'], '18650 lithium battery cell'),
  makeMod('TP4056 Charger', 'TP4056', '18650 চার্জার মডিউল (USB)', 'Power', '#1d4ed8', ['IN+', 'IN-', 'BAT+', 'BAT-', 'OUT+', 'OUT-'], 'tp4056 charger lithium'),
  makeMod('Solar Panel', 'Solar Panel', 'সোলার প্যানেল (5V/6V)', 'Power', '#1e40af', ['+', '-'], 'solar panel photovoltaic'),
  makeMod('Buck Converter LM2596', 'LM2596 Buck', 'DC-DC স্টেপ-ডাউন মডিউল', 'Power', '#166534', ['IN+', 'IN-', 'OUT+', 'OUT-'], 'lm2596 buck converter step down'),
  makeMod('Breadboard 830', 'Breadboard', 'ব্রেডবোর্ড 830 পয়েন্ট (ওয়ার্কশপে বিল্ট-ইনও আছে)', 'Basic', '#e2e8f0', ['+RAIL', '-RAIL'], 'breadboard prototyping'),
  makeMod('Jumper Wire', 'Jumper Wire', 'জাম্পার ওয়্যার (M-M)', 'Basic', '#dc2626', ['W1', 'W2'], 'jumper wire cable'),
];
