import type { LoggedWord } from '../types/word';

interface WordCardProps {
  entry: LoggedWord;
  onDelete?: (id: string) => void;
}

const dateFormatter = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
});

export function WordCard({ entry, onDelete }: WordCardProps) {
  const formattedDate = dateFormatter.format(new Date(`${entry.addedOn}T00:00:00`));

  return (
    <article className="paper-card rounded-sm relative overflow-hidden group">
      <div className="punch-hole absolute left-4 top-3 h-3 w-3 rounded-full" />
      <div className="perforated-edge h-2 w-full" />

      <div className="p-5 pl-8 sm:p-6 sm:pl-10">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-baseline gap-2 flex-wrap">
            <h3 className="font-display text-xl font-semibold">{entry.word}</h3>
            {entry.partOfSpeech && (
              <span className="stamp text-[10px] uppercase tracking-wide bg-moss-600 text-paper-50 px-2 py-0.5 rounded-full">
                {entry.partOfSpeech}
              </span>
            )}
          </div>
          <span className="stamp text-xs text-ink-900/45 whitespace-nowrap">{formattedDate}</span>
        </div>

        <p className="mt-2 text-ink-950/80 leading-relaxed">{entry.definition}</p>

        <p className="mt-3 border-l-2 border-rust-500/70 pl-3 italic text-ink-950/70">
          “{entry.sentence}”
        </p>

        {onDelete && (
          <button
            type="button"
            onClick={() => onDelete(entry.id)}
            className="mt-3 text-xs text-ink-900/35 hover:text-rust-600 transition-colors
              opacity-0 group-hover:opacity-100 focus:opacity-100"
          >
            Remove from journal
          </button>
        )}
      </div>
    </article>
  );
}
