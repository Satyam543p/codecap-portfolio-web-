import { useEffect, useRef } from 'react';
import { gsap, registerGsap, ScrollTrigger } from '../../lib/gsap';

registerGsap();

export interface BlueprintStoryBackdropProps {
  pathname: string;
  verticalOnly?: boolean;
}

const STARS = [
  { top: '14%', left: '8%', size: 22, color: '#FFD43B', depth: 70 },
  { top: '26%', left: '91%', size: 26, color: '#22D3EE', depth: 110 },
  { top: '44%', left: '5%', size: 18, color: '#FF4D8D', depth: 90 },
  { top: '56%', left: '93%', size: 24, color: '#4ADE80', depth: 130 },
  { top: '74%', left: '7%', size: 22, color: '#A855F7', depth: 85 },
  { top: '85%', left: '89%', size: 20, color: '#FFD43B', depth: 120 },
  { top: '34%', left: '48%', size: 16, color: '#FFD43B', depth: 60 },
  { top: '68%', left: '52%', size: 18, color: '#22D3EE', depth: 95 },
];

/**
 * High-kick kinetic artist background:
 * 1. Mouse-illuminated Neon Blueprint Grid (grid lines light up under your cursor).
 * 2. Vibrant multi-color cursor spotlight aura.
 * 3. Visible kinetic outlined display bands gliding horizontally on scroll.
 * 4. Rotating orbital drafting rings + parallax star nodes.
 */
