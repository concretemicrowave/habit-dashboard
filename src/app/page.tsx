'use client';

import { useEffect } from 'react';
import { useHabitStore } from '@/stores/habitStore';
import { useMidnightRefresh } from '@/hooks/useMidnightRefresh';
import { TopNav } from '@/components/layout/TopNav';
import DashboardView from '@/components/dashboard/DashboardView';
import CalendarView from '@/components/calendar/CalendarView';
import { HabitModal } from '@/components/modals/HabitModal';
import { SectionManagerModal } from '@/components/modals/SectionManagerModal';
import { CelebrationOverlay } from '@/components/modals/CelebrationOverlay';

export default function Home() {
  const loadState = useHabitStore(s => s.loadState);
  const updateStreak = useHabitStore(s => s.updateStreak);
  const loaded = useHabitStore(s => s.loaded);
  const activeTab = useHabitStore(s => s.ui.activeTab);

  useMidnightRefresh();

  useEffect(() => {
    loadState().then(() => {
      // Update streak after state is loaded
      setTimeout(() => {
        useHabitStore.getState().updateStreak();
      }, 0);
    });
  }, [loadState]);

  // Keyboard shortcuts
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      const state = useHabitStore.getState();
      if (e.key === 'Escape') {
        if (state.ui.habitModalOpen) state.closeHabitModal();
        if (state.ui.sectionModalOpen) state.closeSectionModal();
        if (state.ui.celebrationOpen) state.closeCelebration();
        if (state.ui.dayDetailOpen) state.closeDayDetail();
      }
    };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, []);

  if (!loaded) {
    return (
      <div
        style={{
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: 'var(--bg)',
        }}
      >
        <div style={{ color: 'var(--text-muted)', fontSize: '1rem' }}>Loading...</div>
      </div>
    );
  }

  return (
    <>
      <TopNav />
      <main
        style={{
          maxWidth: '1400px',
          margin: '0 auto',
          padding: '28px 32px 48px',
        }}
      >
        {activeTab === 'today' && <DashboardView />}
        {activeTab === 'calendar' && <CalendarView />}
      </main>

      {/* Modals */}
      <HabitModal />
      <SectionManagerModal />
      <CelebrationOverlay />
    </>
  );
}
