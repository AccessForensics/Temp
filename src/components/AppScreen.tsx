import React, { useState } from 'react';
import { ScreenName } from '../types';
import { routeMap } from '../navigation/routeMap';
import { Info, ChevronDown, ChevronUp } from 'lucide-react';

interface AppScreenProps {
  children: React.ReactNode;
  screenName: ScreenName;
  className?: string;
}

export const AppScreen: React.FC<AppScreenProps> = ({
  children,
  screenName,
  className = '',
}) => {
  const [showMeta, setShowMeta] = useState(false);
  const meta = routeMap[screenName];
  const showMetaDrawer = false;

  return (
    <div 
      className="flex-1 flex flex-col h-full w-full overflow-hidden bg-transparent"
      style={{ backgroundColor: 'transparent' }}
    >
      {/* Route Metadata Top Drawer (Refined Design MD style) */}
      {showMetaDrawer && meta && (
        <div className="bg-[var(--nb-surface)]/15 border-b border-[var(--nb-surface)]/30 px-4 py-2 font-mono text-[9px] text-[var(--nb-secondary)] shrink-0">
          <div 
            className="flex justify-between items-center cursor-pointer select-none" 
            onClick={() => setShowMeta(!showMeta)}
          >
            <div className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-[var(--nb-primary)]/60"></span>
              <span className="font-semibold tracking-wider uppercase text-[var(--nb-text-primary)]">STATE: {screenName}</span>
            </div>
            <div className="flex items-center gap-1 text-[8px] bg-[var(--nb-background-72)] px-1.5 py-0.5 rounded-[var(--nb-radius-sm)] border border-[var(--nb-secondary-18)] transition-all font-sans">
              <span>{showMeta ? 'Hide Context' : 'View Context'}</span>
              {showMeta ? <ChevronUp className="w-2.5 h-2.5" /> : <ChevronDown className="w-2.5 h-2.5" />}
            </div>
          </div>
          {showMeta && (
            <div className="mt-2 space-y-1.5 bg-[var(--nb-background-72)] p-3 rounded-[var(--nb-radius-card)] border border-[var(--nb-secondary-18)] text-[var(--nb-text-primary)]/85 font-sans text-xs leading-relaxed animate-fade-in">
              <p><span className="font-semibold text-[var(--nb-primary)]">Purpose:</span> {meta.purpose}</p>
              <p><span className="font-semibold text-[var(--nb-primary)]">Primary Actions:</span> {meta.actions}</p>
              <p><span className="font-semibold text-[var(--nb-primary)]">Next Route:</span> <span className="font-mono text-[9px] bg-black/5 px-1 py-0.5 rounded">{meta.next}</span></p>
            </div>
          )}
        </div>
      )}

      {/* Screen Body - Flex container with smooth scrolling overflow fallback */}
      <div className={`flex-1 flex flex-col overflow-y-auto overflow-x-hidden min-h-0 relative ${className}`}>
        {children}
      </div>
    </div>
  );
};
