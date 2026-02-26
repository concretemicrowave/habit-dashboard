'use client';

import { useHabitStore } from '@/stores/habitStore';
import { FlameIcon } from '@/components/ui/icons';

export default function StreakCard() {
  const currentStreak = useHabitStore((s) => s.settings.currentStreak);
  const bestStreak = useHabitStore((s) => s.settings.bestStreak);

  return (
    <section
      style={{
        background: 'var(--card)',
        borderRadius: 'var(--radius)',
        padding: 28,
        boxShadow: 'var(--shadow)',
        transition: 'box-shadow 0.3s ease, transform 0.3s ease',
        animation: 'fadeUp 0.5s ease-out both',
        animationDelay: '0.15s',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
      }}
    >
      {/* Flame icon box */}
      <div
        style={{
          width: 48,
          height: 48,
          borderRadius: 14,
          background: 'var(--warning-light)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: 'var(--warning)',
          marginBottom: 16,
        }}
      >
        <FlameIcon className="w-[22px] h-[22px]" />
      </div>

      {/* Streak value */}
      <div
        style={{
          fontSize: '2.5rem',
          fontWeight: 800,
          letterSpacing: '-0.03em',
          lineHeight: 1,
          fontFamily: "'JetBrains Mono', monospace",
        }}
      >
        {currentStreak}
        <span
          style={{
            fontSize: '0.875rem',
            color: 'var(--text-muted)',
            fontWeight: 500,
            marginLeft: 4,
          }}
        >
          days
        </span>
      </div>

      {/* Current Streak label */}
      <div
        style={{
          fontSize: '0.8125rem',
          fontWeight: 600,
          color: 'var(--text-secondary)',
          marginTop: 4,
        }}
      >
        Current Streak
      </div>

      {/* Best streak */}
      <div
        style={{
          fontSize: '0.75rem',
          color: 'var(--text-muted)',
          marginTop: 8,
        }}
      >
        Best: {bestStreak} days
      </div>
    </section>
  );
}
