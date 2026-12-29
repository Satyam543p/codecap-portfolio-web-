import type { HTMLAttributes, ReactNode } from 'react';

export interface ChipProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: 'neutral' | 'marigold' | 'cobalt' | 'coral' | 'lime' | 'purple' | 'orange';
  children: ReactNode;
}

export function Chip({
  tone = 'neutral',
  className = '',
  children,
  ...rest
}: ChipProps) {
  const toneClasses =
    tone === 'marigold'
      ? 'bg-neo-yellow text-[#0B0D12] border-[#050608] font-semibold'
      : tone === 'cobalt'
        ? 'bg-neo-cyan text-[#0B0D12] border-[#050608] font-semibold'
        : tone === 'coral'
          ? 'bg-neo-pink text-[#0B0D12] border-[#050608] font-semibold'
          : tone === 'lime'
            ? 'bg-neo-lime text-[#0B0D12] border-[#050608] font-semibold'
            : tone === 'purple'
              ? 'bg-neo-purple text-[#0B0D12] border-[#050608] font-semibold'
              : tone === 'orange'
                ? 'bg-neo-orange text-[#0B0D12] border-[#050608] font-semibold'
                : 'bg-well text-ink-soft border-[#2E3444]';

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-[var(--r-pill)] border-2 font-mono-data text-[12px] leading-tight ${toneClasses} ${className}`}
      {...rest}
    >
      {children}
    </span>
  );
}
