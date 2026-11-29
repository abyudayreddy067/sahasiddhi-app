'use client';

import React from 'react';
import { useApp } from '@/context/AppContext';
import {
  History,
  Calendar,
  UserCheck,
  ShieldAlert,
  ArrowRight
} from 'lucide-react';

export const TargetHistory: React.FC = () => {
  const { friends, tasks, targets } = useApp();

  return (
    <div className="p-8 space-y-6 max-w-7xl mx-auto">
      <div className="bg-slate-900/60 p-6 rounded-2xl border border-slate-800 backdrop-blur-xl">
        <div className="flex items-center gap-2 text-indigo-400 text-xs font-semibold uppercase tracking-wider mb-1">
          <History className="w-4 h-4 text-indigo-400" />
          <span>Audit Log & Effective-Date Records</span>
        </div>
        <h2 className="text-xl font-bold text-white">Target Modification History</h2>
        <p className="text-xs text-slate-400 mt-1">
          Every change made by the Head is permanently recorded with effective date periods. Historical days compute with historical targets.
        </p>
      </div>

      <div className="bg-slate-900/60 border border-slate-800 rounded-2xl overflow-hidden backdrop-blur-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-950/60 text-slate-400 uppercase tracking-wider border-b border-slate-800">
              <tr>
                <th className="py-3 px-6">Habit</th>
                <th className="py-3 px-4">Friend</th>
                <th className="py-3 px-4">Target Value</th>
                <th className="py-3 px-4">Effective Range</th>
                <th className="py-3 px-4">Authorized By (Head)</th>
                <th className="py-3 px-6">Reason for Change</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {targets.map((tgt) => {
                const task = tasks.find((t) => t.id === tgt.task_id);
                const user = friends.find((f) => f.id === tgt.user_id);
                const head = friends.find((f) => f.id === tgt.set_by_head_id);

                return (
                  <tr key={tgt.id} className="hover:bg-slate-800/30">
                    <td className="py-3.5 px-6 font-semibold text-white">{task?.title || tgt.task_id}</td>
                    <td className="py-3.5 px-4 text-slate-300">{user?.full_name}</td>
                    <td className="py-3.5 px-4 font-bold text-indigo-300">
                      {tgt.target_value} {task?.unit}
                    </td>
                    <td className="py-3.5 px-4 font-mono text-slate-400">
                      {tgt.effective_from} → {tgt.effective_to ? tgt.effective_to : 'Active'}
                    </td>
                    <td className="py-3.5 px-4 text-slate-300">{head?.full_name}</td>
                    <td className="py-3.5 px-6 text-slate-400">{tgt.change_reason || 'Initial target setup'}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
