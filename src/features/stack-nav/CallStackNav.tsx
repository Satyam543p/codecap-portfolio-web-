import { ChevronDown, ChevronUp, Command, X } from 'lucide-react';
import { useState } from 'react';
import type { Project } from '../../content';
import { Glass } from '../../ui';
import { STACK_FRAMES, type StackFrameId } from './useActiveFrame';

export interface CallStackNavProps {
  activeFrame: StackFrameId;
  activeProject: Project | null;
  onPopProject: () => void;
  onOpenCommand: () => void;
}

export function CallStackNav({
  activeFrame,
  activeProject,
  onPopProject,
  onOpenCommand,
}: CallStackNavProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const activeIndex = STACK_FRAMES.findIndex((f) => f.id === activeFrame);
  const currentLabel = activeProject
    ? `work() › ${activeProject.slug}()`
    : (STACK_FRAMES[activeIndex]?.label ?? 'main()');

  return (
    <>
      {/* Desktop bottom-left glass Call Stack */}
      <nav
        aria-label="Call stack navigation"
        className="hidden md:block fixed bottom-6 left-6 z-30 w-56"
      >
        <Glass className="p-2.5 space-y-2">
          <div className="flex items-center justify-between px-1.5 pb-1 border-b border-ink/18 font-mono-data text-[11px] text-ink-soft">
            <span>call stack</span>
            <button
              type="button"
              onClick={onOpenCommand}
              aria-label="Open command line (Ctrl+K or /)"
              className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-[var(--r-panel)] border border-ink/25 bg-well text-ink hover:bg-paper cursor-pointer"
            >
              <Command className="h-3 w-3" aria-hidden="true" />
              <span>K</span>
            </button>
          </div>

          {activeProject && (
            <div className="flex items-center justify-between gap-1 px-2 py-1.5 rounded-[var(--r-panel)] bg-marigold text-on-marigold border-[1.5px] border-ink font-mono-data text-[12px]">
              <span className="truncate" title={`work() › ${activeProject.slug}()`}>
                work() › {activeProject.slug}()
              </span>
              <button
                type="button"
                onClick={onPopProject}
                aria-label="Pop project frame"
                className="p-0.5 rounded hover:bg-ink/10 cursor-pointer shrink-0"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          )}

          {/* Stack renders main() at bottom, contact() at top */}
          <ul className="flex flex-col-reverse gap-1">
            {STACK_FRAMES.map((frame, index) => {
              const isCurrent = !activeProject && index === activeIndex;
              const isVisited = index <= activeIndex;

              const frameStyle = isCurrent
                ? 'bg-marigold text-on-marigold border-[1.5px] border-ink font-medium'
                : isVisited
                  ? 'bg-sheet/80 text-ink border border-ink/45 hover:bg-paper'
                  : 'bg-transparent text-ink-soft border border-dashed border-ink/35 hover:text-ink hover:border-ink/60';

              return (
                <li key={frame.id}>
                  <a
                    href={`#${frame.id}`}
                    aria-current={isCurrent ? 'location' : undefined}
                    className={`block px-2.5 py-1.5 rounded-[var(--r-panel)] font-mono-data text-[13px] transition-colors ${frameStyle}`}
                  >
                    {frame.label}
                  </a>
                </li>
              );
            })}
          </ul>
        </Glass>
      </nav>

      {/* Mobile collapsed bottom bar (non-overlapping with bottom padding on main) */}
      <nav
        aria-label="Mobile call stack navigation"
        className="md:hidden fixed bottom-3 left-3 right-3 z-30"
      >
        <Glass className="p-2 space-y-2">
          {mobileOpen && (
            <ul className="flex flex-col-reverse gap-1 pb-1 border-b border-ink/18">
              {STACK_FRAMES.map((frame, index) => {
                const isCurrent = !activeProject && index === activeIndex;
                const isVisited = index <= activeIndex;
                return (
                  <li key={frame.id}>
                    <a
                      href={`#${frame.id}`}
                      aria-current={isCurrent ? 'location' : undefined}
                      onClick={() => setMobileOpen(false)}
                      className={`block px-3 py-2 rounded-[var(--r-panel)] font-mono-data text-[13px] ${
                        isCurrent
                          ? 'bg-marigold text-on-marigold border-[1.5px] border-ink font-medium'
                          : isVisited
                            ? 'bg-sheet/80 text-ink border border-ink/45'
                            : 'text-ink-soft border border-dashed border-ink/35'
                      }`}
                    >
                      {frame.label}
                    </a>
                  </li>
                );
              })}
            </ul>
          )}

          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              aria-expanded={mobileOpen}
              className="flex-1 flex items-center justify-between gap-2 px-3 py-2 min-h-[40px] rounded-[var(--r-panel)] bg-marigold text-on-marigold border-[1.5px] border-ink font-mono-data text-[13px] font-medium cursor-pointer"
            >
              <span className="truncate">{currentLabel}</span>
              {mobileOpen ? (
                <ChevronDown className="h-4 w-4 shrink-0" aria-hidden="true" />
              ) : (
                <ChevronUp className="h-4 w-4 shrink-0" aria-hidden="true" />
              )}
            </button>

            {activeProject && (
              <button
                type="button"
                onClick={onPopProject}
                aria-label="Pop project frame"
                className="px-2.5 py-2 min-h-[40px] rounded-[var(--r-panel)] border border-ink/30 bg-sheet text-ink font-mono-data text-[12px] cursor-pointer"
              >
                Pop
              </button>
            )}

            <button
              type="button"
              onClick={onOpenCommand}
              aria-label="Open command line"
              className="px-3 py-2 min-h-[40px] rounded-[var(--r-panel)] border border-ink/30 bg-well text-ink font-mono-data text-[12px] cursor-pointer"
            >
              ⌘K
            </button>
          </div>
        </Glass>
      </nav>
    </>
  );
}
