import { useWords } from './hooks/useWords';
import { AddWordForm } from './components/AddWordForm';
import { HistoryList } from './components/HistoryList';

function App() {
  const { words, addWord, deleteWord } = useWords();

  return (
    <div className="min-h-screen px-4 py-10 sm:py-16 flex flex-col items-center gap-10">
      <header className="text-center">
        <p className="stamp text-moss-400 text-xs uppercase tracking-[0.2em] mb-2">
          a personal field journal for words
        </p>
        <h1 className="font-display text-4xl sm:text-5xl font-semibold text-paper-100">
          vocabography
        </h1>
      </header>

      <AddWordForm onSave={addWord} />
      <HistoryList words={words} onDelete={deleteWord} />
    </div>
  );
}

export default App;
