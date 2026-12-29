import { getApiBaseUrl } from '../../../content/adapters/contentClient';
import type { AgentAdapter, AgentEvent, AgentRequest } from '../contract';
import { localAgentAdapter } from './LocalAdapter';

export class ApiAgentAdapter implements AgentAdapter {
  async *send(
    req: AgentRequest,
    signal: AbortSignal,
  ): AsyncIterable<AgentEvent> {
    const base = getApiBaseUrl();
    if (!base) {
      yield* localAgentAdapter.send(req, signal);
      return;
    }

    yield { type: 'thinking', label: 'CodeCaptain is thinking…' };

    try {
      const res = await fetch(`${base}/api/v1/agent/chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          text: req.text,
          context: req.context,
        }),
        signal,
      });

      if (res.status === 503 || res.status === 404) {
        // Backend missing OPENROUTER_API_KEY or route unavailable: fall back gracefully
        yield* localAgentAdapter.send(req, signal);
        return;
      }

      if (res.status === 429) {
        yield {
          type: 'error',
          code: 'RATE_LIMITED',
          message: 'OpenRouter rate limit reached. Please retry in a moment.',
        };
        return;
      }

      if (!res.ok) {
        yield* localAgentAdapter.send(req, signal);
        return;
      }

      const data = (await res.json()) as { reply?: string };
      const reply = data.reply?.trim();
      if (!reply) {
        yield* localAgentAdapter.send(req, signal);
        return;
      }

      yield { type: 'token', text: reply };
      yield { type: 'done' };
    } catch (err) {
      if (signal.aborted) return;
      // Network error or backend offline -> seamless local fallback
      if (err instanceof TypeError || err instanceof Error) {
        yield* localAgentAdapter.send(req, signal);
        return;
      }
      yield {
        type: 'error',
        code: 'UPSTREAM',
        message: 'Could not reach CodeCaptain upstream.',
      };
    }
  }
}

export const apiAgentAdapter = new ApiAgentAdapter();
