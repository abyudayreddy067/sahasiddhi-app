'use client';

import React from 'react';
import { useApp } from '@/context/AppContext';
import {
  Bell,
  CheckCircle2,
  Clock,
  Sparkles,
  ShieldCheck,
  UserCheck
} from 'lucide-react';

export const NotificationsView: React.FC = () => {
  const { notifications, markNotificationRead, setActiveTab } = useApp();

  return (
    <div className="p-8 space-y-6 max-w-4xl mx-auto">
      <div className="bg-slate-900/60 p-6 rounded-2xl border border-slate-800 backdrop-blur-xl flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2 text-indigo-400 text-xs font-semibold uppercase tracking-wider mb-1">
            <Bell className="w-4 h-4 text-indigo-400" />
            <span>Mutual Activity & Reminders Stream</span>
          </div>
          <h2 className="text-xl font-bold text-white">In-App Notifications</h2>
          <p className="text-xs text-slate-400 mt-1">
            Live updates on friend habit completions, target adjustments, and pending Head approvals.
          </p>
        </div>
      </div>

      <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 backdrop-blur-xl space-y-3">
        {notifications.length === 0 ? (
          <div className="py-12 text-center text-slate-500 text-xs">
            No unread notifications at the moment. You are up to date!
          </div>
        ) : (
          notifications.map((n) => (
            <div
              key={n.id}
              className={`p-4 rounded-xl border flex items-center justify-between gap-4 transition-all ${
                n.is_read
                  ? 'bg-slate-950/40 border-slate-800/60 text-slate-400'
                  : 'bg-slate-950/80 border-indigo-500/40 text-slate-200 shadow-md shadow-indigo-950/20'
              }`}
            >
              <div className="flex items-start gap-3">
                <div className="w-2 h-2 rounded-full bg-indigo-500 mt-1.5" />
                <div>
                  <h4 className="text-sm font-bold text-white">{n.title}</h4>
                  <p className="text-xs text-slate-300 mt-0.5">{n.message}</p>
                  <span className="text-[10px] text-slate-500 mt-1 block">
                    {new Date(n.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              </div>

              {!n.is_read && (
                <button
                  onClick={() => markNotificationRead(n.id)}
                  className="px-3 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-slate-300 transition-colors whitespace-nowrap"
                >
                  Mark as Read
                </button>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
};
