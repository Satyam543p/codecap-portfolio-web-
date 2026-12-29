import * as Dialog from '@radix-ui/react-dialog';
import { MessageSquare, X } from 'lucide-react';
import { lazy, Suspense, useCallback, useEffect, useState, type ReactNode } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { BottomDock } from '../components/layout/BottomDock';
import { Footer } from '../components/layout/Footer';
import { TopBar } from '../components/layout/TopBar';
import { MarkdownRenderer } from '../components/ui/MarkdownRenderer';
import { ProjectVisual } from '../components/ui/ProjectVisual';
import { profile, type Project } from '../content';
import { useAgentStore } from '../features/agent/store';
import { CommandPalette } from '../features/command-line';
import { CuteVirusEntity } from '../features/virus-pet';
import { Button, Chip, Glass } from '../ui';
import { FeatureErrorBoundary } from './FeatureErrorBoundary';

const LazyAgentDock = lazy(() =>
  import('../features/agent/components/AgentDock').then((m) => ({
    default: m.AgentDock,
  }))
);

const LazyBlueprintMotion = lazy(() =>
  import('../features/backdrop/BlueprintMotion').then((m) => ({
    default: m.BlueprintMotion,
  }))
);

const LazyStoryBackdrop = lazy(() =>
  import('../features/backdrop/BlueprintStoryBackdrop').then((m) => ({
    default: m.BlueprintStoryBackdrop,
  }))
);

const LazyWritingBackdrop = lazy(() =>
  import('../features/writing-backdrop').then((m) => ({
    default: m.WritingCuteBackdrop,
  }))
);

export interface AppShellProps {
  activeProject: Project | null;
  onInspectProject: (project: Project) => void;
  onPopProject: () => void;
  onAskProject: (project: Project) => void;
  children: ReactNode;
}

