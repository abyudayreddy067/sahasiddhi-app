'use client';

import React, { useState } from 'react';
import { useApp } from '@/context/AppContext';
import { Mail, Lock, UserPlus, LogIn, ArrowRight, CheckCircle2, ShieldCheck, AlertCircle } from 'lucide-react';

interface SupabaseAuthModalProps {
  onSuccess: () => void;
}

export const SupabaseAuthModal: React.FC<SupabaseAuthModalProps> = ({ onSuccess }) => {
  const { friends, setCurrentUser } = useApp();
  const [isRegisterMode, setIsRegisterMode] = useState<boolean>(false);
  const [fullName, setFullName] = useState<'Nitish' | 'Abyuday'>('Nitish');
  const [email, setEmail] = useState<string>('nitish@sahasiddhi.com');
  const [password, setPassword] = useState<string>('');
  const [inviteCode, setInviteCode] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(false);

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setLoading(true);

    try {
      if (password.length < 6) {
        throw new Error('Password must be at least 6 characters.');
      }

      // Supabase / server auth verification
      const res = await fetch('/api/auth/independent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: isRegisterMode ? 'register' : 'login',
          email,
          password,
          fullName,
          inviteCode
        })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Authentication failed.');

      // Match with client profile
      const matchedUser = friends.find((f) => f.id === data.user.id) || {
        id: data.user.id,
        email: data.user.email,
        full_name: data.user.full_name,
        timezone: 'Asia/Kolkata',
        theme_preference: 'dark' as const,
        accent_color: data.user.full_name === 'Nitish' ? '#3b82f6' : '#10b981',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };

      setCurrentUser(matchedUser);
      localStorage.setItem('sahasiddhi_auth_user', JSON.stringify(matchedUser));
      onSuccess();
    } catch (err: any) {
      setErrorMsg(err.message || 'Authentication error.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-white  border border-slate-200  rounded-3xl max-w-md w-full p-8 shadow-2xl space-y-6">
        {/* Brand */}
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-blue-600 via-indigo-600 to-emerald-600 flex items-center justify-center text-white font-extrabold text-xl shadow-md mx-auto">
            स
          </div>
          <h2 className="text-2xl font-black tracking-tight text-slate-900 ">
            SAHASIDDHI
          </h2>
          <p className="text-xs text-slate-500 font-medium">
            Independent Accounts for Nitish &amp; Abyuday
          </p>
        </div>

        {errorMsg && (
          <div className="p-3.5 rounded-xl bg-rose-50  border border-rose-200  text-rose-700  text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleAuthSubmit} className="space-y-4">
          {/* Identity Selection */}
          <div>
            <label className="text-xs font-bold text-slate-700  uppercase tracking-wider block mb-2">
              Identity Profile
            </label>
            <div className="grid grid-cols-2 gap-3">
              {(['Nitish', 'Abyuday'] as const).map((name) => {
                const isSelected = fullName === name;
                return (
                  <button
                    key={name}
                    type="button"
                    onClick={() => {
                      setFullName(name);
                      setEmail(`${name.toLowerCase()}@sahasiddhi.com`);
                    }}
                    className={`p-3 rounded-2xl border text-left transition-all flex items-center gap-2.5 ${
                      isSelected
                        ? 'border-blue-600 bg-blue-50/60  shadow-xs ring-1 ring-blue-600 text-slate-900 '
                        : 'border-slate-200  text-slate-600 '
                    }`}
                  >
                    <div
                      className="w-7 h-7 rounded-full flex items-center justify-center font-bold text-white text-xs"
                      style={{ backgroundColor: name === 'Nitish' ? '#3b82f6' : '#10b981' }}
                    >
                      {name.charAt(0)}
                    </div>
                    <span className="text-xs font-bold">{name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="text-xs font-bold text-slate-700  uppercase tracking-wider block mb-1">
              Email Address
            </label>
            <div className="relative">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-slate-50  border border-slate-300  rounded-xl px-4 py-2.5 text-sm text-slate-900  outline-none focus:border-blue-500 transition-all pl-10"
              />
              <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            </div>
          </div>

          <div>
            <label className="text-xs font-bold text-slate-700  uppercase tracking-wider block mb-1">
              Personal Password
            </label>
            <div className="relative">
              <input
                type="password"
                required
                placeholder="Enter your personal password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-slate-50  border border-slate-300  rounded-xl px-4 py-2.5 text-sm text-slate-900  outline-none focus:border-blue-500 transition-all pl-10"
              />
              <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            </div>
          </div>

          {isRegisterMode && (
            <div>
              <label className="text-xs font-bold text-slate-700  uppercase tracking-wider block mb-1">
                Circle Invitation Code (Optional for Friend 2)
              </label>
              <input
                type="text"
                placeholder="e.g. SAHA-NA-2026"
                value={inviteCode}
                onChange={(e) => setInviteCode(e.target.value)}
                className="w-full bg-slate-50  border border-slate-300  rounded-xl px-4 py-2.5 text-sm text-slate-900  outline-none focus:border-blue-500 transition-all"
              />
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold text-sm shadow-md transition-all flex items-center justify-center gap-2"
          >
            {loading ? (
              <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : isRegisterMode ? (
              'Create Independent Account'
            ) : (
              `Log in as ${fullName}`
            )}
          </button>
        </form>

        <div className="flex items-center justify-between pt-2 border-t border-slate-100  text-xs">
          <button
            type="button"
            onClick={() => setIsRegisterMode(!isRegisterMode)}
            className="text-blue-600  font-semibold hover:underline"
          >
            {isRegisterMode ? 'Already have an account? Log in' : 'First time? Register account'}
          </button>

          <span className="text-slate-400 flex items-center gap-1 text-[11px]">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" /> Supabase Auth
          </span>
        </div>
      </div>
    </div>
  );
};
