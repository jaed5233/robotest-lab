import React, { useMemo, useState } from 'react';
import {
  User,
  FlaskConical,
  Code2,
  Play,
  Search,
  Cloud,
  Cpu,
  BookMarked,
  Sparkles,
} from 'lucide-react';
import { BOARD_SPECS } from '../engine/boards';

export default function UserDashboard({
  user,
  board,
  visibleProjects,
  installedLibs,
  canvasComponents,
  wires,
  onSwitchMode,
  onSelectProject,
  onOpenLibraries,
}) {
  const [query, setQuery] = useState('');
  const [level, setLevel] = useState('All');

  const filteredProjects = useMemo(() => {
    const q = query.trim().toLowerCase();
    return visibleProjects.filter((p) => {
      const levelOk = level === 'All' || (p.difficulty || 'Beginner') === level;
      if (!levelOk) return false;
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        (p.subtitle || '').toLowerCase().includes(q) ||
        (p.board || '').toLowerCase().includes(q)
      );
    });
  }, [visibleProjects, query, level]);

  const boardSpec = BOARD_SPECS[board] || BOARD_SPECS.uno;

  return (
    <div className="max-w-[1600px] w-full mx-auto px-3 md:px-4 py-4 flex flex-col gap-4">
      {/* User Welcome Card */}
      <div className="bg-gradient-to-r from-slate-900 via-purple-950/60 to-slate-900 border border-slate-800 rounded-2xl p-4 md:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-lg">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-xl bg-cyan-500/20 border border-cyan-400/50 flex items-center justify-center shrink-0">
            <User className="w-6 h-6 text-cyan-300" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-base md:text-lg font-bold text-white">
                স্বাগতম, {user?.name || 'Student'}!
              </h2>
              <span className="inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full bg-emerald-950/80 border border-emerald-700/60 text-emerald-300">
                <Cloud className="w-3 h-3" />
                {user?.uid ? 'Cloud Synced' : 'Local Session'}
              </span>
            </div>
            <p className="text-xs text-slate-300 mt-0.5">
              আপনার সেটিংস ও সার্কিট অটো-সেভ হচ্ছে। নিচ থেকে যেকোনো প্রজেক্ট শুরু করুন!
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onSwitchMode('workbench')}
            className="inline-flex items-center gap-1.5 bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-bold px-3.5 py-2 rounded-xl shadow cursor-pointer transition"
          >
            <FlaskConical className="w-4 h-4" />
            সার্কিট ওয়ার্কশপ
          </button>
          <button
            type="button"
            onClick={() => onSwitchMode('code')}
            className="inline-flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold px-3.5 py-2 rounded-xl border border-slate-700 cursor-pointer transition"
          >
            <Code2 className="w-4 h-4 text-purple-300" />
            কোড এডিটর
          </button>
        </div>
      </div>

      {/* User Quick Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-3">
          <div className="text-[11px] text-slate-400 flex items-center gap-1">
            <Cpu className="w-3.5 h-3.5 text-amber-300" />
            বর্তমান বোর্ড
          </div>
          <div className="text-sm font-bold text-white mt-1 truncate">{boardSpec.name}</div>
        </div>
        <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-3">
          <div className="text-[11px] text-slate-400">আপনার সার্কিট</div>
          <div className="text-sm font-bold text-emerald-300 mt-1">
            {canvasComponents.length} পার্টস • {wires.length} তার
          </div>
        </div>
        <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-3">
          <div className="text-[11px] text-slate-400">রেডি প্রজেক্ট</div>
          <div className="text-sm font-bold text-amber-300 mt-1">{visibleProjects.length} টি প্রজেক্ট</div>
        </div>
        <button
          type="button"
          onClick={onOpenLibraries}
          className="bg-slate-900/90 hover:bg-slate-800/90 border border-slate-800 rounded-xl p-3 text-left transition cursor-pointer"
        >
          <div className="text-[11px] text-slate-400 flex items-center gap-1">
            <BookMarked className="w-3.5 h-3.5 text-cyan-300" />
            লাইব্রেরি
          </div>
          <div className="text-sm font-bold text-cyan-300 mt-1">{installedLibs.length} টি যুক্ত আছে</div>
        </button>
      </div>

      {/* Ready Projects Gallery */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 flex flex-col gap-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-amber-300" />
            <h3 className="text-xs font-bold uppercase tracking-wider text-amber-300">
              রেডি প্রজেক্ট গ্যালারি ({filteredProjects.length})
            </h3>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative flex-1 sm:flex-initial">
              <Search className="w-3.5 h-3.5 text-slate-500 absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="প্রজেক্ট খুঁজুন..."
                className="w-full sm:w-48 bg-slate-950 border border-slate-700 rounded-lg pl-8 pr-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-amber-400"
              />
            </div>
            <div className="flex gap-1">
              {['All', 'Beginner', 'Intermediate', 'Advanced'].map((lv) => (
                <button
                  key={lv}
                  type="button"
                  onClick={() => setLevel(lv)}
                  className={`text-[10px] px-2 py-1 rounded-lg border transition cursor-pointer ${
                    level === lv
                      ? 'bg-amber-400 text-slate-950 border-amber-300 font-bold'
                      : 'bg-slate-950 text-slate-400 border-slate-800 hover:text-white'
                  }`}
                >
                  {lv}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
          {filteredProjects.map((proj) => (
            <div
              key={proj.id}
              className="bg-slate-950/90 border border-slate-800 hover:border-amber-400/50 rounded-xl p-3.5 flex flex-col justify-between gap-2.5 transition"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <h4 className="text-xs font-bold text-white leading-snug">{proj.title}</h4>
                  <span className="text-[9.5px] uppercase font-mono px-1.5 py-0.5 rounded bg-slate-800 text-cyan-300 shrink-0">
                    {proj.board || 'uno'}
                  </span>
                </div>
                <p className="text-[11px] text-slate-400 mt-1">{proj.subtitle}</p>
                {proj.requiredComponents && (
                  <div className="flex flex-wrap gap-1 mt-2">
                    {proj.requiredComponents.slice(0, 3).map((req) => (
                      <span
                        key={req}
                        className="text-[9.5px] bg-slate-900 border border-slate-800 text-emerald-300 px-1.5 py-0.5 rounded"
                      >
                        {req}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={() => {
                  onSelectProject(proj.id);
                  onSwitchMode('workbench');
                }}
                className="w-full inline-flex items-center justify-center gap-1.5 bg-purple-700/90 hover:bg-purple-600 text-white text-xs font-semibold py-1.5 rounded-lg transition cursor-pointer"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                লোড ও টেস্ট করুন
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
