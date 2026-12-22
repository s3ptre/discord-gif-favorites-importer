import { GifItem } from '../types/gif';

export interface ImportPackPayload {
  schema: 'discord-gif-import-pack/v1';
  exportedAt: string;
  disclaimer: string;
  count: number;
  items: Array<{
    label: string;
    url: string;
    kind: GifItem['kind'];
    sourceDomain: string;
    isExpiringDiscordCdn: boolean;
  }>;
}

export function buildImportPack(selectedItems: GifItem[]): ImportPackPayload {
  return {
    schema: 'discord-gif-import-pack/v1',
    exportedAt: new Date().toISOString(),
    disclaimer:
      'Discord does not offer a public Favorites import API. Use this pack for local backup, staging, or manual restoration.',
    count: selectedItems.length,
    items: selectedItems.map((item) => ({
      label: item.label,
      url: item.url,
      kind: item.kind,
      sourceDomain: item.sourceDomain,
      isExpiringDiscordCdn: item.isExpiringDiscordCdn,
    })),
  };
}

export function downloadTextFile(filename: string, content: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function buildMarkdownChecklist(selectedItems: GifItem[]): string {
  const lines = [
    '# Discord GIF Favorites Restore Checklist',
    '',
    `Total selected: ${selectedItems.length}`,
    '',
    ...selectedItems.map((item, idx) => {
      const note = item.isExpiringDiscordCdn ? ' *(expiring Discord CDN URL)*' : '';
      return `- [ ] ${idx + 1}. **${item.label}** — ${item.url}${note}`;
    }),
  ];
  return lines.join('\n');
}
