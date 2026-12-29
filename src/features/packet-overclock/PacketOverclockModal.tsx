import * as Dialog from '@radix-ui/react-dialog';
import { Pause, Play, RotateCcw, Volume2, VolumeX, X, Zap } from 'lucide-react';
import { useEffect, useReducer, useState, type KeyboardEvent } from 'react';
import { readStorage, writeStorage } from '../../lib/storage';
import { Button, Chip, Sheet, Well } from '../../ui';
import {
  CAPTURE_MAX_Y,
  CAPTURE_MIN_Y,
  createInitialOverclockState,
  getDeveloperRank,
  getOverclockMultiplier,
  MAX_INTEGRITY,
  overclockReducer,
  type LaneIndex,
  type OverclockAction,
} from './packetEngine';

const OVERCLOCK_BEST_KEY = 'cap-packet-overclock-best';

function playSynthHit(freq: number) {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(freq * 1.4, ctx.currentTime + 0.06);
    gain.gain.setValueAtTime(0.05, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.06);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.06);
  } catch {
    // Ignore audio errors
  }
}

export interface PacketOverclockModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const LANE_KEYS = ['A / ←', 'S / ↓', 'D / →'] as const;

export function PacketOverclockModal({
  open,
  onOpenChange,
}: PacketOverclockModalProps) {
  const [muted, setMuted] = useState(true);
  const [state, dispatch] = useReducer(
    (s: ReturnType<typeof createInitialOverclockState>, a: OverclockAction) =>
      overclockReducer(s, a),
    undefined,
    () => {
      const raw = readStorage(OVERCLOCK_BEST_KEY);
      const best = raw ? Number.parseInt(raw, 10) : 0;
      return createInitialOverclockState(Number.isFinite(best) && best > 0 ? best : 0);
    }
  );

  useEffect(() => {
    if (state.bestScore > 0) {
      writeStorage(OVERCLOCK_BEST_KEY, String(state.bestScore));
    }
  }, [state.bestScore]);

  useEffect(() => {
    if (!open || state.status !== 'playing') return;
    let last = performance.now();
    const id = window.setInterval(() => {
      const now = performance.now();
      const dtMs = now - last;
      last = now;
      dispatch({ type: 'TICK', dtMs });
    }, 33);
    return () => window.clearInterval(id);
  }, [open, state.status]);

  // Pause automatically if dialog closes mid-run
  useEffect(() => {
    if (!open && state.status === 'playing') {
      dispatch({ type: 'PAUSE' });
    }
  }, [open, state.status]);

  const routeLane = (lane: LaneIndex) => {
    if (state.status !== 'playing') return;
    if (!muted) {
      playSynthHit(lane === 0 ? 330 : lane === 1 ? 440 : 550);
    }
    dispatch({ type: 'ROUTE_LANE', lane });
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const k = e.key.toLowerCase();
    if (k === 'a' || e.key === 'ArrowLeft') {
      e.preventDefault();
      routeLane(0);
    } else if (k === 's' || e.key === 'ArrowDown') {
      e.preventDefault();
      routeLane(1);
    } else if (k === 'd' || e.key === 'ArrowRight') {
      e.preventDefault();
      routeLane(2);
    } else if (e.key === ' ' && (state.status === 'idle' || state.status === 'ended')) {
      e.preventDefault();
      dispatch({ type: 'START' });
    } else if (k === 'p') {
      e.preventDefault();
      if (state.status === 'playing') dispatch({ type: 'PAUSE' });
      else if (state.status === 'paused') dispatch({ type: 'RESUME' });
    }
  };

  const mult = getOverclockMultiplier(state.streak);
  const rank = getDeveloperRank(state.bestScore);

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-40 bg-black/70" />
        <Dialog.Content
          onKeyDown={handleKeyDown}
          aria-describedby="overclock-desc"
          className="fixed left-1/2 top-1/2 z-50 w-[calc(100vw-1.5rem)] max-w-2xl -translate-x-1/2 -translate-y-1/2 focus:outline-none"
        >
          <Sheet className="p-5 sm:p-6 space-y-4 border-2 border-[#050608] shadow-[var(--shadow-hard)]">
            {/* Header */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-[#2E3444] pb-3">
              <div className="flex items-center gap-2.5">
                <Zap className="h-5 w-5 text-neo-yellow" aria-hidden="true" />
                <Dialog.Title className="font-display text-2xl text-ink">
                  PACKET OVERCLOCK
                </Dialog.Title>
                <Chip tone="marigold">{rank}</Chip>
              </div>

              <div className="flex items-center gap-2">
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => setMuted((m) => !m)}
                  aria-label={muted ? 'Unmute synth audio' : 'Mute synth audio'}
                >
                  {muted ? (
                    <VolumeX className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Volume2 className="h-4 w-4" aria-hidden="true" />
                  )}
                </Button>
                <Dialog.Close asChild>
                  <Button size="sm" variant="neu" aria-label="Close arcade">
                    <X className="h-4 w-4" aria-hidden="true" />
                  </Button>
                </Dialog.Close>
              </div>
            </div>

            <Dialog.Description
              id="overclock-desc"
              className="font-mono-data text-xs text-ink-soft"
            >
              Route valid API &amp; CACHE HIT packets in the capture zone (`A / S / D` or tap lanes). Avoid routing red BUG packets.
            </Dialog.Description>

            {/* HUD */}
            <div className="flex flex-wrap items-center justify-between gap-2 font-mono-data text-xs tabular-nums">
              <div className="flex flex-wrap items-center gap-2">
                <Chip tone="marigold">SCORE: {state.score}</Chip>
                <Chip tone={mult >= 8 ? 'coral' : 'neutral'}>
                  {mult}x {mult >= 8 ? 'OVERCLOCK' : `· streak ${state.streak}`}
                </Chip>
                <Chip>BEST: {state.bestScore}</Chip>
              </div>
              <div className="flex items-center gap-2">
                {state.slowMoRemainingMs > 0 && (
                  <Chip tone="cobalt">SLOW-MO</Chip>
                )}
                <span className="text-ink-soft">
                  INTEGRITY:{' '}
                  <strong className="text-neo-lime">
                    {state.integrity}/{MAX_INTEGRITY}
                  </strong>
                </span>
              </div>
            </div>

            {/* 3 Server Lanes */}
            <Well className="relative h-72 overflow-hidden grid grid-cols-3 divide-x-2 divide-[#2E3444]">
              {/* Capture Zone Band */}
              <div
                aria-hidden="true"
                style={{
                  top: `${CAPTURE_MIN_Y}%`,
                  height: `${CAPTURE_MAX_Y - CAPTURE_MIN_Y}%`,
                }}
                className="pointer-events-none absolute inset-x-0 bg-neo-yellow/10 border-y-2 border-dashed border-neo-yellow/70"
              />

              {([0, 1, 2] as LaneIndex[]).map((lane) => (
                <button
                  key={lane}
                  type="button"
                  onClick={() => routeLane(lane)}
                  aria-label={`Route lane ${lane + 1} (${LANE_KEYS[lane]})`}
                  className="relative h-full w-full text-left focus-visible:outline-none focus-visible:bg-white/5 hover:bg-white/[0.02] cursor-pointer"
                >
                  {state.packets
                    .filter((p) => p.lane === lane)
                    .map((p) => (
                      <span
                        key={p.id}
                        style={{ top: `${p.yPercent}%` }}
                        className={`absolute left-1/2 -translate-x-1/2 -translate-y-1/2 px-2 py-1 rounded-[4px] border-2 border-[#050608] font-mono-data text-[11px] font-bold whitespace-nowrap shadow-[2px_2px_0_#050608] ${
                          p.kind === 'bug'
                            ? 'bg-neo-pink text-[#0B0D12]'
                            : p.kind === 'cache'
                              ? 'bg-neo-cyan text-[#0B0D12]'
                              : 'bg-neo-lime text-[#0B0D12]'
                        }`}
                      >
                        {p.label}
                      </span>
                    ))}

                  <span className="absolute bottom-2 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded bg-sheet border border-[#2E3444] font-mono-data text-[11px] text-ink-soft">
                    {LANE_KEYS[lane]}
                  </span>
                </button>
              ))}

              {state.status === 'idle' && (
                <div className="absolute inset-0 bg-[#080A0F]/85 flex flex-col items-center justify-center gap-3 p-4 text-center">
                  <p className="font-mono-data text-sm text-ink">
                    Ready to route live traffic?
                  </p>
                  <Button
                    variant="yellow"
                    onClick={() => dispatch({ type: 'START' })}
                  >
                    <Play className="h-4 w-4" aria-hidden="true" />
                    START OVERCLOCK
                  </Button>
                </div>
              )}

              {state.status === 'ended' && (
                <div className="absolute inset-0 bg-[#080A0F]/90 flex flex-col items-center justify-center gap-3 p-4 text-center">
                  <p className="font-mono-data text-xs text-neo-pink font-bold">
                    SERVER INTEGRITY DEPLETED
                  </p>
                  <p className="font-display text-2xl text-ink">
                    Score: {state.score} · Rank: {getDeveloperRank(state.bestScore)}
                  </p>
                  <Button
                    variant="yellow"
                    onClick={() => dispatch({ type: 'START' })}
                  >
                    <RotateCcw className="h-4 w-4" aria-hidden="true" />
                    PLAY AGAIN
                  </Button>
                </div>
              )}
            </Well>

            {/* Footer Controls */}
            <div className="flex items-center justify-between gap-3">
              <span className="font-mono-data text-[11px] text-ink-soft">
                Ranks: Intern · Senior (300) · Staff (900) · Kernel Wizard (2000+)
              </span>
              <div className="flex items-center gap-2">
                {state.status === 'playing' && (
                  <Button
                    size="sm"
                    variant="neu"
                    onClick={() => dispatch({ type: 'PAUSE' })}
                  >
                    <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                    Pause
                  </Button>
                )}
                {state.status === 'paused' && (
                  <Button
                    size="sm"
                    variant="yellow"
                    onClick={() => dispatch({ type: 'RESUME' })}
                  >
                    <Play className="h-3.5 w-3.5" aria-hidden="true" />
                    Resume
                  </Button>
                )}
                {state.status !== 'idle' && (
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => dispatch({ type: 'RESET' })}
                    aria-label="Reset game"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  </Button>
                )}
              </div>
            </div>
          </Sheet>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
