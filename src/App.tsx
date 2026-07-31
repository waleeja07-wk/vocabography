import { useEffect, useState } from 'react';
import { useWords } from './hooks/useWords';
import { useReviewQueue } from './hooks/useReviewQueue';
import { useStreak } from './hooks/useStreak';
import { useSettings } from './hooks/useSettings';
import { AddWordForm } from './components/AddWordForm';
import { HistoryList } from './components/HistoryList';
import { ReviewQuiz } from './components/ReviewQuiz';
import { NavBar, type AppTab } from './components/NavBar';
import { ActivityHeatmap } from './components/ActivityHeatmap';
import { QuizScorePanel } from './components/QuizScorePanel';
import { SettingsModal } from './components/SettingsModal';

function App() {
  const { words, streak, quizStats, addWord, deleteWord, recordReviewResult } = useWords();
  const { dueWords, hasDueWords } = useReviewQueue(words);
  const displayStreak = useStreak(streak);
  const { settings, toggleTheme, updateApiKey, disableAiCheck, setAiCheckEnabled } = useSettings();

  const [activeTab, setActiveTab] = useState<AppTab>('home');
  const [quizOpen, setQuizOpen] = useState(false);
  const [heatmapOpen, setHeatmapOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);

  // Automatically surface the quiz the moment there are words due for
  // review — the whole point of vocabography's spaced repetition is that
  // it comes looking for you, rather than waiting to be opened.
  useEffect(() => {
    if (hasDueWords) {
      setQuizOpen(true);
    }
  }, [hasDueWords]);

  return (
    <div className="min-h-screen flex flex-col items-center">
      {/* Slim sticky top bar — just the nav, pushed to the right edge. */}
      <div className="sticky top-0 z-30 w-full bg-page-bg/90 backdrop-blur-sm border-b border-page-fg/10">
        <div className="w-full flex items-center justify-end px-3 sm:px-6 py-2.5">
          <NavBar
            activeTab={activeTab}
            onTabChange={setActiveTab}
            currentStreak={displayStreak.current}
            onOpenStreak={() => setHeatmapOpen(true)}
            quizPoints={quizStats.totalPoints}
            theme={settings.theme}
            onToggleTheme={toggleTheme}
            onOpenSettings={() => setSettingsOpen(true)}
          />
        </div>
      </div>

      {/* Big centered title/tagline, back in its original spot. */}
      <header className="text-center flex flex-col items-center gap-1 pt-10 sm:pt-14 pb-2 px-4">
        <p className="stamp text-page-eyebrow text-xs uppercase tracking-[0.2em] mb-1">
          a personal field journal for words
        </p>
        <h1 className="font-display text-4xl sm:text-5xl font-semibold text-page-fg">
          vocabography
        </h1>
      </header>

      <main className="w-full px-4 py-8 sm:py-10 flex flex-col items-center gap-8">
        {activeTab === 'home' && (
          <AddWordForm
            onSave={addWord}
            aiCheckEnabled={settings.aiSentenceCheckEnabled}
            apiKey={settings.anthropicApiKey}
            onAiCheckAuthFailure={disableAiCheck}
          />
        )}

        {activeTab === 'collection' && <HistoryList words={words} onDelete={deleteWord} />}

        {activeTab === 'quiz' && (
          <QuizScorePanel
            quizStats={quizStats}
            dueCount={dueWords.length}
            onStartReview={() => setQuizOpen(true)}
          />
        )}
      </main>

      {quizOpen && dueWords.length > 0 && (
        <ReviewQuiz
          dueWords={dueWords}
          onAnswer={recordReviewResult}
          onClose={() => setQuizOpen(false)}
        />
      )}

      {heatmapOpen && (
        <ActivityHeatmap words={words} streak={streak} onClose={() => setHeatmapOpen(false)} />
      )}

      {settingsOpen && (
        <SettingsModal
          currentApiKey={settings.anthropicApiKey}
          aiCheckEnabled={settings.aiSentenceCheckEnabled}
          onSave={updateApiKey}
          onSetAiCheckEnabled={setAiCheckEnabled}
          onClose={() => setSettingsOpen(false)}
        />
      )}
    </div>
  );
}

export default App;
