import React, { useRef, useState } from 'react';
import { Upload, FileJson, FileText, ShieldCheck, Sparkles, AlertCircle } from 'lucide-react';

interface LandingViewProps {
  onFileSelected: (file: File) => void;
  error: string | null;
  isLoading: boolean;
}

export const LandingView: React.FC<LandingViewProps> = ({
  onFileSelected,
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
    <div className="mx-auto max-w-4xl px-4 py-12">
      <div className="mb-10 text-center">
        <div className="mx-auto mb-4 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-[#5865f2]/20 text-[#8a94ff] ring-1 ring-[#5865f2]/40">
          <Sparkles className="h-7 w-7" />
        </div>
        <h1 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
          GIF Favorites Importer for Discord
        </h1>
        <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-[#b5bac1] sm:text-base">
          Upload an exported <code className="rounded bg-[#2b2d31] px-1.5 py-0.5 text-[#dbdee1]">.json</code> or{' '}
          <code className="rounded bg-[#2b2d31] px-1.5 py-0.5 text-[#dbdee1]">.txt</code> GIF collection,
          curate what you want to restore, and generate a structured import pack &amp; restore guide.
        </p>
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
        className={`group cursor-pointer rounded-2xl border-2 border-dashed p-10 text-center transition-all ${
          isDragging
            ? 'border-[#5865f2] bg-[#5865f2]/10 scale-[1.01]'
            : 'border-[#3f4147] bg-[#2b2d31] hover:border-[#5865f2]/70 hover:bg-[#313338]'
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
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-[#383a40] text-[#dbdee1] transition-colors group-hover:bg-[#5865f2] group-hover:text-white">
          <Upload className="h-6 w-6" />
        </div>
        <p className="text-lg font-semibold text-white">
          {isLoading ? 'Parsing GIF collection...' : 'Drop your exported file here, or click to browse'}
        </p>
        <p className="mt-1.5 text-sm text-[#949ba4]">
          Supports Discord favorite JSON exports, object wrappers, and line-by-line TXT URLs
        </p>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-3 text-xs text-[#b5bac1]">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#1e1f22] px-3 py-1.5 ring-1 ring-[#3f4147]">
            <FileJson className="h-3.5 w-3.5 text-[#8a94ff]" /> .JSON
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#1e1f22] px-3 py-1.5 ring-1 ring-[#3f4147]">
            <FileText className="h-3.5 w-3.5 text-[#23a55a]" /> .TXT
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#1e1f22] px-3 py-1.5 ring-1 ring-[#3f4147]">
            <ShieldCheck className="h-3.5 w-3.5 text-[#8a94ff]" /> 100% Local · No Login
          </span>
        </div>
      </div>

      {error && (
        <div className="mt-5 flex items-start gap-3 rounded-xl border border-[#da373c]/50 bg-[#da373c]/15 p-4 text-sm text-[#ffd6d8]">
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-[#f23f42]" />
          <div>
            <p className="font-semibold">Could not parse file</p>
            <p className="mt-0.5 text-[#f5b7ba]">{error}</p>
          </div>
        </div>
      )}

      <div className="mt-8 rounded-xl border border-[#3f4147] bg-[#2b2d31]/70 p-4 text-xs leading-relaxed text-[#949ba4]">
        <strong className="text-[#dbdee1]">Honest limitation note:</strong> Discord does not provide a
        public Favorites import API, and this tool never asks for your password, token, or cookies.
        Exported packs help you review, filter, back up, and stage GIFs for manual restoration.
      </div>
    </div>
  );
};
