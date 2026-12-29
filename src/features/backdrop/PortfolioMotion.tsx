import { useEffect } from 'react';
import { gsap, registerGsap } from '../../lib/gsap';

registerGsap();

export interface PortfolioMotionProps {
  activeProjectSlug: string | null;
}

/**
 * Calm, tactile GSAP choreography attached after mount so GSAP stays out of
 * the initial synchronous bundle. Respects prefers-reduced-motion.
 */
export function PortfolioMotion({ activeProjectSlug }: PortfolioMotionProps) {
  useEffect(() => {
    const mm = gsap.matchMedia();

    mm.add('(prefers-reduced-motion: no-preference)', () => {
      // First-load settle on main hero (content already in DOM)
      const hero = document.querySelector('#main-heading');
      if (hero) {
        gsap.fromTo(
          hero,
          { y: 12 },
          { y: 0, duration: 0.48, ease: 'power3.out', clearProps: 'transform' }
        );
      }

      // Log rail scroll draw
      const logRail = document.querySelector('[data-motion="log-rail"]');
      if (logRail) {
        gsap.fromTo(
          logRail,
          { scaleY: 0.15, transformOrigin: 'top' },
          {
            scaleY: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: '#log',
              start: 'top 75%',
              end: 'bottom 65%',
              scrub: true,
            },
          }
        );
      }

      // Calm section entrance settle
      const sections = gsap.utils.toArray<HTMLElement>(
        '#work, #log, #play, #contact'
      );
      for (const sec of sections) {
        gsap.fromTo(
          sec,
          { y: 14 },
          {
            y: 0,
            duration: 0.36,
            ease: 'power2.out',
            clearProps: 'transform',
            scrollTrigger: {
              trigger: sec,
              start: 'top 88%',
              once: true,
            },
          }
        );
      }
    });

    return () => mm.revert();
  }, []);

  // Project inspector smooth entrance when a project is opened
  useEffect(() => {
    if (!activeProjectSlug) return;
    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const sheet = document.querySelector('[data-motion="project-dialog"]');
      if (sheet) {
        gsap.fromTo(
          sheet,
          { y: 14, scale: 0.98 },
          {
            y: 0,
            scale: 1,
            duration: 0.28,
            ease: 'power3.out',
            clearProps: 'transform',
          }
        );
      }
    });
    return () => mm.revert();
  }, [activeProjectSlug]);

  return null;
}
