import React from 'react';
import {
  Shield,
  Cpu,
  FolderKanban,
  BookMarked,
  Sliders,
  FlaskConical,
  Code2,
  CheckCircle2,
  Cloud,
  Play,
  Wrench,
  Users,
  Activity,
} from 'lucide-react';
import { isFirebaseConfigured } from '../engine/firebase';
import { PALETTE_COMPONENTS } from './workbench/ComponentPalette';

export default function AdminDashboard({
  user,
  adminConfig,
  visibleProjects,
  installedLibs,
  canvasComponents,
  wires,
  realtimeStats = { totalUsers: 0, onlineNow: 1, usersList: [] },
  onOpenAdminPanel,
  onOpenLibraries,
  onSwitchMode,
  onSelectProject,
  onToggleFeature,
}) {
  const fbReady = isFirebaseConfigured();
  const activeTools = PALETTE_COMPONENTS.length - (adminConfig.disabledTools?.length || 0);
  const activeBoards = Object.values(adminConfig.enabledBoards || {}).filter(Boolean).length;

  return (
    <div className="max-w-[1600px] w-full mx-auto px-3 md:px-4 py-4 flex flex-col gap-4">
      {/* Admin Welcome Banner */}
      <div className="bg-gradient-to-r from-purple-950 via-slate-900 to-slate-900 border border-purple-700/50 rounded-2xl p-4 md:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-lg">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-xl bg-amber-400/20 border border-amber-400/60 flex items-center justify-center shrink-0">
            <Shield className="w-6 h-6 text-amber-300" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-base md:text-lg font-bold text-white">
                Admin Dashboard — {user?.name || 'Administrator'}
              </h2>
              <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-amber-400 text-slate-950">
                ADMIN
              </span>
            </div>
            <p className="text-xs text-purple-200 mt-0.5">
              পুরো {adminConfig.siteTitle} সিস্টেম, ইউজার অ্যাক্সেস, বোর্ড, টুলস এবং প্রজেক্ট নিয়ন্ত্রণ করুন।
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onOpenAdminPanel}
            className="inline-flex items-center gap-1.5 bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-bold px-3.5 py-2 rounded-xl shadow cursor-pointer transition"
          >
            <Sliders className="w-4 h-4" />
            Full Admin Settings
          </button>
          <button
            type="button"
            onClick={() => onSwitchMode('workbench')}
            className="inline-flex items-center gap-1.5 bg-purple-700 hover:bg-purple-600 text-white text-xs font-semibold px-3.5 py-2 rounded-xl cursor-pointer transition"
          >
            <FlaskConical className="w-4 h-4" />
            Workbench
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-6 gap-3">
        <div className="bg-emerald-950/50 border border-emerald-700/60 rounded-xl p-3.5 flex items-center justify-between">
          <div>
            <div className="text-[11px] text-emerald-300 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              লাইভ অনলাইন
            </div>
            <div className="text-xl font-bold text-white mt-0.5">{realtimeStats.onlineNow} জন</div>
          </div>
          <Activity className="w-6 h-6 text-emerald-400/80" />
        </div>

        <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-3.5 flex items-center justify-between">
          <div>
            <div className="text-[11px] text-slate-400">মোট ইউজার</div>
            <div className="text-xl font-bold text-cyan-300 mt-0.5">{realtimeStats.totalUsers} জন</div>
          </div>
          <Users className="w-6 h-6 text-cyan-400/70" />
        </div>

        <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-3.5 flex items-center justify-between">
          <div>
            <div className="text-[11px] text-slate-400">Ready Projects</div>
            <div className="text-xl font-bold text-amber-300 mt-0.5">{visibleProjects.length}</div>
          </div>
          <FolderKanban className="w-6 h-6 text-purple-400/70" />
        </div>

        <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-3.5 flex items-center justify-between">
          <div>
            <div className="text-[11px] text-slate-400">Active Tools</div>
            <div className="text-xl font-bold text-emerald-300 mt-0.5">
              {activeTools}/{PALETTE_COMPONENTS.length}
            </div>
          </div>
          <Wrench className="w-6 h-6 text-emerald-400/70" />
        </div>

        <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-3.5 flex items-center justify-between">
          <div>
            <div className="text-[11px] text-slate-400">Enabled Boards</div>
            <div className="text-xl font-bold text-cyan-300 mt-0.5">{activeBoards}/4</div>
          </div>
          <Cpu className="w-6 h-6 text-cyan-400/70" />
        </div>

        <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-3.5 flex items-center justify-between">
          <div>
            <div className="text-[11px] text-slate-400">Cloud Sync</div>
            <div className="text-xs font-bold text-emerald-300 mt-1">
              {fbReady ? 'Firebase Live' : 'Local Only'}
            </div>
          </div>
          <Cloud className="w-6 h-6 text-amber-300/70" />
        </div>
      </div>

      {/* Main Grid: Quick Feature Toggles + Quick Launch Projects */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Left: Quick Feature Control */}
        <div className="lg:col-span-5 bg-slate-900/90 border border-slate-800 rounded-2xl p-4 flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold uppercase tracking-wider text-amber-300">
              Quick Access Controls
            </h3>
            <button
              type="button"
              onClick={onOpenAdminPanel}
              className="text-[11px] text-cyan-300 hover:underline cursor-pointer"
            >
              সব সেটিংস →
            </button>
          </div>
          <div className="flex flex-col gap-2">
            {[
              ['requireLogin', 'লগইন পেজ বাধ্যতামূলক'],
              ['allowGuest', 'Guest মোড অনুমোদন'],
              ['showReadyProjects', 'Ready Projects দেখান'],
              ['showLibraries', 'Online Libraries দেখান'],
              ['readOnlyCode', 'কোড এডিটর লক (Exam Mode)'],
            ].map(([key, label]) => (
              <label
                key={key}
                className="flex items-center justify-between bg-slate-950/80 border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-slate-200 cursor-pointer hover:border-slate-700"
              >
                <span>{label}</span>
                <input
                  type="checkbox"
                  checked={Boolean(adminConfig.features[key])}
                  onChange={() => onToggleFeature(key)}
                  className="accent-amber-400 w-4 h-4 cursor-pointer"
                />
              </label>
            ))}
          </div>

          <div className="pt-2 border-t border-slate-800 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={onOpenLibraries}
              className="flex-1 inline-flex items-center justify-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-cyan-300 text-xs font-semibold py-2 rounded-xl border border-slate-700 cursor-pointer"
            >
              <BookMarked className="w-3.5 h-3.5" />
              Libraries ({installedLibs.length})
            </button>
            <button
              type="button"
              onClick={() => onSwitchMode('code')}
              className="flex-1 inline-flex items-center justify-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold py-2 rounded-xl border border-slate-700 cursor-pointer"
            >
              <Code2 className="w-3.5 h-3.5" />
              Code Editor
            </button>
          </div>
        </div>

        {/* Right: Manage & Launch Projects */}
        <div className="lg:col-span-7 bg-slate-900/90 border border-slate-800 rounded-2xl p-4 flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold uppercase tracking-wider text-amber-300">
              Active Ready Projects ({visibleProjects.length})
            </h3>
            <span className="text-[11px] text-slate-400">
              ক্যানভাসে: {canvasComponents.length} পার্টস • {wires.length} তার
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-[340px] overflow-y-auto pr-1">
            {visibleProjects.map((proj) => (
              <div
                key={proj.id}
                className="bg-slate-950/80 border border-slate-800 hover:border-purple-600/60 rounded-xl p-3 flex flex-col justify-between gap-2 transition"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-white leading-snug">{proj.title}</span>
                    <span className="text-[9.5px] uppercase font-mono px-1.5 py-0.5 rounded bg-slate-800 text-cyan-300 shrink-0">
                      {proj.board || 'uno'}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400 mt-1 line-clamp-2">{proj.subtitle}</p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onSelectProject(proj.id);
                    onSwitchMode('workbench');
                  }}
                  className="self-start inline-flex items-center gap-1 text-[11px] font-semibold text-amber-300 hover:text-amber-200 cursor-pointer"
                >
                  <Play className="w-3 h-3 fill-current" />
                  ওয়ার্কশপে খুলুন
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
