import { useEffect, useRef, useState } from 'react';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  mass: number;
  color: string;
  alpha: number;
  life?: number;
  maxLife?: number;
  kind: 'ambient' | 'burst' | 'impact';
  glyph?: string;
}

interface CuteSticker {
  id: string;
  xClass: string;
  topClass: string;
  bg: string;
  quip: string;
  kind: 'mug' | 'star' | 'plane' | 'pencil' | 'cloud' | 'heart';
}

const COLORS = ['#FFD43B', '#22D3EE', '#FF4D8D', '#4ADE80', '#A855F7'];
const BURST_GLYPHS = ['✦', '♥', '★', '⚡', '✿'];

const STICKERS: CuteSticker[] = [
  { id: 'mug', xClass: 'left-3 xl:left-8', topClass: 'top-28', bg: '#FFD43B', quip: 'chai & code ☕', kind: 'mug' },
  { id: 'star', xClass: 'right-3 xl:right-8', topClass: 'top-36', bg: '#22D3EE', quip: 'sparkle ✨', kind: 'star' },
  { id: 'plane', xClass: 'left-4 xl:left-10', topClass: 'top-[48%]', bg: '#FF4D8D', quip: 'shipped! 🚀', kind: 'plane' },
  { id: 'pencil', xClass: 'right-4 xl:right-10', topClass: 'top-[54%]', bg: '#4ADE80', quip: 'noted! ✎', kind: 'pencil' },
  { id: 'cloud', xClass: 'left-3 xl:left-9', topClass: 'top-[76%]', bg: '#A855F7', quip: '{ nice! }', kind: 'cloud' },
  { id: 'heart', xClass: 'right-3 xl:right-9', topClass: 'top-[78%]', bg: '#FB923C', quip: '+1 vibe ♥', kind: 'heart' },
];

