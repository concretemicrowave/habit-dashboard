'use client';

import { useEffect } from 'react';
import { useHabitStore } from '@/stores/habitStore';

export function useMidnightRefresh() {
  const loadState = useHabitStore(s => s.loadState);
  const updateStreak = useHabitStore(s => s.updateStreak);

  useEffect(() => {
    let timeoutId: ReturnType<typeof setTimeout>;

    function schedule() {
      const now = new Date();
      const tomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
      const msUntilMidnight = tomorrow.getTime() - now.getTime();

      timeoutId = setTimeout(() => {
        loadState().then(() => updateStreak());
        schedule();
      }, msUntilMidnight + 500);
    }

    schedule();
    return () => clearTimeout(timeoutId);
  }, [loadState, updateStreak]);
}
