import React from 'react';
import { X } from 'lucide-react';
import { IconButton } from './Buttons';

interface ModalShellProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
  allowInternalScroll?: boolean;
}

export const ModalShell: React.FC<ModalShellProps> = ({
  isOpen,
  onClose,
  title,
  children,
  allowInternalScroll = false,
}) => {
  if (!isOpen) return null;

  return (
    <div 
      className="absolute inset-0 bg-[var(--nb-text-primary)]/40 flex items-center justify-center p-6 z-40 animate-fade-in select-none"
      style={{ backdropFilter: 'var(--nb-blur-glass)', WebkitBackdropFilter: 'var(--nb-blur-glass)' }}
    >
      <div className="bg-[var(--nb-background)] border border-[var(--nb-surface-48)] rounded-[var(--nb-radius-panel)] shadow-[var(--nb-shadow-lifted)] w-full max-w-[340px] max-h-[580px] flex flex-col overflow-hidden animate-scale-up relative">
        {/* Header or Absolute Close Button */}
        {title ? (
          <div className="px-5 py-4 border-b border-[var(--nb-surface-48)]/15 flex justify-between items-center bg-transparent shrink-0">
            <span className="text-sm font-bold text-[var(--nb-text-primary)] uppercase tracking-wider">
              {title}
            </span>
            <IconButton onClick={onClose} className="p-1">
              <X className="w-5 h-5 text-[var(--nb-secondary)] stroke-[2.2]" />
            </IconButton>
          </div>
        ) : (
          <div className="absolute top-4 right-4 z-50">
            <IconButton onClick={onClose} className="p-1 bg-[var(--nb-background-92)]/80 border border-[var(--nb-surface-48)]/20 rounded-full">
              <X className="w-4 h-4 text-[var(--nb-secondary)] stroke-[2.5]" />
            </IconButton>
          </div>
        )}

        {/* Content body */}
        <div className={`flex-1 ${allowInternalScroll ? 'overflow-y-auto' : 'overflow-hidden'} p-5 leading-relaxed no-scrollbar bg-transparent`}>
          {children}
        </div>
      </div>
    </div>
  );
};
