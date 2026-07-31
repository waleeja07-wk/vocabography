import { useState } from 'react';
import {
  lookupWord,
  WordNotFoundError,
  DictionaryUnavailableError,
  type DictionaryLookupResult,
} from '../lib/dictionaryApi';

interface AddWordFormProps {
  onSave: (params: { word: string; sentence: string; lookup: DictionaryLookupResult }) => void;
}

type Stage = 'lookup' | 'compose';

export function AddWordForm({ onSave }: AddWordFormProps) {
  const [stage, setStage] = useState<Stage>('lookup');
  const [word, setWord] = useState('');
  const [sentence, setSentence] = useState('');
  const [lookup, setLookup] = useState<DictionaryLookupResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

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

  function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!lookup || !sentence.trim()) return;
    onSave({ word, sentence, lookup });
    setWord('');
    setSentence('');
    setLookup(null);
    setStage('lookup');
  }

  function handleReset() {
    setStage('lookup');
    setLookup(null);
    setSentence('');
    setError(null);
  }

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
                onChange={(e) => setSentence(e.target.value)}
                placeholder={`Write a sentence using "${word.trim()}"…`}
                rows={3}
                className="mt-1 w-full rounded-sm border border-ink-900/15 bg-paper-50 px-4 py-2.5
                  font-body text-base text-ink-950 placeholder:text-ink-900/30 resize-none
                  focus:outline-none focus:ring-2 focus:ring-moss-500/60 focus:border-moss-500
                  transition-shadow"
              />
            </label>

            <div className="flex items-center gap-3">
              <button
                type="submit"
                disabled={!sentence.trim()}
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
