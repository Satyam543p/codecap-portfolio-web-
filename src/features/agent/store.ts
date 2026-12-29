import { create } from 'zustand';
import { apiAgentAdapter } from './adapters/ApiAdapter';
import type { AgentAdapter, AgentContext, ToolName } from './contract';

export type AgentStatus =
  | 'idle'
  | 'thinking'
  | 'calling'
  | 'streaming'
  | 'done'
  | 'error'
  | 'aborted';

export interface TraceStep {
  id: string;
  name: ToolName;
  args: Record<string, unknown>;
  status: 'running' | 'ok' | 'error';
  ms?: number;
  summary?: string;
}

export interface AgentMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  trace?: TraceStep[];
  sourceFrame?: string;
  error?: string;
}

interface AgentState {
  open: boolean;
  status: AgentStatus;
  sessionId: string;
  context: AgentContext;
  messages: AgentMessage[];
  lastPrompt: string | null;
  activeRequestId: number;
  abortController: AbortController | null;
  adapter: AgentAdapter;

  setOpen: (open: boolean) => void;
  setContext: (context: AgentContext) => void;
  setAdapter: (adapter: AgentAdapter) => void;
  send: (text: string, contextOverride?: Partial<AgentContext>) => Promise<void>;
  stop: () => void;
  retry: () => Promise<void>;
  reset: () => void;
}

function inferSourceFrame(trace: TraceStep[]): string | undefined {
  for (let i = trace.length - 1; i >= 0; i--) {
    const step = trace[i];
    if (!step) continue;
    if (step.name === 'getProject' || step.name === 'searchProjects') return 'work';
    if (step.name === 'getTimeline') return 'log';
    if (step.name === 'getResume') return 'contact';
    if (step.name === 'openSection' && typeof step.args.sectionId === 'string') {
      return step.args.sectionId.replace(/[()]/g, '').toLowerCase();
    }
  }
  return undefined;
}

export const useAgentStore = create<AgentState>((set, get) => ({
  open: false,
  status: 'idle',
  sessionId: `local-${Date.now()}`,
  context: { section: 'main' },
  messages: [],
  lastPrompt: null,
  activeRequestId: 0,
  abortController: null,
  adapter: apiAgentAdapter,

  setOpen: (open) => set({ open }),

  setContext: (context) => set({ context }),

  setAdapter: (adapter) => set({ adapter }),

  stop: () => {
    const { abortController, status } = get();
    if (abortController) {
      abortController.abort();
    }
    if (status === 'thinking' || status === 'calling' || status === 'streaming') {
      set({
        status: 'aborted',
        abortController: null,
      });
    }
  },

  reset: () => {
    const { abortController } = get();
    if (abortController) abortController.abort();
    set({
      status: 'idle',
      messages: [],
      lastPrompt: null,
      abortController: null,
      activeRequestId: get().activeRequestId + 1,
    });
  },

  retry: async () => {
    const { lastPrompt } = get();
    if (lastPrompt) {
      await get().send(lastPrompt);
    }
  },

  send: async (rawText, contextOverride) => {
    const text = rawText.trim();
    if (!text) return;

    // Abort any in-flight request
    const prevController = get().abortController;
    if (prevController) {
      prevController.abort();
    }

    const requestId = get().activeRequestId + 1;
    const controller = new AbortController();
    const mergedContext: AgentContext = {
      ...get().context,
      ...contextOverride,
    };

    const userMsgId = `u-${requestId}`;
    const assistantMsgId = `a-${requestId}`;

    set((state) => ({
      open: true,
      status: 'thinking',
      lastPrompt: text,
      context: mergedContext,
      activeRequestId: requestId,
      abortController: controller,
      messages: [
        ...state.messages,
        { id: userMsgId, role: 'user', text },
        { id: assistantMsgId, role: 'assistant', text: '', trace: [] },
      ],
    }));

    const isStale = () =>
      get().activeRequestId !== requestId || controller.signal.aborted;

    try {
      const stream = get().adapter.send(
        {
          text,
          context: mergedContext,
          sessionId: get().sessionId,
        },
        controller.signal
      );

      for await (const event of stream) {
        if (isStale()) break;

        if (event.type === 'thinking') {
          set({ status: 'thinking' });
        } else if (event.type === 'tool_start') {
          set((state) => ({
            status: 'calling',
            messages: state.messages.map((m) =>
              m.id === assistantMsgId
                ? {
                    ...m,
                    trace: [
                      ...(m.trace ?? []),
                      {
                        id: event.id,
                        name: event.name,
                        args: event.args,
                        status: 'running',
                      },
                    ],
                  }
                : m
            ),
          }));
        } else if (event.type === 'tool_end') {
          set((state) => ({
            messages: state.messages.map((m) => {
              if (m.id !== assistantMsgId) return m;
              const nextTrace: TraceStep[] = (m.trace ?? []).map((t) =>
                t.id === event.id
                  ? {
                      ...t,
                      status: event.ok ? 'ok' : 'error',
                      ms: event.ms,
                      summary: event.summary,
                    }
                  : t
              );
              return {
                ...m,
                trace: nextTrace,
                sourceFrame: inferSourceFrame(nextTrace),
              };
            }),
          }));
        } else if (event.type === 'token') {
          set((state) => ({
            status: 'streaming',
            messages: state.messages.map((m) =>
              m.id === assistantMsgId
                ? { ...m, text: m.text + event.text }
                : m
            ),
          }));
        } else if (event.type === 'error') {
          set((state) => ({
            status: 'error',
            abortController: null,
            messages: state.messages.map((m) =>
              m.id === assistantMsgId
                ? { ...m, error: event.message }
                : m
            ),
          }));
          return;
        } else if (event.type === 'done') {
          set({ status: 'done', abortController: null });
          return;
        }
      }

      if (!isStale() && get().status !== 'done' && get().status !== 'error') {
        set({ status: 'done', abortController: null });
      }
    } catch (err) {
      if (isStale()) return;
      const message =
        err instanceof Error ? err.message : 'Unexpected local adapter error.';
      set((state) => ({
        status: 'error',
        abortController: null,
        messages: state.messages.map((m) =>
          m.id === assistantMsgId ? { ...m, error: message } : m
        ),
      }));
    }
  },
}));
