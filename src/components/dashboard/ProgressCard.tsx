'use client';

import { useMemo } from 'react';
import { useHabitStore } from '@/stores/habitStore';
import {
  getToday,
  calculateDailyXP,
  getTotalPossibleXPForDate,
  getDayPercent,
} from '@/lib/utils';

export default function ProgressCard() {
  const habits = useHabitStore((s) => s.habits);
  const dailyLogs = useHabitStore((s) => s.dailyLogs);

  const today = getToday();

  const earned = useMemo(
    () => calculateDailyXP(today, habits, dailyLogs),
    [today, habits, dailyLogs]
  );

  const total = useMemo(
    () => getTotalPossibleXPForDate(today, habits, dailyLogs),
    [today, habits, dailyLogs]
  );

  const percent = useMemo(
    () => getDayPercent(today, habits, dailyLogs),
    [today, habits, dailyLogs]
  );

  return (
    <section
      style={{
        background: 'var(--card)',
        borderRadius: 'var(--radius)',
        padding: 28,
        boxShadow: 'var(--shadow)',
        transition: 'box-shadow 0.3s ease, transform 0.3s ease',
        animation: 'fadeUp 0.5s ease-out both',
        animationDelay: '0.2s',
      }}
    >
      {/* Header */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 16,
        }}
      >
        <h3
          style={{
            fontSize: '1rem',
            fontWeight: 700,
            letterSpacing: '-0.01em',
          }}
        >
          Daily Progress
        </h3>
        <span
          style={{
            fontSize: '1.5rem',
            fontWeight: 700,
            color: 'var(--accent)',
            fontFamily: "'JetBrains Mono', monospace",
          }}
        >
          {percent}%
        </span>
      </div>

      {/* Progress bar */}
      <div
        style={{
          background: 'var(--bg)',
          height: 10,
          borderRadius: 5,
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            height: '100%',
            background: 'var(--accent)',
            borderRadius: 5,
            width: `${percent}%`,
            transition: 'width 0.6s cubic-bezier(0.4, 0, 0.2, 1)',
            position: 'relative',
            overflow: 'hidden',
          }}
        >
          {/* Shimmer animation overlay */}
          <div
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              background:
                'linear-gradient(90deg, transparent, rgba(255,255,255,0.3), transparent)',
              animation: 'shimmer 2s infinite',
            }}
          />
        </div>
      </div>

      {/* Stats row */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          marginTop: 10,
          fontSize: '0.75rem',
        }}
      >
        <span
          style={{
            color: 'var(--accent)',
            fontWeight: 600,
            fontFamily: "'JetBrains Mono', monospace",
          }}
        >
          {earned} XP earned
        </span>
        <span
          style={{
            color: 'var(--text-muted)',
            fontFamily: "'JetBrains Mono', monospace",
          }}
        >
          {total} XP possible
        </span>
      </div>

      {/* Threshold badges */}
      <div
        style={{
          display: 'flex',
          gap: 14,
          marginTop: 14,
          paddingTop: 14,
          borderTop: '1px solid var(--border)',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            fontSize: '0.6875rem',
            color: 'var(--text-muted)',
            fontWeight: 500,
          }}
        >
          <div
            style={{
              width: 8,
              height: 8,
              borderRadius: 2,
              background: 'var(--green)',
            }}
          />
          <span>80%+</span>
        </div>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            fontSize: '0.6875rem',
            color: 'var(--text-muted)',
            fontWeight: 500,
          }}
        >
          <div
            style={{
              width: 8,
              height: 8,
              borderRadius: 2,
              background: 'var(--yellow)',
            }}
          />
          <span>50%+</span>
        </div>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            fontSize: '0.6875rem',
            color: 'var(--text-muted)',
            fontWeight: 500,
          }}
        >
          <div
            style={{
              width: 8,
              height: 8,
              borderRadius: 2,
              background: 'var(--bg)',
              border: '1px solid var(--border)',
            }}
          />
          <span>&lt;50%</span>
        </div>
      </div>

    </section>
  );
}
