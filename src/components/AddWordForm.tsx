import { useState } from 'react';
import { lookupWord, WordNotFoundError, DictionaryUnavailableError, type DictionaryLookupResult } from '../lib/dictionaryApi';
import { checkSentence, SentenceCheckError, SentenceCheckAuthError, type SentenceCheckResult } from '../lib/sentenceCheck';

interface AddWordFormProps {
  onSave: (params: { word: string; sentence: string; lookup: DictionaryLookupResult }) => void;
  aiCheckEnabled: boolean;
  apiKey: string | null;
  /** Called when a check fails for auth/billing reasons — the app should
   * turn the AI check off so the person isn't stuck unable to save. */
  onAiCheckAuthFailure: () => void;
}

type Stage = 'lookup' | 'compose';
type CheckStatus = 'idle' | 'checking' | 'approved' | 'needs-revision' | 'error';

export function AddWordForm({ onSave, aiCheckEnabled, apiKey, onAiCheckAuthFailure }: AddWordFormProps) {
  const [stage, setStage] = useState<Stage>('lookup');
  const [word, setWord] = useState('');
  const [sentence, setSentence] = useState('');
  const [lookup, setLookup] = useState<DictionaryLookupResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [checkStatus, setCheckStatus] = useState<CheckStatus>('idle');
  const [checkResult, setCheckResult] = useState<SentenceCheckResult | null>(null);
  const [checkError, setCheckError] = useState<string | null>(null);
  const [authFallbackNotice, setAuthFallbackNotice] = useState<string | null>(null);

  const requiresCheck = aiCheckEnabled && Boolean(apiKey);

  async function handleLookup(e: React.FormEvent) {
    e.preventDefault();
    if (!word.trim()) return;
    setIsLoading(true);
    setError(null);
    try {
      const result = await lookupWord(word);
      setLookup(result);
      setStage('compose');
    } catch (err) {
      if (err instanceof WordNotFoundError) {
        setError(`Couldn't find "${word.trim()}" in the dictionary. Check the spelling?`);
      } else if (err instanceof DictionaryUnavailableError) {
        setError(`${err.message} This is the dictionary service being briefly down, not a problem with your setup.`);
      } else {
        setError(err instanceof Error ? err.message : 'Something went wrong looking that up.');
      }
    } finally {
      setIsLoading(false);
    }
  }

  function handleSentenceChange(value: string) {
    setSentence(value);
    // Any edit invalidates a previous AI check — they'll need to re-check.
    if (checkStatus !== 'idle') {
      setCheckStatus('idle');
      setCheckResult(null);
      setCheckError(null);
    }
  }

  async function handleCheckSentence() {
    if (!apiKey || !sentence.trim()) return;
    setCheckStatus('checking');
    setCheckError(null);
    try {
      const result = await checkSentence(apiKey, word.trim(), sentence.trim());
      setCheckResult(result);
      setCheckStatus(result.isGood ? 'approved' : 'needs-revision');
    } catch (err) {
      if (err instanceof SentenceCheckAuthError) {
        // Won't resolve by retrying — turn the check off so they're not
        // stuck, and let them save this sentence directly right now.
        onAiCheckAuthFailure();
        setAuthFallbackNotice(
          `${err.message} AI sentence check has been turned off automatically — you can save this sentence directly, and re-enable the check later from Settings once it's sorted.`,
        );
        setCheckStatus('idle');
        setCheckResult(null);
        setCheckError(null);
      } else {
        setCheckStatus('error');
        setCheckError(
          err instanceof SentenceCheckError ? err.message : 'Something went wrong checking that.',
        );
      }
    }
  }

  function applySuggestion() {
    if (checkResult?.suggestion) {
      setSentence(checkResult.suggestion);
      setCheckStatus('approved');
    }
  }

  function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!lookup || !sentence.trim()) return;
    if (requiresCheck && checkStatus !== 'approved') return;
    onSave({ word, sentence, lookup });
    setWord('');
    setSentence('');
    setLookup(null);
    setStage('lookup');
    setCheckStatus('idle');
    setCheckResult(null);
    setCheckError(null);
    setAuthFallbackNotice(null);
  }

  function handleReset() {
    setStage('lookup');
    setLookup(null);
    setSentence('');
    setError(null);
    setCheckStatus('idle');
    setCheckResult(null);
    setCheckError(null);
    setAuthFallbackNotice(null);
  }

  const canSave = Boolean(sentence.trim()) && (!requiresCheck || checkStatus === 'approved');

  return (
    <div className="paper-card rounded-sm relative w-full max-w-xl overflow-hidden">
      <div className="perforated-edge h-2 w-full" />
      <div className="p-6 sm:p-8">
        <p className="stamp text-ink-950/50 text-xs uppercase mb-1">New entry</p>
        <h2 className="font-display text-2xl sm:text-3xl font-semibold mb-6">
          Catch a word in the wild
        </h2>

        {stage === 'lookup' && (
          <form onSubmit={handleLookup} className="space-y-4">
            <label className="block">
              <span className="text-sm font-medium text-ink-900/80">Word</span>
              <input
                autoFocus
                type="text"
                value={word}
                onChange={(e) => setWord(e.target.value)}
                placeholder="e.g. ephemeral"
                className="mt-1 w-full rounded-sm border border-ink-900/15 bg-paper-50 px-4 py-2.5
                  font-body text-lg text-ink-950 placeholder:text-ink-900/30
                  focus:outline-none focus:ring-2 focus:ring-moss-500/60 focus:border-moss-500
                  transition-shadow"
              />
            </label>

            {error && (
              <p className="text-rust-600 text-sm border-l-2 border-rust-500 pl-3">{error}</p>
            )}

            <button
              type="submit"
              disabled={isLoading || !word.trim()}
              className="group relative w-full sm:w-auto inline-flex items-center justify-center gap-2
                rounded-sm bg-moss-600 px-6 py-2.5 font-medium text-paper-50
                shadow-[0_4px_0_0_var(--color-moss-700)]
                transition-all duration-150
                hover:translate-y-[1px] hover:shadow-[0_3px_0_0_var(--color-moss-700)]
                active:translate-y-[3px] active:shadow-none
                disabled:opacity-50 disabled:hover:translate-y-0 disabled:hover:shadow-[0_4px_0_0_var(--color-moss-700)]"
            >
              {isLoading ? 'Looking it up…' : 'Look up definition'}
            </button>
          </form>
        )}

        {stage === 'compose' && lookup && (
          <form onSubmit={handleSave} className="space-y-5 animate-[fadeIn_0.25s_ease]">
            <div className="rounded-sm bg-paper-50/70 border border-ink-900/10 p-4">
              <div className="flex items-baseline gap-2 flex-wrap">
                <span className="font-display text-xl font-semibold">{word.trim()}</span>
                {lookup.phonetic && (
                  <span className="stamp text-ink-900/50 text-sm">{lookup.phonetic}</span>
                )}
                {lookup.primaryPartOfSpeech && (
                  <span className="stamp text-xs uppercase tracking-wide bg-moss-600 text-paper-50 px-2 py-0.5 rounded-full">
                    {lookup.primaryPartOfSpeech}
                  </span>
                )}
              </div>
              <p className="mt-2 text-ink-950/80 leading-relaxed">{lookup.primaryDefinition}</p>
            </div>

            <label className="block">
              <span className="text-sm font-medium text-ink-900/80">
                Your example sentence
              </span>
              <textarea
                autoFocus
                value={sentence}
                onChange={(e) => handleSentenceChange(e.target.value)}
                placeholder={`Write a sentence using "${word.trim()}"…`}
                rows={3}
                className="mt-1 w-full rounded-sm border border-ink-900/15 bg-paper-50 px-4 py-2.5
                  font-body text-base text-ink-950 placeholder:text-ink-900/30 resize-none
                  focus:outline-none focus:ring-2 focus:ring-moss-500/60 focus:border-moss-500
                  transition-shadow"
              />
            </label>

            {requiresCheck && checkStatus === 'needs-revision' && checkResult && (
              <div className="rounded-sm border-l-4 border-rust-500 bg-rust-500/10 px-4 py-3 animate-[fadeIn_0.2s_ease]">
                <p className="text-sm text-rust-600 font-medium">{checkResult.feedback}</p>
                {checkResult.suggestion && (
                  <div className="mt-2">
                    <p className="text-sm text-ink-950/70 italic">“{checkResult.suggestion}”</p>
                    <button
                      type="button"
                      onClick={applySuggestion}
                      className="mt-1 text-xs font-medium text-moss-700 hover:text-moss-600 transition-colors"
                    >
                      Use this suggestion
                    </button>
                  </div>
                )}
              </div>
            )}

            {requiresCheck && checkStatus === 'approved' && (
              <p className="text-sm text-moss-700 border-l-2 border-moss-500 pl-3 animate-[fadeIn_0.2s_ease]">
                ✓ {checkResult?.feedback || 'Looks good — ready to file.'}
              </p>
            )}

            {requiresCheck && checkStatus === 'error' && checkError && (
              <p className="text-sm text-rust-600 border-l-2 border-rust-500 pl-3">{checkError}</p>
            )}

            {authFallbackNotice && (
              <div className="rounded-sm border-l-4 border-rust-500 bg-rust-500/10 px-4 py-3 animate-[fadeIn_0.2s_ease]">
                <p className="text-sm text-ink-950/80">{authFallbackNotice}</p>
              </div>
            )}

            {!aiCheckEnabled && !authFallbackNotice && (
              <div className="rounded-sm border-l-4 border-gold-500 bg-gold-500/10 px-4 py-3">
                <p className="text-sm font-medium text-ink-950/80">
                  AI sentence check is off — sentences will save without review.
                </p>
                <p className="text-xs text-ink-950/60 mt-1">
                  Add an Anthropic API key in ⚙️ Settings (top bar) to turn it on.
                </p>
              </div>
            )}

            <div className="flex items-center gap-3 flex-wrap">
              {requiresCheck && checkStatus !== 'approved' ? (
                <button
                  type="button"
                  onClick={handleCheckSentence}
                  disabled={!sentence.trim() || checkStatus === 'checking'}
                  className="relative inline-flex items-center justify-center gap-2
                    rounded-sm bg-moss-600 px-6 py-2.5 font-medium text-paper-50
                    shadow-[0_4px_0_0_var(--color-moss-700)]
                    transition-all duration-150
                    hover:translate-y-[1px] hover:shadow-[0_3px_0_0_var(--color-moss-700)]
                    active:translate-y-[3px] active:shadow-none
                    disabled:opacity-50"
                >
                  {checkStatus === 'checking' ? 'Checking…' : 'Check my sentence'}
                </button>
              ) : (
                <button
                  type="submit"
                  disabled={!canSave}
                  className="relative inline-flex items-center justify-center gap-2
                    rounded-sm bg-rust-500 px-6 py-2.5 font-medium text-paper-50
                    shadow-[0_4px_0_0_var(--color-rust-600)]
                    transition-all duration-150
                    hover:translate-y-[1px] hover:shadow-[0_3px_0_0_var(--color-rust-600)]
                    active:translate-y-[3px] active:shadow-none
                    disabled:opacity-50 disabled:hover:translate-y-0 disabled:hover:shadow-[0_4px_0_0_var(--color-rust-600)]"
                >
                  File this word away
                </button>
              )}
              <button
                type="button"
                onClick={handleReset}
                className="text-sm text-ink-900/50 hover:text-ink-900/80 transition-colors"
              >
                Start over
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
