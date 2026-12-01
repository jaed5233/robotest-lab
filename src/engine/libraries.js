export const BUILTIN_LIBRARIES = [
  {
    name: 'Arduino Core',
    header: 'Arduino.h',
    version: '1.8.19',
    author: 'Arduino',
    description: 'Core Arduino API (pinMode, digitalWrite, analogRead, Serial)',
    source: 'builtin',
  },
  {
    name: 'Servo',
    header: 'Servo.h',
    version: '1.2.1',
    author: 'Michael Margolis, Arduino',
    description: 'Allows Arduino boards to control RC servo motors',
    source: 'builtin',
  },
  {
    name: 'Ultrasonic',
    header: 'Ultrasonic.h',
    version: '3.0.0',
    author: 'Erick Simões',
    description: 'Minimalist library for HC-SR04 ultrasonic distance sensors',
    source: 'builtin',
  },
  {
    name: 'LiquidCrystal I2C',
    header: 'LiquidCrystal_I2C.h',
    version: '1.1.2',
    author: 'Frank de Brabander',
    description: 'A library for I2C LCD displays (16x2, 20x4)',
    source: 'online',
  },
  {
    name: 'DHT sensor library',
    header: 'DHT.h',
    version: '1.4.6',
    author: 'Adafruit',
    description: 'Arduino library for DHT11, DHT22 temperature & humidity sensors',
    source: 'online',
  },
  {
    name: 'Wire (I2C)',
    header: 'Wire.h',
    version: '1.0.0',
    author: 'Arduino',
    description: 'I2C / TWI communication library for Arduino',
    source: 'builtin',
  },
  {
    name: 'SPI',
    header: 'SPI.h',
    version: '1.0.0',
    author: 'Arduino',
    description: 'Serial Peripheral Interface (SPI) communication library',
    source: 'builtin',
  },
  {
    name: 'Adafruit NeoPixel',
    header: 'Adafruit_NeoPixel.h',
    version: '1.12.0',
    author: 'Adafruit',
    description: 'Arduino library for controlling single-wire LED pixels (WS2812B)',
    source: 'online',
  },
  {
    name: 'FastLED',
    header: 'FastLED.h',
    version: '3.6.0',
    author: 'Daniel Garcia',
    description: 'High-performance library for addressable RGB LED strips',
    source: 'online',
  },
  {
    name: 'IRremote',
    header: 'IRremote.h',
    version: '4.3.0',
    author: 'Armin Joachimsmeyer',
    description: 'Send and receive infrared signals with multiple protocols',
    source: 'online',
  },
  {
    name: 'MPU6050',
    header: 'MPU6050.h',
    version: '1.3.0',
    author: 'Electronic Cats',
    description: 'MPU6050 6-axis Accelerometer & Gyroscope I2C library',
    source: 'online',
  },
  {
    name: 'RTClib',
    header: 'RTClib.h',
    version: '2.1.3',
    author: 'Adafruit',
    description: 'Real-Time Clock library for DS1307, DS3231, PCF8523',
    source: 'online',
  },
  {
    name: 'Keypad',
    header: 'Keypad.h',
    version: '3.1.1',
    author: 'Mark Stanley, Alexander Brevig',
    description: 'Matrix keypad input library for Arduino',
    source: 'online',
  },
  {
    name: 'MFRC522',
    header: 'MFRC522.h',
    version: '1.4.11',
    author: 'GithubCommunity',
    description: 'Arduino RFID Library for MFRC522 SPI modules',
    source: 'online',
  },
  {
    name: 'AccelStepper',
    header: 'AccelStepper.h',
    version: '1.64.0',
    author: 'Mike McCauley',
    description: 'Object-oriented interface for 2, 3, and 4 wire stepper motors',
    source: 'online',
  },
  {
    name: 'ArduinoJson',
    header: 'ArduinoJson.h',
    version: '7.0.4',
    author: 'Benoit Blanchon',
    description: 'Efficient JSON library for embedded C++ and IoT',
    source: 'online',
  },
  {
    name: 'WiFi (ESP32)',
    header: 'WiFi.h',
    version: '2.0.0',
    author: 'Espressif Systems',
    description: 'Wi-Fi networking library for ESP32 DevKit boards',
    source: 'builtin',
  },
  {
    name: 'ESP32Servo',
    header: 'ESP32Servo.h',
    version: '1.1.2',
    author: 'Kevin Harrington',
    description: 'Allows ESP32 boards to control servo motors using LEDC PWM',
    source: 'online',
  },
];

