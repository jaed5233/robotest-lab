# RoboTest Lab 🤖

বাংলায় Arduino ও রোবোটিক্স শেখার ওয়েবসাইট — আসল হার্ডওয়্যারে লাগানোর আগেই কোড ও সার্কিট ঠিক আছে কিনা পরীক্ষা করুন।

**লাইভ সাইট:** https://robotest.jaedsync.xyz

## কী কী আছে

- **কোড চেকার (Code Checker)** — setup()/loop(), pinMode, ভুল পিন, লাইব্রেরি include ইত্যাদি বাংলায় ভুল ধরিয়ে দেয়
- **সার্কিট বিল্ডার (Circuit Builder)** — ব্রেডবোর্ডে কম্পোনেন্ট বসিয়ে তার (Wire) জোড়া দিন, ১১১টি কম্পোনেন্ট/IC (সার্চ ও ক্যাটাগরিসহ)
- **ভার্চুয়াল সিমুলেটর (Simulator)** — LED, সার্ভো, বাজার, OLED, মোটরসহ লাইভ অ্যানিমেশন ও Serial Monitor
- **টেস্ট রিপোর্ট (Test Report)** — ১০০-তে স্কোর, PASS / FAIL / WARNING বাংলায়
- **১০টি রেডি প্রজেক্ট** — LED Blink, Traffic Light, Servo, Ultrasonic Radar ইত্যাদি এক ক্লিকে
- **Virtual Multimeter ও Mini Oscilloscope**, IC Tester Lab
- **আসল হার্ডওয়্যার টেস্ট (Web Serial)** — USB দিয়ে আসল Arduino বোর্ড কানেক্ট করে Serial ডেটা লাইভ দেখুন ও পাঠান (Chrome/Edge, কম্পিউটারে)
- **My Saved Projects** — প্রজেক্ট সেভ, শেয়ারযোগ্য লিংক, JSON Export/Import, বাংলা/English সুইচ

বোর্ড (১১টি): Arduino Uno, Nano, Mega, Leonardo, Pro Mini, Due, Zero, ESP32 DevKit, NodeMCU ESP8266, Raspberry Pi Pico ও STM32 Blue Pill।

## নিজের কম্পিউটারে চালানো

    npm install
    npm run dev

তারপর ব্রাউজারে http://localhost:5173 খুলুন। প্রোডাকশন বিল্ড: npm run build

## টেকনোলজি

React + Vite + Tailwind CSS, Firebase (লগইন/ডেটা), GitHub Pages-এ ডিপ্লয় (main ব্রাঞ্চে push হলেই অটো ডিপ্লয়)।

নোট: Firebase কনফিগ .env ফাইলে রাখুন (.env.example দেখুন)। আসল হার্ডওয়্যার টেস্টের জন্য Chrome/Edge ডেস্কটপ ব্রাউজার লাগবে, কারণ Web Serial API সব ব্রাউজারে নেই।

All in One Tech-এর একটি প্রজেক্ট।
