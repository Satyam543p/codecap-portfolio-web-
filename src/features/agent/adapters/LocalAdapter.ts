import type { Project } from '../../../content';
import type { AgentAdapter, AgentEvent, AgentRequest } from '../contract';
import {
  getProject,
  getResume,
  getTimeline,
  openSection,
  searchProjects,
} from '../tools/localTools';

function formatProjectAnswer(project: Project, query: string): string {
  const q = query.toLowerCase();
  if (q.includes('hard') || q.includes('problem') || q.includes('challenge')) {
    return [
      `**${project.title}** (${project.role}, ${project.period})`,
      `Problem: ${project.problem}`,
      `Hardest part: ${project.hardPart}`,
    ].join('\n\n');
  }

  if (q.includes('stack') || q.includes('why') || q.includes('decision')) {
    const decisions = project.decisions
      .map((d, i) => `${i + 1}. Chose ${d.choice} (rejected ${d.rejected}) — ${d.why}`)
      .join('\n');
    return [
      `**${project.title}** — Stack: ${project.stack.join(', ')}`,
      decisions,
    ].join('\n\n');
  }

  if (q.includes('own') || q.includes('role')) {
    return `**${project.title}** — Role: ${project.role} (${project.period}).\n\n${project.oneLiner}`;
  }

  return [
    `**${project.title}** (${project.status} · ${project.period})`,
    project.oneLiner,
    `Stack: ${project.stack.join(', ')}`,
    `Hardest part: ${project.hardPart}`,
  ].join('\n\n');
}

function detectProjectSlug(text: string, fallbackSlug?: string): string | undefined {
  const q = text.toLowerCase();
  if (q.includes('megablog') || q.includes('mega blog')) return 'megablog';
  if (q.includes('sakha') || q.includes('iit ropar')) return 'vi-sakha';
  if (q.includes('codeforgate') || q.includes('gate')) return 'codeforgate';
  return fallbackSlug;
}

export class LocalAdapter implements AgentAdapter {
  async *send(req: AgentRequest, signal: AbortSignal): AsyncIterable<AgentEvent> {
    const text = req.text.trim();
    if (!text) {
      yield {
        type: 'error',
        code: 'BAD_REQUEST',
        message: 'Enter a question for CodeCaptain first.',
      };
      return;
    }

    if (signal.aborted) return;

    const q = text.toLowerCase();
    yield { type: 'thinking', label: 'Matching local logbook tools' };

    if (signal.aborted) return;

    let responseText = '';
    let step = 0;
    const nextId = () => `tool-${++step}`;

    const matchedSlug = detectProjectSlug(q, req.context.projectSlug);

    if (
      matchedSlug &&
      (q.includes('megablog') ||
        q.includes('sakha') ||
        q.includes('codeforgate') ||
        q.includes('hard') ||
        q.includes('stack') ||
        q.includes('decision') ||
        q.includes('own') ||
        q.includes('project') ||
        q.includes('about this'))
    ) {
      const id = nextId();
      yield {
        type: 'tool_start',
        id,
        name: 'getProject',
        args: { slug: matchedSlug },
      };
      const res = getProject(matchedSlug);
      yield {
        type: 'tool_end',
        id,
        ok: res.ok,
        ms: res.ms,
        summary: res.summary,
      };
      responseText = res.data
        ? formatProjectAnswer(res.data, q)
        : `Project "${matchedSlug}" is not in the logbook.`;
    } else if (
      q.includes('project') ||
      q.includes('work') ||
      q.includes('build') ||
      q.includes('built')
    ) {
      const id = nextId();
      yield {
        type: 'tool_start',
        id,
        name: 'searchProjects',
        args: { query: '' },
      };
      const res = searchProjects('');
      yield {
        type: 'tool_end',
        id,
        ok: res.ok,
        ms: res.ms,
        summary: res.summary,
      };
      const lines = res.data.map(
        (p) => `- **${p.title}** (${p.layout} layout): ${p.oneLiner}`
      );
      responseText = `Case files in \`work()\`:\n\n${lines.join('\n')}`;
    } else if (
      q.includes('timeline') ||
      q.includes('log') ||
      q.includes('nptel') ||
      q.includes('intern') ||
      q.includes('history') ||
      q.includes('chronology')
    ) {
      const id = nextId();
      yield { type: 'tool_start', id, name: 'getTimeline', args: {} };
      const res = getTimeline();
      yield {
        type: 'tool_end',
        id,
        ok: res.ok,
        ms: res.ms,
        summary: res.summary,
      };
      const lines = res.data.map(
        (t) => `- **${t.title}** (${t.period}): ${t.whatChanged}`
      );
      responseText = `Chronology in \`log()\`:\n\n${lines.join('\n')}`;
    } else if (
      q.includes('availab') ||
      q.includes('resume') ||
      q.includes('résumé') ||
      q.includes('contact') ||
      q.includes('email') ||
      q.includes('hire') ||
      q.includes('grad')
    ) {
      const id = nextId();
      yield { type: 'tool_start', id, name: 'getResume', args: {} };
      const res = getResume();
      yield {
        type: 'tool_end',
        id,
        ok: res.ok,
        ms: res.ms,
        summary: res.summary,
      };
      const p = res.data;
      responseText = [
        `**${p.name}** — ${p.roleLine}`,
        `Availability: ${p.availability} (B.Tech CSE, ${p.gradYear})`,
        `Current focus: ${p.currentFocus}`,
        `Email: ${p.email} · Résumé: ${p.resumeUrl}`,
      ].join('\n\n');
    } else if (
      q.includes('open ') ||
      q.includes('jump ') ||
      q.includes('go to ')
    ) {
      const target = q.replace(/^(open|jump|go to)\s+/i, '').trim();
      const id = nextId();
      yield {
        type: 'tool_start',
        id,
        name: 'openSection',
        args: { sectionId: target },
      };
      const res = openSection(target);
      yield {
        type: 'tool_end',
        id,
        ok: res.ok,
        ms: res.ms,
        summary: res.summary,
      };
      responseText = res.data
        ? `Target frame resolved: \`${res.data.sectionId}()\`. Use the source chip below to scroll there.`
        : `Could not find section "${target}". Available frames: main(), work(), log(), play(), contact().`;
    } else {
      responseText =
        'That question is not covered in the local logbook. Ask about MegaBlog, Vi Sakha, CodeForGate, the 2024–2026 chronology, or availability — or reach out directly in `contact()`.';
    }

    if (signal.aborted) return;

    // Emit response in deterministic word-group chunks
    const words = responseText.split(/(\s+)/);
    for (let i = 0; i < words.length; i += 4) {
      if (signal.aborted) return;
      const chunk = words.slice(i, i + 4).join('');
      if (chunk) {
        yield { type: 'token', text: chunk };
      }
    }

    if (!signal.aborted) {
      yield { type: 'done' };
    }
  }
}

export const localAgentAdapter = new LocalAdapter();
