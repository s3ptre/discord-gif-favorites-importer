import React, { useMemo, useState } from 'react';
import { X, Copy, Check, Download, Terminal, ShieldAlert } from 'lucide-react';
import { GifItem } from '../types/gif';
import { EXPORT_CONSOLE_SCRIPT, buildRestoreConsoleScript } from '../utils/scripts';
import { downloadTextFile } from '../utils/exporter';

interface ScriptGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedItems: GifItem[];
  onCopyText: (text: string, label: string) => void;
}

export const ScriptGuideModal: React.FC<ScriptGuideModalProps> = ({
  isOpen,
  onClose,
  selectedItems,
  onCopyText,
}) => {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const restoreScript = useMemo(
    () => buildRestoreConsoleScript(selectedItems.map((i) => i.url)),
    [selectedItems]
  );

  if (!isOpen) return null;

  const handleCopy = (key: string, text: string, label: string) => {
    onCopyText(text, label);
    setCopiedKey(key);
    window.setTimeout(() => setCopiedKey(null), 1800);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-white/10 bg-[#111318] p-6 text-[#f2f3f5] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-4">
          <div className="flex items-center gap-3">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#5865F2]/20 text-[#8a94ff] ring-1 ring-[#5865F2]/40">
              <Terminal className="h-5 w-5" />
            </span>
            <div>
              <h2 className="text-lg font-bold text-white">5-Step Export &amp; Restore Script Guide</h2>
              <p className="text-xs text-[#949ba4]">
                Safe, client-side DevTools helpers — no tokens or passwords required.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-[#949ba4] transition-colors hover:bg-white/10 hover:text-white"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-5 space-y-5">
          {/* Step 1 */}
          <div className="rounded-xl border border-white/10 bg-[#161922] p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-semibold text-white">
                Step 1: Copy the Export Console JS snippet
              </h3>
              <button
                type="button"
                onClick={() =>
                  handleCopy('export-script', EXPORT_CONSOLE_SCRIPT, 'Export Console JS')
                }
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#5865F2] px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#4752C4]"
              >
                {copiedKey === 'export-script' ? (
                  <>
                    <Check className="h-3.5 w-3.5" /> Copied
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" /> Copy Export JS
                  </>
                )}
              </button>
            </div>
            <p className="mt-1.5 text-xs text-[#b5bac1]">
              Open Discord in your browser (or Desktop DevTools with <code className="rounded bg-black/40 px-1 py-0.5">Ctrl+Shift+I</code> / <code className="rounded bg-black/40 px-1 py-0.5">Cmd+Option+I</code>), open the <strong>GIF Picker → Favorites</strong> tab, scroll through your GIFs so they load, then paste this into the <strong>Console</strong>.
            </p>
            <pre className="mt-3 max-h-40 overflow-auto rounded-lg border border-white/10 bg-[#0b0d12] p-3 text-[11px] leading-relaxed text-[#dbdee1]">
              <code>{EXPORT_CONSOLE_SCRIPT}</code>
            </pre>
          </div>

          {/* Steps 2, 3, 4 */}
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="rounded-xl border border-white/10 bg-[#161922] p-3.5">
              <p className="text-xs font-semibold text-[#8a94ff]">Step 2</p>
              <p className="mt-1 text-xs text-[#dbdee1]">
                Run the snippet in Console to download <code className="rounded bg-black/40 px-1">discord-gif-favorites.json</code> and <code className="rounded bg-black/40 px-1">.txt</code>.
              </p>
            </div>
            <div className="rounded-xl border border-white/10 bg-[#161922] p-3.5">
              <p className="text-xs font-semibold text-[#8a94ff]">Step 3</p>
              <p className="mt-1 text-xs text-[#dbdee1]">
                Import that <code className="rounded bg-black/40 px-1">.json</code> or <code className="rounded bg-black/40 px-1">.txt</code> file into this app.
              </p>
            </div>
            <div className="rounded-xl border border-white/10 bg-[#161922] p-3.5">
              <p className="text-xs font-semibold text-[#8a94ff]">Step 4</p>
              <p className="mt-1 text-xs text-[#dbdee1]">
                Click &amp; select whichever GIFs you want to restore in the gallery.
              </p>
            </div>
          </div>

          {/* Step 5 */}
          <div className="rounded-xl border border-white/10 bg-[#161922] p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-semibold text-white">
                  Step 5: Generated Restore Console JS ({selectedItems.length} selected)
                </h3>
                <p className="mt-0.5 text-xs text-[#949ba4]">
                  Tailored to your selected GIFs — run <code className="rounded bg-black/40 px-1">gifRestore.nextBatch()</code> in Discord Console to copy 5 URLs at a time.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={selectedItems.length === 0}
                  onClick={() =>
                    handleCopy('restore-script', restoreScript, 'Restore Console JS')
                  }
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#5865F2] px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#4752C4] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  {copiedKey === 'restore-script' ? (
                    <>
                      <Check className="h-3.5 w-3.5" /> Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" /> Copy Restore JS
                    </>
                  )}
                </button>
                <button
                  type="button"
                  disabled={selectedItems.length === 0}
                  onClick={() =>
                    downloadTextFile(
                      'discord-gif-restore.js',
                      restoreScript,
                      'application/javascript'
                    )
                  }
                  className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-[#1e222d] px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#2a2f3d] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <Download className="h-3.5 w-3.5" /> Download .js
                </button>
              </div>
            </div>

            {selectedItems.length === 0 ? (
              <p className="mt-3 rounded-lg border border-dashed border-white/10 bg-[#0b0d12] p-3 text-xs text-[#949ba4]">
                Upload a file and select at least 1 GIF to generate your custom Restore Console JS script.
              </p>
            ) : (
              <pre className="mt-3 max-h-40 overflow-auto rounded-lg border border-white/10 bg-[#0b0d12] p-3 text-[11px] leading-relaxed text-[#dbdee1]">
                <code>{restoreScript}</code>
              </pre>
            )}
          </div>

          <div className="flex items-start gap-2.5 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3.5 text-xs text-amber-200">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
            <p>
              <strong>Safety &amp; Rate-Limit Note:</strong> Discord client internals can vary and Discord has no official Favorites import API. Never paste or share your Discord token or password. Paste restored GIFs in small batches into a private channel to avoid rate limits.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