function StickerSvg({ kind }: { kind: CuteSticker['kind'] }) {
  switch (kind) {
    case 'mug':
      return (
        <svg width="26" height="26" viewBox="0 0 28 28" fill="none" aria-hidden="true">
          <rect x="5" y="9" width="14" height="13" rx="4" fill="#FFFBEB" stroke="#050608" strokeWidth="2.2" />
          <path d="M19 12H22C23.5 12 24 13.2 24 14.5C24 15.8 23.5 17 22 17H19" stroke="#050608" strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="10" cy="15" r="1.2" fill="#050608" />
          <circle cx="14" cy="15" r="1.2" fill="#050608" />
          <path d="M10.5 18Q12 19.5 13.5 18" stroke="#050608" strokeWidth="1.6" strokeLinecap="round" />
          <path d="M10 5Q11 3 12 5M14 5Q15 3 16 5" stroke="#050608" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );
    case 'star':
      return (
        <svg width="26" height="26" viewBox="0 0 28 28" fill="none" aria-hidden="true">
          <path d="M14 3L17 10L24.5 11L19 16L20.5 23.5L14 19.8L7.5 23.5L9 16L3.5 11L11 10L14 3Z" fill="#FFFBEB" stroke="#050608" strokeWidth="2.2" strokeLinejoin="round" />
          <circle cx="12" cy="14" r="1.2" fill="#050608" />
          <circle cx="16" cy="14" r="1.2" fill="#050608" />
        </svg>
      );
    case 'plane':
      return (
        <svg width="26" height="26" viewBox="0 0 28 28" fill="none" aria-hidden="true">
          <path d="M24 5L4 13L11 16.5L14.5 23.5L24 5Z" fill="#FFFBEB" stroke="#050608" strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M11 16.5L24 5" stroke="#050608" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'pencil':
      return (
        <svg width="26" height="26" viewBox="0 0 28 28" fill="none" aria-hidden="true">
          <path d="M18 4L24 10L10 24H4V18L18 4Z" fill="#FFFBEB" stroke="#050608" strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M15 7L21 13" stroke="#050608" strokeWidth="2" />
        </svg>
      );
    case 'cloud':
      return (
        <svg width="26" height="26" viewBox="0 0 28 28" fill="none" aria-hidden="true">
          <path d="M8 21H20C22.8 21 25 18.8 25 16C25 13.5 23.2 11.4 20.8 11C20 7.6 17 5 13.5 5C9.5 5 6.2 8 6 12C4.2 12.6 3 14.2 3 16.2C3 18.9 5.2 21 8 21Z" fill="#FFFBEB" stroke="#050608" strokeWidth="2.2" strokeLinejoin="round" />
          <circle cx="11.5" cy="14.5" r="1.2" fill="#050608" />
          <circle cx="16.5" cy="14.5" r="1.2" fill="#050608" />
        </svg>
      );
    case 'heart':
      return (
        <svg width="26" height="26" viewBox="0 0 28 28" fill="none" aria-hidden="true">
          <path d="M14 23.5C14 23.5 4.5 17.5 4.5 10.8C4.5 7.6 7 5.5 9.8 5.5C11.7 5.5 13.3 6.5 14 8C14.7 6.5 16.3 5.5 18.2 5.5C21 5.5 23.5 7.6 23.5 10.8C23.5 17.5 14 23.5 14 23.5Z" fill="#FFFBEB" stroke="#050608" strokeWidth="2.2" strokeLinejoin="round" />
        </svg>
      );
  }
}

/**
 * Interactive canvas constellation + click-sparks + cute margin stickers for /writing.
 */
export function WritingCuteBackdrop() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [sparkCount, setSparkCount] = useState(0);
  const [poppedId, setPoppedId] = useState<string | null>(null);

  const handleStickerPop = (id: string) => {
    setPoppedId(id);
    setSparkCount((c) => c + 1);
    window.setTimeout(() => {
      setPoppedId((curr) => (curr === id ? null : curr));
    }, 1100);
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    let width = window.innerWidth;
    let height = window.innerHeight;
    const dpr = Math.min(2, window.devicePixelRatio || 1);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const ambientCount = width < 768 ? 14 : 22;
    const particles: Particle[] = Array.from({ length: ambientCount }).map((_, i) => {
      const radius = 2.2 + (i % 3) * 1.1;
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.35,
        vy: (Math.random() - 0.5) * 0.35,
        radius,
        mass: radius * radius,
        color: COLORS[i % COLORS.length] ?? '#FFD43B',
        alpha: 0.42 + Math.random() * 0.28,
        kind: 'ambient',
      };
    });

    const pointer = { x: -9999, y: -9999 };
    let lastScrollY = window.scrollY;

    const onMouseMove = (e: MouseEvent) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
    };

    const onMouseLeave = () => {
      pointer.x = -9999;
      pointer.y = -9999;
    };

    const onScroll = () => {
      const dy = window.scrollY - lastScrollY;
      lastScrollY = window.scrollY;
      for (const p of particles) {
        if (p.kind === 'ambient') {
          p.y = ((p.y - dy * 0.18) % height + height) % height;
        }
      }
    };

    const onClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        target.closest('button, a, input, textarea, article, form, header, aside')
      ) {
        return;
      }
      if (reducedMotion) return;

      setSparkCount((c) => c + 1);
      for (let i = 0; i < 7; i++) {
        const angle = (Math.PI * 2 * i) / 7 + Math.random() * 0.4;
        const speed = 1.1 + Math.random() * 1.6;
        particles.push({
          x: e.clientX,
          y: e.clientY,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 0.6,
          radius: 3,
          mass: 9,
          color: COLORS[i % COLORS.length] ?? '#FFD43B',
          alpha: 0.95,
          life: 0,
          maxLife: 48 + Math.random() * 18,
          kind: 'burst',
          glyph: BURST_GLYPHS[i % BURST_GLYPHS.length],
        });
      }
    };

    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('mousemove', onMouseMove, { passive: true });
    window.addEventListener('mouseleave', onMouseLeave, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('click', onClick, { passive: true });

    let rafId = 0;

    const draw = () => {
      ctx.clearRect(0, 0, width, height);

      if (pointer.x > 0 && pointer.y > 0) {
        const grad = ctx.createRadialGradient(
          pointer.x,
          pointer.y,
          3,
          pointer.x,
          pointer.y,
          190,
        );
        grad.addColorStop(0, 'rgba(34, 211, 238, 0.16)');
        grad.addColorStop(0.45, 'rgba(168, 85, 247, 0.06)');
        grad.addColorStop(1, 'rgba(34, 211, 238, 0)');
        ctx.fillStyle = grad;
        ctx.fillRect(pointer.x - 190, pointer.y - 190, 380, 380);
      }

      const ambientList: Particle[] = [];

      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i]!;

        if (p.kind === 'impact') {
          p.life = (p.life ?? 0) + 1;
          const progress = p.life / (p.maxLife ?? 18);
          if (progress >= 1) {
            particles.splice(i, 1);
            continue;
          }
          ctx.save();
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.radius + progress * 14, 0, Math.PI * 2);
          ctx.strokeStyle = p.color;
          ctx.globalAlpha = (1 - progress) * 0.7;
          ctx.lineWidth = 1.5;
          ctx.stroke();
          ctx.restore();
          continue;
        }

        if (p.kind === 'burst') {
          p.x += p.vx;
          p.y += p.vy;
          p.vy += 0.03;
          p.life = (p.life ?? 0) + 1;
          const progress = p.life / (p.maxLife ?? 50);
          if (progress >= 1) {
            particles.splice(i, 1);
            continue;
          }
          ctx.save();
          ctx.globalAlpha = Math.max(0, 1 - progress);
          ctx.fillStyle = p.color;
          ctx.font = 'bold 14px monospace';
          ctx.fillText(p.glyph ?? '✦', p.x - 6, p.y + 5);
          ctx.restore();
          continue;
        }

        ambientList.push(p);
      }

      if (!reducedMotion) {
        const MAX_SPEED = 1.6;

        // 1. Calm gentle cursor pull & drift (non-distracting)
        for (const p of ambientList) {
          if (pointer.x > 0 && pointer.y > 0) {
            const dx = pointer.x - p.x;
            const dy = pointer.y - p.y;
            const dist = Math.hypot(dx, dy);
            if (dist > 18 && dist < 160) {
              p.vx += (dx / dist) * 0.014;
              p.vy += (dy / dist) * 0.014;
            }
          }

          p.vx *= 0.992;
          p.vy *= 0.992;
          const speed = Math.hypot(p.vx, p.vy);
          if (speed > MAX_SPEED) {
            p.vx = (p.vx / speed) * MAX_SPEED;
            p.vy = (p.vy / speed) * MAX_SPEED;
          }
          p.x = (p.x + p.vx + width) % width;
          p.y = (p.y + p.vy + height) % height;
        }

        // 2. Elastic 2D collisions with conservation of momentum (m1*v1 + m2*v2)
        const restitution = 0.96;
        for (let i = 0; i < ambientList.length; i++) {
          const a = ambientList[i]!;
          for (let j = i + 1; j < ambientList.length; j++) {
            const b = ambientList[j]!;
            const dx = b.x - a.x;
            const dy = b.y - a.y;
            const minDist = a.radius + b.radius;
            const distSq = dx * dx + dy * dy;
            if (distSq >= minDist * minDist || distSq === 0) continue;

            const dist = Math.sqrt(distSq);
            const nx = dx / dist;
            const ny = dy / dist;
            const overlap = minDist - dist;
            const invMassSum = 1 / a.mass + 1 / b.mass;

            // Separate overlapping bodies proportionally to inverse mass
            a.x -= nx * overlap * ((1 / a.mass) / invMassSum);
            a.y -= ny * overlap * ((1 / a.mass) / invMassSum);
            b.x += nx * overlap * ((1 / b.mass) / invMassSum);
            b.y += ny * overlap * ((1 / b.mass) / invMassSum);

            // Relative velocity along collision normal
            const rvx = b.vx - a.vx;
            const rvy = b.vy - a.vy;
            const velAlongNormal = rvx * nx + rvy * ny;
            if (velAlongNormal > 0) continue;

            const impulse = (-(1 + restitution) * velAlongNormal) / invMassSum;
            a.vx -= (impulse / a.mass) * nx;
            a.vy -= (impulse / a.mass) * ny;
            b.vx += (impulse / b.mass) * nx;
            b.vy += (impulse / b.mass) * ny;

            if (-velAlongNormal > 0.25 && particles.length < 55) {
              particles.push({
                x: (a.x * b.radius + b.x * a.radius) / minDist,
                y: (a.y * b.radius + b.y * a.radius) / minDist,
                vx: 0,
                vy: 0,
                radius: 2,
                mass: 1,
                color: a.mass >= b.mass ? a.color : b.color,
                alpha: 0.65,
                life: 0,
                maxLife: 16,
                kind: 'impact',
              });
            }
          }
        }
      }

      // 4. Render celestial bodies & cursor gravity tethers
      for (const p of ambientList) {
        if (!reducedMotion && pointer.x > 0 && pointer.y > 0) {
          const dist = Math.hypot(pointer.x - p.x, pointer.y - p.y);
          if (dist < 175) {
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(pointer.x, pointer.y);
            ctx.strokeStyle = p.color;
            ctx.globalAlpha = (1 - dist / 175) * 0.4;
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        }

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.globalAlpha = p.alpha;
        ctx.fill();
      }

      ctx.globalAlpha = 1;
      if (!reducedMotion) {
        rafId = window.requestAnimationFrame(draw);
      }
    };

    draw();

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseleave', onMouseLeave);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('click', onClick);
    };
  }, []);

  return (
    <>
      {/* Soft Ambient Orbs for Frosted Glass Refraction */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-10 overflow-hidden">
        <div className="absolute -top-24 left-[12%] h-80 w-80 rounded-full bg-neo-yellow/12 blur-[90px]" />
        <div className="absolute top-[38%] right-[10%] h-96 w-96 rounded-full bg-neo-cyan/12 blur-[100px]" />
        <div className="absolute bottom-[-60px] left-[28%] h-80 w-80 rounded-full bg-neo-pink/12 blur-[95px]" />
      </div>

      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-10"
      />

      {/* Cute Interactive Margin Stickers */}
      <div className="pointer-events-none fixed inset-0 z-10 hidden xl:block overflow-hidden">
        {STICKERS.map((s, idx) => {
          const isPopped = poppedId === s.id;
          const tilt = idx % 2 === 0 ? '-rotate-6' : 'rotate-6';
          return (
            <div
              key={s.id}
              className={`pointer-events-auto fixed ${s.xClass} ${s.topClass}`}
            >
              {isPopped && (
                <span className="absolute -top-7 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-neo-yellow text-[#0B0D12] border-2 border-[#050608] px-2 py-0.5 font-mono-data text-[10px] font-extrabold shadow-[2px_2px_0_#050608] animate-bounce">
                  {s.quip}
                </span>
              )}
              <button
                type="button"
                onClick={() => handleStickerPop(s.id)}
                aria-label={`Pop cute ${s.id} sticker`}
                style={{ backgroundColor: s.bg }}
                className={`h-11 w-11 rounded-2xl border-2 border-[#050608] shadow-[3px_3px_0_#050608] flex items-center justify-center transition-transform duration-150 hover:scale-115 hover:rotate-0 active:scale-95 cursor-pointer ${tilt} ${
                  isPopped ? 'scale-125 rotate-0' : ''
                }`}
              >
                <StickerSvg kind={s.kind} />
              </button>
            </div>
          );
        })}
      </div>

      <div
        aria-hidden="true"
        className="pointer-events-none fixed bottom-4 right-5 z-0 hidden xl:flex items-center gap-2 rounded-full border border-white/10 bg-[#0B0E14]/85 px-3 py-1 font-mono-data text-[10px] text-slate-400 backdrop-blur-sm"
      >
        <span className="h-1.5 w-1.5 rounded-full bg-neo-pink animate-pulse" />
        <span>
          click empty canvas for sparks{sparkCount > 0 ? ` (${sparkCount})` : ''}
        </span>
      </div>
    </>
  );
}
