import * as Dialog from '@radix-ui/react-dialog';
import { Command } from 'cmdk';
import {
  Copy,
  FileText,
  Layers,
  MessageSquare,
  Search,
  Zap,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { profile, projects, type Project } from '../../content';
import { Glass } from '../../ui';

export interface CommandPaletteProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onOpenArcade: () => void;
  onNavigateRoute: (path: string) => void;
  onInspectProject: (project: Project) => void;
  onAskAgent: (prompt?: string) => void;
  onCopyEmail: () => void;
}

const ROUTES = [
  { path: '/', label: '01 HOME', detail: 'Blueprint hero & AI terminal' },
  { path: '/work', label: '02 WORK', detail: 'Spread, schematic & ledger' },
  { path: '/journey', label: '03 JOURNEY', detail: '2024–2026 milestones' },
  { path: '/writing', label: '04 WRITING', detail: 'Engineering Markdown notes' },
  { path: '/contact', label: '05 CONTACT', detail: 'Email & commit guestbook' },
  { path: '/arcade', label: '06 ARCADE', detail: 'Code Blaster virus defense' },
];

function isTypingTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  return (
    tag === 'INPUT' ||
    tag === 'TEXTAREA' ||
    tag === 'SELECT' ||
    target.isContentEditable
  );
}

