import { ArrowUpRight, MessageSquare } from 'lucide-react';
import { projects, type Project } from '../content';
import { Button, Chip, Sheet, Well } from '../ui';

export interface WorkSectionProps {
  onAskProject: (project: Project) => void;
  onInspectProject: (project: Project) => void;
}

function DecisionsBlock({ project }: { project: Project }) {
  return (
    <div className="space-y-3">
      <h4 className="font-mono-data text-[13px] font-medium text-ink">
        Key engineering decisions
      </h4>
      <dl className="space-y-3">
        {project.decisions.map((d, i) => (
          <div
            key={`${project.slug}-dec-${i}`}
            className="border-l-2 border-ink/30 pl-3 space-y-1 text-[15px]"
          >
            <dt className="font-semibold text-ink">
              Chose: {d.choice}
            </dt>
            <dd className="text-ink-soft">
              <span className="font-mono-data text-[13px]">Rejected:</span>{' '}
              {d.rejected}
            </dd>
            <dd className="text-ink-soft">
              <span className="font-mono-data text-[13px]">Because:</span>{' '}
              {d.why}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

function ProjectMetaFooter({
  project,
  onAskProject,
  onInspectProject,
}: {
  project: Project;
  onAskProject: (p: Project) => void;
  onInspectProject: (p: Project) => void;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-ink/18">
      <div className="flex flex-wrap items-center gap-2">
        {project.stack.map((tech) => (
          <Chip key={tech}>{tech}</Chip>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-3">
        {project.links.live && !project.links.live.startsWith('TODO:') && (
          <a
            href={project.links.live}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 font-mono-data text-[13px] text-cobalt hover:underline"
          >
            Live <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        )}
        {project.links.repo && !project.links.repo.startsWith('TODO:') && (
          <a
            href={project.links.repo}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 font-mono-data text-[13px] text-cobalt hover:underline"
          >
            Source <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        )}
        <Button size="sm" variant="ghost" onClick={() => onInspectProject(project)}>
          Inspect frame
        </Button>
        <Button size="sm" variant="neu" onClick={() => onAskProject(project)}>
          <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
          Ask agent about this
        </Button>
      </div>
    </div>
  );
}

/** Layout 1: Spread — large screenshot/media frame with margin annotations */
function SpreadProject({
  project,
  onAskProject,
  onInspectProject,
}: {
  project: Project;
  onAskProject: (p: Project) => void;
  onInspectProject: (p: Project) => void;
}) {
  const leadMedia = project.media[0];
  const hasRealMedia = leadMedia && !leadMedia.src.startsWith('TODO:');

  return (
    <Sheet className="p-6 md:p-8 space-y-6">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="font-display text-[28px] text-ink">{project.title}</h3>
        <div className="flex items-center gap-2 font-mono-data text-[13px]">
          <Chip tone="marigold">{project.status}</Chip>
          <span className="text-ink-soft">{project.period}</span>
        </div>
      </div>

      <p className="prose-measure text-ink-soft">{project.oneLiner}</p>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <Well className="p-4 min-h-[220px] flex items-center justify-center">
            {hasRealMedia ? (
              <img
                src={leadMedia.src}
                alt={leadMedia.alt}
                className="w-full h-auto rounded-[var(--r-panel)] border border-ink/20"
              />
            ) : (
              <div className="text-center font-mono-data text-[13px] text-ink-soft space-y-1">
                <p>Screenshot slot: {project.title}</p>
                <p>{leadMedia?.src ?? 'TODO: add media'}</p>
              </div>
            )}
          </Well>
        </div>
        <div className="lg:col-span-5 space-y-4">
          <div>
            <h4 className="font-mono-data text-[13px] font-medium text-ink">
              Problem
            </h4>
            <p className="mt-1 text-[15px] text-ink-soft">{project.problem}</p>
          </div>
          <div>
            <h4 className="font-mono-data text-[13px] font-medium text-ink">
              Hardest part
            </h4>
            <p className="mt-1 text-[15px] text-ink-soft">{project.hardPart}</p>
          </div>
        </div>
      </div>

      <DecisionsBlock project={project} />
      <ProjectMetaFooter
        project={project}
        onAskProject={onAskProject}
        onInspectProject={onInspectProject}
      />
    </Sheet>
  );
}

/** Layout 2: Diagram — SVG system architecture drawn from verified structure */
function DiagramProject({
  project,
  onAskProject,
  onInspectProject,
}: {
  project: Project;
  onAskProject: (p: Project) => void;
  onInspectProject: (p: Project) => void;
}) {
  return (
    <Sheet className="p-6 md:p-8 space-y-6">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="font-display text-[28px] text-ink">{project.title}</h3>
        <div className="flex items-center gap-2 font-mono-data text-[13px]">
          <Chip>{project.status}</Chip>
          <span className="text-ink-soft">{project.period}</span>
        </div>
      </div>

      <p className="prose-measure text-ink-soft">{project.oneLiner}</p>

      {/* Architecture schematic SVG */}
      <Well className="p-4 overflow-x-auto">
        <svg
          viewBox="0 0 680 120"
          className="w-full min-w-[480px] h-auto text-ink"
          role="img"
          aria-label={`${project.title} system architecture schematic`}
        >
          <rect
            x="8"
            y="24"
            width="160"
            height="64"
            rx="4"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
          />
          <text
            x="88"
            y="54"
            textAnchor="middle"
            fill="currentColor"
            fontSize="13"
            fontFamily="var(--font-mono)"
          >
            Client UI
          </text>
          <text
            x="88"
            y="72"
            textAnchor="middle"
            fill="currentColor"
            opacity="0.65"
            fontSize="11"
            fontFamily="var(--font-mono)"
          >
            React / Role: {project.role}
          </text>

          <line
            x1="168"
            y1="56"
            x2="248"
            y2="56"
            stroke="currentColor"
            strokeWidth="1.5"
          />
          <polygon points="248,56 240,51 240,61" fill="currentColor" />

          <rect
            x="248"
            y="24"
            width="180"
            height="64"
            rx="4"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
          />
          <text
            x="338"
            y="54"
            textAnchor="middle"
            fill="currentColor"
            fontSize="13"
            fontFamily="var(--font-mono)"
          >
            API &amp; Domain Layer
          </text>
          <text
            x="338"
            y="72"
            textAnchor="middle"
            fill="currentColor"
            opacity="0.65"
            fontSize="11"
            fontFamily="var(--font-mono)"
          >
            Verify disclosable modules
          </text>

          <line
            x1="428"
            y1="56"
            x2="508"
            y2="56"
            stroke="currentColor"
            strokeWidth="1.5"
          />
          <polygon points="508,56 500,51 500,61" fill="currentColor" />

          <rect
            x="508"
            y="24"
            width="160"
            height="64"
            rx="4"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
          />
          <text
            x="588"
            y="54"
            textAnchor="middle"
            fill="currentColor"
            fontSize="13"
            fontFamily="var(--font-mono)"
          >
            Persistence
          </text>
          <text
            x="588"
            y="72"
            textAnchor="middle"
            fill="currentColor"
            opacity="0.65"
            fontSize="11"
            fontFamily="var(--font-mono)"
          >
            Data &amp; Auth
          </text>
        </svg>
      </Well>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <div>
          <h4 className="font-mono-data text-[13px] font-medium text-ink">
            Problem
          </h4>
          <p className="mt-1 text-[15px] text-ink-soft">{project.problem}</p>
        </div>
        <div>
          <h4 className="font-mono-data text-[13px] font-medium text-ink">
            Hardest part
          </h4>
          <p className="mt-1 text-[15px] text-ink-soft">{project.hardPart}</p>
        </div>
      </div>

      <DecisionsBlock project={project} />
      <ProjectMetaFooter
        project={project}
        onAskProject={onAskProject}
        onInspectProject={onInspectProject}
      />
    </Sheet>
  );
}

/** Layout 3: Ledger — dense indexed table showing how content is organized */
function LedgerProject({
  project,
  onAskProject,
  onInspectProject,
}: {
  project: Project;
  onAskProject: (p: Project) => void;
  onInspectProject: (p: Project) => void;
}) {
  const rows = [
    { key: '01 · Role', val: project.role },
    { key: '02 · Period', val: project.period },
    { key: '03 · Problem', val: project.problem },
    { key: '04 · Hardest part', val: project.hardPart },
  ];

  return (
    <Sheet className="p-6 md:p-8 space-y-6">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="font-display text-[28px] text-ink">{project.title}</h3>
        <Chip tone="cobalt">{project.status}</Chip>
      </div>

      <p className="prose-measure text-ink-soft">{project.oneLiner}</p>

      <div className="overflow-x-auto border border-ink/25 rounded-[var(--r-panel)]">
        <table className="w-full border-collapse text-left text-[15px]">
          <thead>
            <tr className="bg-well border-b border-ink/25 font-mono-data text-[13px] text-ink">
              <th className="px-4 py-2.5 w-44">Index</th>
              <th className="px-4 py-2.5">Record</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.key} className="border-b border-ink/15 last:border-b-0">
                <td className="px-4 py-2.5 font-mono-data text-[13px] text-ink-soft align-top">
                  {r.key}
                </td>
                <td className="px-4 py-2.5 text-ink">{r.val}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <DecisionsBlock project={project} />
      <ProjectMetaFooter
        project={project}
        onAskProject={onAskProject}
        onInspectProject={onInspectProject}
      />
    </Sheet>
  );
}

export function WorkSection({ onAskProject, onInspectProject }: WorkSectionProps) {
  return (
    <section
      id="work"
      aria-labelledby="work-heading"
      className="border-t-[1.5px] border-ink py-16 md:py-24"
    >
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12">
        <aside className="lg:col-span-3 space-y-2">
          <div className="font-mono-data text-[13px] text-ink-soft">
            frame 02 · work()
          </div>
          <h2 id="work-heading" className="font-display text-[40px] text-ink">
            Case files
          </h2>
          <p className="text-[15px] text-ink-soft">
            Three projects, each structured around its engineering decisions.
          </p>
        </aside>

        <div className="lg:col-span-9 space-y-10">
          {projects.map((project) => {
            if (project.layout === 'spread') {
              return (
                <SpreadProject
                  key={project.slug}
                  project={project}
                  onAskProject={onAskProject}
                  onInspectProject={onInspectProject}
                />
              );
            }
            if (project.layout === 'diagram') {
              return (
                <DiagramProject
                  key={project.slug}
                  project={project}
                  onAskProject={onAskProject}
                  onInspectProject={onInspectProject}
                />
              );
            }
            return (
              <LedgerProject
                key={project.slug}
                project={project}
                onAskProject={onAskProject}
                onInspectProject={onInspectProject}
              />
            );
          })}
        </div>
      </div>
    </section>
  );
}
