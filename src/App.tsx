import React, { useMemo, useState } from 'react';
import { AppStep, FilterMode, GifItem, ParseResult } from './types/gif';
import { parseGifExportFile } from './utils/parser';
import { LandingView } from './components/LandingView';
import { GalleryView } from './components/GalleryView';
import { ExportView } from './components/ExportView';
import { PreviewModal } from './components/PreviewModal';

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
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 2200);
  };

  const handleFileSelected = async (file: File) => {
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

  const copyText = (text: string, label: string) => {
    navigator.clipboard?.writeText(text).then(
      () => showToast(`${label} copied to clipboard`),
      () => showToast('Clipboard access blocked by browser')
    );
  };

  return (
    <div className="min-h-screen bg-[#1e1f22] text-[#f2f3f5]">
      <header className="sticky top-0 z-30 border-b border-[#3f4147] bg-[#1e1f22]/90 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3">
          <button
            type="button"
            onClick={() => setStep('landing')}
            className="text-left text-sm font-bold tracking-tight text-white hover:text-[#8a94ff]"
          >
            GIF Favorites Importer
          </button>

          <div className="flex items-center gap-2 text-xs text-[#949ba4]">
            <span className={step === 'landing' ? 'font-semibold text-white' : ''}>1. Upload</span>
            <span>→</span>
            <span className={step === 'gallery' ? 'font-semibold text-white' : ''}>2. Select</span>
            <span>→</span>
            <span className={step === 'export' ? 'font-semibold text-white' : ''}>3. Export</span>
          </div>
        </div>
      </header>

      <main>
        {step === 'landing' && (
          <LandingView
            onFileSelected={handleFileSelected}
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
            selectedItems={selectedItems}
            onBackToGallery={() => setStep('gallery')}
            onCopyText={copyText}
          />
        )}
      </main>

      <PreviewModal
        item={previewItem}
        onClose={() => setPreviewItem(null)}
        onCopyUrl={(url) => copyText(url, 'GIF URL')}
      />

      {toast && (
        <div className="fixed bottom-5 right-5 z-50 rounded-xl border border-[#5865f2]/60 bg-[#2b2d31] px-4 py-2.5 text-sm font-medium text-white shadow-xl">
          {toast}
        </div>
      )}
    </div>
  );
}