export function CommandPalette({
  open,
  onOpenChange,
  onOpenArcade,
  onNavigateRoute,
  onInspectProject,
  onAskAgent,
  onCopyEmail,
}: CommandPaletteProps) {
  const [search, setSearch] = useState('');

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        onOpenChange(!open);
        return;
      }
      if (e.key === '/' && !open && !isTypingTarget(e.target)) {
        e.preventDefault();
        onOpenChange(true);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onOpenChange]);

  const runAction = (fn: () => void) => {
    onOpenChange(false);
    setSearch('');
    fn();
  };

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/60" />
        <Dialog.Content
          aria-describedby="cmd-desc"
          className="fixed left-1/2 top-[16vh] z-50 w-[calc(100vw-2rem)] max-w-xl -translate-x-1/2 focus:outline-none"
        >
          <Dialog.Title className="sr-only">Command Line</Dialog.Title>
          <Dialog.Description id="cmd-desc" className="sr-only">
            Jump to routes, launch Code Blaster, or ask CodeCaptain.
          </Dialog.Description>

          <Glass className="overflow-hidden border-2 border-[#050608] shadow-[var(--shadow-hard)]">
            <Command label="Command Line" shouldFilter>
              <div className="flex items-center gap-2.5 border-b-2 border-[#2E3444] px-4 py-3 bg-well/80 focus-within:ring-2 focus-within:ring-inset focus-within:ring-neo-yellow">
                <Search className="h-4 w-4 text-ink-soft shrink-0" aria-hidden="true" />
                <Command.Input
                  value={search}
                  onValueChange={setSearch}
                  placeholder="Jump to page, launch Code Blaster, or Ask CodeCaptain…"
                  className="w-full bg-transparent font-mono-data text-sm text-ink placeholder:text-ink-soft focus:outline-none"
                />
                <kbd className="font-mono-data text-[11px] px-1.5 py-0.5 rounded border border-[#2E3444] bg-sheet text-ink-soft">
                  ESC
                </kbd>
              </div>

              <Command.List className="max-h-80 overflow-y-auto p-2 space-y-2">
                <Command.Empty className="px-3 py-6 text-center font-mono-data text-[13px] text-ink-soft">
                  No matching command.
                </Command.Empty>

                <Command.Group
                  heading="Pages"
                  className="[&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1 [&_[cmdk-group-heading]]:font-mono-data [&_[cmdk-group-heading]]:text-[11px] [&_[cmdk-group-heading]]:text-ink-soft"
                >
                  {ROUTES.map((r) => (
                    <Command.Item
                      key={r.path}
                      value={`${r.label} ${r.detail}`}
                      onSelect={() => runAction(() => onNavigateRoute(r.path))}
                      className="flex items-center justify-between gap-2 px-3 py-2 rounded-[6px] font-mono-data text-[13px] text-ink cursor-pointer aria-selected:bg-neo-yellow aria-selected:text-[#0B0D12] aria-selected:font-bold"
                    >
                      <span className="inline-flex items-center gap-2">
                        <Layers className="h-3.5 w-3.5" aria-hidden="true" />
                        {r.label}
                      </span>
                      <span className="text-[12px] opacity-75">{r.detail}</span>
                    </Command.Item>
                  ))}
                </Command.Group>

                <Command.Group
                  heading="Case Files"
                  className="[&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1 [&_[cmdk-group-heading]]:font-mono-data [&_[cmdk-group-heading]]:text-[11px] [&_[cmdk-group-heading]]:text-ink-soft"
                >
                  {projects.map((p) => (
                    <Command.Item
                      key={p.slug}
                      value={`${p.title} ${p.slug}`}
                      onSelect={() => runAction(() => onInspectProject(p))}
                      className="flex items-center justify-between gap-2 px-3 py-2 rounded-[6px] font-mono-data text-[13px] text-ink cursor-pointer aria-selected:bg-neo-yellow aria-selected:text-[#0B0D12] aria-selected:font-bold"
                    >
                      <span className="inline-flex items-center gap-2">
                        <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                        {p.title}
                      </span>
                      <span className="text-[12px] opacity-75">{p.period}</span>
                    </Command.Item>
                  ))}
                </Command.Group>

                <Command.Group
                  heading="Tools & Actions"
                  className="[&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1 [&_[cmdk-group-heading]]:font-mono-data [&_[cmdk-group-heading]]:text-[11px] [&_[cmdk-group-heading]]:text-ink-soft"
                >
                  <Command.Item
                    value="Play CODE BLASTER Arcade Game"
                    onSelect={() => runAction(onOpenArcade)}
                    className="flex items-center justify-between gap-2 px-3 py-2 rounded-[6px] font-mono-data text-[13px] text-ink cursor-pointer aria-selected:bg-neo-yellow aria-selected:text-[#0B0D12] aria-selected:font-bold"
                  >
                    <span className="inline-flex items-center gap-2">
                      <Zap className="h-3.5 w-3.5" aria-hidden="true" />
                      Play CODE BLASTER
                    </span>
                    <span className="text-[12px] opacity-75">virus defense</span>
                  </Command.Item>

                  <Command.Item
                    value="Ask CodeCaptain AI agent"
                    onSelect={() =>
                      runAction(() =>
                        onAskAgent(search.trim() ? search.trim() : undefined)
                      )
                    }
                    className="flex items-center justify-between gap-2 px-3 py-2 rounded-[6px] font-mono-data text-[13px] text-ink cursor-pointer aria-selected:bg-neo-pink aria-selected:text-[#0B0D12] aria-selected:font-bold"
                  >
                    <span className="inline-flex items-center gap-2">
                      <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
                      Ask CodeCaptain AI
                    </span>
                    <span className="text-[12px] opacity-75">local mode</span>
                  </Command.Item>

                  <Command.Item
                    value="Copy email address"
                    onSelect={() => runAction(onCopyEmail)}
                    className="flex items-center justify-between gap-2 px-3 py-2 rounded-[6px] font-mono-data text-[13px] text-ink cursor-pointer aria-selected:bg-neo-lime aria-selected:text-[#0B0D12] aria-selected:font-bold"
                  >
                    <span className="inline-flex items-center gap-2">
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      Copy email
                    </span>
                    <span className="text-[12px] opacity-75 truncate max-w-[180px]">
                      {profile.email}
                    </span>
                  </Command.Item>
                </Command.Group>
              </Command.List>
            </Command>
          </Glass>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
