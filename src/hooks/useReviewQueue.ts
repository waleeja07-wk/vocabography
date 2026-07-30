import { useMemo } from 'react';
import type { LoggedWord } from '../types/word';
import { getDueWords } from '../lib/spacedRepetition';

/** Derives the list of words due (or overdue) for review today. */
export function useReviewQueue(words: LoggedWord[]) {
  const dueWords = useMemo(() => getDueWords(words), [words]);
  return { dueWords, hasDueWords: dueWords.length > 0 };
}
