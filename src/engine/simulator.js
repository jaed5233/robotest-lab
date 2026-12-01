import { BOARD_SPECS, resolvePinToken } from './boards';

function tokenize(src) {
  const tokens = [];
  let i = 0;
  const n = src.length;

  while (i < n) {
    const ch = src[i];
    if (/\s/.test(ch)) { i++; continue; }

    if (ch === '/' && src[i + 1] === '/') {
      while (i < n && src[i] !== '\n') i++;
      continue;
    }
    if (ch === '/' && src[i + 1] === '*') {
      i += 2;
      while (i < n && !(src[i] === '*' && src[i + 1] === '/')) i++;
      i += 2;
      continue;
    }
    if (ch === '#') {
      let line = '';
      while (i < n && src[i] !== '\n') line += src[i++];
      tokens.push({ type: 'PREPROC', value: line.trim() });
      continue;
    }
    if (ch === '"') {
      let str = '';
      i++;
      while (i < n && src[i] !== '"') {
        if (src[i] === '\\' && i + 1 < n) {
          const esc = src[i + 1];
          str += esc === 'n' ? '\n' : esc === 't' ? '\t' : esc;
          i += 2;
        } else {
          str += src[i++];
        }
      }
      i++;
      tokens.push({ type: 'STRING', value: str });
      continue;
    }
    if (ch === "'") {
      i++;
      let val = 0;
      if (i < n && src[i] !== "'") {
        val = src[i].charCodeAt(0);
        i++;
      }
      while (i < n && src[i] !== "'") i++;
      i++;
      tokens.push({ type: 'NUMBER', value: val });
      continue;
    }
    if (/[0-9]/.test(ch) || (ch === '.' && /[0-9]/.test(src[i + 1] || ''))) {
      let numStr = '';
      if (ch === '0' && (src[i + 1] === 'x' || src[i + 1] === 'X')) {
        numStr += src[i++] + src[i++];
        while (i < n && /[0-9a-fA-F]/.test(src[i])) numStr += src[i++];
        tokens.push({ type: 'NUMBER', value: parseInt(numStr, 16) });
      } else {
        while (i < n && /[0-9.]/.test(src[i])) numStr += src[i++];
        tokens.push({ type: 'NUMBER', value: parseFloat(numStr) });
      }
      continue;
    }
    if (/[A-Za-z_]/.test(ch)) {
      let id = '';
      while (i < n && /[A-Za-z0-9_]/.test(src[i])) id += src[i++];
      tokens.push({ type: 'IDENT', value: id });
      continue;
    }

    const two = src.slice(i, i + 2);
    if (['++', '--', '+=', '-=', '*=', '/=', '==', '!=', '<=', '>=', '&&', '||'].includes(two)) {
      tokens.push({ type: 'OP', value: two });
      i += 2;
      continue;
    }
    if ('{}()[];,.:+-*/%<>!=?&|'.includes(ch)) {
      tokens.push({ type: 'OP', value: ch });
      i++;
      continue;
    }
    i++;
  }
  return tokens;
}

const TYPE_KEYWORDS = new Set([
  'void', 'int', 'long', 'float', 'double', 'bool', 'boolean',
  'byte', 'char', 'short', 'String', 'uint8_t', 'uint16_t', 'uint32_t',
  'unsigned', 'signed', 'const', 'static'
]);

