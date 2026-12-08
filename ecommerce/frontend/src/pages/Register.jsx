import React, { useState } from 'react';
import { User, Mail, Lock, Loader, AlertCircle, CheckCircle, Gift } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Register({ onNavigate }) {
  const { register, authError, setAuthError } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [referredByCode, setReferredByCode] = useState('');
  
  const [loading, setLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [debugVerifyLink, setDebugVerifyLink] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setAuthError('');
    setSuccessMsg('');
    setDebugVerifyLink('');
    setLoading(true);

    const result = await register(name, email, password, referredByCode);
    setLoading(false);

    if (result.success) {
      setSuccessMsg(result.message);
      if (result.verificationUrl) {
        setDebugVerifyLink(result.verificationUrl);
      }
    }
  };

  return (
    <div className="max-w-md mx-auto bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-8 rounded-3xl shadow-xl space-y-6">
      <div className="text-center space-y-1">
        <h1 className="text-2xl font-bold text-slate-950 dark:text-white">Create Account</h1>
        <p className="text-xs text-slate-400">Sign up now and start tracking your shopping carts.</p>
      </div>

      {authError && (
        <div className="p-4 bg-rose-500/10 text-rose-500 rounded-2xl text-xs font-bold flex gap-2">
          <AlertCircle className="h-4.5 w-4.5 shrink-0" />
          <span>{authError}</span>
        </div>
      )}

      {successMsg && (
        <div className="p-5 bg-emerald-500/10 text-emerald-600 rounded-2xl text-xs font-semibold space-y-3">
          <div className="flex gap-2 font-bold">
            <CheckCircle className="h-4.5 w-4.5 shrink-0" />
            <span>Registration Successful!</span>
          </div>
          <p>{successMsg}</p>
          {debugVerifyLink && (
            <div className="pt-2 border-t border-emerald-500/15">
              <span className="font-bold block text-[10px] text-slate-400 uppercase tracking-wide">Developer Sandbox Tool:</span>
              <a 
                href={debugVerifyLink} 
                target="_blank" 
                rel="noreferrer"
                className="mt-1 inline-block text-xs bg-emerald-500 text-white rounded-lg px-3.5 py-1.5 font-bold hover:bg-emerald-600 transition cursor-pointer"
              >
                Click to verify email instantly
              </a>
            </div>
          )}
        </div>
      )}

      {!successMsg && (
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Full Name */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-400">Full Name</label>
            <div className="relative">
              <User className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-750 rounded-xl py-2.5 pl-10 pr-4 text-xs font-semibold outline-none focus:ring-1 focus:ring-violet-600 dark:text-white"
                placeholder="e.g. John Doe"
              />
            </div>
          </div>

          {/* Email */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-400">Email Address</label>
            <div className="relative">
              <Mail className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-750 rounded-xl py-2.5 pl-10 pr-4 text-xs font-semibold outline-none focus:ring-1 focus:ring-violet-600 dark:text-white"
                placeholder="e.g. user@example.com"
              />
            </div>
          </div>

          {/* Password */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-400">Password</label>
            <div className="relative">
              <Lock className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-750 rounded-xl py-2.5 pl-10 pr-4 text-xs font-semibold outline-none focus:ring-1 focus:ring-violet-600 dark:text-white"
                placeholder="Minimum 6 characters"
              />
            </div>
          </div>

          {/* Referral Code (Optional) */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-400">Referral Code (Optional)</label>
            <div className="relative">
              <Gift className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={referredByCode}
                onChange={(e) => setReferredByCode(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-750 rounded-xl py-2.5 pl-10 pr-4 text-xs font-semibold outline-none focus:ring-1 focus:ring-violet-600 dark:text-white"
                placeholder="e.g. ALEX1234"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full flex justify-center items-center gap-1.5 bg-violet-600 hover:bg-violet-700 disabled:bg-slate-350 text-white rounded-xl py-2.5 text-xs font-bold transition cursor-pointer shadow-lg shadow-violet-500/10"
          >
            {loading ? <Loader className="h-4 w-4 animate-spin" /> : 'Register Account'}
          </button>
        </form>
      )}

      <div className="text-center text-xs">
        <span className="text-slate-400 font-medium">Already have an account? </span>
        <button
          onClick={() => onNavigate('login')}
          className="text-violet-600 dark:text-violet-400 font-bold hover:underline"
        >
          Sign In
        </button>
      </div>
    </div>
  );
}
