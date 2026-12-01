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
  Users,
  UserPlus,
  Loader2,
} from 'lucide-react';
import { PALETTE_COMPONENTS } from './workbench/ComponentPalette';
import { READY_PROJECTS } from '../engine/readyProjects';
import { adminCreateUserAccount, adminUpdateUserRole } from '../engine/firebase';

export const DEFAULT_ADMIN_CONFIG = {
  siteTitle: 'RoboTest Lab',
  siteSubtitle: 'Arduino টেস্ট করুন, হার্ডওয়্যার নষ্ট করার আগেই',
  footerText: 'RoboTest Lab v2.0 • React + Vite + Tailwind CSS • All in One Tech',
  adminPin: '', // empty = no lock; user can set a PIN
  guestLimitMinutes: 10, // after 10 minutes, prompt login or switch to Lite Mode
  features: {
    requireLogin: false,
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
  customBoards: [], // admin-created custom boards
  customTools: [], // admin-created custom components/tools
};

const TABS = [
  { id: 'general', label: 'General', icon: Sliders },
  { id: 'boards', label: 'Boards & Tools', icon: Cpu },
  { id: 'projects', label: 'Projects', icon: FolderKanban },
  { id: 'users', label: 'Users', icon: Users },
  { id: 'system', label: 'System & Data', icon: Database },
];

export default function AdminPanelModal({
  open,
  onClose,
  config,
  onUpdateConfig,
  onResetConfig,
  stats,
  usersList = [],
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

  // New custom board form
  const [newBoardName, setNewBoardName] = useState('');
  const [newBoardMcu, setNewBoardMcu] = useState('ESP-12E');
  const [newBoardVolt, setNewBoardVolt] = useState('3.3V');
  const [newBoardColor, setNewBoardColor] = useState('#14532d');
  const [newBoardPins, setNewBoardPins] = useState('D0, D1, D2, D3, D4, D5, D6, D7, D8');

  // New custom component/tool form
  const [newToolName, setNewToolName] = useState('');
  const [newToolSub, setNewToolSub] = useState('');
  const [newToolCat, setNewToolCat] = useState('Sensors');
  const [newToolPins, setNewToolPins] = useState('VCC, GND, OUT');
  const [newToolColor, setNewToolColor] = useState('#38bdf8');

  // Manual user creation form
  const [newUserName, setNewUserName] = useState('');
  const [newUserEmail, setNewUserEmail] = useState('');
  const [newUserPass, setNewUserPass] = useState('');
  const [newUserRole, setNewUserRole] = useState('student');
  const [userLoading, setUserLoading] = useState(false);
  const [userMsg, setUserMsg] = useState('');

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

  const handleAddCustomBoard = (e) => {
    e.preventDefault();
    if (!newBoardName.trim()) return;
    const pinLabels = newBoardPins
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const id = `custom_board_${Date.now()}`;
    const newBoard = {
      id,
      name: newBoardName.trim(),
      mcu: newBoardMcu.trim() || 'Custom MCU',
      voltage: newBoardVolt,
      pcbColor: newBoardColor,
      digitalMin: 0,
      digitalMax: Math.max(13, pinLabels.length),
      analogBase: 14,
      analogCount: 6,
      maxPin: 20,
      pwmPins: [3, 5, 6, 9, 10, 11],
      inputOnly: [],
      topPins: pinLabels.map((lbl, idx) => ({ label: lbl, num: idx })),
      bottomPins: [
        { label: newBoardVolt === '3.3V' ? '3.3V' : '5V', power: newBoardVolt },
        { label: 'GND', power: 'GND' },
        { label: 'A0', num: 14 },
        { label: 'A1', num: 15 },
      ],
      isCustom: true,
    };
    onUpdateConfig({
      ...config,
      customBoards: [...(config.customBoards || []), newBoard],
    });
    setNewBoardName('');
  };

  const handleDeleteCustomBoard = (id) => {
    onUpdateConfig({
      ...config,
      customBoards: (config.customBoards || []).filter((b) => b.id !== id),
    });
  };

  const handleAddCustomTool = (e) => {
    e.preventDefault();
    if (!newToolName.trim()) return;
    const rawPins = newToolPins
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const count = Math.max(1, rawPins.length);
    const pins = rawPins.map((lbl, idx) => ({
      id: lbl.toLowerCase().replace(/[^a-z0-9]/g, '') || `p${idx}`,
      label: lbl,
      short: lbl.slice(0, 4).toUpperCase(),
      dx: count === 1 ? 30 : Math.round(8 + idx * (44 / (count - 1))),
      dy: 42,
    }));
    const newTool = {
      type: `Custom: ${newToolName.trim()}`,
      label: newToolName.trim(),
      sublabel: newToolSub.trim() || 'Custom Component',
      category: newToolCat,
      color: newToolColor,
      pins,
      defaultProps: {},
      isCustom: true,
    };
    onUpdateConfig({
      ...config,
      customTools: [...(config.customTools || []), newTool],
    });
    setNewToolName('');
    setNewToolSub('');
  };

  const handleDeleteCustomTool = (type) => {
    onUpdateConfig({
      ...config,
      customTools: (config.customTools || []).filter((t) => t.type !== type),
    });
  };

  const handleCreateManualUser = async (e) => {
    e.preventDefault();
    setUserMsg('');
    setUserLoading(true);
    try {
      const created = await adminCreateUserAccount({
        name: newUserName,
        email: newUserEmail,
        password: newUserPass,
        role: newUserRole,
      });
      setUserMsg(`✅ নতুন ইউজার তৈরি হয়েছে: ${created.name} (${created.email}) [${created.role}]`);
      setNewUserName('');
      setNewUserEmail('');
      setNewUserPass('');
    } catch (err) {
      setUserMsg(`❌ ${err?.message || 'ইউজার তৈরি করতে সমস্যা হয়েছে'}`);
    } finally {
      setUserLoading(false);
    }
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
                    <div>
                      <label className="block text-[11px] text-slate-400 mb-1">ফ্রি গেস্ট সময়সীমা (মিনিট, 0 = আনলিমিটেড)</label>
                      <input
                        type="number"
                        min={0}
                        max={120}
                        value={config.guestLimitMinutes ?? 10}
                        onChange={(e) =>
                          onUpdateConfig({ ...config, guestLimitMinutes: Math.max(0, Number(e.target.value) || 0) })
                        }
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

                  {/* + Add Custom Board Form */}
                  <form
                    onSubmit={handleAddCustomBoard}
                    className="bg-slate-950/90 border border-slate-800 rounded-xl p-3.5 flex flex-col gap-2.5"
                  >
                    <h3 className="text-xs font-bold uppercase tracking-wider text-cyan-300">
                      + নতুন কাস্টম বোর্ড যোগ করুন (Add New Board)
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
                      <input
                        type="text"
                        value={newBoardName}
                        onChange={(e) => setNewBoardName(e.target.value)}
                        placeholder="বোর্ডের নাম (যেমন: ESP8266 NodeMCU)"
                        className="sm:col-span-2 bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-amber-400"
                      />
                      <input
                        type="text"
                        value={newBoardMcu}
                        onChange={(e) => setNewBoardMcu(e.target.value)}
                        placeholder="MCU (ESP-12E)"
                        className="bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-amber-400"
                      />
                      <div className="flex gap-1.5">
                        <select
                          value={newBoardVolt}
                          onChange={(e) => setNewBoardVolt(e.target.value)}
                          className="flex-1 bg-slate-900 border border-slate-700 rounded-lg px-2 py-1.5 text-xs text-white"
                        >
                          <option value="5V">5V</option>
                          <option value="3.3V">3.3V</option>
                        </select>
                        <input
                          type="color"
                          value={newBoardColor}
                          onChange={(e) => setNewBoardColor(e.target.value)}
                          title="PCB Color"
                          className="w-9 h-8 bg-slate-900 border border-slate-700 rounded cursor-pointer"
                        />
                      </div>
                    </div>
                    <input
                      type="text"
                      value={newBoardPins}
                      onChange={(e) => setNewBoardPins(e.target.value)}
                      placeholder="ডিজিটাল পিনসমূহ কমা দিয়ে (যেমন: D0, D1, D2, D3, D4, D5)"
                      className="bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white font-mono focus:outline-none focus:border-amber-400"
                    />
                    <button
                      type="submit"
                      className="self-start inline-flex items-center gap-1 bg-cyan-400 hover:bg-cyan-300 text-slate-950 text-xs font-bold px-3 py-1.5 rounded-lg cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      বোর্ড যোগ করুন
                    </button>

                    {(config.customBoards || []).length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {config.customBoards.map((cb) => (
                          <span
                            key={cb.id}
                            className="inline-flex items-center gap-1.5 bg-slate-900 border border-cyan-700/50 text-cyan-200 text-[11px] px-2.5 py-1 rounded-lg"
                          >
                            {cb.name} ({cb.voltage})
                            <button
                              type="button"
                              onClick={() => handleDeleteCustomBoard(cb.id)}
                              className="text-rose-400 hover:text-rose-300 cursor-pointer"
                            >
                              ×
                            </button>
                          </span>
                        ))}
                      </div>
                    )}
                  </form>

                  {/* + Add Custom Component/Tool Form */}
                  <form
                    onSubmit={handleAddCustomTool}
                    className="bg-slate-950/90 border border-slate-800 rounded-xl p-3.5 flex flex-col gap-2.5"
                  >
                    <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-300">
                      + নতুন কম্পোনেন্ট যোগ করুন (Add New Component)
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
                      <input
                        type="text"
                        value={newToolName}
                        onChange={(e) => setNewToolName(e.target.value)}
                        placeholder="কম্পোনেন্টের নাম (যেমন: MQ-2 Gas)"
                        className="bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-amber-400"
                      />
                      <input
                        type="text"
                        value={newToolSub}
                        onChange={(e) => setNewToolSub(e.target.value)}
                        placeholder="বিবরণ (গ্যাস সেন্সর)"
                        className="bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-amber-400"
                      />
                      <select
                        value={newToolCat}
                        onChange={(e) => setNewToolCat(e.target.value)}
                        className="bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white"
                      >
                        <option value="Sensors">Sensors</option>
                        <option value="Output">Output</option>
                        <option value="Input">Input</option>
                        <option value="Basic">Basic</option>
                        <option value="Power">Power</option>
                      </select>
                      <div className="flex gap-1.5">
                        <input
                          type="text"
                          value={newToolPins}
                          onChange={(e) => setNewToolPins(e.target.value)}
                          placeholder="VCC, GND, OUT"
                          className="flex-1 min-w-0 bg-slate-900 border border-slate-700 rounded-lg px-2 py-1.5 text-xs text-white font-mono"
                        />
                        <input
                          type="color"
                          value={newToolColor}
                          onChange={(e) => setNewToolColor(e.target.value)}
                          className="w-8 h-8 bg-slate-900 border border-slate-700 rounded cursor-pointer"
                        />
                      </div>
                    </div>
                    <button
                      type="submit"
                      className="self-start inline-flex items-center gap-1 bg-emerald-400 hover:bg-emerald-300 text-slate-950 text-xs font-bold px-3 py-1.5 rounded-lg cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      কম্পোনেন্ট যোগ করুন
                    </button>

                    {(config.customTools || []).length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {config.customTools.map((ct) => (
                          <span
                            key={ct.type}
                            className="inline-flex items-center gap-1.5 bg-slate-900 border border-emerald-700/50 text-emerald-200 text-[11px] px-2.5 py-1 rounded-lg"
                          >
                            {ct.label} ({ct.pins?.length} pins)
                            <button
                              type="button"
                              onClick={() => handleDeleteCustomTool(ct.type)}
                              className="text-rose-400 hover:text-rose-300 cursor-pointer"
                            >
                              ×
                            </button>
                          </span>
                        ))}
                      </div>
                    )}
                  </form>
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

              {/* ── USERS MANAGER (Manual Add + Role Switch) ── */}
              {tab === 'users' && (
                <div className="flex flex-col gap-4">
                  <form
                    onSubmit={handleCreateManualUser}
                    className="bg-slate-950/90 border border-slate-800 rounded-xl p-3.5 flex flex-col gap-2.5"
                  >
                    <h3 className="text-xs font-bold uppercase tracking-wider text-amber-300 flex items-center gap-1.5">
                      <UserPlus className="w-4 h-4" />
                      ম্যানুয়ালি নতুন ইউজার যোগ করুন (Firebase Auth)
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-2">
                      <input
                        type="text"
                        value={newUserName}
                        onChange={(e) => setNewUserName(e.target.value)}
                        placeholder="নাম (যেমন: Rahim)"
                        required
                        className="bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-amber-400"
                      />
                      <input
                        type="email"
                        value={newUserEmail}
                        onChange={(e) => setNewUserEmail(e.target.value)}
                        placeholder="ইমেইল (user@example.com)"
                        required
                        className="bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-amber-400"
                      />
                      <input
                        type="password"
                        value={newUserPass}
                        onChange={(e) => setNewUserPass(e.target.value)}
                        placeholder="পাসওয়ার্ড (৬+ অক্ষর)"
                        required
                        minLength={6}
                        className="bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-amber-400"
                      />
                      <select
                        value={newUserRole}
                        onChange={(e) => setNewUserRole(e.target.value)}
                        className="bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white"
                      >
                        <option value="student">Student (সাধারণ ইউজার)</option>
                        <option value="admin">Admin (অ্যাডমিন)</option>
                      </select>
                    </div>
                    {userMsg && <p className="text-xs text-cyan-300">{userMsg}</p>}
                    <button
                      type="submit"
                      disabled={userLoading}
                      className="self-start inline-flex items-center gap-1.5 bg-amber-400 hover:bg-amber-300 disabled:opacity-50 text-slate-950 text-xs font-bold px-3.5 py-1.5 rounded-lg cursor-pointer"
                    >
                      {userLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <UserPlus className="w-3.5 h-3.5" />}
                      ইউজার তৈরি করুন
                    </button>
                  </form>

                  <div>
                    <h3 className="text-xs font-bold uppercase tracking-wider text-cyan-300 mb-2">
                      রেজিস্টার্ড ইউজার তালিকা ({usersList.length} জন)
                    </h3>
                    {usersList.length === 0 ? (
                      <p className="text-xs text-slate-500">কোনো ইউজার পাওয়া যায়নি (Firestore Rules আপডেট করে Publish করুন)।</p>
                    ) : (
                      <div className="flex flex-col gap-1.5 max-h-64 overflow-y-auto pr-1">
                        {usersList.map((u) => (
                          <div
                            key={u.uid}
                            className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 flex flex-wrap items-center justify-between gap-2 text-xs"
                          >
                            <div>
                              <span className="font-semibold text-white">{u.name}</span>
                              <span className="text-[11px] text-slate-400 ml-2">{u.email}</span>
                            </div>
                            <button
                              type="button"
                              onClick={() => adminUpdateUserRole(u.uid, u.role === 'admin' ? 'student' : 'admin')}
                              className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase cursor-pointer border ${
                                u.role === 'admin'
                                  ? 'bg-amber-400/20 text-amber-300 border-amber-400/50'
                                  : 'bg-slate-800 text-slate-300 border-slate-700 hover:border-amber-400'
                              }`}
                              title="ক্লিক করে রোল পরিবর্তন করুন"
                            >
                              {u.role}
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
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
