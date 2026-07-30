import { useMemo } from 'react';
import type { StreakData } from '../types/word';
import { currentDisplayStreak, hasLoggedToday } from '../lib/streak';

/** Derives display-ready streak info from raw streak data. */
export function useStreak(streak: StreakData) {
  return useMemo(
    () => ({
      current: currentDisplayStreak(streak),
      longest: streak.longest,
      loggedToday: hasLoggedToday(streak),
    }),
    [streak],
  );
}
