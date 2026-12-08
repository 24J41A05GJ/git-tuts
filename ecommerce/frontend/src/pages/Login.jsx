import React, { useState } from 'react';
import { Mail, Lock, Loader, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Login({ onNavigate }) {
  const { login, verify2FA, authError, setAuthError } = useAuth();
  const [email, setEmail] = useState('admin@example.com');
  const [password, setPassword] = useState('admin123');
  const [loading, setLoading] = useState(false);
  
  // 2FA States
  const [twoFactorRequired, setTwoFactorRequired] = useState(false);
  const [otp, setOtp] = useState('');
  const [otpLoading, setOtpLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setAuthError('');
    setLoading(true);

    const result = await login(email, password);
    setLoading(false);

    if (result.success) {
      if (result.twoFactorRequired) {
        setTwoFactorRequired(true);
      } else {
        onNavigate('home');
      }
    }
  };

  const handleQuickLogin = async (demoEmail, demoPassword) => {
    setEmail(demoEmail);
    setPassword(demoPassword);
    setAuthError('');
    setLoading(true);

    const result = await login(demoEmail, demoPassword);
    setLoading(false);

    if (result.success) {
      if (result.twoFactorRequired) {
        setTwoFactorRequired(true);
      } else {
        onNavigate('home');
      }
    }
  };

  const handleVerifyOTP = async (e) => {
    e.preventDefault();
    setAuthError('');
    setOtpLoading(true);

    const result = await verify2FA(email, otp);
    setOtpLoading(false);

    if (result.success) {
      onNavigate('home');
    }
  };

  if (twoFactorRequired) {
    return (
      <div className="max-w-md mx-auto bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-8 rounded-3xl shadow-xl space-y-6">
        <div className="text-center space-y-2">
          <span className="inline-block p-3 rounded-full bg-violet-600/5 text-violet-600 mb-1">
            <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
            </svg>
          </span>
          <h1 className="text-2xl font-bold text-slate-950 dark:text-white">Two-Factor Verification</h1>
          <p className="text-xs text-slate-405 leading-relaxed max-w-xs mx-auto">
            A 6-digit verification code has been simulated. Check the **backend console logs** (SMS/Email Simulator) and enter the code below to sign in securely.
          </p>
        </div>

        {authError && (
          <div className="p-4 bg-rose-500/10 text-rose-500 rounded-2xl text-xs font-bold flex gap-2">
            <AlertCircle className="h-4.5 w-4.5 shrink-0" />
            <span className="leading-normal">{authError}</span>
          </div>
        )}

        <form onSubmit={handleVerifyOTP} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-405">6-Digit Verification Code</label>
            <input
              type="text"
              required
              maxLength={6}
              value={otp}
              onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
              placeholder="e.g. 123456"
              className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-750 rounded-xl py-3 text-center text-lg font-black tracking-widest outline-none focus:ring-1 focus:ring-violet-600 dark:text-white placeholder:tracking-normal placeholder:font-normal placeholder:text-sm"
            />
          </div>

          <button
            type="submit"
            disabled={otpLoading || otp.length < 6}
            className="w-full flex justify-center items-center gap-1.5 bg-violet-600 hover:bg-violet-700 disabled:bg-slate-350 text-white rounded-xl py-2.5 text-xs font-bold transition cursor-pointer shadow-lg shadow-violet-500/10"
          >
            {otpLoading ? <Loader className="h-4 w-4 animate-spin" /> : 'Verify Code'}
          </button>
        </form>

        <div className="text-center text-xs">
          <button
            onClick={() => {
              setTwoFactorRequired(false);
              setAuthError('');
              setOtp('');
            }}
            className="text-slate-500 dark:text-slate-400 hover:text-violet-600 dark:hover:text-violet-400 font-bold hover:underline"
          >
            ← Back to Login
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-8 rounded-3xl shadow-xl space-y-6">
      <div className="text-center space-y-1">
        <h1 className="text-2xl font-bold text-slate-950 dark:text-white">Welcome Back</h1>
        <p className="text-xs text-slate-400">Log in to your account to unlock orders management.</p>
      </div>

      {authError && (
        <div className="p-4 bg-rose-500/10 text-rose-500 rounded-2xl text-xs font-bold flex gap-2">
          <AlertCircle className="h-4.5 w-4.5 shrink-0" />
          <span className="leading-normal">{authError}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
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
              placeholder="e.g. customer@example.com"
            />
          </div>
        </div>

        {/* Password */}
        <div className="space-y-1.5">
          <div className="flex justify-between items-center">
            <label className="text-xs font-bold text-slate-400">Password</label>
            <button
              type="button"
              onClick={() => onNavigate('forgot-password')}
              className="text-[10px] text-violet-600 dark:text-violet-400 font-bold hover:underline"
            >
              Forgot Password?
            </button>
          </div>
          <div className="relative">
            <Lock className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-750 rounded-xl py-2.5 pl-10 pr-4 text-xs font-semibold outline-none focus:ring-1 focus:ring-violet-600 dark:text-white"
              placeholder="Enter your secret password"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full flex justify-center items-center gap-1.5 bg-violet-600 hover:bg-violet-700 disabled:bg-slate-300 text-white rounded-xl py-2.5 text-xs font-bold transition cursor-pointer shadow-lg shadow-violet-500/10"
        >
          {loading ? <Loader className="h-4 w-4 animate-spin" /> : 'Log In'}
        </button>
      </form>

      <div className="text-center text-xs">
        <span className="text-slate-400 font-medium">Don't have an account? </span>
        <button
          onClick={() => onNavigate('register')}
          className="text-violet-600 dark:text-violet-400 font-bold hover:underline"
        >
          Sign Up
        </button>
      </div>

      <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-2.5">
        <div className="text-center text-[10px] font-bold text-slate-400 uppercase tracking-wider">
          Quick Demo Access
        </div>
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => handleQuickLogin('admin@example.com', 'admin123')}
            className="flex items-center justify-center gap-1.5 py-2 px-3 border border-violet-100 dark:border-slate-800 hover:bg-violet-50/50 dark:hover:bg-slate-800/30 text-violet-600 dark:text-violet-400 rounded-xl text-xs font-bold transition cursor-pointer"
          >
            🔑 Admin Demo
          </button>
          <button
            type="button"
            onClick={() => handleQuickLogin('customer@example.com', 'customer123')}
            className="flex items-center justify-center gap-1.5 py-2 px-3 border border-violet-100 dark:border-slate-800 hover:bg-violet-50/50 dark:hover:bg-slate-800/30 text-violet-600 dark:text-violet-400 rounded-xl text-xs font-bold transition cursor-pointer"
          >
            👤 Customer Demo
          </button>
        </div>
      </div>
    </div>
  );
}
