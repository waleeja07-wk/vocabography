import type { ThemeMode } from '../types/word';

export type AppTab = 'home' | 'collection' | 'quiz';

interface NavBarProps {
  activeTab: AppTab;
  onTabChange: (tab: AppTab) => void;
  currentStreak: number;
  onOpenStreak: () => void;
  quizPoints: number;
  theme: ThemeMode;
  onToggleTheme: () => void;
  onOpenSettings: () => void;
}

export function NavBar({
  activeTab,
  onTabChange,
  currentStreak,
  onOpenStreak,
  quizPoints,
  theme,
  onToggleTheme,
  onOpenSettings,
}: NavBarProps) {
  return (
    <nav className="w-full max-w-xl">
      <div className="flex items-center gap-1.5 sm:gap-2 rounded-full bg-page-surface/70 p-1.5 shadow-inner">
        <NavItem
          label="Home"
          active={activeTab === 'home'}
          onClick={() => onTabChange('home')}
        />
        <NavItem
          label="Collection"
          active={activeTab === 'collection'}
          onClick={() => onTabChange('collection')}
        />
        <button
          type="button"
          onClick={onOpenStreak}
          className="flex items-center gap-1.5 rounded-full px-3 py-2 sm:px-4 text-sm font-medium
            text-page-fg/80 hover:text-page-fg transition-colors"
          title="View your activity streak"
        >
          <span aria-hidden="true">🔥</span>
          <span className="stamp text-xs sm:text-sm">{currentStreak}</span>
        </button>
        <NavItem
          label={`🏆 ${quizPoints}`}
          active={activeTab === 'quiz'}
          onClick={() => onTabChange('quiz')}
        />

        <div className="ml-auto flex items-center gap-1">
          <button
            type="button"
            onClick={onToggleTheme}
            className="flex h-8 w-8 items-center justify-center rounded-full
              text-page-fg/70 hover:text-page-fg hover:bg-page-fg/10 transition-colors"
            title={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            aria-label="Toggle theme"
          >
            {theme === 'dark' ? '☀️' : '🌙'}
          </button>
          <button
            type="button"
            onClick={onOpenSettings}
            className="flex h-8 w-8 items-center justify-center rounded-full
              text-page-fg/70 hover:text-page-fg hover:bg-page-fg/10 transition-colors"
            title="Settings"
            aria-label="Open settings"
          >
            ⚙️
          </button>
        </div>
      </div>
    </nav>
  );
}

function NavItem({
  label,
  active,
  onClick,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-full px-3 py-2 sm:px-4 text-sm font-medium transition-colors whitespace-nowrap
        ${active ? 'bg-moss-600 text-paper-50 shadow-sm' : 'text-page-fg/70 hover:text-page-fg'}`}
    >
      {label}
    </button>
  );
}