export function BlueprintStoryBackdrop({
  pathname,
  verticalOnly = false,
}: BlueprintStoryBackdropProps) {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const mm = gsap.matchMedia();

    mm.add('(prefers-reduced-motion: no-preference)', () => {
      // 0. Scroll-drawn vertical Blueprint Circuit Thread + node lighting
      const thread = root.querySelector<SVGPathElement>('[data-blueprint-thread]');
      if (thread) {
        const len = thread.getTotalLength() || 820;
        gsap.set(thread, { strokeDasharray: len, strokeDashoffset: len });
        gsap.to(thread, {
          strokeDashoffset: 0,
          ease: 'none',
          scrollTrigger: {
            trigger: document.body,
            start: 'top top',
            end: 'bottom bottom',
            scrub: 0.25,
          },
        });
      }

      const nodes = Array.from(
        root.querySelectorAll<SVGCircleElement>('[data-thread-node]')
      );
      nodes.forEach((node, idx) => {
        const threshold = (idx + 1) * 0.22;
        ScrollTrigger.create({
          trigger: document.body,
          start: 'top top',
          end: 'bottom bottom',
          onUpdate: (self) => {
            const active = self.progress >= threshold;
            node.setAttribute('fill', active ? '#FFD43B' : '#0B0E14');
            node.setAttribute('r', active ? '6.5' : '5');
          },
        });
      });

      requestAnimationFrame(() => ScrollTrigger.refresh());

      // 1. Kinetic horizontal watermark bands
      const bandA = root.querySelector<HTMLElement>('[data-kinetic-band="a"]');
      const bandB = root.querySelector<HTMLElement>('[data-kinetic-band="b"]');
      if (bandA) {
        gsap.fromTo(
          bandA,
          { xPercent: -8 },
          {
            xPercent: 10,
            ease: 'none',
            scrollTrigger: {
              trigger: document.documentElement,
              start: 'top top',
              end: 'bottom bottom',
              scrub: true,
            },
          }
        );
      }
      if (bandB) {
        gsap.fromTo(
          bandB,
          { xPercent: 10 },
          {
            xPercent: -10,
            ease: 'none',
            scrollTrigger: {
              trigger: document.documentElement,
              start: 'top top',
              end: 'bottom bottom',
              scrub: true,
            },
          }
        );
      }

      // 2. Rotating orbital rings
      const rings = Array.from(
        root.querySelectorAll<HTMLElement>('[data-orbital-ring]')
      );
      rings.forEach((ring, idx) => {
        gsap.to(ring, {
          rotation: idx % 2 === 0 ? 220 : -190,
          ease: 'none',
          scrollTrigger: {
            trigger: document.documentElement,
            start: 'top top',
            end: 'bottom bottom',
            scrub: true,
          },
        });
      });

      // 3. Parallax stars
      const stars = Array.from(
        root.querySelectorAll<HTMLElement>('[data-star-depth]')
      );
      for (const el of stars) {
        const depth = Number(el.dataset.starDepth ?? '80');
        gsap.fromTo(
          el,
          { y: 0, rotation: 0 },
          {
            y: -depth,
            rotation: 45,
            ease: 'none',
            scrollTrigger: {
              trigger: document.documentElement,
              start: 'top top',
              end: 'bottom bottom',
              scrub: true,
            },
          }
        );
      }

      // 4. Mouse-illuminated blueprint grid + cursor aura
      if (window.matchMedia('(pointer: fine)').matches) {
        const litGrid = root.querySelector<HTMLElement>('[data-lit-grid]');
        const aura = root.querySelector<HTMLElement>('[data-cursor-aura]');
        const auraX = aura
          ? gsap.quickTo(aura, 'x', { duration: 0.35, ease: 'power2.out' })
          : null;
        const auraY = aura
          ? gsap.quickTo(aura, 'y', { duration: 0.35, ease: 'power2.out' })
          : null;

        const onMove = (e: PointerEvent) => {
          auraX?.(e.clientX - 240);
          auraY?.(e.clientY - 240);
          if (litGrid) {
            litGrid.style.setProperty('--mx', `${e.clientX}px`);
            litGrid.style.setProperty('--my', `${e.clientY}px`);
          }
        };

        window.addEventListener('pointermove', onMove, { passive: true });
        return () => window.removeEventListener('pointermove', onMove);
      }
      return undefined;
    });

    return () => mm.revert();
  }, [pathname]);

  return (
    <div
      ref={rootRef}
      aria-hidden="true"
      className="fixed inset-0 z-0 pointer-events-none overflow-hidden"
    >
      {!verticalOnly && (
        <>
          {/* Mouse-Illuminated Neon Blueprint Grid */}
      <div
        data-lit-grid
        className="hidden md:block absolute inset-0 opacity-60"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(255, 212, 59, 0.28) 1px, transparent 1px), linear-gradient(to bottom, rgba(34, 211, 238, 0.26) 1px, transparent 1px)',
          backgroundSize: '36px 36px',
          maskImage:
            'radial-gradient(280px circle at var(--mx, 50vw) var(--my, 35vh), #000 0%, transparent 100%)',
          WebkitMaskImage:
            'radial-gradient(280px circle at var(--mx, 50vw) var(--my, 35vh), #000 0%, transparent 100%)',
        }}
      />

      {/* Vibrant Cursor Spotlight Aura */}
      <div
        data-cursor-aura
        className="hidden md:block absolute top-0 left-0 h-[480px] w-[480px] rounded-full blur-3xl opacity-[0.14]"
        style={{
          background:
            'radial-gradient(circle, #FFD43B 0%, #FF4D8D 38%, #22D3EE 68%, transparent 80%)',
        }}
      />

      {/* Kinetic Outlined Display Watermark Bands */}
      <div
        data-kinetic-band="a"
        className="hidden md:block absolute top-[24vh] -left-[12vw] whitespace-nowrap font-display text-[clamp(72px,11vw,160px)] font-extrabold tracking-tight opacity-[0.10] select-none"
        style={{
          color: 'transparent',
          WebkitTextStroke: '2px #FFD43B',
        }}
      >
        SATYAM PANDEY · MERN · APPLIED AI · GATECONSOLE ·
      </div>

      <div
        data-kinetic-band="b"
        className="hidden md:block absolute top-[64vh] -left-[14vw] whitespace-nowrap font-display text-[clamp(72px,11vw,160px)] font-extrabold tracking-tight opacity-[0.09] select-none"
        style={{
          color: 'transparent',
          WebkitTextStroke: '2px #22D3EE',
        }}
      >
        LANGGRAPH · FASTAPI · IIT ROPAR · @SATYAM543P ·
      </div>

      {/* Visible Rotating Orbital Rings */}
      <div
        data-orbital-ring
        className="hidden lg:block absolute top-20 right-[4%] w-64 h-64 opacity-[0.26] text-neo-yellow"
      >
        <svg viewBox="0 0 200 200" className="w-full h-full">
          <circle
            cx="100"
            cy="100"
            r="88"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeDasharray="10 8"
          />
          <circle
            cx="100"
            cy="100"
            r="62"
            fill="none"
            stroke="#22D3EE"
            strokeWidth="2"
            strokeDasharray="18 10"
          />
          <line x1="100" y1="2" x2="100" y2="26" stroke="currentColor" strokeWidth="2.5" />
          <line x1="100" y1="174" x2="100" y2="198" stroke="currentColor" strokeWidth="2.5" />
        </svg>
      </div>

      <div
        data-orbital-ring
        className="hidden lg:block absolute bottom-20 left-[3%] w-60 h-60 opacity-[0.22] text-neo-pink"
      >
        <svg viewBox="0 0 200 200" className="w-full h-full">
          <circle
            cx="100"
            cy="100"
            r="84"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeDasharray="12 8"
          />
          <rect
            x="48"
            y="48"
            width="104"
            height="104"
            rx="18"
            fill="none"
            stroke="#4ADE80"
            strokeWidth="2"
          />
        </svg>
      </div>
        </>
      )}

      {/* Left-Gutter Scroll-Drawn Vertical Blueprint Circuit Thread */}
      <svg
        viewBox="0 0 64 800"
        preserveAspectRatio="none"
        className="hidden lg:block absolute left-2 xl:left-5 top-[10vh] h-[78vh] w-12"
      >
        <path
          d="M 28 20 L 28 190 L 44 210 L 44 390 L 20 415 L 20 595 L 36 620 L 36 780"
          fill="none"
          stroke="#232938"
          strokeWidth="2"
          strokeDasharray="6 6"
        />
        <path
          data-blueprint-thread
          d="M 28 20 L 28 190 L 44 210 L 44 390 L 20 415 L 20 595 L 36 620 L 36 780"
          fill="none"
          stroke="#FFD43B"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <circle data-thread-node cx="28" cy="190" r="5" fill="#0B0E14" stroke="#FFD43B" strokeWidth="2" />
        <circle data-thread-node cx="44" cy="390" r="5" fill="#0B0E14" stroke="#22D3EE" strokeWidth="2" />
        <circle data-thread-node cx="20" cy="595" r="5" fill="#0B0E14" stroke="#4ADE80" strokeWidth="2" />
        <circle data-thread-node cx="36" cy="780" r="5" fill="#0B0E14" stroke="#FF4D8D" strokeWidth="2" />
      </svg>

      {/* Parallax Vector Stars */}
      {!verticalOnly &&
        STARS.map((s, idx) => (
        <div
          key={idx}
          data-star-depth={s.depth}
          style={{ top: s.top, left: s.left, color: s.color }}
          className="hidden md:block absolute opacity-[0.38]"
        >
          <svg width={s.size} height={s.size} viewBox="0 0 32 32" fill="none">
            <path
              d="M16 2L19.5 12.5L30 16L19.5 19.5L16 30L12.5 19.5L2 16L12.5 12.5L16 2Z"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinejoin="round"
            />
          </svg>
        </div>
      ))}
    </div>
  );
}
