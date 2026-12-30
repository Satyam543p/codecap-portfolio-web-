import { ArrowUpRight, GitCommitHorizontal } from 'lucide-react';
import { useEffect, useState } from 'react';
import {
  fetchGitHubActivity,
  type ContributionDay,
} from './adapters/githubAdapter';

const WEEKS_TO_SHOW = 24;
const DAYS_COUNT = WEEKS_TO_SHOW * 7;

function buildFallbackDays(): ContributionDay[] {
  const pattern = [0, 1, 0, 2, 1, 3, 0, 2, 4, 1, 0, 2, 1, 0];
  return Array.from({ length: DAYS_COUNT }, (_, i) => {
    const level = pattern[i % pattern.length] ?? 0;
    return {
      date: `day-${i + 1}`,
      count: level * 2,
      level,
    };
  });
}

function getBlockColor(level: number): string {
  switch (level) {
    case 1:
      return 'bg-[#166534] border-[#22C55E]/50 shadow-[0_0_6px_rgba(34,197,94,0.22)]';
    case 2:
      return 'bg-[#22C55E] border-[#4ADE80]/80 shadow-[0_0_8px_rgba(34,197,94,0.35)]';
    case 3:
      return 'bg-neo-lime border-[#D9F99D] shadow-[0_0_10px_rgba(163,230,53,0.45)]';
    case 4:
      return 'bg-neo-yellow border-[#FEF08A] shadow-[0_0_12px_rgba(250,204,21,0.55)]';
    default:
      return 'bg-[#161c28] border-[#263044]';
  }
}

interface HoveredCell {
  day: ContributionDay;
  x: number;
  y: number;
}

