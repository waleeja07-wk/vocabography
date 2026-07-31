import type { LoggedWord, VocabographyData, StreakData, QuizStats } from '../types/word';

const STORAGE_KEY = 'vocabography.data.v1';

const emptyStreak: StreakData = {
  current: 0,
  longest: 0,
  lastLoggedOn: null,
};

const emptyQuizStats: QuizStats = {
  totalPoints: 0,
  correctCount: 0,
  incorrectCount: 0,
};

function defaultData(): VocabographyData {
  return { words: [], streak: { ...emptyStreak }, quizStats: { ...emptyQuizStats } };
}

/** Reads the entire vocabography dataset from localStorage. */
export function loadData(): VocabographyData {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultData();
    const parsed = JSON.parse(raw) as VocabographyData;
    return {
      words: Array.isArray(parsed.words) ? parsed.words : [],
      streak: { ...emptyStreak, ...parsed.streak },
      quizStats: { ...emptyQuizStats, ...parsed.quizStats },
    };
  } catch (err) {
    console.error('vocabography: failed to read from localStorage', err);
    return defaultData();
  }
}

/** Writes the entire vocabography dataset to localStorage. */
export function saveData(data: VocabographyData): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (err) {
    console.error('vocabography: failed to write to localStorage', err);
  }
}

/** Returns all logged words, most recently added first. */
export function getWordsSortedByRecency(data: VocabographyData): LoggedWord[] {
  return [...data.words].sort(
    (a, b) => new Date(b.addedAt).getTime() - new Date(a.addedAt).getTime(),
  );
}

/** Adds a new word to the dataset and persists it. Returns the updated dataset. */
export function addWord(data: VocabographyData, word: LoggedWord): VocabographyData {
  const updated: VocabographyData = { ...data, words: [...data.words, word] };
  saveData(updated);
  return updated;
}

/** Replaces a word (matched by id) in the dataset and persists it. */
export function updateWord(
  data: VocabographyData,
  wordId: string,
  updater: (word: LoggedWord) => LoggedWord,
): VocabographyData {
  const updated: VocabographyData = {
    ...data,
    words: data.words.map((w) => (w.id === wordId ? updater(w) : w)),
  };
  saveData(updated);
  return updated;
}

/** Removes a word from the dataset and persists it. */
export function deleteWord(data: VocabographyData, wordId: string): VocabographyData {
  const updated: VocabographyData = {
    ...data,
    words: data.words.filter((w) => w.id !== wordId),
  };
  saveData(updated);
  return updated;
}

/** Updates the streak data in the dataset and persists it. */
export function updateStreak(data: VocabographyData, streak: StreakData): VocabographyData {
  const updated: VocabographyData = { ...data, streak };
  saveData(updated);
  return updated;
}

/** Records the result of a quiz answer into the running quiz stats and persists it. */
export function updateQuizStats(
  data: VocabographyData,
  wasCorrect: boolean,
  pointsEarned: number,
): VocabographyData {
  const updated: VocabographyData = {
    ...data,
    quizStats: {
      totalPoints: data.quizStats.totalPoints + pointsEarned,
      correctCount: data.quizStats.correctCount + (wasCorrect ? 1 : 0),
      incorrectCount: data.quizStats.incorrectCount + (wasCorrect ? 0 : 1),
    },
  };
  saveData(updated);
  return updated;
}

/** Generates a reasonably unique id for a new word entry. */
export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}
