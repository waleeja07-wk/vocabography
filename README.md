# vocabography

A personal field journal for words — instead of an app pushing a word-of-the-day
at you, you bring in words you actually encounter (books, conversations, shows)
and log them yourself.

## How it works

1. **Catch a word.** Type in a word you just encountered.
2. **Auto-lookup.** Vocabography fetches its definition and part of speech from
   the [Free Dictionary API](https://dictionaryapi.dev/) — no API key needed.
3. **Make it yours.** Write your own example sentence using the word.
4. **File it away.** The word, definition, part of speech, your sentence, and
   the date are saved to your journal (stored in `localStorage`).
5. **Streak.** Click the 🔥 in the nav bar to see a GitHub-style heatmap of
   every day you've logged a word, plus your current and longest streaks.
6. **Browse your collection.** The Collection tab lists every word you've
   logged, most recent first, styled like index cards pulled from a catalog
   drawer.
7. **Review & score.** Vocabography quizzes you with your own sentence,
   blanking out the word you have to recall. Get it right and the interval
   grows (3 → 7 → 21 days) and you earn points; get it wrong and it resets
   back to 3 days. The quiz pops up automatically the moment a word becomes
   due, and the 🏆 tab tracks your total points, correct/missed counts, and
   accuracy.
8. **Themes.** Toggle between a dark ink-and-parchment theme and a warm
   cream light theme from the nav bar — the journal-card look stays
   consistent in both.

## Tech stack

- React + TypeScript
- Vite
- Tailwind CSS v4
- `localStorage` for persistence (no backend)

## Project structure

```
src/
├── types/word.ts          # LoggedWord, ReviewState, StreakData, QuizStats, AppSettings
├── lib/                    # Pure business logic, no React
│   ├── storage.ts          # localStorage read/write for words/streak/quiz stats
│   ├── settings.ts         # localStorage read/write for theme
│   ├── dictionaryApi.ts    # Free Dictionary API integration
│   ├── streak.ts           # Streak calculation
│   ├── spacedRepetition.ts # 3 → 7 → 21 day interval scheduling + scoring
│   └── dateUtils.ts        # Shared date helpers
├── hooks/                  # Thin React layer over lib/
│   ├── useWords.ts
│   ├── useStreak.ts
│   ├── useReviewQueue.ts
│   └── useSettings.ts
└── components/
    ├── AddWordForm.tsx     # Look up a word, then write your sentence
    ├── WordCard.tsx        # A single logged word, catalog-card style
    ├── HistoryList.tsx     # All logged words, most recent first
    ├── NavBar.tsx          # Home / Collection / Streak / Quiz + theme toggle
    ├── ActivityHeatmap.tsx # GitHub-style daily activity grid
    ├── QuizScorePanel.tsx  # Total points, accuracy, manual review trigger
    └── ReviewQuiz.tsx      # Fill-in-the-blank review, auto-popup on due day
```

## Getting started

```bash
npm install
npm run dev
```

## Roadmap ideas

- Swap `localStorage` for a real backend (Firebase, etc.) once you want to
  sync across devices.
- Show upcoming review dates in the history view.
- Export your journal as a shareable list.
