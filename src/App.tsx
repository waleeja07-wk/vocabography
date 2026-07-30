import { useEffect, useState } from 'react';
import { useWords } from './hooks/useWords';
import { useReviewQueue } from './hooks/useReviewQueue';
import { AddWordForm } from './components/AddWordForm';
import { HistoryList } from './components/HistoryList';
import { StreakBadge } from './components/StreakBadge';
import { ReviewQuiz } from './components/ReviewQuiz';

function App() {
  const { words, streak, addWord, deleteWord, recordReviewResult } = useWords();
  const { dueWords, hasDueWords } = useReviewQueue(words);
  const [quizOpen, setQuizOpen] = useState(false);

  // Automatically surface the quiz the moment there are words due for
  // review — the whole point of vocabography's spaced repetition is that
  // it comes looking for you, rather than waiting to be opened.
  useEffect(() => {
    if (hasDueWords) {
      setQuizOpen(true);
    }
  }, [hasDueWords]);

  return (
    <div className="min-h-screen px-4 py-10 sm:py-16 flex flex-col items-center gap-10">
      <header className="text-center flex flex-col items-center gap-4">
        <p className="stamp text-moss-400 text-xs uppercase tracking-[0.2em] mb-1">
          a personal field journal for words
        </p>
        <h1 className="font-display text-4xl sm:text-5xl font-semibold text-paper-100">
          vocabography
        </h1>
        <div className="flex items-center gap-3">
          <StreakBadge streak={streak} />
          {dueWords.length > 0 && !quizOpen && (
            <button
              type="button"
              onClick={() => setQuizOpen(true)}
              className="stamp text-xs uppercase tracking-wide text-paper-100/60
                border border-paper-100/20 rounded-full px-3 py-2
                hover:text-paper-100 hover:border-paper-100/40 transition-colors"
            >
              {dueWords.length} due for review
            </button>
          )}
        </div>
      </header>

      <AddWordForm onSave={addWord} />
      <HistoryList words={words} onDelete={deleteWord} />

      {quizOpen && dueWords.length > 0 && (
        <ReviewQuiz
          dueWords={dueWords}
          onAnswer={recordReviewResult}
          onClose={() => setQuizOpen(false)}
        />
      )}
    </div>
  );
}

export default App;
