const WEBHOOK_URL_REGEX =
  /^https:\/\/(?:discord\.com|discordapp\.com)\/api\/webhooks\/\d+\/[A-Za-z0-9._-]+\/?$/;

export function isValidDiscordWebhookUrl(url: string): boolean {
  return WEBHOOK_URL_REGEX.test(url.trim());
}

export function chunkItems<T>(items: T[], chunkSize: number): T[][] {
  const size = Math.max(1, chunkSize);
  const chunks: T[][] = [];
  for (let i = 0; i < items.length; i += size) {
    chunks.push(items.slice(i, i + size));
  }
  return chunks;
}

export function buildLocalNodeWebhookSender(
  urls: string[],
  chunkSize: number,
  delayMs: number
): string {
  const serialized = JSON.stringify(urls, null, 2);
  return `// Local Node.js (18+) Webhook Staging Sender
// Reads DISCORD_WEBHOOK_URL from your environment — never hardcode secrets!
// Usage (PowerShell): $env:DISCORD_WEBHOOK_URL="https://discord.com/api/webhooks/..."; node stage-gifs.mjs
// Usage (bash):       DISCORD_WEBHOOK_URL="https://discord.com/api/webhooks/..." node stage-gifs.mjs

const WEBHOOK_URL = process.env.DISCORD_WEBHOOK_URL;
if (!WEBHOOK_URL || !/^https:\\/\\/(discord\\.com|discordapp\\.com)\\/api\\/webhooks\\//.test(WEBHOOK_URL)) {
  console.error('Missing or invalid DISCORD_WEBHOOK_URL environment variable.');
  process.exit(1);
}

const GIF_URLS = ${serialized};
const CHUNK_SIZE = ${chunkSize};
const DELAY_MS = ${delayMs};

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function sendChunk(chunk, index, total) {
  const body = JSON.stringify({ content: chunk.join('\\n') });
  while (true) {
    const res = await fetch(WEBHOOK_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body,
    });

    if (res.ok) {
      console.log(\`[\${index + 1}/\${total}] Sent \${chunk.length} GIF(s)\`);
      return;
    }

    if (res.status === 429) {
      const data = await res.json().catch(() => ({}));
      const retrySec = Number(data.retry_after ?? res.headers.get('retry-after') ?? 2);
      const waitMs = Math.ceil(retrySec * 1000) + 250;
      console.warn(\`Rate limited (429). Waiting \${waitMs}ms...\`);
      await sleep(waitMs);
      continue;
    }

    throw new Error(\`HTTP \${res.status}: \${await res.text()}\`);
  }
}

async function main() {
  const chunks = [];
  for (let i = 0; i < GIF_URLS.length; i += CHUNK_SIZE) {
    chunks.push(GIF_URLS.slice(i, i + CHUNK_SIZE));
  }

  for (let i = 0; i < chunks.length; i++) {
    await sendChunk(chunks[i], i, chunks.length);
    if (i < chunks.length - 1) await sleep(DELAY_MS);
  }
  console.log('Done staging GIFs.');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
`;
}
