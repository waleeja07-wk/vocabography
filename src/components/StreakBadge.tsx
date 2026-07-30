import { useStreak } from '../hooks/useStreak';
import type { StreakData } from '../types/word';

interface StreakBadgeProps {
  streak: StreakData;
}

export function StreakBadge({ streak }: StreakBadgeProps) {
  const { current, longest, loggedToday } = useStreak(streak);

  return (
    <div
      className="relative inline-flex items-center gap-3 rounded-full border-2 border-gold-500/70
        bg-ink-800/60 pl-2 pr-4 py-2 shadow-[0_0_0_1px_rgba(201,162,39,0.15)]"
      title={loggedToday ? "You've logged a word today" : 'Log a word today to keep your streak'}
    >
      <span
        className={`flex h-9 w-9 items-center justify-center rounded-full font-mono text-sm font-semibold
          transition-transform duration-300
          ${loggedToday
            ? 'bg-gold-500 text-ink-950 scale-100 rotate-0'
            : 'bg-ink-700 text-gold-400/70 scale-95'
          }`}
      >
        {current}
      </span>
      <div className="leading-tight">
        <p className="stamp text-[11px] uppercase tracking-wide text-gold-400/80">
          day streak
        </p>
        <p className="text-xs text-paper-100/50">
          {loggedToday ? 'Logged today' : `Best: ${longest}`}
        </p>
      </div>
    </div>
  );
}
