import type { HTMLAttributes, ReactNode } from 'react';

export interface GlassProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
}

/** Glassmorphic surface reserved strictly for floating layers. */
export function Glass({ className = '', children, ...rest }: GlassProps) {
  return (
    <div className={`mat-glass rounded-[var(--r-panel)] ${className}`} {...rest}>
      {children}
    </div>
  );
}
