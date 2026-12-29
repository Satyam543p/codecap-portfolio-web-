import {
  ArrowUpRight,
  Eye,
  MessageSquare,
  Sparkles,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { MarkdownRenderer } from '../components/ui/MarkdownRenderer';
import { ProjectVisual } from '../components/ui/ProjectVisual';
import { type Project } from '../content';
import { usePortfolioContent } from '../content/usePortfolioContent';
import { Button, Chip } from '../ui';
import { CHAT_SHAPES, type ChatShapeKey } from '../ui/chatMoodShapes';

export interface WorkPageProps {
  onInspectProject: (project: Project) => void;
  onAskProject: (project: Project) => void;
}

const FRAME_PALETTE = [
  {
    cardClass:
      'rounded-[36px] rounded-tl-md bg-[#131510] border-neo-yellow shadow-[7px_7px_0_#FFD43B]',
    accentText: 'text-neo-yellow',
    badgeBg: 'bg-neo-yellow text-[#0B0D12]',
  },
  {
    cardClass:
      'rounded-tl-[44px] rounded-br-[44px] rounded-tr-[14px] rounded-bl-[14px] bg-[#0f161d] border-neo-cyan shadow-[7px_7px_0_#22D3EE]',
    accentText: 'text-neo-cyan',
    badgeBg: 'bg-neo-cyan text-[#0B0D12]',
  },
  {
    cardClass:
      'rounded-t-[44px] rounded-b-[16px] bg-[#16111f] border-neo-purple shadow-[7px_7px_0_#A855F7]',
    accentText: 'text-neo-purple',
    badgeBg: 'bg-neo-purple text-[#FFFBEB]',
  },
  {
    cardClass:
      'rounded-[28px_28px_36px_14px] bg-[#101a14] border-neo-lime shadow-[6px_6px_0_#4ADE80]',
    accentText: 'text-neo-lime',
    badgeBg: 'bg-neo-lime text-[#0B0D12]',
  },
  {
    cardClass:
      'rounded-[34px_14px_34px_14px] bg-[#1b1017] border-neo-pink shadow-[6px_6px_0_#FF4D8D]',
    accentText: 'text-neo-pink',
    badgeBg: 'bg-neo-pink text-[#0B0D12]',
  },
] as const;

function ShapeDecorations({
  shape,
  bgClass = 'bg-[#0f131d]',
}: {
  shape?: string;
  bgClass?: string;
}) {
  if (shape === 'leaf') {
    return (
      <>
        <span
          aria-hidden="true"
          className={`absolute -top-3 left-7 h-4 w-4 rotate-45 rounded-tl-sm border-l-2 border-t-2 border-neo-pink ${bgClass}`}
        />
        <span
          aria-hidden="true"
          className={`absolute -top-3 right-9 h-4 w-4 rotate-45 rounded-tl-sm border-l-2 border-t-2 border-neo-pink ${bgClass}`}
        />
      </>
    );
  }
  if (shape === 'dino') {
    return (
      <div aria-hidden="true" className="absolute -top-3 left-10 flex gap-2">
        <span className={`h-3.5 w-3.5 rotate-45 border-l-2 border-t-2 border-neo-lime ${bgClass}`} />
        <span className={`h-3.5 w-3.5 rotate-45 border-l-2 border-t-2 border-neo-lime ${bgClass}`} />
        <span className={`h-3.5 w-3.5 rotate-45 border-l-2 border-t-2 border-neo-lime ${bgClass}`} />
      </div>
    );
  }
  if (shape === 'bubble') {
    return (
      <span
        aria-hidden="true"
        className={`absolute -bottom-2.5 left-7 h-4 w-4 rotate-45 rounded-br-sm border-r-2 border-b-2 border-neo-yellow ${bgClass}`}
      />
    );
  }
  if (shape === 'special') {
    return (
      <span
        aria-hidden="true"
        className="absolute -top-3.5 right-6 inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-neo-pink text-[#0B0D12] border-2 border-[#050608] shadow-[2px_2px_0_#FFD43B] font-mono-data text-[10px] font-black rotate-2"
      >
        ★ SPECIAL
      </span>
    );
  }
  return null;
}

function resolveFrame(project: Project, index: number) {
  const palette = FRAME_PALETTE[index % FRAME_PALETTE.length]!;
  if (project.cardShape === 'special') {
    return {
      ...palette,
      cardClass:
        'rounded-[44px_10px_44px_10px] bg-gradient-to-br from-[#231226] via-[#121622] to-[#211b0c] border-neo-pink shadow-[8px_8px_0_#FFD43B] ring-2 ring-neo-yellow/40',
      accentText: 'text-neo-pink',
      badgeBg: 'bg-neo-pink text-[#0B0D12]',
    };
  }
  if (project.cardShape && project.cardShape !== 'default') {
    const custom = CHAT_SHAPES[project.cardShape as ChatShapeKey];
    if (custom) {
      return {
        ...palette,
        cardClass: `bg-[#0f131d] ${custom.cardClass}`,
      };
    }
  }
  return palette;
}

type ProjectCategory = 'all' | 'ai' | 'full-stack' | 'frontend' | 'backend';

const CATEGORY_FILTERS: { key: ProjectCategory; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'ai', label: 'AI' },
  { key: 'full-stack', label: 'Full-Stack' },
  { key: 'frontend', label: 'Frontend' },
  { key: 'backend', label: 'Backend' },
];

