'use client';

import XPTrackerCard from './XPTrackerCard';
import StreakCard from './StreakCard';
import ProgressCard from './ProgressCard';
import InsightsCard from './InsightsCard';
import HabitsCard from './HabitsCard';

export default function DashboardView() {
  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: '1.1fr 1fr',
        gap: 20,
      }}
    >
      {/* Left Column */}
      <div className="flex flex-col gap-5">
        {/* XP Tracker */}
        <XPTrackerCard />

        {/* Small cards row: Streak + Progress */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: 20,
          }}
        >
          <StreakCard />
          <ProgressCard />
        </div>

        {/* Insights */}
        <InsightsCard />
      </div>

      {/* Right Column */}
      <div className="flex flex-col gap-5">
        <HabitsCard />
      </div>

    </div>
  );
}
