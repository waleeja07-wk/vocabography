import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  setDoc,
  writeBatch,
} from 'firebase/firestore';
import { db } from './firebase';
import type { LoggedWord, VocabographyData, StreakData, QuizStats } from '../types/word';

/** Each word is its own document in this collection, keyed by word.id. */
const WORDS_COLLECTION = 'words';
/** Streak + quiz stats live together in a single small "meta" document,
 * since they're both tiny, app-wide counters rather than per-word data. */
const META_COLLECTION = 'meta';
const META_DOC_ID = 'vocabography';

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

function metaDocRef() {
  return doc(db, META_COLLECTION, META_DOC_ID);
}

function wordDocRef(wordId: string) {
  return doc(db, WORDS_COLLECTION, wordId);
}

/** Reads the entire vocabography dataset from Firestore. */
export async function loadData(): Promise<VocabographyData> {
  try {
    const [wordsSnap, metaSnap] = await Promise.all([
      getDocs(collection(db, WORDS_COLLECTION)),
      getDoc(metaDocRef()),
    ]);

    const words: LoggedWord[] = wordsSnap.docs.map((d) => d.data() as LoggedWord);
    const meta = metaSnap.exists()
      ? (metaSnap.data() as { streak?: StreakData; quizStats?: QuizStats })
      : {};

    return {
      words,
      streak: { ...emptyStreak, ...meta.streak },
      quizStats: { ...emptyQuizStats, ...meta.quizStats },
    };
  } catch (err) {
    console.error('vocabography: failed to read from Firestore', err);
    return defaultData();
  }
}

/**
 * Writes the entire vocabography dataset to Firestore: every word gets
 * written to its own document in the "words" collection (batched), and
 * streak/quizStats are written to the single meta document. This is a
 * heavier operation than the other mutators below (which touch only the
 * document that actually changed) — it exists mainly as a bulk-sync
 * escape hatch, not something to call on every small update.
 */
export async function saveData(data: VocabographyData): Promise<void> {
  try {
    const batch = writeBatch(db);
    for (const word of data.words) {
      batch.set(wordDocRef(word.id), word);
    }
    batch.set(metaDocRef(), { streak: data.streak, quizStats: data.quizStats });
    await batch.commit();
  } catch (err) {
    console.error('vocabography: failed to write to Firestore', err);
  }
}

/** Returns all logged words, most recently added first. Pure/in-memory — no Firestore call. */
export function getWordsSortedByRecency(data: VocabographyData): LoggedWord[] {
  return [...data.words].sort(
    (a, b) => new Date(b.addedAt).getTime() - new Date(a.addedAt).getTime(),
  );
}

/** Adds a new word: writes just that one document to Firestore, and returns the updated dataset. */
export async function addWord(data: VocabographyData, word: LoggedWord): Promise<VocabographyData> {
  const updated: VocabographyData = { ...data, words: [...data.words, word] };
  try {
    await setDoc(wordDocRef(word.id), word);
  } catch (err) {
    console.error('vocabography: failed to add word to Firestore', err);
  }
  return updated;
}

/** Replaces a word (matched by id): writes just that one document to Firestore. */
export async function updateWord(
  data: VocabographyData,
  wordId: string,
  updater: (word: LoggedWord) => LoggedWord,
): Promise<VocabographyData> {
  let updatedWord: LoggedWord | null = null;
  const updated: VocabographyData = {
    ...data,
    words: data.words.map((w) => {
      if (w.id !== wordId) return w;
      updatedWord = updater(w);
      return updatedWord;
    }),
  };

  if (updatedWord) {
    try {
      await setDoc(wordDocRef(wordId), updatedWord);
    } catch (err) {
      console.error('vocabography: failed to update word in Firestore', err);
    }
  }

  return updated;
}

/** Removes a word: deletes just that one document from Firestore. */
export async function deleteWord(data: VocabographyData, wordId: string): Promise<VocabographyData> {
  const updated: VocabographyData = {
    ...data,
    words: data.words.filter((w) => w.id !== wordId),
  };
  try {
    await deleteDoc(wordDocRef(wordId));
  } catch (err) {
    console.error('vocabography: failed to delete word from Firestore', err);
  }
  return updated;
}

/** Updates the streak data: writes it into the meta document (merged, doesn't touch quizStats). */
export async function updateStreak(
  data: VocabographyData,
  streak: StreakData,
): Promise<VocabographyData> {
  const updated: VocabographyData = { ...data, streak };
  try {
    await setDoc(metaDocRef(), { streak }, { merge: true });
  } catch (err) {
    console.error('vocabography: failed to update streak in Firestore', err);
  }
  return updated;
}

/** Records the result of a quiz answer: writes updated stats into the meta document (merged). */
export async function updateQuizStats(
  data: VocabographyData,
  wasCorrect: boolean,
  pointsEarned: number,
): Promise<VocabographyData> {
  const quizStats: QuizStats = {
    totalPoints: data.quizStats.totalPoints + pointsEarned,
    correctCount: data.quizStats.correctCount + (wasCorrect ? 1 : 0),
    incorrectCount: data.quizStats.incorrectCount + (wasCorrect ? 0 : 1),
  };
  const updated: VocabographyData = { ...data, quizStats };
  try {
    await setDoc(metaDocRef(), { quizStats }, { merge: true });
  } catch (err) {
    console.error('vocabography: failed to update quiz stats in Firestore', err);
  }
  return updated;
}

/** Generates a reasonably unique id for a new word entry (used as the Firestore doc id too). */
export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}