export function AppShell({
  activeProject,
  onInspectProject,
  onPopProject,
  onAskProject,
  children,
}: AppShellProps) {
  const navigate = useNavigate();
  const location = useLocation();

  const [commandOpen, setCommandOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const agentOpen = useAgentStore((s) => s.open);
  const setAgentOpen = useAgentStore((s) => s.setOpen);
  const setAgentContext = useAgentStore((s) => s.setContext);
  const sendToAgent = useAgentStore((s) => s.send);

  const openArcade = useCallback(() => {
    void navigate('/arcade');
  }, [navigate]);

  useEffect(() => {
    const section =
      location.pathname === '/'
        ? 'main'
        : location.pathname.replace('/', '');
    setAgentContext({
      section,
      projectSlug: activeProject?.slug,
    });
    if (typeof window !== 'undefined' && window.innerWidth < 768) {
      setAgentOpen(false);
    }
  }, [location.pathname, activeProject, setAgentContext, setAgentOpen]);

  const handleOpenAgent = useCallback(
    (prompt?: string) => {
      if (prompt) {
        void sendToAgent(prompt);
      } else {
        setAgentOpen(true);
      }
    },
    [sendToAgent, setAgentOpen]
  );

  const handleCopyEmail = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setToast(`Copied ${profile.email} to clipboard.`);
      window.setTimeout(() => setToast(null), 2500);
    } catch {
      setToast(`Email: ${profile.email}`);
    }
  }, []);

  const handleNavigateFromAgent = useCallback(
    (sectionId: string) => {
      const route =
        sectionId === 'main'
          ? '/'
          : sectionId === 'log'
            ? '/journey'
            : `/${sectionId}`;
      void navigate(route);
    },
    [navigate]
  );

  const isArcade = location.pathname === '/arcade';

  return (
    <div
      className={
        isArcade
          ? 'flex h-dvh w-screen flex-col overflow-hidden bg-[#070A10] text-ink'
          : `min-h-screen overflow-x-clip bg-grid-canvas text-ink transition-[padding] duration-200 ${
              agentOpen ? 'xl:pr-[400px]' : ''
            }`
      }
    >
      {!isArcade && (
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:px-4 focus:py-2 focus:bg-neo-yellow focus:text-[#0B0D12] focus:border-2 focus:border-[#050608] focus:rounded-[var(--r-control)] font-mono-data text-sm font-bold"
        >
          Skip to content
        </a>
      )}

      <TopBar
        onOpenArcade={openArcade}
        onOpenAgent={() => setAgentOpen(true)}
        onOpenCommand={() => setCommandOpen(true)}
      />

      <main
        id="main-content"
        className={
          isArcade
            ? 'relative flex-1 min-h-0 w-full overflow-hidden'
            : 'relative z-20 mx-auto max-w-[1320px] px-4 md:px-6 lg:px-10 py-6 md:py-10 sm:py-14 pb-24 md:pb-10'
        }
      >
        {children}
      </main>

      {!isArcade && (
        <Footer
          onOpenArcade={openArcade}
          onOpenAgent={() => setAgentOpen(true)}
        />
      )}

      {!isArcade && (
        <>
          <Suspense fallback={null}>
            <LazyStoryBackdrop
              pathname={location.pathname}
              verticalOnly
            />
            {!location.pathname.startsWith('/admin') && <LazyWritingBackdrop />}
            <LazyBlueprintMotion pathname={location.pathname} />
          </Suspense>

          <BottomDock />

          <CuteVirusEntity />
        </>
      )}

      <CommandPalette
        open={commandOpen}
        onOpenChange={setCommandOpen}
        onOpenArcade={openArcade}
        onNavigateRoute={(path) => void navigate(path)}
        onInspectProject={onInspectProject}
        onAskAgent={handleOpenAgent}
        onCopyEmail={() => void handleCopyEmail()}
      />

      {agentOpen && (
        <FeatureErrorBoundary fallbackTitle="CodeCaptain Agent">
          <Suspense fallback={null}>
            <LazyAgentDock onNavigateSection={handleNavigateFromAgent} />
          </Suspense>
        </FeatureErrorBoundary>
      )}

      {/* Case File Inspector Modal */}
      <Dialog.Root
        open={activeProject !== null}
        onOpenChange={(open) => {
          if (!open) onPopProject();
        }}
      >
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-40 bg-black/75 backdrop-blur-xs" />
          <Dialog.Content className="fixed left-1/2 top-1/2 z-50 w-[calc(100vw-2rem)] max-w-3xl max-h-[88vh] -translate-x-1/2 -translate-y-1/2 overflow-y-auto focus:outline-none">
            {activeProject && (
              <div className="rounded-2xl border-2 border-[#2E3444] bg-[#0F131D] p-6 sm:p-8 space-y-6 shadow-2xl">
                <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-4">
                  <div className="space-y-1">
                    <div className="font-mono-data text-xs text-neo-cyan font-bold">
                      {activeProject.eyebrow || `CASE // ${activeProject.slug}`} · {activeProject.period}
                    </div>
                    <Dialog.Title className="font-display text-2xl sm:text-3xl text-ink">
                      {activeProject.title}
                    </Dialog.Title>
                    <p className="font-mono-data text-xs text-slate-400">
                      {activeProject.role}
                    </p>
                  </div>
                  <Dialog.Close asChild>
                    <Button size="sm" variant="neu" aria-label="Close project reader">
                      <X className="h-4 w-4" aria-hidden="true" />
                      Close
                    </Button>
                  </Dialog.Close>
                </div>

                <Dialog.Description className="text-base leading-relaxed text-slate-200">
                  {activeProject.oneLiner}
                </Dialog.Description>

                <ProjectVisual project={activeProject} />

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="rounded-xl border border-[#2E3444] bg-[#0B0E14] p-4 space-y-1.5">
                    <div className="font-mono-data text-[11px] font-bold uppercase text-neo-yellow">
                      Problem
                    </div>
                    <p className="text-sm leading-relaxed text-slate-200">
                      {activeProject.problem}
                    </p>
                  </div>
                  <div className="rounded-xl border border-[#2E3444] bg-[#0B0E14] p-4 space-y-1.5">
                    <div className="font-mono-data text-[11px] font-bold uppercase text-neo-pink">
                      Hard Engineering Part
                    </div>
                    <p className="text-sm leading-relaxed text-slate-300">
                      {activeProject.hardPart}
                    </p>
                  </div>
                </div>

                {activeProject.description && (
                  <div className="rounded-xl border border-[#2E3444] bg-[#0B0E14] p-5 sm:p-6 space-y-3">
                    <div className="font-mono-data text-[11px] font-bold uppercase text-neo-cyan">
                      Project Notes
                    </div>
                    <MarkdownRenderer markdown={activeProject.description} />
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-white/10">
                  <div className="flex flex-wrap gap-2">
                    {activeProject.stack.map((s) => (
                      <Chip key={s}>{s}</Chip>
                    ))}
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    {activeProject.links.live && (
                      <a
                        href={activeProject.links.live}
                        target="_blank"
                        rel="noreferrer"
                        className="px-3 py-1.5 rounded-full bg-neo-lime text-[#0B0D12] border border-[#050608] font-mono-data text-xs font-extrabold"
                      >
                        Live ↗
                      </a>
                    )}
                    {activeProject.links.repo && (
                      <a
                        href={activeProject.links.repo}
                        target="_blank"
                        rel="noreferrer"
                        className="px-3 py-1.5 rounded-full bg-[#080B10] border border-[#2E3444] font-mono-data text-xs font-bold text-ink hover:border-neo-yellow"
                      >
                        GitHub ↗
                      </a>
                    )}
                    <Button
                      size="sm"
                      variant="pink"
                      onClick={() => {
                        const p = activeProject;
                        onPopProject();
                        onAskProject(p);
                      }}
                    >
                      <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
                      Ask agent
                    </Button>
                  </div>
                </div>
              </div>
            )}
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 md:bottom-6 right-4 z-40 max-w-sm"
        >
          <Glass className="p-3 flex items-center justify-between gap-3">
            <p className="font-mono-data text-xs text-ink">{toast}</p>
            <button
              type="button"
              onClick={() => setToast(null)}
              className="font-mono-data text-xs text-neo-yellow font-bold cursor-pointer"
            >
              OK
            </button>
          </Glass>
        </div>
      )}
    </div>
  );
}
