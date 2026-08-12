import React from 'react';
import { HelpCircle } from 'lucide-react';

interface EmptyStateProps {
  title: string;
  description: string;
  icon?: React.ReactNode;
  action?: React.ReactNode;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  title,
  description,
  icon,
  action,
}) => {
  return (
    <div className="flex-1 flex flex-col items-center justify-center p-8 text-center select-none bg-[var(--nb-background-92)] rounded-[var(--nb-radius-card)] border border-[var(--nb-surface-48)]/40 shadow-[var(--nb-shadow-soft)] max-w-sm mx-auto my-4">
      <div className="w-13 h-13 bg-[var(--nb-primary-16)] border border-[var(--nb-primary)]/10 rounded-[var(--nb-radius-pill)] flex items-center justify-center text-[var(--nb-primary)] mb-4 shrink-0 shadow-inner">
        {icon || <HelpCircle className="w-6 h-6 stroke-[2.2]" />}
      </div>
      <h3 className="text-base font-bold text-[var(--nb-text-primary)] leading-tight">
        {title}
      </h3>
      <p className="text-sm text-[var(--nb-secondary)]/80 max-w-xs mt-2 mb-5 leading-relaxed font-semibold">
        {description}
      </p>
      {action && <div className="shrink-0 w-full">{action}</div>}
    </div>
  );
};
