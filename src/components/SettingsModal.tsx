import { useState } from 'react';

interface SettingsModalProps {
  currentApiKey: string | null;
  aiCheckEnabled: boolean;
  onSave: (key: string | null) => void;
  onSetAiCheckEnabled: (enabled: boolean) => void;
  onClose: () => void;
}

export function SettingsModal({
  currentApiKey,
  aiCheckEnabled,
  onSave,
  onSetAiCheckEnabled,
  onClose,
}: SettingsModalProps) {
  const [value, setValue] = useState(currentApiKey ?? '');

  function handleSave() {
    onSave(value.trim() ? value.trim() : null);
    onClose();
  }

  function handleClear() {
    setValue('');
    onSave(null);
    onClose();
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink-950/70 backdrop-blur-sm
        px-4 animate-[fadeIn_0.2s_ease]"
      role="dialog"
      aria-modal="true"
      aria-label="Settings"
      onClick={onClose}
    >
      <div
        className="paper-card w-full max-w-md rounded-sm overflow-hidden relative animate-[popIn_0.25s_ease]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="perforated-edge h-2 w-full" />
        <div className="p-6 sm:p-8">
          <p className="stamp text-ink-950/50 text-xs uppercase mb-1">Settings</p>
          <h2 className="font-display text-xl font-semibold mb-4">AI sentence check</h2>

          <p className="text-sm text-ink-950/70 leading-relaxed mb-3">
            Add your own Anthropic API key to have new sentences checked for grammar and
            correct word usage before they're saved. Your key is stored only in this
            browser's local storage and is sent directly to Anthropic's API when you check a
            sentence — never anywhere else.
          </p>

          <div className="text-xs mb-4">
            {!currentApiKey && (
              <span className="text-ink-950/50">
                No key saved yet — AI check is off and sentences save without review.
              </span>
            )}
            {currentApiKey && aiCheckEnabled && (
              <span className="text-moss-700 font-medium">
                ✓ A key is currently saved (ending …{currentApiKey.slice(-4)}) — AI check is on.
              </span>
            )}
            {currentApiKey && !aiCheckEnabled && (
              <div className="rounded-sm border-l-4 border-gold-500 bg-gold-500/10 px-3 py-2">
                <p className="text-ink-950/80 font-medium">
                  A key is saved (ending …{currentApiKey.slice(-4)}), but the check was turned
                  off automatically after a failed request — likely a billing or key issue.
                </p>
                <button
                  type="button"
                  onClick={() => onSetAiCheckEnabled(true)}
                  className="mt-1.5 font-medium text-moss-700 hover:text-moss-600 transition-colors"
                >
                  Re-enable AI check
                </button>
              </div>
            )}
          </div>

          <label className="block mb-4">
            <span className="text-sm font-medium text-ink-900/80">Anthropic API key</span>
            <input
              type="password"
              value={value}
              onChange={(e) => setValue(e.target.value)}
              placeholder="sk-ant-…"
              autoComplete="off"
              className="mt-1 w-full rounded-sm border border-ink-900/15 bg-paper-50 px-4 py-2.5
                font-mono text-sm text-ink-950 placeholder:text-ink-900/30
                focus:outline-none focus:ring-2 focus:ring-moss-500/60 focus:border-moss-500
                transition-shadow"
            />
          </label>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handleSave}
              className="inline-flex items-center justify-center gap-2
                rounded-sm bg-moss-600 px-5 py-2.5 font-medium text-paper-50
                shadow-[0_4px_0_0_var(--color-moss-700)]
                transition-all duration-150
                hover:translate-y-[1px] hover:shadow-[0_3px_0_0_var(--color-moss-700)]
                active:translate-y-[3px] active:shadow-none"
            >
              Save
            </button>
            {currentApiKey && (
              <button
                type="button"
                onClick={handleClear}
                className="text-sm text-rust-600 hover:text-rust-500 transition-colors"
              >
                Remove key
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="ml-auto text-sm text-ink-900/50 hover:text-ink-900/80 transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