function parseTokens(tokens) {
  let pos = 0;
  const peek = (offset = 0) => tokens[pos + offset] || null;
  const consume = () => tokens[pos++] || null;
  const match = (type, value) => {
    const t = peek();
    if (!t || t.type !== type) return false;
    if (value !== undefined && t.value !== value) return false;
    pos++;
    return true;
  };
  const expectOp = (val) => {
    const t = peek();
    if (t && t.type === 'OP' && t.value === val) { pos++; return true; }
    return false;
  };
  const isTypeStart = () => {
    const t = peek();
    return t && t.type === 'IDENT' && TYPE_KEYWORDS.has(t.value);
  };
  const parseTypePrefix = () => {
    while (peek() && peek().type === 'IDENT' && TYPE_KEYWORDS.has(peek().value)) consume();
  };

  function parseExpression() { return parseAssignment(); }
  function parseAssignment() {
    const left = parseTernary();
    const t = peek();
    if (t && t.type === 'OP' && ['=', '+=', '-=', '*=', '/='].includes(t.value)) {
      return { kind: 'Assign', op: consume().value, left, right: parseAssignment() };
    }
    return left;
  }
  function parseTernary() {
    const cond = parseOr();
    if (match('OP', '?')) {
      const thenExpr = parseExpression();
      expectOp(':');
      return { kind: 'Ternary', cond, thenExpr, elseExpr: parseTernary() };
    }
    return cond;
  }
  function parseOr() {
    let left = parseAnd();
    while (match('OP', '||')) left = { kind: 'Binary', op: '||', left, right: parseAnd() };
    return left;
  }
  function parseAnd() {
    let left = parseEquality();
    while (match('OP', '&&')) left = { kind: 'Binary', op: '&&', left, right: parseEquality() };
    return left;
  }
  function parseEquality() {
    let left = parseRelational();
    while (peek() && peek().type === 'OP' && (peek().value === '==' || peek().value === '!=')) {
      left = { kind: 'Binary', op: consume().value, left, right: parseRelational() };
    }
    return left;
  }
  function parseRelational() {
    let left = parseAdditive();
    while (peek() && peek().type === 'OP' && ['<', '<=', '>', '>='].includes(peek().value)) {
      left = { kind: 'Binary', op: consume().value, left, right: parseAdditive() };
    }
    return left;
  }
  function parseAdditive() {
    let left = parseMultiplicative();
    while (peek() && peek().type === 'OP' && (peek().value === '+' || peek().value === '-')) {
      left = { kind: 'Binary', op: consume().value, left, right: parseMultiplicative() };
    }
    return left;
  }
  function parseMultiplicative() {
    let left = parseUnary();
    while (peek() && peek().type === 'OP' && ['*', '/', '%'].includes(peek().value)) {
      left = { kind: 'Binary', op: consume().value, left, right: parseUnary() };
    }
    return left;
  }
  function parseUnary() {
    const t = peek();
    if (t && t.type === 'OP' && ['!', '-', '+', '++', '--'].includes(t.value)) {
      return { kind: 'Unary', op: consume().value, arg: parseUnary(), prefix: true };
    }
    return parsePostfix();
  }
  function parsePostfix() {
    let expr = parsePrimary();
    while (peek()) {
      if (match('OP', '.')) {
        const prop = consume();
        if (match('OP', '(')) {
          expr = { kind: 'MethodCall', object: expr, method: prop ? prop.value : '', args: parseArgList() };
        } else {
          expr = { kind: 'Member', object: expr, prop: prop ? prop.value : '' };
        }
      } else if (match('OP', '(')) {
        expr = { kind: 'Call', callee: expr, args: parseArgList() };
      } else if (peek().type === 'OP' && (peek().value === '++' || peek().value === '--')) {
        expr = { kind: 'Unary', op: consume().value, arg: expr, prefix: false };
      } else {
        break;
      }
    }
    return expr;
  }
  function parseArgList() {
    const args = [];
    if (!match('OP', ')')) {
      do { args.push(parseExpression()); } while (match('OP', ','));
      expectOp(')');
    }
    return args;
  }
  function parsePrimary() {
    const t = peek();
    if (!t) return { kind: 'Literal', value: 0 };
    if (t.type === 'NUMBER' || t.type === 'STRING') { consume(); return { kind: 'Literal', value: t.value }; }
    if (t.type === 'IDENT') { consume(); return { kind: 'Var', name: t.value }; }
    if (match('OP', '(')) { const e = parseExpression(); expectOp(')'); return e; }
    consume();
    return { kind: 'Literal', value: 0 };
  }
  function parseBlock() {
    expectOp('{');
    const body = [];
    while (peek() && !(peek().type === 'OP' && peek().value === '}')) body.push(parseStatement());
    expectOp('}');
    return { kind: 'Block', body };
  }
  function parseVarDecl(consumeSemi = true) {
    parseTypePrefix();
    const decls = [];
    do {
      const nameTok = consume();
      const name = nameTok ? nameTok.value : '_';
      let init = null;
      if (match('OP', '=')) init = parseExpression();
      decls.push({ name, init });
    } while (match('OP', ','));
    if (consumeSemi) expectOp(';');
    return { kind: 'VarDecl', decls };
  }
  function parseStatement() {
    const t = peek();
    if (!t) return { kind: 'Empty' };
    if (t.type === 'OP' && t.value === '{') return parseBlock();
    if (t.type === 'OP' && t.value === ';') { consume(); return { kind: 'Empty' }; }
    if (t.type === 'IDENT' && t.value === 'if') {
      consume(); expectOp('('); const cond = parseExpression(); expectOp(')');
      const thenBranch = parseStatement();
      let elseBranch = null;
      if (peek() && peek().type === 'IDENT' && peek().value === 'else') { consume(); elseBranch = parseStatement(); }
      return { kind: 'If', cond, thenBranch, elseBranch };
    }
    if (t.type === 'IDENT' && t.value === 'for') {
      consume(); expectOp('(');
      let init = null;
      if (!match('OP', ';')) { init = isTypeStart() ? parseVarDecl(false) : parseExpression(); expectOp(';'); }
      let cond = null;
      if (!match('OP', ';')) { cond = parseExpression(); expectOp(';'); }
      let step = null;
      if (!match('OP', ')')) { step = parseExpression(); expectOp(')'); }
      return { kind: 'For', init, cond, step, body: parseStatement() };
    }
    if (t.type === 'IDENT' && t.value === 'while') {
      consume(); expectOp('('); const cond = parseExpression(); expectOp(')');
      return { kind: 'While', cond, body: parseStatement() };
    }
    if (t.type === 'IDENT' && t.value === 'return') {
      consume();
      let expr = null;
      if (!match('OP', ';')) { expr = parseExpression(); expectOp(';'); }
      return { kind: 'Return', expr };
    }
    if (isTypeStart()) return parseVarDecl(true);
    const expr = parseExpression();
    expectOp(';');
    return { kind: 'ExprStmt', expr };
  }

  const defines = {};
  const globals = [];
  const servos = [];
  const ultrasonics = [];
  const functions = {};

  while (peek()) {
    const t = peek();
    if (t.type === 'PREPROC') {
      consume();
      const defMatch = /^#define\s+([A-Za-z_]\w*)\s+(.+)$/.exec(t.value);
      if (defMatch) {
        const raw = defMatch[2].trim();
        defines[defMatch[1]] = /^-?\d+(\.\d+)?$/.test(raw) ? parseFloat(raw) : raw;
      }
      continue;
    }
    if (t.type === 'IDENT' && t.value === 'Servo') {
      consume();
      const nameTok = consume();
      if (nameTok) servos.push(nameTok.value);
      expectOp(';');
      continue;
    }
    if (t.type === 'IDENT' && t.value === 'Ultrasonic') {
      consume();
      const nameTok = consume();
      let args = [];
      if (match('OP', '(')) args = parseArgList();
      if (nameTok) ultrasonics.push({ name: nameTok.value, args });
      expectOp(';');
      continue;
    }
    if (isTypeStart()) {
      parseTypePrefix();
      const nameTok = consume();
      if (!nameTok) continue;
      const name = nameTok.value;
      if (match('OP', '(')) {
        const params = [];
        if (!match('OP', ')')) {
          do {
            if (isTypeStart()) parseTypePrefix();
            const pTok = consume();
            if (pTok) params.push(pTok.value);
          } while (match('OP', ','));
          expectOp(')');
        }
        functions[name] = { params, body: parseBlock() };
      } else {
        let init = null;
        if (match('OP', '=')) init = parseExpression();
        globals.push({ kind: 'VarDecl', decls: [{ name, init }] });
        while (match('OP', ',')) {
          const nextName = consume();
          let nextInit = null;
          if (match('OP', '=')) nextInit = parseExpression();
          if (nextName) globals.push({ kind: 'VarDecl', decls: [{ name: nextName.value, init: nextInit }] });
        }
        expectOp(';');
      }
      continue;
    }
    consume();
  }

  return { defines, globals, servos, ultrasonics, functions };
}

