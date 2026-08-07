# vocabography

A personal field journal for words, instead of an app pushing a word-of-the-day
at you, you bring in words you actually encounter (books, conversations, shows)
and log them yourself.

## Live Site

🔗 [vocabography.web.app/](https://vocabography.web.app/)

## How it works

1. **Catch a word.** Type in a word you just encountered.
2. **Auto-lookup.** Vocabography fetches its definition and part of speech from
   the [Free Dictionary API](https://dictionaryapi.dev/) (no API key needed).
3. **Make it yours.** Write your own example sentence using the word.
4. **Store it.** The word, definition, part of speech, your sentence, and
   the date are saved to your journal (stored in Firebase Firestore, so it
   remain saved across different devices rather than being tied to one browser).
5. **Streak.** Click the 🔥 in the nav bar to see a GitHub-style heatmap of
   every day you've logged a word, plus your current and longest streaks.
6. **Search your collection.** The Collection tab lists every word you've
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

- Styled with Tailwind CSS v4
- Built with Vite
- Written in React + TypeScript
- Stored in Firebase Firestore (cloud database) — word entries live in a
  `words` collection, streak and quiz stats live together in a single `meta`
  document
- Theme preference is stored separately in `localStorage`, since it's a
  device-local setting rather than journal content

This is a single-user app with no login, Firestore security rules are
intentionally open (see `firestore.rules`).

## Project structure

```
├── firebase.json           # Firebase CLI config — points hosting at dist/, deploys firestore.rules
├── firestore.rules         # Firestore security rules (open access, single-user app)
├── vite.config.ts          # Vite build configuration
├── tsconfig.json           # TypeScript compiler settings
├── package.json            # Dependencies and npm scripts
├── .env.local              # Firebase config keys (gitignored, not committed)
src/
├── types/word.ts           # LoggedWord, ReviewState, StreakData, QuizStats, AppSettings
├── lib/                    # Pure business logic, no React
│   ├── firebase.ts         # Firebase app + Firestore instance initialization
│   ├── storage.ts          # Firestore read/write for words, streak, and quiz stats
│   ├── settings.ts         # localStorage read/write for theme
│   ├── dictionaryApi.ts    # Free Dictionary API integration, with retry handling
│   ├── streak.ts           # Streak calculation
│   ├── spacedRepetition.ts # 3 → 7 → 21 day interval scheduling + scoring
│   └── dateUtils.ts        # Shared date helpers
├── hooks/                  # Thin React layer over lib/
│   ├── useWords.ts         # Owns word data, loading/error state, and all mutations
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

## Getting started Locally

1. Install dependencies:
   ```bash
   npm install
   ```
2. Create a Firebase project at [console.firebase.google.com](https://console.firebase.google.com),
   enable Firestore, and register a web app to get your config values.
3. Create a `.env.local` file in the project root:
   ```
   VITE_FIREBASE_API_KEY=...
   VITE_FIREBASE_AUTH_DOMAIN=...
   VITE_FIREBASE_PROJECT_ID=...
   VITE_FIREBASE_STORAGE_BUCKET=...
   VITE_FIREBASE_MESSAGING_SENDER_ID=...
   VITE_FIREBASE_APP_ID=...
   ```
4. Deploy the Firestore rules in `firestore.rules`:
   ```bash
   firebase deploy --only firestore:rules
   ```
5. Run the dev server:
   ```bash
   npm run dev
   ```

## Deployment

Deployed with Firebase Hosting:

```bash
npm run build
firebase deploy --only hosting
```

## Roadmap ideas

For Future, I plan to,
- Add Firebase Authentication so multiple people can each keep their own
  private word collection, with security rules enforcing per-user data
  isolation (`request.auth.uid == resource.data.userId`).
- Show upcoming review dates in the history view.
- Export your journal as a shareable list.