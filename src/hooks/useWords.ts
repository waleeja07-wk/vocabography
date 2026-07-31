import { useCallback, useMemo, useState } from 'react';
import type { LoggedWord } from '../types/word';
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

export function useWords() {
  const [data, setData] = useState(() => loadData());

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

      setData((prev) => {
        const withWord = addWordToStore(prev, newWord);
        const withStreak = updateStreakInStore(withWord, recordWordLoggedToday(prev.streak));
        return withStreak;
      });

      return newWord;
    },
    [],
  );

  const deleteWord = useCallback((id: string) => {
    setData((prev) => deleteWordFromStore(prev, id));
  }, []);

  const recordReviewResult = useCallback((id: string, wasCorrect: boolean) => {
    setData((prev) => {
      const target = prev.words.find((w) => w.id === id);
      if (!target) return prev;
      const updatedReview = applyReviewResult(target.review, wasCorrect);
      const points = calculatePoints(updatedReview.intervalDays, wasCorrect);

      const withWord = updateWordInStore(prev, id, (w) => ({ ...w, review: updatedReview }));
      return updateQuizStatsInStore(withWord, wasCorrect, points);
    });
  }, []);

  const refresh = useCallback(() => {
    setData(loadData());
  }, []);

  return {
    words: wordsByRecency,
    streak: data.streak,
    quizStats: data.quizStats,
    addWord,
    deleteWord,
    recordReviewResult,
    refresh,
    /** Escape hatch for advanced consumers that need to persist custom shapes. */
    _rawSave: saveData,
  };
}
