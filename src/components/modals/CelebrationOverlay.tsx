'use client';

import { useHabitStore } from '@/stores/habitStore';
import { getToday, calculateDailyXP } from '@/lib/utils';
import { StarIcon, BoltIcon } from '@/components/ui/icons';
import { Confetti } from '@/components/ui/Confetti';

export function CelebrationOverlay() {
  const open = useHabitStore(s => s.ui.celebrationOpen);
  const habits = useHabitStore(s => s.habits);
  const dailyLogs = useHabitStore(s => s.dailyLogs);
  const closeCelebration = useHabitStore(s => s.closeCelebration);

  const today = getToday();
  const dailyXP = calculateDailyXP(today, habits, dailyLogs);

  return (
    <>
      <div
        className={`fixed inset-0 flex items-center justify-center z-[2000] transition-all duration-200 ${
          open ? 'opacity-100 visible' : 'opacity-0 invisible pointer-events-none'
        }`}
        style={{ background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(8px)' }}
        onClick={e => {
          if (e.target === e.currentTarget) closeCelebration();
        }}
      >
        <div
          className={`transition-all duration-400 ${open ? 'scale-100' : 'scale-80'}`}
          style={{
            background: 'var(--card)',
            padding: '44px 52px',
            borderRadius: 'var(--radius)',
            textAlign: 'center',
            boxShadow: 'var(--shadow-hover)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            transitionTimingFunction: 'cubic-bezier(0.34, 1.56, 0.64, 1)',
          }}
        >
          <div
            className="animate-celebrate-pulse"
            style={{
              width: '64px',
              height: '64px',
              margin: '0 0 16px',
              background: 'var(--celebration-light)',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <span style={{ color: 'var(--celebration)' }}><StarIcon className="w-8 h-8" /></span>
          </div>
          <h2
            style={{
              fontSize: '1.5rem',
              fontWeight: 800,
              marginBottom: '4px',
              letterSpacing: '-0.02em',
              color: 'var(--text-primary)',
            }}
          >
            Day Complete!
          </h2>
          <p
            style={{
              color: 'var(--text-secondary)',
              fontSize: '0.9rem',
              marginBottom: '20px',
            }}
          >
            You&apos;ve completed all your habits for today!
          </p>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '8px 20px',
              background: 'var(--accent-light)',
              borderRadius: '999px',
              color: 'var(--accent)',
              fontWeight: 700,
              fontSize: '1rem',
              marginBottom: '16px',
            }}
          >
            <BoltIcon className="w-5 h-5" />
            <span>+{dailyXP} XP</span>
          </div>
          <button
            onClick={closeCelebration}
            style={{
              width: 'auto',
              padding: '10px 32px',
              fontSize: '0.9rem',
              borderRadius: 'var(--radius-sm)',
              fontWeight: 600,
              cursor: 'pointer',
              fontFamily: 'inherit',
              border: 'none',
              background: 'var(--text-primary)',
              color: 'var(--card)',
            }}
          >
            Continue
          </button>
        </div>
      </div>
      {open && <Confetti />}
    </>
  );
}
