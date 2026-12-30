import { Command, Sparkles, Zap } from 'lucide-react';
import { NavLink } from 'react-router-dom';
import { prefetchRoute } from '../../lib/prefetch';

export interface TopBarProps {
  onOpenArcade: () => void;
  onOpenAgent: () => void;
  onOpenCommand: () => void;
}

const NAV_LINKS = [
  { to: '/', label: 'HOME', dot: 'bg-neo-yellow' },
  { to: '/work', label: 'WORK', dot: 'bg-neo-cyan' },
  { to: '/journey', label: 'JOURNEY', dot: 'bg-neo-lime' },
  { to: '/writing', label: 'WRITING', dot: 'bg-neo-purple' },
  { to: '/contact', label: 'CONTACT', dot: 'bg-neo-pink' },
];

export function TopBar({
  onOpenArcade,
  onOpenAgent,
  onOpenCommand,
}: TopBarProps) {
  return (
    <header className="sticky top-0 z-50 bg-[#0B0E14]/90 backdrop-blur-md border-b border-white/10">
      <div className="mx-auto max-w-[1320px] px-3 md:px-6 lg:px-10 py-2.5 md:py-3 flex items-center justify-between gap-2 md:gap-3">
        {/* Left Island: Sculptural Identity Capsule */}
        <div className="pointer-events-auto flex items-center gap-2 shrink-0">
          <NavLink
            to="/"
            className="inline-flex items-center gap-1.5 md:gap-2.5 px-2.5 md:px-4 py-1.5 md:py-2 rounded-full bg-[#141923]/95 backdrop-blur-md border-2 border-neo-yellow shadow-[3px_3px_0_#FFD43B] md:shadow-[4px_4px_0_#FFD43B] font-mono-data text-[11px] md:text-xs font-extrabold text-ink hover:-translate-y-0.5 active:translate-y-0.5 transition-transform duration-100 whitespace-nowrap"
          >
            <span className="h-2 w-2 md:h-2.5 md:w-2.5 rounded-full bg-neo-lime border border-[#050608]" />
            <span>SATYAM</span>
            <span className="text-neo-yellow">// 543P</span>
          </NavLink>
        </div>

        {/* Center Island: Floating Stadium Nav Dock */}
        <nav
          aria-label="Primary navigation"
          className="pointer-events-auto hidden md:flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-[#121620]/90 backdrop-blur-md border-2 border-[#2E3444] shadow-[5px_5px_0_#050608]"
        >
          {NAV_LINKS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              onMouseEnter={() => prefetchRoute(item.to)}
              onFocus={() => prefetchRoute(item.to)}
              className={({ isActive }) =>
                `inline-flex items-center gap-2 px-4 py-1.5 rounded-full font-mono-data text-xs font-bold transition-all duration-150 active:translate-y-0.5 ${
                  isActive
                    ? 'bg-neo-yellow text-[#0B0D12] border-2 border-[#050608] shadow-[3px_3px_0_#050608] -rotate-1'
                    : 'text-ink-soft hover:text-ink hover:bg-well border-2 border-transparent'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <span
                    className={`h-2 w-2 rounded-full ${
                      isActive ? 'bg-[#0B0D12]' : item.dot
                    }`}
                    aria-hidden="true"
                  />
                  <span>{item.label}</span>
                </>
              )}
            </NavLink>
          ))}
        </nav>

        {/* Right Island: Tactile Interactive Tools Cluster */}
        <div className="pointer-events-auto flex items-center gap-1.5 md:gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenArcade}
            onMouseEnter={() => prefetchRoute('/arcade')}
            onFocus={() => prefetchRoute('/arcade')}
            aria-label="Play Code Blaster arcade game"
            className="inline-flex items-center gap-1 md:gap-1.5 px-2.5 md:px-3 py-1.5 md:py-2 rounded-full bg-[#121620]/90 backdrop-blur-md text-ink border-2 border-neo-cyan shadow-[2px_2px_0_#22D3EE] md:shadow-[3px_3px_0_#22D3EE] font-mono-data text-[11px] md:text-xs font-bold hover:-translate-y-0.5 active:translate-y-0.5 transition-transform duration-100 cursor-pointer whitespace-nowrap"
          >
            <Zap className="h-3.5 w-3.5 text-neo-cyan" aria-hidden="true" />
            <span>ARCADE</span>
          </button>

          <button
            type="button"
            onClick={onOpenAgent}
            aria-label="Ask CodeCaptain AI"
            className="inline-flex items-center gap-1 md:gap-1.5 px-2.5 md:px-3.5 py-1.5 md:py-2 rounded-full bg-neo-pink text-[#0B0D12] border-2 border-[#050608] shadow-[3px_3px_0_#050608] md:shadow-[4px_4px_0_#050608] font-mono-data text-[11px] md:text-xs font-extrabold hover:-translate-x-0.5 hover:-translate-y-0.5 active:translate-x-0.5 active:translate-y-0.5 active:shadow-none transition-[transform,box-shadow] duration-100 cursor-pointer whitespace-nowrap"
          >
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="md:hidden">ASK</span>
            <span className="hidden md:inline">ASK CODECAPTAIN</span>
          </button>

          <button
            type="button"
            onClick={onOpenCommand}
            aria-label="Open command line (Ctrl+K or /)"
            className="inline-flex items-center justify-center h-8 w-8 md:h-9 md:w-9 rounded-full bg-neo-yellow text-[#0B0D12] border-2 border-[#050608] shadow-[2px_2px_0_#050608] md:shadow-[3px_3px_0_#050608] font-mono-data text-xs font-extrabold hover:-translate-y-0.5 active:translate-y-0.5 transition-transform duration-100 cursor-pointer"
          >
            <Command className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Razor-thin 2px Electric Yellow scroll progress thread */}
      <div
        aria-hidden="true"
        data-scroll-progress
        className="h-[2px] w-full bg-neo-yellow scale-x-0 origin-left"
      />
    </header>
  );
}
