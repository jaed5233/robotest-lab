import { resolvePinToken } from './boards';

/**
 * Returns the internal electrical bus ID for a breadboard hole,
 * or returns the nodeId unchanged for Arduino pins / component terminals.
 */
export function getElectricalBus(nodeId) {
  if (!nodeId || typeof nodeId !== 'string') return nodeId;

  // Breadboard power rails: railP_top-0 .. railP_top-29
  if (nodeId.startsWith('railP_top-')) return 'BUS_RAIL_P_TOP';
  if (nodeId.startsWith('railN_top-')) return 'BUS_RAIL_N_TOP';
  if (nodeId.startsWith('railP_bot-')) return 'BUS_RAIL_P_BOT';
  if (nodeId.startsWith('railN_bot-')) return 'BUS_RAIL_N_BOT';

  // Breadboard terminal strips: top-<col>-<row> (a-e) or bot-<col>-<row> (f-j)
  const stripMatch = /^(top|bot)-(\d+)-[a-j]$/.exec(nodeId);
  if (stripMatch) {
    return `BUS_${stripMatch[1].toUpperCase()}_${stripMatch[2]}`;
  }

  return nodeId;
}

/**
 * Returns all hole IDs that belong to the same breadboard bus as `holeId`
 * (used for Tinkercad-style green hover highlights).
 */
export function getBreadboardGroupHoles(holeId) {
  if (!holeId) return [];
  if (holeId.startsWith('railP_top-')) {
    return Array.from({ length: 30 }, (_, i) => `railP_top-${i}`);
  }
  if (holeId.startsWith('railN_top-')) {
    return Array.from({ length: 30 }, (_, i) => `railN_top-${i}`);
  }
  if (holeId.startsWith('railP_bot-')) {
    return Array.from({ length: 30 }, (_, i) => `railP_bot-${i}`);
  }
  if (holeId.startsWith('railN_bot-')) {
    return Array.from({ length: 30 }, (_, i) => `railN_bot-${i}`);
  }
  const m = /^(top|bot)-(\d+)-[a-j]$/.exec(holeId);
  if (m) {
    const rows = m[1] === 'top' ? ['a', 'b', 'c', 'd', 'e'] : ['f', 'g', 'h', 'i', 'j'];
    return rows.map((r) => `${m[1]}-${m[2]}-${r}`);
  }
  return [holeId];
}

/**
 * Solves electrical connectivity across breadboard buses, user wires,
 * and series passives (Resistors, Diodes) to determine which Arduino pins,
 * 5V, 3.3V, and GND each workbench component is connected to.
 */
