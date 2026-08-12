import React from 'react';
import { Search } from 'lucide-react';
import { nb } from '../design/figmaPrimitives';

interface ConnectedSearchTrayProps {
  searchQuery: string;
  onSearchChange: (val: string) => void;
  onSearchFocus?: () => void;
  selectedCategory: string;
  onCategoryChange: (category: string) => void;
  categoriesList: string[];
}

export const ConnectedSearchTray: React.FC<ConnectedSearchTrayProps> = ({
  searchQuery,
  onSearchChange,
  onSearchFocus,
  selectedCategory,
  onCategoryChange,
  categoriesList,
}) => {
  return (
    <div className="flex flex-col gap-3 px-5 py-3 bg-[var(--nb-background)] border-b border-[var(--nb-secondary-18)] shrink-0 select-none">
      {/* Connected Search Input */}
      <div className="relative w-full">
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          onFocus={onSearchFocus}
          placeholder="Search your Boxes"
          className={`${nb.input.search} pl-[50px] pr-4 w-full transition-all h-[58px] rounded-[30px]`}
        />
        <div className="absolute inset-y-0 left-[18px] flex items-center pointer-events-none text-[var(--nb-text-faint)]">
          <Search className="w-[20px] h-[20px] stroke-[2.2]" />
        </div>
      </div>

      {/* Categories Horizontal Scrolling Tray */}
      <div className="overflow-x-auto flex gap-2 no-scrollbar pb-0.5 scroll-smooth">
        {categoriesList.map((category) => {
          const isSelected = selectedCategory === category;
          const chipClass = isSelected ? nb.chip.active : nb.chip.inactive;
          return (
            <button
              key={category}
              onClick={() => onCategoryChange(category)}
              className={`${chipClass} whitespace-nowrap transition-all cursor-pointer flex items-center justify-center min-h-[38px] px-4 py-1.5 rounded-[var(--nb-radius-chip)]`}
            >
              {category}
            </button>
          );
        })}
      </div>
    </div>
  );
};
