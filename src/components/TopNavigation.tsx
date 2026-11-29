'use client';

import React from 'react';
import { useApp } from '@/context/AppContext';
import {
  User,
  Users,
  CheckCircle2,
  Calendar,
  ListTodo,
  Crown,
  BarChart3,
  TrendingUp,
  Activity
} from 'lucide-react';

export const TopNavigation: React.FC = () => {
  const {
    activeTab,
    setActiveTab,
    currentUser,
    setCurrentUser,
    friends,
    group
  } = useApp();

  const isHead = group.current_head_id === currentUser.id;

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#E8E2D5] transition-colors select-none">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Brand */}
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#C2820C] flex items-center justify-center text-white font-bold text-lg shadow-sm">
              S
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-serif font-bold text-base tracking-tight text-[#2B2521]">
                  SAHASIDDHI
                </span>
                <span className="text-[10px] font-medium px-1.5 py-0.2 rounded bg-[#F2EDE2] text-[#A16207] border border-[#DFD7C7]">
                  सहसिद्धि
                </span>
              </div>
              <p className="text-[11px] text-[#78716C] font-medium -mt-0.5">
                Nitish &amp; Abyuday
              </p>
            </div>
          </div>

          {/* DEDICATED INDEPENDENT FRIEND TABS */}
          <div className="flex items-center p-1 bg-[#EFEAE1] rounded-xl border border-[#DFD7C7] shadow-xs">
            {friends.map((friend) => {
              const isSelected = currentUser.id === friend.id;
              const isFriendHead = group.current_head_id === friend.id;
              return (
                <button
                  key={friend.id}
                  onClick={() => {
                    setCurrentUser(friend);
                    setActiveTab(friend.id === 'usr_nitish' ? 'nitish-tab' : 'abyuday-tab');
                  }}
                  className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                    isSelected
                      ? 'bg-white text-[#2B2521] shadow-xs border border-[#DFD7C7]'
                      : 'text-[#78716C] hover:text-[#2B2521]'
                  }`}
                >
                  <div
                    className="w-4 h-4 rounded-full flex items-center justify-center text-[10px] font-bold text-white shadow-xs"
                    style={{ backgroundColor: friend.id === 'usr_nitish' ? '#C2820C' : '#15803D' }}
                  >
                    {friend.full_name.charAt(0)}
                  </div>
                  <span>{friend.full_name}</span>
                  {isFriendHead && (
                    <Crown className="w-3 h-3 text-[#C2820C] fill-[#C2820C]" />
                  )}
                </button>
              );
            })}
          </div>

          {/* User profile indicator */}
          <div className="flex items-center gap-2 text-xs font-semibold text-[#78716C]">
            <span className="w-2 h-2 rounded-full bg-[#15803D]" />
            <span>{currentUser.full_name}&apos;s Session</span>
          </div>
        </div>

        {/* Clean Secondary Navigation */}
        <div className="flex items-center space-x-1 sm:space-x-3 overflow-x-auto py-2 border-t border-[#E8E2D5] no-scrollbar text-xs font-medium">
          <button
            onClick={() => setActiveTab(currentUser.id === 'usr_nitish' ? 'nitish-tab' : 'abyuday-tab')}
            className={`px-3 py-1.5 rounded-lg whitespace-nowrap transition-all flex items-center gap-1.5 ${
              activeTab === 'nitish-tab' || activeTab === 'abyuday-tab'
                ? 'bg-[#F5EEDC] text-[#9A6700] border border-[#DFD3BA] font-semibold'
                : 'text-[#78716C] hover:text-[#2B2521]'
            }`}
          >
            <User className="w-3.5 h-3.5" />
            <span>My Tasks &amp; Habits ({currentUser.full_name})</span>
          </button>

          <button
            onClick={() => setActiveTab('calendar-stats')}
            className={`px-3 py-1.5 rounded-lg whitespace-nowrap transition-all flex items-center gap-1.5 ${
              activeTab === 'calendar-stats'
                ? 'bg-[#F5EEDC] text-[#9A6700] border border-[#DFD3BA] font-semibold'
                : 'text-[#78716C] hover:text-[#2B2521]'
            }`}
          >
            <Calendar className="w-3.5 h-3.5" />
            <span>Interactive Calendar</span>
          </button>

          <button
            onClick={() => setActiveTab('dedicated-stats')}
            className={`px-3 py-1.5 rounded-lg whitespace-nowrap transition-all flex items-center gap-1.5 ${
              activeTab === 'dedicated-stats'
                ? 'bg-[#F5EEDC] text-[#9A6700] border border-[#DFD3BA] font-semibold'
                : 'text-[#78716C] hover:text-[#2B2521]'
            }`}
          >
            <BarChart3 className="w-3.5 h-3.5" />
            <span>Dedicated Statistics</span>
          </button>

          <button
            onClick={() => setActiveTab('weekly-review')}
            className={`px-3 py-1.5 rounded-lg whitespace-nowrap transition-all flex items-center gap-1.5 ${
              activeTab === 'weekly-review'
                ? 'bg-[#F5EEDC] text-[#9A6700] border border-[#DFD3BA] font-semibold'
                : 'text-[#78716C] hover:text-[#2B2521]'
            }`}
          >
            <TrendingUp className="w-3.5 h-3.5" />
            <span>Weekly Review</span>
          </button>

          <button
            onClick={() => setActiveTab('shared-hub')}
            className={`px-3 py-1.5 rounded-lg whitespace-nowrap transition-all flex items-center gap-1.5 ${
              activeTab === 'shared-hub'
                ? 'bg-[#F5EEDC] text-[#9A6700] border border-[#DFD3BA] font-semibold'
                : 'text-[#78716C] hover:text-[#2B2521]'
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            <span>Shared Companion</span>
          </button>

          <button
            onClick={() => setActiveTab('planner')}
            className={`px-3 py-1.5 rounded-lg whitespace-nowrap transition-all flex items-center gap-1.5 ${
              activeTab === 'planner'
                ? 'bg-[#F5EEDC] text-[#9A6700] border border-[#DFD3BA] font-semibold'
                : 'text-[#78716C] hover:text-[#2B2521]'
            }`}
          >
            <ListTodo className="w-3.5 h-3.5" />
            <span>Planner</span>
          </button>

          <button
            onClick={() => setActiveTab('head-selection')}
            className={`px-3 py-1.5 rounded-lg whitespace-nowrap transition-all flex items-center gap-1.5 ${
              activeTab === 'head-selection'
                ? 'bg-[#F5EEDC] text-[#9A6700] border border-[#DFD3BA] font-semibold'
                : 'text-[#78716C] hover:text-[#2B2521]'
            }`}
          >
            <Crown className="w-3.5 h-3.5" />
            <span>Mutual Head Approval</span>
          </button>
        </div>
      </div>
    </header>
  );
};
