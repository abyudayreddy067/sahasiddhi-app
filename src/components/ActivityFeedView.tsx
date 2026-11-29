'use client';

import React from 'react';
import { useApp } from '@/context/AppContext';
import {
  Activity,
  CheckCircle2,
  TrendingUp,
  PlusCircle,
  Crown,
  Calendar,
  Sparkles,
  Inbox
} from 'lucide-react';

export const ActivityFeedView: React.FC = () => {
  const { activityEvents } = useApp();

  return (
    <div className="space-y-6 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="bg-white  border border-slate-200/80  rounded-3xl p-6 sm:p-8 shadow-xs">
        <div className="flex items-center gap-2 text-xs font-bold text-blue-600  uppercase tracking-wider mb-1">
          <Activity className="w-4 h-4" />
          <span>Shared Accountability &amp; Activity Stream</span>
        </div>
        <h1 className="text-xl sm:text-2xl font-bold text-slate-900 ">
          Live Circle Activity
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-1">
          Realtime feed of completed habits, newly configured frequencies, and target milestones.
        </p>
      </div>

      <div className="bg-white  border border-slate-200/80  rounded-3xl p-6 shadow-xs space-y-4">
        {activityEvents.length === 0 ? (
          <div className="py-16 text-center text-slate-400 text-xs">
            <Inbox className="w-8 h-8 mx-auto mb-2 opacity-40" />
            No activities recorded yet. Start by logging your dynamic habits.
          </div>
        ) : (
          activityEvents.map((act) => (
            <div
              key={act.id}
              className="p-4 rounded-2xl border border-slate-100  bg-slate-50/50  flex items-start gap-4 transition-all"
            >
              <div className="p-2 rounded-xl bg-blue-50  text-blue-600  mt-0.5">
                {act.event_type === 'habit_completed' ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                ) : act.event_type === 'habit_created' ? (
                  <PlusCircle className="w-4 h-4 text-blue-500" />
                ) : (
                  <Sparkles className="w-4 h-4 text-amber-500" />
                )}
              </div>
              <div className="flex-1">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-bold text-slate-900 ">{act.title}</h4>
                  <span className="text-[10px] text-slate-400">
                    {new Date(act.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
                <p className="text-xs text-slate-600  mt-1">{act.description}</p>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
