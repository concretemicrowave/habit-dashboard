'use client';

import { useMemo } from 'react';
import { useHabitStore } from '@/stores/habitStore';
import { calculateMonthlyComparison } from '@/lib/utils';
import { CONFIG } from '@/lib/constants';

export default function MonthlyChart() {
  const habits = useHabitStore((s) => s.habits);
  const dailyLogs = useHabitStore((s) => s.dailyLogs);

  const months = useMemo(
    () => calculateMonthlyComparison(habits, dailyLogs),
    [habits, dailyLogs]
  );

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
          Monthly Comparison
        </span>
      </div>

      {/* Bar chart */}
      <div
        style={{
          display: 'flex',
          alignItems: 'flex-end',
          gap: '8px',
          height: '180px',
          padding: '16px 0',
          borderBottom: '1px solid var(--border)',
        }}
      >
        {months.map((m) => {
          const height =
            m.daysWithData > 0 ? Math.max((m.avg / 100) * 100, 4) : 4;

          let barColor = 'var(--bar-default)';
          if (m.avg >= CONFIG.GREEN_THRESHOLD) {
            barColor = 'var(--green)';
          } else if (m.avg >= CONFIG.YELLOW_THRESHOLD) {
            barColor = 'var(--yellow)';
          }

          return (
            <div
              key={m.label}
              style={{
                flex: 1,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '8px',
                height: '100%',
                justifyContent: 'flex-end',
              }}
            >
              {/* Percentage value above bar */}
              <span
                className="font-mono"
                style={{
                  fontSize: '0.6875rem',
                  fontWeight: 600,
                  color: 'var(--text-secondary)',
                }}
              >
                {m.daysWithData > 0 ? `${m.avg}%` : ''}
              </span>

              {/* Bar */}
              <div
                style={{
                  width: '100%',
                  maxWidth: '48px',
                  borderRadius: '6px 6px 0 0',
                  transition: 'height 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
                  minHeight: '4px',
                  height: `${height}%`,
                  background: barColor,
                }}
              />

              {/* Month label */}
              <span
                style={{
                  fontSize: '0.6875rem',
                  color: 'var(--text-muted)',
                  fontWeight: 600,
                }}
              >
                {m.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
