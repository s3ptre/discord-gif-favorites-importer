import { useMemo, useState } from 'react';
import { Terminal, Webhook } from 'lucide-react';
import { AppStep, FilterMode, GifItem, ParseResult } from './types/gif';
import { parseGifExportFile } from './utils/parser';
import { LandingView } from './components/LandingView';
import { GalleryView } from './components/GalleryView';
import { ExportView } from './components/ExportView';
import { PreviewModal } from './components/PreviewModal';
import { ScriptGuideModal } from './components/ScriptGuideModal';
import { WebhookStagingModal } from './components/WebhookStagingModal';
import { DisclaimerModal, DISCLAIMER_STORAGE_KEY } from './components/DisclaimerModal';

function readDisclaimerAccepted(): boolean {
  try {
    return window.localStorage.getItem(DISCLAIMER_STORAGE_KEY) === 'accepted';
  } catch {
    return false;
  }
}

export default function App() {
  const [step, setStep] = useState<AppStep>('landing');
  const [fileName, setFileName] = useState('');
  const [parseResult, setParseResult] = useState<ParseResult | null>(null);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [searchQuery, setSearchQuery] = useState('');
  const [filterMode, setFilterMode] = useState<FilterMode>('all');
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [previewItem, setPreviewItem] = useState<GifItem | null>(null);
  const [isScriptGuideOpen, setIsScriptGuideOpen] = useState(false);
  const [isWebhookOpen, setIsWebhookOpen] = useState(false);
  const [disclaimerAccepted, setDisclaimerAccepted] = useState<boolean>(readDisclaimerAccepted);
  const [isDisclaimerOpen, setIsDisclaimerOpen] = useState(false);
  const [preferUnwrapped, setPreferUnwrapped] = useState(true);
  const [toast, setToast] = useState<string | null>(null);

  const handleAcceptDisclaimer = () => {
    try {
      window.localStorage.setItem(DISCLAIMER_STORAGE_KEY, 'accepted');
    } catch {
      // Ignore storage errors; state still allows session use
    }
    setDisclaimerAccepted(true);
    setIsDisclaimerOpen(false);
  };

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 2200);
  };

  const handleFileSelected = async (file: File) => {
    if (!disclaimerAccepted) {
      setIsDisclaimerOpen(true);
      return;
    }
    setError(null);
    setIsLoading(true);
    try {
      const text = await file.text();
      const result = parseGifExportFile(text, file.name);
      setFileName(file.name);
      setParseResult(result);
      setSelectedIds(new Set(result.items.map((item) => item.id)));
      setSearchQuery('');
      setFilterMode('all');
      setStep('gallery');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to read this file.');
    } finally {
      setIsLoading(false);
    }
  };

  const items = parseResult?.items ?? [];

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return items.filter((item) => {
      if (filterMode === 'selected' && !selectedIds.has(item.id)) return false;
      if (filterMode === 'unselected' && selectedIds.has(item.id)) return false;
      if (!q) return true;
      return (
        item.label.toLowerCase().includes(q) ||
        item.sourceDomain.toLowerCase().includes(q) ||
        item.url.toLowerCase().includes(q)
      );
    });
  }, [items, searchQuery, filterMode, selectedIds]);

  const selectedItems = useMemo(
    () => items.filter((item) => selectedIds.has(item.id)),
    [items, selectedIds]
  );

  const exportItems = useMemo(() => {
    if (!preferUnwrapped) return selectedItems;
    return selectedItems.map((item) => {
      const preferredUrl = item.gifCandidateUrl ?? item.normalizedUrl ?? item.url;
      return preferredUrl === item.url ? item : { ...item, url: preferredUrl };
    });
  }, [selectedItems, preferUnwrapped]);

  const toggleItem = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const selectAll = () => {
    setSelectedIds(new Set(filteredItems.map((i) => i.id)));
  };

  const deselectAll = () => {
    setSelectedIds(new Set());
  };

  const deselectExpired = () => {
    const expiredIds = new Set(items.filter((i) => i.isExpiringDiscordCdn).map((i) => i.id));
    setSelectedIds((prev) => {
      const next = new Set<string>();
      for (const id of prev) {
        if (!expiredIds.has(id)) next.add(id);
      }
      return next;
    });
    showToast(`Unticked ${expiredIds.size} expiring Discord CDN GIF(s)`);
  };

  const copyText = (text: string, label: string) => {
    navigator.clipboard?.writeText(text).then(
      () => showToast(`${label} copied to clipboard`),
      () => showToast('Clipboard access blocked by browser')
    );
  };

  return (
    <div className="relative min-h-screen bg-[#0b0d12] text-[#f2f3f5] overflow-x-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 h-[520px] bg-[radial-gradient(rgba(255,255,255,0.14)_1px,transparent_1px)] [background-size:20px_20px] [mask-image:radial-gradient(ellipse_85%_70%_at_50%_0%,#000_35%,transparent_100%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 h-[420px] bg-[radial-gradient(ellipse_at_top,rgba(88,101,242,0.18),transparent_65%)]"
      />
      <header className="sticky top-0 z-30 border-b border-white/10 bg-[#0b0d12]/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5">
          <button
            type="button"
            onClick={() => setStep('landing')}
            className="flex items-center gap-2.5 text-left text-sm font-bold tracking-tight text-white transition-colors hover:text-[#8a94ff]"
          >
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-[#5865F2]/20 text-[#8a94ff] ring-1 ring-[#5865F2]/40">
              ✦
            </span>
            <span>GIF Favorites Importer</span>
          </button>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => (disclaimerAccepted ? setIsWebhookOpen(true) : setIsDisclaimerOpen(true))}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-[#161922] px-3 py-1.5 text-xs font-medium text-[#dbdee1] transition-colors hover:border-[#5865F2]/50 hover:text-white"
            >
              <Webhook className="h-3.5 w-3.5 text-[#8a94ff]" />
              <span className="hidden sm:inline">Webhook Staging</span>
            </button>
            <button
              type="button"
              onClick={() =>
                disclaimerAccepted ? setIsScriptGuideOpen(true) : setIsDisclaimerOpen(true)
              }
              className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-[#161922] px-3 py-1.5 text-xs font-medium text-[#dbdee1] transition-colors hover:border-[#5865F2]/50 hover:text-white"
            >
              <Terminal className="h-3.5 w-3.5 text-[#8a94ff]" />
              <span>Console Scripts</span>
            </button>

            <div className="hidden sm:flex items-center gap-1.5 rounded-full border border-white/10 bg-[#111318]/90 px-2.5 py-1 text-xs text-[#949ba4]">
            <span
              className={`rounded-full px-2.5 py-0.5 transition-colors ${
                step === 'landing' ? 'bg-[#5865F2] font-semibold text-white' : ''
              }`}
            >
              1. Upload
            </span>
            <span className="text-white/25">→</span>
            <span
              className={`rounded-full px-2.5 py-0.5 transition-colors ${
                step === 'gallery' ? 'bg-[#5865F2] font-semibold text-white' : ''
              }`}
            >
              2. Select
            </span>
            <span className="text-white/25">→</span>
            <span
              className={`rounded-full px-2.5 py-0.5 transition-colors ${
                step === 'export' ? 'bg-[#5865F2] font-semibold text-white' : ''
              }`}
            >
              3. Export
            </span>
            </div>
          </div>
        </div>
      </header>

      <main className="relative z-10">
        {step === 'landing' && (
          <LandingView
            onFileSelected={handleFileSelected}
            onCopyText={copyText}
            error={error}
            isLoading={isLoading}
          />
        )}

        {step === 'gallery' && parseResult && (
          <GalleryView
            fileName={fileName}
            items={items}
            filteredItems={filteredItems}
            selectedIds={selectedIds}
            searchQuery={searchQuery}
            filterMode={filterMode}
            warnings={parseResult.warnings}
            skippedCount={parseResult.skippedCount}
            onSearchChange={setSearchQuery}
            onFilterChange={setFilterMode}
            onToggleItem={toggleItem}
            onSelectAll={selectAll}
            onDeselectAll={deselectAll}
            onDeselectExpired={deselectExpired}
            onPreview={setPreviewItem}
            onGenerateImport={() => setStep('export')}
            onResetFile={() => {
              setStep('landing');
              setError(null);
            }}
          />
        )}

        {step === 'export' && (
          <ExportView
            selectedItems={exportItems}
            preferUnwrapped={preferUnwrapped}
            onTogglePreferUnwrapped={() => setPreferUnwrapped((v) => !v)}
            onBackToGallery={() => setStep('gallery')}
            onCopyText={copyText}
            onOpenScriptGuide={() => setIsScriptGuideOpen(true)}
            onOpenWebhookStaging={() => setIsWebhookOpen(true)}
          />
        )}
      </main>

      <PreviewModal
        item={previewItem}
        onClose={() => setPreviewItem(null)}
        onCopyUrl={(url) => copyText(url, 'GIF URL')}
      />

      <ScriptGuideModal
        isOpen={disclaimerAccepted && isScriptGuideOpen}
        onClose={() => setIsScriptGuideOpen(false)}
        selectedItems={exportItems}
        onCopyText={copyText}
      />

      <WebhookStagingModal
        isOpen={disclaimerAccepted && isWebhookOpen}
        onClose={() => setIsWebhookOpen(false)}
        selectedItems={exportItems}
        preferUnwrapped={preferUnwrapped}
        onTogglePreferUnwrapped={() => setPreferUnwrapped((v) => !v)}
        onCopyText={copyText}
      />

      <DisclaimerModal
        isOpen={!disclaimerAccepted || isDisclaimerOpen}
        mustAccept={!disclaimerAccepted}
        onAccept={handleAcceptDisclaimer}
        onClose={() => setIsDisclaimerOpen(false)}
      />

      <footer className="relative z-10 border-t border-white/10 bg-[#0b0d12]/80 py-5 text-center text-xs text-[#949ba4]">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-3 px-4">
          <span>100% Client-Side &middot; No Backend &middot; No Cookies</span>
          <span className="text-white/20">&bull;</span>
          <button
            type="button"
            onClick={() => setIsDisclaimerOpen(true)}
            className="font-medium text-[#8a94ff] underline-offset-2 hover:underline"
          >
            Terms &amp; Safety
          </button>
        </div>
      </footer>

      {toast && (
        <div className="fixed bottom-5 right-5 z-50 rounded-xl border border-[#5865f2]/60 bg-[#2b2d31] px-4 py-2.5 text-sm font-medium text-white shadow-xl">
          {toast}
        </div>
      )}
    </div>
  );
}
