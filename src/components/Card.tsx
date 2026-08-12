import React from 'react';
import { nb } from '../design/figmaPrimitives';

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  interactive?: boolean;
  selected?: boolean;
  compact?: boolean;
}

export const Card: React.FC<CardProps> = ({
  children,
  interactive = false,
  selected = false,
  compact = false,
  className = '',
  ...props
}) => {
  const baseClass = compact ? nb.card.compact : nb.card.base;
  const selectedClass = selected ? nb.card.selected : '';
  const interactiveClass = interactive
    ? 'cursor-pointer active:scale-[0.98]'
    : '';

  return (
    <div
      className={`${baseClass} ${selectedClass} ${interactiveClass} transition-all duration-300 select-none ${className}`}
      {...props}
    >
      {children}
    </div>
  );
};
