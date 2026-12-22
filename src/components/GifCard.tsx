import React, { useState } from 'react';
import { Check, ExternalLink, Info, AlertTriangle, Film } from 'lucide-react';
import { GifItem } from '../types/gif';

interface GifCardProps {
  item: GifItem;
  selected: boolean;
  onToggle: (id: string) => void;
  onPreview: (item: GifItem) => void;
}

export const GifCard: React.FC<GifCardProps> = ({
  item,
  selected,
  onToggle,
  onPreview,
}) => {
  const [mediaError, setMediaError] = useState(false);
  const [showDetails, setShowDetails] = useState(false);

  return (
    <div
      onClick={() => onToggle(item.id)}
      role="checkbox"
      aria-checked={selected}
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onToggle(item.id);
        }
      }}
      className={`group relative flex cursor-pointer flex-col overflow-hidden rounded-xl border bg-[#2b2d31] transition-all ${
        selected
          ? 'border-[#5865f2] ring-2 ring-[#5865f2]/50 shadow-lg shadow-[#5865f2]/10'
          : 'border-[#3f4147] hover:border-[#5c5f66] hover:bg-[#313338]'
      }`}
    >
      <div className="relative aspect-square w-full overflow-hidden bg-[#1e1f22]">
        {mediaError ? (
          <div className="flex h-full flex-col items-center justify-center gap-1.5 p-3 text-center text-xs text-[#949ba4]">
            <Film className="h-6 w-6 opacity-60" />
            <span>Preview unavailable</span>
            {item.isExpiringDiscordCdn && (
              <span className="text-[11px] text-[#f0b232]">CDN link may be expired</span>
            )}
          </div>
        ) : item.kind === 'video' ? (
          <video
            src={item.url}
            muted
            loop
            autoPlay
            playsInline
            onError={() => setMediaError(true)}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <img
            src={item.url}
            alt={item.label}
            loading="lazy"
            onError={() => setMediaError(true)}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        )}

        {/* Selection indicator */}
        <div
          className={`absolute left-2.5 top-2.5 flex h-6 w-6 items-center justify-center rounded-md border transition-colors ${
            selected
              ? 'border-[#5865f2] bg-[#5865f2] text-white'
              : 'border-white/40 bg-[#1e1f22]/75 text-transparent backdrop-blur-sm'
          }`}
        >
          <Check className="h-4 w-4 stroke-[3]" />
        </div>

        {/* Proxy / MP4 badges */}
        {(item.isProxy || item.isVideo) && (
          <div className="absolute bottom-2 left-2 flex items-center gap-1">
            {item.isProxy && (
              <span className="rounded bg-black/75 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-[#8a94ff] ring-1 ring-white/10 backdrop-blur-sm">
                Proxy
              </span>
            )}
            {item.isVideo && (
              <span className="rounded bg-black/75 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-emerald-300 ring-1 ring-white/10 backdrop-blur-sm">
                MP4
              </span>
            )}
          </div>
        )}

        {/* Quick actions */}
        <div
          onClick={(e) => e.stopPropagation()}
          className="absolute right-2 top-2 flex gap-1.5 opacity-0 transition-opacity group-hover:opacity-100 focus-within:opacity-100"
        >
          <button
            type="button"
            title="Toggle URL details"
            onClick={() => setShowDetails((prev) => !prev)}
            className="rounded-md bg-[#1e1f22]/85 p-1.5 text-[#dbdee1] hover:bg-[#5865f2] hover:text-white"
          >
            <Info className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            title="Open full preview"
            onClick={() => onPreview(item)}
            className="rounded-md bg-[#1e1f22]/85 p-1.5 text-[#dbdee1] hover:bg-[#5865f2] hover:text-white"
          >
            <ExternalLink className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-1.5 p-3">
        <div className="flex items-center justify-between gap-2">
          <p className="truncate text-sm font-medium text-[#f2f3f5]" title={item.label}>
            {item.label}
          </p>
          {item.isExpiringDiscordCdn && (
            <span
              title="Discord CDN URL with expiry parameters"
              className="shrink-0 text-[#f0b232]"
            >
              <AlertTriangle className="h-4 w-4" />
            </span>
          )}
        </div>
        <p className="truncate text-xs text-[#949ba4]">{item.sourceDomain}</p>

        {showDetails && (
          <div
            onClick={(e) => e.stopPropagation()}
            className="mt-1.5 rounded-lg bg-[#1e1f22] p-2 text-[11px] text-[#b5bac1] break-all select-all"
          >
            {item.url}
          </div>
        )}
      </div>
    </div>
  );
};
