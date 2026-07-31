/** A single dictionary definition entry for a word. */
export interface WordDefinition {
  partOfSpeech: string;
  definition: string;
}

/** Spaced-repetition scheduling state for a logged word. */
export interface ReviewState {
  /** Current interval in days: 3 -> 7 -> 21. */
  intervalDays: 3 | 7 | 21;
  /** ISO date string (yyyy-mm-dd) of the last review, if any. */
  lastReviewedOn: string | null;
  /** ISO date string (yyyy-mm-dd) the word is next due for review. */
  nextReviewOn: string;
  /** How many times this word has been reviewed. */
  timesReviewed: number;
  /** How many times the review was answered correctly in a row. */
  currentStreak: number;
}

/** A word logged by the user in their vocabography. */
export interface LoggedWord {
  id: string;
  word: string;
  /** Primary part of speech, if the dictionary API returned one. */
  partOfSpeech: string | null;
  /** Primary definition shown to the user (first sense found). */
  definition: string;
  /** All definitions returned by the API, in case we want to show more later. */
  allDefinitions: WordDefinition[];
  /** The user's own example sentence using the word. */
  sentence: string;
  /** ISO date string (yyyy-mm-dd) the word was added. */
  addedOn: string;
  /** ISO timestamp the word was added, for precise sorting. */
  addedAt: string;
  review: ReviewState;
}

/** Shape of the data persisted to localStorage. */
export interface VocabographyData {
  words: LoggedWord[];
  streak: StreakData;
  quizStats: QuizStats;
}

export interface StreakData {
  /** Current consecutive-day streak count. */
  current: number;
  /** Longest streak ever achieved. */
  longest: number;
  /** ISO date string (yyyy-mm-dd) of the last day a word was logged. */
  lastLoggedOn: string | null;
}

/** Running totals for the review quiz. */
export interface QuizStats {
  /** Total points earned across all quiz answers. */
  totalPoints: number;
  correctCount: number;
  incorrectCount: number;
}

export type ThemeMode = 'light' | 'dark';

/** User preferences persisted separately from word data. */
export interface AppSettings {
  theme: ThemeMode;
  /** Anthropic API key used for the optional AI sentence check. Stored locally only. */
  anthropicApiKey: string | null;
  /** Whether the AI sentence check is turned on. */
  aiSentenceCheckEnabled: boolean;
}
