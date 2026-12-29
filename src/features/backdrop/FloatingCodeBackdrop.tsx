import { useRef } from 'react';
import { gsap, registerGsap, useGSAP } from '../../lib/gsap';

registerGsap();

interface GlyphItem {
  id: string;
  depth: 24 | 48 | 80;
  posClass: string;
  accent?: boolean;
  svg: React.ReactNode;
}

const GLYPHS: GlyphItem[] = [
  {
    id: 'braces',
    depth: 24,
    posClass: 'top-[14vh] left-4 xl:left-10',
    svg: (
      <svg width="44" height="44" viewBox="0 0 44 44" fill="none">
        <path
          d="M16 8C12 8 11 10 11 14V18C11 20 9 22 7 22C9 22 11 24 11 26V30C11 34 12 36 16 36"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <path
          d="M28 8C32 8 33 10 33 14V18C33 20 35 22 37 22C35 22 33 24 33 26V30C33 34 32 36 28 36"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </svg>
    ),
  },
  {
    id: 'arrow-fn',
    depth: 48,
    posClass: 'top-[32vh] right-4 xl:right-10',
    accent: true,
    svg: (
      <svg width="48" height="32" viewBox="0 0 48 32" fill="none">
        <path
          d="M6 12H22M6 20H22"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <path
          d="M26 7L40 16L26 25"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    ),
  },
  {
    id: 'stack-frames',
    depth: 80,
    posClass: 'top-[54vh] left-4 xl:left-10',
    svg: (
      <svg width="46" height="46" viewBox="0 0 46 46" fill="none">
        <rect
          x="7"
          y="8"
          width="32"
          height="8"
          rx="2"
          stroke="currentColor"
          strokeWidth="1.5"
        />
        <rect
          x="7"
          y="20"
          width="32"
          height="8"
          rx="2"
          stroke="currentColor"
          strokeWidth="1.5"
        />
        <rect
          x="7"
          y="32"
          width="32"
          height="8"
          rx="2"
          stroke="currentColor"
          strokeWidth="1.5"
        />
      </svg>
    ),
  },
  {
    id: 'binary-tree',
    depth: 48,
    posClass: 'top-[72vh] right-4 xl:right-10',
    svg: (
      <svg width="48" height="44" viewBox="0 0 48 44" fill="none">
        <circle cx="24" cy="8" r="4" stroke="currentColor" strokeWidth="1.5" />
        <circle cx="12" cy="24" r="4" stroke="currentColor" strokeWidth="1.5" />
        <circle cx="36" cy="24" r="4" stroke="currentColor" strokeWidth="1.5" />
        <circle cx="8" cy="38" r="3" stroke="currentColor" strokeWidth="1.5" />
        <circle cx="18" cy="38" r="3" stroke="currentColor" strokeWidth="1.5" />
        <path
          d="M21 11L15 21M27 11L33 21M11 28L9 35M14 28L17 35"
          stroke="currentColor"
          strokeWidth="1.5"
        />
      </svg>
    ),
  },
  {
    id: 'terminal-prompt',
    depth: 24,
    posClass: 'top-[86vh] left-5 xl:left-12',
    svg: (
      <svg width="44" height="36" viewBox="0 0 44 36" fill="none">
        <path
          d="M8 10L18 18L8 26"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M22 26H36"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </svg>
    ),
  },
];

export function FloatingCodeBackdrop() {
  const rootRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const root = rootRef.current;
      if (!root) return;

      const mm = gsap.matchMedia();

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const items = Array.from(
          root.querySelectorAll<HTMLElement>('[data-depth]')
        );

        for (const el of items) {
          const depth = Number(el.dataset.depth ?? '24');
          gsap.to(el, {
            y: -depth,
            ease: 'none',
            scrollTrigger: {
              trigger: document.documentElement,
              start: 'top top',
              end: 'bottom bottom',
              scrub: true,
            },
          });
        }

        // Subtle pointer offset (<= 10px) on fine pointers only
        if (window.matchMedia('(pointer: fine)').matches) {
          const xSetters = items.map((el) =>
            gsap.quickTo(el, 'x', { duration: 0.45, ease: 'power2.out' })
          );

          const onMove = (e: PointerEvent) => {
            const normX = e.clientX / window.innerWidth - 0.5;
            items.forEach((el, idx) => {
              const depth = Number(el.dataset.depth ?? '24');
              const factor = depth === 80 ? 10 : depth === 48 ? 6 : 3;
              xSetters[idx]?.(normX * factor);
            });
          };

          window.addEventListener('pointermove', onMove, { passive: true });
          return () => window.removeEventListener('pointermove', onMove);
        }
        return undefined;
      });
    },
    { scope: rootRef }
  );

  return (
    <div
      ref={rootRef}
      aria-hidden="true"
      className="hidden lg:block pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      {GLYPHS.map((g) => (
        <div
          key={g.id}
          data-depth={g.depth}
          className={`absolute ${g.posClass} ${
            g.accent ? 'text-cobalt opacity-[0.16]' : 'text-ink opacity-[0.11]'
          }`}
        >
          {g.svg}
        </div>
      ))}
    </div>
  );
}
