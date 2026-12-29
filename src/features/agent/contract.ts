export type ToolName =
  | 'searchProjects'
  | 'getProject'
  | 'getTimeline'
  | 'openSection'
  | 'getResume';

export type AgentContext = {
  section: string;
  projectSlug?: string;
};

export type AgentRequest = {
  text: string;
  context: AgentContext;
  sessionId: string;
};

export type AgentErrorCode =
  | 'RATE_LIMITED'
  | 'TIMEOUT'
  | 'UPSTREAM'
  | 'BAD_REQUEST';

export type AgentEvent =
  | { type: 'thinking'; label: string }
  | {
      type: 'tool_start';
      id: string;
      name: ToolName;
      args: Record<string, unknown>;
    }
  | {
      type: 'tool_end';
      id: string;
      ok: boolean;
      ms: number;
      summary: string;
    }
  | { type: 'token'; text: string }
  | { type: 'done' }
  | { type: 'error'; code: AgentErrorCode; message: string };

export interface AgentAdapter {
  send(req: AgentRequest, signal: AbortSignal): AsyncIterable<AgentEvent>;
}
