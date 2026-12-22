import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  X,
  Webhook,
  Play,
  Pause,
  Square,
  Trash2,
  ShieldAlert,
  Copy,
  Check,
  Eye,
  EyeOff,
  Terminal,
} from 'lucide-react';
import { GifItem } from '../types/gif';
import {
  buildLocalNodeWebhookSender,
  chunkItems,
  isValidDiscordWebhookUrl,
} from '../utils/webhook';

type ItemStatus = 'pending' | 'sent' | 'rate-limited' | 'failed';
type RunState = 'idle' | 'running' | 'paused' | 'aborted' | 'completed';

interface WebhookStagingModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedItems: GifItem[];
  preferUnwrapped: boolean;
  onTogglePreferUnwrapped: () => void;
  onCopyText: (text: string, label: string) => void;
}

const STATUS_STYLES: Record<ItemStatus, string> = {
  pending: 'border-white/10 bg-white/5 text-[#949ba4]',
  sent: 'border-[#23a55a]/40 bg-[#23a55a]/15 text-[#4ade80]',
  'rate-limited': 'border-amber-500/40 bg-amber-500/15 text-amber-300',
  failed: 'border-[#da373c]/40 bg-[#da373c]/15 text-[#f87171]',
};

export const WebhookStagingModal: React.FC<WebhookStagingModalProps> = ({
  isOpen,
  onClose,
  selectedItems,
  preferUnwrapped,
  onTogglePreferUnwrapped,
  onCopyText,
}) => {
  // Strictly in-memory: never persisted to localStorage, cookies, or files
  const [webhookUrl, setWebhookUrl] = useState('');
  const [showWebhook, setShowWebhook] = useState(false);
  const [confirmedTarget, setConfirmedTarget] = useState(false);
  const [chunkSize, setChunkSize] = useState<number>(5);
  const [delayMs, setDelayMs] = useState<number>(2000);
  const [runState, setRunState] = useState<RunState>('idle');
  const [statuses, setStatuses] = useState<Record<string, ItemStatus>>({});
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [copiedNode, setCopiedNode] = useState(false);

  const pausedRef = useRef(false);
  const abortedRef = useRef(false);

  useEffect(() => {
    const initial: Record<string, ItemStatus> = {};
    for (const item of selectedItems) {
      initial[item.id] = 'pending';
    }
    setStatuses(initial);
    setRunState('idle');
    setStatusMessage(null);
    pausedRef.current = false;
    abortedRef.current = false;
  }, [selectedItems]);

  const isValidUrl = useMemo(() => isValidDiscordWebhookUrl(webhookUrl), [webhookUrl]);
  const sentCount = useMemo(
    () => selectedItems.filter((item) => statuses[item.id] === 'sent').length,
    [selectedItems, statuses]
  );
  const progressPct =
    selectedItems.length > 0 ? Math.round((sentCount / selectedItems.length) * 100) : 0;

  if (!isOpen) return null;

  const sleep = (ms: number) => new Promise<void>((resolve) => window.setTimeout(resolve, ms));

  const waitWhilePaused = async () => {
    while (pausedRef.current && !abortedRef.current) {
      await sleep(200);
    }
  };

  const setBatchStatus = (batch: GifItem[], status: ItemStatus) => {
    setStatuses((prev) => {
      const next = { ...prev };
      for (const item of batch) {
        next[item.id] = status;
      }
      return next;
    });
  };

  const handleStart = async () => {
    if (!isValidUrl || !confirmedTarget || selectedItems.length === 0) return;

    abortedRef.current = false;
    pausedRef.current = false;
    setRunState('running');
    setStatusMessage('Staging GIFs to Discord webhook...');

    const resetStatuses: Record<string, ItemStatus> = {};
    for (const item of selectedItems) resetStatuses[item.id] = 'pending';
    setStatuses(resetStatuses);

    const chunks = chunkItems(selectedItems, chunkSize);
    const targetUrl = webhookUrl.trim();

    for (let i = 0; i < chunks.length; i += 1) {
      await waitWhilePaused();
      if (abortedRef.current) {
        setRunState('aborted');
        setStatusMessage('Staging aborted by user.');
        return;
      }

      const batch = chunks[i];
      const payload = JSON.stringify({ content: batch.map((b) => b.url).join('\n') });
      let delivered = false;

      while (!delivered && !abortedRef.current) {
        await waitWhilePaused();
        if (abortedRef.current) break;

        try {
          const res = await fetch(targetUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: payload,
          });

          if (res.ok) {
            setBatchStatus(batch, 'sent');
            delivered = true;
          } else if (res.status === 429) {
            setBatchStatus(batch, 'rate-limited');
            const data = await res.json().catch(() => ({}));
            const retrySec = Number(
              (data as { retry_after?: number }).retry_after ??
                res.headers.get('retry-after') ??
                2
            );
            const waitMs = Math.ceil(retrySec * 1000) + 250;
            setStatusMessage(
              `Rate-limited (429) on batch ${i + 1}/${chunks.length}. Retrying in ${(waitMs / 1000).toFixed(1)}s...`
            );
            await sleep(waitMs);
          } else {
            setBatchStatus(batch, 'failed');
            setStatusMessage(`Batch ${i + 1} failed (HTTP ${res.status}).`);
            delivered = true;
          }
        } catch {
          setBatchStatus(batch, 'failed');
          setStatusMessage(
            'Network or CORS error posting to webhook. Try the local Node/JS sender below.'
          );
          delivered = true;
        }
      }

      if (abortedRef.current) {
        setRunState('aborted');
        setStatusMessage('Staging aborted by user.');
        return;
      }

      if (i < chunks.length - 1) {
        await sleep(delayMs);
      }
    }

    setRunState('completed');
    setStatusMessage(`Finished staging ${selectedItems.length} GIF(s).`);
  };

  const handlePauseResume = () => {
    if (runState === 'running') {
      pausedRef.current = true;
      setRunState('paused');
      setStatusMessage('Paused.');
    } else if (runState === 'paused') {
      pausedRef.current = false;
      setRunState('running');
      setStatusMessage('Resumed staging...');
    }
  };

  const handleAbort = () => {
    abortedRef.current = true;
    pausedRef.current = false;
    setRunState('aborted');
    setStatusMessage('Aborting...');
  };

  const handleClearWebhook = () => {
    if (runState === 'running' || runState === 'paused') {
      handleAbort();
    }
    setWebhookUrl('');
    setShowWebhook(false);
    setStatusMessage('Webhook URL cleared from memory.');
  };

  const handleCopyNodeSender = () => {
    const script = buildLocalNodeWebhookSender(
      selectedItems.map((i) => i.url),
      chunkSize,
      delayMs
    );
    onCopyText(script, 'Local Node/JS webhook sender');
    setCopiedNode(true);
    window.setTimeout(() => setCopiedNode(false), 1800);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-white/10 bg-[#111318] p-6 text-[#f2f3f5] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-4">
          <div className="flex items-center gap-3">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#5865F2]/20 text-[#8a94ff] ring-1 ring-[#5865F2]/40">
              <Webhook className="h-5 w-5" />
            </span>
            <div>
              <h2 className="text-lg font-bold text-white">Webhook Staging (Optional)</h2>
              <p className="text-xs text-[#949ba4]">
                Post selected GIFs into a private channel via webhook so you can hover &amp; star them.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-[#949ba4] transition-colors hover:bg-white/10 hover:text-white"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-5 space-y-5">
          {/* Security warning */}
          <div className="flex items-start gap-2.5 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3.5 text-xs leading-relaxed text-amber-200">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
            <div>
              <strong>Security &amp; Limitation Notice:</strong> Anyone with a Discord webhook URL can
              post to that channel. Your webhook URL is kept <strong>in memory only</strong> (never
              saved to localStorage, cookies, or exported files). Webhooks cannot auto-favorite GIFs.
            </div>
          </div>

          {/* Webhook URL input */}
          <div className="rounded-xl border border-white/10 bg-[#161922] p-4">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="discord-webhook-input" className="text-xs font-semibold text-white">
                Discord Webhook URL (In-Memory Only)
              </label>
              {webhookUrl && (
                <button
                  type="button"
                  onClick={handleClearWebhook}
                  className="inline-flex items-center gap-1 text-xs font-medium text-[#f87171] hover:underline"
                >
                  <Trash2 className="h-3.5 w-3.5" /> Clear webhook from memory
                </button>
              )}
            </div>

            <div className="mt-2 flex items-center gap-2">
              <div className="relative flex-1">
                <input
                  id="discord-webhook-input"
                  type={showWebhook ? 'text' : 'password'}
                  value={webhookUrl}
                  onChange={(e) => setWebhookUrl(e.target.value)}
                  placeholder="https://discord.com/api/webhooks/..."
                  autoComplete="off"
                  spellCheck={false}
                  className="w-full rounded-lg border border-white/10 bg-[#0b0d12] py-2 pl-3 pr-10 text-xs text-white placeholder-[#6e7681] focus:border-[#5865F2] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowWebhook((v) => !v)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#949ba4] hover:text-white"
                  aria-label={showWebhook ? 'Hide webhook URL' : 'Show webhook URL'}
                >
                  {showWebhook ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {webhookUrl && !isValidUrl && (
              <p className="mt-1.5 text-xs text-[#f87171]">
                Must match <code>https://discord.com/api/webhooks/&lt;id&gt;/&lt;token&gt;</code> (or{' '}
                <code>discordapp.com</code>).
              </p>
            )}

            <label className="mt-3 flex cursor-pointer items-start gap-2.5 rounded-lg border border-white/10 bg-[#0b0d12] p-2.5 text-xs text-[#b5bac1] transition-colors hover:border-[#5865F2]/40">
              <input
                type="checkbox"
                checked={confirmedTarget}
                onChange={(e) => setConfirmedTarget(e.target.checked)}
                disabled={runState === 'running' || runState === 'paused'}
                className="mt-0.5 h-3.5 w-3.5 shrink-0 accent-[#5865F2]"
              />
              <span>
                I confirm this webhook URL points to my own target channel. Messages posted via
                webhook go directly to that channel and <strong>cannot be undone</strong>.
              </span>
            </label>
          </div>

          {/* Batch controls */}
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-white/10 bg-[#161922] p-3.5">
              <label className="block text-xs font-semibold text-[#b5bac1]">
                Chunk Size (URLs per message)
              </label>
              <div className="mt-2 flex gap-2">
                {[1, 5, 10].map((size) => (
                  <button
                    key={size}
                    type="button"
                    disabled={runState === 'running' || runState === 'paused'}
                    onClick={() => setChunkSize(size)}
                    className={`flex-1 rounded-lg py-1.5 text-xs font-semibold transition-colors ${
                      chunkSize === size
                        ? 'bg-[#5865F2] text-white'
                        : 'border border-white/10 bg-[#0b0d12] text-[#b5bac1] hover:text-white'
                    } disabled:opacity-50`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-xl border border-white/10 bg-[#161922] p-3.5">
              <label className="block text-xs font-semibold text-[#b5bac1]">
                Pacing Delay Between Messages
              </label>
              <div className="mt-2 flex gap-2">
                {[1500, 2000, 2500, 4000].map((ms) => (
                  <button
                    key={ms}
                    type="button"
                    disabled={runState === 'running' || runState === 'paused'}
                    onClick={() => setDelayMs(ms)}
                    className={`flex-1 rounded-lg py-1.5 text-xs font-semibold transition-colors ${
                      delayMs === ms
                        ? 'bg-[#5865F2] text-white'
                        : 'border border-white/10 bg-[#0b0d12] text-[#b5bac1] hover:text-white'
                    } disabled:opacity-50`}
                  >
                    {(ms / 1000).toFixed(1)}s
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Action buttons & Progress */}
          <div className="rounded-xl border border-white/10 bg-[#161922] p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={
                    !isValidUrl ||
                    !confirmedTarget ||
                    selectedItems.length === 0 ||
                    runState === 'running' ||
                    runState === 'paused'
                  }
                  onClick={handleStart}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#5865F2] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#4752C4] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <Play className="h-3.5 w-3.5" /> Start ({selectedItems.length} GIFs)
                </button>

                {(runState === 'running' || runState === 'paused') && (
                  <>
                    <button
                      type="button"
                      onClick={handlePauseResume}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-[#1e222d] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#2a2f3d]"
                    >
                      {runState === 'paused' ? (
                        <>
                          <Play className="h-3.5 w-3.5" /> Resume
                        </>
                      ) : (
                        <>
                          <Pause className="h-3.5 w-3.5" /> Pause
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={handleAbort}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[#da373c]/50 bg-[#da373c]/15 px-3.5 py-2 text-xs font-semibold text-[#ffd6d8] hover:bg-[#da373c]/25"
                    >
                      <Square className="h-3.5 w-3.5" /> Abort
                    </button>
                  </>
                )}
              </div>

              <button
                type="button"
                disabled={selectedItems.length === 0}
                onClick={handleCopyNodeSender}
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-[#0b0d12] px-3 py-2 text-xs font-semibold text-[#dbdee1] transition-colors hover:border-[#5865F2]/50 hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
              >
                {copiedNode ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-[#4ade80]" /> Copied Node/JS Sender
                  </>
                ) : (
                  <>
                    <Terminal className="h-3.5 w-3.5 text-[#8a94ff]" />
                    <Copy className="h-3 w-3" /> Copy local Node/JS sender
                  </>
                )}
              </button>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
              <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-[#dbdee1]">
                <input
                  type="checkbox"
                  checked={preferUnwrapped}
                  onChange={onTogglePreferUnwrapped}
                  disabled={runState === 'running' || runState === 'paused'}
                  className="h-3.5 w-3.5 rounded accent-[#5865F2]"
                />
                <span>Prefer unwrapped / GIF candidates</span>
              </label>
            </div>

            <div className="mt-3">
              <div className="mb-1.5 flex items-center justify-between text-xs text-[#949ba4]">
                <span>{statusMessage ?? 'Ready to stage selected GIFs.'}</span>
                <span>
                  {sentCount}/{selectedItems.length} ({progressPct}%)
                </span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-[#0b0d12]">
                <div
                  className="h-full bg-[#5865F2] transition-all duration-300"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>

            {/* Per-item status list */}
            {selectedItems.length === 0 ? (
              <p className="mt-4 rounded-lg border border-dashed border-white/10 bg-[#0b0d12] p-3 text-xs text-[#949ba4]">
                No GIFs selected. Upload a file and select GIFs in Step 2 to stage them.
              </p>
            ) : (
              <div className="mt-4 max-h-48 space-y-1.5 overflow-y-auto pr-1">
                {selectedItems.map((item) => {
                  const status = statuses[item.id] ?? 'pending';
                  return (
                    <div
                      key={item.id}
                      className="flex items-center justify-between gap-3 rounded-lg border border-white/5 bg-[#0b0d12] px-3 py-2 text-xs"
                    >
                      <span className="truncate text-[#dbdee1]" title={item.url}>
                        {item.label || item.url}
                      </span>
                      <span
                        className={`shrink-0 rounded-full border px-2 py-0.5 text-[11px] font-medium capitalize ${STATUS_STYLES[status]}`}
                      >
                        {status}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
