interface TechStyle {
  bg: string;
  fg: string;
  short: string;
}

const PALETTE: TechStyle[] = [
  { bg: '#22D3EE', fg: '#050608', short: 'TS' },
  { bg: '#FFD43B', fg: '#050608', short: 'JS' },
  { bg: '#FF4D8D', fg: '#050608', short: 'AI' },
  { bg: '#4ADE80', fg: '#050608', short: 'DB' },
  { bg: '#A855F7', fg: '#FFFBEB', short: 'PY' },
  { bg: '#FB923C', fg: '#050608', short: 'API' },
];

function getTechColors(name: string): TechStyle {
  const k = name.toLowerCase();
  if (k.includes('react')) return { bg: '#22D3EE', fg: '#050608', short: 'Rx' };
  if (k.includes('typescript') || k === 'ts') return { bg: '#3B82F6', fg: '#FFFBEB', short: 'TS' };
  if (k.includes('javascript') || k === 'js') return { bg: '#FFD43B', fg: '#050608', short: 'JS' };
  if (k.includes('python')) return { bg: '#FFD43B', fg: '#050608', short: 'Py' };
  if (k.includes('node')) return { bg: '#4ADE80', fg: '#050608', short: 'Node' };
  if (k.includes('mongo')) return { bg: '#22C55E', fg: '#050608', short: 'MDB' };
  if (k.includes('express')) return { bg: '#E2E8F0', fg: '#050608', short: 'Ex' };
  if (k.includes('tailwind')) return { bg: '#38BDF8', fg: '#050608', short: 'TW' };
  if (k.includes('langgraph') || k.includes('langchain'))
    return { bg: '#FF4D8D', fg: '#FFFBEB', short: 'LG' };
  if (k.includes('fastapi')) return { bg: '#2DD4BF', fg: '#050608', short: 'FA' };
  if (k.includes('postgres') || k.includes('sql')) return { bg: '#60A5FA', fg: '#050608', short: 'SQL' };
  if (k === 'c' || k.includes('c++')) return { bg: '#A855F7', fg: '#FFFBEB', short: k.toUpperCase() };
  if (k.includes('redux')) return { bg: '#A855F7', fg: '#FFFBEB', short: 'Rdx' };
  if (k.includes('appwrite')) return { bg: '#F43F5E', fg: '#FFFBEB', short: 'AW' };
  if (k.includes('docker')) return { bg: '#0EA5E9', fg: '#FFFBEB', short: 'Dck' };
  if (k.includes('vite')) return { bg: '#FACC15', fg: '#050608', short: 'Vt' };
  if (k.includes('next')) return { bg: '#F8FAFC', fg: '#050608', short: 'Nx' };
  if (k.includes('git')) return { bg: '#FB923C', fg: '#050608', short: 'Git' };

  let hash = 0;
  for (let i = 0; i < name.length; i += 1) {
    hash = (hash * 31 + name.charCodeAt(i)) | 0;
  }
  const fallback = PALETTE[Math.abs(hash) % PALETTE.length] ?? {
    bg: '#22D3EE',
    fg: '#050608',
    short: 'DEV',
  };
  const abbr = name
    .replace(/[^A-Za-z0-9]/g, '')
    .slice(0, 3)
    .toUpperCase();
  return { bg: fallback.bg, fg: fallback.fg, short: abbr || 'DEV' };
}

