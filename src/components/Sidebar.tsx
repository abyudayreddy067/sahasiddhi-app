'use client';

import React from 'react';
import { useApp } from '@/context/AppContext';
import {
  LayoutDashboard,
  CalendarCheck,
  Calendar,
  Sliders,
  BarChart3,
  ListTodo,
  Trophy,
  Target,
  Crown,
  Bell,
  Sun,
  Moon,
  Users,
  ShieldCheck,
  History,
  TrendingUp,
  Award
} from 'lucide-react';

interface SidebarProps {
  collapsed?: boolean;
}

export const Sidebar: React.FC<SidebarProps> = () => {
  const {
    activeTab,
    setActiveTab,
    currentUser,
    setCurrentUser,
    friends,
    group,
    theme,
    toggleTheme,
    notifications
  } = useApp();

  const otherFriend = friends.find((f) => f.id !== currentUser.id) || friends[1];
  const isHead = group.current_head_id === currentUser.id;
  const unreadNotifs = notifications.filter((n) => !n.is_read).length;

  const navItems = [
    { id: 'dashboard', label: 'Main Dashboard', icon: LayoutDashboard },
    { id: 'daily-tracker', label: 'Daily Habit Tracker', icon: CalendarCheck },
    { id: 'calendar', label: 'Consistency Heatmap', icon: Calendar },
    { id: 'task-ownership', label: 'Task Owner Analytics', icon: BarChart3 },
    { id: 'competition', label: 'Competition & Ranks', icon: Trophy },
    { id: 'todos', label: 'Daily Planner / Todos', icon: ListTodo },
    { id: 'habits-management', label: 'Habit Management', icon: Sliders },
    { id: 'target-history', label: 'Target History', icon: History },
    { id: 'monthly-report', label: 'Monthly Report', icon: TrendingUp },
    { id: 'yearly-report', label: 'Yearly Overview', icon: Award },
    { id: 'goals', label: 'Long-term Goals', icon: Target },
    { id: 'head-selection', label: 'Mutual Head Selection', icon: Crown },
    { id: 'notifications', label: 'Notifications', icon: Bell, badge: unreadNotifs }
  ];

  return (
    <aside className="w-64 border-r border-slate-800 bg-slate-900/60 backdrop-blur-xl flex flex-col h-screen sticky top-0 transition-all select-none">
      {/* Brand Header */}
      <div className="p-5 border-b border-slate-800/80 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 to-violet-500 flex items-center justify-center shadow-lg shadow-indigo-500/20 text-white font-bold text-lg tracking-wider">
            स
          </div>
          <div>
            <h1 className="font-bold text-base bg-gradient-to-r from-indigo-200 via-white to-violet-200 bg-clip-text text-transparent">
              SAHASIDDHI
            </h1>
            <p className="text-[10px] tracking-wider uppercase text-slate-400 font-medium">सहसिद्धि • Two Friends</p>
          </div>
        </div>
      </div>

      {/* Friend Switcher (Instant Mutual Switch for Dual-Account Demo) */}
      <div className="px-4 py-3 bg-slate-950/40 border-b border-slate-800/60">
        <div className="flex items-center justify-between mb-2">
          <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
            <Users className="w-3.5 h-3.5 text-indigo-400" /> Active Account
          </span>
          {isHead && (
            <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
              <Crown className="w-3 h-3 text-amber-400" /> Head
            </span>
          )}
        </div>
        <div className="grid grid-cols-2 gap-2">
          {friends.map((friend) => {
            const isActive = friend.id === currentUser.id;
            return (
              <button
                key={friend.id}
                onClick={() => setCurrentUser(friend)}
                className={`flex items-center gap-2 p-1.5 rounded-lg border text-left transition-all ${
                  isActive
                    ? 'border-indigo-500 bg-indigo-500/10 text-white shadow-sm'
                    : 'border-slate-800 hover:border-slate-700 text-slate-400 hover:text-slate-200'
                }`}
              >
                <div
                  className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold text-white shadow"
                  style={{ backgroundColor: friend.accent_color }}
                >
                  {friend.full_name.charAt(0)}
                </div>
                <div className="overflow-hidden">
                  <p className="text-xs font-medium truncate">{friend.full_name.split(' ')[0]}</p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Nav Links */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1 scrollbar-thin scrollbar-thumb-slate-800">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                isActive
                  ? 'bg-gradient-to-r from-indigo-600 to-indigo-700 text-white shadow-md shadow-indigo-600/20'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
              }`}
            >
              <div className="flex items-center gap-3">
                <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                <span>{item.label}</span>
              </div>
              {item.badge ? (
                <span className="px-1.5 py-0.2 rounded-full text-[10px] font-bold bg-rose-500 text-white">
                  {item.badge}
                </span>
              ) : null}
            </button>
          );
        })}
      </nav>

      {/* Footer & Theme toggle */}
      <div className="p-3 border-t border-slate-800/80 flex items-center justify-between bg-slate-950/20 text-xs text-slate-400">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-emerald-400" />
          <span>RLS & Realtime Sync</span>
        </div>
        <button
          onClick={toggleTheme}
          className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
          title="Toggle Light/Dark Theme"
        >
          {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-indigo-400" />}
        </button>
      </div>
    </aside>
  );
};
