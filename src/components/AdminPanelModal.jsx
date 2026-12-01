import React, { useState } from 'react';
import {
  Shield,
  X,
  Sliders,
  Cpu,
  FolderKanban,
  Database,
  RotateCcw,
  Download,
  Plus,
  Trash2,
  Check,
  Lock,
  Unlock,
} from 'lucide-react';
import { PALETTE_COMPONENTS } from './workbench/ComponentPalette';
import { READY_PROJECTS } from '../engine/readyProjects';

export const DEFAULT_ADMIN_CONFIG = {
  siteTitle: 'RoboTest Lab',
  siteSubtitle: 'Arduino টেস্ট করুন, হার্ডওয়্যার নষ্ট করার আগেই',
  footerText: 'RoboTest Lab v2.0 • React + Vite + Tailwind CSS • All in One Tech',
  adminPin: '', // empty = no lock; user can set a PIN
  features: {
    requireLogin: true,
    allowGuest: true,
    showWorkbench: true,
    showCodeMode: true,
    showReadyProjects: true,
    showLibraries: true,
    showDownloadIno: true,
    showReports: true,
    readOnlyCode: false,
    autoInstallLibs: true,
  },
  enabledBoards: {
    uno: true,
    nano: true,
    mega: true,
    esp32: true,
  },
  disabledTools: [], // array of component `type` strings
  disabledProjects: [], // array of ready project `id` strings
  customProjects: [], // user-created projects via Admin Panel
};

const TABS = [
  { id: 'general', label: 'General', icon: Sliders },
  { id: 'boards', label: 'Boards & Tools', icon: Cpu },
  { id: 'projects', label: 'Projects', icon: FolderKanban },
  { id: 'system', label: 'System & Data', icon: Database },
];

