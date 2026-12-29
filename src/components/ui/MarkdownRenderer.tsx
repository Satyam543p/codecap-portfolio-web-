import type { ReactNode } from 'react';
import { extractLeadImage } from './writingHelpers';

function sanitizeInlineSvg(raw: string): string {
  return raw
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/\son[a-z]+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, '');
}

function renderInline(text: string): ReactNode[] {
  const tokenRegex =
    /(`[^`]+`|\*\*[^*]+\*\*|~~[^~]+~~|\*[^*\n]+\*|\[[^\]]+\]\([^)]+\))/g;
  const parts = text.split(tokenRegex);

  return parts.map((part, idx) => {
    if (!part) return null;
    if (part.startsWith('`') && part.endsWith('`') && part.length >= 2) {
      return (
        <code
          key={idx}
          className="px-1.5 py-0.5 rounded bg-[#080B10] border border-[#2E3444] font-mono-data text-[13px] text-neo-cyan"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    if (part.startsWith('**') && part.endsWith('**') && part.length >= 4) {
      return (
        <strong key={idx} className="font-bold text-ink">
          {renderInline(part.slice(2, -2))}
        </strong>
      );
    }
    if (part.startsWith('~~') && part.endsWith('~~') && part.length >= 4) {
      return (
        <del key={idx} className="text-slate-400 line-through">
          {part.slice(2, -2)}
        </del>
      );
    }
    if (part.startsWith('*') && part.endsWith('*') && part.length >= 2) {
      return (
        <em key={idx} className="italic text-slate-100">
          {part.slice(1, -1)}
        </em>
      );
    }
    const linkMatch = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (linkMatch) {
      const label = linkMatch[1] ?? '';
      const href = linkMatch[2] ?? '#';
      const external = /^https?:\/\//i.test(href);
      return (
        <a
          key={idx}
          href={href}
          target={external ? '_blank' : undefined}
          rel={external ? 'noreferrer' : undefined}
          className="font-semibold text-neo-cyan underline decoration-neo-cyan/50 underline-offset-4 hover:text-neo-yellow hover:decoration-neo-yellow transition-colors"
        >
          {label}
        </a>
      );
    }
    return <span key={idx}>{part}</span>;
  });
}

function isTableBlock(lines: string[]): boolean {
  if (lines.length < 2) return false;
  const header = lines[0]?.trim() ?? '';
  const sep = lines[1]?.trim() ?? '';
  return (
    header.includes('|') &&
    /^\|?[\s:-]+\|[\s|:-]*$/.test(sep)
  );
}

function splitTableRow(row: string): string[] {
  const trimmed = row.trim().replace(/^\|/, '').replace(/\|$/, '');
  return trimmed.split('|').map((cell) => cell.trim());
}

export function MarkdownRenderer({ markdown }: { markdown: string }) {
  // Split out fenced code blocks and inline <svg>...</svg> blocks first
  const sections = markdown.split(/(```[\s\S]*?```|<svg[\s\S]*?<\/svg>)/gi);

  return (
    <div className="space-y-5 text-[16px] sm:text-[17px] leading-[1.8] text-slate-200">
      {sections.map((section, sIdx) => {
        if (!section) return null;

        // Fenced code block
        if (section.startsWith('```') && section.endsWith('```')) {
          const lines = section.slice(3, -3).split('\n');
          const lang = lines[0]?.trim() || 'code';
          const code = lines.slice(1).join('\n').trim();
          return (
            <div
              key={sIdx}
              className="overflow-x-auto rounded-2xl border-2 border-[#2E3444] bg-[#080B10] p-5 shadow-[4px_4px_0_#050608]"
            >
              <div className="mb-2 font-mono-data text-[10px] uppercase tracking-wider text-neo-yellow">
                {lang}
              </div>
              <pre className="font-mono-data text-xs sm:text-[13px] leading-relaxed text-neo-cyan">
                <code>{code}</code>
              </pre>
            </div>
          );
        }

        // Inline SVG diagram
        if (/^<svg[\s>]/i.test(section.trim()) && /<\/svg>$/i.test(section.trim())) {
          const safeSvg = sanitizeInlineSvg(section.trim());
          return (
            <div
              key={sIdx}
              className="overflow-hidden rounded-2xl border-2 border-[#2E3444] bg-[#0B0E14] p-3 sm:p-4 shadow-[4px_4px_0_#050608] [&>svg]:w-full [&>svg]:h-auto [&>svg]:max-w-full"
              dangerouslySetInnerHTML={{ __html: safeSvg }}
            />
          );
        }

        const blocks = section.split(/\n{2,}/);
        return blocks.map((block, bIdx) => {
          const trimmed = block.trim();
          if (!trimmed) return null;

          // Horizontal rule
          if (/^(-{3,}|\*{3,}|_{3,})$/.test(trimmed)) {
            return (
              <hr
                key={`${sIdx}-${bIdx}`}
                className="my-6 border-t-2 border-dashed border-[#2E3444]"
              />
            );
          }

          // Image block
          if (trimmed.startsWith('![')) {
            const img = extractLeadImage(trimmed);
            if (img) {
              return (
                <figure
                  key={`${sIdx}-${bIdx}`}
                  className="overflow-hidden rounded-2xl border-2 border-[#050608] bg-[#0B0E14] shadow-[4px_4px_0_#050608]"
                >
                  <img
                    src={img.src}
                    alt={img.alt}
                    loading="lazy"
                    className="w-full h-auto object-cover"
                  />
                  {img.alt && (
                    <figcaption className="px-4 py-2 border-t border-white/10 font-mono-data text-[11px] text-slate-400">
                      {img.alt}
                    </figcaption>
                  )}
                </figure>
              );
            }
          }

          // Headings (# to ####)
          if (trimmed.startsWith('#### ')) {
            return (
              <h4 key={`${sIdx}-${bIdx}`} className="font-display text-lg sm:text-xl text-neo-cyan pt-2">
                {renderInline(trimmed.slice(5))}
              </h4>
            );
          }
          if (trimmed.startsWith('### ')) {
            return (
              <h3 key={`${sIdx}-${bIdx}`} className="font-display text-xl sm:text-2xl text-ink pt-3">
                {renderInline(trimmed.slice(4))}
              </h3>
            );
          }
          if (trimmed.startsWith('## ')) {
            return (
              <h2
                key={`${sIdx}-${bIdx}`}
                className="font-display text-2xl sm:text-[26px] text-neo-yellow pt-4 border-t border-white/10"
              >
                {renderInline(trimmed.slice(3))}
              </h2>
            );
          }
          if (trimmed.startsWith('# ')) {
            return (
              <h1
                key={`${sIdx}-${bIdx}`}
                className="font-display text-2xl sm:text-3xl text-ink pt-2"
              >
                {renderInline(trimmed.slice(2))}
              </h1>
            );
          }

          // Markdown table
          const lines = trimmed.split('\n').map((l) => l.trim()).filter(Boolean);
          if (isTableBlock(lines)) {
            const headers = splitTableRow(lines[0] ?? '');
            const rows = lines.slice(2).map(splitTableRow);
            return (
              <div
                key={`${sIdx}-${bIdx}`}
                className="overflow-x-auto rounded-2xl border-2 border-[#2E3444] bg-[#0B0E14] shadow-[4px_4px_0_#050608]"
              >
                <table className="w-full border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b-2 border-[#2E3444] bg-[#141923]">
                      {headers.map((h, hIdx) => (
                        <th
                          key={hIdx}
                          className="px-4 py-3 font-mono-data text-xs font-bold uppercase tracking-wider text-neo-yellow"
                        >
                          {renderInline(h)}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((cells, rIdx) => (
                      <tr
                        key={rIdx}
                        className="border-b border-[#2E3444]/60 last:border-none odd:bg-[#0D1119]"
                      >
                        {headers.map((_, cIdx) => (
                          <td key={cIdx} className="px-4 py-3 text-slate-200 align-top">
                            {renderInline(cells[cIdx] ?? '')}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );
          }

          // Blockquote
          if (trimmed.startsWith('> ')) {
            return (
              <blockquote
                key={`${sIdx}-${bIdx}`}
                className="border-l-4 border-neo-pink bg-[#141923] pl-4 pr-4 py-3 rounded-r-2xl text-slate-300 italic"
              >
                {renderInline(trimmed.replace(/^>\s?/gm, ''))}
              </blockquote>
            );
          }

          // Unordered / Task list (- or *)
          if (lines.every((l) => /^[-*]\s+/.test(l))) {
            return (
              <ul key={`${sIdx}-${bIdx}`} className="list-disc pl-6 space-y-2 text-slate-200">
                {lines.map((l, j) => {
                  const taskMatch = l.match(/^[-*]\s+\[([ xX])\]\s+(.*)$/);
                  if (taskMatch) {
                    const checked = taskMatch[1]?.toLowerCase() === 'x';
                    return (
                      <li key={j} className="list-none -ml-6 flex items-start gap-2.5">
                        <span
                          className={`mt-1 inline-flex h-4 w-4 shrink-0 items-center justify-center rounded border font-mono-data text-[10px] font-black ${
                            checked
                              ? 'bg-neo-lime text-[#0B0D12] border-neo-lime'
                              : 'border-[#2E3444] text-transparent'
                          }`}
                        >
                          ✓
                        </span>
                        <span>{renderInline(taskMatch[2] ?? '')}</span>
                      </li>
                    );
                  }
                  return <li key={j}>{renderInline(l.replace(/^[-*]\s+/, ''))}</li>;
                })}
              </ul>
            );
          }

          // Ordered list (1. 2. 3.)
          if (lines.every((l) => /^\d+\.\s+/.test(l))) {
            return (
              <ol key={`${sIdx}-${bIdx}`} className="list-decimal pl-6 space-y-2 text-slate-200">
                {lines.map((l, j) => (
                  <li key={j}>{renderInline(l.replace(/^\d+\.\s+/, ''))}</li>
                ))}
              </ol>
            );
          }

          return (
            <p key={`${sIdx}-${bIdx}`} className="text-slate-200">
              {renderInline(trimmed)}
            </p>
          );
        });
      })}
    </div>
  );
}