function inferProjectCategories(p: Project): Set<ProjectCategory> {
  const matched = new Set<ProjectCategory>(['all']);
  if (p.category) {
    matched.add(p.category);
    return matched;
  }
  const haystack = `${p.title} ${p.oneLiner} ${p.role} ${p.stack.join(' ')}`.toLowerCase();
  if (
    haystack.includes('ai') ||
    haystack.includes('langgraph') ||
    haystack.includes('langchain') ||
    haystack.includes('llm') ||
    haystack.includes('rag') ||
    haystack.includes('agent')
  ) {
    matched.add('ai');
  }
  const hasFrontend =
    haystack.includes('react') ||
    haystack.includes('tailwind') ||
    haystack.includes('next') ||
    haystack.includes('vite') ||
    haystack.includes('ui');
  const hasBackend =
    haystack.includes('node') ||
    haystack.includes('express') ||
    haystack.includes('fastapi') ||
    haystack.includes('mongo') ||
    haystack.includes('postgres') ||
    haystack.includes('appwrite') ||
    haystack.includes('python') ||
    haystack.includes('api');

  if (haystack.includes('full-stack') || haystack.includes('mern') || (hasFrontend && hasBackend)) {
    matched.add('full-stack');
  }
  if (hasFrontend) matched.add('frontend');
  if (hasBackend) matched.add('backend');
  return matched;
}

