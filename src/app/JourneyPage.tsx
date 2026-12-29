import { ArrowUpRight } from 'lucide-react';
import { useMemo } from 'react';
import { usePortfolioContent } from '../content/usePortfolioContent';

const CHAPTER_THEMES = [
  {
    pinBg: 'bg-neo-pink text-[#0B0D12]',
    card: 'rounded-[36px] rounded-tl-md bg-[#161016] border-neo-pink/80 shadow-[5px_5px_0_#FF4D8D] lg:-rotate-[0.6deg]',
    accent: 'text-neo-pink',
    glyph: '{ ; }',
  },
  {
    pinBg: 'bg-neo-purple text-[#FFFBEB]',
    card: 'rounded-tr-[44px] rounded-bl-[44px] rounded-tl-[14px] rounded-br-[14px] bg-[#14101f] border-neo-purple/80 shadow-[5px_5px_0_#A855F7] lg:rotate-[0.6deg]',
    accent: 'text-neo-purple',
    glyph: 'py()',
  },
  {
    pinBg: 'bg-neo-yellow text-[#0B0D12]',
    card: 'rounded-t-[44px] rounded-b-[16px] bg-[#16150f] border-neo-yellow/80 shadow-[5px_5px_0_#FFD43B] lg:-rotate-[0.5deg]',
    accent: 'text-neo-yellow',
    glyph: '★ 90',
  },
  {
    pinBg: 'bg-neo-cyan text-[#0B0D12]',
    card: 'rounded-tl-[44px] rounded-br-[44px] rounded-tr-[14px] rounded-bl-[14px] bg-[#0f161f] border-neo-cyan/80 shadow-[5px_5px_0_#22D3EE] lg:rotate-[0.5deg]',
    accent: 'text-neo-cyan',
    glyph: '< />',
  },
  {
    pinBg: 'bg-neo-lime text-[#0B0D12]',
    card: 'rounded-[32px] rounded-br-md bg-[#101a14] border-neo-lime/80 shadow-[5px_5px_0_#4ADE80] lg:-rotate-[0.6deg]',
    accent: 'text-neo-lime',
    glyph: 'AI ✦',
  },
] as const;

export function JourneyPage() {
  const { timeline } = usePortfolioContent();

  // Chronological order: start from C & Algorithms (2024) up to AI Agents (2026)
  const chronological = useMemo(() => {
    if (timeline.length <= 1) return timeline;
    const first = timeline[0];
    const last = timeline[timeline.length - 1];
    if (first && last && first.period > last.period) {
      return [...timeline].reverse();
    }
    return timeline;
  }, [timeline]);

  return (
    <div className="mx-auto max-w-5xl space-y-16 pb-12">
      {/* Open, Calm Editorial Header (Centered) */}
      <header className="flex flex-col items-center text-center gap-4 border-b border-white/10 pb-6 lg:pb-8">
        <div className="space-y-2.5 lg:space-y-3">
          <p className="font-mono-data text-xs font-bold text-neo-yellow">
            03 // JOURNEY · 2024 → PRESENT
          </p>
          <h1 className="font-display text-[clamp(28px,6vw,48px)] leading-[1.08] text-ink">
            This is my{' '}
            <span className="inline-block px-3 py-0.5 rounded-2xl bg-neo-pink text-[#0B0D12] border-2 border-[#050608] shadow-[3px_3px_0_#050608] -rotate-1">
              Journey.
            </span>
          </h1>
        </div>
      </header>

      {/* Calm, Sculptural Winding Path (Origin -> Now) */}
      <div className="relative">
        {/* Graceful Winding SVG Trail (Mobile + Desktop) */}
        <svg
          aria-hidden="true"
          viewBox="0 0 120 1000"
          preserveAspectRatio="none"
          className="pointer-events-none block absolute left-1/2 top-4 -translate-x-1/2 h-[calc(100%-2rem)] w-12 sm:w-16 lg:w-24"
          fill="none"
        >
          <path
            d="M 60 10 C 105 130, 15 260, 60 380 C 105 500, 15 620, 60 740 C 105 860, 20 940, 60 990"
            stroke="#2E3444"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <path
            d="M 60 10 C 105 130, 15 260, 60 380 C 105 500, 15 620, 60 740 C 105 860, 20 940, 60 990"
            stroke="#FFD43B"
            strokeOpacity="0.65"
            strokeWidth="2"
            strokeDasharray="8 10"
            strokeLinecap="round"
          />
        </svg>

        <ol className="relative space-y-5 sm:space-y-8 lg:space-y-12">
          {chronological.map((entry, idx) => {
            const theme = CHAPTER_THEMES[idx % CHAPTER_THEMES.length]!;
            const isRight = idx % 2 === 1;
            const isOrigin = idx === 0;
            const isNow = idx === chronological.length - 1;

            return (
              <li
                key={entry.id}
                data-scroll-reveal
                className="relative grid grid-cols-12 items-center"
              >
                {/* Center Sculptural Chapter Pin (Mobile + Desktop) */}
                <div
                  aria-hidden="true"
                  className="flex absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-10 flex-col items-center gap-1.5"
                >
                  <span
                    className={`h-7 px-2 lg:h-11 lg:px-3 rounded-xl lg:rounded-2xl border-2 border-[#050608] shadow-[2px_2px_0_#050608] lg:shadow-[3px_3px_0_#050608] flex items-center justify-center font-mono-data text-[9px] lg:text-xs font-black whitespace-nowrap ${
                      isRight ? 'rotate-3' : '-rotate-3'
                    } ${theme.pinBg}`}
                  >
                    {theme.glyph}
                  </span>
                </div>

                {/* Alternating Sculptural Chapter Card */}
                <article
                  data-virus-perch={`JourneyCard-${idx + 1}`}
                  className={`border-2 p-2.5 sm:p-4 lg:p-7 space-y-1.5 sm:space-y-2 lg:space-y-3 transition-transform duration-200 hover:-translate-y-1 hover:rotate-0 ${
                    theme.card
                  } ${
                    isRight
                      ? 'col-span-5 col-start-8'
                      : 'col-span-5 col-start-1'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-1 lg:gap-2 font-mono-data text-[9px] sm:text-[10px] lg:text-xs">
                    <span className={`font-bold ${theme.accent}`}>
                      {entry.period}
                      {isOrigin ? ' · ORIGIN' : isNow ? ' · PRESENT' : ''}
                    </span>

                    {entry.artifactUrl && (
                      <a
                        href={entry.artifactUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-0.5 lg:gap-1 text-slate-300 hover:text-neo-yellow transition-colors"
                      >
                        {entry.artifactLabel || 'Artifact'}
                        <ArrowUpRight className="h-2.5 w-2.5 lg:h-3.5 lg:w-3.5" aria-hidden="true" />
                      </a>
                    )}
                  </div>

                  <h2 className="font-display text-[13px] sm:text-lg lg:text-2xl text-ink leading-tight">
                    {entry.title}
                  </h2>

                  <p className="text-[10px] sm:text-xs lg:text-[15px] leading-snug lg:leading-relaxed text-slate-300">
                    {entry.whatChanged}
                  </p>
                </article>
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}
