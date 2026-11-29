'use client';

import React, { useState } from 'react';
import { useApp } from '@/context/AppContext';
import { Lock, UserCheck, KeyRound, Sparkles, AlertCircle, ShieldAlert } from 'lucide-react';

interface AuthModalProps {
  onSuccess: () => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({ onSuccess }) => {
  const { friends, setCurrentUser } = useApp();
  const [selectedProfileId, setSelectedProfileId] = useState<'usr_nitish' | 'usr_abyuday'>('usr_nitish');
  const [password, setPassword] = useState('');
  const [isSetupMode, setIsSetupMode] = useState(false);
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setLoading(true);

    try {
      if (isSetupMode) {
        if (password.length < 6) {
          setErrorMsg('Shared password must be at least 6 characters long.');
          setLoading(false);
          return;
        }
        if (password !== confirmPassword) {
          setErrorMsg('Passwords do not match.');
          setLoading(false);
          return;
        }

        const res = await fetch('/api/auth', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action: 'setup', newPassword: password })
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to setup shared password.');

        setIsSetupMode(false);
        setPassword('');
        setConfirmPassword('');
        setErrorMsg('Password created! Now log in with your selected profile.');
      } else {
        const res = await fetch('/api/auth', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            action: 'login',
            profileId: selectedProfileId,
            password
          })
        });
        const data = await res.json();

        if (data.requiresSetup) {
          setIsSetupMode(true);
          setErrorMsg('Initial setup required: Please establish your shared circle password.');
          setLoading(false);
          return;
        }

        if (!res.ok) throw new Error(data.error || 'Invalid credentials.');

        const user = friends.find((f) => f.id === selectedProfileId);
        if (user) setCurrentUser(user);
        onSuccess();
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'An error occurred.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-white  border border-slate-200  rounded-3xl max-w-md w-full p-8 shadow-2xl space-y-6">
        {/* Brand Header */}
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-blue-600 via-indigo-600 to-violet-600 flex items-center justify-center text-white font-extrabold text-xl shadow-md mx-auto">
            स
          </div>
          <h2 className="text-2xl font-black tracking-tight text-slate-900 ">
            SAHASIDDHI
          </h2>
          <p className="text-xs text-slate-500 font-medium">
            {isSetupMode ? 'First-Time Setup: Establish Shared Password' : 'One Shared System • Two Individual Journeys'}
          </p>
        </div>

        {errorMsg && (
          <div className="p-3.5 rounded-xl bg-rose-50  border border-rose-200  text-rose-700  text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {!isSetupMode && (
            <div>
              <label className="text-xs font-bold text-slate-700  uppercase tracking-wider block mb-2">
                1. Select Active Profile
              </label>
              <div className="grid grid-cols-2 gap-3">
                {friends.map((f) => {
                  const isSelected = selectedProfileId === f.id;
                  return (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setSelectedProfileId(f.id as any)}
                      className={`p-3 rounded-2xl border text-left transition-all flex items-center gap-3 ${
                        isSelected
                          ? 'border-blue-600 bg-blue-50/60  shadow-sm ring-1 ring-blue-600'
                          : 'border-slate-200  hover:border-slate-300 :border-slate-700'
                      }`}
                    >
                      <div
                        className="w-8 h-8 rounded-full flex items-center justify-center font-bold text-white text-xs shadow-xs"
                        style={{ backgroundColor: f.accent_color }}
                      >
                        {f.full_name.charAt(0)}
                      </div>
                      <div>
                        <p className="text-sm font-bold text-slate-900 ">{f.full_name}</p>
                        <p className="text-[10px] text-slate-500">Workspace</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div>
            <label className="text-xs font-bold text-slate-700  uppercase tracking-wider block mb-2">
              {isSetupMode ? 'Create Shared Circle Password' : '2. Enter Shared Password'}
            </label>
            <div className="relative">
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={isSetupMode ? 'Choose minimum 6 chars' : 'Enter circle password'}
                className="w-full bg-slate-50  border border-slate-300  rounded-xl px-4 py-2.5 text-sm text-slate-900  outline-none focus:border-blue-500 transition-all pl-10"
              />
              <KeyRound className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            </div>
          </div>

          {isSetupMode && (
            <div>
              <label className="text-xs font-bold text-slate-700  uppercase tracking-wider block mb-2">
                Confirm Shared Password
              </label>
              <input
                type="password"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter password"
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
            ) : isSetupMode ? (
              'Save & Establish Password'
            ) : (
              `Open ${selectedProfileId === 'usr_nitish' ? 'Nitish' : 'Abyuday'}'s Space`
            )}
          </button>
        </form>

        <div className="pt-2 text-center border-t border-slate-100 ">
          <p className="text-[11px] text-slate-400 flex items-center justify-center gap-1.5">
            <ShieldAlert className="w-3.5 h-3.5 text-amber-500" />
            Convenience shared password architecture. Both profiles share access.
          </p>
        </div>
      </div>
    </div>
  );
};
