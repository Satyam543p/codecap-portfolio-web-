import type { HTMLAttributes, ReactNode } from 'react';

export interface WellProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
}

/** Recessed container for inputs, code traces, and inset controls. */
export function Well({ className = '', children, ...rest }: WellProps) {
  return (
    <div
      className={`bg-well border border-ink/20 rounded-[var(--r-control)] shadow-[var(--pressed)] ${className}`}
      {...rest}
    >
      {children}
    </div>
  );
}