export default function AdminPanelModal({
  open,
  onClose,
  config,
  onUpdateConfig,
  onResetConfig,
  stats,
  onClearAllStorage,
}) {
  const [tab, setTab] = useState('general');
  const [unlocked, setUnlocked] = useState(!config.adminPin);
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState(false);

  // New custom project form
  const [newProjTitle, setNewProjTitle] = useState('');
  const [newProjSub, setNewProjSub] = useState('');
  const [newProjBoard, setNewProjBoard] = useState('uno');
  const [newProjCode, setNewProjCode] = useState(
    '#include <Arduino.h>\n\nvoid setup() {\n  pinMode(13, OUTPUT);\n}\n\nvoid loop() {\n  digitalWrite(13, HIGH);\n  delay(500);\n  digitalWrite(13, LOW);\n  delay(500);\n}'
  );

  if (!open) return null;

  const handleUnlock = (e) => {
    e.preventDefault();
    if (pinInput === config.adminPin) {
      setUnlocked(true);
      setPinError(false);
      setPinInput('');
    } else {
      setPinError(true);
    }
  };

  const toggleFeature = (key) => {
    onUpdateConfig({
      ...config,
      features: { ...config.features, [key]: !config.features[key] },
    });
  };

  const toggleBoard = (b) => {
    const next = { ...config.enabledBoards, [b]: !config.enabledBoards[b] };
    if (!Object.values(next).some(Boolean)) return; // keep at least 1 board enabled
    onUpdateConfig({ ...config, enabledBoards: next });
  };

  const toggleTool = (type) => {
    const exists = config.disabledTools.includes(type);
    const next = exists
      ? config.disabledTools.filter((t) => t !== type)
      : [...config.disabledTools, type];
    onUpdateConfig({ ...config, disabledTools: next });
  };

  const toggleProject = (id) => {
    const exists = config.disabledProjects.includes(id);
    const next = exists
      ? config.disabledProjects.filter((p) => p !== id)
      : [...config.disabledProjects, id];
    onUpdateConfig({ ...config, disabledProjects: next });
  };

  const handleAddCustomProject = (e) => {
    e.preventDefault();
    if (!newProjTitle.trim()) return;
    const custom = {
      id: `custom-${Date.now()}`,
      title: `★ ${newProjTitle.trim()}`,
      subtitle: newProjSub.trim() || 'Custom Admin Project',
      difficulty: 'Custom',
      board: newProjBoard,
      requiredComponents: ['Custom Circuit'],
      code: newProjCode,
      isCustom: true,
    };
    onUpdateConfig({
      ...config,
      customProjects: [...(config.customProjects || []), custom],
    });
    setNewProjTitle('');
    setNewProjSub('');
  };

  const handleDeleteCustomProject = (id) => {
    onUpdateConfig({
      ...config,
      customProjects: (config.customProjects || []).filter((p) => p.id !== id),
    });
  };

  const handleExportBackup = () => {
    const blob = new Blob([JSON.stringify(config, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'robotest-admin-config.json';
    a.click();
    URL.revokeObjectURL(a.href);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-slate-900 border border-purple-600/50 rounded-2xl shadow-2xl max-w-4xl w-full max-h-[88vh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="px-5 py-3.5 bg-gradient-to-r from-purple-950 via-slate-950 to-slate-900 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-amber-400/20 border border-amber-400/50 flex items-center justify-center">
              <Shield className="w-4 h-4 text-amber-300" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-white">Admin Control Panel</h2>
              <p className="text-[11px] text-purple-200">
                পুরো ওয়েবসাইট, বোর্ড, টুলস, প্রজেক্ট এবং ফিচার নিয়ন্ত্রণ করুন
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

        {/* PIN Lock Screen if PIN is set */}
        {!unlocked ? (
          <form onSubmit={handleUnlock} className="p-8 flex flex-col items-center gap-4">
            <Lock className="w-10 h-10 text-amber-300" />
            <h3 className="text-sm font-bold text-white">Admin PIN দিন</h3>
            <input
              type="password"
              value={pinInput}
              onChange={(e) => setPinInput(e.target.value)}
              placeholder="PIN লিখুন..."
              autoFocus
              className="bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white text-center w-48 focus:outline-none focus:border-amber-400"
            />
            {pinError && <p className="text-xs text-rose-400">ভুল PIN! আবার চেষ্টা করুন।</p>}
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-bold px-4 py-2 rounded-lg cursor-pointer"
            >
              <Unlock className="w-3.5 h-3.5" />
              Unlock Admin
            </button>
          </form>
        ) : (
          <>
            {/* Navigation Tabs */}
            <div className="px-4 pt-2.5 bg-slate-950/60 border-b border-slate-800 flex flex-wrap gap-1.5">
              {TABS.map((t) => {
                const Icon = t.icon;
                const active = tab === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setTab(t.id)}
                    className={`inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-2 rounded-t-lg border-b-2 transition cursor-pointer ${
                      active
                        ? 'border-amber-400 text-amber-300 bg-slate-900'
                        : 'border-transparent text-slate-400 hover:text-white'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    {t.label}
                  </button>
                );
              })}
            </div>

            {/* Tab Content */}
            <div className="flex-1 overflow-y-auto p-5 flex flex-col gap-5">
              {/* ── GENERAL & FEATURES ── */}
              {tab === 'general' && (
                <>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] text-slate-400 mb-1">Website Title</label>
                      <input
                        type="text"
                        value={config.siteTitle}
                        onChange={(e) => onUpdateConfig({ ...config, siteTitle: e.target.value })}
                        className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-400"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-slate-400 mb-1">Tagline / Subtitle</label>
                      <input
                        type="text"
                        value={config.siteSubtitle}
                        onChange={(e) => onUpdateConfig({ ...config, siteSubtitle: e.target.value })}
                        className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-400"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-slate-400 mb-1">Footer Text</label>
                      <input
                        type="text"
                        value={config.footerText}
                        onChange={(e) => onUpdateConfig({ ...config, footerText: e.target.value })}
                        className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-400"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-slate-400 mb-1">Admin Lock PIN (ঐচ্ছিক)</label>
                      <input
                        type="password"
                        value={config.adminPin}
                        onChange={(e) => onUpdateConfig({ ...config, adminPin: e.target.value })}
                        placeholder="খালি রাখলে লক থাকবে না"
                        className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-400"
                      />
                    </div>
                  </div>

                  <div>
                    <h3 className="text-xs font-bold uppercase tracking-wider text-amber-300 mb-2.5">
                      Feature Controls (সাইটের ফিচার চালু / বন্ধ)
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {[
                        ['requireLogin', 'লগইন পেজ বাধ্যতামূলক করুন (Login Page)'],
                        ['allowGuest', 'Guest হিসেবে প্রবেশের অনুমতি দিন'],
                        ['showWorkbench', 'Circuit Workbench ট্যাব দেখান'],
                        ['showCodeMode', 'Code & Simulate ট্যাব দেখান'],
                        ['showReadyProjects', 'Ready Projects ড্রপডাউন দেখান'],
                        ['showLibraries', 'Online Library Manager দেখান'],
                        ['showReports', 'রিপোর্ট বাটন দেখান'],
                        ['showDownloadIno', 'Download (.ino) বাটন দেখান'],
                        ['readOnlyCode', 'কোড এডিটর লক করুন (Read-Only)'],
                        ['autoInstallLibs', 'কোড থেকে অটো অনলাইন লাইব্রেরি'],
                      ].map(([key, label]) => (
                        <label
                          key={key}
                          className="flex items-center justify-between bg-slate-950/80 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-200 cursor-pointer hover:border-slate-700"
                        >
                          <span>{label}</span>
                          <input
                            type="checkbox"
                            checked={Boolean(config.features[key])}
                            onChange={() => toggleFeature(key)}
                            className="accent-amber-400 w-4 h-4 cursor-pointer"
                          />
                        </label>
                      ))}
                    </div>
                  </div>
                </>
              )}

              {/* ── BOARDS & TOOLS ── */}
              {tab === 'boards' && (
                <>
                  <div>
                    <h3 className="text-xs font-bold uppercase tracking-wider text-amber-300 mb-2.5">
                      Allowed Boards (কোন বোর্ডগুলো দেখাবে)
                    </h3>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {[
                        ['uno', 'Arduino Uno (5V)'],
                        ['nano', 'Arduino Nano (5V)'],
                        ['mega', 'Arduino Mega (5V)'],
                        ['esp32', 'ESP32 DevKit (3.3V)'],
                      ].map(([id, name]) => {
                        const active = Boolean(config.enabledBoards[id]);
                        return (
                          <button
                            key={id}
                            type="button"
                            onClick={() => toggleBoard(id)}
                            className={`p-2.5 rounded-lg border text-xs font-semibold flex items-center justify-between cursor-pointer transition ${
                              active
                                ? 'bg-emerald-950/70 border-emerald-600/70 text-emerald-200'
                                : 'bg-slate-950 border-slate-800 text-slate-500'
                            }`}
                          >
                            <span>{name}</span>
                            {active && <Check className="w-3.5 h-3.5" />}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-2.5">
                      <h3 className="text-xs font-bold uppercase tracking-wider text-amber-300">
                        Tools &amp; Components Visibility ({PALETTE_COMPONENTS.length - config.disabledTools.length}/{PALETTE_COMPONENTS.length} Active)
                      </h3>
                      <button
                        type="button"
                        onClick={() => onUpdateConfig({ ...config, disabledTools: [] })}
                        className="text-[11px] text-cyan-300 hover:underline cursor-pointer"
                      >
                        সব চালু করুন
                      </button>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
                      {PALETTE_COMPONENTS.map((tool) => {
                        const enabled = !config.disabledTools.includes(tool.type);
                        return (
                          <button
                            key={tool.type}
                            type="button"
                            onClick={() => toggleTool(tool.type)}
                            className={`px-2.5 py-2 rounded-lg border text-[11px] flex items-center justify-between cursor-pointer transition ${
                              enabled
                                ? 'bg-slate-950 border-slate-700 text-slate-200'
                                : 'bg-slate-950/40 border-slate-800/60 text-slate-500 line-through'
                            }`}
                          >
                            <span className="truncate">{tool.label}</span>
                            <span
                              className={`w-2 h-2 rounded-full ${
                                enabled ? 'bg-emerald-400' : 'bg-slate-600'
                              }`}
                            />
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </>
              )}

              {/* ── PROJECTS MANAGER ── */}
              {tab === 'projects' && (
                <>
                  <form
                    onSubmit={handleAddCustomProject}
                    className="bg-slate-950/90 border border-slate-800 rounded-xl p-3.5 flex flex-col gap-2.5"
                  >
                    <h3 className="text-xs font-bold uppercase tracking-wider text-amber-300">
                      + নতুন কাস্টম প্রজেক্ট যোগ করুন
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      <input
                        type="text"
                        value={newProjTitle}
                        onChange={(e) => setNewProjTitle(e.target.value)}
                        placeholder="প্রজেক্টের নাম..."
                        className="bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-amber-400"
                      />
                      <input
                        type="text"
                        value={newProjSub}
                        onChange={(e) => setNewProjSub(e.target.value)}
                        placeholder="সংক্ষিপ্ত বিবরণ..."
                        className="bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-amber-400"
                      />
                      <select
                        value={newProjBoard}
                        onChange={(e) => setNewProjBoard(e.target.value)}
                        className="bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-amber-400"
                      >
                        <option value="uno">Arduino Uno</option>
                        <option value="nano">Arduino Nano</option>
                        <option value="mega">Arduino Mega</option>
                        <option value="esp32">ESP32 DevKit</option>
                      </select>
                    </div>
                    <textarea
                      rows={3}
                      value={newProjCode}
                      onChange={(e) => setNewProjCode(e.target.value)}
                      className="bg-slate-900 border border-slate-700 rounded-lg p-2 text-[11px] font-mono text-emerald-300 focus:outline-none focus:border-amber-400"
                    />
                    <button
                      type="submit"
                      className="self-start inline-flex items-center gap-1 bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-bold px-3 py-1.5 rounded-lg cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      প্রজেক্ট যোগ করুন
                    </button>
                  </form>

                  {(config.customProjects || []).length > 0 && (
                    <div>
                      <h3 className="text-xs font-bold uppercase tracking-wider text-cyan-300 mb-2">
                        Custom Projects ({config.customProjects.length})
                      </h3>
                      <div className="flex flex-col gap-1.5">
                        {config.customProjects.map((cp) => (
                          <div
                            key={cp.id}
                            className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 flex items-center justify-between text-xs"
                          >
                            <div>
                              <span className="font-semibold text-white">{cp.title}</span>
                              <span className="text-[11px] text-slate-400 ml-2">({cp.board})</span>
                            </div>
                            <button
                              type="button"
                              onClick={() => handleDeleteCustomProject(cp.id)}
                              className="text-rose-400 hover:text-rose-300 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <div>
                    <h3 className="text-xs font-bold uppercase tracking-wider text-amber-300 mb-2">
                      Built-in Ready Projects ({READY_PROJECTS.length - config.disabledProjects.length}/{READY_PROJECTS.length} Visible)
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 max-h-56 overflow-y-auto pr-1">
                      {READY_PROJECTS.map((p) => {
                        const enabled = !config.disabledProjects.includes(p.id);
                        return (
                          <button
                            key={p.id}
                            type="button"
                            onClick={() => toggleProject(p.id)}
                            className={`px-2.5 py-1.5 rounded-lg border text-left text-[11px] flex items-center justify-between cursor-pointer ${
                              enabled
                                ? 'bg-slate-950 border-slate-800 text-slate-200'
                                : 'bg-slate-950/40 border-slate-800/50 text-slate-500 line-through'
                            }`}
                          >
                            <span className="truncate">{p.title}</span>
                            <span className={`w-2 h-2 rounded-full shrink-0 ml-2 ${enabled ? 'bg-emerald-400' : 'bg-slate-600'}`} />
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </>
              )}

              {/* ── SYSTEM & DATA ── */}
              {tab === 'system' && (
                <div className="flex flex-col gap-4">
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {[
                      ['● Live Online Now', `${stats.onlineNow ?? 1} জন`],
                      ['Registered Users', `${stats.totalUsers ?? 0} জন`],
                      ['Total Projects', stats.totalProjects],
                      ['Active Tools', `${stats.activeTools}/${PALETTE_COMPONENTS.length}`],
                      ['Installed Libs', stats.installedLibs],
                      ['Canvas Parts / Wires', `${stats.canvasParts} / ${stats.wires}`],
                    ].map(([label, val]) => (
                      <div key={label} className="bg-slate-950 border border-slate-800 rounded-xl p-3">
                        <div className="text-[11px] text-slate-400">{label}</div>
                        <div className="text-lg font-bold text-amber-300 mt-0.5">{val}</div>
                      </div>
                    ))}
                  </div>

                  <div className="flex flex-wrap gap-2.5">
                    <button
                      type="button"
                      onClick={handleExportBackup}
                      className="inline-flex items-center gap-1.5 bg-purple-700 hover:bg-purple-600 text-white text-xs font-semibold px-3.5 py-2 rounded-lg cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      Export Admin Config (.json)
                    </button>

                    <button
                      type="button"
                      onClick={onResetConfig}
                      className="inline-flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-amber-300 text-xs font-semibold px-3.5 py-2 rounded-lg border border-slate-700 cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      Reset Admin Settings
                    </button>

                    <button
                      type="button"
                      onClick={onClearAllStorage}
                      className="inline-flex items-center gap-1.5 bg-rose-900/80 hover:bg-rose-700 text-rose-100 text-xs font-semibold px-3.5 py-2 rounded-lg cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Clear All Saved Data
                    </button>
                  </div>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
