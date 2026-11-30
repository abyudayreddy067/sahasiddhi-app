'use client';

import React, { useState, useEffect } from 'react';
import { useApp } from '@/context/AppContext';
import { TopNavigation } from '@/components/TopNavigation';
import { FriendPersonalDashboard } from '@/components/FriendPersonalDashboard';
import { InteractiveCalendarView } from '@/components/InteractiveCalendarView';
import { DedicatedStatisticsView } from '@/components/DedicatedStatisticsView';
import { SharedHubView } from '@/components/SharedHubView';
import { WeeklyReviewView } from '@/components/WeeklyReviewView';
import { DailyTodoPlanner } from '@/components/DailyTodoPlanner';
import { HeadSelection } from '@/components/HeadSelection';
import { SupabaseAuthModal } from '@/components/SupabaseAuthModal';

// Complete Life Development System Modules
import { SixPillarsView } from '@/components/SixPillarsView';
import { LifeVisionRoadmapView } from '@/components/LifeVisionRoadmapView';
import { KnowledgeVaultView } from '@/components/KnowledgeVaultView';
import { DecisionJournalView } from '@/components/DecisionJournalView';
import { DigitalDisciplineView } from '@/components/DigitalDisciplineView';
import { SundayLifeAuditView } from '@/components/SundayLifeAuditView';
import { LifeBalanceDashboardView } from '@/components/LifeBalanceDashboardView';
import { MutualChallengesView } from '@/components/MutualChallengesView';

export default function Home() {
  const { activeTab, currentUser } = useApp();
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [checkingAuth, setCheckingAuth] = useState<boolean>(true);

  useEffect(() => {
    const authUser = localStorage.getItem('sahasiddhi_auth_user');
    if (authUser) {
      setIsAuthenticated(true);
    } else {
      setIsAuthenticated(false);
    }
    setCheckingAuth(false);
  }, []);

  const handleLoginSuccess = () => {
    setIsAuthenticated(true);
  };

  const renderCurrentView = () => {
    switch (activeTab) {
      case 'nitish-tab':
        return <FriendPersonalDashboard friendId="usr_nitish" />;
      case 'abyuday-tab':
        return <FriendPersonalDashboard friendId="usr_abyuday" />;
      case 'calendar-stats':
        return <InteractiveCalendarView />;
      case 'dedicated-stats':
        return <DedicatedStatisticsView />;
      case 'weekly-review':
        return <WeeklyReviewView />;
      case 'shared-hub':
        return <SharedHubView />;
      case 'planner':
        return <DailyTodoPlanner />;
      case 'head-selection':
        return <HeadSelection />;
      case 'six-pillars':
        return <SixPillarsView />;
      case 'life-balance':
        return <LifeBalanceDashboardView />;
      case 'life-vision':
        return <LifeVisionRoadmapView />;
      case 'knowledge-vault':
        return <KnowledgeVaultView />;
      case 'decision-journal':
        return <DecisionJournalView />;
      case 'digital-discipline':
        return <DigitalDisciplineView />;
      case 'sunday-audit':
        return <SundayLifeAuditView />;
      case 'mutual-challenges':
        return <MutualChallengesView />;
      default:
        return <FriendPersonalDashboard friendId={currentUser.id as any} />;
    }
  };

  if (checkingAuth) {
    return (
      <div className="min-h-screen bg-[#FAF8F5] flex items-center justify-center text-[#2B2521] text-xs font-mono">
        <span className="w-5 h-5 border-2 border-[#C2820C] border-t-transparent rounded-full animate-spin mr-3" />
        Loading SahaSiddhi Productivity System...
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F5] font-sans">
      {!isAuthenticated && <SupabaseAuthModal onSuccess={handleLoginSuccess} />}
      <TopNavigation />
      <main className="flex-1 pb-16">{renderCurrentView()}</main>
    </div>
  );
}
