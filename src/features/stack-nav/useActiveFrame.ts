import { useEffect, useState } from 'react';

export const STACK_FRAMES = [
  { id: 'main', label: 'main()' },
  { id: 'work', label: 'work()' },
  { id: 'log', label: 'log()' },
  { id: 'play', label: 'play()' },
  { id: 'contact', label: 'contact()' },
] as const;

export type StackFrameId = (typeof STACK_FRAMES)[number]['id'];

/**
 * Derives the active Call Stack frame from the current scroll position.
 * Scrolling into a section pushes its frame; scrolling back pops it.
 */
export function useActiveFrame(): StackFrameId {
  const [activeId, setActiveId] = useState<StackFrameId>('main');

  useEffect(() => {
    const computeActive = () => {
      const triggerY = window.scrollY + window.innerHeight * 0.35;
      let current: StackFrameId = 'main';

      for (const frame of STACK_FRAMES) {
        const el = document.getElementById(frame.id);
        if (!el) continue;
        const top = el.getBoundingClientRect().top + window.scrollY;
        if (top <= triggerY) {
          current = frame.id;
        }
      }
      setActiveId(current);
    };

    computeActive();
    window.addEventListener('scroll', computeActive, { passive: true });
    window.addEventListener('resize', computeActive, { passive: true });
    return () => {
      window.removeEventListener('scroll', computeActive);
      window.removeEventListener('resize', computeActive);
    };
  }, []);

  return activeId;
}
