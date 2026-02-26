'use client';

import { useHabitStore } from '@/stores/habitStore';
import { ChevronLeftIcon, ChevronRightIcon } from '@/components/ui/icons';
import CalendarGrid from './CalendarGrid';
import MonthlyChart from './MonthlyChart';
import AllTimeStats from './AllTimeStats';
import DayDetailPopup from './DayDetailPopup';

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

export default function CalendarView() {
  const calendarMonth = useHabitStore((s) => s.ui.calendarMonth);
  const calendarYear = useHabitStore((s) => s.ui.calendarYear);
  const prevMonth = useHabitStore((s) => s.prevMonth);
  const nextMonth = useHabitStore((s) => s.nextMonth);

  const title = `${MONTH_NAMES[calendarMonth]} ${calendarYear}`;

  return (
    <>
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '20px',
        }}
      >
        {/* Calendar header: navigation + title + legend */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          {/* Left: nav buttons + title */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '16px',
            }}
          >
            <button
              onClick={prevMonth}
              style={{
                width: '40px',
                height: '40px',
                border: '1px solid var(--border)',
                borderRadius: 'var(--radius-sm)',
                background: 'var(--card)',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'var(--text-secondary)',
                transition: '0.2s cubic-bezier(0.4, 0, 0.2, 1)',
                boxShadow: 'var(--shadow-sm)',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = 'var(--border-strong)';
                e.currentTarget.style.color = 'var(--text-primary)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = 'var(--border)';
                e.currentTarget.style.color = 'var(--text-secondary)';
              }}
            >
              <ChevronLeftIcon className="w-5 h-5" />
            </button>

            <h2
              style={{
                fontSize: '1.5rem',
                fontWeight: 700,
                letterSpacing: '-0.02em',
                margin: 0,
              }}
            >
              {title}
            </h2>

            <button
              onClick={nextMonth}
              style={{
                width: '40px',
                height: '40px',
                border: '1px solid var(--border)',
                borderRadius: 'var(--radius-sm)',
                background: 'var(--card)',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'var(--text-secondary)',
                transition: '0.2s cubic-bezier(0.4, 0, 0.2, 1)',
                boxShadow: 'var(--shadow-sm)',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = 'var(--border-strong)';
                e.currentTarget.style.color = 'var(--text-primary)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = 'var(--border)';
                e.currentTarget.style.color = 'var(--text-secondary)';
              }}
            >
              <ChevronRightIcon className="w-5 h-5" />
            </button>
          </div>

          {/* Right: legend */}
          <div style={{ display: 'flex', gap: '16px' }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                fontSize: '0.6875rem',
                color: 'var(--text-muted)',
                fontWeight: 500,
              }}
            >
              <div
                style={{
                  width: '8px',
                  height: '8px',
                  borderRadius: '2px',
                  background: 'var(--green)',
                }}
              />
              <span>80%+</span>
            </div>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                fontSize: '0.6875rem',
                color: 'var(--text-muted)',
                fontWeight: 500,
              }}
            >
              <div
                style={{
                  width: '8px',
                  height: '8px',
                  borderRadius: '2px',
                  background: 'var(--yellow)',
                }}
              />
              <span>50-79%</span>
            </div>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                fontSize: '0.6875rem',
                color: 'var(--text-muted)',
                fontWeight: 500,
              }}
            >
              <div
                style={{
                  width: '8px',
                  height: '8px',
                  borderRadius: '2px',
                  background: 'var(--bg)',
                  border: '1px solid var(--border)',
                }}
              />
              <span>&lt;50%</span>
            </div>
          </div>
        </div>

        {/* Calendar grid */}
        <CalendarGrid />

        {/* Monthly comparison chart */}
        <MonthlyChart />

        {/* All-time stats */}
        <AllTimeStats />
      </div>

      {/* Day detail popup rendered outside the grid at fixed position */}
      <DayDetailPopup />
    </>
  );
}
