import React, { useRef, useState } from 'react';
import {
  Upload,
  FileJson,
  FileText,
  ShieldCheck,
  Sparkles,
  AlertCircle,
  ArrowRight,
  ArrowDown,
} from 'lucide-react';
import { EXPORT_CONSOLE_SCRIPT } from '../utils/scripts';
import { VsCodeBlock } from './VsCodeBlock';

interface LandingViewProps {
  onFileSelected: (file: File) => void;
  onCopyText: (text: string, label: string) => void;
  error: string | null;
  isLoading: boolean;
}

export const LandingView: React.FC<LandingViewProps> = ({
  onFileSelected,
  onCopyText,
  error,
  isLoading,
}) => {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) onFileSelected(file);
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <div className="mb-10 text-center">
        <div className="mx-auto mb-3.5 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[#5865F2]/20 text-[#8a94ff] ring-1 ring-[#5865F2]/40">
          <Sparkles className="h-6 w-6" />
        </div>
        <h1 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
          GIF Favorites Importer for Discord
        </h1>
        <p className="mx-auto mt-2.5 max-w-2xl text-sm leading-relaxed text-[#b5bac1] sm:text-base">
          Export your saved GIFs from Discord DevTools, upload the{' '}
          <code className="rounded bg-white/10 px-1.5 py-0.5 text-[#f2f3f5]">.json</code> or{' '}
          <code className="rounded bg-white/10 px-1.5 py-0.5 text-[#f2f3f5]">.txt</code> file, select
          what to keep, and generate a custom restore script.
        </p>
      </div>

      <div className="grid items-stretch gap-6 lg:grid-cols-12">
        {/* Left: VS Code Export Script Panel */}
        <div className="flex flex-col justify-between rounded-2xl border border-white/10 bg-[#111318]/90 p-5 lg:col-span-6">
          <div>
            <div className="mb-3 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#5865F2] text-xs font-bold text-white">
                  1
                </span>
                <h2 className="text-sm font-semibold text-white">
                  Copy &amp; run in Discord DevTools Console
                </h2>
              </div>
              <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-0.5 font-mono text-[11px] text-[#949ba4]">
                Ctrl+Shift+I
              </span>
            </div>

            <VsCodeBlock
              filename="export-gifs.js"
              breadcrumb="discord-devtools"
              code={EXPORT_CONSOLE_SCRIPT}
              maxHeightClass="max-h-[290px]"
              onCopy={(text) => onCopyText(text, 'Export Console JS')}
            />
          </div>

          <div className="mt-4 flex items-center justify-between gap-3 rounded-xl border border-[#5865F2]/30 bg-[#5865F2]/10 px-4 py-3 text-xs text-[#dce0ff]">
            <span>
              Open your GIF Picker &rarr; <strong>Favorites</strong>, scroll down, paste this in Console.{' '}
              <strong className="text-white">Once downloaded, import the files here</strong>
            </span>
            <ArrowRight className="hidden h-4 w-4 shrink-0 text-[#8a94ff] lg:block" />
            <ArrowDown className="h-4 w-4 shrink-0 text-[#8a94ff] lg:hidden" />
          </div>
        </div>

        {/* Right: Drag & Drop Upload Card */}
        <div className="flex flex-col rounded-2xl border border-white/10 bg-[#111318]/90 p-5 lg:col-span-6">
          <div className="mb-3 flex items-center gap-2.5">
            <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#5865F2] text-xs font-bold text-white">
              2
            </span>
            <h2 className="text-sm font-semibold text-white">Import your downloaded file</h2>
          </div>

          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            onClick={() => inputRef.current?.click()}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') inputRef.current?.click();
            }}
            className={`group flex flex-1 cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed p-8 text-center transition-all ${
              isDragging
                ? 'scale-[1.01] border-[#5865F2] bg-[#5865F2]/10'
                : 'border-white/15 bg-[#161922]/80 hover:border-[#5865F2]/70 hover:bg-[#1a1e29]'
            }`}
          >
            <input
              ref={inputRef}
              type="file"
              accept=".json,.txt,application/json,text/plain"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) onFileSelected(file);
                e.target.value = '';
              }}
            />
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-white/5 text-[#dbdee1] ring-1 ring-white/10 transition-colors group-hover:bg-[#5865F2] group-hover:text-white">
              <Upload className="h-6 w-6" />
            </div>
            <p className="text-base font-semibold text-white sm:text-lg">
              {isLoading
                ? 'Parsing GIF collection...'
                : 'Drop your exported file here, or click to browse'}
            </p>
            <p className="mt-1.5 max-w-sm text-xs leading-relaxed text-[#949ba4] sm:text-sm">
              Once downloaded, import <code className="text-[#dbdee1]">discord-gif-favorites.json</code> or{' '}
              <code className="text-[#dbdee1]">.txt</code> here
            </p>

            <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5 text-xs text-[#b5bac1]">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-[#0b0d12] px-3 py-1.5">
                <FileJson className="h-3.5 w-3.5 text-[#8a94ff]" /> .JSON
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-[#0b0d12] px-3 py-1.5">
                <FileText className="h-3.5 w-3.5 text-[#23a55a]" /> .TXT
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-[#0b0d12] px-3 py-1.5">
                <ShieldCheck className="h-3.5 w-3.5 text-[#8a94ff]" /> 100% Local &middot; No Login
              </span>
            </div>
          </div>

          {error && (
            <div className="mt-4 flex items-start gap-3 rounded-xl border border-[#da373c]/50 bg-[#da373c]/15 p-3.5 text-xs text-[#ffd6d8] sm:text-sm">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#f23f42]" />
              <div>
                <p className="font-semibold">Could not parse file</p>
                <p className="mt-0.5 text-[#f5b7ba]">{error}</p>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="mt-6 rounded-xl border border-white/10 bg-[#111318]/80 px-4 py-3.5 text-xs leading-relaxed text-[#949ba4]">
        <strong className="text-[#dbdee1]">Honest limitation note:</strong> Discord does not provide a
        public Favorites import API, and this tool never asks for your password, token, or cookies.
        Exported packs help you review, filter, back up, and stage GIFs for manual restoration.
      </div>
    </div>
  );
};
