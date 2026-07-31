import type { LoggedWord } from '../types/word';
import { WordCard } from './WordCard';

interface HistoryListProps {
  words: LoggedWord[];
  onDelete?: (id: string) => void;
}

export function HistoryList({ words, onDelete }: HistoryListProps) {
  if (words.length === 0) {
    return (
      <div className="w-full max-w-xl text-center py-12">
        <p className="font-display text-lg text-page-fg/70">
          Your journal is empty, for now.
        </p>
        <p className="mt-1 text-sm text-page-fg/40">
          The next word you overhear, read, or catch mid-conversation goes here.
        </p>
      </div>
    );
  }

  return (
    <div className="w-full max-w-xl">
      <div className="flex items-baseline justify-between mb-4">
        <h2 className="font-display text-lg font-semibold text-page-fg">
          Your collection
        </h2>
        <span className="stamp text-xs text-page-fg/40">
          {words.length} word{words.length === 1 ? '' : 's'} filed
        </span>
      </div>
      <div className="space-y-4">
        {words.map((entry) => (
          <WordCard key={entry.id} entry={entry} onDelete={onDelete} />
        ))}
      </div>
    </div>
  );
}