export class ArduinoSimulator {
  constructor({ onStateChange, onSerial, onStopped }) {
    this.onStateChange = onStateChange;
    this.onSerial = onSerial;
    this.onStopped = onStopped;
    this.token = 0;
    this.soundEnabled = true;
    this.audioCtx = null;
    this.oscillators = {};
    this.placedComponents = [];
    this.board = 'uno';
    this.state = this.createInitialState();
  }

  createInitialState() {
    return {
      running: false,
      startTime: 0,
      pinModes: {},
      digitalOut: {},
      pwmOut: {},
      buttonPressed: {},
      potValues: {},
      servoAngles: {},
      buzzerFreqs: {},
      ultrasonicCfg: {}
    };
  }

  setContext({ board, placedComponents }) {
    this.board = board;
    this.placedComponents = placedComponents;
  }

  setSoundEnabled(enabled) {
    this.soundEnabled = enabled;
    if (!enabled) this.stopAllAudio();
  }

  setButtonPressed(pin, pressed) {
    this.state.buttonPressed[pin] = pressed;
    this.emitState();
  }

  setPotValue(pin, val) {
    this.state.potValues[pin] = val;
    this.emitState();
  }

  setUltrasonicConfig(trigPin, cfg) {
    this.state.ultrasonicCfg[trigPin] = {
      ...(this.state.ultrasonicCfg[trigPin] || { autoRandom: true, distance: 85 }),
      ...cfg
    };
    this.emitState();
  }

