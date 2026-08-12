import React from 'react';
import { Box } from '../types';
import { nb } from '../design/figmaPrimitives';
import { useNoteboxStore } from '../state/noteboxStore';
import { getCategoryById } from '../utils/categorySelectors';

interface BoxCardProps {
  box: Box;
  noteCount?: number;
  isSelected?: boolean;
  onClick?: () => void;
}

export const BoxCard: React.FC<BoxCardProps> = ({
  box,
  noteCount = 0,
  isSelected = false,
  onClick,
}) => {
  const { categories } = useNoteboxStore();
  const category = getCategoryById(categories, box.categoryId);
  const categoryDisplayName = category ? category.name : 'Category unavailable';

  const renderIconOrStyle = () => {
    switch (box.displayStyle) {
      case 'photo':
        if (box.displayImageUri) {
          return (
            <img
              src={box.displayImageUri}
              className="w-11 h-11 rounded-[var(--nb-radius-pill)] object-cover border border-[var(--nb-primary)]/20 shadow-inner shrink-0"
              alt={box.name}
              referrerPolicy="no-referrer"
            />
          );
        }
        return (
          <div className="w-11 h-11 rounded-[var(--nb-radius-pill)] bg-[var(--nb-primary-16)] border border-[var(--nb-primary)]/20 flex items-center justify-center text-[var(--nb-primary)] text-sm font-bold shrink-0">
            {box.name.charAt(0).toUpperCase()}
          </div>
        );
      case 'initial':
        return (
          <div className="w-11 h-11 rounded-[var(--nb-radius-pill)] bg-[var(--nb-primary-16)] border border-[var(--nb-primary)]/20 flex items-center justify-center text-[var(--nb-primary)] text-sm font-bold shrink-0">
            {box.name.charAt(0).toUpperCase()}
          </div>
        );
      case 'name_only':
      default:
        return null;
    }
  };

  const iconEl = renderIconOrStyle();
  const cardBase = isSelected ? `${nb.card.base} ${nb.card.selected}` : nb.card.base;
  return (
    <div
      onClick={onClick}
      className={`${cardBase} flex items-center gap-4 transition-all duration-200 cursor-pointer select-none active:scale-[0.98]`}
    >
      {iconEl}
      <div className="flex-1 min-w-0">
        <h4 className="text-sm font-bold text-[var(--nb-text-primary)] truncate leading-normal">
          {box.name}
        </h4>
        <p className="text-xs text-[var(--nb-secondary)]/80 font-semibold">
          {categoryDisplayName}
        </p>
      </div>
      <div className="shrink-0 text-right">
        <span className="text-xs bg-gradient-to-b from-white to-[#FAF9F6] border border-white/80 text-[var(--nb-rose-gold)] px-2.5 py-1 rounded-[var(--nb-radius-pill)] font-black shadow-sm">
          {noteCount}
        </span>
      </div>
    </div>
  );
};