function TechGlyph({ name, fg }: { name: string; fg: string }) {
  const k = name.toLowerCase();

  if (k.includes('react')) {
    return (
      <svg viewBox="0 0 24 24" className="h-[58%] w-[58%]" fill="none" aria-hidden="true">
        <circle cx="12" cy="12" r="2.1" fill={fg} />
        <ellipse cx="12" cy="12" rx="9.2" ry="3.7" stroke={fg} strokeWidth="1.8" />
        <ellipse cx="12" cy="12" rx="9.2" ry="3.7" transform="rotate(60 12 12)" stroke={fg} strokeWidth="1.8" />
        <ellipse cx="12" cy="12" rx="9.2" ry="3.7" transform="rotate(120 12 12)" stroke={fg} strokeWidth="1.8" />
      </svg>
    );
  }

  if (k.includes('python')) {
    return (
      <svg viewBox="0 0 24 24" className="h-[58%] w-[58%]" fill="none" aria-hidden="true">
        <path
          d="M12 3C8.8 3 8.8 5.2 8.8 6.8V9H14V10.2H7.2C5 10.2 3.5 11.8 3.5 14.5C3.5 17.2 5 18.6 7.2 18.6H8.8V16C8.8 14.1 10.2 12.8 12.1 12.8H15.2C16.8 12.8 17.8 11.6 17.8 10V6.8C17.8 4.8 16.2 3 12 3Z"
          fill="#3B82F6"
          stroke="#050608"
          strokeWidth="1.4"
        />
        <circle cx="10.5" cy="5.8" r="0.9" fill="#FFFBEB" />
        <path
          d="M12 21C15.2 21 15.2 18.8 15.2 17.2V15H10V13.8H16.8C19 13.8 20.5 12.2 20.5 9.5C20.5 6.8 19 5.4 16.8 5.4H15.2V8C15.2 9.9 13.8 11.2 11.9 11.2H8.8C7.2 11.2 6.2 12.4 6.2 14V17.2C6.2 19.2 7.8 21 12 21Z"
          fill="#FACC15"
          stroke="#050608"
          strokeWidth="1.4"
        />
        <circle cx="13.5" cy="18.2" r="0.9" fill="#050608" />
      </svg>
    );
  }

  if (k.includes('mongo')) {
    return (
      <svg viewBox="0 0 24 24" className="h-[58%] w-[58%]" fill="none" aria-hidden="true">
        <path
          d="M12 2.8C14.8 6.4 16.8 9.8 16.8 13.2C16.8 16.6 14.6 19.2 12 20.5C9.4 19.2 7.2 16.6 7.2 13.2C7.2 9.8 9.2 6.4 12 2.8Z"
          fill="#050608"
        />
        <path d="M12 6.5V21.5" stroke="#4ADE80" strokeWidth="1.7" strokeLinecap="round" />
      </svg>
    );
  }

  if (k.includes('langgraph') || k.includes('langchain')) {
    return (
      <svg viewBox="0 0 24 24" className="h-[58%] w-[58%]" fill="none" aria-hidden="true">
        <circle cx="6.5" cy="7" r="2.6" fill={fg} />
        <circle cx="17.5" cy="7" r="2.6" fill={fg} />
        <circle cx="12" cy="17.5" r="2.8" fill={fg} />
        <path d="M8.7 8.6L11 15.1M15.3 8.6L13 15.1M9.2 7H14.8" stroke={fg} strokeWidth="2" strokeLinecap="round" />
      </svg>
    );
  }

  if (k.includes('tailwind')) {
    return (
      <svg viewBox="0 0 24 24" className="h-[58%] w-[58%]" fill="none" aria-hidden="true">
        <path
          d="M6.5 10.5C7.6 7.5 9.6 6.5 12.2 7.3C14.2 7.9 15.2 9.5 16.8 9.7C18.2 9.9 19.4 9.2 20.2 8C19.1 11 17.1 12 14.5 11.2C12.5 10.6 11.5 9 9.9 8.8C8.5 8.6 7.3 9.3 6.5 10.5ZM3.8 16C4.9 13 6.9 12 9.5 12.8C11.5 13.4 12.5 15 14.1 15.2C15.5 15.4 16.7 14.7 17.5 13.5C16.4 16.5 14.4 17.5 11.8 16.7C9.8 16.1 8.8 14.5 7.2 14.3C5.8 14.1 4.6 14.8 3.8 16Z"
          fill={fg}
        />
      </svg>
    );
  }

  if (k.includes('fastapi')) {
    return (
      <svg viewBox="0 0 24 24" className="h-[58%] w-[58%]" fill="none" aria-hidden="true">
        <circle cx="12" cy="12" r="9" stroke={fg} strokeWidth="2.2" />
        <path d="M13 5.5L8.2 13H12L11 18.5L15.8 11H12L13 5.5Z" fill={fg} />
      </svg>
    );
  }

  return null;
}

export function TechIconBadge({
  name,
  size = 52,
  showLabel = true,
}: {
  name: string;
  size?: number;
  showLabel?: boolean;
}) {
  const style = getTechColors(name);
  const glyph = TechGlyph({ name, fg: style.fg });

  return (
    <div className="inline-flex flex-col items-center gap-1 select-none">
      <div
        style={{
          width: size,
          height: size,
          backgroundColor: style.bg,
          color: style.fg,
        }}
        className="rounded-2xl border-2 border-[#050608] shadow-[3px_3px_0_#050608] flex items-center justify-center font-mono-data font-black tracking-tight"
      >
        {glyph ?? (
          <span style={{ fontSize: Math.max(12, Math.round(size * 0.34)) }}>
            {style.short}
          </span>
        )}
      </div>
      {showLabel && (
        <span className="px-1.5 py-0.5 rounded bg-[#080B10]/90 border border-[#2E3444] font-mono-data text-[9px] font-bold text-ink whitespace-nowrap">
          {name}
        </span>
      )}
    </div>
  );
}
