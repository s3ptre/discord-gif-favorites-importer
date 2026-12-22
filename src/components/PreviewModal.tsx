import React, { useEffect } from 'react';
import { X, ExternalLink, Copy } from 'lucide-react';
import { GifItem } from '../types/gif';

interface PreviewModalProps {
  item: GifItem | null;
  onClose: () => void;
  onCopyUrl: (url: string) => void;
}

export const PreviewModal: React.FC<PreviewModalProps> = ({ item, onClose, onCopyUrl }) => {
  useEffect(() => {
    if (!item) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [item, onClose]);

  if (!item) return null;

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl overflow-hidden rounded-2xl border border-[#3f4147] bg-[#2b2d31] shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-[#3f4147] px-5 py-3.5">
          <div className="min-w-0">
            <h2 className="truncate text-base font-semibold text-white">{item.label}</h2>
            <p className="truncate text-xs text-[#949ba4]">{item.sourceDomain}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-[#b5bac1] hover:bg-[#3f4147] hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex max-h-[65vh] items-center justify-center bg-[#1e1f22] p-4">
          {item.kind === 'video' ? (
            <video
              src={item.url}
              controls
              autoPlay
              loop
              className="max-h-[58vh] rounded-lg"
            />
          ) : (
            <img
              src={item.url}
              alt={item.label}
              className="max-h-[58vh] rounded-lg object-contain"
            />
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5">
          <code className="max-w-full flex-1 truncate rounded-lg bg-[#1e1f22] px-3 py-2 text-xs text-[#dbdee1]">
            {item.url}
          </code>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => onCopyUrl(item.url)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#383a40] px-3 py-2 text-xs font-medium text-white hover:bg-[#4e5058]"
            >
              <Copy className="h-3.5 w-3.5" /> Copy URL
            </button>
            <a
              href={item.url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#5865f2] px-3 py-2 text-xs font-medium text-white hover:bg-[#4752c4]"
            >
              <ExternalLink className="h-3.5 w-3.5" /> Open Original
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};
