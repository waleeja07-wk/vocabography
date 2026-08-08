# Prompts Used — Vocabography (FE-06)

This file `PROMPTS.md` covers those major prompts that were used to build Vocabography with AI's
assistance, in the same order they were used.

---

## 1. Initial application scaffold

```
I want to build a mini app called vocabography, using React. my idea is 
different from typical word of the day apps; instead of the app pushing 
a word to me everyday, I want that I bring in the words I actually encounter in real lifw (books, 
conversations and shows, etc) and add that myself.

I want vocabography to work in this specific cycle,

1. I type in a word I want to learn
2. The app automatically fetches its definition using the Free Dictionary 
   API, no API 
   keys needed for this one
3. I then write my own example sentence using that word.
4. Everything gets saved (the word, its definition and part of speech if 
   available, my sentence, and the date I added the word) in a collection page.
5. There's a streak section that tracks whether I've added a
   word today or not.
6. I want a history of all the words where I can check every word I've added, with 
   its definition and my own sentence, these should be sorted by most recent first.
7. Later, the app should quiz me by showing me my own 
   sentence with the word blanked out, and I have to figure out the missing 
   word. This kinda quiz will be repeated after 3 days, then 7 days, then 21 
   days if I get them right. If I get one wrong, reset it back to the 
   3-day interval.

some tech stack: use React with typeScript, Vite as the build tool, Tailwind CSS 
for styling. Use local storage for saving data for now (not Firebase yet, 
keep it simple to start).

Please structure the code cleanly with separate components for adding a word, 
displaying a single word card, the history / collection section, the streak badge, and 
the review quiz. Keep business logic in separate files under a lib folder, and not 
inside the components.

Also, please set up git for this project as you go, initialize git if 
it isn't already, and make small logical commits as you build each piece 
using conventional commit messages.

Before u start coding, tell me the file structure you're planning to 
use so I can confirm it first.
```

---

## 2. Migrating storage from localStorage to Firestore

```
I want to convert vocabography app from localStorage to Firebase 
Firestore for storing all the collection of word entries. I am adding my current storage logic 
using localStorage: [here I pasted my actual storage.ts contents]

And my WordEntry type: [here I pasted my actual word.ts contents]

Please:
1. Create src/lib/firebase.ts that initializes Firebase using import.meta.env 
   variables and exports the Firestore db instance.
2. Rewrite my storage functions to use Firestore instead of localStorage, 
   but please keep the exact same fxn names and signatures as they already are so I don't have 
   to change any component code. Functions should be 
   async since Firestore calls are asynchronous.
3. Point out anywhere in my existing components that assumed these 
   functions were synchronous (localStorage is sync, Firestore is async) 
   so I know what needs to change to handle loading states or await calls.
4. Commit as u go.
```

---

## 3. Adding Firebase Authentication for multi-user support

```
I want to add Firebase Authentication to my vocabulary journal app so 
multiple users can have their own private word collection. I wnat to add 
email/password sign-in.

My current Firebase setup is in src/lib/firebase.ts: [pasted]
My current storage functions are in src/lib/storage.ts: [pasted]
My WordEntry type now includes a userId field.

Please:
1. Add Firebase Auth initialization to firebase.ts.
2. Create src/lib/auth.ts with sign up, sign in, sign out, and an 
   onAuthStateChanged listener.
3. Create an AuthContext providing the current user and loading state.
4. Update my storage functions so every word read/write is automatically 
   examined to the current logged-in user's userId.
5. Create a Login page component, update App.tsx to show it when logged 
   out.
6. Make small logical commits as u go.
```

---

## 4. Rolling back to a single-user app

```
I added Firebase Authentication to my vocabulary app earlier (email/
password login, AuthContext, LoginPage, and userId-scoped storage), but 
I've decided to go back to a single-user app with no login.

Please:
1. Remove the Login page component and AuthContext.
2. Remove auth.ts and any auth related imports/initialization from 
   firebase.ts (keep Firestore setup, remove Auth setup).
3. Revert my storage functions back to not requiring/checking userId.
4. Update App.tsx to remove the logged-in/logged-out conditional.
5. Remove userId from the WordEntry type.
6. Show me each n every file you have touched so I can confirm nothing auth-related 
   is left behind.
```

