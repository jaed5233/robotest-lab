import React, { useEffect, useState } from 'react';
import { BookMarked, Check, Download, Globe, Loader2, Plus, Search, Star, Trash2, X } from 'lucide-react';
import { BUILTIN_LIBRARIES, searchOnlineArduinoLibraries } from '../engine/libraries';

export default function LibraryManagerModal({
  open,
  onClose,
  installedLibs,
  autoInstallLibs,
  onToggleAutoInstall,
  onInstallLib,
  onRemoveLib,
  onInsertInclude,
}) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState(BUILTIN_LIBRARIES);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    const timer = setTimeout(async () => {
      setLoading(true);
      const list = await searchOnlineArduinoLibraries(query);
      if (!cancelled) {
        setResults(list);
        setLoading(false);
      }
    }, 300);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [query, open]);

  if (!open) return null;

  const isInstalled = (header) =>
    installedLibs.some((l) => l.header.toLowerCase() === header.toLowerCase());

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl max-w-2xl w-full max-h-[85vh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-3.5 bg-slate-950/90 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <BookMarked className="w-5 h-5 text-amber-300" />
            <div>
              <h2 className="text-sm font-bold text-white">
                Online Arduino Library Manager
              </h2>
              <p className="text-[11px] text-slate-400">
                কোডে <code className="text-amber-300">#include &lt;...&gt;</code> লিখলেই অনলাইন থেকে অটো যুক্ত হবে
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Auto-install toggle + Search bar */}
        <div className="p-4 border-b border-slate-800 flex flex-col gap-3 bg-slate-900/60">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label className="inline-flex items-center gap-2 text-xs text-slate-200 cursor-pointer">
              <input
                type="checkbox"
                checked={autoInstallLibs}
                onChange={(e) => onToggleAutoInstall(e.target.checked)}
                className="accent-amber-400 w-3.5 h-3.5"
              />
              <span>কোড করার সাথে সাথে <code className="text-amber-300">#include</code> থেকে অটো অনলাইন লাইব্রেরি যুক্ত করুন</span>
            </label>
            <span className="text-[11px] text-emerald-300 bg-emerald-950/70 border border-emerald-700/50 px-2 py-0.5 rounded-full">
              Installed: {installedLibs.length}
            </span>
          </div>

          <div className="relative">
            <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="অনলাইনে লাইব্রেরি খুঁজুন (যেমন: LiquidCrystal, DHT, NeoPixel, FastLED, MPU6050)..."
              className="w-full bg-slate-950 border border-slate-700 rounded-lg pl-9 pr-9 py-2 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-amber-400"
            />
            {loading && (
              <Loader2 className="w-4 h-4 text-amber-300 animate-spin absolute right-3 top-1/2 -translate-y-1/2" />
            )}
          </div>
        </div>

        {/* Library List */}
        <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-2.5">
          {results.map((lib) => {
            const installed = isInstalled(lib.header);
            return (
              <div
                key={`${lib.header}-${lib.name}`}
                className="bg-slate-950/80 border border-slate-800 hover:border-slate-700 rounded-xl p-3 flex flex-wrap items-center justify-between gap-3"
              >
                <div className="flex-1 min-w-[220px]">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs font-bold text-white">{lib.name}</span>
                    <code className="text-[10px] bg-slate-800 text-amber-300 px-1.5 py-0.5 rounded">
                      &lt;{lib.header}&gt;
                    </code>
                    <span className="text-[10px] text-slate-500">v{lib.version}</span>
                    {lib.source === 'github' && (
                      <span className="inline-flex items-center gap-1 text-[10px] text-cyan-300 bg-cyan-950/60 border border-cyan-800/50 px-1.5 py-0.5 rounded">
                        <Globe className="w-2.5 h-2.5" />
                        Online {lib.stars ? `• ★ ${lib.stars}` : ''}
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-slate-400 mt-1">{lib.description}</p>
                  <p className="text-[10px] text-slate-500 mt-0.5">by {lib.author}</p>
                </div>

                <div className="flex items-center gap-1.5">
                  {installed ? (
                    <>
                      <button
                        type="button"
                        onClick={() => onInsertInclude(lib.header)}
                        className="inline-flex items-center gap-1 bg-purple-700 hover:bg-purple-600 text-white text-[11px] font-semibold px-2.5 py-1.5 rounded-lg transition cursor-pointer"
                        title="কোডে #include যুক্ত করুন"
                      >
                        <Plus className="w-3 h-3" />
                        #include
                      </button>
                      <span className="inline-flex items-center gap-1 bg-emerald-950/80 text-emerald-300 border border-emerald-700/60 text-[11px] px-2 py-1.5 rounded-lg">
                        <Check className="w-3 h-3" />
                        যুক্ত আছে
                      </span>
                      {lib.header !== 'Arduino.h' && (
                        <button
                          type="button"
                          onClick={() => onRemoveLib(lib.header)}
                          className="p-1.5 rounded-lg bg-slate-800 hover:bg-rose-900/70 text-slate-400 hover:text-rose-200 transition cursor-pointer"
                          title="সরান"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onInstallLib(lib, true)}
                      className="inline-flex items-center gap-1 bg-amber-400 hover:bg-amber-300 text-slate-950 text-[11px] font-bold px-3 py-1.5 rounded-lg transition cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      Install &amp; Include
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