export function WorkPage({ onInspectProject, onAskProject }: WorkPageProps) {
  const { projects } = usePortfolioContent();

  const [statusFilter, setStatusFilter] = useState<'all' | 'featured' | 'live' | 'in-progress'>('all');
  const [categoryFilter, setCategoryFilter] = useState<ProjectCategory>('all');
  const [showAllWall, setShowAllWall] = useState(false);

  const filteredProjects = useMemo(() => {
    return projects.filter((p) => {
      if (statusFilter === 'featured' && !p.featuredOnHome) return false;
      if (statusFilter === 'live' && p.status !== 'live') return false;
      if (statusFilter === 'in-progress' && p.status !== 'in-progress') return false;
      if (categoryFilter !== 'all' && !inferProjectCategories(p).has(categoryFilter)) return false;
      return true;
    });
  }, [projects, statusFilter, categoryFilter]);

  const visibleProjects = showAllWall ? filteredProjects : filteredProjects.slice(0, 6);

  return (
    <div className="space-y-12 pb-10">
      {/* Exhibition Header + Filter Strip */}
      <header className="space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-2.5">
            <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-neo-pink text-[#0B0D12] border-2 border-[#050608] shadow-[3px_3px_0_#050608] font-mono-data text-xs font-black -rotate-1">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              02 // WORK ARCHIVE ({projects.length})
            </span>
            <h1 className="font-display text-[clamp(32px,4.6vw,52px)] leading-[1.06] text-ink">
              Work &amp;{' '}
              <span className="inline-block px-3 py-0.5 rounded-2xl bg-neo-yellow text-[#0B0D12] border-2 border-[#050608] shadow-[4px_4px_0_#050608] rotate-1">
                Case Files.
              </span>
            </h1>
          </div>
        </div>

        {/* Filter Bar */}
        <div className="flex flex-col gap-1.5 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-3 rounded-2xl border-2 border-[#2E3444] bg-[#0f131d] px-2.5 sm:px-4 py-2 sm:py-3">
          <div className="flex flex-wrap items-center gap-1 sm:gap-1.5" role="group" aria-label="Filter by status">
            {(
              [
                ['all', `All (${projects.length})`],
                ['featured', 'Featured'],
                ['live', 'Live'],
                ['in-progress', 'In Progress'],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                aria-pressed={statusFilter === key}
                onClick={() => setStatusFilter(key)}
                className={`px-2 sm:px-3 py-0.5 sm:py-1 rounded-full border-2 font-mono-data text-[9.5px] sm:text-[11px] font-bold cursor-pointer transition-all whitespace-nowrap ${
                  statusFilter === key
                    ? 'bg-neo-yellow text-[#0B0D12] border-[#050608] shadow-[2px_2px_0_#050608]'
                    : 'bg-[#080B10] text-slate-300 border-[#2E3444] hover:border-neo-cyan'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-1 sm:gap-1.5" role="group" aria-label="Filter by category">
            {CATEGORY_FILTERS.map((cat) => (
              <button
                key={cat.key}
                type="button"
                aria-pressed={categoryFilter === cat.key}
                onClick={() => setCategoryFilter(cat.key)}
                className={`px-2 sm:px-3 py-0.5 sm:py-1 rounded-full border-2 font-mono-data text-[9.5px] sm:text-[11px] font-bold cursor-pointer transition-all whitespace-nowrap ${
                  categoryFilter === cat.key
                    ? 'bg-neo-cyan text-[#0B0D12] border-[#050608] shadow-[2px_2px_0_#050608]'
                    : 'bg-[#080B10] border-[#2E3444] text-slate-300 hover:border-neo-cyan hover:text-ink'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>
      </header>

      {filteredProjects.length === 0 ? (
        <div className="rounded-3xl border-2 border-dashed border-[#2E3444] bg-[#0f131d] p-10 text-center space-y-3">
          <p className="font-mono-data text-sm text-slate-300">
            No projects match that filter combination.
          </p>
          <Button
            type="button"
            size="sm"
            variant="yellow"
            onClick={() => {
              setStatusFilter('all');
              setCategoryFilter('all');
            }}
          >
            Reset Filters
          </Button>
        </div>
      ) : (
        <section aria-label="All project specimens" className="space-y-8">
          <div className="grid grid-cols-2 gap-3 sm:gap-6 md:gap-8 lg:grid-cols-3 md:items-stretch">
            {visibleProjects.map((project, idx) => {
              const frame = resolveFrame(project, idx);
              const num = idx + 1 < 10 ? `0${idx + 1}` : `${idx + 1}`;
              const tilt = idx % 2 === 0 ? 'lg:-rotate-[0.7deg]' : 'lg:rotate-[0.7deg]';
              const firstDecision = project.decisions[0];

              return (
                <article
                  key={project.slug}
                  data-scroll-reveal
                  data-virus-perch={idx === 0 ? 'SpotlightCase' : undefined}
                  className={`relative flex h-full flex-col justify-between border-2 p-2.5 sm:p-5 md:p-6 space-y-2.5 sm:space-y-4 transition-transform duration-200 hover:-translate-y-1.5 hover:rotate-0 ${
                    frame.cardClass
                  } ${tilt} ${idx % 3 === 1 ? 'lg:translate-y-4' : ''}`}
                >
                  <ShapeDecorations shape={project.cardShape} />

                  <div className="space-y-2 sm:space-y-3 min-w-0">
                    <div className="flex flex-wrap items-center justify-between gap-1 sm:gap-2">
                      <span
                        className={`px-2 sm:px-2.5 py-0.5 rounded-full border border-[#050608] font-mono-data text-[8px] sm:text-[10px] font-black truncate max-w-full ${frame.badgeBg}`}
                      >
                        {project.eyebrow || `CASE ${num}`}
                      </span>
                      <span className="font-mono-data text-[9px] sm:text-[11px] text-slate-400">
                        {project.period}
                      </span>
                    </div>

                    <div>
                      <h2 className="font-display text-sm sm:text-xl md:text-2xl text-ink leading-tight">
                        {project.title}
                      </h2>
                      <p className="font-mono-data text-[9px] sm:text-[11px] text-slate-400 mt-0.5 line-clamp-1">
                        {project.role}
                      </p>
                    </div>

                    <ProjectVisual project={project} compactMobile />

                    <p className="text-[11px] sm:text-sm text-slate-300 leading-snug sm:leading-relaxed line-clamp-3 sm:line-clamp-none">
                      {project.oneLiner}
                    </p>

                    {project.description && (
                      <div className="hidden sm:block rounded-xl border border-[#2E3444]/80 bg-[#080B10]/70 p-3 text-xs text-slate-300 leading-relaxed max-h-40 overflow-y-auto [&>div]:space-y-2 [&>div]:text-xs [&>div]:leading-relaxed">
                        <MarkdownRenderer markdown={project.description} />
                      </div>
                    )}

                    {firstDecision && (
                      <div className="hidden sm:block rounded-xl border border-[#2E3444] bg-[#080B10]/90 px-3 py-2 font-mono-data text-[11px]">
                        <span className={`font-bold ${frame.accentText}`}>Decision: </span>
                        <span className="text-slate-300">{firstDecision.choice}</span>
                      </div>
                    )}
                  </div>

                  <div className="space-y-2 sm:space-y-3 pt-2 sm:pt-3 border-t border-white/10 min-w-0">
                    <div className="flex flex-wrap gap-1 sm:gap-1.5">
                      {project.stack.map((tech, tIdx) => (
                        <span
                          key={tech}
                          className={tIdx >= 2 ? 'hidden sm:inline-flex' : 'inline-flex'}
                        >
                          <Chip className="!px-1.5 !py-0.5 !text-[9px] sm:!px-2.5 sm:!py-1 sm:!text-[11px]">
                            {tech}
                          </Chip>
                        </span>
                      ))}
                    </div>

                    <div className="grid grid-cols-2 gap-1.5 sm:flex sm:flex-wrap sm:items-center sm:gap-2">
                      {project.links.live && (
                        <a
                          href={project.links.live}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center justify-center gap-1 px-2 sm:px-2.5 py-1 rounded-full bg-neo-lime text-[#0B0D12] border border-[#050608] font-mono-data text-[10px] sm:text-[11px] font-extrabold"
                        >
                          Live <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                        </a>
                      )}
                      {project.links.repo && (
                        <a
                          href={project.links.repo}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center justify-center gap-1 px-2 sm:px-2.5 py-1 rounded-full bg-[#080B10] border border-[#2E3444] font-mono-data text-[10px] sm:text-[11px] font-bold text-ink hover:border-neo-yellow"
                        >
                          GitHub <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                        </a>
                      )}
                      <Button
                        size="sm"
                        variant="yellow"
                        className="!px-2 !py-1 !text-[10px] !justify-center sm:!px-3 sm:!py-1.5 sm:!text-xs"
                        onClick={() => onInspectProject(project)}
                      >
                        <Eye className="h-3 w-3 sm:h-3.5 sm:w-3.5" aria-hidden="true" />
                        Inspect
                      </Button>
                      <Button
                        size="sm"
                        variant="pink"
                        className="!px-2 !py-1 !text-[10px] !justify-center sm:!px-3 sm:!py-1.5 sm:!text-xs"
                        onClick={() => onAskProject(project)}
                      >
                        <MessageSquare className="h-3 w-3 sm:h-3.5 sm:w-3.5" aria-hidden="true" />
                        Ask
                      </Button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          {filteredProjects.length > 6 && (
            <div className="flex justify-center pt-4">
              <Button
                type="button"
                size="sm"
                variant="neu"
                onClick={() => setShowAllWall((v) => !v)}
              >
                {showAllWall
                  ? 'Show Fewer Cards'
                  : `Show All ${filteredProjects.length} Projects`}
              </Button>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
