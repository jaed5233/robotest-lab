import React, { useRef, useState } from 'react';
import {
  X,
  FolderKanban,
  Save,
  Trash2,
  FolderOpen,
  Share2,
  Download,
  Upload,
  Check,
  Copy,
} from 'lucide-react';

export function encodeProjectToHash(payload) {
  const json = JSON.stringify(payload);
  const utf8 = encodeURIComponent(json).replace(/%([0-9A-F]{2})/g, (_, p1) =>
    String.fromCharCode(parseInt(p1, 16))
  );
  return btoa(utf8).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export function decodeProjectFromHash(str) {
  let base64 = str.replace(/-/g, '+').replace(/_/g, '/');
  while (base64.length % 4) base64 += '=';
  const bin = atob(base64);
  const percentEncoded = Array.from(bin)
    .map((c) => '%' + c.charCodeAt(0).toString(16).padStart(2, '0'))
    .join('');
  return JSON.parse(decodeURIComponent(percentEncoded));
}

export default function MyProjectsModal({
  open,
  onClose,
  lang = 'bn',
  savedProjects = [],
  currentBoard,
  currentCode,
  currentComponents,
  currentWires,
  onSaveProject,
  onLoadProject,
  onDeleteProject,
  onImportProject,
}) {
  const [name, setName] = useState('');
  const [copiedLink, setCopiedLink] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');
  const fileInputRef = useRef(null);

  if (!open) return null;

  const isEn = lang === 'en';

  const handleSave = (e) => {
    e.preventDefault();
    const trimmed = name.trim() || `Project ${savedProjects.length + 1}`;
    onSaveProject({
      id: `proj_${Date.now()}`,
      name: trimmed,
      board: currentBoard,
      code: currentCode,
      components: currentComponents,
      wires: currentWires,
      savedAt: new Date().toISOString(),
    });
    setName('');
    setStatusMsg(isEn ? `Saved "${trimmed}"!` : `"${trimmed}" সেভ করা হয়েছে!`);
    setTimeout(() => setStatusMsg(''), 2500);
  };

  const handleCopyShareLink = async () => {
    try {
      const encoded = encodeProjectToHash({
        b: currentBoard,
        c: currentCode,
        p: currentComponents,
        w: currentWires,
      });
      const url = `${window.location.origin}${window.location.pathname}?project=${encoded}`;
      await navigator.clipboard.writeText(url);
      setCopiedLink(true);
      setStatusMsg(isEn ? 'Shareable link copied to clipboard!' : 'শেয়ার লিংক কপি হয়েছে! যেকোনো জায়গায় পেস্ট করে শেয়ার করুন।');
      setTimeout(() => {
        setCopiedLink(false);
        setStatusMsg('');
      }, 3000);
    } catch {
      setStatusMsg(isEn ? 'Could not copy link.' : 'লিংক কপি করা যায়নি।');
    }
  };

  const handleExportJSON = () => {
    const payload = {
      app: 'RoboTest Lab',
      version: 2,
      exportedAt: new Date().toISOString(),
      board: currentBoard,
      code: currentCode,
      components: currentComponents,
      wires: currentWires,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `robotest-project-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setStatusMsg(isEn ? 'Project exported as JSON!' : 'প্রজেক্ট JSON ফাইল হিসেবে ডাউনলোড হয়েছে!');
    setTimeout(() => setStatusMsg(''), 2500);
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const parsed = JSON.parse(String(ev.target?.result || '{}'));
        if (!Array.isArray(parsed.components) && !parsed.code) {
          throw new Error('Invalid format');
        }
        onImportProject(parsed);
        setStatusMsg(isEn ? 'Project imported successfully!' : 'প্রজেক্ট সফলভাবে ইমপোর্ট হয়েছে!');
        setTimeout(() => onClose(), 800);
      } catch {
        setStatusMsg(isEn ? 'Invalid RoboTest JSON file.' : 'সঠিক RoboTest JSON ফাইল নয়।');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-3">
      <div className="bg-slate-900 border border-amber-500/40 rounded-2xl shadow-2xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 bg-slate-950 border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-amber-500/15 border border-amber-500/40 flex items-center justify-center text-amber-400">
              <FolderKanban className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-white">
                {isEn ? 'My Saved Projects & Share' : 'আমার সেভ করা প্রজেক্ট ও শেয়ার'}
              </h2>
              <p className="text-[11px] text-slate-400">
                {isEn
                  ? 'Save multiple circuits, copy a shareable link, or export/import JSON'
                  : 'একাধিক সার্কিট ও কোড সেভ করুন, লিংক শেয়ার করুন বা JSON এক্সপোর্ট/ইমপোর্ট করুন'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-white p-1.5 rounded-lg hover:bg-slate-800 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 overflow-y-auto flex flex-col gap-4">
          {statusMsg && (
            <div className="bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 text-xs px-3 py-2 rounded-xl font-medium">
              {statusMsg}
            </div>
          )}

          {/* Save Current Circuit Form */}
          <form onSubmit={handleSave} className="bg-slate-950 border border-slate-800 rounded-xl p-3 flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={isEn ? 'Project name (e.g. Smart Traffic Light)...' : 'প্রজেক্টের নাম লিখুন (যেমন: Smart Traffic Light)...'}
              className="flex-1 bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-400"
            />
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-1.5 bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs px-4 py-2 rounded-lg transition cursor-pointer shrink-0"
            >
              <Save className="w-3.5 h-3.5" />
              {isEn ? 'Save Current' : 'বর্তমান প্রজেক্ট সেভ'}
            </button>
          </form>

          {/* Share & JSON Actions */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <button
              type="button"
              onClick={handleCopyShareLink}
              className="inline-flex items-center justify-center gap-1.5 bg-cyan-950/70 hover:bg-cyan-900/80 border border-cyan-500/40 text-cyan-200 text-xs font-semibold py-2.5 px-3 rounded-xl transition cursor-pointer"
            >
              {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Share2 className="w-3.5 h-3.5" />}
              {copiedLink ? (isEn ? 'Link Copied!' : 'লিংক কপি হয়েছে!') : isEn ? 'Copy Share Link' : 'শেয়ার লিংক কপি'}
            </button>
            <button
              type="button"
              onClick={handleExportJSON}
              className="inline-flex items-center justify-center gap-1.5 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-xs font-semibold py-2.5 px-3 rounded-xl transition cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 text-amber-300" />
              {isEn ? 'Export JSON' : 'JSON ডাউনলোড'}
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center justify-center gap-1.5 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-xs font-semibold py-2.5 px-3 rounded-xl transition cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5 text-emerald-300" />
              {isEn ? 'Import JSON' : 'JSON আপলোড'}
            </button>
            <input ref={fileInputRef} type="file" accept=".json" onChange={handleFileChange} className="hidden" />
          </div>

          {/* Saved Projects List */}
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span className="font-semibold text-slate-300">
                {isEn ? `Saved Projects (${savedProjects.length})` : `সেভ করা প্রজেক্ট (${savedProjects.length}টি)`}
              </span>
              <span className="text-[11px] font-mono">
                {currentComponents.length} parts • {currentWires.length} wires
              </span>
            </div>

            {savedProjects.length === 0 ? (
              <div className="bg-slate-950/70 border border-dashed border-slate-800 rounded-xl p-6 text-center text-xs text-slate-500">
                {isEn
                  ? 'No saved projects yet. Type a name above and click "Save Current"!'
                  : 'এখনো কোনো প্রজেক্ট সেভ করা হয়নি। উপরে নাম লিখে "বর্তমান প্রজেক্ট সেভ" চাপুন!'}
              </div>
            ) : (
              <div className="flex flex-col gap-2">
                {savedProjects.map((proj) => (
                  <div
                    key={proj.id}
                    className="bg-slate-950 border border-slate-800 hover:border-slate-700 rounded-xl p-3 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-white truncate">{proj.name}</div>
                      <div className="text-[10px] text-slate-400 flex flex-wrap items-center gap-2 mt-0.5 font-mono">
                        <span className="text-amber-300 uppercase">{proj.board || 'uno'}</span>
                        <span>• {proj.components?.length || 0} parts</span>
                        <span>• {proj.wires?.length || 0} wires</span>
                        <span>• {new Date(proj.savedAt).toLocaleDateString()}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          onLoadProject(proj);
                          onClose();
                        }}
                        className="inline-flex items-center gap-1 bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-semibold px-2.5 py-1.5 rounded-lg transition cursor-pointer"
                      >
                        <FolderOpen className="w-3 h-3" />
                        {isEn ? 'Load' : 'লোড'}
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteProject(proj.id)}
                        className="p-1.5 rounded-lg bg-slate-900 hover:bg-rose-900/60 text-slate-400 hover:text-rose-300 border border-slate-800 cursor-pointer"
                        title={isEn ? 'Delete' : 'ডিলিট'}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
