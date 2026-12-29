import { profile, projects, timeline, type Project, type TimelineEntry } from '../../../content';

export interface ToolResult<T = unknown> {
  ok: boolean;
  ms: number;
  summary: string;
  sourceFrame: string;
  data: T;
}

function measure<T>(fn: () => { ok: boolean; summary: string; sourceFrame: string; data: T }): ToolResult<T> {
  const start = performance.now();
  const res = fn();
  const ms = Math.max(0, Math.round((performance.now() - start) * 100) / 100);
  return { ...res, ms };
}

export function searchProjects(query: string): ToolResult<Project[]> {
  return measure(() => {
    const q = query.trim().toLowerCase();
    const matches = q
      ? projects.filter(
          (p) =>
            p.slug.toLowerCase().includes(q) ||
            p.title.toLowerCase().includes(q) ||
            p.oneLiner.toLowerCase().includes(q) ||
            p.problem.toLowerCase().includes(q) ||
            p.stack.some((s) => s.toLowerCase().includes(q))
        )
      : projects;

    return {
      ok: true,
      summary: `Found ${matches.length} project(s)`,
      sourceFrame: 'work',
      data: matches,
    };
  });
}

export function getProject(slug: string): ToolResult<Project | null> {
  return measure(() => {
    const found =
      projects.find((p) => p.slug.toLowerCase() === slug.toLowerCase()) ?? null;
    return {
      ok: found !== null,
      summary: found ? `Loaded ${found.title}` : `No project "${slug}"`,
      sourceFrame: 'work',
      data: found,
    };
  });
}

export function getTimeline(): ToolResult<TimelineEntry[]> {
  return measure(() => ({
    ok: true,
    summary: `Loaded ${timeline.length} chronology entries`,
    sourceFrame: 'log',
    data: timeline,
  }));
}

export function getResume(): ToolResult<typeof profile> {
  return measure(() => ({
    ok: true,
    summary: 'Loaded profile, availability & résumé links',
    sourceFrame: 'contact',
    data: profile,
  }));
}

const VALID_SECTIONS = new Set(['main', 'work', 'log', 'play', 'contact']);

export function openSection(sectionId: string): ToolResult<{ sectionId: string } | null> {
  return measure(() => {
    const normalized = sectionId.replace(/[()]/g, '').trim().toLowerCase();
    if (!VALID_SECTIONS.has(normalized)) {
      return {
        ok: false,
        summary: `Unknown section "${sectionId}"`,
        sourceFrame: 'main',
        data: null,
      };
    }
    return {
      ok: true,
      summary: `Resolved frame ${normalized}()`,
      sourceFrame: normalized,
      data: { sectionId: normalized },
    };
  });
}
