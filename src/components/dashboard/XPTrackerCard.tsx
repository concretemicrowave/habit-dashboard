'use client';

import { useMemo } from 'react';
import { useHabitStore } from '@/stores/habitStore';
import { calculateWeeklyXP, calculateMonthlyXP, getMonthName, getToday } from '@/lib/utils';
import { BoltIcon } from '@/components/ui/icons';
import WeekGrid from './WeekGrid';

export default function XPTrackerCard() {
  const habits = useHabitStore((s) => s.habits);
  const dailyLogs = useHabitStore((s) => s.dailyLogs);

  const weeklyXP = useMemo(
    () => calculateWeeklyXP(habits, dailyLogs),
    [habits, dailyLogs]
  );

  const monthlyXP = useMemo(
    () => calculateMonthlyXP(habits, dailyLogs),
    [habits, dailyLogs]
  );

  const monthName = useMemo(() => getMonthName(getToday()), []);

  return (
    <section
      style={{
        background: 'var(--card)',
        borderRadius: 'var(--radius)',
        padding: 28,
        boxShadow: 'var(--shadow)',
        transition: 'box-shadow 0.3s ease, transform 0.3s ease',
        animation: 'fadeUp 0.5s ease-out both',
        animationDelay: '0.05s',
      }}
    >
      {/* Card Header */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 4,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <div
            style={{
              width: 42,
              height: 42,
              borderRadius: 'var(--radius-sm)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
              background: 'var(--accent-light)',
              color: 'var(--accent)',
            }}
          >
            <BoltIcon className="w-5 h-5" />
          </div>
          <h2
            style={{
              fontSize: '1.25rem',
              fontWeight: 700,
              letterSpacing: '-0.02em',
            }}
          >
            XP Tracker
          </h2>
        </div>
        <span
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            padding: '5px 14px',
            borderRadius: 999,
            fontSize: '0.75rem',
            fontWeight: 600,
            background: 'var(--bg)',
            color: 'var(--text-secondary)',
            border: '1px solid var(--border)',
          }}
        >
          Week
        </span>
      </div>

      {/* Description */}
      <p
        style={{
          fontSize: '0.8125rem',
          color: 'var(--text-muted)',
          marginBottom: 20,
          lineHeight: 1.5,
        }}
      >
        Track your daily XP and see how your week is shaping up
      </p>

      {/* Stats Row */}
      <div
        style={{
          display: 'flex',
          alignItems: 'flex-end',
          gap: 32,
          marginBottom: 24,
        }}
      >
        {/* Weekly XP - Main stat */}
        <div>
          <div
            style={{
              fontSize: '2.25rem',
              fontWeight: 700,
              letterSpacing: '-0.03em',
              lineHeight: 1.1,
              fontFamily: "'JetBrains Mono', monospace",
            }}
          >
            {weeklyXP}
            <span
              style={{
                fontSize: '1rem',
                color: 'var(--text-muted)',
                fontWeight: 500,
                marginLeft: 2,
              }}
            >
              XP
            </span>
          </div>
          <div
            style={{
              fontSize: '0.8125rem',
              color: 'var(--text-muted)',
              marginTop: 2,
            }}
          >
            Mon&ndash;Sun
          </div>
        </div>

        {/* Monthly XP - Secondary stat */}
        <div
          style={{
            paddingLeft: 32,
            borderLeft: '1px solid var(--border)',
          }}
        >
          <div
            style={{
              fontSize: '1.25rem',
              fontWeight: 700,
              letterSpacing: '-0.02em',
              fontFamily: "'JetBrains Mono', monospace",
            }}
          >
            {monthlyXP}
            <span
              style={{
                fontSize: '0.75rem',
                color: 'var(--text-muted)',
                fontWeight: 500,
              }}
            >
              XP
            </span>
          </div>
          <div
            style={{
              fontSize: '0.8125rem',
              color: 'var(--text-muted)',
              marginTop: 2,
            }}
          >
            {monthName}
          </div>
        </div>
      </div>

      {/* Week Grid */}
      <WeekGrid />
    </section>
  );
}
