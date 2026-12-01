import { BOARD_SPECS, formatPinLabel, resolvePinToken } from './boards';

function stripCommentsAndStrings(code) {
  let out = '';
  let i = 0;
  const n = code.length;
  while (i < n) {
    const ch = code[i];
    const next = code[i + 1];

    if (ch === '/' && next === '/') {
      while (i < n && code[i] !== '\n') i++;
      continue;
    }
    if (ch === '/' && next === '*') {
      i += 2;
      while (i < n && !(code[i] === '*' && code[i + 1] === '/')) {
        if (code[i] === '\n') out += '\n';
        i++;
      }
      i += 2;
      continue;
    }
    if (ch === '"') {
      out += '""';
      i++;
      while (i < n && code[i] !== '"') {
        if (code[i] === '\\' && i + 1 < n) i += 2;
        else {
          if (code[i] === '\n') out += '\n';
          i++;
        }
      }
      i++;
      continue;
    }
    if (ch === "'") {
      out += "''";
      i++;
      while (i < n && code[i] !== "'") {
        if (code[i] === '\\' && i + 1 < n) i += 2;
        else i++;
      }
      i++;
      continue;
    }

    out += ch;
    i++;
  }
  return out;
}

function extractSymbols(cleanCode) {
  const symbols = {};
  const defineRe = /#define\s+([A-Za-z_]\w*)\s+([A-Za-z0-9_]+)/g;
  let m;
  while ((m = defineRe.exec(cleanCode))) {
    symbols[m[1]] = m[2];
  }
  const varRe = /(?:const\s+)?(?:int|byte|uint8_t|long|short|unsigned\s+int)\s+([A-Za-z_]\w*)\s*=\s*([A-Za-z0-9_]+)\s*;/g;
  while ((m = varRe.exec(cleanCode))) {
    symbols[m[1]] = m[2];
  }
  return symbols;
}

export function extractCodeAnalysis(code, board = 'uno') {
  const clean = stripCommentsAndStrings(code);
  const symbols = extractSymbols(clean);

  const pinModes = {};
  const modeRe = /pinMode\s*\(\s*([^,\s)]+)\s*,\s*([^)\s]+)\s*\)/g;
  let m;
  while ((m = modeRe.exec(clean))) {
    const p = resolvePinToken(m[1], board, symbols);
    if (p) pinModes[p.num] = m[2];
  }

  const servoVars = new Set();
  const servoDeclRe = /\bServo\s+([A-Za-z_]\w*)\s*;/g;
  while ((m = servoDeclRe.exec(clean))) servoVars.add(m[1]);

  const servos = [];
  const attachRe = /([A-Za-z_]\w*)\s*\.\s*attach\s*\(\s*([^,\s)]+)/g;
  while ((m = attachRe.exec(clean))) {
    const p = resolvePinToken(m[2], board, symbols);
    if (p) servos.push({ varName: m[1], pin: p.num, pinLabel: p.label });
  }

  const ultrasonicVars = new Set();
  const ultrasonics = [];
  const usDeclRe = /\bUltrasonic\s+([A-Za-z_]\w*)\s*\(\s*([^,\s)]+)\s*,\s*([^,\s)]+)\s*\)/g;
  while ((m = usDeclRe.exec(clean))) {
    ultrasonicVars.add(m[1]);
    const trig = resolvePinToken(m[2], board, symbols);
    const echo = resolvePinToken(m[3], board, symbols);
    ultrasonics.push({
      varName: m[1],
      trig: trig ? trig.num : null,
      trigLabel: trig ? trig.label : m[2],
      echo: echo ? echo.num : null,
      echoLabel: echo ? echo.label : m[3]
    });
  }

  const usagesMap = new Map();
  function addUsage(pinObj, role, requiresPinMode) {
    if (!pinObj) return;
    const existing = usagesMap.get(pinObj.num);
    if (!existing) {
      usagesMap.set(pinObj.num, {
        pin: pinObj.num,
        pinLabel: pinObj.label,
        isAnalog: pinObj.isAnalog,
        role,
        requiresPinMode
      });
    } else {
      if (requiresPinMode) existing.requiresPinMode = true;
      if (role && existing.role === 'unknown') existing.role = role;
    }
  }

  const callPatterns = [
    { re: /digitalWrite\s*\(\s*([^,\s)]+)\s*,/g, role: 'led', reqMode: true },
    { re: /analogWrite\s*\(\s*([^,\s)]+)\s*,/g, role: 'led', reqMode: true },
    { re: /digitalRead\s*\(\s*([^,\s)]+)\s*\)/g, role: 'button', reqMode: true },
    { re: /analogRead\s*\(\s*([^,\s)]+)\s*\)/g, role: 'pot', reqMode: true },
    { re: /\btone\s*\(\s*([^,\s)]+)\s*,/g, role: 'buzzer', reqMode: true },
    { re: /\bnoTone\s*\(\s*([^,\s)]+)\s*\)/g, role: 'buzzer', reqMode: false }
  ];

  callPatterns.forEach(({ re, role, reqMode }) => {
    let match;
    while ((match = re.exec(clean))) {
      const p = resolvePinToken(match[1], board, symbols);
      if (p) addUsage(p, role, reqMode);
    }
  });

  Object.keys(pinModes).forEach(numStr => {
    const num = parseInt(numStr, 10);
    if (!usagesMap.has(num)) {
      const mode = pinModes[num];
      const role = mode === 'INPUT' || mode === 'INPUT_PULLUP' ? 'button' : 'led';
      usagesMap.set(num, {
        pin: num,
        pinLabel: formatPinLabel(num, board),
        isAnalog: false,
        role,
        requiresPinMode: true
      });
    }
  });

  return {
    clean,
    symbols,
    pinModes,
    servoVars,
    servos,
    ultrasonicVars,
    ultrasonics,
    usages: Array.from(usagesMap.values())
  };
}

