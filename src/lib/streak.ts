import type { StreakData } from '../types/word';
import { todayISODate, daysBetween } from './dateUtils';

/**
 * Recomputes streak data given that a word was just logged today.
 * - If a word was already logged today, the streak is unchanged.
 * - If the last logged day was yesterday, the streak continues (+1).
 * - Otherwise (a gap of 2+ days, or first-ever word), the streak resets to 1.
 */
export function recordWordLoggedToday(streak: StreakData): StreakData {
  const today = todayISODate();

  if (streak.lastLoggedOn === today) {
    return streak;
  }

  const gap = streak.lastLoggedOn ? daysBetween(streak.lastLoggedOn, today) : null;
  const continuesStreak = gap === 1;
  const newCurrent = continuesStreak ? streak.current + 1 : 1;

  return {
    current: newCurrent,
    longest: Math.max(streak.longest, newCurrent),
    lastLoggedOn: today,
  };
}

/**
 * Returns the streak as it should be *displayed* right now, accounting for
 * the fact that a streak "expires" if a full day has been skipped since the
 * last logged day (i.e. more than one day has passed with nothing logged).
 * This doesn't mutate storage — call this for display, and rely on
 * recordWordLoggedToday to actually update state when a word is added.
 */
export function currentDisplayStreak(streak: StreakData): number {
  if (!streak.lastLoggedOn) return 0;
  const gap = daysBetween(streak.lastLoggedOn, todayISODate());
  // 0 = logged today, 1 = logged yesterday (streak still "alive" until today ends)
  if (gap <= 1) return streak.current;
  return 0;
}

/** Whether at least one word has already been logged today. */
export function hasLoggedToday(streak: StreakData): boolean {
  return streak.lastLoggedOn === todayISODate();
}
