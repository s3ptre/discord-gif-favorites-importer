import React from 'react';
import {
  Search,
  CheckSquare,
  Square,
  ArrowRight,
  FileSpreadsheet,
  AlertTriangle,
  UploadCloud,
} from 'lucide-react';
import { FilterMode, GifItem } from '../types/gif';
import { GifCard } from './GifCard';

interface GalleryViewProps {
  fileName: string;
  items: GifItem[];
  filteredItems: GifItem[];
  selectedIds: Set<string>;
  searchQuery: string;
  filterMode: FilterMode;
  warnings: string[];
  skippedCount: number;
  onSearchChange: (val: string) => void;
  onFilterChange: (mode: FilterMode) => void;
  onToggleItem: (id: string) => void;
  onSelectAll: () => void;
  onDeselectAll: () => void;
  onDeselectExpired: () => void;
  onPreview: (item: GifItem) => void;
  onGenerateImport: () => void;
  onResetFile: () => void;
}

export const GalleryView: React.FC<GalleryViewProps> = ({
  fileName,
  items,
  filteredItems,
  selectedIds,
  searchQuery,
  filterMode,
  warnings,
  skippedCount,
  onSearchChange,
  onFilterChange,
  onToggleItem,
  onSelectAll,
  onDeselectAll,
  onDeselectExpired,
  onPreview,
  onGenerateImport,
  onResetFile,
}) => {
  const selectedCount = selectedIds.size;
  const expiredSelectedCount = items.filter(
    (item) => item.isExpiringDiscordCdn && selectedIds.has(item.id)
  ).length;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      {/* Header stats */}
      <div className="mb-6 flex flex-col justify-between gap-4 rounded-2xl border border-white/10 bg-[#111318]/90 p-5 lg:flex-row lg:items-center">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <FileSpreadsheet className="h-5 w-5 text-[#8a94ff]" />
            <h2 className="text-lg font-semibold text-white">{fileName}</h2>
            {skippedCount > 0 && (
              <span className="rounded-full bg-[#383a40] px-2.5 py-0.5 text-xs text-[#b5bac1]">
                {skippedCount} duplicates/invalid skipped
              </span>
            )}
          </div>
          <p className="text-sm text-[#949ba4]">
            Total GIFs: <strong className="text-white">{items.length}</strong> · Selected:{' '}
            <strong className="text-[#8a94ff]">{selectedCount}</strong>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onSelectAll}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#383a40] px-3.5 py-2 text-sm font-medium text-white hover:bg-[#4e5058]"
          >
            <CheckSquare className="h-4 w-4" /> Select All
          </button>
          <button
            type="button"
            onClick={onDeselectAll}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#383a40] px-3.5 py-2 text-sm font-medium text-white hover:bg-[#4e5058]"
          >
            <Square className="h-4 w-4" /> Deselect All
          </button>
          <button
            type="button"
            disabled={expiredSelectedCount === 0}
            onClick={onDeselectExpired}
            className="inline-flex items-center gap-1.5 rounded-lg border border-amber-500/40 bg-amber-500/10 px-3.5 py-2 text-sm font-medium text-amber-200 transition hover:bg-amber-500/20 disabled:cursor-not-allowed disabled:opacity-45"
          >
            <AlertTriangle className="h-4 w-4 text-amber-400" /> Untick Expired ({expiredSelectedCount})
          </button>
          <button
            type="button"
            onClick={onResetFile}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#3f4147] px-3.5 py-2 text-sm font-medium text-[#dbdee1] hover:bg-[#383a40]"
          >
            <UploadCloud className="h-4 w-4" /> Change File
          </button>
          <button
            type="button"
            disabled={selectedCount === 0}
            onClick={onGenerateImport}
            className="inline-flex items-center gap-2 rounded-lg bg-[#5865f2] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#4752c4] disabled:cursor-not-allowed disabled:opacity-45"
          >
            Generate Discord Import <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Warnings */}
      {warnings.map((w) => (
        <div
          key={w}
          className="mb-5 flex items-center gap-2.5 rounded-xl border border-[#f0b232]/40 bg-[#f0b232]/10 px-4 py-3 text-sm text-[#f7d794]"
        >
          <AlertTriangle className="h-4 w-4 shrink-0 text-[#f0b232]" />
          <span>{w}</span>
        </div>
      ))}

      {/* Search & filters */}
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#949ba4]" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search by name, domain, or URL..."
            className="w-full rounded-xl border border-[#3f4147] bg-[#1e1f22] py-2.5 pl-10 pr-4 text-sm text-white placeholder-[#949ba4] focus:border-[#5865f2] focus:outline-none"
          />
        </div>

        <div className="inline-flex rounded-xl border border-[#3f4147] bg-[#1e1f22] p-1">
          {(['all', 'selected', 'unselected'] as FilterMode[]).map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => onFilterChange(mode)}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold capitalize transition ${
                filterMode === mode
                  ? 'bg-[#5865f2] text-white'
                  : 'text-[#b5bac1] hover:text-white'
              }`}
            >
              {mode}
            </button>
          ))}
        </div>
      </div>

      {/* Gallery */}
      {filteredItems.length === 0 ? (
        <div className="rounded-2xl border border-[#3f4147] bg-[#2b2d31] p-12 text-center text-sm text-[#949ba4]">
          No GIFs match your current search or filter.
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
          {filteredItems.map((item) => (
            <GifCard
              key={item.id}
              item={item}
              selected={selectedIds.has(item.id)}
              onToggle={onToggleItem}
              onPreview={onPreview}
            />
          ))}
        </div>
      )}
    </div>
  );
};