  emitState() {
    if (this.onStateChange) {
      this.onStateChange({
        ...this.state,
        pinModes: { ...this.state.pinModes },
        digitalOut: { ...this.state.digitalOut },
        pwmOut: { ...this.state.pwmOut },
        buttonPressed: { ...this.state.buttonPressed },
        potValues: { ...this.state.potValues },
        servoAngles: { ...this.state.servoAngles },
        buzzerFreqs: { ...this.state.buzzerFreqs },
        ultrasonicCfg: { ...this.state.ultrasonicCfg }
      });
    }
  }

  updateAudio(pin, freq) {
    if (!this.soundEnabled || freq <= 0) {
      if (this.oscillators[pin]) {
        try {
          this.oscillators[pin].osc.stop();
          this.oscillators[pin].osc.disconnect();
        } catch (_) {}
        delete this.oscillators[pin];
      }
      return;
    }
    try {
      if (!this.audioCtx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        this.audioCtx = new AC();
      }
      if (this.audioCtx.state === 'suspended') this.audioCtx.resume().catch(() => {});
      if (this.oscillators[pin]) {
        this.oscillators[pin].osc.frequency.setValueAtTime(freq, this.audioCtx.currentTime);
      } else {
        const osc = this.audioCtx.createOscillator();
        const gain = this.audioCtx.createGain();
        osc.type = 'square';
        osc.frequency.setValueAtTime(freq, this.audioCtx.currentTime);
        gain.gain.setValueAtTime(0.025, this.audioCtx.currentTime);
        osc.connect(gain);
        gain.connect(this.audioCtx.destination);
        osc.start();
        this.oscillators[pin] = { osc, gain };
      }
    } catch (_) {}
  }

  stopAllAudio() {
    Object.keys(this.oscillators).forEach(pin => this.updateAudio(pin, 0));
  }

  sleep(ms, token) {
    const clamped = Math.max(0, Math.min(ms, 10000));
    return new Promise(resolve => {
      const id = setTimeout(() => resolve(token === this.token), clamped);
      if (clamped > 80) {
        const poll = setInterval(() => {
          if (token !== this.token) {
            clearTimeout(id);
            clearInterval(poll);
            resolve(false);
          }
        }, 40);
        setTimeout(() => clearInterval(poll), clamped + 20);
      }
    });
  }

  start(code, board, placedComponents) {
    this.stop();
    this.board = board;
    this.placedComponents = placedComponents;
    const token = ++this.token;

    const preservedButtons = { ...this.state.buttonPressed };
    const preservedPots = { ...this.state.potValues };
    const preservedUs = { ...this.state.ultrasonicCfg };

    this.state = {
      ...this.createInitialState(),
      running: true,
      startTime: Date.now(),
      buttonPressed: preservedButtons,
      potValues: preservedPots,
      ultrasonicCfg: preservedUs
    };
    this.emitState();

    try {
      const program = parseTokens(tokenize(code));
      this.execute(program, token).catch(err => {
        if (err && err.message === '__SIM_STOPPED__') return;
        this.onSerial?.(`\n[Simulator Error] ${err?.message || err}`, true);
        this.stop();
      });
    } catch (err) {
      this.onSerial?.(`\n[Parse Error] ${err?.message || err}`, true);
      this.stop();
    }
  }

  stop() {
    this.token++;
    this.stopAllAudio();
    this.state = {
      ...this.state,
      running: false,
      digitalOut: {},
      pwmOut: {},
      buzzerFreqs: {}
    };
    this.emitState();
    this.onStopped?.();
  }

