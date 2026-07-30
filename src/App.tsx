import { useWords } from './hooks/useWords';
import { AddWordForm } from './components/AddWordForm';
import { HistoryList } from './components/HistoryList';
import { StreakBadge } from './components/StreakBadge';

function App() {
  const { words, streak, addWord, deleteWord } = useWords();

  return (
    <div className="min-h-screen px-4 py-10 sm:py-16 flex flex-col items-center gap-10">
      <header className="text-center flex flex-col items-center gap-4">
        <p className="stamp text-moss-400 text-xs uppercase tracking-[0.2em] mb-1">
          a personal field journal for words
        </p>
        <h1 className="font-display text-4xl sm:text-5xl font-semibold text-paper-100">
          vocabography
        </h1>
        <StreakBadge streak={streak} />
      </header>

      <AddWordForm onSave={addWord} />
      <HistoryList words={words} onDelete={deleteWord} />
    </div>
  );
}

export default App;