export function GitHubTrackerCard() {
  const [total, setTotal] = useState(112);
  const [publicRepos, setPublicRepos] = useState(28);
  const [days, setDays] = useState<ContributionDay[]>(() => buildFallbackDays());
  const [hovered, setHovered] = useState<HoveredCell | null>(null);
  const [isLive, setIsLive] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    fetchGitHubActivity('Satyam543p', controller.signal)
      .then((data) => {
        setTotal(data.totalLastYear);
        setPublicRepos(data.publicRepos);
        setDays(data.days.slice(-DAYS_COUNT));
        setIsLive(true);
      })
      .catch(() => {
        // Keep clean fallback grid if offline
      });
    return () => controller.abort();
  }, []);

  // Group into columns of 7 days (weeks)
  const weeks: ContributionDay[][] = [];
  for (let i = 0; i < days.length; i += 7) {
    weeks.push(days.slice(i, i + 7));
  }

  return (
    <div
      data-virus-perch="GitHubTracker"
      data-scroll-reveal
      className="relative z-10 overflow-hidden p-7 sm:p-8 rounded-[32px] bg-[#101820] border-2 border-neo-cyan shadow-[6px_6px_0_#22D3EE] hover:-translate-y-0.5 transition-transform duration-150 space-y-5"
    >
      {/* Subtle internal radial aura for depth */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0"
        style={{
          background:
            'radial-gradient(ellipse 55% 60% at 25% 55%, rgba(163, 230, 53, 0.06), transparent 70%), radial-gradient(ellipse 45% 55% at 80% 50%, rgba(34, 211, 238, 0.07), transparent 70%)',
        }}
      />

      {/* Header Row */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-[var(--r-control)] bg-neo-lime text-[#0B0D12] border-2 border-[#050608] shadow-[2px_2px_0_#050608] font-mono-data text-xs font-extrabold">
            <GitCommitHorizontal className="h-4 w-4" aria-hidden="true" />
            @Satyam543p
          </span>
          <span className="font-mono-data text-xs sm:text-sm font-bold text-ink tabular-nums">
            {total} contributions <span className="text-neo-cyan">·</span> {publicRepos} public repos
          </span>
          {isLive && (
            <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full border border-neo-lime/40 bg-neo-lime/10 font-mono-data text-[10px] font-bold text-neo-lime">
              <span className="h-1.5 w-1.5 rounded-full bg-neo-lime animate-pulse" aria-hidden="true" />
              LIVE
            </span>
          )}
        </div>

        <a
          href="https://github.com/Satyam543p"
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-neo-yellow/40 bg-neo-yellow/5 font-mono-data text-xs font-bold text-neo-yellow hover:bg-neo-yellow hover:text-[#0B0D12] transition-colors"
        >
          VIEW GITHUB
          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
        </a>
      </div>

      {/* 2-Column Contribution Blocks + Build Telemetry Box */}
      <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        <div className="lg:col-span-7 overflow-x-auto pb-1">
          <div
            className="relative inline-grid grid-flow-col gap-1.5 min-w-max"
            role="img"
            aria-label={`GitHub contribution tracker for Satyam543p showing ${total} contributions in the last year`}
          >
            {weeks.map((week, wIdx) => (
              <div key={wIdx} className="grid grid-rows-7 gap-1.5">
                {week.map((day, dIdx) => (
                  <button
                    key={`${wIdx}-${dIdx}`}
                    type="button"
                    onMouseEnter={(e) => {
                      const rect = e.currentTarget.getBoundingClientRect();
                      const parentRect = e.currentTarget
                        .closest('[role="img"]')
                        ?.getBoundingClientRect();
                      setHovered({
                        day,
                        x: parentRect ? rect.left - parentRect.left + rect.width / 2 : 0,
                        y: parentRect ? rect.top - parentRect.top : 0,
                      });
                    }}
                    onFocus={(e) => {
                      const rect = e.currentTarget.getBoundingClientRect();
                      const parentRect = e.currentTarget
                        .closest('[role="img"]')
                        ?.getBoundingClientRect();
                      setHovered({
                        day,
                        x: parentRect ? rect.left - parentRect.left + rect.width / 2 : 0,
                        y: parentRect ? rect.top - parentRect.top : 0,
                      });
                    }}
                    onMouseLeave={() => setHovered(null)}
                    onBlur={() => setHovered(null)}
                    aria-label={`${day.date}: ${day.count} contributions`}
                    className={`relative h-4 w-4 sm:h-[18px] sm:w-[18px] rounded-[3px] border transition-transform duration-100 hover:scale-125 hover:z-10 hover:border-white focus-visible:scale-125 focus-visible:z-10 focus-visible:border-neo-yellow cursor-crosshair ${getBlockColor(
                      day.level
                    )}`}
                  />
                ))}
              </div>
            ))}

            {hovered && (
              <div
                role="tooltip"
                style={{ left: hovered.x, top: Math.max(hovered.y - 8, 0) }}
                className="pointer-events-none fixed sm:absolute z-30 -translate-x-1/2 -translate-y-full whitespace-nowrap rounded-lg border-2 border-neo-yellow bg-[#0B0E14] px-2.5 py-1 font-mono-data text-[11px] font-bold text-ink shadow-[3px_3px_0_#050608]"
              >
                <span className="text-neo-lime">
                  {hovered.day.count} commit{hovered.day.count === 1 ? '' : 's'}
                </span>{' '}
                <span className="text-ink-soft">on {hovered.day.date}</span>
              </div>
            )}
          </div>
        </div>

        {/* Right Half: Clean Active Build Telemetry Box */}
        <div className="lg:col-span-5 rounded-2xl border-2 border-[#2E3444] bg-[#0B0E14]/95 p-4 space-y-3.5 shadow-[3px_3px_0_#050608]">
          <div className="flex items-center justify-between font-mono-data text-[11px]">
            <span className="text-neo-cyan font-bold tracking-wide">BUILD TELEMETRY</span>
            <span className="text-ink-soft">{publicRepos} REPOS · 2024–2026</span>
          </div>

          <div className="space-y-1">
            <div className="font-mono-data text-[10px] uppercase tracking-wider text-ink-soft">
              Active Focus
            </div>
            <div className="flex flex-wrap items-center gap-2 font-mono-data text-xs font-bold">
              <span className="px-2 py-0.5 rounded-md bg-[#141923] border border-neo-yellow/40 text-neo-yellow">
                GateConsole
              </span>
              <span className="px-2 py-0.5 rounded-md bg-[#141923] border border-neo-cyan/40 text-neo-cyan">
                Langchain-Lab
              </span>
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex h-2.5 w-full overflow-hidden rounded-full border border-[#050608] bg-[#141923]">
              <div className="h-full bg-neo-cyan" style={{ width: '52%' }} title="TypeScript / React" />
              <div className="h-full bg-neo-yellow" style={{ width: '30%' }} title="Python / AI" />
              <div className="h-full bg-neo-lime" style={{ width: '18%' }} title="C / Systems" />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 font-mono-data text-[10px] text-ink-soft">
              <span className="inline-flex items-center gap-1">
                <span className="h-2 w-2 rounded-full bg-neo-cyan" /> TS / MERN
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="h-2 w-2 rounded-full bg-neo-yellow" /> Python / AI
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="h-2 w-2 rounded-full bg-neo-lime" /> C / DSA
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Legend & Hover Readout */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 font-mono-data text-[11px] text-ink-soft">
        <span>
          {hovered ? (
            <span className="text-ink font-semibold">
              {hovered.day.date} —{' '}
              <span className="text-neo-lime">
                {hovered.day.count} contribution{hovered.day.count === 1 ? '' : 's'}
              </span>
            </span>
          ) : (
            `Hover any block to inspect daily commits (last ${WEEKS_TO_SHOW} weeks)`
          )}
        </span>

        <div className="flex items-center gap-1.5">
          <span>Less</span>
          {[0, 1, 2, 3, 4].map((lvl) => (
            <span
              key={lvl}
              className={`h-3 w-3 rounded-[2px] border ${getBlockColor(lvl)}`}
              aria-hidden="true"
            />
          ))}
          <span>More</span>
        </div>
      </div>
    </div>
  );
}
