import React, { useEffect, useRef, useState } from 'react';
import { X, Usb, PlugZap, Unplug, Send, Trash2, TriangleAlert } from 'lucide-react';

// Phase 4: Real hardware testing over the Web Serial API (Chrome/Edge desktop).
// Connects to a real Arduino board, streams its Serial output live, and can
// send text back to the board. It never uploads code automatically and always
// closes the port on Disconnect / modal close.

const BAUD_RATES = [9600, 57600, 115200, 4800, 19200, 38400, 74880, 250000];

export default function HardwareSerialModal({ open, onClose, lang = 'bn' }) {
  const bn = lang !== 'en';
  const supported = typeof navigator !== 'undefined' && 'serial' in navigator;
  const [baudRate, setBaudRate] = useState(9600);
  const [connected, setConnected] = useState(false);
  const [connecting, setConnecting] = useState(false);
  const [error, setError] = useState('');
  const [log, setLog] = useState('');
  const [sendText, setSendText] = useState('');
  const [addNewline, setAddNewline] = useState(true);
  const portRef = useRef(null);
  const readerRef = useRef(null);
  const keepReadingRef = useRef(false);
  const logRef = useRef(null);

  useEffect(() => {
    if (logRef.current) logRef.current.scrollTop = logRef.current.scrollHeight;
  }, [log]);

  const appendLog = (text) => {
    setLog((prev) => {
      const next = prev + text;
      // Keep the monitor light: retain only the last ~50k characters.
      return next.length > 50000 ? next.slice(-50000) : next;
    });
  };

  const disconnect = async () => {
    keepReadingRef.current = false;
    try {
      if (readerRef.current) {
        await readerRef.current.cancel().catch(() => {});
        readerRef.current.releaseLock();
        readerRef.current = null;
      }
    } catch { /* port may already be gone */ }
    try {
      if (portRef.current) {
        await portRef.current.close().catch(() => {});
        portRef.current = null;
      }
    } catch { /* ignore */ }
    setConnected(false);
  };

  // Always release the port when the modal closes or unmounts.
  useEffect(() => {
    if (!open) disconnect();
    return () => { disconnect(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const connect = async () => {
    if (!supported || connecting || connected) return;
    setError('');
    setConnecting(true);
    try {
      const port = await navigator.serial.requestPort();
      await port.open({ baudRate: Number(baudRate) });
      portRef.current = port;
      setConnected(true);
      appendLog(bn
        ? `\n✅ বোর্ড কানেক্ট হয়েছে (Baud ${baudRate})। Serial ডেটা আসছে...\n`
        : `\n✅ Board connected (Baud ${baudRate}). Reading serial data...\n`);
      keepReadingRef.current = true;
      const decoder = new TextDecoderStream();
      port.readable.pipeTo(decoder.writable).catch(() => {});
      const reader = decoder.readable.getReader();
      readerRef.current = reader;
      (async () => {
        try {
          while (keepReadingRef.current) {
            const { value, done } = await reader.read();
            if (done) break;
            if (value) appendLog(value);
          }
        } catch {
          if (keepReadingRef.current) {
            appendLog(bn ? '\n⚠️ কানেকশন বিচ্ছিন্ন হয়েছে।\n' : '\n⚠️ Connection lost.\n');
          }
        } finally {
          if (keepReadingRef.current) setConnected(false);
        }
      })();
    } catch (err) {
      // User cancelling the port picker is not an error worth shouting about.
      if (err && err.name !== 'NotFoundError') {
        setError(bn
          ? 'কানেক্ট করা যায়নি। বোর্ড USB দিয়ে লাগানো আছে কিনা ও অন্য প্রোগ্রাম (Arduino IDE) পোর্টটি ধরে রেখেছে কিনা দেখুন।'
          : 'Could not connect. Check the USB cable and whether another program (Arduino IDE) is holding the port.');
      }
    } finally {
      setConnecting(false);
    }
  };

  const send = async () => {
    const port = portRef.current;
    if (!port || !port.writable || !sendText) return;
    try {
      const writer = port.writable.getWriter();
      const payload = addNewline ? `${sendText}\n` : sendText;
      await writer.write(new TextEncoder().encode(payload));
      writer.releaseLock();
      appendLog(`> ${sendText}\n`);
      setSendText('');
    } catch {
      setError(bn ? 'ডেটা পাঠানো যায়নি।' : 'Failed to send data.');
    }
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-3" role="dialog" aria-modal="true">
      <div className="w-full max-w-2xl rounded-2xl border border-purple-500/40 bg-slate-900 shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-700 px-4 py-3">
          <h2 className="inline-flex items-center gap-2 text-sm font-bold text-purple-200">
            <Usb className="h-4 w-4 text-amber-300" />
            {bn ? 'আসল হার্ডওয়্যার টেস্ট (Web Serial)' : 'Real Hardware Test (Web Serial)'}
          </h2>
          <button type="button" onClick={onClose} className="rounded-lg bg-slate-800 p-1.5 text-slate-300 hover:bg-slate-700 cursor-pointer" aria-label="Close">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-3 px-4 py-3">
          {!supported ? (
            <div className="flex gap-2 rounded-xl border border-amber-500/40 bg-amber-950/40 p-3 text-sm text-amber-200">
              <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0" />
              <p>
                {bn
                  ? 'এই ব্রাউজারে Web Serial সাপোর্ট নেই। আসল Arduino বোর্ড টেস্ট করতে কম্পিউটারে Chrome বা Edge ব্রাউজার ব্যবহার করুন।'
                  : 'This browser does not support Web Serial. Use Chrome or Edge on a computer to test a real Arduino board.'}
              </p>
            </div>
          ) : (
            <>
              <p className="text-xs text-slate-400">
                {bn
                  ? 'USB দিয়ে Arduino বোর্ড লাগিয়ে Connect চাপুন, পোর্ট বেছে নিন। বোর্ডের Serial.print আউটপুট এখানে লাইভ দেখাবে। কোড আপলোড হয় না — শুধু পড়া ও পাঠানো যায়।'
                  : 'Plug in your Arduino over USB, press Connect and pick the port. Serial.print output appears live here. No code is uploaded — read/send only.'}
              </p>

              <div className="flex flex-wrap items-center gap-2">
                <label className="text-xs font-semibold text-slate-300">
                  Baud Rate
                  <select
                    value={baudRate}
                    onChange={(e) => setBaudRate(e.target.value)}
                    disabled={connected}
                    className="ml-2 rounded-lg border border-slate-600 bg-slate-800 px-2 py-1.5 text-xs text-slate-100"
                  >
                    {BAUD_RATES.map((b) => <option key={b} value={b}>{b}</option>)}
                  </select>
                </label>

                {!connected ? (
                  <button
                    type="button"
                    onClick={connect}
                    disabled={connecting}
                    className="inline-flex items-center gap-1 rounded-lg border border-emerald-500/50 bg-emerald-950/80 px-3 py-1.5 text-xs font-bold text-emerald-200 hover:bg-emerald-900 disabled:opacity-50 cursor-pointer"
                  >
                    <PlugZap className="h-3.5 w-3.5" />
                    {connecting ? (bn ? 'কানেক্ট হচ্ছে...' : 'Connecting...') : (bn ? 'বোর্ড কানেক্ট করুন' : 'Connect Board')}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={disconnect}
                    className="inline-flex items-center gap-1 rounded-lg border border-red-500/50 bg-red-950/80 px-3 py-1.5 text-xs font-bold text-red-200 hover:bg-red-900 cursor-pointer"
                  >
                    <Unplug className="h-3.5 w-3.5" />
                    {bn ? 'ডিসকানেক্ট' : 'Disconnect'}
                  </button>
                )}

                <span className={`text-xs font-semibold ${connected ? 'text-emerald-300' : 'text-slate-500'}`}>
                  {connected ? (bn ? '● কানেক্টেড' : '● Connected') : (bn ? '○ ডিসকানেক্টেড' : '○ Disconnected')}
                </span>

                <button
                  type="button"
                  onClick={() => setLog('')}
                  className="ml-auto inline-flex items-center gap-1 rounded-lg border border-slate-600 bg-slate-800 px-2.5 py-1.5 text-xs text-slate-300 hover:bg-slate-700 cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" /> {bn ? 'মুছুন' : 'Clear'}
                </button>
              </div>

              {error && (
                <div className="rounded-xl border border-red-500/40 bg-red-950/40 p-2.5 text-xs text-red-200">{error}</div>
              )}

              <pre
                ref={logRef}
                className="h-56 overflow-auto whitespace-pre-wrap break-words rounded-xl border border-slate-700 bg-black/60 p-3 font-mono text-xs leading-relaxed text-emerald-200"
              >
                {log || (bn ? 'Serial Monitor (সিরিয়াল মনিটর) — বোর্ড কানেক্ট করলে এখানে ডেটা দেখাবে।' : 'Serial Monitor — data will appear here after connecting.')}
              </pre>

              <div className="flex flex-wrap items-center gap-2">
                <input
                  value={sendText}
                  onChange={(e) => setSendText(e.target.value)}
                  onKeyDown={(e) => { if (e.key === 'Enter') send(); }}
                  disabled={!connected}
                  placeholder={bn ? 'বোর্ডে পাঠানোর লেখা...' : 'Text to send to board...'}
                  className="min-w-48 flex-1 rounded-lg border border-slate-600 bg-slate-800 px-3 py-2 text-xs text-slate-100 placeholder:text-slate-500 disabled:opacity-50"
                />
                <label className="inline-flex items-center gap-1 text-xs text-slate-300">
                  <input type="checkbox" checked={addNewline} onChange={(e) => setAddNewline(e.target.checked)} />
                  Newline
                </label>
                <button
                  type="button"
                  onClick={send}
                  disabled={!connected || !sendText}
                  className="inline-flex items-center gap-1 rounded-lg border border-purple-500/50 bg-purple-950/80 px-3 py-2 text-xs font-bold text-purple-200 hover:bg-purple-900 disabled:opacity-50 cursor-pointer"
                >
                  <Send className="h-3.5 w-3.5" /> {bn ? 'পাঠান' : 'Send'}
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
