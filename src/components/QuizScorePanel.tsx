import type { QuizStats } from '../types/word';

interface QuizScorePanelProps {
  quizStats: QuizStats;
  dueCount: number;
  onStartReview: () => void;
}

export function QuizScorePanel({ quizStats, dueCount, onStartReview }: QuizScorePanelProps) {
  const totalAnswered = quizStats.correctCount + quizStats.incorrectCount;
  const accuracy =
    totalAnswered === 0 ? null : Math.round((quizStats.correctCount / totalAnswered) * 100);

  return (
    <div className="paper-card rounded-sm relative w-full max-w-xl overflow-hidden">
      <div className="perforated-edge h-2 w-full" />
      <div className="p-6 sm:p-8">
        <p className="stamp text-ink-950/50 text-xs uppercase mb-1">Quiz score</p>
        <h2 className="font-display text-2xl sm:text-3xl font-semibold mb-6 flex items-center gap-2">
          <span aria-hidden="true">🏆</span> {quizStats.totalPoints} points
        </h2>

        <div className="grid grid-cols-3 gap-3 mb-6">
          <Stat label="Correct" value={quizStats.correctCount} />
          <Stat label="Missed" value={quizStats.incorrectCount} />
          <Stat label="Accuracy" value={accuracy === null ? '—' : `${accuracy}%`} />
        </div>

        {dueCount > 0 ? (
          <button
            type="button"
            onClick={onStartReview}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2
              rounded-sm bg-moss-600 px-6 py-2.5 font-medium text-paper-50
              shadow-[0_4px_0_0_var(--color-moss-700)]
              transition-all duration-150
              hover:translate-y-[1px] hover:shadow-[0_3px_0_0_var(--color-moss-700)]
              active:translate-y-[3px] active:shadow-none"
          >
            Review {dueCount} due word{dueCount === 1 ? '' : 's'}
          </button>
        ) : (
          <p className="text-ink-950/60 text-sm">
            Nothing due for review right now — check back once a word's interval is up.
          </p>
        )}
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-sm bg-paper-50/70 border border-ink-900/10 px-3 py-3 text-center">
      <p className="font-display text-xl font-semibold text-ink-950">{value}</p>
      <p className="stamp text-[10px] uppercase text-ink-950/50 mt-0.5">{label}</p>
    </div>
  );
}
