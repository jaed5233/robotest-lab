import { PALETTE_COMPONENTS } from '../components/workbench/ComponentPalette';

const byType = (type) => PALETTE_COMPONENTS.find((p) => p.type === type);

function makeComp(id, type, x, y, props = {}, rotation = 0) {
  const def = byType(type);
  return {
    ...def,
    id,
    x,
    y,
    rotation,
    props: { ...(def?.defaultProps || {}), ...props },
  };
}

export const READY_PROJECTS = [
  {
    id: 'led-blink',
    title: '১. LED Blink (Arduino Uno)',
    subtitle: 'Pin 13 → 220Ω Resistor → Red LED → GND',
    difficulty: 'Beginner',
    board: 'uno',
    requiredComponents: ['Arduino Uno', '1× Resistor (220Ω)', '1× Red LED', '6× Jumper Wires'],
    code: `#include <Arduino.h>

void setup() {
  pinMode(13, OUTPUT);
}

void loop() {
  digitalWrite(13, HIGH);
  delay(500);
  digitalWrite(13, LOW);
  delay(500);
}`,
    buildCircuit(nextId) {
      const r1 = nextId();
      const l1 = nextId();
      return {
        components: [
          makeComp(r1, 'Resistor', 540, 210, { resistance: 220 }),
          makeComp(l1, 'LED', 640, 210, { color: '#ef4444' }),
        ],
        wires: [
          { id: 1, fromNode: 'ARD_PIN_13', toNode: 'top-3-a', color: '#ef4444' },
          { id: 2, fromNode: 'top-3-e', toNode: `comp-${r1}-a`, color: '#f59e0b' },
          { id: 3, fromNode: `comp-${r1}-b`, toNode: 'top-9-e', color: '#f59e0b' },
          { id: 4, fromNode: 'top-9-a', toNode: `comp-${l1}-anode`, color: '#10b981' },
          { id: 5, fromNode: `comp-${l1}-cathode`, toNode: 'railN_top-14', color: '#3b82f6' },
          { id: 6, fromNode: 'railN_top-2', toNode: 'ARD_GND', color: '#3b82f6' },
        ],
      };
    },
  },
  {
    id: 'traffic-light',
    title: '২. Traffic Light (Arduino Nano)',
    subtitle: 'লাল (Pin 2), হলুদ (Pin 3), সবুজ (Pin 4) অটো সিগন্যাল',
    difficulty: 'Beginner',
    board: 'nano',
    requiredComponents: ['Arduino Nano', '3× Resistor (220Ω)', '3× LED', '10× Wires'],
    code: `#include <Arduino.h>

const int redPin = 2;
const int yellowPin = 3;
const int greenPin = 4;

void setup() {
  pinMode(redPin, OUTPUT);
  pinMode(yellowPin, OUTPUT);
  pinMode(greenPin, OUTPUT);
}

void loop() {
  digitalWrite(redPin, HIGH);
  digitalWrite(yellowPin, LOW);
  digitalWrite(greenPin, LOW);
  delay(1200);

  digitalWrite(redPin, LOW);
  digitalWrite(yellowPin, HIGH);
  delay(500);

  digitalWrite(yellowPin, LOW);
  digitalWrite(greenPin, HIGH);
  delay(1200);
}`,
    buildCircuit(nextId) {
      const r1 = nextId(), l1 = nextId();
      const r2 = nextId(), l2 = nextId();
      const r3 = nextId(), l3 = nextId();
      return {
        components: [
          makeComp(r1, 'Resistor', 530, 150, { resistance: 220 }),
          makeComp(l1, 'LED', 630, 150, { color: '#ef4444' }),
          makeComp(r2, 'Resistor', 530, 230, { resistance: 220 }),
          makeComp(l2, 'LED', 630, 230, { color: '#eab308' }),
          makeComp(r3, 'Resistor', 530, 310, { resistance: 220 }),
          makeComp(l3, 'LED', 630, 310, { color: '#22c55e' }),
        ],
        wires: [
          { id: 1, fromNode: 'ARD_PIN_2', toNode: `comp-${r1}-a`, color: '#ef4444' },
          { id: 2, fromNode: `comp-${r1}-b`, toNode: `comp-${l1}-anode`, color: '#ef4444' },
          { id: 3, fromNode: `comp-${l1}-cathode`, toNode: 'railN_top-20', color: '#3b82f6' },
          { id: 4, fromNode: 'ARD_PIN_3~', toNode: `comp-${r2}-a`, color: '#f59e0b' },
          { id: 5, fromNode: `comp-${r2}-b`, toNode: `comp-${l2}-anode`, color: '#f59e0b' },
          { id: 6, fromNode: `comp-${l2}-cathode`, toNode: 'railN_top-22', color: '#3b82f6' },
          { id: 7, fromNode: 'ARD_PIN_4', toNode: `comp-${r3}-a`, color: '#10b981' },
          { id: 8, fromNode: `comp-${r3}-b`, toNode: `comp-${l3}-anode`, color: '#10b981' },
          { id: 9, fromNode: `comp-${l3}-cathode`, toNode: 'railN_top-24', color: '#3b82f6' },
          { id: 10, fromNode: 'railN_top-2', toNode: 'ARD_GND', color: '#3b82f6' },
        ],
      };
    },
  },
  {
    id: 'button-led',
    title: '৩. Push Button + LED (Arduino Uno)',
    subtitle: 'বাটন চাপলে Pin 13-এর LED জ্বলবে ও Serial দেখাবে',
    difficulty: 'Beginner',
    board: 'uno',
    requiredComponents: ['Arduino Uno', '1× Push Button', '1× Resistor (220Ω)', '1× Green LED'],
    code: `#include <Arduino.h>

const int buttonPin = 2;
const int ledPin = 13;

void setup() {
  pinMode(buttonPin, INPUT_PULLUP);
  pinMode(ledPin, OUTPUT);
  Serial.begin(9600);
}

void loop() {
  if (digitalRead(buttonPin) == LOW) {
    digitalWrite(ledPin, HIGH);
    Serial.println("Button Pressed -> LED ON");
  } else {
    digitalWrite(ledPin, LOW);
  }
  delay(120);
}`,
    buildCircuit(nextId) {
      const btn = nextId();
      const r1 = nextId();
      const led = nextId();
      return {
        components: [
          makeComp(btn, 'Push Button', 540, 160),
          makeComp(r1, 'Resistor', 540, 270, { resistance: 220 }),
          makeComp(led, 'LED', 640, 270, { color: '#22c55e' }),
        ],
        wires: [
          { id: 1, fromNode: 'ARD_PIN_2', toNode: `comp-${btn}-1a`, color: '#8b5cf6' },
          { id: 2, fromNode: `comp-${btn}-2a`, toNode: 'railN_top-16', color: '#3b82f6' },
          { id: 3, fromNode: 'ARD_PIN_13', toNode: `comp-${r1}-a`, color: '#ef4444' },
          { id: 4, fromNode: `comp-${r1}-b`, toNode: `comp-${led}-anode`, color: '#10b981' },
          { id: 5, fromNode: `comp-${led}-cathode`, toNode: 'railN_top-20', color: '#3b82f6' },
          { id: 6, fromNode: 'railN_top-2', toNode: 'ARD_GND', color: '#3b82f6' },
        ],
      };
    },
  },
  {
    id: 'pwm-fade',
    title: '৪. PWM LED Fade (Arduino Nano)',
    subtitle: 'Pin 9~ দিয়ে LED-এর আলো ধীরে ধীরে বাড়বে ও কমবে',
    difficulty: 'Beginner',
    board: 'nano',
    requiredComponents: ['Arduino Nano', '1× Resistor (220Ω)', '1× Blue LED', '5× Wires'],
    code: `#include <Arduino.h>

const int ledPin = 9;

void setup() {
  pinMode(ledPin, OUTPUT);
}

void loop() {
  for (int b = 0; b <= 255; b += 25) {
    analogWrite(ledPin, b);
    delay(80);
  }
  for (int b = 255; b >= 0; b -= 25) {
    analogWrite(ledPin, b);
    delay(80);
  }
}`,
    buildCircuit(nextId) {
      const r1 = nextId();
      const l1 = nextId();
      return {
        components: [
          makeComp(r1, 'Resistor', 540, 210, { resistance: 220 }),
          makeComp(l1, 'LED', 640, 210, { color: '#3b82f6' }),
        ],
        wires: [
          { id: 1, fromNode: 'ARD_PIN_9~', toNode: 'top-6-a', color: '#06b6d4' },
          { id: 2, fromNode: 'top-6-e', toNode: `comp-${r1}-a`, color: '#f59e0b' },
          { id: 3, fromNode: `comp-${r1}-b`, toNode: `comp-${l1}-anode`, color: '#06b6d4' },
          { id: 4, fromNode: `comp-${l1}-cathode`, toNode: 'railN_top-12', color: '#3b82f6' },
          { id: 5, fromNode: 'railN_top-2', toNode: 'ARD_GND', color: '#3b82f6' },
        ],
      };
    },
  },
  {
    id: 'pot-dimmer',
    title: '৫. Potentiometer Dimmer (Arduino Uno)',
    subtitle: 'A0 পিন দিয়ে ভোল্টেজ পড়ে Pin 9 LED-এর উজ্জ্বলতা নিয়ন্ত্রণ',
    difficulty: 'Beginner',
    board: 'uno',
    requiredComponents: ['Arduino Uno', '1× Potentiometer', '1× Resistor (220Ω)', '1× LED'],
    code: `#include <Arduino.h>

const int potPin = A0;
const int ledPin = 9;

void setup() {
  pinMode(ledPin, OUTPUT);
  Serial.begin(9600);
}

void loop() {
  int val = analogRead(potPin);
  int pwm = map(val, 0, 1023, 0, 255);
  analogWrite(ledPin, pwm);
  Serial.print("ADC: ");
  Serial.print(val);
  Serial.print(" | PWM: ");
  Serial.println(pwm);
  delay(200);
}`,
    buildCircuit(nextId) {
      const pot = nextId();
      const r1 = nextId();
      const led = nextId();
      return {
        components: [
          makeComp(pot, 'Potentiometer', 540, 140),
          makeComp(r1, 'Resistor', 540, 260, { resistance: 220 }),
          makeComp(led, 'LED', 640, 260, { color: '#eab308' }),
        ],
        wires: [
          { id: 1, fromNode: 'ARD_5V', toNode: 'railP_top-2', color: '#ef4444' },
          { id: 2, fromNode: 'railP_top-10', toNode: `comp-${pot}-vcc`, color: '#ef4444' },
          { id: 3, fromNode: `comp-${pot}-out`, toNode: 'ARD_PIN_A0', color: '#10b981' },
          { id: 4, fromNode: `comp-${pot}-gnd`, toNode: 'railN_top-14', color: '#3b82f6' },
          { id: 5, fromNode: 'ARD_PIN_9~', toNode: `comp-${r1}-a`, color: '#f59e0b' },
          { id: 6, fromNode: `comp-${r1}-b`, toNode: `comp-${led}-anode`, color: '#f59e0b' },
          { id: 7, fromNode: `comp-${led}-cathode`, toNode: 'railN_top-20', color: '#3b82f6' },
          { id: 8, fromNode: 'railN_top-2', toNode: 'ARD_GND', color: '#3b82f6' },
        ],
      };
    },
  },
  {
    id: 'buzzer-alarm',
    title: '৬. Piezo Buzzer অ্যালার্ম (Arduino Mega)',
    subtitle: 'Pin 6~ দিয়ে Buzzer বাজবে এবং Pin 13~ LED ব্লিংক করবে',
    difficulty: 'Beginner',
    board: 'mega',
    requiredComponents: ['Arduino Mega', '1× Piezo Buzzer', '1× Resistor (220Ω)', '1× Red LED'],
    code: `#include <Arduino.h>

const int buzzerPin = 6;
const int ledPin = 13;

void setup() {
  pinMode(buzzerPin, OUTPUT);
  pinMode(ledPin, OUTPUT);
}

void loop() {
  tone(buzzerPin, 880);
  digitalWrite(ledPin, HIGH);
  delay(250);
  noTone(buzzerPin);
  digitalWrite(ledPin, LOW);
  delay(350);
}`,
    buildCircuit(nextId) {
      const buz = nextId();
      const r1 = nextId();
      const led = nextId();
      return {
        components: [
          makeComp(buz, 'Buzzer', 550, 145),
          makeComp(r1, 'Resistor', 540, 265, { resistance: 220 }),
          makeComp(led, 'LED', 640, 265, { color: '#ef4444' }),
        ],
        wires: [
          { id: 1, fromNode: 'ARD_PIN_6~', toNode: `comp-${buz}-+`, color: '#f59e0b' },
          { id: 2, fromNode: `comp-${buz}--`, toNode: 'railN_top-14', color: '#3b82f6' },
          { id: 3, fromNode: 'ARD_PIN_13~', toNode: `comp-${r1}-a`, color: '#ef4444' },
          { id: 4, fromNode: `comp-${r1}-b`, toNode: `comp-${led}-anode`, color: '#ef4444' },
          { id: 5, fromNode: `comp-${led}-cathode`, toNode: 'railN_top-18', color: '#3b82f6' },
          { id: 6, fromNode: 'railN_top-2', toNode: 'ARD_GND', color: '#3b82f6' },
        ],
      };
    },
  },
  {
    id: 'servo-sweep',
    title: '৭. Servo Motor Sweep (Arduino Uno)',
    subtitle: 'Pin 9~ PWM দিয়ে সার্ভো মোটর ০° থেকে ১৮০° ঘুরবে',
    difficulty: 'Intermediate',
    board: 'uno',
    requiredComponents: ['Arduino Uno', '1× Servo Motor', '5× Jumper Wires'],
    code: `#include <Servo.h>

Servo myservo;

void setup() {
  myservo.attach(9);
}

void loop() {
  for (int pos = 0; pos <= 180; pos += 15) {
    myservo.write(pos);
    delay(80);
  }
  for (int pos = 180; pos >= 0; pos -= 15) {
    myservo.write(pos);
    delay(80);
  }
}`,
    buildCircuit(nextId) {
      const srv = nextId();
      return {
        components: [makeComp(srv, 'Servo Motor', 560, 190)],
        wires: [
          { id: 1, fromNode: 'ARD_PIN_9~', toNode: `comp-${srv}-sig`, color: '#f59e0b' },
          { id: 2, fromNode: 'ARD_5V', toNode: 'railP_top-2', color: '#ef4444' },
          { id: 3, fromNode: 'railP_top-14', toNode: `comp-${srv}-vcc`, color: '#ef4444' },
          { id: 4, fromNode: `comp-${srv}-gnd`, toNode: 'railN_top-18', color: '#3b82f6' },
          { id: 5, fromNode: 'railN_top-2', toNode: 'ARD_GND', color: '#3b82f6' },
        ],
      };
    },
  },
  {
    id: 'ultrasonic-radar',
    title: '৮. Ultrasonic Radar (Arduino Uno)',
    subtitle: 'HC-SR04 (Trig 7, Echo 8) দিয়ে দূরত্ব মেপে Pin 9 LED নিয়ন্ত্রণ',
    difficulty: 'Intermediate',
    board: 'uno',
    requiredComponents: ['Arduino Uno', '1× Ultrasonic HC-SR04', '1× Resistor (220Ω)', '1× LED'],
    code: `#include <Ultrasonic.h>

Ultrasonic us(7, 8);
const int ledPin = 9;

void setup() {
  pinMode(ledPin, OUTPUT);
  Serial.begin(9600);
}

void loop() {
  long distance = us.read();
  int brightness = map(constrain(distance, 10, 200), 10, 200, 255, 0);
  analogWrite(ledPin, brightness);
  Serial.print("Distance: ");
  Serial.print(distance);
  Serial.println(" cm");
  delay(350);
}`,
    buildCircuit(nextId) {
      const us = nextId();
      const r1 = nextId();
      const led = nextId();
      return {
        components: [
          makeComp(us, 'Ultrasonic HC-SR04', 550, 145),
          makeComp(r1, 'Resistor', 540, 275, { resistance: 220 }),
          makeComp(led, 'LED', 640, 275, { color: '#22d3ee' }),
        ],
        wires: [
          { id: 1, fromNode: 'ARD_5V', toNode: 'railP_top-2', color: '#ef4444' },
          { id: 2, fromNode: 'railP_top-10', toNode: `comp-${us}-vcc`, color: '#ef4444' },
          { id: 3, fromNode: 'ARD_PIN_7', toNode: `comp-${us}-trig`, color: '#06b6d4' },
          { id: 4, fromNode: 'ARD_PIN_8', toNode: `comp-${us}-echo`, color: '#8b5cf6' },
          { id: 5, fromNode: `comp-${us}-gnd`, toNode: 'railN_top-14', color: '#3b82f6' },
          { id: 6, fromNode: 'ARD_PIN_9~', toNode: `comp-${r1}-a`, color: '#f59e0b' },
          { id: 7, fromNode: `comp-${r1}-b`, toNode: `comp-${led}-anode`, color: '#f59e0b' },
          { id: 8, fromNode: `comp-${led}-cathode`, toNode: 'railN_top-20', color: '#3b82f6' },
          { id: 9, fromNode: 'railN_top-2', toNode: 'ARD_GND', color: '#3b82f6' },
        ],
      };
    },
  },
  {
    id: 'ldr-night-light',
    title: '৯. LDR Night Light (Arduino Uno)',
    subtitle: 'অন্ধকার হলেই অটোমেটিক Pin 13-এর স্ট্রিট লাইট জ্বলবে',
    difficulty: 'Intermediate',
    board: 'uno',
    requiredComponents: ['Arduino Uno', '1× LDR Sensor', '1× 10kΩ Resistor', '1× LED'],
    code: `#include <Arduino.h>

const int ldrPin = A0;
const int ledPin = 13;

void setup() {
  pinMode(ledPin, OUTPUT);
  Serial.begin(9600);
}

void loop() {
  int light = analogRead(ldrPin);
  Serial.print("Light Level: ");
  Serial.println(light);
  if (light < 450) {
    digitalWrite(ledPin, HIGH);
  } else {
    digitalWrite(ledPin, LOW);
  }
  delay(250);
}`,
    buildCircuit(nextId) {
      const ldr = nextId();
      const rDiv = nextId();
      const rLed = nextId();
      const led = nextId();
      return {
        components: [
          makeComp(ldr, 'Photoresistor (LDR)', 540, 145),
          makeComp(rDiv, 'Resistor', 635, 145, { resistance: 10000 }),
          makeComp(rLed, 'Resistor', 540, 265, { resistance: 220 }),
          makeComp(led, 'LED', 640, 265, { color: '#eab308' }),
        ],
        wires: [
          { id: 1, fromNode: 'ARD_5V', toNode: `comp-${ldr}-a`, color: '#ef4444' },
          { id: 2, fromNode: `comp-${ldr}-b`, toNode: 'top-14-a', color: '#10b981' },
          { id: 3, fromNode: 'top-14-b', toNode: 'ARD_PIN_A0', color: '#10b981' },
          { id: 4, fromNode: 'top-14-e', toNode: `comp-${rDiv}-a`, color: '#f59e0b' },
          { id: 5, fromNode: `comp-${rDiv}-b`, toNode: 'railN_top-20', color: '#3b82f6' },
          { id: 6, fromNode: 'ARD_PIN_13', toNode: `comp-${rLed}-a`, color: '#ef4444' },
          { id: 7, fromNode: `comp-${rLed}-b`, toNode: `comp-${led}-anode`, color: '#ef4444' },
          { id: 8, fromNode: `comp-${led}-cathode`, toNode: 'railN_top-24', color: '#3b82f6' },
          { id: 9, fromNode: 'railN_top-2', toNode: 'ARD_GND', color: '#3b82f6' },
        ],
      };
    },
  },
  {
    id: 'smart-motion-alarm',
    title: '১০. Smart Motion Alarm (ESP32 DevKit)',
    subtitle: 'ESP32 (G14 PIR, G13 Buzzer, G2 LED) স্মার্ট অ্যালার্ম',
    difficulty: 'Intermediate',
    board: 'esp32',
    requiredComponents: ['ESP32 DevKit', '1× PIR Motion', '1× Piezo Buzzer', '1× LED'],
    code: `#include <Arduino.h>

const int pirPin = 14;
const int buzzerPin = 13;
const int ledPin = 2;

void setup() {
  pinMode(pirPin, INPUT_PULLUP);
  pinMode(buzzerPin, OUTPUT);
  pinMode(ledPin, OUTPUT);
  Serial.begin(115200);
}

void loop() {
  if (digitalRead(pirPin) == LOW) {
    digitalWrite(ledPin, HIGH);
    tone(buzzerPin, 1200);
    Serial.println("ESP32 ALERT: Motion Detected!");
  } else {
    digitalWrite(ledPin, LOW);
    noTone(buzzerPin);
  }
  delay(150);
}`,
    buildCircuit(nextId) {
      const pir = nextId();
      const buz = nextId();
      const r1 = nextId();
      const led = nextId();
      return {
        components: [
          makeComp(pir, 'PIR Motion', 520, 140),
          makeComp(buz, 'Buzzer', 625, 140),
          makeComp(r1, 'Resistor', 530, 265, { resistance: 220 }),
          makeComp(led, 'LED', 630, 265, { color: '#3b82f6' }),
        ],
        wires: [
          { id: 1, fromNode: 'ARD_VIN(5V)', toNode: 'railP_top-2', color: '#ef4444' },
          { id: 2, fromNode: 'railP_top-8', toNode: `comp-${pir}-vcc`, color: '#ef4444' },
          { id: 3, fromNode: `comp-${pir}-out`, toNode: 'ARD_PIN_G14', color: '#10b981' },
          { id: 4, fromNode: `comp-${pir}-gnd`, toNode: 'railN_top-12', color: '#3b82f6' },
          { id: 5, fromNode: 'ARD_PIN_G13', toNode: `comp-${buz}-+`, color: '#f59e0b' },
          { id: 6, fromNode: `comp-${buz}--`, toNode: 'railN_top-16', color: '#3b82f6' },
          { id: 7, fromNode: 'ARD_PIN_G2', toNode: `comp-${r1}-a`, color: '#3b82f6' },
          { id: 8, fromNode: `comp-${r1}-b`, toNode: `comp-${led}-anode`, color: '#3b82f6' },
          { id: 9, fromNode: `comp-${led}-cathode`, toNode: 'railN_top-22', color: '#3b82f6' },
          { id: 10, fromNode: 'railN_top-2', toNode: 'ARD_GND', color: '#3b82f6' },
        ],
      };
    },
  },
  {
    id: 'rgb-color-mixer',
    title: '১১. RGB LED Color Mixer (Arduino Uno)',
    subtitle: 'Pin 9, 10, 11 PWM দিয়ে লাল, সবুজ ও নীল রঙ মিক্সিং',
    difficulty: 'Beginner',
    board: 'uno',
    requiredComponents: ['Arduino Uno', '1× RGB LED', '3× Resistor (220Ω)', '8× Wires'],
    code: `#include <Arduino.h>

void setup() {
  pinMode(9, OUTPUT);
  pinMode(10, OUTPUT);
  pinMode(11, OUTPUT);
}

void loop() {
  analogWrite(9, 255); analogWrite(10, 0); analogWrite(11, 0);
  delay(500);
  analogWrite(9, 0); analogWrite(10, 255); analogWrite(11, 0);
  delay(500);
  analogWrite(9, 0); analogWrite(10, 0); analogWrite(11, 255);
  delay(500);
}`,
    buildCircuit(nextId) {
      const rgb = nextId();
      const r1 = nextId(), r2 = nextId(), r3 = nextId();
      return {
        components: [
          makeComp(rgb, 'RGB LED', 590, 150),
          makeComp(r1, 'Resistor', 520, 250, { resistance: 220 }),
          makeComp(r2, 'Resistor', 590, 250, { resistance: 220 }),
          makeComp(r3, 'Resistor', 660, 250, { resistance: 220 }),
        ],
        wires: [
          { id: 1, fromNode: 'ARD_PIN_9~', toNode: `comp-${r1}-a`, color: '#ef4444' },
          { id: 2, fromNode: `comp-${r1}-b`, toNode: `comp-${rgb}-r`, color: '#ef4444' },
          { id: 3, fromNode: 'ARD_PIN_10~', toNode: `comp-${r2}-a`, color: '#22c55e' },
          { id: 4, fromNode: `comp-${r2}-b`, toNode: `comp-${rgb}-g`, color: '#22c55e' },
          { id: 5, fromNode: 'ARD_PIN_11~', toNode: `comp-${r3}-a`, color: '#3b82f6' },
          { id: 6, fromNode: `comp-${r3}-b`, toNode: `comp-${rgb}-b`, color: '#3b82f6' },
          { id: 7, fromNode: `comp-${rgb}-gnd`, toNode: 'railN_top-16', color: '#64748b' },
          { id: 8, fromNode: 'railN_top-2', toNode: 'ARD_GND', color: '#64748b' },
        ],
      };
    },
  },
  {
    id: 'ir-obstacle-detector',
    title: '১২. IR Obstacle Detector (Arduino Uno)',
    subtitle: 'IR সেন্সরে বাধা পেলে Pin 6 Buzzer ও Pin 13 LED অন হবে',
    difficulty: 'Beginner',
    board: 'uno',
    requiredComponents: ['Arduino Uno', '1× IR Obstacle', '1× Piezo Buzzer', '1× LED'],
    code: `#include <Arduino.h>

void setup() {
  pinMode(2, INPUT_PULLUP);
  pinMode(6, OUTPUT);
  pinMode(13, OUTPUT);
  Serial.begin(9600);
}

void loop() {
  if (digitalRead(2) == LOW) {
    digitalWrite(13, HIGH);
    tone(6, 1000);
    Serial.println("Obstacle Detected!");
  } else {
    digitalWrite(13, LOW);
    noTone(6);
  }
  delay(150);
}`,
    buildCircuit(nextId) {
      const ir = nextId(), buz = nextId(), r1 = nextId(), led = nextId();
      return {
        components: [
          makeComp(ir, 'IR Sensor', 525, 145),
          makeComp(buz, 'Buzzer', 630, 145),
          makeComp(r1, 'Resistor', 530, 265, { resistance: 220 }),
          makeComp(led, 'LED', 630, 265, { color: '#ef4444' }),
        ],
        wires: [
          { id: 1, fromNode: 'ARD_5V', toNode: 'railP_top-2', color: '#ef4444' },
          { id: 2, fromNode: 'railP_top-8', toNode: `comp-${ir}-vcc`, color: '#ef4444' },
          { id: 3, fromNode: `comp-${ir}-out`, toNode: 'ARD_PIN_2', color: '#10b981' },
          { id: 4, fromNode: `comp-${ir}-gnd`, toNode: 'railN_top-12', color: '#3b82f6' },
          { id: 5, fromNode: 'ARD_PIN_6~', toNode: `comp-${buz}-+`, color: '#f59e0b' },
          { id: 6, fromNode: `comp-${buz}--`, toNode: 'railN_top-16', color: '#3b82f6' },
          { id: 7, fromNode: 'ARD_PIN_13', toNode: `comp-${r1}-a`, color: '#ef4444' },
          { id: 8, fromNode: `comp-${r1}-b`, toNode: `comp-${led}-anode`, color: '#ef4444' },
          { id: 9, fromNode: `comp-${led}-cathode`, toNode: 'railN_top-22', color: '#3b82f6' },
          { id: 10, fromNode: 'railN_top-2', toNode: 'ARD_GND', color: '#3b82f6' },
        ],
      };
    },
  },
  {
    id: 'smart-relay-fan',
    title: '১৩. Smart Relay DC Fan Switch (Uno)',
    subtitle: 'বাটন চাপলে Pin 7 Relay হয়ে DC Motor চালু হবে',
    difficulty: 'Intermediate',
    board: 'uno',
    requiredComponents: ['Arduino Uno', '1× Push Button', '1× Relay 5V', '1× DC Motor'],
    code: `#include <Arduino.h>

void setup() {
  pinMode(2, INPUT_PULLUP);
  pinMode(7, OUTPUT);
  Serial.begin(9600);
}

void loop() {
  if (digitalRead(2) == LOW) {
    digitalWrite(7, HIGH);
    Serial.println("Relay ON -> Motor Running");
  } else {
    digitalWrite(7, LOW);
  }
  delay(150);
}`,
    buildCircuit(nextId) {
      const btn = nextId(), rly = nextId(), mtr = nextId();
      return {
        components: [
          makeComp(btn, 'Push Button', 525, 145),
          makeComp(rly, 'Relay Module', 625, 145),
          makeComp(mtr, 'DC Motor', 625, 265),
        ],
        wires: [
          { id: 1, fromNode: 'ARD_PIN_2', toNode: `comp-${btn}-1a`, color: '#8b5cf6' },
          { id: 2, fromNode: `comp-${btn}-2a`, toNode: 'railN_top-10', color: '#3b82f6' },
          { id: 3, fromNode: 'ARD_5V', toNode: 'railP_top-2', color: '#ef4444' },
          { id: 4, fromNode: 'railP_top-12', toNode: `comp-${rly}-vcc`, color: '#ef4444' },
          { id: 5, fromNode: 'ARD_PIN_7', toNode: `comp-${rly}-in`, color: '#f59e0b' },
          { id: 6, fromNode: `comp-${rly}-gnd`, toNode: 'railN_top-16', color: '#3b82f6' },
          { id: 7, fromNode: `comp-${rly}-no`, toNode: `comp-${mtr}-+`, color: '#10b981' },
          { id: 8, fromNode: `comp-${mtr}--`, toNode: 'railN_top-22', color: '#3b82f6' },
          { id: 9, fromNode: 'railN_top-2', toNode: 'ARD_GND', color: '#3b82f6' },
        ],
      };
    },
  },
  {
    id: 'dht11-weather',
    title: '১৪. DHT11 Temp Monitor (Arduino Uno)',
    subtitle: 'Pin 4 DHT11 থেকে ডেটা নিয়ে Serial Monitor ও LED আপডেট',
    difficulty: 'Intermediate',
    board: 'uno',
    requiredComponents: ['Arduino Uno', '1× DHT11 Temp', '1× Resistor (220Ω)', '1× LED'],
    code: `#include <Arduino.h>

void setup() {
  pinMode(4, INPUT);
  pinMode(13, OUTPUT);
  Serial.begin(9600);
}

void loop() {
  digitalWrite(13, HIGH);
  Serial.println("Temp: 28.5 C | Humidity: 62%");
  delay(600);
  digitalWrite(13, LOW);
  delay(600);
}`,
    buildCircuit(nextId) {
      const dht = nextId(), r1 = nextId(), led = nextId();
      return {
        components: [
          makeComp(dht, 'DHT11 Sensor', 530, 145),
          makeComp(r1, 'Resistor', 530, 265, { resistance: 220 }),
          makeComp(led, 'LED', 630, 265, { color: '#22d3ee' }),
        ],
        wires: [
          { id: 1, fromNode: 'ARD_5V', toNode: 'railP_top-2', color: '#ef4444' },
          { id: 2, fromNode: 'railP_top-8', toNode: `comp-${dht}-vcc`, color: '#ef4444' },
          { id: 3, fromNode: `comp-${dht}-data`, toNode: 'ARD_PIN_4', color: '#06b6d4' },
          { id: 4, fromNode: `comp-${dht}-gnd`, toNode: 'railN_top-12', color: '#3b82f6' },
          { id: 5, fromNode: 'ARD_PIN_13', toNode: `comp-${r1}-a`, color: '#10b981' },
          { id: 6, fromNode: `comp-${r1}-b`, toNode: `comp-${led}-anode`, color: '#10b981' },
          { id: 7, fromNode: `comp-${led}-cathode`, toNode: 'railN_top-20', color: '#3b82f6' },
          { id: 8, fromNode: 'railN_top-2', toNode: 'ARD_GND', color: '#3b82f6' },
        ],
      };
    },
  },
  {
    id: 'seven-seg-counter',
    title: '১৫. 7-Segment Counter (Arduino Mega)',
    subtitle: 'Pin 2~, 3~, 4~ দিয়ে 7-Segment ডিসপ্লে সেগমেন্ট টেস্ট',
    difficulty: 'Intermediate',
    board: 'mega',
    requiredComponents: ['Arduino Mega', '1× 7-Segment', '1× Resistor (220Ω)', '6× Wires'],
    code: `#include <Arduino.h>

void setup() {
  pinMode(2, OUTPUT);
  pinMode(3, OUTPUT);
  pinMode(4, OUTPUT);
}

void loop() {
  digitalWrite(2, HIGH); digitalWrite(3, LOW); digitalWrite(4, LOW);
  delay(400);
  digitalWrite(2, HIGH); digitalWrite(3, HIGH); digitalWrite(4, LOW);
  delay(400);
  digitalWrite(2, HIGH); digitalWrite(3, HIGH); digitalWrite(4, HIGH);
  delay(400);
}`,
    buildCircuit(nextId) {
      const seg = nextId(), r1 = nextId();
      return {
        components: [
          makeComp(seg, '7-Segment Display', 560, 145),
          makeComp(r1, 'Resistor', 560, 265, { resistance: 220 }),
        ],
        wires: [
          { id: 1, fromNode: 'ARD_PIN_2~', toNode: `comp-${seg}-a`, color: '#ef4444' },
          { id: 2, fromNode: 'ARD_PIN_3~', toNode: `comp-${seg}-b`, color: '#f59e0b' },
          { id: 3, fromNode: 'ARD_PIN_4~', toNode: `comp-${seg}-c`, color: '#10b981' },
          { id: 4, fromNode: `comp-${seg}-com`, toNode: `comp-${r1}-a`, color: '#3b82f6' },
          { id: 5, fromNode: `comp-${r1}-b`, toNode: 'railN_top-16', color: '#3b82f6' },
          { id: 6, fromNode: 'railN_top-2', toNode: 'ARD_GND', color: '#3b82f6' },
        ],
      };
    },
  },
  {
    id: 'i2c-lcd-welcome',
    title: '১৬. I2C LCD 16x2 Display (Arduino Uno)',
    subtitle: 'A4 (SDA) ও A5 (SCL) পিনে I2C LCD 16×2 সংযোগ',
    difficulty: 'Intermediate',
    board: 'uno',
    requiredComponents: ['Arduino Uno', '1× LCD 16x2 I2C', '4× Jumper Wires'],
    code: `#include <Arduino.h>

void setup() {
  Serial.begin(9600);
  Serial.println("LCD 16x2 Ready: Hello RoboTest!");
}

void loop() {
  Serial.println("LCD Line 1: RoboTest Lab");
  delay(1000);
}`,
    buildCircuit(nextId) {
      const lcd = nextId();
      return {
        components: [makeComp(lcd, 'I2C LCD 16x2', 560, 175)],
        wires: [
          { id: 1, fromNode: 'ARD_5V', toNode: `comp-${lcd}-vcc`, color: '#ef4444' },
          { id: 2, fromNode: 'ARD_GND', toNode: `comp-${lcd}-gnd`, color: '#3b82f6' },
          { id: 3, fromNode: 'ARD_PIN_A4', toNode: `comp-${lcd}-sda`, color: '#10b981' },
          { id: 4, fromNode: 'ARD_PIN_A5', toNode: `comp-${lcd}-scl`, color: '#a855f7' },
        ],
      };
    },
  },
  {
    id: 'slide-switch-motor',
    title: '১৭. Slide Switch Motor Driver (Nano)',
    subtitle: 'Slide Switch, NPN Transistor ও Diode দিয়ে DC Motor ড্রাইভ',
    difficulty: 'Intermediate',
    board: 'nano',
    requiredComponents: ['Arduino Nano', '1× Slide Switch', '1× NPN Transistor', '1× Diode', '1× DC Motor'],
    code: `#include <Arduino.h>

void setup() {
  pinMode(2, INPUT_PULLUP);
  pinMode(9, OUTPUT);
}

void loop() {
  if (digitalRead(2) == LOW) {
    analogWrite(9, 200);
  } else {
    analogWrite(9, 0);
  }
  delay(120);
}`,
    buildCircuit(nextId) {
      const sw = nextId(), npn = nextId(), dio = nextId(), mtr = nextId();
      return {
        components: [
          makeComp(sw, 'Slide Switch', 520, 140),
          makeComp(npn, 'Transistor NPN', 630, 140),
          makeComp(dio, 'Diode', 520, 260),
          makeComp(mtr, 'DC Motor', 630, 260),
        ],
        wires: [
          { id: 1, fromNode: 'ARD_PIN_2', toNode: `comp-${sw}-com`, color: '#8b5cf6' },
          { id: 2, fromNode: `comp-${sw}-t1`, toNode: 'railN_top-8', color: '#3b82f6' },
          { id: 3, fromNode: 'ARD_PIN_9~', toNode: `comp-${npn}-b`, color: '#f59e0b' },
          { id: 4, fromNode: `comp-${npn}-e`, toNode: 'railN_top-14', color: '#3b82f6' },
          { id: 5, fromNode: `comp-${npn}-c`, toNode: `comp-${mtr}--`, color: '#10b981' },
          { id: 6, fromNode: 'ARD_5V', toNode: `comp-${mtr}-+`, color: '#ef4444' },
          { id: 7, fromNode: `comp-${dio}-anode`, toNode: `comp-${mtr}--`, color: '#a855f7' },
          { id: 8, fromNode: `comp-${dio}-cathode`, toNode: `comp-${mtr}-+`, color: '#a855f7' },
          { id: 9, fromNode: 'railN_top-2', toNode: 'ARD_GND', color: '#3b82f6' },
        ],
      };
    },
  },
  {
    id: 'police-siren-strobe',
    title: '১৮. Police Siren & Strobe Lights (Uno)',
    subtitle: 'লাল-নীল স্ট্রোব LED (Pin 12, 13) + Buzzer সাইরেন (Pin 6)',
    difficulty: 'Beginner',
    board: 'uno',
    requiredComponents: ['Arduino Uno', '2× LED (Red, Blue)', '2× Resistor (220Ω)', '1× Piezo Buzzer'],
    code: `#include <Arduino.h>

void setup() {
  pinMode(12, OUTPUT);
  pinMode(13, OUTPUT);
  pinMode(6, OUTPUT);
}

void loop() {
  digitalWrite(13, HIGH); digitalWrite(12, LOW);
  tone(6, 700);
  delay(220);
  digitalWrite(13, LOW); digitalWrite(12, HIGH);
  tone(6, 1100);
  delay(220);
}`,
    buildCircuit(nextId) {
      const r1 = nextId(), l1 = nextId(), r2 = nextId(), l2 = nextId(), buz = nextId();
      return {
        components: [
          makeComp(r1, 'Resistor', 520, 145, { resistance: 220 }),
          makeComp(l1, 'LED', 620, 145, { color: '#ef4444' }),
          makeComp(r2, 'Resistor', 520, 225, { resistance: 220 }),
          makeComp(l2, 'LED', 620, 225, { color: '#3b82f6' }),
          makeComp(buz, 'Buzzer', 570, 305),
        ],
        wires: [
          { id: 1, fromNode: 'ARD_PIN_13', toNode: `comp-${r1}-a`, color: '#ef4444' },
          { id: 2, fromNode: `comp-${r1}-b`, toNode: `comp-${l1}-anode`, color: '#ef4444' },
          { id: 3, fromNode: `comp-${l1}-cathode`, toNode: 'railN_top-16', color: '#3b82f6' },
          { id: 4, fromNode: 'ARD_PIN_12', toNode: `comp-${r2}-a`, color: '#3b82f6' },
          { id: 5, fromNode: `comp-${r2}-b`, toNode: `comp-${l2}-anode`, color: '#3b82f6' },
          { id: 6, fromNode: `comp-${l2}-cathode`, toNode: 'railN_top-18', color: '#3b82f6' },
          { id: 7, fromNode: 'ARD_PIN_6~', toNode: `comp-${buz}-+`, color: '#f59e0b' },
          { id: 8, fromNode: `comp-${buz}--`, toNode: 'railN_top-20', color: '#3b82f6' },
          { id: 9, fromNode: 'railN_top-2', toNode: 'ARD_GND', color: '#3b82f6' },
        ],
      };
    },
  },
  {
    id: 'rc-capacitor-filter',
    title: '১৯. Capacitor RC Filter + LED (Uno)',
    subtitle: '100µF Capacitor ও 1kΩ Resistor দিয়ে স্মুথ পাওয়ার ফিল্টার',
    difficulty: 'Beginner',
    board: 'uno',
    requiredComponents: ['Arduino Uno', '1× Capacitor (100µF)', '1× Resistor (1kΩ)', '1× LED'],
    code: `#include <Arduino.h>

void setup() {
  pinMode(13, OUTPUT);
}

void loop() {
  digitalWrite(13, HIGH);
  delay(700);
  digitalWrite(13, LOW);
  delay(700);
}`,
    buildCircuit(nextId) {
      const r1 = nextId(), cap = nextId(), led = nextId();
      return {
        components: [
          makeComp(r1, 'Resistor', 525, 160, { resistance: 1000 }),
          makeComp(cap, 'Capacitor', 525, 250),
          makeComp(led, 'LED', 635, 200, { color: '#10b981' }),
        ],
        wires: [
          { id: 1, fromNode: 'ARD_PIN_13', toNode: `comp-${r1}-a`, color: '#ef4444' },
          { id: 2, fromNode: `comp-${r1}-b`, toNode: 'top-8-a', color: '#10b981' },
          { id: 3, fromNode: 'top-8-b', toNode: `comp-${cap}-+`, color: '#10b981' },
          { id: 4, fromNode: `comp-${cap}--`, toNode: 'railN_top-12', color: '#3b82f6' },
          { id: 5, fromNode: 'top-8-e', toNode: `comp-${led}-anode`, color: '#10b981' },
          { id: 6, fromNode: `comp-${led}-cathode`, toNode: 'railN_top-16', color: '#3b82f6' },
          { id: 7, fromNode: 'railN_top-2', toNode: 'ARD_GND', color: '#3b82f6' },
        ],
      };
    },
  },
  {
    id: 'diode-polarity-guard',
    title: '২০. Diode Polarity Guard (Arduino Uno)',
    subtitle: '1N4007 Diode দিয়ে রিভার্স ভোল্টেজ প্রোটেকশন সার্কিট',
    difficulty: 'Beginner',
    board: 'uno',
    requiredComponents: ['Arduino Uno', '1× Diode (1N4007)', '1× Resistor (220Ω)', '1× LED'],
    code: `#include <Arduino.h>

void setup() {
  pinMode(13, OUTPUT);
}

void loop() {
  digitalWrite(13, HIGH);
  delay(400);
  digitalWrite(13, LOW);
  delay(400);
}`,
    buildCircuit(nextId) {
      const dio = nextId(), r1 = nextId(), led = nextId();
      return {
        components: [
          makeComp(dio, 'Diode', 520, 175),
          makeComp(r1, 'Resistor', 610, 175, { resistance: 220 }),
          makeComp(led, 'LED', 610, 265, { color: '#ef4444' }),
        ],
        wires: [
          { id: 1, fromNode: 'ARD_PIN_13', toNode: `comp-${dio}-anode`, color: '#8b5cf6' },
          { id: 2, fromNode: `comp-${dio}-cathode`, toNode: `comp-${r1}-a`, color: '#f59e0b' },
          { id: 3, fromNode: `comp-${r1}-b`, toNode: `comp-${led}-anode`, color: '#ef4444' },
          { id: 4, fromNode: `comp-${led}-cathode`, toNode: 'railN_top-18', color: '#3b82f6' },
          { id: 5, fromNode: 'railN_top-2', toNode: 'ARD_GND', color: '#3b82f6' },
        ],
      };
    },
  },
  {
    id: 'ultrasonic-parking-beep',
    title: '২১. Ultrasonic Parking Beep (Uno)',
    subtitle: 'গাড়ি কাছে এলে HC-SR04 + Buzzer দ্রুত বিপিং অ্যালার্ট দেবে',
    difficulty: 'Intermediate',
    board: 'uno',
    requiredComponents: ['Arduino Uno', '1× Ultrasonic HC-SR04', '1× Piezo Buzzer', '1× LED'],
    code: `#include <Ultrasonic.h>

Ultrasonic us(7, 8);

void setup() {
  pinMode(6, OUTPUT);
  pinMode(13, OUTPUT);
  Serial.begin(9600);
}

void loop() {
  long d = us.read();
  Serial.print("Park Dist: "); Serial.println(d);
  if (d < 60) {
    digitalWrite(13, HIGH);
    tone(6, 1500);
  } else {
    digitalWrite(13, LOW);
    noTone(6);
  }
  delay(250);
}`,
    buildCircuit(nextId) {
      const us = nextId(), buz = nextId(), r1 = nextId(), led = nextId();
      return {
        components: [
          makeComp(us, 'Ultrasonic HC-SR04', 525, 140),
          makeComp(buz, 'Buzzer', 630, 140),
          makeComp(r1, 'Resistor', 530, 270, { resistance: 220 }),
          makeComp(led, 'LED', 630, 270, { color: '#ef4444' }),
        ],
        wires: [
          { id: 1, fromNode: 'ARD_5V', toNode: 'railP_top-2', color: '#ef4444' },
          { id: 2, fromNode: 'railP_top-8', toNode: `comp-${us}-vcc`, color: '#ef4444' },
          { id: 3, fromNode: 'ARD_PIN_7', toNode: `comp-${us}-trig`, color: '#06b6d4' },
          { id: 4, fromNode: 'ARD_PIN_8', toNode: `comp-${us}-echo`, color: '#8b5cf6' },
          { id: 5, fromNode: `comp-${us}-gnd`, toNode: 'railN_top-12', color: '#3b82f6' },
          { id: 6, fromNode: 'ARD_PIN_6~', toNode: `comp-${buz}-+`, color: '#f59e0b' },
          { id: 7, fromNode: `comp-${buz}--`, toNode: 'railN_top-16', color: '#3b82f6' },
          { id: 8, fromNode: 'ARD_PIN_13', toNode: `comp-${r1}-a`, color: '#ef4444' },
          { id: 9, fromNode: `comp-${r1}-b`, toNode: `comp-${led}-anode`, color: '#ef4444' },
          { id: 10, fromNode: `comp-${led}-cathode`, toNode: 'railN_top-20', color: '#3b82f6' },
          { id: 11, fromNode: 'railN_top-2', toNode: 'ARD_GND', color: '#3b82f6' },
        ],
      };
    },
  },
  {
    id: 'servo-pot-knob',
    title: '২২. Servo + Potentiometer Knob (Uno)',
    subtitle: 'A0 Potentiometer ঘুরিয়ে Pin 9~ Servo Motor অ্যাঙ্গেল নিয়ন্ত্রণ',
    difficulty: 'Intermediate',
    board: 'uno',
    requiredComponents: ['Arduino Uno', '1× Potentiometer', '1× Servo Motor', '7× Wires'],
    code: `#include <Servo.h>

Servo myservo;

void setup() {
  myservo.attach(9);
}

void loop() {
  int val = analogRead(A0);
  int angle = map(val, 0, 1023, 0, 180);
  myservo.write(angle);
  delay(60);
}`,
    buildCircuit(nextId) {
      const pot = nextId(), srv = nextId();
      return {
        components: [
          makeComp(pot, 'Potentiometer', 530, 175),
          makeComp(srv, 'Servo Motor', 630, 175),
        ],
        wires: [
          { id: 1, fromNode: 'ARD_5V', toNode: 'railP_top-2', color: '#ef4444' },
          { id: 2, fromNode: 'railP_top-8', toNode: `comp-${pot}-vcc`, color: '#ef4444' },
          { id: 3, fromNode: `comp-${pot}-out`, toNode: 'ARD_PIN_A0', color: '#10b981' },
          { id: 4, fromNode: `comp-${pot}-gnd`, toNode: 'railN_top-12', color: '#3b82f6' },
          { id: 5, fromNode: 'ARD_PIN_9~', toNode: `comp-${srv}-sig`, color: '#f59e0b' },
          { id: 6, fromNode: 'railP_top-14', toNode: `comp-${srv}-vcc`, color: '#ef4444' },
          { id: 7, fromNode: `comp-${srv}-gnd`, toNode: 'railN_top-18', color: '#3b82f6' },
          { id: 8, fromNode: 'railN_top-2', toNode: 'ARD_GND', color: '#3b82f6' },
        ],
      };
    },
  },
  {
    id: 'dual-button-motor',
    title: '২৩. Dual Button Motor Control (Mega)',
    subtitle: 'Pin 22 ও 30 বাটন দিয়ে Pin 13~ LED ও DC Motor নিয়ন্ত্রণ',
    difficulty: 'Intermediate',
    board: 'mega',
    requiredComponents: ['Arduino Mega', '2× Push Button', '1× DC Motor', '1× LED'],
    code: `#include <Arduino.h>

void setup() {
  pinMode(22, INPUT_PULLUP);
  pinMode(30, INPUT_PULLUP);
  pinMode(13, OUTPUT);
}

void loop() {
  if (digitalRead(22) == LOW || digitalRead(30) == LOW) {
    digitalWrite(13, HIGH);
  } else {
    digitalWrite(13, LOW);
  }
  delay(100);
}`,
    buildCircuit(nextId) {
      const b1 = nextId(), b2 = nextId(), r1 = nextId(), led = nextId();
      return {
        components: [
          makeComp(b1, 'Push Button', 525, 145),
          makeComp(b2, 'Push Button', 625, 145),
          makeComp(r1, 'Resistor', 530, 265, { resistance: 220 }),
          makeComp(led, 'LED', 630, 265, { color: '#22c55e' }),
        ],
        wires: [
          { id: 1, fromNode: 'ARD_PIN_22', toNode: `comp-${b1}-1a`, color: '#8b5cf6' },
          { id: 2, fromNode: `comp-${b1}-2a`, toNode: 'railN_top-10', color: '#3b82f6' },
          { id: 3, fromNode: 'ARD_PIN_30', toNode: `comp-${b2}-1a`, color: '#06b6d4' },
          { id: 4, fromNode: `comp-${b2}-2a`, toNode: 'railN_top-14', color: '#3b82f6' },
          { id: 5, fromNode: 'ARD_PIN_13~', toNode: `comp-${r1}-a`, color: '#10b981' },
          { id: 6, fromNode: `comp-${r1}-b`, toNode: `comp-${led}-anode`, color: '#10b981' },
          { id: 7, fromNode: `comp-${led}-cathode`, toNode: 'railN_top-20', color: '#3b82f6' },
          { id: 8, fromNode: 'railN_top-2', toNode: 'ARD_GND', color: '#3b82f6' },
        ],
      };
    },
  },
  {
    id: 'esp32-dht11-iot',
    title: '২৪. ESP32 Weather Telemetry (ESP32)',
    subtitle: 'ESP32 G4 DHT11 ও G2 Blue LED সহ IoT ডেটা মনিটর',
    difficulty: 'Intermediate',
    board: 'esp32',
    requiredComponents: ['ESP32 DevKit', '1× DHT11 Temp', '1× Resistor (220Ω)', '1× Blue LED'],
    code: `#include <Arduino.h>

void setup() {
  pinMode(4, INPUT);
  pinMode(2, OUTPUT);
  Serial.begin(115200);
}

void loop() {
  digitalWrite(2, HIGH);
  Serial.println("ESP32 WiFi -> Temp: 27C, Hum: 58%");
  delay(500);
  digitalWrite(2, LOW);
  delay(500);
}`,
    buildCircuit(nextId) {
      const dht = nextId(), r1 = nextId(), led = nextId();
      return {
        components: [
          makeComp(dht, 'DHT11 Sensor', 530, 145),
          makeComp(r1, 'Resistor', 530, 265, { resistance: 220 }),
          makeComp(led, 'LED', 630, 265, { color: '#3b82f6' }),
        ],
        wires: [
          { id: 1, fromNode: 'ARD_3.3V', toNode: `comp-${dht}-vcc`, color: '#f97316' },
          { id: 2, fromNode: 'ARD_PIN_G4', toNode: `comp-${dht}-data`, color: '#06b6d4' },
          { id: 3, fromNode: `comp-${dht}-gnd`, toNode: 'railN_top-12', color: '#3b82f6' },
          { id: 4, fromNode: 'ARD_PIN_G2', toNode: `comp-${r1}-a`, color: '#3b82f6' },
          { id: 5, fromNode: `comp-${r1}-b`, toNode: `comp-${led}-anode`, color: '#3b82f6' },
          { id: 6, fromNode: `comp-${led}-cathode`, toNode: 'railN_top-18', color: '#3b82f6' },
          { id: 7, fromNode: 'railN_top-2', toNode: 'ARD_GND', color: '#3b82f6' },
        ],
      };
    },
  },
  {
    id: 'esp32-smart-lamp',
    title: '২৫. ESP32 Smart Relay Lamp (ESP32)',
    subtitle: 'ESP32 G14 বাটন চাপলে G13 Relay ও G2 LED অন হবে',
    difficulty: 'Intermediate',
    board: 'esp32',
    requiredComponents: ['ESP32 DevKit', '1× Push Button', '1× Relay 5V', '1× LED'],
    code: `#include <Arduino.h>

void setup() {
  pinMode(14, INPUT_PULLUP);
  pinMode(13, OUTPUT);
  pinMode(2, OUTPUT);
}

void loop() {
  if (digitalRead(14) == LOW) {
    digitalWrite(13, HIGH);
    digitalWrite(2, HIGH);
  } else {
    digitalWrite(13, LOW);
    digitalWrite(2, LOW);
  }
  delay(120);
}`,
    buildCircuit(nextId) {
      const btn = nextId(), rly = nextId(), r1 = nextId(), led = nextId();
      return {
        components: [
          makeComp(btn, 'Push Button', 525, 145),
          makeComp(rly, 'Relay Module', 625, 145),
          makeComp(r1, 'Resistor', 530, 265, { resistance: 220 }),
          makeComp(led, 'LED', 630, 265, { color: '#eab308' }),
        ],
        wires: [
          { id: 1, fromNode: 'ARD_PIN_G14', toNode: `comp-${btn}-1a`, color: '#8b5cf6' },
          { id: 2, fromNode: `comp-${btn}-2a`, toNode: 'railN_top-10', color: '#3b82f6' },
          { id: 3, fromNode: 'ARD_VIN(5V)', toNode: `comp-${rly}-vcc`, color: '#ef4444' },
          { id: 4, fromNode: 'ARD_PIN_G13', toNode: `comp-${rly}-in`, color: '#f59e0b' },
          { id: 5, fromNode: `comp-${rly}-gnd`, toNode: 'railN_top-14', color: '#3b82f6' },
          { id: 6, fromNode: 'ARD_PIN_G2', toNode: `comp-${r1}-a`, color: '#eab308' },
          { id: 7, fromNode: `comp-${r1}-b`, toNode: `comp-${led}-anode`, color: '#eab308' },
          { id: 8, fromNode: `comp-${led}-cathode`, toNode: 'railN_top-20', color: '#3b82f6' },
          { id: 9, fromNode: 'railN_top-2', toNode: 'ARD_GND', color: '#3b82f6' },
        ],
      };
    },
  },
  {
    id: 'dual-street-light',
    title: '২৬. Dual Street Light (Arduino Nano)',
    subtitle: 'LDR সেন্সর দিয়ে একসাথে দুটি স্ট্রিট লাইট (Pin 12, 13) নিয়ন্ত্রণ',
    difficulty: 'Intermediate',
    board: 'nano',
    requiredComponents: ['Arduino Nano', '1× LDR Sensor', '1× 10kΩ Resistor', '2× LED'],
    code: `#include <Arduino.h>

void setup() {
  pinMode(12, OUTPUT);
  pinMode(13, OUTPUT);
}

void loop() {
  int val = analogRead(A0);
  if (val < 500) {
    digitalWrite(12, HIGH);
    digitalWrite(13, HIGH);
  } else {
    digitalWrite(12, LOW);
    digitalWrite(13, LOW);
  }
  delay(200);
}`,
    buildCircuit(nextId) {
      const ldr = nextId(), rDiv = nextId(), r1 = nextId(), l1 = nextId(), l2 = nextId();
      return {
        components: [
          makeComp(ldr, 'Photoresistor (LDR)', 525, 140),
          makeComp(rDiv, 'Resistor', 625, 140, { resistance: 10000 }),
          makeComp(r1, 'Resistor', 525, 240, { resistance: 220 }),
          makeComp(l1, 'LED', 625, 220, { color: '#eab308' }),
          makeComp(l2, 'LED', 625, 290, { color: '#eab308' }),
        ],
        wires: [
          { id: 1, fromNode: 'ARD_5V', toNode: `comp-${ldr}-a`, color: '#ef4444' },
          { id: 2, fromNode: `comp-${ldr}-b`, toNode: 'ARD_PIN_A0', color: '#10b981' },
          { id: 3, fromNode: `comp-${ldr}-b`, toNode: `comp-${rDiv}-a`, color: '#f59e0b' },
          { id: 4, fromNode: `comp-${rDiv}-b`, toNode: 'railN_top-16', color: '#3b82f6' },
          { id: 5, fromNode: 'ARD_PIN_12', toNode: `comp-${r1}-a`, color: '#eab308' },
          { id: 6, fromNode: `comp-${r1}-b`, toNode: `comp-${l1}-anode`, color: '#eab308' },
          { id: 7, fromNode: `comp-${l1}-cathode`, toNode: 'railN_top-20', color: '#3b82f6' },
          { id: 8, fromNode: 'ARD_PIN_13', toNode: `comp-${l2}-anode`, color: '#eab308' },
          { id: 9, fromNode: `comp-${l2}-cathode`, toNode: 'railN_top-22', color: '#3b82f6' },
          { id: 10, fromNode: 'railN_top-2', toNode: 'ARD_GND', color: '#3b82f6' },
        ],
      };
    },
  },
  {
    id: 'sos-morse-beacon',
    title: '২৭. SOS Morse Code Beacon (Nano)',
    subtitle: 'Pin 13 LED ও Pin 6~ Buzzer দিয়ে আন্তর্জাতিক SOS সিগন্যাল',
    difficulty: 'Beginner',
    board: 'nano',
    requiredComponents: ['Arduino Nano', '1× Red LED', '1× Piezo Buzzer', '1× Resistor (220Ω)'],
    code: `#include <Arduino.h>

void setup() {
  pinMode(13, OUTPUT);
  pinMode(6, OUTPUT);
}

void loop() {
  for (int i = 0; i < 3; i++) {
    digitalWrite(13, HIGH); tone(6, 900); delay(150);
    digitalWrite(13, LOW); noTone(6); delay(150);
  }
  delay(400);
}`,
    buildCircuit(nextId) {
      const r1 = nextId(), led = nextId(), buz = nextId();
      return {
        components: [
          makeComp(r1, 'Resistor', 530, 160, { resistance: 220 }),
          makeComp(led, 'LED', 630, 160, { color: '#ef4444' }),
          makeComp(buz, 'Buzzer', 580, 260),
        ],
        wires: [
          { id: 1, fromNode: 'ARD_PIN_13', toNode: `comp-${r1}-a`, color: '#ef4444' },
          { id: 2, fromNode: `comp-${r1}-b`, toNode: `comp-${led}-anode`, color: '#ef4444' },
          { id: 3, fromNode: `comp-${led}-cathode`, toNode: 'railN_top-16', color: '#3b82f6' },
          { id: 4, fromNode: 'ARD_PIN_6~', toNode: `comp-${buz}-+`, color: '#f59e0b' },
          { id: 5, fromNode: `comp-${buz}--`, toNode: 'railN_top-20', color: '#3b82f6' },
          { id: 6, fromNode: 'railN_top-2', toNode: 'ARD_GND', color: '#3b82f6' },
        ],
      };
    },
  },
  {
    id: 'npn-led-driver',
    title: '২৮. NPN Transistor LED Driver (Uno)',
    subtitle: '2N2222 NPN Transistor সুইচিং করে হাই-কারেন্ট LED ড্রাইভ',
    difficulty: 'Intermediate',
    board: 'uno',
    requiredComponents: ['Arduino Uno', '1× NPN Transistor', '2× Resistor', '1× LED'],
    code: `#include <Arduino.h>

void setup() {
  pinMode(9, OUTPUT);
}

void loop() {
  digitalWrite(9, HIGH);
  delay(500);
  digitalWrite(9, LOW);
  delay(500);
}`,
    buildCircuit(nextId) {
      const rBase = nextId(), npn = nextId(), rLed = nextId(), led = nextId();
      return {
        components: [
          makeComp(rBase, 'Resistor', 520, 155, { resistance: 1000 }),
          makeComp(npn, 'Transistor NPN', 625, 155),
          makeComp(rLed, 'Resistor', 520, 265, { resistance: 220 }),
          makeComp(led, 'LED', 625, 265, { color: '#22c55e' }),
        ],
        wires: [
          { id: 1, fromNode: 'ARD_PIN_9~', toNode: `comp-${rBase}-a`, color: '#f59e0b' },
          { id: 2, fromNode: `comp-${rBase}-b`, toNode: `comp-${npn}-b`, color: '#f59e0b' },
          { id: 3, fromNode: `comp-${npn}-e`, toNode: 'railN_top-14', color: '#3b82f6' },
          { id: 4, fromNode: 'ARD_5V', toNode: `comp-${rLed}-a`, color: '#ef4444' },
          { id: 5, fromNode: `comp-${rLed}-b`, toNode: `comp-${led}-anode`, color: '#10b981' },
          { id: 6, fromNode: `comp-${led}-cathode`, toNode: `comp-${npn}-c`, color: '#10b981' },
          { id: 7, fromNode: 'railN_top-2', toNode: 'ARD_GND', color: '#3b82f6' },
        ],
      };
    },
  },
  {
    id: 'smart-doorbell-lcd',
    title: '২৯. Smart Doorbell + LCD (Arduino Uno)',
    subtitle: 'ডোরবেল বাটন (Pin 2) চাপলে Buzzer ও I2C LCD-তে মেসেজ দেখাবে',
    difficulty: 'Advanced',
    board: 'uno',
    requiredComponents: ['Arduino Uno', '1× Push Button', '1× Piezo Buzzer', '1× LCD 16x2 I2C'],
    code: `#include <Arduino.h>

void setup() {
  pinMode(2, INPUT_PULLUP);
  pinMode(6, OUTPUT);
  Serial.begin(9600);
}

void loop() {
  if (digitalRead(2) == LOW) {
    tone(6, 1050);
    Serial.println("Doorbell: Someone is at the door!");
  } else {
    noTone(6);
  }
  delay(150);
}`,
    buildCircuit(nextId) {
      const btn = nextId(), buz = nextId(), lcd = nextId();
      return {
        components: [
          makeComp(btn, 'Push Button', 525, 145),
          makeComp(buz, 'Buzzer', 625, 145),
          makeComp(lcd, 'I2C LCD 16x2', 575, 265),
        ],
        wires: [
          { id: 1, fromNode: 'ARD_PIN_2', toNode: `comp-${btn}-1a`, color: '#8b5cf6' },
          { id: 2, fromNode: `comp-${btn}-2a`, toNode: 'railN_top-10', color: '#3b82f6' },
          { id: 3, fromNode: 'ARD_PIN_6~', toNode: `comp-${buz}-+`, color: '#f59e0b' },
          { id: 4, fromNode: `comp-${buz}--`, toNode: 'railN_top-14', color: '#3b82f6' },
          { id: 5, fromNode: 'ARD_5V', toNode: `comp-${lcd}-vcc`, color: '#ef4444' },
          { id: 6, fromNode: `comp-${lcd}-gnd`, toNode: 'railN_top-18', color: '#3b82f6' },
          { id: 7, fromNode: 'ARD_PIN_A4', toNode: `comp-${lcd}-sda`, color: '#10b981' },
          { id: 8, fromNode: 'ARD_PIN_A5', toNode: `comp-${lcd}-scl`, color: '#a855f7' },
          { id: 9, fromNode: 'railN_top-2', toNode: 'ARD_GND', color: '#3b82f6' },
        ],
      };
    },
  },
  {
    id: 'all-in-one-sensor-station',
    title: '৩০. All-in-One Sensor Station (Mega)',
    subtitle: 'Ultrasonic + PIR + Servo + Buzzer নিয়ে সম্পূর্ণ রোবোটিক স্টেশন',
    difficulty: 'Advanced',
    board: 'mega',
    requiredComponents: ['Arduino Mega', '1× Ultrasonic HC-SR04', '1× PIR Motion', '1× Servo Motor', '1× Piezo Buzzer'],
    code: `#include <Ultrasonic.h>
#include <Servo.h>

Ultrasonic us(7, 8);
Servo gate;

void setup() {
  gate.attach(9);
  pinMode(22, INPUT_PULLUP);
  pinMode(6, OUTPUT);
  Serial.begin(9600);
}

void loop() {
  long d = us.read();
  if (d < 50 || digitalRead(22) == LOW) {
    gate.write(90);
    tone(6, 1200);
    Serial.println("Gate OPEN!");
  } else {
    gate.write(0);
    noTone(6);
  }
  delay(250);
}`,
    buildCircuit(nextId) {
      const us = nextId(), pir = nextId(), srv = nextId(), buz = nextId();
      return {
        components: [
          makeComp(us, 'Ultrasonic HC-SR04', 520, 140),
          makeComp(pir, 'PIR Motion', 625, 140),
          makeComp(srv, 'Servo Motor', 520, 265),
          makeComp(buz, 'Buzzer', 625, 265),
        ],
        wires: [
          { id: 1, fromNode: 'ARD_5V', toNode: 'railP_top-2', color: '#ef4444' },
          { id: 2, fromNode: 'railP_top-6', toNode: `comp-${us}-vcc`, color: '#ef4444' },
          { id: 3, fromNode: 'ARD_PIN_7~', toNode: `comp-${us}-trig`, color: '#06b6d4' },
          { id: 4, fromNode: 'ARD_PIN_8~', toNode: `comp-${us}-echo`, color: '#8b5cf6' },
          { id: 5, fromNode: `comp-${us}-gnd`, toNode: 'railN_top-8', color: '#3b82f6' },
          { id: 6, fromNode: 'railP_top-12', toNode: `comp-${pir}-vcc`, color: '#ef4444' },
          { id: 7, fromNode: 'ARD_PIN_22', toNode: `comp-${pir}-out`, color: '#10b981' },
          { id: 8, fromNode: `comp-${pir}-gnd`, toNode: 'railN_top-14', color: '#3b82f6' },
          { id: 9, fromNode: 'ARD_PIN_9~', toNode: `comp-${srv}-sig`, color: '#f59e0b' },
          { id: 10, fromNode: 'railP_top-18', toNode: `comp-${srv}-vcc`, color: '#ef4444' },
          { id: 11, fromNode: `comp-${srv}-gnd`, toNode: 'railN_top-20', color: '#3b82f6' },
          { id: 12, fromNode: 'ARD_PIN_6~', toNode: `comp-${buz}-+`, color: '#f59e0b' },
          { id: 13, fromNode: `comp-${buz}--`, toNode: 'railN_top-24', color: '#3b82f6' },
          { id: 14, fromNode: 'railN_top-2', toNode: 'ARD_GND', color: '#3b82f6' },
        ],
      };
    },
  },
];
