# WORKFLOW.md — Vocabography (FE-06)

## What I built

Vocabography is my personal vocab journal that was built on a simple idea: instead of
a regular app pushing a word for me everyday, I bring in a words I
actually encounter in real life for example, from a book I am reading, a conversation, or a show and
add it myself. Each word gets an auto-fetched dictionary definition. Then I add
my own example sentence. After some days, the app quizzes me by blanking out
the word in my own sentence, rather than a default example, which is much
better for recalling than reading a default sentence.

The app went through three real structural stages, localStorage → Firebase
Firestore → Firestore + Firebase Auth → back to Firestore without auth 
(after I felt that the multi-user support was quiet complex and wasn't worth it
for this simple project's current scope). All four stages are described in
`PROMPTS.md` and in the git history.

## Where AI helped

AI was good at building the overall skeleton: given a clear description of the major loop
(add word → auto-fetch definition → write a sentence → track streak → quiz
later), it produced a clean structure, separated component and lib files on the first
pass, with business logic (like the lib files)
kept out of components as I asked. It was also fast and reliable at
mechanical transition, swapping localStorage for Firestore while keeping function's name
and logics same, and it
correctly flagged every place that needed to switch from synchronous to
asynchronous handling before I even ran the app.

## Where AI struggled — and what I had to catch manually

**1. Heatmap bug in Dark Mode**
The streak's heatmap functioned fine in light mode but was completely
invisible in dark mode. The cause wasn't obvious from the code alone, and I spent almost 
20 mins figuring what's the real bug then I reallized that the
heat intensity colors were placed inside a Tailwind `@theme` block, and
Tailwind v4 only keeps `@theme` variables in the compiled CSS if they're
referenced by an actual generated utility class. Since the heatmap doesnot used a 
tailwind class, instead only used
these colors via inline `style={{ background: 'var(--color-heat-N)' }}`,
Tailwind silently removed the dark-mode values out of the build entirely.
The light-mode colors survived because it was hand-written CSS in a
`.theme-light` selector, which Tailwind was never able to touch. I confirmed this by
actually building the project and diffing the compiled CSS before and after, 
the dark mode values were genuinely missing from output, not just visually
hidden. The fix was moving the theme-flipping tokens into a plain `:root`
block instead of `@theme`, which isn't subject to tree-shaking.

**2. Firestore rules left stale after removing Auth**
When I decided that i am not going to use multi-usre auth because the project was
getting too much complex, AI's code-level cleanup was
thorough, it correctly removed the login flow, AuthContext, and all
`userId` filtering from the storage functions. But since AI was not able to check into
Firestore's security rules, which lives in Firebase Console, not the
codebase, a minor problem occured.
Those rules int the firestore still had `request.auth != null`, so even though
the local code no longer expected a logged-in user, Firestore was asking for user and 
was rejecting every read itself with "Missing or insufficient permissions",
making the app appear to reset on every new load or refresh, even though the data was
still sitting in the database untouched. This is because AI can only fix those bugs, 
to which it has access. Since this bug was in firebase rules section, AI couldnt fix it. 
This taught me to always recheck project's environment and setup before solely relying on 
AI's output.

**3. A second, minor version of the same bug**
After fixing the `words` collection rule, the app still started fresh.
Digging deep into `storage.ts` made me realize that a function `loadData()` is reading from two Firestore
collections at the same time inside a single `Promise.all()` (`words` and a separate
`meta` collection holding streak n quiz stats). The updated rules were only covering 
`words` and `meta` had no rules at all, so under Firestore's deny-by-default
style, that read was silently getting rejected too. Because both reads were grouped
in the same `Promise.all` one's failure rejected the whole setup and
caused empty default data. This one required real debugging,
not just re-prompting, it required understanding that how both Firestore rules
scope for every collection and how `Promise.all` fails as a unit, something AI's
initial fix was not able to fix since it was only able to saw the collection it was just
been asked about.


