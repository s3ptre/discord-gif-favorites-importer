export type MediaKind = 'image' | 'video' | 'unknown';

export interface GifItem {
  id: string;
  url: string;
  normalizedKey: string;
  label: string;
  kind: MediaKind;
  sourceDomain: string;
  isExpiringDiscordCdn: boolean;
  rawMeta?: Record<string, unknown>;
}

export interface ParseResult {
  items: GifItem[];
  format: 'json-array' | 'json-object' | 'txt-lines';
  warnings: string[];
  skippedCount: number;
}

export type FilterMode = 'all' | 'selected' | 'unselected';
export type AppStep = 'landing' | 'gallery' | 'export';
