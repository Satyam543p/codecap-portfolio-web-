import {
  ChevronDown,
  ChevronRight,
  Loader2,
  RotateCcw,
  Send,
  Sparkles,
  Square,
  Trash2,
  X,
} from 'lucide-react';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Button } from '../../../ui';
import { useAgentStore, type AgentMessage, type TraceStep } from '../store';

export interface AgentDockProps {
  onNavigateSection: (sectionId: string) => void;
}

function TraceList({ trace }: { trace: TraceStep[] }) {
  const [expanded, setExpanded] = useState(false);
  if (trace.length === 0) return null;

  return (
    <div className="rounded-xl border-2 border-neo-cyan/40 bg-[#0D131D] px-3 py-2 font-mono-data text-[12px] shadow-[3px_3px_0_#050608]">
      <button
        type="button"
        onClick={() => setExpanded((v) => !v)}
        aria-expanded={expanded}
        className="w-full flex items-center justify-between gap-2 text-neo-cyan hover:text-ink cursor-pointer"
      >
        <span className="inline-flex items-center gap-1.5 font-bold">
          {expanded ? (
            <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
          ) : (
            <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
          )}
          <span>
            Trace ({trace.length} tool call{trace.length > 1 ? 's' : ''})
          </span>
        </span>
        <span className="text-[11px] text-ink-soft">
          {trace
            .map((t) => (t.ms !== undefined ? `${t.ms}ms` : '...'))
            .join(' + ')}
        </span>
      </button>

      {expanded && (
        <ul className="mt-2 pt-2 border-t border-neo-cyan/25 space-y-1.5 text-ink">
          {trace.map((t) => {
            const argStr = Object.values(t.args)
              .map((v) => JSON.stringify(v))
              .join(', ');
            return (
              <li key={t.id} className="flex items-center justify-between gap-2">
                <span className="truncate">
                  <span className="text-neo-yellow">{t.name}</span>({argStr}){' '}
                  <span className={t.status === 'ok' ? 'text-neo-lime' : 'text-neo-pink'}>
                    {t.status === 'ok' ? '✓' : t.status === 'error' ? '✕' : '…'}
                  </span>
                </span>
                <span className="text-ink-soft shrink-0">
                  {t.ms !== undefined ? `${t.ms}ms` : ''}
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

/** Sanitized plain-text renderer with **bold** and `code` spans (no raw HTML) */
function MessageBody({ text }: { text: string }) {
  const paragraphs = text.split('\n\n');
  return (
    <div className="space-y-2 text-[14px] leading-[1.55] text-ink whitespace-pre-wrap">
      {paragraphs.map((para, i) => (
        <p key={i}>
          {para.split(/(\*\*[^*]+\*\*|`[^`]+`)/g).map((part, j) => {
            if (part.startsWith('**') && part.endsWith('**')) {
              return (
                <strong key={j} className="font-semibold text-neo-yellow">
                  {part.slice(2, -2)}
                </strong>
              );
            }
            if (part.startsWith('`') && part.endsWith('`')) {
              return (
                <code
                  key={j}
                  className="font-mono-data text-[12px] px-1.5 py-0.5 rounded bg-[#0B0E14] text-neo-cyan border border-[#2E3444]"
                >
                  {part.slice(1, -1)}
                </code>
              );
            }
            return <span key={j}>{part}</span>;
          })}
        </p>
      ))}
    </div>
  );
}

function MessageItem({
  msg,
  onNavigateSection,
}: {
  msg: AgentMessage;
  onNavigateSection: (sectionId: string) => void;
}) {
  if (msg.role === 'user') {
    return (
      <div className="flex justify-end">
        <div className="max-w-[85%] px-3.5 py-2 rounded-2xl rounded-br-sm bg-neo-pink text-[#0B0D12] border-2 border-[#050608] shadow-[3px_3px_0_#050608] font-mono-data text-[13px] font-bold">
          {msg.text}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-2.5">
      {msg.trace && msg.trace.length > 0 && <TraceList trace={msg.trace} />}

      {msg.text && (
        <div className="p-3.5 rounded-2xl rounded-tl-sm bg-[#141923] border-2 border-[#2E3444] shadow-[4px_4px_0_#050608]">
          <MessageBody text={msg.text} />
        </div>
      )}

      {msg.error && (
        <div className="p-3 rounded-xl bg-[#1E1018] border-2 border-neo-pink font-mono-data text-[12px] text-neo-pink shadow-[3px_3px_0_#050608]">
          {msg.error}
        </div>
      )}

      {msg.sourceFrame && (
        <div>
          <button
            type="button"
            onClick={() => onNavigateSection(msg.sourceFrame!)}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#141923] border-2 border-neo-yellow/60 font-mono-data text-[11px] font-bold text-neo-yellow shadow-[2px_2px_0_#050608] hover:-translate-y-0.5 transition-transform cursor-pointer"
          >
            source: {msg.sourceFrame}() ↗
          </button>
        </div>
      )}
    </div>
  );
}

export function AgentDock({ onNavigateSection }: AgentDockProps) {
  const {
    open,
    status,
    context,
    messages,
    setOpen,
    send,
    stop,
    retry,
    reset,
  } = useAgentStore();

  const [input, setInput] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [atBottom, setAtBottom] = useState(true);

  const isBusy =
    status === 'thinking' || status === 'calling' || status === 'streaming';

  const quickChips = context.projectSlug
    ? [
        'What was hardest here?',
        'Why this stack?',
        'What did you own?',
        'Are you available?',
      ]
    : [
        'What projects did you build?',
        'Show your 2024–2026 timeline',
        'Are you available?',
        'What was hardest in Vi Sakha?',
      ];

  useEffect(() => {
    if (open) {
      inputRef.current?.focus();
    }
  }, [open]);

  useEffect(() => {
    if (atBottom && scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, status, atBottom]);

  if (!open) return null;

  const handleScroll = () => {
    const el = scrollRef.current;
    if (!el) return;
    const nearBottom = el.scrollHeight - el.scrollTop - el.clientHeight < 32;
    setAtBottom(nearBottom);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isBusy) return;
    const q = input;
    setInput('');
    void send(q);
  };

  const lastMessage = messages[messages.length - 1];
  const showThinkingBubble =
    isBusy &&
    (!lastMessage ||
      lastMessage.role === 'user' ||
      (lastMessage.role === 'assistant' && !lastMessage.text && !lastMessage.error));

  const lastAssistant = [...messages]
    .reverse()
    .find((m) => m.role === 'assistant');

  return (
    <aside
      aria-label="CodeCaptain Agent Dock"
      className="fixed inset-0 z-[60] md:inset-y-0 md:left-auto md:right-0 md:w-[400px] flex flex-col"
    >
      <div className="flex h-full flex-col bg-[#0B0E14] md:border-l-2 md:border-[#2E3444] shadow-[-8px_0_32px_rgba(0,0,0,0.6)]">
        {/* Top Colorful Accent Strip */}
        <div className="h-1.5 w-full bg-gradient-to-r from-neo-pink via-neo-yellow to-neo-cyan shrink-0" />

        {/* Header */}
        <header className="flex items-center justify-between gap-2 px-4 py-3.5 border-b-2 border-[#2E3444] bg-[#121620]">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-neo-pink text-[#0B0D12] border-2 border-[#050608] shadow-[2px_2px_0_#050608]">
              <Sparkles className="h-4 w-4" aria-hidden="true" />
            </span>
            <div className="flex items-center gap-2">
              <span className="font-display text-[18px] font-extrabold text-ink tracking-tight">
                CodeCaptain
              </span>
              <span className="px-2 py-0.5 rounded-full bg-neo-cyan text-[#0B0D12] border-2 border-[#050608] shadow-[2px_2px_0_#050608] font-mono-data text-[10px] font-extrabold">
                LIVE AI
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            {messages.length > 0 && (
              <button
                type="button"
                onClick={reset}
                aria-label="Clear conversation"
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border-2 border-[#2E3444] bg-[#141923] text-ink-soft hover:text-neo-pink hover:border-neo-pink transition-colors cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close CodeCaptain dock"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border-2 border-[#2E3444] bg-[#141923] text-ink shadow-[2px_2px_0_#050608] hover:border-neo-yellow hover:text-neo-yellow active:translate-y-0.5 transition-all cursor-pointer"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </header>

        {/* Context & Live Status Bar */}
        <div className="px-4 py-2 border-b-2 border-[#2E3444] bg-[#0E121B] font-mono-data text-[11px] flex items-center justify-between">
          <span className="text-neo-cyan truncate">
            context: {context.section}()
            {context.projectSlug ? ` › ${context.projectSlug}()` : ''}
          </span>
          <span className="inline-flex items-center gap-1.5 text-ink-soft shrink-0">
            <span
              className={`h-2 w-2 rounded-full border border-[#050608] ${
                isBusy ? 'bg-neo-yellow animate-pulse' : 'bg-neo-lime'
              }`}
              aria-hidden="true"
            />
            {status}
          </span>
        </div>

        {/* Messages */}
        <div
          ref={scrollRef}
          onScroll={handleScroll}
          className="flex-1 overflow-y-auto p-4 space-y-4 bg-grid-canvas"
        >
          {messages.length === 0 ? (
            <div className="rounded-2xl border-2 border-[#2E3444] bg-[#141923]/95 p-4 space-y-3 shadow-[4px_4px_0_#050608]">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 font-mono-data text-[11px] font-bold text-neo-yellow">
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  CODECAPTAIN // READY
                </span>
                <span className="px-2 py-0.5 rounded-full bg-[#0B0E14] border border-neo-lime/50 font-mono-data text-[10px] font-bold text-neo-lime">
                  ONLINE
                </span>
              </div>

              <p className="text-[13.5px] leading-relaxed text-ink">
                Ask anything about Satyam&apos;s projects, tech stack, IIT Ropar
                internship, or 2024–2026 engineering journey.
              </p>

              <p className="font-mono-data text-[11px] leading-relaxed text-ink-soft">
                Connected to live portfolio data — type any question or tap a
                prompt below.
              </p>
            </div>
          ) : (
            <>
              {messages.map((m) => (
                <MessageItem
                  key={m.id}
                  msg={m}
                  onNavigateSection={(id) => {
                    onNavigateSection(id);
                  }}
                />
              ))}
              {showThinkingBubble && (
                <div
                  role="status"
                  aria-live="polite"
                  className="inline-flex items-center gap-3 px-3.5 py-2.5 rounded-2xl rounded-tl-sm bg-[#141923] border-2 border-neo-yellow/45 shadow-[4px_4px_0_#050608]"
                >
                  <span className="inline-flex items-center gap-1" aria-hidden="true">
                    <span className="h-2 w-2 rounded-full bg-neo-pink animate-bounce [animation-delay:-0.3s]" />
                    <span className="h-2 w-2 rounded-full bg-neo-yellow animate-bounce [animation-delay:-0.15s]" />
                    <span className="h-2 w-2 rounded-full bg-neo-cyan animate-bounce" />
                  </span>
                  <span className="font-mono-data text-[12px] font-semibold text-ink-soft">
                    CodeCaptain is thinking…
                  </span>
                </div>
              )}
            </>
          )}
        </div>

        {/* Screen-reader polite announcement when finished */}
        <div className="sr-only" aria-live="polite">
          {status === 'done' && lastAssistant?.text ? lastAssistant.text : ''}
        </div>

        {/* Quick prompt chips + Stop/Retry */}
        <div className="px-4 py-3 border-t-2 border-[#2E3444] bg-[#10141E] space-y-2.5">
          <div className="flex flex-wrap gap-1.5">
            {quickChips.map((chip) => (
              <button
                key={chip}
                type="button"
                disabled={isBusy}
                onClick={() => void send(chip)}
                className="px-2.5 py-1 rounded-full border-2 border-[#2E3444] bg-[#141923] text-ink font-mono-data text-[11px] font-semibold shadow-[2px_2px_0_#050608] hover:border-neo-yellow hover:text-neo-yellow hover:-translate-y-0.5 active:translate-y-0.5 disabled:opacity-45 transition-all cursor-pointer"
              >
                {chip}
              </button>
            ))}
          </div>

          {(isBusy || status === 'error' || status === 'aborted') && (
            <div className="flex items-center gap-2">
              {isBusy && (
                <Button size="sm" variant="neu" onClick={stop}>
                  <Square className="h-3 w-3" aria-hidden="true" />
                  Stop
                </Button>
              )}
              {(status === 'error' || status === 'aborted') && (
                <Button size="sm" variant="neu" onClick={() => void retry()}>
                  <RotateCcw className="h-3 w-3" aria-hidden="true" />
                  Retry
                </Button>
              )}
            </div>
          )}
        </div>

        {/* Input */}
        <form
          onSubmit={handleSubmit}
          className="p-3 border-t-2 border-[#2E3444] bg-[#121620]"
        >
          <div className="flex items-center gap-2 p-1.5 rounded-xl bg-[#0B0E14] border-2 border-[#2E3444] shadow-[3px_3px_0_#050608] focus-within:border-neo-pink transition-colors">
            <span className="pl-2 font-mono-data text-xs font-extrabold text-neo-pink select-none">
              &gt;_
            </span>
            <input
              ref={inputRef}
              type="text"
              name="agent-query"
              autoComplete="off"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask anything about Satyam…"
              aria-label="Ask CodeCaptain"
              className="flex-1 bg-transparent px-1.5 py-1.5 font-mono-data text-[13px] text-ink placeholder:text-ink-soft outline-none focus:outline-none focus-visible:outline-none"
            />
            <Button
              type="submit"
              size="sm"
              variant="pink"
              disabled={!input.trim() || isBusy}
              aria-label="Send question"
            >
              {isBusy ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
              ) : (
                <Send className="h-3.5 w-3.5" aria-hidden="true" />
              )}
            </Button>
          </div>
        </form>
      </div>
    </aside>
  );
}
