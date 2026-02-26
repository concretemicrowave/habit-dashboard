'use client';

import { useHabitStore } from '@/stores/habitStore';
import { useTheme } from '@/hooks/useTheme';
import { getToday, getDayName, formatDate } from '@/lib/utils';
import { ClockIcon, CalendarIcon, SunIcon, MoonIcon } from '@/components/ui/icons';

export function TopNav() {
  const activeTab = useHabitStore(s => s.ui.activeTab);
  const setTab = useHabitStore(s => s.setTab);
  const toggleTheme = useHabitStore(s => s.toggleTheme);
  const theme = useTheme();

  const today = getToday();
  const dayName = getDayName(today);
  const dateStr = formatDate(today);

  return (
    <nav
      className="top-nav-glass"
      style={{
        position: 'sticky',
        top: 0,
        zIndex: 50,
        borderBottom: '1px solid var(--border)',
        backdropFilter: 'blur(12px)',
        background: 'rgba(255,255,255,0.85)',
      }}
    >
      <div
        style={{
          maxWidth: '1400px',
          margin: '0 auto',
          padding: '0 32px',
          height: '68px',
          display: 'flex',
          alignItems: 'center',
          gap: '32px',
        }}
      >
        {/* Brand */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexShrink: 0 }}>
          <div
            style={{
              width: '36px',
              height: '36px',
              background: 'var(--text-primary)',
              borderRadius: '10px',
              display: 'grid',
              gridTemplateColumns: 'repeat(3, 1fr)',
              gridTemplateRows: 'repeat(3, 1fr)',
              gap: '2px',
              padding: '5px',
            }}
          >
            {[1, 1, 0, 1, 0, 1, 0, 1, 1].map((filled, i) => (
              <div
                key={i}
                style={{
                  background: filled ? 'var(--accent)' : 'rgba(255,255,255,0.25)',
                  borderRadius: '2px',
                }}
              />
            ))}
          </div>
          <span
            className="hidden md:inline"
            style={{
              fontSize: '1.125rem',
              fontWeight: 700,
              letterSpacing: '-0.02em',
              color: 'var(--text-primary)',
            }}
          >
            Habit Grid
          </span>
        </div>

        {/* Tabs */}
        <div
          style={{
            display: 'flex',
            gap: '4px',
            background: 'var(--bg)',
            borderRadius: '12px',
            padding: '4px',
          }}
        >
          <button
            onClick={() => setTab('today')}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              padding: '8px 18px',
              border: 'none',
              borderRadius: '10px',
              fontFamily: 'inherit',
              fontSize: '0.875rem',
              fontWeight: 600,
              color: activeTab === 'today' ? 'var(--text-primary)' : 'var(--text-muted)',
              cursor: 'pointer',
              background: activeTab === 'today' ? 'var(--card)' : 'transparent',
              boxShadow: activeTab === 'today' ? 'var(--shadow-sm)' : 'none',
              whiteSpace: 'nowrap',
              transition: 'var(--transition)',
            }}
          >
            <ClockIcon className="w-[18px] h-[18px] shrink-0" />
            <span className="hidden sm:inline">Today</span>
          </button>
          <button
            onClick={() => setTab('calendar')}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              padding: '8px 18px',
              border: 'none',
              borderRadius: '10px',
              fontFamily: 'inherit',
              fontSize: '0.875rem',
              fontWeight: 600,
              color: activeTab === 'calendar' ? 'var(--text-primary)' : 'var(--text-muted)',
              cursor: 'pointer',
              background: activeTab === 'calendar' ? 'var(--card)' : 'transparent',
              boxShadow: activeTab === 'calendar' ? 'var(--shadow-sm)' : 'none',
              whiteSpace: 'nowrap',
              transition: 'var(--transition)',
            }}
          >
            <CalendarIcon className="w-[18px] h-[18px] shrink-0" />
            <span className="hidden sm:inline">Calendar</span>
          </button>
        </div>

        {/* Right side */}
        <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: '20px' }}>
          <div
            className="hidden sm:flex"
            style={{ alignItems: 'center', gap: '10px', fontSize: '0.875rem', color: 'var(--text-secondary)' }}
          >
            <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{dayName}</span>
            <span className="hidden lg:inline" style={{ color: 'var(--text-muted)' }}>{dateStr}</span>
          </div>
          <button
            onClick={toggleTheme}
            aria-label="Toggle theme"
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
              transition: 'var(--transition)',
            }}
          >
            {theme === 'dark' ? (
              <MoonIcon className="w-[18px] h-[18px]" />
            ) : (
              <SunIcon className="w-[18px] h-[18px]" />
            )}
          </button>
        </div>
      </div>
    </nav>
  );
}
