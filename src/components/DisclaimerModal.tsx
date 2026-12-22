import React, { useState } from 'react';
import { ShieldCheck, AlertTriangle, CheckCircle2, X } from 'lucide-react';

export const DISCLAIMER_STORAGE_KEY = 'gif_importer_disclaimer_v1';

interface DisclaimerModalProps {
  isOpen: boolean;
  mustAccept: boolean;
  onAccept: () => void;
  onClose?: () => void;
}

export const DisclaimerModal: React.FC<DisclaimerModalProps> = ({
  isOpen,
  mustAccept,
  onAccept,
  onClose,
}) => {
  const [checked, setChecked] = useState(false);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
      onClick={() => {
        if (!mustAccept && onClose) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="disclaimer-modal-title"
        className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-white/10 bg-[#111318] p-6 text-[#f2f3f5] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-4">
          <div className="flex items-center gap-3">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#5865F2]/20 text-[#8a94ff] ring-1 ring-[#5865F2]/40">
              <ShieldCheck className="h-5 w-5" />
            </span>
            <div>
              <h2 id="disclaimer-modal-title" className="text-lg font-bold text-white">
                Safety &amp; Responsibility Notice
              </h2>
              <p className="text-xs text-[#949ba4]">
                Please review before using GIF Favorites Importer
              </p>
            </div>
          </div>

          {!mustAccept && onClose && (
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg p-1.5 text-[#949ba4] transition-colors hover:bg-white/10 hover:text-white"
              aria-label="Close notice"
            >
              <X className="h-5 w-5" />
            </button>
          )}
        </div>

        <div className="mt-5 space-y-3.5 text-xs leading-relaxed text-[#dbdee1] sm:text-sm">
          <div className="rounded-xl border border-white/10 bg-[#161922] p-3.5">
            <p className="font-semibold text-white">100% Client-Side Utility</p>
            <p className="mt-1 text-xs text-[#b5bac1]">
              This app runs strictly in your browser with no backend, tracking, or cookies. The
              creator does not host, store, moderate, inspect, or relay any GIFs, files, or webhook
              URLs.
            </p>
          </div>

          <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3.5">
            <div className="flex items-start gap-2.5">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
              <div>
                <p className="font-semibold text-amber-200">User Content Responsibility</p>
                <p className="mt-1 text-xs text-amber-100/90">
                  You are solely responsible for all URLs and media you import, export, or stage.
                  Illegal material (such as CSAM/CSAE), non-consensual content, and harassment are
                  strictly prohibited.
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-white/10 bg-[#161922] p-3.5">
            <p className="font-semibold text-white">Platform Terms &amp; Webhooks</p>
            <p className="mt-1 text-xs text-[#b5bac1]">
              Discord does not provide a public Favorites import API. If you use the optional
              Webhook Staging tool, you must supply your own webhook URL (never shared or
              pre-configured) and comply with Discord&apos;s Terms of Service and rate limits.
            </p>
          </div>
        </div>

        {mustAccept ? (
          <div className="mt-5 space-y-4 border-t border-white/10 pt-4">
            <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-white/10 bg-[#0b0d12] p-3.5 text-xs leading-relaxed text-[#dbdee1] transition-colors hover:border-[#5865F2]/50">
              <input
                type="checkbox"
                checked={checked}
                onChange={(e) => setChecked(e.target.checked)}
                className="mt-0.5 h-4 w-4 shrink-0 rounded border-white/20 bg-[#161922] accent-[#5865F2]"
              />
              <span>
                I understand this tool is client-side only and I am solely responsible for the
                content I process and stage.
              </span>
            </label>

            <button
              type="button"
              disabled={!checked}
              onClick={onAccept}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#5865F2] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#4752C4] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <CheckCircle2 className="h-4 w-4" /> Continue
            </button>
          </div>
        ) : (
          <div className="mt-5 flex justify-end border-t border-white/10 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl bg-[#5865F2] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#4752C4]"
            >
              Close
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