function checkSyntax(cleanCode) {
  const errors = [];
  const stack = [];
  const pairs = { '(': ')', '{': '}', '[': ']' };
  const closing = { ')': '(', '}': '{', ']': '[' };
  let line = 1;

  for (let i = 0; i < cleanCode.length; i++) {
    const ch = cleanCode[i];
    if (ch === '\n') { line++; continue; }
    if (pairs[ch]) stack.push({ ch, line });
    else if (closing[ch]) {
      const top = stack.pop();
      if (!top || top.ch !== closing[ch]) {
        errors.push(`লাইন ${line}: অপ্রত্যাশিত '${ch}'`);
        break;
      }
    }
  }
  if (stack.length > 0 && errors.length === 0) {
    const unclosed = stack[stack.length - 1];
    errors.push(`লাইন ${unclosed.line}: '${unclosed.ch}' বন্ধ করা হয়নি`);
  }

  const lines = cleanCode.split('\n');
  const controlHeadRe = /^(if|else\s+if|else|for|while|switch|do)\b/;
  const fnSignatureRe = /^(?:void|int|long|float|double|bool|boolean|char|byte|String|unsigned\s+\w+)\s+[A-Za-z_]\w*\s*\([^;]*\)\s*$/;

  lines.forEach((rawLine, idx) => {
    const trimmed = rawLine.trim();
    if (!trimmed) return;
    if (trimmed.startsWith('#')) return;
    if (trimmed.endsWith(';') || trimmed.endsWith('{') || trimmed.endsWith('}') || trimmed.endsWith(':') || trimmed.endsWith(',')) return;
    if (controlHeadRe.test(trimmed)) return;
    if (fnSignatureRe.test(trimmed)) return;

    let nextTrimmed = '';
    for (let j = idx + 1; j < lines.length; j++) {
      const t = lines[j].trim();
      if (t) { nextTrimmed = t; break; }
    }
    if (nextTrimmed.startsWith('{')) return;

    if (/[A-Za-z0-9_)\]]$/.test(trimmed)) {
      errors.push(`লাইন ${idx + 1}: সেমিকোলন (;) অনুপস্থিত হতে পারে`);
    }
  });

  return errors;
}

function roleToComponentType(role) {
  switch (role) {
    case 'led': return 'LED';
    case 'button': return 'Push Button';
    case 'pot': return 'Potentiometer';
    case 'buzzer': return 'Buzzer';
    case 'servo': return 'Servo Motor';
    case 'ultrasonic': return 'Ultrasonic HC-SR04';
    default: return 'কম্পোনেন্ট';
  }
}

