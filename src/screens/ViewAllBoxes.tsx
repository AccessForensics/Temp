import React, { useState, useEffect } from 'react';
import { AppScreen } from '../components/AppScreen';
import { ScreenHeader } from '../components/ScreenHeader';
import { BoxCard } from '../components/BoxCard';
import { ScreenName } from '../types';
import { Box, Note } from '../types/notebox';
import { Plus, Search, ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '../components/Buttons';
import { getNotesForBox } from '../utils/boxSelectors';
import { getFilteredBoxesForCategory, getDefaultPersonalCategory } from '../utils/categorySelectors';
import { useNoteboxStore } from '../state/noteboxStore';

interface ViewAllBoxesProps {
  onBack: () => void;
  onNavigate: (screen: ScreenName) => void;
  onSelectBox: (id: string) => void;
  onCreateBox: (categoryId: string, targetFlow: 'boxDetail' | 'noteComposer') => void;
}

export const ViewAllBoxes: React.FC<ViewAllBoxesProps> = ({
  onBack,
  onNavigate,
  onSelectBox,
  onCreateBox,
}) => {
  const { categories } = useNoteboxStore();
  const [filterQuery, setFilterQuery] = useState('');
  const [selectedCategoryId, setSelectedCategoryId] = useState('all');
  const [page, setPage] = useState(0);

  const filtered = getFilteredBoxesForCategory(selectedCategoryId, filterQuery);

  const itemsPerPage = 6;
  const pageCount = Math.ceil(filtered.length / itemsPerPage);

  // Reset page when filter or category changes
  useEffect(() => {
    setPage(0);
  }, [filterQuery, selectedCategoryId]);

  const currentPageBoxes = filtered.slice(page * itemsPerPage, (page + 1) * itemsPerPage);

  return (
    <AppScreen screenName="viewAllBoxes" className="animate-fade-in flex flex-col justify-between overflow-hidden bg-[var(--nb-background)]">
      <ScreenHeader
        title="All Boxes"
        onBack={onBack}
      />

      <div className="flex-1 p-5 flex flex-col justify-between overflow-hidden">
        <div className="flex-1 flex flex-col justify-between overflow-hidden space-y-3">
          {/* Search Input Filter */}
          <div className="relative shrink-0 select-none">
            <input
              type="text"
              value={filterQuery}
              onChange={(e) => setFilterQuery(e.target.value)}
              placeholder="Search boxes by name"
              className="w-full bg-gradient-to-b from-[#FAF9F6] via-[#EBEAE7] to-[#DCDAD6] border border-white/80 rounded-xl pl-9 pr-4 py-2.5 text-xs text-[var(--nb-charcoal)] placeholder-[var(--nb-charcoal)]/40 focus:outline-none shadow-[0_8px_20px_-4px_rgba(44,44,42,0.08),_inset_0_2px_4px_rgba(255,255,255,0.95)] transition-all font-bold"
            />
            <div className="absolute inset-y-0 left-3 flex items-center pointer-events-none text-[var(--nb-charcoal)]/40">
              <Search className="w-3.5 h-3.5" />
            </div>
          </div>

          {/* Category Filters Chips */}
          <div className="flex gap-1.5 overflow-x-auto no-scrollbar py-0.5 shrink-0 select-none">
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategoryId(cat.id)}
                className={`text-[10px] font-extrabold px-3 py-1.5 rounded-full border transition-all cursor-pointer capitalize ${
                  selectedCategoryId === cat.id
                    ? 'bg-dynamic-pink border border-white/25 text-white shadow-[0_6px_16px_-3px_rgba(166,96,86,0.22),_inset_0_1.5px_3px_rgba(255,255,255,0.4)] scale-[1.01]'
                    : 'bg-gradient-to-b from-[#FAF9F6] via-[#EBEAE7] to-[#DCDAD6] border border-white/80 text-[var(--nb-charcoal)]/60 shadow-[0_4px_10px_-2px_rgba(44,44,42,0.06),_inset_0_1.5px_3px_rgba(255,255,255,0.95)]'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>

          {/* List Grid viewport (maximum 6 boxes shown) */}
          <div className="flex-1 flex flex-col justify-between overflow-hidden">
            <div className="flex-1 overflow-hidden space-y-2">
              <span className="text-[10px] font-bold text-[var(--nb-secondary)] uppercase tracking-wider block select-none">
                Boxes ({filtered.length > 0 ? `${page * itemsPerPage + 1}-${Math.min((page + 1) * itemsPerPage, filtered.length)} of ${filtered.length}` : '0'})
              </span>

              {currentPageBoxes.length > 0 ? (
                <div className="grid grid-cols-2 gap-2">
                  {currentPageBoxes.map((box) => (
                    <div 
                      key={box.id}
                      onClick={() => {
                        onSelectBox(box.id);
                        onNavigate('boxDetail');
                      }}
                      className="cursor-pointer active:scale-[0.98] transition-all"
                    >
                      <BoxCard
                        box={box}
                        noteCount={getNotesForBox(box.id).length}
                      />
                    </div>
                  ))}
                </div>
              ) : (
                <div className="flex-1 flex items-center justify-center">
                  <p className="text-center text-[10px] text-[var(--nb-secondary)]/65 italic py-6">
                    No boxes found. Double-check spelling.
                  </p>
                </div>
              )}
            </div>

            {/* Pagination Controls */}
            {pageCount > 1 && (
              <div className="flex items-center justify-between py-1 select-none shrink-0 border-t border-black/5 pt-2 mt-2">
                <button
                  type="button"
                  onClick={() => setPage(p => Math.max(0, p - 1))}
                  disabled={page === 0}
                  className="flex items-center gap-1 text-[10px] font-bold text-[var(--nb-secondary)] disabled:opacity-35 cursor-pointer"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                  Prev
                </button>
                <div className="flex gap-1.5">
                  {Array.from({ length: pageCount }).map((_, i) => (
                    <div
                      key={i}
                      className={`w-1.5 h-1.5 rounded-full ${
                        i === page ? 'bg-[var(--nb-primary)]' : 'bg-[var(--nb-surface)]/40'
                      }`}
                    />
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => setPage(p => Math.min(pageCount - 1, p + 1))}
                  disabled={page === pageCount - 1}
                  className="flex items-center gap-1 text-[10px] font-bold text-[var(--nb-secondary)] disabled:opacity-35 cursor-pointer"
                >
                  Next
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Add Box Action Button at bottom */}
        <div className="pt-3.5 border-t border-[var(--nb-surface)]/15 bg-[var(--nb-background)] shrink-0 select-none mt-2 max-w-[260px] mx-auto w-full">
          <Button
            id="btn-viewallboxes-add"
            onClick={() => {
              const categoryId =
                selectedCategoryId === 'all'
                  ? getDefaultPersonalCategory(categories)?.id
                  : selectedCategoryId;

              if (!categoryId) {
                return;
              }
              onCreateBox(categoryId, 'boxDetail');
            }}
            variant="primary"
            className="flex items-center justify-center gap-2"
          >
            <Plus className="w-4 h-4" />
            <span>Add Box</span>
          </Button>
        </div>
      </div>
    </AppScreen>
  );
};
