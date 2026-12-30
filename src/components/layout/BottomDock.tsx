import { NavLink } from 'react-router-dom';
import { prefetchRoute } from '../../lib/prefetch';

const DOCK_ITEMS = [
  { to: '/', label: 'HOME', dot: 'bg-neo-yellow' },
  { to: '/work', label: 'WORK', dot: 'bg-neo-cyan' },
  { to: '/journey', label: 'JOURNEY', dot: 'bg-neo-lime' },
  { to: '/writing', label: 'WRITING', dot: 'bg-neo-purple' },
  { to: '/contact', label: 'CONTACT', dot: 'bg-neo-pink' },
];

export function BottomDock() {
  return (
    <nav
      aria-label="Bottom route dock"
      className="md:hidden fixed bottom-3 left-1/2 -translate-x-1/2 z-40 w-[calc(100vw-1rem)] max-w-md"
    >
      <div className="flex items-center justify-between gap-0.5 px-1.5 py-1.5 rounded-full bg-[#121620]/95 backdrop-blur-md border-2 border-[#2E3444] shadow-[5px_5px_0_#050608]">
        {DOCK_ITEMS.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === '/'}
            onTouchStart={() => prefetchRoute(item.to)}
            onFocus={() => prefetchRoute(item.to)}
            className={({ isActive }) =>
              `inline-flex items-center justify-center gap-1 px-2 py-1.5 rounded-full font-mono-data text-[10px] font-bold transition-all duration-150 whitespace-nowrap ${
                isActive
                  ? 'bg-neo-yellow text-[#0B0D12] border-2 border-[#050608] shadow-[2px_2px_0_#050608] -rotate-1'
                  : 'text-ink-soft hover:text-ink hover:bg-well border-2 border-transparent'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <span
                  className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                    isActive ? 'bg-[#0B0D12]' : item.dot
                  }`}
                  aria-hidden="true"
                />
                <span>{item.label}</span>
              </>
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
