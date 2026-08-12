import React from 'react';
import { Heart, Compass, ShieldAlert } from 'lucide-react';

interface PerspectiveCardProps {
  type: 'aligned' | 'objective' | 'unfiltered';
  content: string;
  onExpand?: () => void;
  hardRead?: boolean;
}

export const PerspectiveCard: React.FC<PerspectiveCardProps> = ({
  type,
  content,
  onExpand,
  hardRead,
}) => {
  const configs = {
    aligned: {
      title: 'Aligned',
      color: 'var(--nb-primary)',
      bg: 'bg-[var(--nb-primary-16)]',
      border: 'border-[var(--nb-primary)]/20',
      icon: <Heart className="w-5 h-5 text-[var(--nb-primary)]" />,
      desc: 'Feel understood, right now.'
    },
    objective: {
      title: 'Objective',
      color: 'var(--nb-secondary)',
      bg: 'bg-[var(--nb-secondary-18)]',
      border: 'border-[var(--nb-secondary)]/20',
      icon: <Compass className="w-5 h-5 text-[var(--nb-secondary)]" />,
      desc: 'Outside perspective.'
    },
    unfiltered: {
      title: 'Unfiltered',
      color: 'var(--nb-text-primary)',
      bg: 'bg-[var(--nb-surface-48)]/15',
      border: 'border-[var(--nb-surface-48)]',
      icon: <ShieldAlert className="w-5 h-5 text-[var(--nb-text-primary)]" />,
      desc: 'No holding back.'
    }
  };

  const current = configs[type];

  return (
    <div className={`p-5 rounded-[var(--nb-radius-card)] border ${current.border} ${current.bg} flex flex-col gap-3.5 shadow-[var(--nb-shadow-soft)] transition-all duration-200 select-none`}>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          {current.icon}
          <span className="text-sm font-bold text-[var(--nb-text-primary)] flex items-center gap-1.5">
            {current.title}
            {type === 'unfiltered' && hardRead && (
              <span className="text-[9px] font-bold tracking-wider uppercase bg-[var(--nb-background-92)] text-[var(--nb-secondary)] px-1.5 py-0.5 rounded-[var(--nb-radius-chip)] border border-[var(--nb-surface-48)]/40">
                Hard read
              </span>
            )}
          </span>
        </div>
        {onExpand && (
          <button
            onClick={onExpand}
            className="text-xs font-bold text-[var(--nb-primary)] cursor-pointer"
          >
            Expand Perspective
          </button>
        )}
      </div>
      
      <p className="text-xs text-[var(--nb-secondary)]/75 font-semibold leading-normal">
        {current.desc}
      </p>

      <div className="bg-[var(--nb-background-92)] border border-[var(--nb-surface-48)]/30 p-4 rounded-[var(--nb-radius-card)]">
        <p className="text-sm text-[var(--nb-text-primary)] leading-relaxed font-semibold whitespace-pre-wrap italic">
          "{content}"
        </p>
      </div>
    </div>
  );
};