export function buildAutoCircuitFromCode(code, board = 'uno') {
  const info = extractCodeAnalysis(code, board);
  const spec = BOARD_SPECS[board] || BOARD_SPECS.uno;
  const defaultVolt = spec.voltage === '3.3V' ? '3.3V' : '5V';

  const result = [];
  const addedPins = new Set();
  let nextId = 1;

  info.ultrasonics.forEach(u => {
    if (u.trig !== null && u.echo !== null) {
      result.push({
        id: nextId++,
        type: 'Ultrasonic HC-SR04',
        pin: u.trig,
        pinLabel: u.trigLabel,
        echoPin: u.echo,
        echoPinLabel: u.echoLabel,
        hasResistor: true,
        hasGnd: true,
        powerVoltage: '5V',
        pullMode: 'INPUT_PULLUP'
      });
      addedPins.add(u.trig);
      addedPins.add(u.echo);
    }
  });

  info.servos.forEach(s => {
    if (s.pin !== null && !addedPins.has(s.pin)) {
      result.push({
        id: nextId++,
        type: 'Servo Motor',
        pin: s.pin,
        pinLabel: s.pinLabel,
        echoPin: null,
        echoPinLabel: null,
        hasResistor: true,
        hasGnd: true,
        powerVoltage: '5V',
        pullMode: 'INPUT_PULLUP'
      });
      addedPins.add(s.pin);
    }
  });

  info.usages.forEach(u => {
    if (addedPins.has(u.pin)) return;
    if (u.role === 'buzzer') {
      result.push({
        id: nextId++,
        type: 'Buzzer',
        pin: u.pin,
        pinLabel: u.pinLabel,
        echoPin: null,
        echoPinLabel: null,
        hasResistor: true,
        hasGnd: true,
        powerVoltage: defaultVolt,
        pullMode: 'INPUT_PULLUP'
      });
      addedPins.add(u.pin);
    } else if (u.role === 'pot') {
      result.push({
        id: nextId++,
        type: 'Potentiometer',
        pin: u.pin,
        pinLabel: u.pinLabel,
        echoPin: null,
        echoPinLabel: null,
        hasResistor: true,
        hasGnd: true,
        powerVoltage: defaultVolt,
        pullMode: 'INPUT_PULLUP'
      });
      addedPins.add(u.pin);
    } else if (u.role === 'button') {
      const mode = info.pinModes[u.pin] || 'INPUT_PULLUP';
      result.push({
        id: nextId++,
        type: 'Push Button',
        pin: u.pin,
        pinLabel: u.pinLabel,
        echoPin: null,
        echoPinLabel: null,
        hasResistor: true,
        hasGnd: true,
        powerVoltage: defaultVolt,
        pullMode: mode === 'INPUT_PULLUP' ? 'INPUT_PULLUP' : 'PULLDOWN'
      });
      addedPins.add(u.pin);
    } else if (u.role === 'led') {
      result.push({
        id: nextId++,
        type: 'LED',
        pin: u.pin,
        pinLabel: u.pinLabel,
        echoPin: null,
        echoPinLabel: null,
        hasResistor: true,
        hasGnd: true,
        powerVoltage: defaultVolt,
        pullMode: 'INPUT_PULLUP'
      });
      addedPins.add(u.pin);
    }
  });

  return result;
}

