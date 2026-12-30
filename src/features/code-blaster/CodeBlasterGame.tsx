import { useCallback, useEffect, useReducer, useRef, useState } from 'react';
import { Heart, Pause, Play, RotateCcw, Volume2, VolumeX, Zap } from 'lucide-react';
import {
  blasterReducer,
  createInitialBlasterState,
  getBlasterMultiplier,
  getBlasterRank,
  MAX_LIVES,
  type BlasterAction,
  type BlasterState,
} from './blasterEngine';
import { readStorage, writeStorage } from '../../lib/storage';
import { Button } from '../../ui';

const BEST_SCORE_KEY = 'codecap-blaster-best';

function loadBestScore(): number {
  const raw = readStorage(BEST_SCORE_KEY);
  const parsed = raw ? Number.parseInt(raw, 10) : 0;
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
}

function reducerWithBest(state: BlasterState, action: BlasterAction): BlasterState {
  return blasterReducer(state, action);
}

function playSynthTone(
  ctxRef: React.MutableRefObject<AudioContext | null>,
  enabled: boolean,
  freq: number,
  durationSec: number,
  type: OscillatorType = 'square',
  gainPeak = 0.045,
) {
  if (!enabled || typeof window === 'undefined') return;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    if (!ctxRef.current) {
      ctxRef.current = new AudioCtx();
    }
    const ctx = ctxRef.current;
    if (ctx.state === 'suspended') {
      void ctx.resume();
    }
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(Math.max(60, freq * 0.55), ctx.currentTime + durationSec);
    gain.gain.setValueAtTime(gainPeak, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + durationSec);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + durationSec);
  } catch {
    // Ignore audio errors on restricted devices
  }
}

