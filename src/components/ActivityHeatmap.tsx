import { useMemo } from 'react';
import type { LoggedWord, StreakData } from '../types/word';
import { todayISODate, addDays } from '../lib/dateUtils';

interface ActivityHeatmapProps {
  words: LoggedWord[];
  streak: StreakData;
  onClose: () => void;
}

const WEEKS_TO_SHOW = 18;
const DAY_LABELS = ['', 'Mon', '', 'Wed', '', 'Fri', ''];

function heatLevel(count: number): 0 | 1 | 2 | 3 | 4 {
  if (count <= 0) return 0;
  if (count === 1) return 1;
  if (count === 2) return 2;
  if (count === 3) return 3;
  return 4;
}

export function ActivityHeatmap({ words, streak, onClose }: ActivityHeatmapProps) {
  const { weeks, monthLabels } = useMemo(() => {
    const countsByDate = new Map<string, number>();
    for (const w of words) {
      countsByDate.set(w.addedOn, (countsByDate.get(w.addedOn) ?? 0) + 1);
    }

    const today = todayISODate();
    const totalDays = WEEKS_TO_SHOW * 7;
    const todayDate = new Date(`${today}T00:00:00`);
    const todayDow = todayDate.getDay(); // 0 = Sun
    const startDate = addDays(today, -(totalDays - 1 - (6 - todayDow)));

    const days: { date: string; count: number }[] = [];
    for (let i = 0; i < totalDays; i++) {
      const date = addDays(startDate, i);
      days.push({ date, count: countsByDate.get(date) ?? 0 });
    }

    const weekCols: { date: string; count: number }[][] = [];
    for (let i = 0; i < days.length; i += 7) {
      weekCols.push(days.slice(i, i + 7));
    }

    const monthFmt = new Intl.DateTimeFormat('en-US', { month: 'short' });
    const labels = weekCols.map((week) => {
      const firstOfWeek = week[0];
      const d = new Date(`${firstOfWeek.date}T00:00:00`);
      return d.getDate() <= 7 ? monthFmt.format(d) : '';
    });

    return { weeks: weekCols, monthLabels: labels };
  }, [words]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink-950/70 backdrop-blur-sm
        px-4 animate-[fadeIn_0.2s_ease]"
      role="dialog"
      aria-modal="true"
      aria-label="Activity streak"
      onClick={onClose}
    >
      <div
        className="paper-card w-full max-w-2xl rounded-sm overflow-hidden relative animate-[popIn_0.3s_ease]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="perforated-edge h-2 w-full" />
        <div className="p-6 sm:p-8">
          <div className="flex items-start justify-between mb-6">
            <div>
              <p className="stamp text-ink-950/50 text-xs uppercase mb-1">Activity streak</p>
              <h2 className="font-display text-2xl font-semibold flex items-center gap-2">
                <span aria-hidden="true">🔥</span> {streak.current} day
                {streak.current === 1 ? '' : 's'}
              </h2>
              <p className="text-sm text-ink-950/60 mt-1">Longest streak: {streak.longest} days</p>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="text-ink-950/40 hover:text-ink-950/70 text-sm transition-colors"
            >
              Close
            </button>
          </div>

          <div className="overflow-x-auto">
            <div className="flex gap-1 mb-1 pl-6 min-w-max">
              {monthLabels.map((label, i) => (
                <span key={i} className="stamp text-[10px] text-ink-950/40 w-3.5">
                  {label}
                </span>
              ))}
            </div>
            <div className="flex gap-2 min-w-max">
              <div className="flex flex-col gap-1 pt-0.5">
                {DAY_LABELS.map((label, i) => (
                  <span key={i} className="stamp text-[10px] text-ink-950/40 h-3.5 leading-[14px]">
                    {label}
                  </span>
                ))}
              </div>
              <div className="flex gap-1">
                {weeks.map((week, wi) => (
                  <div key={wi} className="flex flex-col gap-1">
                    {week.map((day) => (
                      <div
                        key={day.date}
                        title={`${day.date}: ${day.count} word${day.count === 1 ? '' : 's'}`}
                        className="h-3.5 w-3.5 rounded-[3px]"
                        style={{ backgroundColor: `var(--color-heat-${heatLevel(day.count)})` }}
                      />
                    ))}
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5 mt-4 justify-end text-ink-950/40 text-xs">
            <span>Less</span>
            {[0, 1, 2, 3, 4].map((lvl) => (
              <div
                key={lvl}
                className="h-3 w-3 rounded-[3px]"
                style={{ backgroundColor: `var(--color-heat-${lvl})` }}
              />
            ))}
            <span>More</span>
          </div>
        </div>
      </div>
    </div>
  );
}
