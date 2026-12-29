import { beforeEach, describe, expect, it } from 'vitest';
import { LocalAdapter } from '../adapters/LocalAdapter';
import type { AgentAdapter, AgentEvent } from '../contract';
import { useAgentStore } from '../store';
import {
  getProject,
  getResume,
  getTimeline,
  openSection,
  searchProjects,
} from '../tools/localTools';

describe('localTools', () => {
  it('searchProjects returns all projects for empty query and filters by slug', () => {
    const all = searchProjects('');
    expect(all.ok).toBe(true);
    expect(all.data.length).toBe(6);
    expect(all.ms).toBeGreaterThanOrEqual(0);

    const filtered = searchProjects('sakha');
    expect(filtered.data.map((p) => p.slug)).toEqual(['vi-sakha']);
  });

  it('getProject resolves valid slugs and returns null for missing slugs', () => {
    const hit = getProject('megablog');
    expect(hit.ok).toBe(true);
    expect(hit.data?.slug).toBe('megablog');

    const miss = getProject('does-not-exist');
    expect(miss.ok).toBe(false);
    expect(miss.data).toBeNull();
  });

  it('getTimeline and getResume return verified content structures', () => {
    const tl = getTimeline();
    expect(tl.ok).toBe(true);
    expect(tl.data.length).toBe(5);

    const res = getResume();
    expect(res.ok).toBe(true);
    expect(res.data.name).toBe('Satyam Pandey');
  });

  it('openSection validates known frames', () => {
    expect(openSection('work()').ok).toBe(true);
    expect(openSection('unknown').ok).toBe(false);
  });
});

describe('LocalAdapter', () => {
  it('emits thinking, tool_start, tool_end, token, and done for project query', async () => {
    const adapter = new LocalAdapter();
    const controller = new AbortController();
    const events: AgentEvent[] = [];

    for await (const ev of adapter.send(
      {
        text: 'What was hardest in Vi Sakha?',
        context: { section: 'work' },
        sessionId: 'test-session',
      },
      controller.signal
    )) {
      events.push(ev);
    }

    expect(events[0]?.type).toBe('thinking');
    const toolStart = events.find((e) => e.type === 'tool_start');
    const toolEnd = events.find((e) => e.type === 'tool_end');
    expect(toolStart).toMatchObject({ type: 'tool_start', name: 'getProject' });
    expect(toolEnd).toMatchObject({ type: 'tool_end', ok: true });
    expect(events.some((e) => e.type === 'token')).toBe(true);
    expect(events[events.length - 1]?.type).toBe('done');
  });

  it('never guesses on unknown questions and offers contact()', async () => {
    const adapter = new LocalAdapter();
    const events: AgentEvent[] = [];
    for await (const ev of adapter.send(
      {
        text: 'What is the weather on Mars?',
        context: { section: 'main' },
        sessionId: 'test-session',
      },
      new AbortController().signal
    )) {
      events.push(ev);
    }

    const fullText = events
      .filter((e): e is Extract<AgentEvent, { type: 'token' }> => e.type === 'token')
      .map((e) => e.text)
      .join('');
    expect(fullText).toContain('not covered in the local logbook');
    expect(fullText).toContain('contact()');
  });

  it('stops emitting when AbortSignal is aborted', async () => {
    const adapter = new LocalAdapter();
    const controller = new AbortController();
    controller.abort();

    const events: AgentEvent[] = [];
    for await (const ev of adapter.send(
      {
        text: 'Show projects',
        context: { section: 'work' },
        sessionId: 'test-session',
      },
      controller.signal
    )) {
      events.push(ev);
    }
    expect(events).toHaveLength(0);
  });
});

describe('useAgentStore', () => {
  beforeEach(() => {
    useAgentStore.getState().reset();
    useAgentStore.getState().setAdapter(new LocalAdapter());
  });

  it('ignores stale events when a newer send aborts an earlier stream', async () => {
    const slowAdapter: AgentAdapter = {
      async *send(req, signal) {
        yield { type: 'thinking', label: 'slow' };
        await new Promise((r) => setTimeout(r, 30));
        if (signal.aborted) return;
        yield { type: 'token', text: `reply:${req.text}` };
        yield { type: 'done' };
      },
    };

    useAgentStore.getState().setAdapter(slowAdapter);
    const first = useAgentStore.getState().send('first');
    const second = useAgentStore.getState().send('second');
    await Promise.all([first, second]);

    const assistants = useAgentStore
      .getState()
      .messages.filter((m) => m.role === 'assistant');
    expect(assistants[0]?.text).toBe('');
    expect(assistants[1]?.text).toBe('reply:second');
    expect(useAgentStore.getState().status).toBe('done');
  });

  it('records error state when adapter emits error event', async () => {
    const errAdapter: AgentAdapter = {
      async *send() {
        yield { type: 'error', code: 'UPSTREAM', message: 'Upstream failed' };
      },
    };
    useAgentStore.getState().setAdapter(errAdapter);
    await useAgentStore.getState().send('hello');

    expect(useAgentStore.getState().status).toBe('error');
    const last = useAgentStore.getState().messages.at(-1);
    expect(last?.error).toBe('Upstream failed');
  });
});