export function CodeBlasterGame() {
  const [state, dispatch] = useReducer(reducerWithBest, 0, () =>
    createInitialBlasterState(loadBestScore()),
  );
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [autoFire, setAutoFire] = useState(true);
  const arenaRef = useRef<HTMLDivElement | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const keysHeldRef = useRef<{ left: boolean; right: boolean; fire: boolean }>({
    left: false,
    right: false,
    fire: false,
  });
  const prevScoreRef = useRef(state.score);
  const prevLivesRef = useRef(state.lives);
  const prevAchCountRef = useRef(state.unlockedAchievements.length);

  // Persist best score
  useEffect(() => {
    if (state.bestScore > 0) {
      writeStorage(BEST_SCORE_KEY, String(state.bestScore));
    }
  }, [state.bestScore]);

  // Audio feedback on score/hit/achievement changes
  useEffect(() => {
    if (state.score > prevScoreRef.current) {
      playSynthTone(audioCtxRef, soundEnabled, 660, 0.09, 'triangle', 0.05);
    }
    prevScoreRef.current = state.score;
  }, [state.score, soundEnabled]);

  useEffect(() => {
    if (state.unlockedAchievements.length > prevAchCountRef.current) {
      playSynthTone(audioCtxRef, soundEnabled, 880, 0.18, 'triangle', 0.06);
    }
    prevAchCountRef.current = state.unlockedAchievements.length;
  }, [state.unlockedAchievements.length, soundEnabled]);

  useEffect(() => {
    if (state.lives < prevLivesRef.current) {
      playSynthTone(audioCtxRef, soundEnabled, 180, 0.22, 'sawtooth', 0.06);
    }
    prevLivesRef.current = state.lives;
  }, [state.lives, soundEnabled]);

  const fireCode = useCallback(() => {
    dispatch({ type: 'FIRE' });
    playSynthTone(audioCtxRef, soundEnabled, 880, 0.06, 'square', 0.03);
  }, [soundEnabled]);

  // Main animation loop when playing
  useEffect(() => {
    if (state.status !== 'playing') return;

    let rafId = 0;
    let lastTime = performance.now();

    const frame = (now: number) => {
      const dtMs = Math.min(50, Math.max(1, now - lastTime));
      lastTime = now;

      const held = keysHeldRef.current;
      const moveSpeed = 0.068 * dtMs;
      if (held.left && !held.right) {
        dispatch({ type: 'MOVE_PLAYER', dx: -moveSpeed });
      } else if (held.right && !held.left) {
        dispatch({ type: 'MOVE_PLAYER', dx: moveSpeed });
      }

      if (autoFire || held.fire) {
        dispatch({ type: 'FIRE' });
      }

      dispatch({ type: 'TICK', dtMs });
      rafId = window.requestAnimationFrame(frame);
    };

    rafId = window.requestAnimationFrame(frame);
    return () => window.cancelAnimationFrame(rafId);
  }, [state.status, autoFire]);

  // Keyboard controls
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;

      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        keysHeldRef.current.left = true;
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        keysHeldRef.current.right = true;
      } else if (e.key === ' ') {
        e.preventDefault();
        keysHeldRef.current.fire = true;
        if (state.status === 'idle' || state.status === 'ended') {
          dispatch({ type: 'START' });
        } else if (state.status === 'playing') {
          fireCode();
        }
      } else if (e.key === 'p' || e.key === 'P') {
        if (state.status === 'playing') dispatch({ type: 'PAUSE' });
        else if (state.status === 'paused') dispatch({ type: 'RESUME' });
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        keysHeldRef.current.left = false;
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        keysHeldRef.current.right = false;
      } else if (e.key === ' ') {
        keysHeldRef.current.fire = false;
      }
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [state.status, fireCode]);

  const updatePointerX = (clientX: number) => {
    const el = arenaRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0) return;
    const pct = ((clientX - rect.left) / rect.width) * 100;
    dispatch({ type: 'SET_PLAYER_X', x: pct });
  };

  const multiplier = getBlasterMultiplier(state.streak);
  const rank = getBlasterRank(state.score);
  const biome =
    state.score >= 1200
      ? {
          name: 'HYPERVOID',
          bgClass: 'bg-[#061511]',
          gridColor: 'rgba(74,222,128,0.16)',
          accent: '#4ADE80',
        }
      : state.score >= 600
        ? {
            name: 'INFERNO',
            bgClass: 'bg-[#170813]',
            gridColor: 'rgba(255,77,141,0.16)',
            accent: '#FF4D8D',
          }
        : state.score >= 250
          ? {
              name: 'CYBER',
              bgClass: 'bg-[#090E24]',
              gridColor: 'rgba(96,165,250,0.16)',
              accent: '#60A5FA',
            }
          : {
              name: 'NEON GRID',
              bgClass: 'bg-[#070A10]',
              gridColor: 'rgba(34,211,238,0.12)',
              accent: '#22D3EE',
            };
  const shakeX =
    state.screenShakeMs > 0 ? ((state.screenShakeMs % 4) - 1.5) * 2.2 : 0;
  const shakeY =
    state.screenShakeMs > 0 ? (((state.screenShakeMs >> 1) % 3) - 1) * 2 : 0;

  return (
    <div
      ref={arenaRef}
      onPointerMove={(e) => {
        if (state.status === 'playing') updatePointerX(e.clientX);
      }}
      onPointerDown={(e) => {
        if (state.status === 'playing') {
          updatePointerX(e.clientX);
          fireCode();
        }
      }}
      className={`relative h-full w-full select-none overflow-hidden ${biome.bgClass} transition-colors duration-700 touch-none`}
    >
      {/* Shakeable Playfield Layer */}
      <div
        style={{
          transform: `translate(${shakeX}px, ${shakeY}px)`,
        }}
        className="relative h-full w-full transition-transform duration-75"
      >
        {/* Subtle blueprint scan grid (shifts color per score biome) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-30 transition-all duration-700"
          style={{
            backgroundImage: `linear-gradient(to right, ${biome.gridColor} 1px, transparent 1px), linear-gradient(to bottom, ${biome.gridColor} 1px, transparent 1px)`,
            backgroundSize: '36px 36px',
          }}
        />

        {/* Git Reset Screen Flash */}
        {state.flashResetMs > 0 && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-20 bg-[#FF4D8D]/20"
          />
        )}

        {/* Danger line above Code Machine */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-[11%] border-t border-dashed border-[#FF4D8D]/40"
        />

        {/* Code Bullets with Laser Trails */}
        {state.bullets.map((b) => (
          <div
            key={b.id}
            style={{
              left: `${b.x}%`,
              top: `${b.y}%`,
              transform: 'translate(-50%, -50%)',
            }}
            className="pointer-events-none absolute flex flex-col items-center"
          >
            <div className="rounded border border-[#22D3EE] bg-[#0B192C] px-1.5 py-0.5 font-mono text-[10px] font-bold text-[#22D3EE] shadow-[0_0_10px_rgba(34,211,238,0.65)]">
              {b.token}
            </div>
            <div className="h-3.5 w-0.5 bg-gradient-to-b from-[#22D3EE] to-transparent opacity-80" />
          </div>
        ))}

        {/* Power-Up Drops */}
        {state.powerUps.map((p) => {
          const pColor =
            p.kind === 'try/catch'
              ? '#4ADE80'
              : p.kind === 'async/await'
                ? '#22D3EE'
                : '#FF4D8D';
          return (
            <div
              key={p.id}
              style={{
                left: `${p.x}%`,
                top: `${p.y}%`,
                transform: 'translate(-50%, -50%)',
                borderColor: pColor,
                color: pColor,
                boxShadow: `0 0 14px ${pColor}66`,
              }}
              className="pointer-events-none absolute rounded-full border-2 bg-[#0B0E14]/95 px-2.5 py-0.5 font-mono text-[10px] font-extrabold animate-pulse"
            >
              {p.kind}
            </div>
          );
        })}

        {/* Wave-Up & Score Achievement Banners */}
        {(state.achievementToastMs > 0 && state.achievementToast) ? (
          <div className="pointer-events-none absolute inset-x-0 top-16 z-20 flex justify-center px-4">
            <div className="rounded-full border-2 border-[#050608] bg-[#4ADE80] px-4 py-1.5 font-mono text-xs font-black tracking-wide text-[#0B0D12] shadow-[4px_4px_0_#FFD43B] animate-bounce">
              ★ ACHIEVEMENT: {state.achievementToast}
            </div>
          </div>
        ) : state.waveBannerMs > 0 && state.waveBannerText ? (
          <div className="pointer-events-none absolute inset-x-0 top-16 z-20 flex justify-center px-4">
            <div className="rounded-full border-2 border-[#050608] bg-[#FFD43B] px-4 py-1.5 font-mono text-xs font-black tracking-wide text-[#0B0D12] shadow-[4px_4px_0_#FF4D8D] animate-bounce">
              {state.waveBannerText}
            </div>
          </div>
        ) : null}

        {/* Virus Enemies */}
        {state.viruses.map((v) => {
          const maxHp = v.maxHp ?? 1;
          const isFlashing = (v.hitFlashMs ?? 0) > 0;
          const jitterX = isFlashing ? ((v.hitFlashMs ?? 0) % 2 === 0 ? -3 : 3) : 0;
          const enemyScale = v.isBoss ? 1.38 : v.isMini ? 0.76 : 1;
          return (
            <div
              key={v.id}
              style={{
                left: `${v.x}%`,
                top: `${v.y}%`,
                transform: `translate(calc(-50% + ${jitterX}px), -50%) scale(${enemyScale})`,
              }}
              className="pointer-events-none absolute flex flex-col items-center"
            >
              <div
                className="mb-0.5 rounded px-1.5 py-0.5 font-mono text-[9px] font-bold text-[#0B0E14]"
                style={{ backgroundColor: isFlashing ? '#FFFFFF' : v.color }}
              >
                {v.isBoss ? 'BOSS // KernelPanic' : v.isMini ? 'miniPtr' : v.kind}
                {v.hp > 1 ? ` ×${v.hp}` : ''}
              </div>
              {maxHp > 1 && (
                <div className="mb-0.5 flex gap-0.5">
                  {Array.from({ length: maxHp }).map((_, i) => (
                    <span
                      key={i}
                      className="h-1 w-2.5 rounded-full border border-[#0B0E14]"
                      style={{
                        backgroundColor: i < v.hp ? v.color : '#1E293B',
                      }}
                    />
                  ))}
                </div>
              )}
              <svg width="44" height="40" viewBox="0 0 42 38" className="drop-shadow-[2px_2px_0_#000]">
                {/* Legs */}
                <path
                  d="M11 28 L6 35 M17 29 L15 36 M25 29 L27 36 M31 28 L36 35"
                  stroke="#0B0E14"
                  strokeWidth="3"
                  strokeLinecap="round"
                />
                <path
                  d="M11 28 L6 35 M17 29 L15 36 M25 29 L27 36 M31 28 L36 35"
                  stroke={isFlashing ? '#FFFFFF' : v.color}
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />
                {/* Spikes */}
                <circle cx="8" cy="12" r="3" fill={isFlashing ? '#FFFFFF' : v.color} stroke="#0B0E14" strokeWidth="2" />
                <circle cx="34" cy="12" r="3" fill={isFlashing ? '#FFFFFF' : v.color} stroke="#0B0E14" strokeWidth="2" />
                <circle cx="21" cy="5" r="3" fill={isFlashing ? '#FFFFFF' : v.color} stroke="#0B0E14" strokeWidth="2" />
                {/* Body */}
                <rect
                  x="8"
                  y="9"
                  width="26"
                  height="20"
                  rx="9"
                  fill={isFlashing ? '#FFFFFF' : v.color}
                  stroke="#0B0E14"
                  strokeWidth="2.5"
                />
                {/* Eyes */}
                <circle cx="16" cy="18" r="3.5" fill="#fff" stroke="#0B0E14" strokeWidth="1.5" />
                <circle cx="26" cy="18" r="3.5" fill="#fff" stroke="#0B0E14" strokeWidth="1.5" />
                <circle cx="16.5" cy="18.5" r="1.5" fill="#0B0E14" />
                <circle cx="26.5" cy="18.5" r="1.5" fill="#0B0E14" />
                {/* Cheeky mouth */}
                <path d="M17 24 Q21 26.5 25 24" fill="none" stroke="#0B0E14" strokeWidth="1.8" strokeLinecap="round" />
              </svg>
            </div>
          );
        })}

        {/* Pixel Spark Bursts */}
        {state.sparks.map((s) => (
          <div
            key={s.id}
            style={{
              left: `${s.x}%`,
              top: `${s.y}%`,
              backgroundColor: s.color,
              opacity: Math.max(0, s.lifeMs / s.maxLifeMs),
              transform: 'translate(-50%, -50%)',
            }}
            className="pointer-events-none absolute h-1.5 w-1.5 rounded-[1px]"
          />
        ))}

        {/* Floating Score & Power-Up Popups */}
        {state.popups.map((p) => (
          <div
            key={p.id}
            style={{
              left: `${p.x}%`,
              top: `${p.y}%`,
              color: p.color,
              opacity: Math.min(1, p.lifeMs / 250),
              transform: 'translate(-50%, -50%)',
            }}
            className="pointer-events-none absolute whitespace-nowrap font-mono text-xs font-black drop-shadow-[0_2px_0_#000]"
          >
            {p.text}
          </div>
        ))}

        {/* Bottom Code Machine Turret with Tilt, Recoil, Shield & Muzzle Flash */}
        <div
          style={{
            left: `${state.playerX}%`,
            transform: `translateX(-50%) translateY(${state.turretRecoilMs > 0 ? 4 : 0}px) rotate(${state.turretTilt * 7}deg)`,
          }}
          className="pointer-events-none absolute bottom-16 sm:bottom-[5.5%] flex flex-col items-center transition-transform duration-75"
        >
          {state.muzzleFlashMs > 0 && (
            <div
              aria-hidden="true"
              className="mb-0.5 h-3.5 w-3.5 rounded-full bg-[#FFD43B] shadow-[0_0_16px_#22D3EE]"
            />
          )}
          {state.wave >= 2 ? (
            <div className="flex items-center gap-6">
              <div className="h-3 w-1.5 rounded-t bg-[#22D3EE] border-x border-t border-[#0B0E14]" />
              {state.wave >= 4 && (
                <div className="h-3.5 w-2 rounded-t bg-[#FF4D8D] border-x border-t border-[#0B0E14]" />
              )}
              <div className="h-3 w-1.5 rounded-t bg-[#22D3EE] border-x border-t border-[#0B0E14]" />
            </div>
          ) : (
            <div className="h-3 w-2 rounded-t bg-[#22D3EE] border-x border-t border-[#0B0E14]" />
          )}
          <div
            className={`flex items-center gap-1 rounded-xl border-2 px-3 py-1.5 font-mono text-[11px] font-black text-[#0B0E14] shadow-[3px_3px_0_#000] ${
              state.shieldMs > 0
                ? 'border-[#4ADE80] bg-[#FFD43B] ring-2 ring-[#4ADE80]/60'
                : state.wave >= 4
                  ? 'border-[#FF4D8D] bg-[#FFD43B] ring-2 ring-[#FF4D8D]/50'
                  : state.wave >= 2
                    ? 'border-[#22D3EE] bg-[#FFD43B]'
                    : 'border-[#0B0E14] bg-[#FFD43B]'
            }`}
          >
            <span>{'{'}</span>
            <span>{state.wave >= 4 ? 'OVERCLOCK' : state.wave >= 2 ? 'DUAL_TURRET' : 'CODE_TURRET'}</span>
            <span>{'}'}</span>
          </div>
        </div>
      </div>

      {/* Floating Top HUD Overlay (Top-Left + Top-Right) */}
      <div
        onPointerDown={(e) => e.stopPropagation()}
        className="pointer-events-none absolute inset-x-3 top-3 z-20 flex flex-wrap items-start justify-between gap-2 sm:inset-x-5 sm:top-4"
      >
        {/* Top-Left: SCORE, COMBO, WAVE, LIVES */}
        <div className="pointer-events-auto flex flex-wrap items-center gap-1.5 sm:gap-2">
          <div className="flex items-center gap-2.5 rounded-xl border-2 border-white/15 bg-[#0B0E14]/85 px-3 py-1.5 font-mono text-xs shadow-[3px_3px_0_#000] backdrop-blur-md">
            <div>
              <span className="text-[9px] uppercase text-slate-400 mr-1">Score</span>
              <span className="font-bold text-[#FFD43B]">{state.score}</span>
            </div>
            <span className="h-3 w-px bg-white/15" aria-hidden="true" />
            <div>
              <span className="text-[9px] uppercase text-slate-400 mr-1">Combo</span>
              <span className="font-bold text-[#22D3EE]">{multiplier}x</span>
            </div>
            <span className="h-3 w-px bg-white/15" aria-hidden="true" />
            <div>
              <span className="text-[9px] uppercase text-slate-400 mr-1">Wave</span>
              <span className="font-bold text-[#4ADE80]">#{state.wave}</span>
              <span className="ml-1.5 hidden sm:inline rounded bg-white/10 px-1.5 py-0.5 text-[9px] font-bold text-[#FFD43B]">
                {state.wave >= 4 ? 'TRI-SHOT' : state.wave >= 2 ? 'DUAL' : 'MK-I'}
              </span>
              <span
                className="ml-1.5 hidden md:inline rounded px-1.5 py-0.5 text-[9px] font-bold border"
                style={{ borderColor: `${biome.accent}66`, color: biome.accent }}
              >
                {biome.name}
              </span>
              {state.unlockedAchievements.length > 0 && (
                <span className="ml-1.5 rounded bg-[#4ADE80]/20 px-1.5 py-0.5 text-[9px] font-bold text-[#4ADE80]">
                  ★ {state.unlockedAchievements.length}
                </span>
              )}
            </div>
            <span className="h-3 w-px bg-white/15" aria-hidden="true" />
            <div className="flex items-center gap-1" aria-label={`Lives: ${state.lives}`}>
              {Array.from({ length: MAX_LIVES }).map((_, idx) => (
                <Heart
                  key={idx}
                  className={`h-3.5 w-3.5 ${
                    idx < state.lives ? 'fill-[#FF4D8D] text-[#FF4D8D]' : 'text-slate-700'
                  }`}
                />
              ))}
            </div>
          </div>

          {(state.slowMoMs > 0 || state.shieldMs > 0) && (
            <div className="flex items-center gap-1.5">
              {state.slowMoMs > 0 && (
                <span className="rounded-full border border-[#22D3EE]/60 bg-[#0B192C]/90 px-2.5 py-1 font-mono text-[10px] font-bold text-[#22D3EE] backdrop-blur-md">
                  SLOW-MO {(state.slowMoMs / 1000).toFixed(1)}s
                </span>
              )}
              {state.shieldMs > 0 && (
                <span className="rounded-full border border-[#4ADE80]/60 bg-[#0E1E16]/90 px-2.5 py-1 font-mono text-[10px] font-bold text-[#4ADE80] backdrop-blur-md">
                  SHIELD {(state.shieldMs / 1000).toFixed(1)}s
                </span>
              )}
            </div>
          )}
        </div>

        {/* Top-Right: BEST // RANK + AUTO-FIRE, MUTE, PAUSE, RESET */}
        <div className="pointer-events-auto flex flex-wrap items-center gap-1.5 sm:gap-2">
          <div className="hidden md:flex items-center gap-2 rounded-xl border-2 border-white/15 bg-[#0B0E14]/85 px-3 py-1.5 font-mono text-[11px] shadow-[3px_3px_0_#000] backdrop-blur-md">
            <span className="text-slate-400">BEST {state.bestScore}</span>
            <span className="text-white/20">//</span>
            <span className="font-bold text-[#A855F7]">{rank.toUpperCase()}</span>
          </div>

          <button
            type="button"
            onClick={() => setAutoFire((v) => !v)}
            className={`inline-flex items-center gap-1 rounded-xl border-2 px-2.5 py-1.5 font-mono text-[11px] font-bold shadow-[3px_3px_0_#000] backdrop-blur-md transition-colors cursor-pointer ${
              autoFire
                ? 'border-[#4ADE80]/60 bg-[#0E1E16]/90 text-[#4ADE80]'
                : 'border-white/15 bg-[#0B0E14]/85 text-slate-300'
            }`}
          >
            <Zap className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">AUTO:</span> {autoFire ? 'ON' : 'OFF'}
          </button>

          <button
            type="button"
            onClick={() => setSoundEnabled((v) => !v)}
            aria-label={soundEnabled ? 'Mute synth audio' : 'Enable synth audio'}
            className={`inline-flex items-center gap-1 rounded-xl border-2 px-2.5 py-1.5 font-mono text-[11px] font-bold shadow-[3px_3px_0_#000] backdrop-blur-md transition-colors cursor-pointer ${
              soundEnabled
                ? 'border-[#FFD43B]/60 bg-[#1F1A0C]/90 text-[#FFD43B]'
                : 'border-white/15 bg-[#0B0E14]/85 text-slate-400'
            }`}
          >
            {soundEnabled ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
            <span className="hidden sm:inline">{soundEnabled ? 'SFX' : 'MUTE'}</span>
          </button>

          {state.status === 'playing' ? (
            <button
              type="button"
              onClick={() => dispatch({ type: 'PAUSE' })}
              className="inline-flex items-center gap-1 rounded-xl border-2 border-white/20 bg-[#0B0E14]/90 px-2.5 py-1.5 font-mono text-[11px] font-bold text-slate-200 shadow-[3px_3px_0_#000] backdrop-blur-md hover:border-[#FFD43B] hover:text-[#FFD43B] cursor-pointer"
            >
              <Pause className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">PAUSE</span>
            </button>
          ) : state.status === 'paused' ? (
            <button
              type="button"
              onClick={() => dispatch({ type: 'RESUME' })}
              className="inline-flex items-center gap-1 rounded-xl border-2 border-[#050608] bg-[#FFD43B] px-2.5 py-1.5 font-mono text-[11px] font-extrabold text-[#0B0D12] shadow-[3px_3px_0_#000] cursor-pointer"
            >
              <Play className="h-3.5 w-3.5" />
              RESUME
            </button>
          ) : null}

          <button
            type="button"
            onClick={() => dispatch({ type: 'RESET' })}
            aria-label="Reset game"
            className="inline-flex items-center gap-1 rounded-xl border-2 border-white/20 bg-[#0B0E14]/90 px-2.5 py-1.5 font-mono text-[11px] font-bold text-slate-300 shadow-[3px_3px_0_#000] backdrop-blur-md hover:border-[#FF4D8D] hover:text-[#FF4D8D] cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Start / Pause / End Full-Screen Modal Overlays */}
      {state.status !== 'playing' && (
        <div
          onPointerDown={(e) => e.stopPropagation()}
          className="absolute inset-0 z-30 flex items-center justify-center bg-[#070A10]/75 p-4 backdrop-blur-sm"
        >
          <div className="w-full max-w-md rounded-2xl border-2 border-white/20 bg-[#111520]/95 p-6 text-center shadow-[6px_6px_0_#000] sm:p-8">
            {state.status === 'idle' && (
              <>
                <span className="inline-block rounded-full border-2 border-[#FF4D8D] bg-[#FF4D8D]/15 px-3 py-1 font-mono text-xs font-bold text-[#FF4D8D]">
                  CODE BLASTER // VIRUS DEFENSE
                </span>
                <h1 className="mt-3 text-2xl font-black tracking-tight text-white sm:text-3xl">
                  DEFEND THE CODEBASE
                </h1>
                <p className="mt-2 text-sm text-slate-300">
                  Move <code className="text-[#FFD43B]">{'{ CODE_TURRET }'}</code> with{' '}
                  <kbd className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-xs">A</kbd> /{' '}
                  <kbd className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-xs">D</kbd>, arrow keys, or mouse.
                  Blast <code className="text-[#FF4D8D]">SyntaxError</code>,{' '}
                  <code className="text-[#FFD43B]">NullPtr</code> &amp;{' '}
                  <code className="text-[#A855F7]">InfiniteLoop</code> before they breach production!
                </p>
                <Button
                  type="button"
                  variant="yellow"
                  size="md"
                  className="mt-5"
                  onClick={() => dispatch({ type: 'START' })}
                >
                  <Play className="h-4 w-4" />
                  LAUNCH CODE MACHINE
                </Button>
              </>
            )}

            {state.status === 'paused' && (
              <>
                <span className="inline-block rounded-full border-2 border-[#22D3EE] bg-[#22D3EE]/15 px-3 py-1 font-mono text-xs font-bold text-[#22D3EE]">
                  SIMULATION PAUSED
                </span>
                <h2 className="mt-3 text-2xl font-black text-[#FFD43B]">
                  SCORE: {state.score}
                </h2>
                <p className="mt-1 font-mono text-xs text-slate-400">
                  WAVE #{state.wave} · {rank.toUpperCase()}
                </p>
                <Button
                  type="button"
                  variant="yellow"
                  size="md"
                  className="mt-5"
                  onClick={() => dispatch({ type: 'RESUME' })}
                >
                  <Play className="h-4 w-4" />
                  RESUME
                </Button>
              </>
            )}

            {state.status === 'ended' && (
              <>
                <span className="inline-block rounded-full border-2 border-[#FFD43B] bg-[#FFD43B]/15 px-3 py-1 font-mono text-xs font-bold text-[#FFD43B]">
                  RANK ACHIEVED: {rank.toUpperCase()}
                </span>
                <h2 className="mt-3 text-3xl font-black text-white">SCORE: {state.score}</h2>
                <p className="mt-1 font-mono text-xs text-slate-400">
                  BEST: {state.bestScore} · WAVE #{state.wave}
                </p>
                <Button
                  type="button"
                  variant="yellow"
                  size="md"
                  className="mt-5"
                  onClick={() => dispatch({ type: 'START' })}
                >
                  <RotateCcw className="h-4 w-4" />
                  DEPLOY AGAIN
                </Button>
              </>
            )}
          </div>
        </div>
      )}

      {/* Low-profile Control Hint Bar (Bottom Edge) */}
      <div className="pointer-events-none absolute bottom-2.5 left-1/2 z-20 hidden -translate-x-1/2 sm:flex items-center gap-4 whitespace-nowrap rounded-full border border-white/10 bg-[#0B0E14]/80 px-4 py-1 font-mono text-[11px] text-slate-400 backdrop-blur-sm">
        <span>← → / A D / Mouse to move · Space to fire · P to pause</span>
        <span className="text-slate-600">|</span>
        <span>
          Power-ups: <span className="text-[#4ADE80]">try/catch</span> ·{' '}
          <span className="text-[#22D3EE]">async/await</span> ·{' '}
          <span className="text-[#FF4D8D]">git reset</span>
        </span>
      </div>

      {/* Mobile Touch Keys */}
      <div
        onPointerDown={(e) => e.stopPropagation()}
        className="absolute inset-x-3 bottom-3 z-20 grid grid-cols-3 gap-2 sm:hidden"
      >
        <button
          type="button"
          onPointerDown={() => {
            keysHeldRef.current.left = true;
          }}
          onPointerUp={() => {
            keysHeldRef.current.left = false;
          }}
          onPointerLeave={() => {
            keysHeldRef.current.left = false;
          }}
          className="rounded-xl border-2 border-white/20 bg-[#0B0E14]/90 py-2.5 font-mono text-xs font-bold text-white backdrop-blur-md active:bg-[#FFD43B] active:text-[#0B0E14]"
        >
          ← LEFT
        </button>
        <button
          type="button"
          onClick={() => {
            if (state.status !== 'playing') dispatch({ type: 'START' });
            else fireCode();
          }}
          className="rounded-xl border-2 border-[#22D3EE] bg-[#0B192C]/90 py-2.5 font-mono text-xs font-bold text-[#22D3EE] backdrop-blur-md active:bg-[#22D3EE] active:text-[#0B0E14]"
        >
          FIRE CODE
        </button>
        <button
          type="button"
          onPointerDown={() => {
            keysHeldRef.current.right = true;
          }}
          onPointerUp={() => {
            keysHeldRef.current.right = false;
          }}
          onPointerLeave={() => {
            keysHeldRef.current.right = false;
          }}
          className="rounded-xl border-2 border-white/20 bg-[#0B0E14]/90 py-2.5 font-mono text-xs font-bold text-white backdrop-blur-md active:bg-[#FFD43B] active:text-[#0B0E14]"
        >
          RIGHT →
        </button>
      </div>
    </div>
  );
}
