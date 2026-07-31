export interface SentenceCheckResult {
  /** Whether the sentence is grammatically sound and uses the word correctly. */
  isGood: boolean;
  /** Short, friendly explanation of any issue (or praise, if it's good). */
  feedback: string;
  /** A corrected/improved version of the sentence, if a fix was needed. */
  suggestion: string | null;
}

export class SentenceCheckError extends Error {}

/**
 * Thrown specifically for auth or billing failures (invalid key, expired
 * key, insufficient credit balance) — the kind of error that will keep
 * happening on every retry until the person updates their key or billing,
 * as opposed to a one-off network blip. Callers use this to auto-disable
 * the AI check rather than leaving the person stuck unable to save.
 */
export class SentenceCheckAuthError extends SentenceCheckError {}

const MODEL = 'claude-haiku-4-5-20251001';

const SYSTEM_PROMPT = `You are a concise, encouraging writing tutor inside a vocabulary journal app.
You are given a word the learner is trying to learn and a sentence they wrote using it.
Check two things: (1) the sentence uses the word with a correct, natural meaning and form
(e.g. right part of speech, correct tense/inflection), and (2) the sentence is grammatically
correct English.
Respond with ONLY a JSON object, no markdown fences, no preamble, in this exact shape:
{"isGood": boolean, "feedback": string, "suggestion": string | null}
- "isGood" is true only if the sentence is ready to save as-is.
- "feedback" is one short, friendly sentence (max ~20 words) explaining why, or praising it if good.
- "suggestion" is a corrected version of the sentence if isGood is false, otherwise null.
Be lenient with stylistic choices; only flag real grammar or usage errors.`;

/**
 * Sends the learner's sentence to the Anthropic API to check for grammar
 * issues or misuse of the target word. Requires the caller to supply their
 * own Anthropic API key (entered in Settings, stored in localStorage only).
 *
 * Note: calling the Anthropic API directly from the browser means the API
 * key is present in client-side network requests. That's an acceptable
 * trade-off for a personal, locally-run app, but this key should never be
 * used in a deployed/public build.
 */
export async function checkSentence(
  apiKey: string,
  word: string,
  sentence: string,
): Promise<SentenceCheckResult> {
  let response: Response;
  try {
    response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
        'anthropic-dangerous-direct-browser-access': 'true',
      },
      body: JSON.stringify({
        model: MODEL,
        max_tokens: 300,
        system: SYSTEM_PROMPT,
        messages: [
          {
            role: 'user',
            content: `Word: "${word}"\nSentence: "${sentence}"`,
          },
        ],
      }),
    });
  } catch (err) {
    throw new SentenceCheckError('Could not reach the AI checker. Check your connection.');
  }

  if (response.status === 401) {
    throw new SentenceCheckAuthError('That API key was rejected. Double-check it in Settings.');
  }
  if (!response.ok) {
    // Insufficient credit / billing issues typically come back as 400 or 403
    // with a message mentioning "credit balance", "billing", or "quota" —
    // treat those the same as an auth failure since they won't resolve on
    // their own without the person taking action outside this app.
    let bodyText = '';
    try {
      bodyText = await response.text();
    } catch {
      // ignore — we'll just fall back to a generic message below
    }
    const isBillingIssue = /credit balance|billing|quota|insufficient/i.test(bodyText);
    if (isBillingIssue) {
      throw new SentenceCheckAuthError(
        'Your Anthropic account is out of credit (or billing needs attention).',
      );
    }
    throw new SentenceCheckError(`AI check failed (status ${response.status}).`);
  }

  const data = (await response.json()) as {
    content?: { type: string; text?: string }[];
  };

  const text = (data.content ?? [])
    .map((block) => block.text ?? '')
    .join('')
    .trim();

  const cleaned = text.replace(/^```json\s*|^```\s*|```$/g, '').trim();

  try {
    const parsed = JSON.parse(cleaned) as Partial<SentenceCheckResult>;
    return {
      isGood: Boolean(parsed.isGood),
      feedback: parsed.feedback ?? '',
      suggestion: parsed.suggestion ?? null,
    };
  } catch (err) {
    throw new SentenceCheckError("Couldn't understand the AI's response. Try again.");
  }
}
