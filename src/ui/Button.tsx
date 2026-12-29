import type { ButtonHTMLAttributes, ReactNode } from 'react';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'neu' | 'cobalt' | 'ghost' | 'lime' | 'pink' | 'yellow';
  size?: 'sm' | 'md';
  children: ReactNode;
}

export function Button({
  variant = 'neu',
  size = 'md',
  className = '',
  disabled,
  children,
  type = 'button',
  ...rest
}: ButtonProps) {
  const sizeClasses =
    size === 'sm' ? 'px-3 py-1.5 text-xs min-h-[36px]' : 'px-4 py-2.5 text-sm min-h-[44px]';

  const brutalInteractive =
    'border-2 border-[#050608] rounded-[var(--r-control)] shadow-[var(--shadow-hard)] hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[var(--shadow-hard-hover)] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none font-bold';

  const variantClasses =
    variant === 'lime'
      ? `bg-neo-lime text-[#0B0D12] ${brutalInteractive}`
      : variant === 'pink'
        ? `bg-neo-pink text-[#0B0D12] ${brutalInteractive}`
        : variant === 'yellow'
          ? `bg-neo-yellow text-[#0B0D12] ${brutalInteractive}`
          : variant === 'cobalt'
            ? `bg-neo-cyan text-[#0B0D12] ${brutalInteractive}`
            : variant === 'ghost'
              ? 'bg-transparent text-ink border-2 border-[#2E3444] rounded-[var(--r-control)] hover:bg-well active:bg-well'
              : 'mat-neu text-ink hover:border-neo-yellow active:translate-y-[2px] active:shadow-[var(--pressed)]';

  return (
    <button
      type={type}
      disabled={disabled}
      className={`inline-flex items-center justify-center gap-2 font-mono-data transition-[transform,box-shadow,background-color,border-color] duration-100 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed disabled:transform-none ${sizeClasses} ${variantClasses} ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
}