export function extractIncludesFromCode(code) {
  const headers = [];
  const re = /^\s*#include\s*[<"]([^>"]+)[>"]/gm;
  let m;
  while ((m = re.exec(code)) !== null) {
    const h = m[1].trim();
    if (h && !headers.includes(h)) headers.push(h);
  }
  return headers;
}

/**
 * Searches Arduino libraries both locally and live online via GitHub's public search API.
 */
export async function searchOnlineArduinoLibraries(query) {
  const q = (query || '').trim();
  const localMatches = BUILTIN_LIBRARIES.filter(
    (lib) =>
      !q ||
      lib.name.toLowerCase().includes(q.toLowerCase()) ||
      lib.header.toLowerCase().includes(q.toLowerCase()) ||
      lib.description.toLowerCase().includes(q.toLowerCase())
  );

  if (!q) return localMatches;

  try {
    const url = `https://api.github.com/search/repositories?q=${encodeURIComponent(
      `${q} arduino library`
    )}&sort=stars&per_page=10`;
    const res = await fetch(url, { headers: { Accept: 'application/vnd.github+json' } });
    if (!res.ok) return localMatches;
    const data = await res.json();
    const onlineItems = (data.items || []).map((repo) => {
      const cleanName = repo.name.replace(/[^A-Za-z0-9_]/g, '_');
      return {
        name: repo.name,
        header: `${cleanName}.h`,
        version: repo.default_branch || 'main',
        author: repo.owner?.login || 'GitHub',
        description: repo.description || 'Arduino library from GitHub',
        stars: repo.stargazers_count || 0,
        url: repo.html_url,
        source: 'github',
      };
    });

    // Deduplicate by header name
    const seen = new Set(localMatches.map((l) => l.header.toLowerCase()));
    const merged = [...localMatches];
    for (const item of onlineItems) {
      if (!seen.has(item.header.toLowerCase())) {
        seen.add(item.header.toLowerCase());
        merged.push(item);
      }
    }
    return merged;
  } catch {
    return localMatches;
  }
}

/**
 * Resolves a single #include <Header.h> automatically from builtin registry or online GitHub API.
 */
export async function resolveLibraryOnline(headerName) {
  const clean = headerName.trim();
  const base = clean.replace(/\.h$/i, '');

  const local = BUILTIN_LIBRARIES.find(
    (l) => l.header.toLowerCase() === clean.toLowerCase() || l.name.toLowerCase() === base.toLowerCase()
  );
  if (local) return local;

  try {
    const url = `https://api.github.com/search/repositories?q=${encodeURIComponent(
      `${base} arduino`
    )}&sort=stars&per_page=1`;
    const res = await fetch(url, { headers: { Accept: 'application/vnd.github+json' } });
    if (res.ok) {
      const data = await res.json();
      const top = data.items?.[0];
      if (top) {
        return {
          name: top.name,
          header: clean,
          version: 'online',
          author: top.owner?.login || 'GitHub',
          description: top.description || `Auto-resolved online library for ${clean}`,
          stars: top.stargazers_count || 0,
          url: top.html_url,
          source: 'github',
        };
      }
    }
  } catch {
    // fallback if offline
  }

  return {
    name: base,
    header: clean,
    version: '1.0.0',
    author: 'Community',
    description: `Included header ${clean}`,
    source: 'online',
  };
}
