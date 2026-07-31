import { useMemo, useState } from 'react';
import type { LoggedWord } from '../types/word';
import { buildBlankedSentence, applyReviewResult, calculatePoints } from '../lib/spacedRepetition';

interface ReviewQuizProps {
  dueWords: LoggedWord[];
  onAnswer: (id: string, wasCorrect: boolean) => void;
  onClose: () => void;
}

type Feedback = { wasCorrect: boolean; correctAnswer: string; pointsEarned: number } | null;

export function ReviewQuiz({ dueWords, onAnswer, onClose }: ReviewQuizProps) {
  const [index, setIndex] = useState(0);
  const [guess, setGuess] = useState('');
  const [feedback, setFeedback] = useState<Feedback>(null);

  const current = dueWords[index];
  const blanked = useMemo(
    () => (current ? buildBlankedSentence(current.sentence, current.word) : ''),
    [current],
  );

  if (!current) {
    return null;
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (feedback) return;
    const wasCorrect = guess.trim().toLowerCase() === current.word.toLowerCase();
    const projectedReview = applyReviewResult(current.review, wasCorrect);
    const pointsEarned = calculatePoints(projectedReview.intervalDays, wasCorrect);
    setFeedback({ wasCorrect, correctAnswer: current.word, pointsEarned });
    onAnswer(current.id, wasCorrect);
  }

  function handleNext() {
    if (index + 1 < dueWords.length) {
      setIndex(index + 1);
      setGuess('');
      setFeedback(null);
    } else {
      onClose();
    }
  }

  const isLast = index + 1 >= dueWords.length;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink-950/70 backdrop-blur-sm
        px-4 animate-[fadeIn_0.2s_ease]"
      role="dialog"
      aria-modal="true"
      aria-label="Word review"
    >
      <div className="paper-card w-full max-w-lg rounded-sm overflow-hidden relative animate-[cardIn_0.35s_cubic-bezier(0.2,0.8,0.2,1)]">
        <div className="perforated-edge h-2 w-full" />

        <div className="p-6 sm:p-8">
          <div className="flex items-center justify-between mb-5">
            <p className="stamp text-ink-950/50 text-xs uppercase">
              Review · {index + 1} of {dueWords.length}
            </p>
            <button
              type="button"
              onClick={onClose}
              className="text-ink-950/40 hover:text-ink-950/70 text-sm transition-colors"
              aria-label="Close review"
            >
              Skip for now
            </button>
          </div>

          <h2 className="font-display text-lg font-semibold mb-2">
            Fill in the missing word
          </h2>
          <p className="text-ink-950/85 leading-relaxed text-lg mb-6">
            “{blanked}”
          </p>

          {!feedback ? (
            <form onSubmit={handleSubmit} className="space-y-4">
              <input
                autoFocus
                type="text"
                value={guess}
                onChange={(e) => setGuess(e.target.value)}
                placeholder="Type the word…"
                className="w-full rounded-sm border border-ink-900/15 bg-paper-50 px-4 py-2.5
                  font-body text-lg text-ink-950 placeholder:text-ink-900/30
                  focus:outline-none focus:ring-2 focus:ring-moss-500/60 focus:border-moss-500
                  transition-shadow"
              />
              <button
                type="submit"
                disabled={!guess.trim()}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2
                  rounded-sm bg-moss-600 px-6 py-2.5 font-medium text-paper-50
                  shadow-[0_4px_0_0_var(--color-moss-700)]
                  transition-all duration-150
                  hover:translate-y-[1px] hover:shadow-[0_3px_0_0_var(--color-moss-700)]
                  active:translate-y-[3px] active:shadow-none
                  disabled:opacity-50"
              >
                Check answer
              </button>
            </form>
          ) : (
            <div className="space-y-4 animate-[fadeIn_0.2s_ease]">
              <div
                className={`rounded-sm border-l-4 px-4 py-3 ${
                  feedback.wasCorrect
                    ? 'border-moss-500 bg-moss-500/10 text-moss-700'
                    : 'border-rust-500 bg-rust-500/10 text-rust-600'
                }`}
              >
                <p className="font-medium">
                  {feedback.wasCorrect
                    ? `Correct — nicely filed. +${feedback.pointsEarned} points`
                    : 'Not quite.'}
                </p>
                <p className="text-sm mt-1 text-ink-950/70">
                  The word was{' '}
                  <span className="font-semibold">{feedback.correctAnswer}</span>.{' '}
                  {feedback.wasCorrect
                    ? "It'll come back around in a longer while."
                    : "It's back to a 3-day interval."}
                </p>
              </div>
              <button
                type="button"
                onClick={handleNext}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2
                  rounded-sm bg-rust-500 px-6 py-2.5 font-medium text-paper-50
                  shadow-[0_4px_0_0_var(--color-rust-600)]
                  transition-all duration-150
                  hover:translate-y-[1px] hover:shadow-[0_3px_0_0_var(--color-rust-600)]
                  active:translate-y-[3px] active:shadow-none"
              >
                {isLast ? 'Done for today' : 'Next word'}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
