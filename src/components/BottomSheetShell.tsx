import React from 'react';
import { X } from 'lucide-react';
import { IconButton } from './Buttons';

interface BottomSheetShellProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  allowInternalScroll?: boolean;
}

export const BottomSheetShell: React.FC<BottomSheetShellProps> = ({
  isOpen,
  onClose,
  title,
  children,
  allowInternalScroll = false,
}) => {
  if (!isOpen) return null;

  return (
    <div 
      className="absolute inset-0 bg-[var(--nb-text-primary)]/12 flex flex-col justify-end z-40 animate-fade-in"
      onClick={onClose}
      style={{ backdropFilter: 'var(--nb-blur-glass)', WebkitBackdropFilter: 'var(--nb-blur-glass)' }}
    >
      <div 
        className="bg-[#F8F5F2] border-t border-[#E2DCD5] rounded-t-3xl shadow-xl flex flex-col max-h-[85vh] w-full overflow-hidden animate-slide-up relative pointer-events-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* iOS style sheet drag handle */}
        <div className="w-9 h-1 bg-[#D8CEC7] rounded-full mx-auto my-2 shrink-0" />

        {/* Header bar */}
        <div className="px-4 pb-2.5 border-b border-[#E2DCD5]/60 flex justify-between items-center bg-transparent shrink-0">
          <span className="text-xs font-black text-[#2E2A28] uppercase tracking-wider">
            {title}
          </span>
          <IconButton onClick={onClose} className="p-1 text-[#6F6763] hover:text-[#2E2A28]">
            <X className="w-4 h-4 stroke-[2.2]" />
          </IconButton>
        </div>

        {/* Content body */}
        <div className={`flex-1 ${allowInternalScroll ? 'overflow-y-auto' : 'overflow-hidden'} px-4 pb-4 pt-2 leading-relaxed no-scrollbar`}>
          {children}
        </div>
      </div>
    </div>
  );
};
