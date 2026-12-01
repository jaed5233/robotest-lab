import React, { useState } from 'react';
import { Lock, User, Mail, LogIn, UserPlus, Shield, Cpu, ArrowRight, Eye, EyeOff } from 'lucide-react';

const DEFAULT_USERS = [
  { username: 'admin', email: 'admin@robotest.lab', password: 'admin123', name: 'Admin', role: 'admin' },
  { username: 'student', email: 'student@robotest.lab', password: '123456', name: 'Student', role: 'student' },
];

export function getStoredUsers() {
  try {
    const saved = JSON.parse(localStorage.getItem('rtl_users'));
    if (Array.isArray(saved) && saved.length > 0) return saved;
  } catch {
    // ignore
  }
  return DEFAULT_USERS;
}

export default function LoginPage({ siteTitle, siteSubtitle, allowGuest = true, onLoginSuccess }) {
  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [identifier, setIdentifier] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    const users = getStoredUsers();

    if (mode === 'login') {
      const id = identifier.trim().toLowerCase();
      const found = users.find(
        (u) =>
          (u.username.toLowerCase() === id || u.email.toLowerCase() === id) &&
          u.password === password
      );
      if (!found) {
        setError('ভুল ইউজারনেম/ইমেইল অথবা পাসওয়ার্ড!');
        return;
      }
      onLoginSuccess({
        username: found.username,
        name: found.name,
        email: found.email,
        role: found.role,
      });
    } else {
      const cleanName = name.trim();
      const cleanEmail = email.trim().toLowerCase();
      if (!cleanName || !cleanEmail || password.length < 4) {
        setError('নাম, ইমেইল এবং কমপক্ষে ৪ অক্ষরের পাসওয়ার্ড দিন।');
        return;
      }
      if (users.some((u) => u.email.toLowerCase() === cleanEmail)) {
        setError('এই ইমেইল দিয়ে আগেই অ্যাকাউন্ট তৈরি করা আছে।');
        return;
      }
      const newUser = {
        username: cleanEmail.split('@')[0],
        email: cleanEmail,
        password,
        name: cleanName,
        role: 'student',
      };
      localStorage.setItem('rtl_users', JSON.stringify([...users, newUser]));
      onLoginSuccess({
        username: newUser.username,
        name: newUser.name,
        email: newUser.email,
        role: newUser.role,
      });
    }
  };

  const handleQuickFill = (u, p) => {
    setMode('login');
    setIdentifier(u);
    setPassword(p);
    setError('');
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center p-4 relative overflow-hidden">
      {/* Background Glow */}
      <div className="absolute -top-32 -left-32 w-96 h-96 bg-purple-700/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-32 -right-32 w-96 h-96 bg-amber-500/15 rounded-full blur-3xl pointer-events-none" />

      <div className="relative z-10 w-full max-w-md bg-slate-900/90 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden backdrop-blur-md">
        {/* Top Brand Banner */}
        <div className="bg-gradient-to-r from-purple-950 via-purple-900 to-slate-900 px-6 py-5 border-b border-purple-700/40 flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-xl bg-amber-400 text-slate-950 font-black text-lg flex items-center justify-center shadow-lg shadow-amber-400/25">
            RT
          </div>
          <div>
            <h1 className="text-lg font-bold text-white leading-tight">{siteTitle || 'RoboTest Lab'}</h1>
            <p className="text-[11px] text-purple-200 mt-0.5">
              {siteSubtitle || 'Arduino টেস্ট করুন, হার্ডওয়্যার নষ্ট করার আগেই'}
            </p>
          </div>
        </div>

        {/* Mode Switch Tabs */}
        <div className="grid grid-cols-2 bg-slate-950/70 border-b border-slate-800 text-xs font-semibold">
          <button
            type="button"
            onClick={() => {
              setMode('login');
              setError('');
            }}
            className={`py-3 flex items-center justify-center gap-1.5 border-b-2 transition cursor-pointer ${
              mode === 'login'
                ? 'border-amber-400 text-amber-300 bg-slate-900/60'
                : 'border-transparent text-slate-400 hover:text-white'
            }`}
          >
            <LogIn className="w-3.5 h-3.5" />
            লগইন (Sign In)
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('register');
              setError('');
            }}
            className={`py-3 flex items-center justify-center gap-1.5 border-b-2 transition cursor-pointer ${
              mode === 'register'
                ? 'border-amber-400 text-amber-300 bg-slate-900/60'
                : 'border-transparent text-slate-400 hover:text-white'
            }`}
          >
            <UserPlus className="w-3.5 h-3.5" />
            নতুন অ্যাকাউন্ট
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 flex flex-col gap-3.5">
          {mode === 'register' && (
            <>
              <div>
                <label className="block text-[11px] text-slate-400 mb-1">আপনার নাম</label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="যেমন: Jaed"
                    required
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg pl-9 pr-3 py-2 text-xs text-white focus:outline-none focus:border-amber-400"
                  />
                </div>
              </div>
              <div>
                <label className="block text-[11px] text-slate-400 mb-1">ইমেইল</label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    required
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg pl-9 pr-3 py-2 text-xs text-white focus:outline-none focus:border-amber-400"
                  />
                </div>
              </div>
            </>
          )}

          {mode === 'login' && (
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">ইউজারনেম বা ইমেইল</label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="admin অথবা student"
                  required
                  autoFocus
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg pl-9 pr-3 py-2 text-xs text-white focus:outline-none focus:border-amber-400"
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-[11px] text-slate-400 mb-1">পাসওয়ার্ড</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type={showPass ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
                className="w-full bg-slate-950 border border-slate-700 rounded-lg pl-9 pr-9 py-2 text-xs text-white focus:outline-none focus:border-amber-400"
              />
              <button
                type="button"
                onClick={() => setShowPass((v) => !v)}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 cursor-pointer"
                tabIndex={-1}
              >
                {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {error && (
            <div className="bg-rose-950/70 border border-rose-700/60 text-rose-200 text-xs px-3 py-2 rounded-lg">
              {error}
            </div>
          )}

          <button
            type="submit"
            className="mt-1 w-full inline-flex items-center justify-center gap-2 bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs py-2.5 rounded-lg shadow-lg shadow-amber-400/15 transition cursor-pointer"
          >
            {mode === 'login' ? 'ল্যাব-এ প্রবেশ করুন' : 'অ্যাকাউন্ট তৈরি করুন'}
            <ArrowRight className="w-4 h-4" />
          </button>

          {allowGuest && (
            <button
              type="button"
              onClick={() =>
                onLoginSuccess({
                  username: 'guest',
                  name: 'Guest User',
                  email: '',
                  role: 'guest',
                })
              }
              className="w-full bg-slate-800/80 hover:bg-slate-700 text-slate-300 hover:text-white text-xs font-medium py-2 rounded-lg border border-slate-700 transition cursor-pointer"
            >
              লগইন ছাড়াই প্রবেশ করুন (Guest Mode)
            </button>
          )}

          {/* Demo Accounts Quick Fill */}
          {mode === 'login' && (
            <div className="mt-2 pt-3 border-t border-slate-800 flex flex-col gap-1.5">
              <span className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold">
                Quick Demo Accounts (ক্লিক করে ফিল করুন)
              </span>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => handleQuickFill('admin', 'admin123')}
                  className="bg-purple-950/60 hover:bg-purple-900/70 border border-purple-700/50 rounded-lg px-2.5 py-1.5 text-left transition cursor-pointer"
                >
                  <div className="flex items-center gap-1 text-[11px] font-semibold text-amber-300">
                    <Shield className="w-3 h-3" />
                    Admin
                  </div>
                  <div className="text-[10px] text-slate-400 font-mono">admin / admin123</div>
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickFill('student', '123456')}
                  className="bg-slate-950/80 hover:bg-slate-800/80 border border-slate-700/70 rounded-lg px-2.5 py-1.5 text-left transition cursor-pointer"
                >
                  <div className="flex items-center gap-1 text-[11px] font-semibold text-cyan-300">
                    <Cpu className="w-3 h-3" />
                    Student
                  </div>
                  <div className="text-[10px] text-slate-400 font-mono">student / 123456</div>
                </button>
              </div>
            </div>
          )}
        </form>
      </div>
    </div>
  );
}
