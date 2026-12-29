import type { HTMLAttributes, ReactNode } from 'react';

export interface SheetProps extends HTMLAttributes<HTMLDivElement> {
  interactive?: boolean;
  children: ReactNode;
}

/** Brutalist structural panel: 1.5px ink border, 4px radius, hard offset shadow. */
export function Sheet({
  interactive = false,
  className = '',
  children,
  ...rest
}: SheetProps) {
  const hoverClass = interactive
    ? 'transition-[transform,box-shadow] duration-140 hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[var(--shadow-hard-hover)]'
    : '';

  return (
    <div className={`mat-brutal ${hoverClass} ${className}`} {...rest}>
      {children}
    </div>
  );
}
