import React from 'react';
import { nb } from '../design/figmaPrimitives';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger';
  size?: 'standard' | 'compact';
  children: React.ReactNode;
}

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'standard',
  children,
  className = '',
  disabled,
  ...props
}) => {
  let styleClass: string = nb.button.primary;
  if (disabled) {
    styleClass = nb.button.disabled;
  } else if (variant === 'secondary') {
    styleClass = nb.button.secondary;
  } else if (variant === 'danger') {
    styleClass = "h-[52px] rounded-full bg-red-500/15 border border-red-500/25 px-6 py-3.5 text-[16px] font-syne font-bold leading-none text-red-500 shadow-[0_12px_28px_-6px_rgba(239,68,68,0.15),_inset_0_2px_4px_rgba(255,255,255,0.2)] flex items-center justify-center gap-2.5";
  }

  // Handle compact sizing (maintains identical premium pill style but slightly more condensed vertical footprint if needed, but here we align size closely)
  if (size === 'compact') {
    if (disabled) {
      styleClass = "h-[46px] rounded-full bg-light-glass/20 border border-white/10 px-5 py-2.5 text-[14px] font-syne font-bold leading-none text-[var(--nb-charcoal)]/30 cursor-not-allowed opacity-50 flex items-center justify-center gap-2";
    } else if (variant === 'primary') {
      styleClass = "h-[46px] rounded-full bg-dynamic-pink border border-white/20 px-5 py-2.5 text-[14px] font-syne font-bold leading-none text-white shadow-primary-btn-compact transition-all flex items-center justify-center gap-2";
    } else if (variant === 'secondary') {
      styleClass = "h-[46px] rounded-full bg-light-glass border border-white/35 px-5 py-2.5 text-[14px] font-syne font-bold leading-none text-[var(--nb-charcoal)] shadow-[0_8px_16px_-4px_rgba(44,44,42,0.08),_inset_0_1.5px_3px_rgba(255,255,255,0.9)] transition-all flex items-center justify-center gap-2";
    } else if (variant === 'danger') {
      styleClass = "h-[46px] rounded-full bg-red-500/10 border border-red-500/20 px-5 py-2.5 text-[14px] font-syne font-bold leading-none text-red-500 shadow-[0_8px_16px_rgba(239,68,68,0.08),_inset_0_1.5px_3px_rgba(255,255,255,0.2)] transition-all flex items-center justify-center gap-2";
    }
  }

  return (
    <button
      className={`w-full flex items-center justify-center gap-2 transition-all duration-200 active:scale-[0.98] cursor-pointer select-none ${styleClass} ${className}`}
      disabled={disabled}
      {...props}
    >
      {children}
    </button>
  );
};

interface IconButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
}

export const IconButton: React.FC<IconButtonProps> = ({
  children,
  className = '',
  ...props
}) => {
  return (
    <button
      className={`grid h-[60px] w-[60px] place-items-center rounded-[var(--nb-radius-pill)] bg-[var(--nb-surface-72)] text-[var(--nb-text-primary)] shadow-[var(--nb-shadow-soft)] transition-all active:scale-95 cursor-pointer ${className}`}
      {...props}
    >
      {children}
    </button>
  );
};
