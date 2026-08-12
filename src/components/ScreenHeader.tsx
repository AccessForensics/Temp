import React from 'react';
import { ArrowLeft } from 'lucide-react';
import { IconButton } from './Buttons';

interface ScreenHeaderProps {
  title: string;
  subtitle?: string;
  onBack?: () => void;
  rightAccessory?: React.ReactNode;
  border?: boolean;
}

export const ScreenHeader: React.FC<ScreenHeaderProps> = ({
  title,
  subtitle,
  onBack,
  rightAccessory,
  border = false,
}) => {
  return (
    <div className={`px-5 py-3.5 flex items-center justify-between bg-transparent shrink-0 select-none ${border ? 'border-b border-[var(--nb-secondary-18)]' : ''}`}>
      <div className="flex items-center gap-3 min-w-0 flex-1">
        {onBack && (
          <button
            onClick={onBack}
            className="w-11 h-11 rounded-[var(--nb-radius-pill)] bg-[var(--nb-background-92)] border border-[var(--nb-secondary-18)] text-[var(--nb-text-primary)] flex items-center justify-center transition-all active:scale-95 cursor-pointer shrink-0 shadow-[var(--nb-shadow-soft)]"
            aria-label="Go back"
          >
            <ArrowLeft className="w-[20px] h-[20px] text-[var(--nb-text-primary)] stroke-[2.2]" />
          </button>
        )}
        <div className="min-w-0 flex-1">
          <h1 className="text-lg md:text-xl font-semibold text-[var(--nb-text-primary)] tracking-tight leading-tight font-syne break-words pr-2">
            {title}
          </h1>
          {subtitle && (
            <p className="text-[10px] text-[var(--nb-secondary)]/75 font-mono uppercase tracking-wider mt-0.5 break-words pr-2">
              {subtitle}
            </p>
          )}
        </div>
      </div>
      {rightAccessory && <div className="shrink-0 flex items-center">{rightAccessory}</div>}
    </div>
  );
};

interface SectionHeaderProps {
  title: string;
  actionLabel?: string;
  onActionClick?: () => void;
}

export const SectionHeader: React.FC<SectionHeaderProps> = ({
  title,
  actionLabel,
  onActionClick,
}) => {
  return (
    <div className="flex justify-between items-center px-1 py-1.5 shrink-0 select-none">
      <h2 className="text-[10px] font-bold text-[var(--nb-primary)] uppercase tracking-[0.15em] font-mono">
        {title}
      </h2>
      {actionLabel && onActionClick && (
        <button
          onClick={onActionClick}
          className="text-[10px] font-bold text-[var(--nb-secondary)] transition-colors cursor-pointer uppercase font-mono tracking-wider"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
};

interface PillProps {
  label: string;
  variant?: 'primary' | 'secondary' | 'neutral';
}

export const Pill: React.FC<PillProps> = ({
  label,
  variant = 'neutral',
}) => {
  const styles = {
    primary: 'bg-[var(--nb-primary-16)] text-[var(--nb-primary)] border border-[var(--nb-primary)]/15',
    secondary: 'bg-[var(--nb-secondary-18)] text-[var(--nb-secondary)] border border-[var(--nb-secondary)]/15',
    neutral: 'bg-[var(--nb-surface-48)]/10 text-[var(--nb-text-primary)] border border-[var(--nb-surface-48)]/20'
  };

  return (
    <span className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-[var(--nb-radius-pill)] ${styles[variant]}`}>
      {label}
    </span>
  );
};
