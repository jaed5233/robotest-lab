export const EXAMPLES = {
  'LED Blink': {
    title: '১. LED Blink (পিন 13)',
    subtitle: 'LED পিন ১৩-এ প্রতি ৫০০ms পর পর ব্লিংক করবে',
    code: `#include <Arduino.h>

void setup() {
  pinMode(13, OUTPUT);
}

void loop() {
  digitalWrite(13, HIGH);
  delay(500);
  digitalWrite(13, LOW);
  delay(500);
}`
  },

  'Button + LED': {
    title: '২. Button + LED',
    subtitle: 'বাটন চাপলে LED জ্বলবে এবং Serial Monitor-এ দেখাবে',
    code: `#include <Arduino.h>

const int buttonPin = 2;
const int ledPin = 13;

void setup() {
  pinMode(buttonPin, INPUT_PULLUP);
  pinMode(ledPin, OUTPUT);
  Serial.begin(9600);
}

void loop() {
  int pressed = digitalRead(buttonPin);
  if (pressed == LOW) {
    digitalWrite(ledPin, HIGH);
    Serial.println("Button Pressed -> LED ON");
  } else {
    digitalWrite(ledPin, LOW);
  }
  delay(120);
}`
  },

  'Ultrasonic Sensor': {
    title: '৩. Ultrasonic Sensor (HC-SR04)',
    subtitle: 'দূরত্ব পরিমাপ (১০–২০০ সেমি), LED ম্যাপিং ও Serial আউটপুট',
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
  Serial.print(" cm | LED PWM: ");
  Serial.println(brightness);
  delay(400);
}`
  },

  'Servo Motor': {
    title: '৪. Servo Motor (0–180°)',
    subtitle: '০° থেকে ১৮০° কোণে স্মুথ রোটেশন',
    code: `#include <Servo.h>

Servo myservo;

void setup() {
  myservo.attach(9);
}

void loop() {
  for (int pos = 0; pos <= 180; pos += 10) {
    myservo.write(pos);
    delay(60);
  }
  for (int pos = 180; pos >= 0; pos -= 10) {
    myservo.write(pos);
    delay(60);
  }
}`
  },

  'Traffic Light': {
    title: '৫. Traffic Light',
    subtitle: 'লাল, সবুজ এবং হলুদ ৩টি LED ট্রাফিক সিগন্যাল',
    code: `#include <Arduino.h>

int redPin = 2;
int yellowPin = 3;
int greenPin = 4;

void setup() {
  pinMode(redPin, OUTPUT);
  pinMode(yellowPin, OUTPUT);
  pinMode(greenPin, OUTPUT);
}

void loop() {
  digitalWrite(redPin, HIGH);
  delay(1000);
  digitalWrite(redPin, LOW);

  digitalWrite(greenPin, HIGH);
  delay(1000);
  digitalWrite(greenPin, LOW);

  digitalWrite(yellowPin, HIGH);
  delay(500);
  digitalWrite(yellowPin, LOW);
}`
  },

  'Potentiometer + Buzzer': {
    title: '৬. Potentiometer + Buzzer',
    subtitle: 'অ্যানালগ ভ্যালু (A0) অনুযায়ী Buzzer ফ্রিকোয়েন্সি পরিবর্তন',
    code: `#include <Arduino.h>

const int potPin = A0;
const int buzzerPin = 6;

void setup() {
  pinMode(potPin, INPUT);
  pinMode(buzzerPin, OUTPUT);
  Serial.begin(9600);
}

void loop() {
  int val = analogRead(potPin);
  int freq = map(val, 0, 1023, 200, 1200);
  tone(buzzerPin, freq);
  Serial.print("Pot: ");
  Serial.print(val);
  Serial.print(" -> Freq: ");
  Serial.println(freq);
  delay(250);
}`
  },

  'Multi-LED Chaser': {
    title: '৭. Multi-LED Chaser',
    subtitle: '৪টি LED ক্রমে চেইসার প্যাটার্নে জ্বলবে',
    code: `#include <Arduino.h>

const int leds[] = {2, 3, 4, 5};
const int count = 4;
int speed = 150;

void setup() {
  for (int i = 0; i < count; i++) {
    pinMode(leds[i], OUTPUT);
  }
  Serial.begin(9600);
}

void loop() {
  for (int i = 0; i < count; i++) {
    digitalWrite(leds[i], HIGH);
    delay(speed);
    digitalWrite(leds[i], LOW);
    Serial.print("LED ");
    Serial.print(i + 1);
    Serial.println(" ON");
  }
  for (int i = count - 2; i > 0; i--) {
    digitalWrite(leds[i], HIGH);
    delay(speed);
    digitalWrite(leds[i], LOW);
  }
}`
  },

  'Button Counter': {
    title: '৮. Button Counter',
    subtitle: 'বাটন চাপলে সংখ্যা গণনা করে Serial-এ দেখাবে',
    code: `#include <Arduino.h>

const int buttonPin = 2;
const int ledPin = 13;
int count = 0;
int lastState = HIGH;

void setup() {
  pinMode(buttonPin, INPUT_PULLUP);
  pinMode(ledPin, OUTPUT);
  Serial.begin(9600);
  Serial.println("Button Counter Ready");
}

void loop() {
  int state = digitalRead(buttonPin);
  if (lastState == HIGH && state == LOW) {
    count++;
    digitalWrite(ledPin, HIGH);
    Serial.print("Count: ");
    Serial.println(count);
    delay(50);
  }
  if (state == HIGH) {
    digitalWrite(ledPin, LOW);
  }
  lastState = state;
  delay(20);
}`
  }
};
