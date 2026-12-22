import React, { useMemo, useState } from 'react';
import { Check, Copy, Download } from 'lucide-react';

interface VsCodeBlockProps {
  filename: string;
  breadcrumb?: string;
  code: string;
  maxHeightClass?: string;
  onCopy: (text: string) => void;
  onDownload?: () => void;
}

function renderHighlightedLine(line: string): React.ReactNode {
  const trimmed = line.trimStart();
  if (trimmed.startsWith('//')) {
    return <span className="text-[#6a9955]">{line}</span>;
  }

  // Lightweight tokenizer for JS keywords, strings, and inline comments
  const tokenRegex =
    /(\/\/.*$|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`|"(?:\\.|[^"\\])*"|\b(?:const|let|var|return|if|for|async|await|try|catch|new|typeof|function)\b|\b(?:document|window|console|localStorage|URL|Blob|JSON|Set|navigator)\b)/g;

  const parts: React.ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = tokenRegex.exec(line)) !== null) {
    if (match.index > lastIndex) {
      parts.push(line.slice(lastIndex, match.index));
    }
    const token = match[0];
    let cls = 'text-[#d4d4d4]';
    if (token.startsWith('//')) {
      cls = 'text-[#6a9955]';
    } else if (token.startsWith("'") || token.startsWith('"') || token.startsWith('`')) {
      cls = 'text-[#ce9178]';
    } else if (
      /^(const|let|var|return|if|for|async|await|try|catch|new|typeof|function)$/.test(token)
    ) {
      cls = 'text-[#c586c0]';
    } else {
      cls = 'text-[#4ec9b0]';
    }
    parts.push(
      <span key={`${match.index}-${token}`} className={cls}>
        {token}
      </span>
    );
    lastIndex = tokenRegex.lastIndex;
  }

  if (lastIndex < line.length) {
    parts.push(line.slice(lastIndex));
  }

  return parts.length > 0 ? parts : ' ';
}

export const VsCodeBlock: React.FC<VsCodeBlockProps> = ({
  filename,
  breadcrumb = 'discord-devtools',
  code,
  maxHeightClass = 'max-h-[340px]',
  onCopy,
  onDownload,
}) => {
  const [copied, setCopied] = useState(false);
  const lines = useMemo(() => code.split('\n'), [code]);

  const handleCopy = () => {
    onCopy(code);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="overflow-hidden rounded-xl border border-white/10 bg-[#1e1e1e] shadow-2xl">
      {/* VS Code Tab Bar */}
      <div className="flex items-center justify-between border-b border-white/10 bg-[#252526] pr-2.5">
        <div className="flex items-center">
          <div className="flex items-center gap-2 border-t-2 border-[#5865F2] bg-[#1e1e1e] px-3.5 py-2 text-xs font-medium text-[#e4e4e7]">
            <span className="rounded bg-[#f7df1e]/15 px-1 py-0.5 font-mono text-[10px] font-bold text-[#f7df1e]">
              JS
            </span>
            <span>{filename}</span>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          {onDownload && (
            <button
              type="button"
              onClick={onDownload}
              title="Download .js file"
              className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-[#b5bac1] transition-colors hover:bg-white/10 hover:text-white"
            >
              <Download className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">.js</span>
            </button>
          )}
          <button
            type="button"
            onClick={handleCopy}
            title="Copy entire script"
            className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
              copied
                ? 'bg-[#23a55a]/20 text-[#4ade80]'
                : 'bg-white/5 text-[#dbdee1] hover:bg-[#5865F2] hover:text-white'
            }`}
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                <span>Copy</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* VS Code Breadcrumb Bar */}
      <div className="border-b border-white/[0.06] bg-[#1e1e1e] px-3.5 py-1 font-mono text-[11px] text-[#858585]">
        <span>{breadcrumb}</span>
        <span className="mx-1.5 text-[#555]">&rsaquo;</span>
        <span className="text-[#cccccc]">{filename}</span>
      </div>

      {/* Code Lines with Gutter */}
      <div className={`overflow-auto ${maxHeightClass} bg-[#1e1e1e] py-2.5 font-mono text-xs leading-5`}>
        <table className="w-full border-collapse">
          <tbody>
            {lines.map((line, idx) => (
              <tr key={idx} className="hover:bg-white/[0.03]">
                <td className="w-10 select-none pr-3 text-right align-top text-[11px] text-[#6e7681]">
                  {idx + 1}
                </td>
                <td className="whitespace-pre pr-4 text-[#d4d4d4]">
                  {renderHighlightedLine(line)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