export function validateProject(code, board = 'uno', placedComponents = []) {
  const analysis = extractCodeAnalysis(code, board);
  const { clean, pinModes, servoVars, servos, ultrasonicVars, ultrasonics, usages } = analysis;
  const spec = BOARD_SPECS[board] || BOARD_SPECS.uno;

  const validationMessages = [];
  const connectionMessages = [];
  const reportItems = [];
  const solutions = new Set();

  let hasFatalSyntax = false;

  // 1. setup() & loop()
  const hasSetup = /\bvoid\s+setup\s*\(\s*\)/.test(clean);
  const hasLoop = /\bvoid\s+loop\s*\(\s*\)/.test(clean);
  if (!hasSetup || !hasLoop) {
    hasFatalSyntax = true;
    const missing = [!hasSetup && 'setup()', !hasLoop && 'loop()'].filter(Boolean).join(', ');
    const msg = `setup() অথবা loop() ফাংশন অনুপস্থিত (${missing})`;
    validationMessages.push({ level: 'fail', text: `❌ ${msg}` });
    reportItems.push({ label: 'বেসিক স্ট্রাকচার', status: 'FAIL', detail: msg });
    solutions.add('কোডে void setup() এবং void loop() ফাংশন যোগ করুন।');
  } else {
    reportItems.push({ label: 'বেসিক স্ট্রাকচার', status: 'PASS', detail: 'setup() এবং loop() উপস্থিত' });
  }

  // 2. pinMode()
  const missingPinMode = [];
  usages.forEach(u => {
    if (u.requiresPinMode && !Object.prototype.hasOwnProperty.call(pinModes, u.pin)) {
      missingPinMode.push(u.pinLabel);
      validationMessages.push({
        level: 'warning',
        text: `⚠️ pin ${u.pinLabel} এর জন্য pinMode সেট করা হয়নি`
      });
      solutions.add(`setup()-এ pinMode(${u.pinLabel}, OUTPUT/INPUT) যোগ করুন।`);
    }
  });
  if (missingPinMode.length > 0) {
    reportItems.push({
      label: 'pinMode সেটিং',
      status: 'WARNING',
      detail: `pin ${missingPinMode.join(', ')} এর জন্য pinMode সেট করা হয়নি`
    });
  } else if (usages.some(u => u.requiresPinMode)) {
    reportItems.push({ label: 'pinMode সেটিং', status: 'PASS', detail: 'সব পিনে pinMode সেট করা আছে' });
  }

  // 3. Pin range
  const allReferencedPins = [
    ...usages.map(u => ({ num: u.pin, label: u.pinLabel })),
    ...servos.map(s => ({ num: s.pin, label: s.pinLabel })),
    ...ultrasonics.flatMap(u => [
      u.trig !== null ? { num: u.trig, label: u.trigLabel } : null,
      u.echo !== null ? { num: u.echo, label: u.echoLabel } : null
    ].filter(Boolean))
  ];

  const invalidPins = [];
  allReferencedPins.forEach(p => {
    if (p.num < 0 || p.num > spec.maxPin) {
      invalidPins.push(p.label);
      validationMessages.push({
        level: 'fail',
        text: `❌ বোর্ড ${spec.name}‑এ পিন ${p.label} অবৈধ`
      });
      solutions.add(`${spec.name}‑এর অনুমোদিত পিন (0–${spec.digitalMax}, A0–A${spec.analogCount - 1}) ব্যবহার করুন।`);
    } else if (spec.inputOnly.includes(p.num) && pinModes[p.num] === 'OUTPUT') {
      invalidPins.push(p.label);
      validationMessages.push({
        level: 'fail',
        text: `❌ ESP32‑এ পিন ${p.label} শুধুমাত্র ইনপুটের জন্য (OUTPUT হিসেবে ব্যবহার করা যাবে না)`
      });
      solutions.add(`ESP32‑এ OUTPUT এর জন্য পিন ${p.label} এর বদলে অন্য GPIO পিন ব্যবহার করুন।`);
    }
  });
  if (invalidPins.length > 0) {
    reportItems.push({
      label: 'পিন রেঞ্জ',
      status: 'FAIL',
      detail: `${spec.name}‑এ অবৈধ পিন: ${[...new Set(invalidPins)].join(', ')}`
    });
  }

  // 4. Libraries
  const missingLibs = [];
  const usesServo = servoVars.size > 0 || /\.\s*attach\s*\(/.test(clean) || /\.\s*write\s*\(/.test(clean);
  if (usesServo && !/#include\s*<\s*Servo\.h\s*>/i.test(clean)) {
    missingLibs.push('Servo.h');
    validationMessages.push({ level: 'fail', text: '❌ Servo.h লাইব্রেরি অনুপস্থিত' });
    solutions.add('কোডের শুরুতে #include <Servo.h> যোগ করুন।');
  }

  const usesUltrasonic = ultrasonicVars.size > 0 || /\bultrasonic\b/i.test(clean) || /\.\s*read\s*\(\s*\)/.test(clean);
  if (usesUltrasonic && !/#include\s*<\s*Ultrasonic\.h\s*>/i.test(clean)) {
    missingLibs.push('Ultrasonic.h');
    validationMessages.push({ level: 'fail', text: '❌ Ultrasonic.h লাইব্রেরি অনুপস্থিত' });
    solutions.add('কোডের শুরুতে #include <Ultrasonic.h> যোগ করুন।');
  }
  if (missingLibs.length > 0) {
    reportItems.push({
      label: 'লাইব্রেরি চেক',
      status: 'FAIL',
      detail: `${missingLibs.join(', ')} লাইব্রেরি অনুপস্থিত`
    });
  }

  // 5. Syntax
  const syntaxErrors = checkSyntax(clean);
  if (syntaxErrors.length > 0) {
    hasFatalSyntax = true;
    validationMessages.push({
      level: 'fail',
      text: `❌ সেমিকোলন বা বন্ধনীর ত্রুটি (${syntaxErrors[0]})`
    });
    reportItems.push({
      label: 'সিনট্যাক্স',
      status: 'FAIL',
      detail: `সেমিকোলন বা বন্ধনীর ত্রুটি (${syntaxErrors[0]})`
    });
    solutions.add('বন্ধনী ({}, ()) এবং প্রতিটি স্টেটমেন্টের শেষে সেমিকোলন (;) ঠিক করুন।');
  } else {
    reportItems.push({ label: 'সিনট্যাক্স', status: 'PASS', detail: 'কোনো সিনট্যাক্স ত্রুটি নেই' });
  }

  // 6. Connections
  const codePinsSummary = [];
  usages.forEach(u => codePinsSummary.push({ pin: u.pin, label: u.pinLabel, expectedType: roleToComponentType(u.role) }));
  servos.forEach(s => codePinsSummary.push({ pin: s.pin, label: s.pinLabel, expectedType: 'Servo Motor' }));
  ultrasonics.forEach(u => {
    if (u.trig !== null && u.echo !== null) {
      codePinsSummary.push({
        pin: u.trig,
        echoPin: u.echo,
        label: `${u.trigLabel}/${u.echoLabel}`,
        expectedType: 'Ultrasonic HC-SR04'
      });
    }
  });

  const mismatchedPins = new Set();
  if (placedComponents.length === 0 && codePinsSummary.length > 0) {
    connectionMessages.push({
      level: 'warning',
      text: '⚠️ ভার্চুয়াল সার্কিটে কোনো কম্পোনেন্ট সংযুক্ত নেই। কম্পোনেন্ট যোগ করুন বা "⚡ অটো সার্কিট" চাপুন।'
    });
    reportItems.push({ label: 'পিন কানেকশন', status: 'WARNING', detail: 'ভার্চুয়াল সার্কিট খালি' });
    solutions.add('ভার্চুয়াল সার্কিটে প্রয়োজনীয় কম্পোনেন্ট যোগ করুন অথবা "⚡ অটো সার্কিট" চাপুন।');
  } else if (codePinsSummary.length > 0) {
    let allPinsMatched = true;
    codePinsSummary.forEach(req => {
      if (req.expectedType === 'Ultrasonic HC-SR04') {
        const match = placedComponents.find(c =>
          c.type === 'Ultrasonic HC-SR04' && c.pin === req.pin && c.echoPin === req.echoPin
        );
        if (!match) {
          allPinsMatched = false;
          mismatchedPins.add(req.pin);
          const otherUs = placedComponents.find(c => c.type === 'Ultrasonic HC-SR04');
          const msg = otherUs
            ? `কোডে Ultrasonic পিন ${req.label} লেখা, কিন্তু সার্কিটে Trig: ${otherUs.pinLabel}, Echo: ${otherUs.echoPinLabel}-এ সংযুক্ত`
            : `কোডে Ultrasonic পিন ${req.label} ব্যবহৃত হয়েছে, কিন্তু সার্কিটে সংযুক্ত নেই`;
          connectionMessages.push({ level: 'warning', text: `⚠️ ${msg}` });
          reportItems.push({ label: 'পিন কানেকশন', status: 'WARNING', detail: msg });
          solutions.add('কোডের Ultrasonic পিন ও ভার্চুয়াল সার্কিটের Trig/Echo পিন মিলিয়ে নিন।');
        }
        return;
      }

      const directMatch = placedComponents.find(c => c.pin === req.pin || c.echoPin === req.pin);
      if (!directMatch) {
        allPinsMatched = false;
        mismatchedPins.add(req.pin);
        const sameTypeOther = placedComponents.find(c => c.type === req.expectedType);
        const msg = sameTypeOther
          ? `কোডে পিন ${req.label} লেখা, কিন্তু ${sameTypeOther.type} লাগানো হয়েছে পিন ${sameTypeOther.pinLabel}-এ`
          : `কোডে পিন ${req.label} লেখা, কিন্তু ভার্চুয়াল সার্কিটে পিন ${req.label}-এ কিছু সংযুক্ত নেই`;
        connectionMessages.push({ level: 'warning', text: `⚠️ ${msg}` });
        reportItems.push({ label: 'পিন কানেকশন', status: 'WARNING', detail: msg });
        solutions.add('কোডের পিন নম্বর ও ভার্চুয়াল সার্কিটের পিন সঠিক করুন।');
      }
    });

    if (allPinsMatched) {
      connectionMessages.push({ level: 'pass', text: '✅ সব পিন সঠিকভাবে সংযুক্ত হয়েছে' });
      reportItems.push({ label: 'পিন কানেকশন', status: 'PASS', detail: 'সব পিন সঠিকভাবে সংযুক্ত' });
    }
  }

  // 7. Hardware checks
  placedComponents.forEach(comp => {
    if (!comp.hasGnd) {
      const msg = `GND সংযোগ অনুপস্থিত (${comp.type}, পিন ${comp.pinLabel})`;
      connectionMessages.push({ level: 'fail', text: `❌ ${msg}` });
      reportItems.push({ label: comp.type, status: 'FAIL', detail: 'GND সংযোগ অনুপস্থিত' });
      solutions.add(`${comp.type} (পিন ${comp.pinLabel})‑এ GND সংযোগ দিন।`);
    }

    if (comp.type === 'LED' && !comp.hasResistor) {
      const msg = `LED (পিন ${comp.pinLabel})‑এর জন্য ২২০Ω রেজিস্টর নেই`;
      connectionMessages.push({ level: 'warning', text: `⚠️ ${msg}` });
      reportItems.push({ label: `LED (পিন ${comp.pinLabel})`, status: 'WARNING', detail: 'রেজিস্টর সংযুক্ত নেই' });
      solutions.add('LED‑এর সঙ্গে ২২০Ω রেজিস্টর যোগ করুন।');
    }

    if ((comp.type === 'Ultrasonic HC-SR04' || comp.type === 'Servo Motor') && comp.powerVoltage === '3.3V') {
      const msg = `${comp.type}‑এ 5V পাওয়ার দরকার, কিন্তু 3.3V‑এ সংযুক্ত`;
      connectionMessages.push({ level: 'fail', text: `❌ ${msg}` });
      reportItems.push({ label: comp.type, status: 'FAIL', detail: 'অনুপযুক্ত ভোল্টেজ (3.3V)' });
      solutions.add(`${comp.type}‑কে 5V পাওয়ার সাপ্লাইয়ে সংযুক্ত করুন।`);
    } else if ((comp.type === 'Ultrasonic HC-SR04' || comp.type === 'Servo Motor') && board === 'esp32' && comp.powerVoltage === '5V') {
      connectionMessages.push({
        level: 'pass',
        text: `ℹ️ ESP32 ব্যবহারের কারণে ${comp.type}‑এ বাহ্যিক 5V (VIN) পাওয়ার ধরা হয়েছে`
      });
    }

    if (comp.type === 'Push Button' && comp.pullMode === 'NONE') {
      const msg = `Push Button (পিন ${comp.pinLabel})‑এ Pull-up/Pull-down সেটিং নেই`;
      connectionMessages.push({ level: 'warning', text: `⚠️ ${msg}` });
      reportItems.push({ label: 'Push Button', status: 'WARNING', detail: 'Pull-up/Pull-down অনুপস্থিত' });
      solutions.add('Push Button‑এর জন্য INPUT_PULLUP বা Pull-down সেট করুন।');
    }

    const alreadyReported = reportItems.some(r =>
      (r.label === comp.type || r.label === `${comp.type} (পিন ${comp.pinLabel})`) && r.status !== 'PASS'
    );
    if (!alreadyReported && comp.hasGnd) {
      reportItems.push({ label: `${comp.type} (পিন ${comp.pinLabel})`, status: 'PASS', detail: 'সঠিক সংযোগ' });
    }
  });

  let score = 100;
  reportItems.forEach(item => {
    if (item.status === 'FAIL') score -= 25;
    else if (item.status === 'WARNING') score -= 10;
  });
  score = Math.max(0, Math.min(100, score));

  return {
    analysis,
    hasFatalSyntax,
    score,
    validationMessages,
    connectionMessages,
    reportItems,
    solutions: Array.from(solutions),
    mismatchedPins,
    codePins: new Set(allReferencedPins.map(p => p.num))
  };
}
