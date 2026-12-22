import { GifItem, MediaKind, ParseResult } from '../types/gif';

function detectMediaKind(url: string): MediaKind {
  try {
    const pathname = new URL(url).pathname.toLowerCase();
    if (/\.(mp4|webm|mov)$/.test(pathname)) return 'video';
    if (/\.(gif|png|jpe?g|webp|apng)$/.test(pathname)) return 'image';
  } catch {
    // Fallback below
  }
  return 'unknown';
}

function normalizeUrlKey(url: string): string {
  try {
    const parsed = new URL(url);
    return `${parsed.origin}${parsed.pathname}`.toLowerCase();
  } catch {
    return url.trim().toLowerCase();
  }
}

function isDiscordExpiringCdn(url: string): boolean {
  try {
    const parsed = new URL(url);
    const host = parsed.hostname.toLowerCase();
    const isDiscordHost = host === 'cdn.discordapp.com' || host === 'media.discordapp.net';
    return isDiscordHost && (parsed.searchParams.has('ex') || parsed.searchParams.has('hm'));
  } catch {
    return false;
  }
}

function extractLabel(url: string, fallbackIndex: number, rawMeta?: Record<string, unknown>): string {
  const metaTitle = rawMeta?.title ?? rawMeta?.name ?? rawMeta?.label ?? rawMeta?.alt;
  if (typeof metaTitle === 'string' && metaTitle.trim()) {
    return metaTitle.trim();
  }
  try {
    const parsed = new URL(url);
    const lastSegment = parsed.pathname.split('/').filter(Boolean).pop();
    if (lastSegment) {
      return decodeURIComponent(lastSegment);
    }
  } catch {
    // Use fallback below
  }
  return `GIF #${fallbackIndex + 1}`;
}

function unwrapDiscordProxyUrl(url: string): { isProxy: boolean; normalizedUrl: string } {
  try {
    const parsed = new URL(url);
    if (/^images-ext-\d+\.discordapp\.net$/i.test(parsed.hostname)) {
      const match = parsed.pathname.match(/^\/external\/[^/]+\/(https?)\/(.+)$/i);
      if (match) {
        const proto = match[1].toLowerCase();
        let rest = match[2];
        try {
          rest = decodeURIComponent(rest);
        } catch {
          // Keep raw if not valid URI encoding
        }
        const unwrapped = `${proto}://${rest.replace(/^\/+/, '')}${parsed.search}`;
        return { isProxy: true, normalizedUrl: unwrapped };
      }
      return { isProxy: true, normalizedUrl: url };
    }
  } catch {
    // Fallback below
  }
  return { isProxy: false, normalizedUrl: url };
}

function getTenorGifCandidate(url: string): string | undefined {
  try {
    const parsed = new URL(url);
    if (parsed.hostname.toLowerCase() === 'media.tenor.com' && /\.mp4$/i.test(parsed.pathname)) {
      const gifPath = parsed.pathname
        .replace(/AAAP[os]\//i, 'AAAAC/')
        .replace(/\.mp4$/i, '.gif');
      return `${parsed.origin}${gifPath}${parsed.search}`;
    }
  } catch {
    // Ignore invalid URL
  }
  return undefined;
}

function toGifItem(
  url: string,
  index: number,
  rawMeta?: Record<string, unknown>
): GifItem | null {
  const trimmed = url.trim();
  if (!trimmed) return null;

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return null;
  }

  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    return null;
  }

  const { isProxy, normalizedUrl } = unwrapDiscordProxyUrl(trimmed);
  const kind = detectMediaKind(normalizedUrl);
  const isVideo = kind === 'video';
  const gifCandidateUrl = getTenorGifCandidate(normalizedUrl);

  return {
    id: `gif-${index}-${Math.random().toString(36).slice(2, 8)}`,
    url: trimmed,
    normalizedKey: normalizeUrlKey(normalizedUrl),
    label: extractLabel(normalizedUrl, index, rawMeta),
    kind,
    sourceDomain: parsed.hostname.toLowerCase(),
    isExpiringDiscordCdn: isDiscordExpiringCdn(trimmed),
    isProxy,
    isVideo,
    normalizedUrl: isProxy ? normalizedUrl : undefined,
    gifCandidateUrl,
    rawMeta,
  };
}

function extractFromUnknown(
  entry: unknown
): { url: string; rawMeta?: Record<string, unknown> } | null {
  if (typeof entry === 'string') {
    return { url: entry };
  }
  if (entry && typeof entry === 'object') {
    const record = entry as Record<string, unknown>;
    const candidate = record.url ?? record.src ?? record.gif ?? record.link ?? record.href;
    if (typeof candidate === 'string') {
      return { url: candidate, rawMeta: record };
    }
  }
  return null;
}

export function parseGifExportFile(text: string, _fileName: string): ParseResult {
  const trimmed = text.trim();
  if (!trimmed) {
    throw new Error('The selected file is empty.');
  }

  const warnings: string[] = [];
  let skippedCount = 0;
  let format: ParseResult['format'] = 'txt-lines';
  const rawEntries: Array<{ url: string; rawMeta?: Record<string, unknown> }> = [];

  if (trimmed.startsWith('[') || trimmed.startsWith('{')) {
    try {
      const parsedJson: unknown = JSON.parse(trimmed);
      if (Array.isArray(parsedJson)) {
        format = 'json-array';
        for (const entry of parsedJson) {
          const extracted = extractFromUnknown(entry);
          if (extracted) {
            rawEntries.push(extracted);
          } else {
            skippedCount += 1;
          }
        }
      } else if (parsedJson && typeof parsedJson === 'object') {
        format = 'json-object';
        const obj = parsedJson as Record<string, unknown>;
        const listCandidate = obj.favorites ?? obj.gifs ?? obj.items ?? obj.data;

        if (Array.isArray(listCandidate)) {
          for (const entry of listCandidate) {
            const extracted = extractFromUnknown(entry);
            if (extracted) {
              rawEntries.push(extracted);
            } else {
              skippedCount += 1;
            }
          }
        } else {
          for (const [key, value] of Object.entries(obj)) {
            if (/^https?:\/\//i.test(key)) {
              const rawMeta =
                value && typeof value === 'object'
                  ? (value as Record<string, unknown>)
                  : undefined;
              rawEntries.push({ url: key, rawMeta });
            } else {
              const extracted = extractFromUnknown(value);
              if (extracted) {
                rawEntries.push(extracted);
              } else {
                skippedCount += 1;
              }
            }
          }
        }
      }
    } catch {
      warnings.push('File looked like JSON but could not be parsed as JSON; fell back to line-by-line parsing.');
    }
  }

  if (rawEntries.length === 0 && format === 'txt-lines') {
    const lines = trimmed.split(/\r?\n/);
    for (const line of lines) {
      const clean = line.trim();
      if (!clean || clean.startsWith('#')) continue;
      rawEntries.push({ url: clean });
    }
  }

  const items: GifItem[] = [];
  const seenKeys = new Set<string>();

  for (let i = 0; i < rawEntries.length; i += 1) {
    const item = toGifItem(rawEntries[i].url, i, rawEntries[i].rawMeta);
    if (!item) {
      skippedCount += 1;
      continue;
    }
    if (seenKeys.has(item.normalizedKey)) {
      skippedCount += 1;
      continue;
    }
    seenKeys.add(item.normalizedKey);
    items.push(item);
  }

  if (items.length === 0) {
    throw new Error('No valid GIF or media URLs were found in this file.');
  }

  return {
    items,
    format,
    warnings,
    skippedCount,
  };
}
