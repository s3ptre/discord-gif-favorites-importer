import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Download,
  Copy,
  Check,
  FileJson,
  FileText,
  Info,
  Terminal,
  Webhook,
} from 'lucide-react';
import { GifItem } from '../types/gif';
import { buildImportPack, buildMarkdownChecklist, downloadTextFile } from '../utils/exporter';
import { buildRestoreConsoleScript } from '../utils/scripts';
import { VsCodeBlock } from './VsCodeBlock';

interface ExportViewProps {
  selectedItems: GifItem[];
  preferUnwrapped: boolean;
  onTogglePreferUnwrapped: () => void;
  onBackToGallery: () => void;
  onCopyText: (text: string, label: string) => void;
  onOpenScriptGuide: () => void;
  onOpenWebhookStaging: () => void;
}

export const ExportView: React.FC<ExportViewProps> = ({
  selectedItems,
  preferUnwrapped,
  onTogglePreferUnwrapped,
  onBackToGallery,
  onCopyText,
  onOpenScriptGuide,
  onOpenWebhookStaging,
}) => {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const pack = useMemo(() => buildImportPack(selectedItems), [selectedItems]);
  const urlsText = useMemo(() => selectedItems.map((i) => i.url).join('\n'), [selectedItems]);
  const checklistText = useMemo(() => buildMarkdownChecklist(selectedItems), [selectedItems]);
  const restoreScript = useMemo(
    () => buildRestoreConsoleScript(selectedItems.map((i) => i.url)),
    [selectedItems]
  );

  const copyWithFeedback = (key: string, text: string, label: string) => {
    onCopyText(text, label);
    setCopiedKey(key);
    window.setTimeout(() => setCopiedKey(null), 1800);
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <button
        type="button"
        onClick={onBackToGallery}
        className="mb-6 inline-flex items-center gap-2 rounded-lg border border-white/10 bg-[#111318] px-3.5 py-2 text-sm font-medium text-[#dbdee1] transition-colors hover:bg-[#1a1e29]"
      >
        <ArrowLeft className="h-4 w-4" /> Back to Selection
      </button>

      <div className="rounded-2xl border border-white/10 bg-[#111318]/90 p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-5">
          <div>
            <h2 className="text-2xl font-bold text-white">Discord Import Pack Ready</h2>
            <p className="mt-1 text-sm text-[#b5bac1]">
              <strong className="text-[#8a94ff]">{selectedItems.length}</strong> GIF(s) prepared for
              backup, staging, and manual restoration.
            </p>
            <label className="mt-2.5 inline-flex cursor-pointer items-center gap-2 text-xs text-[#dbdee1]">
              <input
                type="checkbox"
                checked={preferUnwrapped}
                onChange={onTogglePreferUnwrapped}
                className="h-3.5 w-3.5 rounded accent-[#5865F2]"
              />
              <span>Prefer unwrapped / GIF candidates (for Discord proxy &amp; Tenor MP4 links)</span>
            </label>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() =>
                downloadTextFile(
                  'discord-gif-import-pack.json',
                  JSON.stringify(pack, null, 2),
                  'application/json'
                )
              }
              className="inline-flex items-center gap-2 rounded-xl bg-[#5865f2] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#4752c4]"
            >
              <FileJson className="h-4 w-4" /> Download JSON Pack
            </button>
            <button
              type="button"
              onClick={() =>
                downloadTextFile('discord-gif-urls.txt', urlsText, 'text/plain')
              }
              className="inline-flex items-center gap-2 rounded-xl bg-[#383a40] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#4e5058]"
            >
              <FileText className="h-4 w-4" /> Download TXT
            </button>
            <button
              type="button"
              onClick={onOpenScriptGuide}
              className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-[#1e222d] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#2a2f3d]"
            >
              <Terminal className="h-4 w-4 text-[#8a94ff]" /> 5-Step Script Guide
            </button>
            <button
              type="button"
              onClick={onOpenWebhookStaging}
              className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-[#1e222d] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#2a2f3d]"
            >
              <Webhook className="h-4 w-4 text-[#8a94ff]" /> Webhook Staging
            </button>
          </div>
        </div>

        <div className="mt-6 space-y-3 rounded-xl border border-white/10 bg-[#161922] p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-semibold text-white">
                Generated Restore Console JS Script
              </h3>
              <p className="mt-0.5 text-xs text-[#949ba4]">
                Paste into Discord DevTools Console, then run <code className="rounded bg-black/40 px-1">gifRestore.nextBatch()</code> to copy 5 URLs at a time.
              </p>
            </div>
          </div>
          <VsCodeBlock
            filename="discord-gif-restore.js"
            breadcrumb="generated-restore"
            code={restoreScript}
            maxHeightClass="max-h-[240px]"
            onCopy={(text) => copyWithFeedback('restore-js', text, 'Restore Console JS')}
            onDownload={() =>
              downloadTextFile('discord-gif-restore.js', restoreScript, 'application/javascript')
            }
          />
        </div>

        <div className="mt-6 rounded-xl border border-[#5865f2]/35 bg-[#5865f2]/10 p-4 text-sm text-[#dce0ff]">
          <div className="flex items-start gap-2.5">
            <Info className="mt-0.5 h-5 w-5 shrink-0 text-[#8a94ff]" />
            <div className="space-y-2">
              <p className="font-semibold text-white">How to restore into Discord Favorites</p>
              <ol className="list-decimal space-y-1.5 pl-4 text-xs leading-relaxed text-[#cfd4ff] sm:text-sm">
                <li>
                  Discord has no public API to auto-import Favorites, so no downloaded
                  file can silently star GIFs on your account.
                </li>
                <li>
                  Open a private staging server or DM channel on <strong>Discord Desktop or Web</strong>{' '}
                  (mobile is view-only for managing favorites).
                </li>
                <li>
                  Paste URLs from your exported pack (prioritizing permanent Tenor/media links over
                  expiring Discord CDN URLs).
                </li>
                <li>
                  Hover each rendered GIF and click its star icon to add it to your Favorites.
                </li>
              </ol>
            </div>
          </div>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-[#3f4147] bg-[#1e1f22] p-4">
            <div className="mb-2 flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wide text-[#949ba4]">
                URLs List
              </span>
              <button
                type="button"
                onClick={() => copyWithFeedback('urls', urlsText, 'URL list')}
                className="inline-flex items-center gap-1 text-xs text-[#8a94ff] hover:underline"
              >
                {copiedKey === 'urls' ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                {copiedKey === 'urls' ? 'Copied' : 'Copy URLs'}
              </button>
            </div>
            <pre className="max-h-52 overflow-auto text-xs text-[#dbdee1]">
              {urlsText || 'No items selected.'}
            </pre>
          </div>

          <div className="rounded-xl border border-[#3f4147] bg-[#1e1f22] p-4">
            <div className="mb-2 flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wide text-[#949ba4]">
                Restore Checklist (Markdown)
              </span>
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => copyWithFeedback('md', checklistText, 'Checklist')}
                  className="inline-flex items-center gap-1 text-xs text-[#8a94ff] hover:underline"
                >
                  {copiedKey === 'md' ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                  {copiedKey === 'md' ? 'Copied' : 'Copy'}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    downloadTextFile('discord-restore-checklist.md', checklistText, 'text/markdown')
                  }
                  className="inline-flex items-center gap-1 text-xs text-[#b5bac1] hover:text-white"
                >
                  <Download className="h-3.5 w-3.5" /> .MD
                </button>
              </div>
            </div>
            <pre className="max-h-52 overflow-auto text-xs text-[#dbdee1]">
              {checklistText || 'No items selected.'}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
};
