import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { LoggedWord, VocabographyData } from '../types/word';
import {
  loadData,
  saveData,
  addWord as addWordToStore,
  updateWord as updateWordInStore,
  deleteWord as deleteWordFromStore,
  updateStreak as updateStreakInStore,
  updateQuizStats as updateQuizStatsInStore,
  getWordsSortedByRecency,
  generateId,
} from '../lib/storage';
import { createInitialReviewState, applyReviewResult, calculatePoints } from '../lib/spacedRepetition';
import { recordWordLoggedToday } from '../lib/streak';
import { todayISODate } from '../lib/dateUtils';
import type { DictionaryLookupResult } from '../lib/dictionaryApi';

const emptyData: VocabographyData = {
  words: [],
  streak: { current: 0, longest: 0, lastLoggedOn: null },
  quizStats: { totalPoints: 0, correctCount: 0, incorrectCount: 0 },
};

export function useWords() {
  const [data, setData] = useState<VocabographyData>(emptyData);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Mirrors `data` for use inside callbacks below, so background Firestore
  // writes always read the latest state instead of a stale closure — without
  // needing every callback to depend on (and be re-created whenever) `data`.
  const dataRef = useRef(data);
  useEffect(() => {
    dataRef.current = data;
  }, [data]);

  // Initial load from Firestore. Unlike localStorage, this is a real network
  // call, so the UI needs a loading state rather than assuming data is ready
  // synchronously on first render.
  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    loadData()
      .then((result) => {
        if (!cancelled) setData(result);
      })
      .catch((err) => {
        console.error('vocabography: failed to load journal from Firestore', err);
        if (!cancelled) {
          setError('Could not load your journal. Check your connection and try again.');
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const wordsByRecency = useMemo(() => getWordsSortedByRecency(data), [data]);

  const addWord = useCallback(
    (params: { word: string; sentence: string; lookup: DictionaryLookupResult }) => {
      const addedOn = todayISODate();
      const newWord: LoggedWord = {
        id: generateId(),
        word: params.word.trim(),
        partOfSpeech: params.lookup.primaryPartOfSpeech,
        definition: params.lookup.primaryDefinition,
        allDefinitions: params.lookup.allDefinitions,
        sentence: params.sentence.trim(),
        addedOn,
        addedAt: new Date().toISOString(),
        review: createInitialReviewState(addedOn),
      };

      const prev = dataRef.current;
      const newStreak = recordWordLoggedToday(prev.streak);
      const optimistic: VocabographyData = {
        ...prev,
        words: [...prev.words, newWord],
        streak: newStreak,
      };

      // Update the UI immediately — Firestore writes happen in the
      // background below, so adding a word still feels instant.
      setData(optimistic);

      addWordToStore(prev, newWord).catch((err) => {
        console.error('vocabography: failed to save new word to Firestore', err);
        setError(
          `"${newWord.word}" was added locally but failed to save to the cloud — it may not show up on your other devices.`,
        );
      });
      updateStreakInStore(prev, newStreak).catch((err) => {
        console.error('vocabography: failed to save streak to Firestore', err);
      });

      return newWord;
    },
    [],
  );

  const deleteWord = useCallback((id: string) => {
    const prev = dataRef.current;
    setData({ ...prev, words: prev.words.filter((w) => w.id !== id) });

    deleteWordFromStore(prev, id).catch((err) => {
      console.error('vocabography: failed to delete word from Firestore', err);
      setError('That word was removed locally but failed to delete from the cloud.');
    });
  }, []);

  const recordReviewResult = useCallback((id: string, wasCorrect: boolean) => {
    const prev = dataRef.current;
    const target = prev.words.find((w) => w.id === id);
    if (!target) return;

    const updatedReview = applyReviewResult(target.review, wasCorrect);
    const points = calculatePoints(updatedReview.intervalDays, wasCorrect);
    const newQuizStats = {
      totalPoints: prev.quizStats.totalPoints + points,
      correctCount: prev.quizStats.correctCount + (wasCorrect ? 1 : 0),
      incorrectCount: prev.quizStats.incorrectCount + (wasCorrect ? 0 : 1),
    };

    setData({
      ...prev,
      words: prev.words.map((w) => (w.id === id ? { ...w, review: updatedReview } : w)),
      quizStats: newQuizStats,
    });

    updateWordInStore(prev, id, (w) => ({ ...w, review: updatedReview })).catch((err) => {
      console.error('vocabography: failed to save review result to Firestore', err);
    });
    updateQuizStatsInStore(prev, wasCorrect, points).catch((err) => {
      console.error('vocabography: failed to save quiz stats to Firestore', err);
    });
  }, []);

  const refresh = useCallback(() => {
    setLoading(true);
    loadData()
      .then(setData)
      .catch((err) => {
        console.error('vocabography: failed to refresh journal from Firestore', err);
        setError('Could not refresh your journal. Check your connection and try again.');
      })
      .finally(() => setLoading(false));
  }, []);

  return {
    words: wordsByRecency,
    streak: data.streak,
    quizStats: data.quizStats,
    loading,
    error,
    dismissError: () => setError(null),
    addWord,
    deleteWord,
    recordReviewResult,
    refresh,
    /** Escape hatch for advanced consumers that need to persist custom shapes. */
    _rawSave: saveData,
  };
}
