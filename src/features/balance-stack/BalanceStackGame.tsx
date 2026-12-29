import { Pause, Play, RotateCcw } from 'lucide-react';
import {
  useCallback,
  useEffect,
  useReducer,
  useRef,
  type KeyboardEvent,
} from 'react';
import { gsap, registerGsap, useGSAP } from '../../lib/gsap';
import { readStorage, writeStorage } from '../../lib/storage';
import { Button, Chip, Sheet, Well } from '../../ui';
import {
  ANGLE_UNLOCK_MS,
  createInitialState,
  getMultiplier,
  MAX_CAPACITY,
  RUN_DURATION_MS,
  type Closer,
} from './engine';
import { gameReducer, type GameAction } from './reducer';

registerGsap();

const BEST_SCORE_KEY = 'cap-balance-best';
const CLOSERS: readonly Closer[] = [')', ']', '}', '>'];

function loadBestScore(): number {
  const raw = readStorage(BEST_SCORE_KEY);
  const parsed = raw ? Number.parseInt(raw, 10) : 0;
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
}

export function BalanceStackGame() {
  const containerRef = useRef<HTMLDivElement>(null);
  const stackListRef = useRef<HTMLUListElement>(null);

  const [state, dispatch] = useReducer(
    (s: ReturnType<typeof createInitialState>, a: GameAction) =>
      gameReducer(s, a, { rng: Math.random }),
    undefined,
    () => createInitialState(loadBestScore())
  );

  // Persist best score
  useEffect(() => {
    if (state.bestScore > 0) {
      writeStorage(BEST_SCORE_KEY, String(state.bestScore));
    }
  }, [state.bestScore]);

  // Game tick loop
  useEffect(() => {
    if (state.status !== 'playing') return;
    let last = performance.now();
    const id = window.setInterval(() => {
      const now = performance.now();
      const dtMs = now - last;
      last = now;
      dispatch({ type: 'TICK', dtMs });
    }, 50);
    return () => window.clearInterval(id);
  }, [state.status]);

  // Auto-pause when tab is hidden
  useEffect(() => {
    const onVisibility = () => {
      if (document.hidden && state.status === 'playing') {
        dispatch({ type: 'PAUSE' });
      }
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, [state.status]);

  // Auto-pause when game leaves the viewport
  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry && !entry.isIntersecting && state.status === 'playing') {
          dispatch({ type: 'PAUSE' });
        }
      },
      { threshold: 0.1 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [state.status]);

  // Snappy GSAP animation for newly pushed stack frames (respects prefers-reduced-motion)
  const topFrameId = state.stack[state.stack.length - 1]?.id;
  useGSAP(
    () => {
      if (!topFrameId || !stackListRef.current) return;
      const topEl = stackListRef.current.querySelector(
        `[data-frame-id="${topFrameId}"]`
      );
      if (!topEl) return;

      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.fromTo(
          topEl,
          { y: -10, opacity: 0.2 },
          { y: 0, opacity: 1, duration: 0.16, ease: 'back.out(1.4)' }
        );
      });
    },
    { scope: containerRef, dependencies: [topFrameId] }
  );

  const handleCloser = useCallback((closer: Closer) => {
    dispatch({ type: 'PRESS_CLOSER', closer });
  }, []);

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === ' ') {
      e.preventDefault();
      if (state.status === 'idle' || state.status === 'ended') {
        dispatch({ type: 'START' });
      }
      return;
    }

    if (e.key.toLowerCase() === 'p') {
      e.preventDefault();
      if (state.status === 'playing') dispatch({ type: 'PAUSE' });
      else if (state.status === 'paused') dispatch({ type: 'RESUME' });
      return;
    }

    if (
      e.key === ')' ||
      e.key === ']' ||
      e.key === '}' ||
      e.key === '>'
    ) {
      e.preventDefault();
      handleCloser(e.key);
    }
  };

  const remainingSec = Math.max(
    0,
    Math.ceil((RUN_DURATION_MS - state.elapsedMs) / 1000)
  );
  const multiplier = getMultiplier(state.streak);
  const angleUnlocked = state.elapsedMs >= ANGLE_UNLOCK_MS;

  return (
    <div
      ref={containerRef}
      tabIndex={0}
      onKeyDown={handleKeyDown}
      aria-label="Balance the Stack mini-game. Focus and press Space to start, P to pause, and closer keys ) ] } >."
      className="focus-visible:outline-2 focus-visible:outline-cobalt focus-visible:outline-offset-4 rounded-[var(--r-panel)]"
    >
      <Sheet className="p-5 md:p-8 space-y-5">
        {/* HUD */}
        <div className="flex flex-wrap items-center justify-between gap-3 font-mono-data text-[13px] tabular-nums">
          <div className="flex flex-wrap items-center gap-2">
            <Chip tone="marigold">Score: {state.score}</Chip>
            <Chip>{multiplier}x · streak {state.streak}</Chip>
            <Chip>Best: {state.bestScore}</Chip>
          </div>
          <div className="flex items-center gap-3 text-ink-soft">
            <span>
              Depth {state.stack.length}/{MAX_CAPACITY}
            </span>
            <span className="text-ink font-medium">{remainingSec}s</span>
          </div>
        </div>

        {/* Visual LIFO Stack Well */}
        <Well className="p-4 min-h-[260px] flex flex-col justify-between gap-4">
          {state.status === 'idle' && (
            <div className="my-auto text-center space-y-3 font-mono-data text-[13px] text-ink-soft">
              <p className="text-ink">
                Match the top opener before the stack overflows 8 frames.
              </p>
              <p>
                Keys: <code>)</code> <code>]</code> <code>{'}'}</code>{' '}
                (and <code>&gt;</code> at 30s) · <code>Space</code> start ·{' '}
                <code>P</code> pause
              </p>
            </div>
          )}

          {state.status !== 'idle' && (
            <ul
              ref={stackListRef}
              aria-label="Active bracket stack"
              className="flex flex-col-reverse gap-1.5 mt-auto"
            >
              {state.stack.map((frame, index) => {
                const isTop = index === state.stack.length - 1;
                return (
                  <li
                    key={frame.id}
                    data-frame-id={frame.id}
                    className={`flex items-center justify-between px-3 py-1.5 rounded-[var(--r-panel)] font-mono-data text-sm border ${
                      isTop
                        ? 'bg-marigold text-on-marigold border-[1.5px] border-ink font-medium'
                        : 'bg-sheet text-ink border-ink/30'
                    }`}
                  >
                    <span>{frame.opener}</span>
                    <span className="text-[11px] opacity-75">
                      {isTop ? 'TOP' : `frame ${index + 1}`}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}

          {state.status === 'ended' && (
            <div className="border-t border-ink/20 pt-3 text-center space-y-1 font-mono-data text-[13px]">
              <p className="text-coral font-medium">
                {state.endReason === 'overflow'
                  ? 'Stack overflow (depth > 8).'
                  : '60s run complete.'}
              </p>
              <p className="text-ink">
                You just used a LIFO stack. So does this site&apos;s navigation.
              </p>
            </div>
          )}
        </Well>

        {/* Neumorphic Touch Keys + Transport Controls */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div
            role="group"
            aria-label="Bracket closer keys"
            className="grid grid-cols-4 gap-2.5 flex-1 min-w-[220px] max-w-xs"
          >
            {CLOSERS.map((closer) => {
              const isAngle = closer === '>';
              const locked = isAngle && !angleUnlocked && state.status === 'playing';
              return (
                <Button
                  key={closer}
                  variant="neu"
                  disabled={state.status !== 'playing' || locked}
                  onClick={() => handleCloser(closer)}
                  aria-label={`Close ${closer}${locked ? ' (unlocks at 30s)' : ''}`}
                  className="text-base font-semibold min-h-[48px]"
                >
                  {closer}
                </Button>
              );
            })}
          </div>

          <div className="flex items-center gap-2.5">
            {(state.status === 'idle' || state.status === 'ended') && (
              <Button
                variant="cobalt"
                onClick={() => dispatch({ type: 'START' })}
              >
                <Play className="h-4 w-4" aria-hidden="true" />
                {state.status === 'ended' ? 'Play again' : 'Start'}
              </Button>
            )}

            {state.status === 'playing' && (
              <Button
                variant="neu"
                onClick={() => dispatch({ type: 'PAUSE' })}
              >
                <Pause className="h-4 w-4" aria-hidden="true" />
                Pause
              </Button>
            )}

            {state.status === 'paused' && (
              <Button
                variant="cobalt"
                onClick={() => dispatch({ type: 'RESUME' })}
              >
                <Play className="h-4 w-4" aria-hidden="true" />
                Resume
              </Button>
            )}

            {state.status !== 'idle' && (
              <Button
                variant="ghost"
                onClick={() => dispatch({ type: 'RESET' })}
                aria-label="Reset game"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
              </Button>
            )}
          </div>
        </div>
      </Sheet>
    </div>
  );
}