export function solveWorkbenchCircuit(canvasComponents, wires, board = 'uno', pinToHoleLinks = []) {
  // Build adjacency graph of electrical buses
  const adj = new Map();
  const addEdge = (u, v, meta = {}) => {
    const bu = getElectricalBus(u);
    const bv = getElectricalBus(v);
    if (!bu || !bv || bu === bv) return;
    if (!adj.has(bu)) adj.set(bu, []);
    if (!adj.has(bv)) adj.set(bv, []);
    adj.get(bu).push({ node: bv, ...meta });
    adj.get(bv).push({ node: bu, ...meta });
  };

  // Add user wires
  for (const w of wires) {
    addEdge(w.fromNode, w.toNode, { kind: 'wire' });
  }

  // Add direct breadboard-plugged component pins (components placed right on the breadboard!)
  for (const link of pinToHoleLinks) {
    addEdge(link.pinNodeId, link.holeId, { kind: 'breadboard' });
  }

  // Add passive series bridges (Resistor, Diode)
  for (const comp of canvasComponents) {
    if (comp.type === 'Resistor') {
      addEdge(`comp-${comp.id}-a`, `comp-${comp.id}-b`, { kind: 'resistor', compId: comp.id });
    } else if (comp.type === 'Diode') {
      addEdge(`comp-${comp.id}-anode`, `comp-${comp.id}-cathode`, { kind: 'diode', compId: comp.id });
    } else if (comp.type === 'Power (5V)') {
      addEdge(`comp-${comp.id}-vcc`, 'ARD_5V', { kind: 'power' });
    } else if (comp.type === 'Power (3.3V)') {
      addEdge(`comp-${comp.id}-vcc33`, 'ARD_3.3V', { kind: 'power' });
    } else if (comp.type === 'GND') {
      addEdge(`comp-${comp.id}-gnd`, 'ARD_GND', { kind: 'gnd' });
    } else if (comp.type === 'Photoresistor (LDR)') {
      addEdge(`comp-${comp.id}-a`, `comp-${comp.id}-b`, { kind: 'resistor', compId: comp.id });
    } else if (comp.type === 'Thermistor NTC' || comp.type === 'Fuse' || comp.type === 'Jumper Wire') {
      const pinIds = comp.type === 'Fuse' ? ['f1', 'f2'] : comp.type === 'Jumper Wire' ? ['w1', 'w2'] : ['t1', 't2'];
      addEdge(`comp-${comp.id}-${pinIds[0]}`, `comp-${comp.id}-${pinIds[1]}`, { kind: 'resistor', compId: comp.id });
    } else if (comp.type === 'Slide Switch') {
      addEdge(`comp-${comp.id}-com`, `comp-${comp.id}-t1`, { kind: 'wire', compId: comp.id });
    }
  }

  // BFS from a starting node to find reachable Arduino pins & power rails
  const traceTerminal = (startNode) => {
    const startBus = getElectricalBus(startNode);
    const visited = new Map(); // bus -> { hasResistor }
    const queue = [{ bus: startBus, hasResistor: false }];
    visited.set(startBus, { hasResistor: false });

    const arduinoPins = [];
    let hasGnd = false;
    let has5V = false;
    let has33V = false;

    while (queue.length > 0) {
      const { bus, hasResistor } = queue.shift();

      if (bus === 'ARD_GND') hasGnd = true;
      else if (bus === 'ARD_5V' || bus === 'ARD_VIN(5V)') has5V = true;
      else if (bus === 'ARD_3.3V') has33V = true;
      else if (bus.startsWith('ARD_PIN_')) {
        const rawLabel = bus.replace('ARD_PIN_', '').replace('~', '').replace('*', '');
        const resolved = resolvePinToken(rawLabel, board);
        if (resolved) {
          arduinoPins.push({ ...resolved, hasResistor });
        }
      }

      const neighbors = adj.get(bus) || [];
      for (const edge of neighbors) {
        const nextRes = hasResistor || edge.kind === 'resistor';
        const prev = visited.get(edge.node);
        if (!prev || (!prev.hasResistor && nextRes)) {
          visited.set(edge.node, { hasResistor: nextRes });
          queue.push({ bus: edge.node, hasResistor: nextRes });
        }
      }
    }

    return { arduinoPins, hasGnd, has5V, has33V };
  };

  // Resolve active components into simulator-compatible placedComponents + per-id map
  const resolvedList = [];
  const componentStatus = {};

  for (const comp of canvasComponents) {
    if (comp.type === 'LED') {
      const anode = traceTerminal(`comp-${comp.id}-anode`);
      const cathode = traceTerminal(`comp-${comp.id}-cathode`);
      const pinInfo = anode.arduinoPins[0] || cathode.arduinoPins[0] || null;
      const hasGnd = cathode.hasGnd || anode.hasGnd;
      const hasResistor = Boolean(pinInfo?.hasResistor);

      componentStatus[comp.id] = {
        linkedPin: pinInfo ? pinInfo.num : null,
        pinLabel: pinInfo ? pinInfo.label : null,
        hasGnd,
        hasResistor,
      };

      if (pinInfo) {
        resolvedList.push({
          id: comp.id,
          type: 'LED',
          pin: pinInfo.num,
          pinLabel: pinInfo.label,
          hasResistor,
          hasGnd,
          powerVoltage: '5V',
          pullMode: 'NONE',
        });
      }
    } else if (comp.type === 'Push Button') {
      const p1 = traceTerminal(`comp-${comp.id}-1a`);
      const p2 = traceTerminal(`comp-${comp.id}-2a`);
      const pinInfo = p1.arduinoPins[0] || p2.arduinoPins[0] || null;
      const hasGnd = p1.hasGnd || p2.hasGnd;
      const has5V = p1.has5V || p2.has5V;

      componentStatus[comp.id] = {
        linkedPin: pinInfo ? pinInfo.num : null,
        pinLabel: pinInfo ? pinInfo.label : null,
        hasGnd,
      };

      if (pinInfo) {
        resolvedList.push({
          id: comp.id,
          type: 'Push Button',
          pin: pinInfo.num,
          pinLabel: pinInfo.label,
          hasResistor: true,
          hasGnd: hasGnd || has5V,
          powerVoltage: '5V',
          pullMode: has5V && !hasGnd ? 'PULLDOWN' : 'INPUT_PULLUP',
        });
      }
    } else if (comp.type === 'Buzzer') {
      const pos = traceTerminal(`comp-${comp.id}-+`);
      const neg = traceTerminal(`comp-${comp.id}--`);
      const pinInfo = pos.arduinoPins[0] || neg.arduinoPins[0] || null;
      const hasGnd = neg.hasGnd || pos.hasGnd;

      componentStatus[comp.id] = {
        linkedPin: pinInfo ? pinInfo.num : null,
        pinLabel: pinInfo ? pinInfo.label : null,
        hasGnd,
      };

      if (pinInfo) {
        resolvedList.push({
          id: comp.id,
          type: 'Buzzer',
          pin: pinInfo.num,
          pinLabel: pinInfo.label,
          hasResistor: true,
          hasGnd,
          powerVoltage: '5V',
        });
      }
    } else if (comp.type === 'Potentiometer') {
      const out = traceTerminal(`comp-${comp.id}-out`);
      const vcc = traceTerminal(`comp-${comp.id}-vcc`);
      const gnd = traceTerminal(`comp-${comp.id}-gnd`);
      const pinInfo = out.arduinoPins[0] || null;

      componentStatus[comp.id] = {
        linkedPin: pinInfo ? pinInfo.num : null,
        pinLabel: pinInfo ? pinInfo.label : null,
        hasGnd: gnd.hasGnd || vcc.hasGnd,
      };

      if (pinInfo) {
        resolvedList.push({
          id: comp.id,
          type: 'Potentiometer',
          pin: pinInfo.num,
          pinLabel: pinInfo.label,
          hasResistor: true,
          hasGnd: gnd.hasGnd || vcc.hasGnd,
          powerVoltage: vcc.has33V ? '3.3V' : '5V',
        });
      }
    } else if (comp.type === 'Servo Motor') {
      const sig = traceTerminal(`comp-${comp.id}-sig`);
      const vcc = traceTerminal(`comp-${comp.id}-vcc`);
      const gnd = traceTerminal(`comp-${comp.id}-gnd`);
      const pinInfo = sig.arduinoPins[0] || null;

      componentStatus[comp.id] = {
        linkedPin: pinInfo ? pinInfo.num : null,
        pinLabel: pinInfo ? pinInfo.label : null,
        hasGnd: gnd.hasGnd,
      };

      if (pinInfo) {
        resolvedList.push({
          id: comp.id,
          type: 'Servo Motor',
          pin: pinInfo.num,
          pinLabel: pinInfo.label,
          hasResistor: true,
          hasGnd: gnd.hasGnd,
          powerVoltage: vcc.has33V && !vcc.has5V ? '3.3V' : '5V',
        });
      }
    } else if (comp.type === 'Ultrasonic HC-SR04') {
      const trig = traceTerminal(`comp-${comp.id}-trig`);
      const echo = traceTerminal(`comp-${comp.id}-echo`);
      const vcc = traceTerminal(`comp-${comp.id}-vcc`);
      const gnd = traceTerminal(`comp-${comp.id}-gnd`);
      const trigPin = trig.arduinoPins[0] || null;
      const echoPin = echo.arduinoPins[0] || null;

      componentStatus[comp.id] = {
        linkedPin: trigPin ? trigPin.num : null,
        pinLabel: trigPin ? trigPin.label : null,
        echoPin: echoPin ? echoPin.num : null,
        hasGnd: gnd.hasGnd,
      };

      if (trigPin && echoPin) {
        resolvedList.push({
          id: comp.id,
          type: 'Ultrasonic HC-SR04',
          pin: trigPin.num,
          pinLabel: trigPin.label,
          echoPin: echoPin.num,
          echoPinLabel: echoPin.label,
          hasResistor: true,
          hasGnd: gnd.hasGnd,
          powerVoltage: vcc.has33V && !vcc.has5V ? '3.3V' : '5V',
        });
      }
    } else if (comp.type === 'RGB LED') {
      const rT = traceTerminal(`comp-${comp.id}-r`);
      const gT = traceTerminal(`comp-${comp.id}-g`);
      const bT = traceTerminal(`comp-${comp.id}-b`);
      const gndT = traceTerminal(`comp-${comp.id}-gnd`);
      const rPin = rT.arduinoPins[0] || null;
      const gPin = gT.arduinoPins[0] || null;
      const bPin = bT.arduinoPins[0] || null;
      const primary = rPin || gPin || bPin;
      componentStatus[comp.id] = {
        linkedPin: primary ? primary.num : null,
        pinLabel: primary ? primary.label : null,
        rPin: rPin ? rPin.num : null,
        gPin: gPin ? gPin.num : null,
        bPin: bPin ? bPin.num : null,
        hasGnd: gndT.hasGnd || rT.hasGnd || gT.hasGnd || bT.hasGnd,
      };
    } else if (comp.type === 'DC Motor') {
      const posT = traceTerminal(`comp-${comp.id}-+`);
      const negT = traceTerminal(`comp-${comp.id}--`);
      const posPin = posT.arduinoPins[0] || null;
      const negPin = negT.arduinoPins[0] || null;
      const primary = posPin || negPin;
      componentStatus[comp.id] = {
        linkedPin: primary ? primary.num : null,
        pinLabel: primary ? primary.label : null,
        posPin: posPin ? posPin.num : null,
        negPin: negPin ? negPin.num : null,
        has5V: posT.has5V || negT.has5V,
        hasGnd: negT.hasGnd || posT.hasGnd,
      };
    } else if (comp.type === 'Relay Module') {
      const inT = traceTerminal(`comp-${comp.id}-in`);
      const vccT = traceTerminal(`comp-${comp.id}-vcc`);
      const gndT = traceTerminal(`comp-${comp.id}-gnd`);
      const inPin = inT.arduinoPins[0] || null;
      componentStatus[comp.id] = {
        linkedPin: inPin ? inPin.num : null,
        pinLabel: inPin ? inPin.label : null,
        has5V: vccT.has5V || vccT.has33V,
        hasGnd: gndT.hasGnd,
      };
    } else if (comp.type === 'OLED 0.96 I2C') {
      const vccT = traceTerminal(`comp-${comp.id}-vcc`);
      const gndT = traceTerminal(`comp-${comp.id}-gnd`);
      const sdaT = traceTerminal(`comp-${comp.id}-sda`);
      const sclT = traceTerminal(`comp-${comp.id}-scl`);
      const sdaPin = sdaT.arduinoPins[0] || null;
      const sclPin = sclT.arduinoPins[0] || null;
      componentStatus[comp.id] = {
        linkedPin: sdaPin ? sdaPin.num : sclPin ? sclPin.num : null,
        pinLabel: sdaPin ? sdaPin.label : sclPin ? sclPin.label : null,
        has5V: vccT.has5V || vccT.has33V,
        hasGnd: gndT.hasGnd,
      };
    } else if (comp.type === 'LED Matrix 8x8') {
      const vccT = traceTerminal(`comp-${comp.id}-vcc`);
      const gndT = traceTerminal(`comp-${comp.id}-gnd`);
      const dinT = traceTerminal(`comp-${comp.id}-din`);
      const clkT = traceTerminal(`comp-${comp.id}-clk`);
      const dinPin = dinT.arduinoPins[0] || null;
      const clkPin = clkT.arduinoPins[0] || null;
      componentStatus[comp.id] = {
        linkedPin: dinPin ? dinPin.num : clkPin ? clkPin.num : null,
        pinLabel: dinPin ? dinPin.label : clkPin ? clkPin.label : null,
        dinPin: dinPin ? dinPin.num : null,
        clkPin: clkPin ? clkPin.num : null,
        has5V: vccT.has5V || vccT.has33V,
        hasGnd: gndT.hasGnd,
      };
    }
  }

  // Helper for Virtual Multimeter Continuity Test
  const areNodesConnected = (nodeA, nodeB) => {
    const startBus = getElectricalBus(nodeA);
    const targetBus = getElectricalBus(nodeB);
    if (!startBus || !targetBus) return { connected: false, resistanceOhm: null };
    if (startBus === targetBus) return { connected: true, resistanceOhm: 0 };
    const visited = new Set([startBus]);
    const queue = [{ bus: startBus, ohm: 0 }];
    while (queue.length > 0) {
      const { bus, ohm } = queue.shift();
      for (const edge of adj.get(bus) || []) {
        const nextOhm = ohm + (edge.kind === 'resistor' ? 220 : 0);
        if (edge.node === targetBus) return { connected: true, resistanceOhm: nextOhm };
        if (!visited.has(edge.node)) {
          visited.add(edge.node);
          queue.push({ bus: edge.node, ohm: nextOhm });
        }
      }
    }
    return { connected: false, resistanceOhm: null };
  };

  return { resolvedList, componentStatus, areNodesConnected };
}
