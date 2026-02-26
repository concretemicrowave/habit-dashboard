'use client';

import { useEffect } from 'react';
import { useHabitStore } from '@/stores/habitStore';

export function useTheme() {
  const theme = useHabitStore(s => s.settings.theme);

  useEffect(() => {
    const html = document.documentElement;
    if (theme === 'dark') {
      html.setAttribute('data-theme', 'dark');
    } else {
      html.removeAttribute('data-theme');
    }
  }, [theme]);

  return theme;
}
