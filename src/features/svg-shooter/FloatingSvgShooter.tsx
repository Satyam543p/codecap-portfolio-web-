import { Pause, Play, Volume2, VolumeX } from 'lucide-react';
import { useEffect, useState } from 'react';
import { readStorage, writeStorage } from '../../lib/storage';
import {
  createInitialShooterState,
  shooterReducer,
  type SvgKind,
  type SvgTarget,
} from './shooterEngine';

const SHOOTER_BEST_KEY = 'cap-svg-shooter-best';

function playPopSound() {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(520, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(160, ctx.currentTime + 0.09);
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.09);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.09);
  } catch {
    // Ignore audio errors when blocked by browser autoplay policy
  }
}

function CuteSvgGlyph({ kind, color }: { kind: SvgKind; color: string }) {
  const stroke = '#050608';
  switch (kind) {
    case 'braces':
      return (
        <svg width="42" height="42" viewBox="0 0 42 42" fill="none">
          <rect
            x="3"
            y="3"
            width="36"
            height="36"
            rx="8"
            fill={color}
            stroke={stroke}
            strokeWidth="2.5"
          />
          <text
            x="21"
            y="21"
            textAnchor="middle"
            fill={stroke}
            fontSize="14"
            fontWeight="800"
            fontFamily="var(--font-mono)"
          >
            {'{ }'}
          </text>
          <circle cx="15" cy="29" r="1.5" fill={stroke} />
          <circle cx="27" cy="29" r="1.5" fill={stroke} />
          <path
            d="M18 31Q21 34 24 31"
            stroke={stroke}
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </svg>
      );
    case 'tags':
      return (
        <svg width="44" height="38" viewBox="0 0 44 38" fill="none">
          <rect
            x="3"
            y="3"
            width="38"
            height="32"
            rx="7"
            fill={color}
            stroke={stroke}
            strokeWidth="2.5"
          />
          <text
            x="22"
            y="20"
            textAnchor="middle"
            fill={stroke}
            fontSize="12"
            fontWeight="800"
            fontFamily="var(--font-mono)"
          >
            {'</>'}
          </text>
          <path
            d="M17 27Q22 30 27 27"
            stroke={stroke}
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </svg>
      );
    case 'terminal':
      return (
        <svg width="44" height="38" viewBox="0 0 44 38" fill="none">
          <rect
            x="3"
            y="3"
            width="38"
            height="32"
            rx="6"
            fill={color}
            stroke={stroke}
            strokeWidth="2.5"
          />
          <line x1="3" y1="12" x2="41" y2="12" stroke={stroke} strokeWidth="2" />
          <path
            d="M11 19L16 23L11 27M19 27H28"
            stroke={stroke}
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'bug':
      return (
        <svg width="40" height="40" viewBox="0 0 40 40" fill="none">
          <circle
            cx="20"
            cy="22"
            r="11"
            fill={color}
            stroke={stroke}
            strokeWidth="2.5"
          />
          <path
            d="M14 11L11 6M26 11L29 6M6 20H9M31 20H34M7 27L10 25M33 27L30 25"
            stroke={stroke}
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <circle cx="16" cy="20" r="1.8" fill={stroke} />
          <circle cx="24" cy="20" r="1.8" fill={stroke} />
          <path
            d="M16 25Q20 28 24 25"
            stroke={stroke}
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </svg>
      );
    case 'gear':
      return (
        <svg width="40" height="40" viewBox="0 0 40 40" fill="none">
          <circle
            cx="20"
            cy="20"
            r="12"
            fill={color}
            stroke={stroke}
            strokeWidth="2.5"
          />
          <circle cx="20" cy="20" r="5" fill="#111318" stroke={stroke} strokeWidth="2" />
          <path
            d="M20 4V8M20 32V36M4 20H8M32 20H36"
            stroke={stroke}
            strokeWidth="3"
            strokeLinecap="round"
          />
        </svg>
      );
    case 'branch':
      return (
        <svg width="40" height="40" viewBox="0 0 40 40" fill="none">
          <rect
            x="4"
            y="4"
            width="32"
            height="32"
            rx="8"
            fill={color}
            stroke={stroke}
            strokeWidth="2.5"
          />
          <circle cx="14" cy="13" r="3" fill={stroke} />
          <circle cx="14" cy="27" r="3" fill={stroke} />
          <circle cx="26" cy="17" r="3" fill={stroke} />
          <path
            d="M14 16V24M14 24C14 20 26 22 26 20"
            stroke={stroke}
            strokeWidth="2"
          />
        </svg>
      );
    case 'star':
      return (
        <svg width="40" height="40" viewBox="0 0 40 40" fill="none">
          <path
            d="M20 4L24.5 14.5L36 16L27.5 23.5L29.8 35L20 29.2L10.2 35L12.5 23.5L4 16L15.5 14.5L20 4Z"
            fill={color}
            stroke={stroke}
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'bolt':
      return (
        <svg width="38" height="40" viewBox="0 0 38 40" fill="none">
          <path
            d="M22 4L7 22H18L15 36L31 18H20L22 4Z"
            fill={color}
            stroke={stroke}
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
        </svg>
      );
  }
}

export interface FloatingSvgShooterProps {
  externalPaused?: boolean;
  onToggleExternalPause?: () => void;
}

export function FloatingSvgShooter({
  externalPaused,
  onToggleExternalPause,
}: FloatingSvgShooterProps) {
  const [state, setState] = useState(() => {
    const raw = readStorage(SHOOTER_BEST_KEY);
    const best = raw ? Number.parseInt(raw, 10) : 0;
    return createInitialShooterState(Number.isFinite(best) && best > 0 ? best : 0);
  });

  const [activeMode, setActiveMode] = useState<'idle' | 'shooter'>('idle');
  const [reducedMotion, setReducedMotion] = useState(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    if (state.bestScore > 0) {
      writeStorage(SHOOTER_BEST_KEY, String(state.bestScore));
    }
  }, [state.bestScore]);

  const isPaused = externalPaused ?? state.paused;

  const handleBlast = (target: SvgTarget, slotIndex: number) => {
    if (isPaused || target.blasted) return;
    if (activeMode === 'idle') {
      setActiveMode('shooter');
    }
    if (!state.muted) {
      playPopSound();
    }
    setState((prev) => shooterReducer(prev, { type: 'BLAST_TARGET', id: target.id }));

    window.setTimeout(() => {
      setState((prev) =>
        shooterReducer(prev, {
          type: 'RESPAWN_TARGET',
          id: target.id,
          slotIndex,
        })
      );
    }, 900);
  };

  return (
    <>
      {/* Global background target layer (strictly outer gutters on xl+ viewports) */}
      {!isPaused && (
        <div
          aria-hidden="true"
          className="hidden xl:block fixed inset-0 z-10 pointer-events-none overflow-hidden"
        >
          {state.targets.map((target, idx) => (
            <button
              key={target.id}
              type="button"
              tabIndex={-1}
              onClick={() => handleBlast(target, idx)}
              style={{
                left: `${target.xPercent}%`,
                top: `${target.yPercent}%`,
                filter: 'drop-shadow(3px 3px 0 #050608)',
                animationDelay: `${idx * 0.65}s`,
                animationDuration: `${4.2 + (idx % 3) * 0.9}s`,
              }}
              className={`pointer-events-auto absolute transition-all duration-200 ${
                activeMode === 'shooter' ? 'cursor-crosshair' : 'cursor-pointer opacity-75 hover:opacity-100'
              } ${
                target.blasted
                  ? 'scale-150 opacity-0 pointer-events-none'
                  : reducedMotion
                    ? 'hover:scale-110'
                    : 'animate-float-bob hover:scale-120'
              }`}
              title={`Blast ${target.kind} (+${target.points})`}
            >
              <CuteSvgGlyph kind={target.kind} color={target.color} />
              {target.blasted && (
                <span className="absolute -top-4 left-1/2 -translate-x-1/2 font-mono-data text-xs font-bold text-neo-yellow">
                  +{target.points}
                </span>
              )}
            </button>
          ))}
        </div>
      )}

      {/* Compact outer-margin trigger / HUD (calm when idle, shows SCORE when active) */}
      <div className="hidden xl:flex fixed bottom-6 right-6 z-30 items-center gap-2 px-3 py-1.5 rounded-[var(--r-control)] bg-sheet border-2 border-[#050608] shadow-[var(--shadow-hard)] font-mono-data text-[12px]">
        {activeMode === 'idle' ? (
          <button
            type="button"
            onClick={() => setActiveMode('shooter')}
            className="text-ink-soft hover:text-neo-yellow font-bold cursor-pointer"
          >
            SVG SHOOTER
          </button>
        ) : (
          <>
            <span className="text-neo-yellow font-bold tabular-nums">
              SCORE: {state.score}
            </span>
            {state.combo > 1 && (
              <span className="px-1.5 py-0.5 rounded bg-neo-pink text-[#0B0D12] font-bold">
                {state.combo}x
              </span>
            )}
            <button
              type="button"
              onClick={() =>
                onToggleExternalPause
                  ? onToggleExternalPause()
                  : setState((prev) => shooterReducer(prev, { type: 'TOGGLE_PAUSE' }))
              }
              aria-label={isPaused ? 'Play floating SVGs' : 'Pause floating SVGs'}
              className="p-1 rounded border border-[#2E3444] bg-well text-ink hover:border-neo-yellow cursor-pointer"
            >
              {isPaused ? (
                <Play className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <Pause className="h-3.5 w-3.5" aria-hidden="true" />
              )}
            </button>
            <button
              type="button"
              onClick={() =>
                setState((prev) => shooterReducer(prev, { type: 'TOGGLE_MUTE' }))
              }
              aria-label={state.muted ? 'Unmute pop sound' : 'Mute pop sound'}
              className="p-1 rounded border border-[#2E3444] bg-well text-ink hover:border-neo-yellow cursor-pointer"
            >
              {state.muted ? (
                <VolumeX className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
              )}
            </button>
            <button
              type="button"
              onClick={() => setActiveMode('idle')}
              className="text-[11px] text-ink-soft hover:text-ink cursor-pointer pl-1"
              aria-label="Minimize SVG shooter HUD"
            >
              Hide
            </button>
          </>
        )}
      </div>
    </>
  );
}
