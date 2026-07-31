import type { LoggedWord, ReviewState } from '../types/word';
import { todayISODate, addDays, isDueOrPast } from './dateUtils';

const INTERVALS = [3, 7, 21] as const;
export const INITIAL_INTERVAL_DAYS = INTERVALS[0];

/** Builds the initial review state for a newly logged word. */
export function createInitialReviewState(addedOn: string): ReviewState {
  return {
    intervalDays: INITIAL_INTERVAL_DAYS,
    lastReviewedOn: null,
    nextReviewOn: addDays(addedOn, INITIAL_INTERVAL_DAYS),
    timesReviewed: 0,
    currentStreak: 0,
  };
}

/** Returns the next interval in the progression 3 -> 7 -> 21, capping at 21. */
function nextIntervalAfterSuccess(current: ReviewState['intervalDays']): ReviewState['intervalDays'] {
  const idx = INTERVALS.indexOf(current);
  const next = INTERVALS[Math.min(idx + 1, INTERVALS.length - 1)];
  return next;
}

/**
 * Computes the updated review state after the user answers a quiz for this
 * word, either correctly or incorrectly.
 * - Correct: advance to the next interval (3 -> 7 -> 21, stays at 21 after that).
 * - Incorrect: reset back to the 3-day interval.
 */
export function applyReviewResult(review: ReviewState, wasCorrect: boolean): ReviewState {
  const today = todayISODate();
  const intervalDays = wasCorrect ? nextIntervalAfterSuccess(review.intervalDays) : INITIAL_INTERVAL_DAYS;

  return {
    intervalDays,
    lastReviewedOn: today,
    nextReviewOn: addDays(today, intervalDays),
    timesReviewed: review.timesReviewed + 1,
    currentStreak: wasCorrect ? review.currentStreak + 1 : 0,
  };
}

const POINTS_BY_INTERVAL: Record<ReviewState['intervalDays'], number> = {
  3: 10,
  7: 15,
  21: 25,
};

/**
 * Points awarded for a quiz answer. Correct answers earn more as the word
 * graduates to longer intervals (harder-won recall is worth more); wrong
 * answers earn nothing so the score only ever grows.
 */
export function calculatePoints(newIntervalDays: ReviewState['intervalDays'], wasCorrect: boolean): number {
  return wasCorrect ? POINTS_BY_INTERVAL[newIntervalDays] : 0;
}
export function getDueWords(words: LoggedWord[]): LoggedWord[] {
  return words
    .filter((w) => isDueOrPast(w.review.nextReviewOn))
    .sort((a, b) => a.review.nextReviewOn.localeCompare(b.review.nextReviewOn));
}

/**
 * Builds the fill-in-the-blank prompt for a word's own sentence, replacing
 * the first case-insensitive occurrence of the word with a blank. Falls
 * back to blanking nothing (returns the sentence unchanged) only if the
 * word truly cannot be found, which the UI should treat defensively.
 */
export function buildBlankedSentence(sentence: string, word: string): string {
  const pattern = new RegExp(`\\b${escapeRegExp(word)}\\w*\\b`, 'i');
  if (!pattern.test(sentence)) {
    // Fall back to a simpler whole-word match without suffix tolerance.
    const exact = new RegExp(`\\b${escapeRegExp(word)}\\b`, 'i');
    return sentence.replace(exact, '_____');
  }
  return sentence.replace(pattern, '_____');
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