  async execute(program, token) {
    const spec = BOARD_SPECS[this.board] || BOARD_SPECS.uno;
    const globalEnv = { vars: Object.create(null), parent: null };

    globalEnv.vars['HIGH'] = 1;
    globalEnv.vars['LOW'] = 0;
    globalEnv.vars['true'] = 1;
    globalEnv.vars['false'] = 0;
    globalEnv.vars['OUTPUT'] = 'OUTPUT';
    globalEnv.vars['INPUT'] = 'INPUT';
    globalEnv.vars['INPUT_PULLUP'] = 'INPUT_PULLUP';
    globalEnv.vars['LED_BUILTIN'] = 13;
    for (let a = 0; a < 16; a++) globalEnv.vars[`A${a}`] = spec.analogBase + a;

    Object.entries(program.defines).forEach(([k, v]) => {
      globalEnv.vars[k] = typeof v === 'string' && Object.prototype.hasOwnProperty.call(globalEnv.vars, v)
        ? globalEnv.vars[v] : v;
    });

    const lookupEnv = (env, name) => {
      let cur = env;
      while (cur) {
        if (Object.prototype.hasOwnProperty.call(cur.vars, name)) return cur;
        cur = cur.parent;
      }
      return null;
    };
    const getVar = (env, name) => lookupEnv(env, name)?.vars[name] ?? 0;
    const setVar = (env, name, val) => {
      const found = lookupEnv(env, name);
      if (found) found.vars[name] = val;
      else env.vars[name] = val;
    };
    const toPin = (val) => {
      if (typeof val === 'number') return Math.trunc(val);
      return resolvePinToken(val, this.board)?.num ?? 0;
    };

    let steps = 0;
    const yieldLoop = async () => {
      if (++steps % 60 === 0) {
        if (!(await this.sleep(1, token))) throw new Error('__SIM_STOPPED__');
      }
    };

    const servoMap = {};
    const usMap = {};

    const evalExpr = async (node, env) => {
      if (token !== this.token) throw new Error('__SIM_STOPPED__');
      if (!node) return 0;

      switch (node.kind) {
        case 'Literal': return node.value;
        case 'Var': return getVar(env, node.name);
        case 'Unary': {
          if (node.op === '++' || node.op === '--') {
            if (node.arg.kind === 'Var') {
              const cur = Number(getVar(env, node.arg.name)) || 0;
              const next = cur + (node.op === '++' ? 1 : -1);
              setVar(env, node.arg.name, next);
              return node.prefix ? next : cur;
            }
            return 0;
          }
          const v = await evalExpr(node.arg, env);
          if (node.op === '!') return v ? 0 : 1;
          if (node.op === '-') return -Number(v);
          return Number(v);
        }
        case 'Binary': {
          if (node.op === '&&') return (await evalExpr(node.left, env)) && (await evalExpr(node.right, env)) ? 1 : 0;
          if (node.op === '||') return (await evalExpr(node.left, env)) || (await evalExpr(node.right, env)) ? 1 : 0;
          const l = await evalExpr(node.left, env);
          const r = await evalExpr(node.right, env);
          switch (node.op) {
            case '+': return (typeof l === 'string' || typeof r === 'string') ? String(l) + String(r) : Number(l) + Number(r);
            case '-': return Number(l) - Number(r);
            case '*': return Number(l) * Number(r);
            case '/': return Number(r) === 0 ? 0 : Number(l) / Number(r);
            case '%': return Number(r) === 0 ? 0 : Number(l) % Number(r);
            case '==': return l == r ? 1 : 0;
            case '!=': return l != r ? 1 : 0;
            case '<': return Number(l) < Number(r) ? 1 : 0;
            case '<=': return Number(l) <= Number(r) ? 1 : 0;
            case '>': return Number(l) > Number(r) ? 1 : 0;
            case '>=': return Number(l) >= Number(r) ? 1 : 0;
            default: return 0;
          }
        }
        case 'Ternary':
          return (await evalExpr(node.cond, env)) ? evalExpr(node.thenExpr, env) : evalExpr(node.elseExpr, env);
        case 'Assign': {
          const r = await evalExpr(node.right, env);
          if (node.left.kind === 'Var') {
            const name = node.left.name;
            if (node.op === '=') { setVar(env, name, r); return r; }
            const cur = Number(getVar(env, name)) || 0;
            const next = node.op === '+=' ? cur + Number(r)
              : node.op === '-=' ? cur - Number(r)
              : node.op === '*=' ? cur * Number(r)
              : (Number(r) === 0 ? cur : cur / Number(r));
            setVar(env, name, next);
            return next;
          }
          return r;
        }
        case 'MethodCall': {
          const objName = node.object.kind === 'Var' ? node.object.name : '';
          const args = [];
          for (const a of node.args) args.push(await evalExpr(a, env));

          if (objName === 'Serial') {
            if (node.method === 'print') this.onSerial?.(args[0] ?? '', false);
            if (node.method === 'println') this.onSerial?.(args[0] ?? '', true);
            return 0;
          }
          if (servoMap[objName]) {
            if (node.method === 'attach') {
              const p = toPin(args[0]);
              servoMap[objName].pin = p;
              this.state.servoAngles[p] = this.state.servoAngles[p] ?? 90;
              this.emitState();
              return 0;
            }
            if (node.method === 'write') {
              const angle = Math.max(0, Math.min(180, Math.round(Number(args[0]) || 0)));
              servoMap[objName].angle = angle;
              if (servoMap[objName].pin !== null) this.state.servoAngles[servoMap[objName].pin] = angle;
              this.emitState();
              return 0;
            }
          }
          if (usMap[objName] && node.method === 'read') {
            const trig = usMap[objName].trig;
            const cfg = this.state.ultrasonicCfg[trig];
            if (cfg && !cfg.autoRandom) return cfg.distance;
            const dist = Math.floor(Math.random() * (200 - 10 + 1)) + 10;
            this.state.ultrasonicCfg[trig] = { autoRandom: true, distance: dist };
            this.emitState();
            return dist;
          }
          return 0;
        }
        case 'Call': {
          const fnName = node.callee.kind === 'Var' ? node.callee.name : '';
          const args = [];
          for (const a of node.args) args.push(await evalExpr(a, env));

          switch (fnName) {
            case 'pinMode': {
              this.state.pinModes[toPin(args[0])] = args[1];
              return 0;
            }
            case 'digitalWrite': {
              const p = toPin(args[0]);
              const v = args[1] ? 1 : 0;
              this.state.digitalOut[p] = v;
              this.state.pwmOut[p] = v ? 255 : 0;
              this.emitState();
              return 0;
            }
            case 'analogWrite': {
              const p = toPin(args[0]);
              const v = Math.max(0, Math.min(255, Math.round(Number(args[1]) || 0)));
              this.state.pwmOut[p] = v;
              this.state.digitalOut[p] = v > 0 ? 1 : 0;
              this.emitState();
              return 0;
            }
            case 'digitalRead': {
              const p = toPin(args[0]);
              const pressed = Boolean(this.state.buttonPressed[p]);
              const placed = this.placedComponents.find(c => c.type === 'Push Button' && c.pin === p);
              const pullup = placed ? placed.pullMode === 'INPUT_PULLUP' : this.state.pinModes[p] === 'INPUT_PULLUP';
              return pullup ? (pressed ? 0 : 1) : (pressed ? 1 : 0);
            }
            case 'analogRead': {
              const p = toPin(args[0]);
              return this.state.potValues[p] ?? 512;
            }
            case 'tone': {
              const p = toPin(args[0]);
              const freq = Math.max(50, Math.min(5000, Math.round(Number(args[1]) || 440)));
              this.state.buzzerFreqs[p] = freq;
              this.updateAudio(p, freq);
              this.emitState();
              return 0;
            }
            case 'noTone': {
              const p = toPin(args[0]);
              this.state.buzzerFreqs[p] = 0;
              this.updateAudio(p, 0);
              this.emitState();
              return 0;
            }
            case 'delay': {
              if (!(await this.sleep(Number(args[0]) || 0, token))) throw new Error('__SIM_STOPPED__');
              return 0;
            }
            case 'delayMicroseconds': {
              if (!(await this.sleep(1, token))) throw new Error('__SIM_STOPPED__');
              return 0;
            }
            case 'millis': return Date.now() - this.state.startTime;
            case 'map': {
              const [x, inMin, inMax, outMin, outMax] = args.map(Number);
              if (inMax === inMin) return outMin;
              return Math.trunc((x - inMin) * (outMax - outMin) / (inMax - inMin) + outMin);
            }
            case 'constrain': {
              const [x, lo, hi] = args.map(Number);
              return Math.max(lo, Math.min(hi, x));
            }
            case 'min': return Math.min(Number(args[0]), Number(args[1]));
            case 'max': return Math.max(Number(args[0]), Number(args[1]));
            case 'abs': return Math.abs(Number(args[0]));
            case 'random':
              return args.length === 1
                ? Math.floor(Math.random() * Number(args[0]))
                : Math.floor(Math.random() * (Number(args[1]) - Number(args[0]))) + Number(args[0]);
            case 'String': return String(args[0] ?? '');
            default:
              if (program.functions[fnName]) return await callUserFn(fnName, args);
              return 0;
          }
        }
        default: return 0;
      }
    };

    const execStmt = async (stmt, env) => {
      if (token !== this.token) throw new Error('__SIM_STOPPED__');
      await yieldLoop();
      if (!stmt) return null;

      switch (stmt.kind) {
        case 'Empty': return null;
        case 'Block': {
          const bEnv = { vars: Object.create(null), parent: env };
          for (const s of stmt.body) {
            const res = await execStmt(s, bEnv);
            if (res?.returned) return res;
          }
          return null;
        }
        case 'VarDecl':
          for (const d of stmt.decls) {
            env.vars[d.name] = d.init ? await evalExpr(d.init, env) : 0;
          }
          return null;
        case 'ExprStmt':
          await evalExpr(stmt.expr, env);
          return null;
        case 'Return':
          return { returned: true, value: stmt.expr ? await evalExpr(stmt.expr, env) : 0 };
        case 'If':
          if (await evalExpr(stmt.cond, env)) return execStmt(stmt.thenBranch, env);
          if (stmt.elseBranch) return execStmt(stmt.elseBranch, env);
          return null;
        case 'For': {
          const lEnv = { vars: Object.create(null), parent: env };
          if (stmt.init) {
            if (stmt.init.kind === 'VarDecl') await execStmt(stmt.init, lEnv);
            else await evalExpr(stmt.init, lEnv);
          }
          let guard = 0;
          while (token === this.token) {
            if (stmt.cond && !(await evalExpr(stmt.cond, lEnv))) break;
            const res = await execStmt(stmt.body, lEnv);
            if (res?.returned) return res;
            if (stmt.step) await evalExpr(stmt.step, lEnv);
            if (++guard > 2000) {
              if (!(await this.sleep(5, token))) throw new Error('__SIM_STOPPED__');
              guard = 0;
            }
          }
          return null;
        }
        case 'While': {
          let guard = 0;
          while (token === this.token && (await evalExpr(stmt.cond, env))) {
            const res = await execStmt(stmt.body, env);
            if (res?.returned) return res;
            if (++guard > 2000) {
              if (!(await this.sleep(5, token))) throw new Error('__SIM_STOPPED__');
              guard = 0;
            }
          }
          return null;
        }
        default: return null;
      }
    };

    const callUserFn = async (name, args) => {
      const fn = program.functions[name];
      if (!fn) return 0;
      const fnEnv = { vars: Object.create(null), parent: globalEnv };
      fn.params.forEach((p, idx) => { fnEnv.vars[p] = args[idx] ?? 0; });
      const res = await execStmt(fn.body, fnEnv);
      return res?.returned ? res.value : 0;
    };

    for (const g of program.globals) await execStmt(g, globalEnv);

    program.servos.forEach(name => {
      servoMap[name] = { pin: null, angle: 90 };
      globalEnv.vars[name] = { __type: 'Servo', name };
    });

    for (const u of program.ultrasonics) {
      const trig = u.args[0] ? toPin(await evalExpr(u.args[0], globalEnv)) : 7;
      const echo = u.args[1] ? toPin(await evalExpr(u.args[1], globalEnv)) : 8;
      usMap[u.name] = { trig, echo };
      if (!this.state.ultrasonicCfg[trig]) {
        this.state.ultrasonicCfg[trig] = { autoRandom: true, distance: 85 };
      }
      globalEnv.vars[u.name] = { __type: 'Ultrasonic', name: u.name };
    }

    if (program.functions.setup) await callUserFn('setup', []);
    while (token === this.token) {
      if (program.functions.loop) await callUserFn('loop', []);
      if (!(await this.sleep(25, token))) break;
    }
  }
}
