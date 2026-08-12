import React, { useState, useEffect, useMemo } from 'react';
import { AppScreen } from '../components/AppScreen';
import { ScreenName } from '../types';
import { Search, Plus, Compass, ArrowRight, ArrowLeft } from 'lucide-react';
import { useNoteboxStore } from '../state/noteboxStore';
import { getFriendlyDate } from './Home';
import { getNotesForBox } from '../utils/boxSelectors';
import { getCategoryById, getCategoryNameById, getDefaultPersonalCategory } from '../utils/categorySelectors';

interface CategoryDetailProps {
  categoryId: string;
  onBack: () => void;
  onNavigate: (screen: ScreenName) => void;
  onCreateBox: (categoryId: string, targetFlow: 'boxDetail' | 'noteComposer') => void;
  onSelectBox: (id: string) => void;
  onSelectNote: (id: string) => void;
}

export const CategoryDetail: React.FC<CategoryDetailProps> = ({
  categoryId,
  onBack,
  onNavigate,
  onCreateBox,
  onSelectBox,
  onSelectNote,
}) => {
  const { categories, boxes, notes, getBoxesForCategory, getBoxById } = useNoteboxStore();

  const category = useMemo(() => {
    return getCategoryById(categories, categoryId);
  }, [categories, categoryId]);

  const filteredBoxes = useMemo(() => {
    if (!category) return [];
    return getBoxesForCategory(category.id);
  }, [category, getBoxesForCategory]);

  const [activeBoxId, setActiveBoxId] = useState<string | null>(null);

  // Auto-select first box when list changes or category changes
  useEffect(() => {
    if (filteredBoxes.length > 0) {
      setActiveBoxId(filteredBoxes[0]?.id || null);
    } else {
      setActiveBoxId(null);
    }
  }, [category, filteredBoxes.length]);

  const currentBoxId = filteredBoxes.some(b => b.id === activeBoxId)
    ? activeBoxId
    : (filteredBoxes[0]?.id || null);

  const activeBox = getBoxById(currentBoxId || '');

  const activeBoxNotes = useMemo(() => {
    if (!activeBox) return [];
    return getNotesForBox(activeBox.id)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 2);
  }, [activeBox, notes]);

  if (!category) {
    return (
      <AppScreen screenName="categoryDetail" className="animate-fade-in flex flex-col justify-between overflow-hidden bg-[var(--nb-background)]">
        <div className="px-4 py-3 bg-[var(--nb-background)] border-b border-[var(--nb-surface)]/25 flex items-center justify-between shrink-0 select-none text-left">
          <button
            onClick={onBack}
            className="p-2 rounded-full text-[var(--nb-charcoal)] active:scale-90 transition-all cursor-pointer"
            aria-label="Back"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h2 className="text-sm font-black text-[var(--nb-charcoal)] uppercase tracking-wider">
            Category unavailable
          </h2>
          <div className="w-9" />
        </div>
        <div className="flex-1 p-5 flex items-center justify-center">
          <div className="bg-gradient-to-b from-[#FAF9F6] via-[#EBEAE7] to-[#DCDAD6] border border-white/80 rounded-[32px] p-8 max-w-sm w-full space-y-3 shadow-[0_12px_28px_-6px_rgba(44,44,42,0.12),_inset_0_2px_4px_rgba(255,255,255,0.95)] text-center">
            <div className="w-12 h-12 rounded-full bg-[var(--nb-rose-gold)]/10 text-[var(--nb-rose-gold)] flex items-center justify-center mx-auto">
              <Compass className="w-6 h-6" />
            </div>
            <h3 className="text-xs font-black text-[var(--nb-charcoal)] uppercase tracking-wider">Category Unavailable</h3>
            <p className="text-[10px] text-[var(--nb-charcoal)]/60 font-bold leading-relaxed">
              The requested category is not available. Please go back and select a valid category.
            </p>
          </div>
        </div>
      </AppScreen>
    );
  }

  return (
    <AppScreen screenName="categoryDetail" className="animate-fade-in flex flex-col justify-between overflow-hidden bg-[var(--nb-background)]">
      
      {/* Header with Search icon accessory */}
      <div className="px-4 py-3 bg-[var(--nb-background)] border-b border-[var(--nb-surface)]/25 flex items-center justify-between shrink-0 select-none text-left">
        <button
          onClick={onBack}
          className="p-2 rounded-full text-[var(--nb-charcoal)] active:scale-90 transition-all cursor-pointer"
          aria-label="Back"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h2 className="text-sm font-black text-[var(--nb-charcoal)] uppercase tracking-wider">
          {category?.name}
        </h2>
        <button
          onClick={() => onNavigate('search')}
          className="p-2 rounded-full text-[var(--nb-secondary)] cursor-pointer"
          aria-label="Search in category"
        >
          <Search className="w-5 h-5" />
        </button>
      </div>

      {/* Main Viewport */}
      <div className="flex-1 p-5 flex flex-col justify-between overflow-hidden">
        {filteredBoxes.length > 0 ? (
          <div className="flex-1 flex flex-col justify-between overflow-hidden space-y-4">
            
            {/* Horizontal Box Rail */}
            <div className="space-y-1.5 shrink-0 select-none text-left">
              <span className="text-[10px] font-black text-[var(--nb-charcoal)] uppercase tracking-wider block">
                Stored Boxes
              </span>
              <div className="flex gap-2 overflow-x-auto no-scrollbar py-1">
                {filteredBoxes.map((box) => {
                  const isActive = box.id === currentBoxId;
                  return (
                    <button
                      key={box.id}
                      onClick={() => setActiveBoxId(box.id)}
                      className={`px-4 py-2.5 rounded-2xl border text-xs font-black shrink-0 transition-all cursor-pointer ${
                        isActive
                          ? 'bg-dynamic-pink border border-white/25 text-white shadow-[0_8px_20px_-4px_rgba(166,96,86,0.28),_inset_0_2px_4px_rgba(255,255,255,0.4)] scale-[1.02]'
                          : 'bg-gradient-to-b from-[#FAF9F6] via-[#EBEAE7] to-[#DCDAD6] border border-white/80 text-[var(--nb-charcoal)] shadow-[0_4px_10px_-2px_rgba(44,44,42,0.08),_inset_0_1.5px_3px_rgba(255,255,255,0.95)] active:scale-[0.98]'
                      }`}
                    >
                      {box.name}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* In this Box Preview Area */}
            {activeBox && (
              <div className="space-y-2 shrink-0 select-none text-left">
                <span className="text-[10px] font-black text-[var(--nb-rose-gold)] uppercase tracking-wider block">
                  In this Box
                </span>
                
                <div 
                  onClick={() => {
                    onSelectBox(activeBox.id);
                    onNavigate('boxDetail');
                  }}
                  className="bg-gradient-to-b from-[#FAF9F6] via-[#EBEAE7] to-[#DCDAD6] border border-white/80 p-4 rounded-[24px] flex items-center justify-between transition-all cursor-pointer shadow-[0_12px_28px_-6px_rgba(44,44,42,0.12),_inset_0_2px_4px_rgba(255,255,255,0.95)] active:scale-[0.99] text-[var(--nb-charcoal)]"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-gradient-to-b from-white to-[#FAF9F6] border border-white/80 text-[var(--nb-rose-gold)] flex items-center justify-center font-black text-sm uppercase shrink-0 shadow-sm">
                      {activeBox.name.charAt(0)}
                    </div>
                    <div>
                      <h4 className="text-xs font-black text-[var(--nb-charcoal)] leading-tight">
                        {activeBox.name}
                      </h4>
                      <p className="text-[9px] text-[var(--nb-charcoal)]/50 font-bold uppercase tracking-wider mt-0.5">
                        {getCategoryNameById(categories, activeBox.categoryId)} category
                      </p>
                    </div>
                  </div>
                  <div className="shrink-0">
                    <span className="text-[9px] font-black uppercase text-[var(--nb-rose-gold)] bg-[var(--nb-rose-gold)]/10 px-2.5 py-1 rounded-full">
                      {getNotesForBox(activeBox.id).length} notes
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* Recent Notes (max 2 visible) */}
            <div className="flex-1 flex flex-col justify-between overflow-hidden space-y-2">
              <div className="flex items-center justify-between select-none shrink-0 text-left">
                <span className="text-[10px] font-black text-[var(--nb-charcoal)] uppercase tracking-wider block">
                  Recent Notes ({activeBoxNotes.length})
                </span>
                {activeBox && getNotesForBox(activeBox.id).length > 2 && (
                  <button
                    onClick={() => {
                      onSelectBox(activeBox.id);
                      onNavigate('boxDetail');
                    }}
                    className="text-[9px] font-black text-[var(--nb-rose-gold)] uppercase tracking-wider flex items-center gap-0.5 cursor-pointer"
                  >
                    View All <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              <div className="flex-1 bg-gradient-to-b from-[#FAF9F6] via-[#EBEAE7] to-[#DCDAD6] border border-white/80 rounded-[24px] p-1.5 flex flex-col justify-center space-y-1.5 overflow-hidden shadow-[0_12px_28px_-6px_rgba(44,44,42,0.12),_inset_0_2px_4px_rgba(255,255,255,0.95)]">
                {activeBoxNotes.length > 0 ? (
                  <div className="divide-y divide-[var(--nb-surface)]/15 text-left">
                    {activeBoxNotes.map((note) => (
                      <div
                        key={note.id}
                        onClick={() => {
                          onSelectNote(note.id);
                          if (activeBox) onSelectBox(activeBox.id);
                          onNavigate('noteDetail');
                        }}
                        className="p-3 rounded-[20px] transition-all cursor-pointer flex items-center justify-between gap-3 group"
                      >
                        <div className="flex-1 min-w-0">
                          <p className="text-[11px] font-bold text-[var(--nb-charcoal)] truncate leading-normal">
                            "{note.text}"
                          </p>
                          <span className="text-[9px] font-extrabold text-[var(--nb-rose-gold)] mt-0.5 block">
                            {getFriendlyDate(note.createdAt)}
                          </span>
                        </div>
                        <ArrowRight className="w-3.5 h-3.5 text-[var(--nb-charcoal)]/50 opacity-50 transition-all" />
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-6 select-none">
                    <p className="text-[10px] text-[var(--nb-charcoal)]/60 italic font-bold">
                      No notes inside this Box yet.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        ) : (
          <div className="flex-1 flex items-center justify-center">
            <div className="bg-gradient-to-b from-[#FAF9F6] via-[#EBEAE7] to-[#DCDAD6] border border-white/80 rounded-[32px] p-8 max-w-sm w-full space-y-3 shadow-[0_12px_28px_-6px_rgba(44,44,42,0.12),_inset_0_2px_4px_rgba(255,255,255,0.95)] text-center">
              <div className="w-12 h-12 rounded-full bg-[var(--nb-rose-gold)]/10 text-[var(--nb-rose-gold)] flex items-center justify-center mx-auto">
                <Compass className="w-6 h-6" />
              </div>
              <h3 className="text-xs font-black text-[var(--nb-charcoal)] uppercase tracking-wider">No Boxes Yet</h3>
              <p className="text-[10px] text-[var(--nb-charcoal)]/60 font-bold leading-relaxed">
                There are no active Boxes in the "{category?.name}" category. Create one to start storing notes.
              </p>
            </div>
          </div>
        )}

        {/* Add Box Action always at the bottom */}
        <div className="pt-4 border-t border-[var(--nb-surface)]/15 bg-transparent shrink-0 select-none">
          <button
            id="btn-category-add-box"
            onClick={() => {
              const actualCategory = category
                ? category.id
                : getDefaultPersonalCategory(categories)?.id;

              if (!actualCategory) {
                return;
              }
              onCreateBox(actualCategory, 'boxDetail');
            }}
            className="w-full py-3.5 px-6 bg-dynamic-pink border border-white/25 text-white rounded-full flex items-center justify-center gap-2.5 cursor-pointer shadow-[0_12px_28px_-6px_rgba(166,96,86,0.32),_inset_0_2px_4px_rgba(255,255,255,0.4)] font-syne font-bold text-[16px] tracking-wide active:scale-[0.98] transition-all duration-200 select-none"
          >
            <Plus className="w-4 h-4 stroke-[3]" />
            <span>Add Box</span>
          </button>
        </div>
      </div>
    </AppScreen>
  );
};
