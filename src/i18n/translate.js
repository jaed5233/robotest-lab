// Language setting: Bangla is the source language of the UI.
// When English is selected, visible UI text is translated with the
// dictionary in en.json (exact string match first, then longest-phrase
// replacement for composite strings). Part numbers, pin names and code
// are never in the dictionary, so they stay untouched. The code editor,
// text inputs and serial/console output are excluded.
import EN from './en.json';

const BN_RE = /[\u0980-\u09FF]/;
const BN_DIGITS = { '০': '0', '১': '1', '২': '2', '৩': '3', '৪': '4', '৫': '5', '৬': '6', '৭': '7', '৮': '8', '৯': '9' };
const PHRASES = Object.keys(EN)
  .filter((k) => k.length >= 4)
  .sort((a, b) => b.length - a.length);
const ATTRS = ['title', 'placeholder', 'aria-label', 'alt'];
const SKIP_SELECTOR = '.cm-editor, textarea, input, select, pre, code, [data-no-translate]';

const originals = new WeakMap(); // text node -> original Bangla text
const attrOriginals = new WeakMap(); // element -> { attr: original }
let observer = null;
let currentLang = 'bn';

export function translateText(text) {
  if (!text || !BN_RE.test(text)) return text;
  const trimmed = text.trim();
  if (EN[trimmed]) return text.replace(trimmed, EN[trimmed]);
  let out = text;
  for (const phrase of PHRASES) {
    if (out.includes(phrase)) out = out.split(phrase).join(EN[phrase]);
  }
  out = out.replace(/[০-৯]/g, (d) => BN_DIGITS[d]);
  return out;
}

function isSkipped(node) {
  const el = node.nodeType === 1 ? node : node.parentElement;
  return !el || el.closest(SKIP_SELECTOR);
}

function applyToTextNode(node) {
  if (isSkipped(node)) return;
  if (currentLang === 'en') {
    if (!originals.has(node)) {
      if (!BN_RE.test(node.nodeValue || '')) return;
      originals.set(node, node.nodeValue);
    }
    const next = translateText(originals.get(node));
    if (node.nodeValue !== next) node.nodeValue = next;
  } else if (originals.has(node)) {
    const orig = originals.get(node);
    if (node.nodeValue !== orig) node.nodeValue = orig;
  }
}

function applyToElement(el) {
  if (isSkipped(el)) return;
  for (const attr of ATTRS) {
    const val = el.getAttribute && el.getAttribute(attr);
    if (currentLang === 'en') {
      if (!val || !BN_RE.test(val)) continue;
      const saved = attrOriginals.get(el) || {};
      if (!(attr in saved)) {
        saved[attr] = val;
        attrOriginals.set(el, saved);
      }
      const next = translateText(saved[attr]);
      if (val !== next) el.setAttribute(attr, next);
    } else {
      const saved = attrOriginals.get(el);
      if (saved && attr in saved && val !== saved[attr]) el.setAttribute(attr, saved[attr]);
    }
  }
}

function walk(root) {
  if (!root) return;
  if (root.nodeType === 3) { applyToTextNode(root); return; }
  if (root.nodeType !== 1) return;
  applyToElement(root);
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
  let node;
  while ((node = walker.nextNode())) {
    if (node.nodeType === 3) applyToTextNode(node);
    else applyToElement(node);
  }
}

// Call whenever the selected language changes. Safe to call repeatedly.
export function applyLanguage(lang) {
  currentLang = lang === 'en' ? 'en' : 'bn';
  document.documentElement.lang = currentLang;
  document.title = currentLang === 'en'
    ? 'RoboTest Lab — Free Arduino Simulator, Circuit Builder & IC Tester'
    : 'RoboTest Lab — ফ্রি Arduino সিমুলেটর, সার্কিট বিল্ডার ও IC টেস্টার (বাংলায়)';
  if (observer) observer.disconnect();
  walk(document.body);
  observer = new MutationObserver((mutations) => {
    observer.disconnect();
    for (const m of mutations) {
      if (m.type === 'characterData') applyToTextNode(m.target);
      else m.addedNodes.forEach((n) => walk(n));
    }
    observer.observe(document.body, { childList: true, subtree: true, characterData: true });
  });
  observer.observe(document.body, { childList: true, subtree: true, characterData: true });
}
