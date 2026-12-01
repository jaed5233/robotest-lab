import React, { useState } from 'react';
import {
  Lock,
  User,
  Mail,
  LogIn,
  UserPlus,
  ShieldCheck,
  ArrowRight,
  Eye,
  EyeOff,
  Loader2,
  AlertTriangle,
} from 'lucide-react';
import {
  isFirebaseConfigured,
  firebaseSignIn,
  firebaseSignUp,
  firebaseResetPassword,
} from '../engine/firebase';

function formatAuthError(err) {
  const code = err?.code || '';
  if (code === 'auth/invalid-credential' || code === 'auth/wrong-password' || code === 'auth/user-not-found') {
    return 'ভুল ইমেইল অথবা পাসওয়ার্ড!';
  }
  if (code === 'auth/email-already-in-use') {
    return 'এই ইমেইল দিয়ে আগেই অ্যাকাউন্ট তৈরি করা আছে।';
  }
  if (code === 'auth/weak-password') {
    return 'পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে।';
  }
  if (code === 'auth/invalid-email') {
    return 'সঠিক ইমেইল ঠিকানা লিখুন।';
  }
  if (code === 'auth/too-many-requests') {
    return 'অতিরিক্ত ভুল চেষ্টার কারণে সাময়িকভাবে লক করা হয়েছে। কিছুক্ষণ পর চেষ্টা করুন।';
  }
  return err?.message || 'লগইন করতে সমস্যা হয়েছে।';
}

export default function LoginPage({ siteTitle, siteSubtitle, allowGuest = true, onGuestLogin, onBack }) {
  const fbReady = isFirebaseConfigured();
  const [mode, setMode] = useState('login'); // 'login' | 'register' | 'reset'
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setInfo('');

    if (!fbReady) {
      setError('Firebase এখনো কনফিগার করা হয়নি। নিচের গাইড অনুযায়ী Firebase কী যুক্ত করুন অথবা Guest হিসেবে প্রবেশ করুন।');
      return;
    }

    setLoading(true);
    try {
      if (mode === 'login') {
        await firebaseSignIn(email, password);
      } else if (mode === 'register') {
        if (!name.trim()) {
          setError('আপনার নাম লিখুন।');
          setLoading(false);
          return;
        }
        await firebaseSignUp(name, email, password);
      } else if (mode === 'reset') {
        await firebaseResetPassword(email);
        setInfo('পাসওয়ার্ড রিসেট লিংক আপনার ইমেইলে পাঠানো হয়েছে।');
        setMode('login');
      }
    } catch (err) {
      setError(formatAuthError(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center p-4 relative overflow-hidden">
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

        {/* Security Status Bar */}
        <div className="px-6 py-2 bg-slate-950/80 border-b border-slate-800 flex items-center justify-between text-[10px]">
          <span className="inline-flex items-center gap-1.5 text-emerald-300 font-medium">
            <ShieldCheck className="w-3.5 h-3.5" />
            Firebase Cloud Encrypted Auth
          </span>
          <span className={fbReady ? 'text-emerald-400' : 'text-amber-300'}>
            {fbReady ? '● Connected' : '○ Setup Required'}
          </span>
        </div>

        {/* Mode Switch Tabs */}
        <div className="grid grid-cols-2 bg-slate-950/50 border-b border-slate-800 text-xs font-semibold">
          <button
            type="button"
            onClick={() => {
              setMode('login');
              setError('');
              setInfo('');
            }}
            className={`py-3 flex items-center justify-center gap-1.5 border-b-2 transition cursor-pointer ${
              mode !== 'register'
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
              setInfo('');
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
          {!fbReady && (
            <div className="bg-amber-950/60 border border-amber-600/50 text-amber-200 text-[11px] px-3 py-2.5 rounded-lg flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-400" />
              <span>
                ক্লাউড লগইন চালু করতে <strong>.env.local</strong> বা GitHub Secrets-এ আপনার Firebase Web App কী যুক্ত করুন।
              </span>
            </div>
          )}

          {mode === 'register' && (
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
          )}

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
                autoFocus
                className="w-full bg-slate-950 border border-slate-700 rounded-lg pl-9 pr-3 py-2 text-xs text-white focus:outline-none focus:border-amber-400"
              />
            </div>
          </div>

          {mode !== 'reset' && (
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-[11px] text-slate-400">পাসওয়ার্ড</label>
                {mode === 'login' && (
                  <button
                    type="button"
                    onClick={() => {
                      setMode('reset');
                      setError('');
                      setInfo('');
                    }}
                    className="text-[10px] text-cyan-300 hover:underline cursor-pointer"
                  >
                    পাসওয়ার্ড ভুলে গেছেন?
                  </button>
                )}
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type={showPass ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="কমপক্ষে ৬ অক্ষর"
                  required
                  minLength={6}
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
          )}

          {error && (
            <div className="bg-rose-950/70 border border-rose-700/60 text-rose-200 text-xs px-3 py-2 rounded-lg">
              {error}
            </div>
          )}
          {info && (
            <div className="bg-emerald-950/70 border border-emerald-700/60 text-emerald-200 text-xs px-3 py-2 rounded-lg">
              {info}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="mt-1 w-full inline-flex items-center justify-center gap-2 bg-amber-400 hover:bg-amber-300 disabled:opacity-50 text-slate-950 font-bold text-xs py-2.5 rounded-lg shadow-lg shadow-amber-400/15 transition cursor-pointer"
          >
            {loading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <>
                {mode === 'login'
                  ? 'ল্যাব-এ প্রবেশ করুন'
                  : mode === 'register'
                    ? 'নিরাপদ অ্যাকাউন্ট তৈরি করুন'
                    : 'রিসেট লিংক পাঠান'}
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>

          {mode === 'reset' && (
            <button
              type="button"
              onClick={() => setMode('login')}
              className="text-xs text-slate-400 hover:text-white text-center cursor-pointer"
            >
              ← লগইনে ফিরে যান
            </button>
          )}

          {allowGuest && (
            <button
              type="button"
              onClick={() => {
                if (onBack) {
                  onBack();
                } else {
                  onGuestLogin?.({
                    uid: null,
                    username: 'guest',
                    name: 'Guest',
                    email: '',
                    role: 'guest',
                  });
                }
              }}
              className="w-full bg-slate-800/80 hover:bg-slate-700 text-slate-300 hover:text-white text-xs font-medium py-2 rounded-lg border border-slate-700 transition cursor-pointer"
            >
              {onBack ? '← ওয়েবসাইটে ফিরে যান' : 'লগইন ছাড়াই প্রবেশ করুন (Guest Mode)'}
            </button>
          )}
        </form>
      </div>
    </div>
  );
}
