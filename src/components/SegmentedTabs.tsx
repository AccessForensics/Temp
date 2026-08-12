import React from 'react';

interface TabItem {
  id: string;
  label: string;
}

interface SegmentedTabsProps {
  tabs: TabItem[];
  activeTab: string;
  onChange: (id: any) => void;
  className?: string;
}

export const SegmentedTabs: React.FC<SegmentedTabsProps> = ({
  tabs,
  activeTab,
  onChange,
  className = '',
}) => {
  return (
    <div className={`bg-[#EAE5DF]/20 border border-[#D8CEC7]/40 rounded-full p-1 flex w-full shrink-0 select-none ${className}`}>
      {tabs.map((tab) => {
        const isActive = tab.id === activeTab;
        return (
          <button
            key={tab.id}
            id={`tab-note-detail-${tab.id}`}
            onClick={() => onChange(tab.id)}
            className={`flex-1 h-10 text-[11px] font-bold uppercase tracking-wider rounded-full transition-all cursor-pointer flex items-center justify-center select-none ${
              isActive
                ? 'bg-white border border-black/[0.015] text-[var(--nb-charcoal)] shadow-[0_4px_12px_rgba(44,44,42,0.04)] scale-[1.01]'
                : 'text-[var(--nb-charcoal)]/60'
            }`}
          >
            {tab.label}
          </button>
        );
      })}
    </div>
  );
};
