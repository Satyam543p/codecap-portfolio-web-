import { useEffect } from 'react';
import { gsap, registerGsap, ScrollTrigger } from '../../lib/gsap';

registerGsap();

export interface BlueprintMotionProps {
  pathname: string;
}

/**
 * Lazy-loaded GSAP ScrollTrigger choreography:
 * - Razor-thin top scroll progress rule
 * - Subtle blueprint grid parallax
 * - Crisp scroll-linked reveal on [data-scroll-reveal] elements
 * Strictly wrapped in gsap.matchMedia() for prefers-reduced-motion.
 */
export function BlueprintMotion({ pathname }: BlueprintMotionProps) {
  useEffect(() => {
    const mm = gsap.matchMedia();

    mm.add('(prefers-reduced-motion: no-preference)', () => {
      // 1. Top 2px Electric Yellow scroll progress bar
      const progressBar = document.querySelector('[data-scroll-progress]');
      if (progressBar) {
        gsap.fromTo(
          progressBar,
          { scaleX: 0, transformOrigin: 'left center' },
          {
            scaleX: 1,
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

      // 2. Subtle blueprint grid parallax
      const canvas = document.querySelector('.bg-grid-canvas');
      if (canvas) {
        gsap.to(canvas, {
          backgroundPositionY: '-72px',
          ease: 'none',
          scrollTrigger: {
            trigger: document.documentElement,
            start: 'top top',
            end: 'bottom bottom',
            scrub: true,
          },
        });
      }

      // 3. Scroll-linked stagger & reveal on route blocks
      const targets = gsap.utils.toArray<HTMLElement>('[data-scroll-reveal]');
      if (targets.length > 0) {
        ScrollTrigger.batch(targets, {
          start: 'top 90%',
          once: true,
          onEnter: (batch) => {
            gsap.fromTo(
              batch,
              { y: 20, opacity: 0.72 },
              {
                y: 0,
                opacity: 1,
                duration: 0.36,
                stagger: 0.08,
                ease: 'power2.out',
                clearProps: 'transform,opacity',
              }
            );
          },
        });
      }
    });

    return () => mm.revert();
  }, [pathname]);

  return null;
}
