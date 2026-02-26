'use client';

import { useMemo } from 'react';
import { useHabitStore } from '@/stores/habitStore';
import { calculateAllTimeStats } from '@/lib/utils';
import { CONFIG } from '@/lib/constants';

export default function AllTimeStats() {
  const habits = useHabitStore((s) => s.habits);
  const dailyLogs = useHabitStore((s) => s.dailyLogs);
  const bestStreak = useHabitStore((s) => s.settings.bestStreak);

  const stats = useMemo(
    () => calculateAllTimeStats(habits, dailyLogs, bestStreak),
    [habits, dailyLogs, bestStreak]
  );

  const statCards = [
    {
      value: stats.bestStreak,
      label: 'Best Streak',
      sub: 'consecutive days',
    },
    {
      value: stats.greenDays,
      label: 'Win Days',
      sub: `${CONFIG.GREEN_THRESHOLD}%+ completion`,
    },
    {
      value: stats.perfectDays,
      label: 'Perfect Days',
      sub: '100% completion',
    },
  ];

  return (
    <div
      style={{
        background: 'var(--card)',
        borderRadius: 'var(--radius)',
        padding: '28px',
        boxShadow: 'var(--shadow)',
      }}
    >
      {/* Section header */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '16px',
        }}
      >
        <span
          style={{
            fontSize: '0.75rem',
            textTransform: 'uppercase',
            letterSpacing: '0.08em',
            color: 'var(--text-muted)',
            fontWeight: 600,
          }}
        >
          All-Time Stats
        </span>
      </div>

      {/* Stats grid */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(3, 1fr)',
          gap: '16px',
        }}
      >
        {statCards.map((card) => (
          <div
            key={card.label}
            style={{
              background: 'var(--bg)',
              borderRadius: 'var(--radius-sm)',
              padding: '20px',
              textAlign: 'center',
            }}
          >
            <div
              className="font-mono"
              style={{
                fontSize: '2rem',
                fontWeight: 800,
                letterSpacing: '-0.03em',
                color: 'var(--accent)',
              }}
            >
              {card.value}
            </div>
            <div
              style={{
                fontSize: '0.75rem',
                textTransform: 'uppercase',
                letterSpacing: '0.08em',
                color: 'var(--text-muted)',
                fontWeight: 600,
                marginTop: '4px',
              }}
            >
              {card.label}
            </div>
            <div
              style={{
                fontSize: '0.8125rem',
                color: 'var(--text-secondary)',
                marginTop: '4px',
              }}
            >
              {card.sub}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
