import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

const PATROL_TEASE_LINES = [
  'i see u 👀',
  'nice code_',
  '0xBUG_HERE',
  'watching u…',
  'patrolling~',
];

const DODGE_TEASE_LINES = [
  'nope! 💨',
  'too slow!',
  'missed me!',
  'hehe >:)',
  'cant catch me!',
];

const CLICK_QUIPS = [
  '0xBUG_HERE',
  'ship it!',
  '0 errors btw',
  'try ARCADE ↗',
  'ask CodeCaptain!',
] as const;

const VIRUS_SIZE = 56;
const HALF_VIRUS = VIRUS_SIZE / 2;
const MAX_DODGES = 2;

interface Point {
  x: number;
  y: number;
}

function getVisiblePerches(): HTMLElement[] {
  return Array.from(document.querySelectorAll<HTMLElement>('[data-virus-perch]')).filter(
    (el) => {
      const r = el.getBoundingClientRect();
      return (
        r.width > 90 &&
        r.height > 60 &&
        r.bottom > 90 &&
        r.top < window.innerHeight - 60
      );
    },
  );
}

/** Fallback perimeter rect when a page has no visible perch elements. */
function getFallbackViewportRect(): {
  left: number;
  top: number;
  right: number;
  bottom: number;
  width: number;
  height: number;
} {
  const left = 36;
  const top = 110;
  const right = Math.max(left + 180, window.innerWidth - 36);
  const bottom = Math.max(top + 160, window.innerHeight - 72);
  return {
    left,
    top,
    right,
    bottom,
    width: right - left,
    height: bottom - top,
  };
}

/** Map normalized perimeter t ∈ [0, 1) onto the border of `rect` so the virus's feet sit on the edge. */
function pointOnRectPerimeter(
  rect: { left: number; top: number; right: number; bottom: number; width: number; height: number },
  t: number,
): Point {
  const norm = ((t % 1) + 1) % 1;
  const padTop = rect.top - VIRUS_SIZE + 8;
  const padBottom = rect.bottom - 10;
  const padLeft = rect.left - HALF_VIRUS;
  const padRight = rect.right - HALF_VIRUS;

  let x = padLeft;
  let y = padTop;

  if (norm < 0.25) {
    const u = norm / 0.25;
    x = padLeft + u * rect.width;
    y = padTop;
  } else if (norm < 0.5) {
    const u = (norm - 0.25) / 0.25;
    x = rect.right - HALF_VIRUS + 14;
    y = rect.top - HALF_VIRUS + u * rect.height;
  } else if (norm < 0.75) {
    const u = (norm - 0.5) / 0.25;
    x = padRight - u * rect.width;
    y = padBottom;
  } else {
    const u = (norm - 0.75) / 0.25;
    x = rect.left - HALF_VIRUS - 14;
    y = rect.bottom - HALF_VIRUS - u * rect.height;
  }

  const minTop = window.innerWidth < 768 ? 104 : 84;
  return {
    x: Math.max(16, Math.min(window.innerWidth - VIRUS_SIZE - 16, x)),
    y: Math.max(minTop, Math.min(window.innerHeight - VIRUS_SIZE - 16, y)),
  };
}

