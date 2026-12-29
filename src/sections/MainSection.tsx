import { ArrowUpRight, MessageSquare } from 'lucide-react';
import { profile } from '../content';
import { Button } from '../ui';

const BUILD_DATE = new Date().toISOString().slice(0, 10);

export interface MainSectionProps {
  onAskAgent: (prompt?: string) => void;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
}

export function MainSection({
  onAskAgent,
  theme,
  onToggleTheme,
}: MainSectionProps) {
  const resumeHref = profile.resumeUrl.startsWith('TODO:')
    ? '#contact'
    : profile.resumeUrl;

  return (
    <section
      id="main"
      aria-labelledby="main-heading"
      className="pt-8 pb-16 md:pt-12 md:pb-24"
    >
      {/* Top quiet utility bar: Résumé link + theme toggle */}
      <div className="flex items-center justify-between gap-4 pb-10">
        <span className="font-mono-data text-[13px] text-ink-soft">
          frame 01 · main()
        </span>
        <div className="flex items-center gap-4">
          <a
            href={resumeHref}
            className="inline-flex items-center gap-1 font-mono-data text-[13px] text-ink hover:text-cobalt underline underline-offset-4"
          >
            Résumé
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
          <Button
            size="sm"
            variant="neu"
            onClick={onToggleTheme}
            aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} theme`}
          >
            {theme === 'light' ? 'Dark' : 'Light'}
          </Button>
        </div>
      </div>

      {/* Asymmetric 12-column grid */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12">
        {/* 3-column margin rail */}
        <aside className="lg:col-span-3 space-y-4 font-mono-data text-[13px] text-ink-soft">
          <div>
            <div className="text-ink font-medium">Currently</div>
            <p className="mt-1">{profile.currentFocus}</p>
          </div>
          <div>
            <div className="text-ink font-medium">Log updated</div>
            <time dateTime={BUILD_DATE} className="mt-1 block">
              {BUILD_DATE}
            </time>
          </div>
        </aside>

        {/* 9-column body */}
        <div className="lg:col-span-9 space-y-6">
          <h1
            id="main-heading"
            className="font-display text-[clamp(48px,8vw,104px)] text-ink"
          >
            {profile.name}
          </h1>

          <p className="prose-measure text-[21px] leading-[1.45] text-ink">
            {profile.oneLiner}
          </p>

          <p className="flex items-center gap-2.5 font-mono-data text-[15px] text-ink-soft">
            <span
              className="inline-block h-2.5 w-2.5 bg-marigold border border-ink shrink-0"
              aria-hidden="true"
            />
            <span>
              {profile.availability} · B.Tech CSE, {profile.gradYear}
            </span>
          </p>

          <div className="flex flex-wrap items-center gap-4 pt-2">
            <a
              href="#work"
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] bg-cobalt text-on-cobalt border-[1.5px] border-ink rounded-[var(--r-control)] shadow-[var(--shadow-hard)] font-mono-data text-sm font-medium transition-[transform,box-shadow] duration-100 hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[var(--shadow-hard-hover)] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none"
            >
              See the work
            </a>
            <Button
              variant="neu"
              onClick={() => onAskAgent()}
            >
              <MessageSquare className="h-4 w-4" aria-hidden="true" />
              Ask my agent
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
