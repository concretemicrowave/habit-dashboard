'use client';

import { useMemo } from 'react';
import { useHabitStore } from '@/stores/habitStore';
import { calculateHabitInsights } from '@/lib/utils';

function getTier(rate: number): 'good' | 'warn' | 'bad' {
  if (rate >= 70) return 'good';
  if (rate >= 40) return 'warn';
  return 'bad';
}

function getTierColor(tier: 'good' | 'warn' | 'bad'): string {
  switch (tier) {
    case 'good':
      return 'var(--accent)';
    case 'warn':
      return 'var(--warning)';
    case 'bad':
      return 'var(--danger)';
  }
}

export default function InsightsCard() {
  const habits = useHabitStore((s) => s.habits);
  const dailyLogs = useHabitStore((s) => s.dailyLogs);

  const insights = useMemo(
    () =>
      calculateHabitInsights(habits, dailyLogs).sort(
        (a, b) => b.rate - a.rate
      ),
    [habits, dailyLogs]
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
        animationDelay: '0.25s',
      }}
    >
      {/* Card Header */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 16,
        }}
      >
        <h2
          style={{
            fontSize: '1.25rem',
            fontWeight: 700,
            letterSpacing: '-0.02em',
          }}
        >
          Habit Insights
        </h2>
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
          Last 7 Days
        </span>
      </div>

      {/* Insights list */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        {insights.length === 0 ? (
          <div
            style={{
              fontSize: '0.8125rem',
              color: 'var(--text-muted)',
              fontStyle: 'italic',
            }}
          >
            No habit data for the last 7 days
          </div>
        ) : (
          insights.map((insight) => {
            const tier = getTier(insight.rate);
            const color = getTierColor(tier);

            return (
              <div
                key={insight.name}
                style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr auto',
                  alignItems: 'center',
                  gap: 16,
                }}
              >
                {/* Info column */}
                <div
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 6,
                    minWidth: 0,
                  }}
                >
                  {/* Name + fraction */}
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'baseline',
                    }}
                  >
                    <span
                      style={{
                        fontSize: '0.8125rem',
                        fontWeight: 600,
                        color: 'var(--text-primary)',
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                      }}
                    >
                      {insight.name}
                    </span>
                    <span
                      style={{
                        fontSize: '0.6875rem',
                        color: 'var(--text-muted)',
                        fontFamily: "'JetBrains Mono', monospace",
                        flexShrink: 0,
                        marginLeft: 8,
                      }}
                    >
                      {insight.completed}/{insight.scheduled}
                    </span>
                  </div>

                  {/* Bar */}
                  <div
                    style={{
                      height: 6,
                      background: 'var(--bg)',
                      borderRadius: 3,
                      overflow: 'hidden',
                    }}
                  >
                    <div
                      style={{
                        height: '100%',
                        borderRadius: 3,
                        width: `${insight.rate}%`,
                        background: color,
                        transition:
                          'width 0.5s cubic-bezier(0.4, 0, 0.2, 1)',
                      }}
                    />
                  </div>
                </div>

                {/* Rate percentage */}
                <span
                  style={{
                    fontFamily: "'JetBrains Mono', monospace",
                    fontSize: '0.875rem',
                    fontWeight: 600,
                    minWidth: 40,
                    textAlign: 'right',
                    color,
                  }}
                >
                  {insight.rate}%
                </span>
              </div>
            );
          })
        )}
      </div>
    </section>
  );
}