export function CuteVirusEntity() {
  const navigate = useNavigate();
  const location = useLocation();

  const [renderPos, setRenderPos] = useState<Point>({ x: 120, y: 160 });
  const [walkPhase, setWalkPhase] = useState(0);
  const [jumping, setJumping] = useState(false);
  const [popping, setPopping] = useState(false);
  const [winded, setWinded] = useState(false);
  const [tease, setTease] = useState('0xBUG_HERE');
  const [eyeOffset, setEyeOffset] = useState<Point>({ x: 0, y: 0 });
  const [facing, setFacing] = useState<1 | -1>(1);
  const [viewportWidth, setViewportWidth] = useState(1280);
  const [hiddenByPage, setHiddenByPage] = useState(false);

  const virusRef = useRef<HTMLButtonElement>(null);
  const quipIndexRef = useRef(0);
  const simRef = useRef({
    perchEl: null as HTMLElement | null,
    t: 0.08,
    dir: 1 as 1 | -1,
    sprintUntil: 0,
    dodgeCooldownUntil: 0,
    dodgesLeft: MAX_DODGES,
    windedUntil: 0,
    nextHopAt: 0,
    phase: 0,
    currentX: 120,
    currentY: 160,
  });

  const isArcade =
    location.pathname === '/arcade' ||
    location.pathname.startsWith('/admin') ||
    location.pathname.startsWith('/writing') ||
    hiddenByPage;

  useEffect(() => {
    const syncHidden = () => {
      setHiddenByPage(document.body.dataset.hideMascot === 'true');
    };
    syncHidden();
    window.addEventListener('codecap:mascot-visibility', syncHidden);
    return () => window.removeEventListener('codecap:mascot-visibility', syncHidden);
  }, [location.pathname]);

  // Track viewport width so speech bubble never clips off-screen
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const updateWidth = () => setViewportWidth(window.innerWidth);
    updateWidth();
    window.addEventListener('resize', updateWidth, { passive: true });
    return () => window.removeEventListener('resize', updateWidth);
  }, []);

  // Re-initialize perch on route change
  useEffect(() => {
    if (isArcade) return;
    let cancelled = false;
    const timer = window.setTimeout(() => {
      if (cancelled) return;
      const perches = getVisiblePerches();
      simRef.current.perchEl = perches.length > 0 ? (perches[0] ?? null) : null;
      simRef.current.t = 0.06;
      simRef.current.dodgesLeft = MAX_DODGES;
      simRef.current.windedUntil = 0;
      simRef.current.nextHopAt = performance.now() + 5800;
      setWinded(false);
    }, 80);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [isArcade, location.pathname]);

  // Cursor eye-tracking + evasive dodge reflex
  useEffect(() => {
    if (isArcade) return;

    const triggerDodge = (cursorX: number, cursorY: number) => {
      const sim = simRef.current;
      const now = performance.now();
      if (now < sim.dodgeCooldownUntil || now < sim.windedUntil) return;

      if (sim.dodgesLeft <= 0) {
        sim.windedUntil = now + 2800;
        setWinded(true);
        setTease('ok ok u got me 😵');
        return;
      }

      sim.dodgesLeft -= 1;
      sim.dodgeCooldownUntil = now + 620;
      sim.sprintUntil = now + 750;

      const perches = getVisiblePerches();
      const otherPerches = perches.filter((p) => p !== sim.perchEl);

      if (otherPerches.length > 0 && (sim.dodgesLeft === 0 || Math.random() < 0.55)) {
        const next = otherPerches[Math.floor(Math.random() * otherPerches.length)]!;
        sim.perchEl = next;
        sim.t = Math.random() * 0.85;
        setJumping(true);
        window.setTimeout(() => setJumping(false), 440);
      } else {
        const dx = sim.currentX + HALF_VIRUS - cursorX;
        const dy = sim.currentY + HALF_VIRUS - cursorY;
        sim.dir = dx + dy >= 0 ? 1 : -1;
        setFacing(sim.dir);
      }

      setTease(
        DODGE_TEASE_LINES[Math.floor(Math.random() * DODGE_TEASE_LINES.length)] ?? 'nope! 💨',
      );
    };

    const onMouseMove = (e: MouseEvent) => {
      const el = virusRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const distPx = Math.hypot(e.clientX - cx, e.clientY - cy);
      const angle = Math.atan2(e.clientY - cy, e.clientX - cx);
      const pupilDist = Math.min(3.6, distPx / 36);

      setEyeOffset({
        x: Math.cos(angle) * pupilDist,
        y: Math.sin(angle) * pupilDist,
      });

      if (distPx < 86) {
        triggerDodge(e.clientX, e.clientY);
      }
    };

    window.addEventListener('mousemove', onMouseMove, { passive: true });
    return () => window.removeEventListener('mousemove', onMouseMove);
  }, [isArcade, location.pathname]);

  // Continuous boundary-walking loop with scuttling legs (re-binds cleanly on route change)
  useEffect(() => {
    if (isArcade) return;
    if (
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }

    let rafId = 0;
    let hopTimeoutId = 0;
    let last = performance.now();

    const step = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
      last = now;
      const sim = simRef.current;

      if (sim.windedUntil > 0 && now >= sim.windedUntil) {
        sim.windedUntil = 0;
        sim.dodgesLeft = MAX_DODGES;
        setWinded(false);
        setTease(
          PATROL_TEASE_LINES[Math.floor(Math.random() * PATROL_TEASE_LINES.length)] ?? '0xBUG_HERE',
        );
      }

      const perches = getVisiblePerches();
      if (!sim.perchEl || !document.body.contains(sim.perchEl) || !perches.includes(sim.perchEl)) {
        sim.perchEl = perches.length > 0 ? (perches[0] ?? null) : null;
      }

      if (now >= sim.nextHopAt && now > sim.windedUntil && perches.length > 1) {
        const candidates = perches.filter((p) => p !== sim.perchEl);
        if (candidates.length > 0) {
          sim.perchEl = candidates[Math.floor(Math.random() * candidates.length)]!;
          sim.t = Math.random();
          sim.dir = Math.random() < 0.5 ? 1 : -1;
          setFacing(sim.dir);
          setJumping(true);
          setTease(
            PATROL_TEASE_LINES[Math.floor(Math.random() * PATROL_TEASE_LINES.length)] ?? 'watching u…',
          );
          window.clearTimeout(hopTimeoutId);
          hopTimeoutId = window.setTimeout(() => setJumping(false), 460);
        }
        sim.nextHopAt = now + 6200 + Math.random() * 2500;
      }

      const isWindedNow = sim.windedUntil > now;
      const isSprinting = sim.sprintUntil > now;
      const speedPerim = isWindedNow ? 0.012 : isSprinting ? 0.24 : 0.055;

      sim.t = ((sim.t + sim.dir * speedPerim * dt) % 1 + 1) % 1;
      sim.phase += dt * (isWindedNow ? 4 : isSprinting ? 28 : 13);

      const rect = sim.perchEl
        ? sim.perchEl.getBoundingClientRect()
        : getFallbackViewportRect();
      const pt = pointOnRectPerimeter(rect, sim.t);

      const lerp = isSprinting ? 0.28 : 0.16;
      const maxX = Math.max(8, window.innerWidth - 56);
      const maxY = Math.max(80, window.innerHeight - (window.innerWidth < 768 ? 132 : 76));
      const targetX = Math.max(8, Math.min(maxX, pt.x));
      const targetY = Math.max(76, Math.min(maxY, pt.y));
      sim.currentX += (targetX - sim.currentX) * lerp;
      sim.currentY += (targetY - sim.currentY) * lerp;

      setRenderPos({ x: sim.currentX, y: sim.currentY });
      setWalkPhase(sim.phase);

      rafId = window.requestAnimationFrame(step);
    };

    rafId = window.requestAnimationFrame(step);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(hopTimeoutId);
    };
  }, [isArcade, location.pathname]);

  const handleClick = () => {
    // If already showing "try ARCADE ↗" or winded, launch Code Blaster!
    if (winded || tease === 'try ARCADE ↗') {
      void navigate('/arcade');
      return;
    }

    // Cycle through playful developer quips with a snappy pop/bounce
    quipIndexRef.current = (quipIndexRef.current + 1) % CLICK_QUIPS.length;
    setTease(CLICK_QUIPS[quipIndexRef.current] ?? '0xBUG_HERE');

    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (!reducedMotion) {
      setPopping(true);
      window.setTimeout(() => setPopping(false), 260);
    }
  };

  if (isArcade) return null;

  const legA = Math.sin(walkPhase) * 4.5;
  const legB = Math.cos(walkPhase) * 4.5;
  const bodyBob = popping ? -12 : jumping ? -14 : Math.abs(Math.sin(walkPhase)) * -2.5;
  const bodyTilt = jumping ? -10 * facing : Math.sin(walkPhase) * 4.5;
  const mobileScale = viewportWidth < 768 ? 0.78 : 1;
  const bodyScale = (popping ? 1.18 : jumping ? 1.08 : 1) * mobileScale;

  // Keep speech bubble inside viewport horizontally
  const bubbleAlignClass =
    renderPos.x < 96
      ? 'left-0 translate-x-0'
      : renderPos.x > viewportWidth - 160
        ? 'right-0 left-auto translate-x-0'
        : 'left-1/2 -translate-x-1/2';

  return (
    <button
      ref={virusRef}
      type="button"
      onClick={handleClick}
      onDoubleClick={() => void navigate('/arcade')}
      aria-label="Interactive 0xBUG_HERE mascot — click for developer quips or launch Code Blaster arcade"
      style={{
        transform: `translate3d(${renderPos.x}px, ${renderPos.y + bodyBob}px, 0) rotate(${bodyTilt}deg) scale(${bodyScale})`,
      }}
      className="fixed top-0 left-0 z-40 block group cursor-pointer focus-visible:outline-2 focus-visible:outline-neo-yellow will-change-transform transition-[scale] duration-150"
    >
      {/* Crisp, Unclipped Speech Bubble */}
      <span
        className={`absolute -top-8 ${bubbleAlignClass} whitespace-nowrap px-2.5 py-0.5 rounded-full border-2 border-[#050608] shadow-[2px_2px_0_#050608] font-mono-data text-[10px] font-extrabold transition-colors duration-150 ${
          winded
            ? 'bg-neo-lime text-[#0B0D12] animate-bounce'
            : 'bg-neo-yellow text-[#0B0D12]'
        }`}
      >
        {tease}
      </span>

      {/* Cute Neobrutalist Virus SVG with Scuttling Legs & Tracking Eyes */}
      <svg
        width="56"
        height="58"
        viewBox="0 0 56 58"
        fill="none"
        className="drop-shadow-[3px_3px_0_#050608]"
        aria-hidden="true"
      >
        {/* Antennae */}
        <path
          d="M20 12L14 4M36 12L42 4"
          stroke="#050608"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <circle cx="14" cy="4" r="3" fill="#FFD43B" stroke="#050608" strokeWidth="2" />
        <circle cx="42" cy="4" r="3" fill="#4ADE80" stroke="#050608" strokeWidth="2" />

        {/* 4 Animated Scuttling Legs */}
        <path
          d={`M15 41L${10 + legA} ${52 - Math.max(0, legA * 0.6)} M22 44L${20 + legB} ${55 - Math.max(0, legB * 0.6)} M34 44L${36 - legA} ${55 - Math.max(0, -legA * 0.6)} M41 41L${46 - legB} ${52 - Math.max(0, -legB * 0.6)}`}
          stroke="#050608"
          strokeWidth="3.2"
          strokeLinecap="round"
        />

        {/* Body */}
        <rect
          x="8"
          y="11"
          width="40"
          height="34"
          rx="16"
          fill={winded ? '#22D3EE' : '#FF4D8D'}
          stroke="#050608"
          strokeWidth="2.8"
        />

        {/* Cute Virus Spots */}
        <circle cx="14" cy="20" r="2.5" fill="#4ADE80" />
        <circle cx="42" cy="36" r="2.5" fill="#FFD43B" />

        {/* Left & Right Eyes (tracking cursor) */}
        <circle cx="21" cy="26" r="5.5" fill="#F8FAFC" stroke="#050608" strokeWidth="2" />
        <circle cx="35" cy="26" r="5.5" fill="#F8FAFC" stroke="#050608" strokeWidth="2" />
        <circle cx={21 + eyeOffset.x} cy={26 + eyeOffset.y} r="2.4" fill="#050608" />
        <circle cx={35 + eyeOffset.x} cy={26 + eyeOffset.y} r="2.4" fill="#050608" />

        {/* Mischievous Grin or Winded 'o' mouth */}
        {winded ? (
          <circle cx="28" cy="36" r="2.8" fill="#050608" />
        ) : (
          <path
            d="M22 35Q28 39 34 35"
            stroke="#050608"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        )}
      </svg>
    </button>
  );
}
