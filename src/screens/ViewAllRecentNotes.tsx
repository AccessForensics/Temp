import React, { useState, useEffect } from 'react';
import { AppScreen } from '../components/AppScreen';
import { ScreenHeader } from '../components/ScreenHeader';
import { NoteCard } from '../components/NoteCard';
import { ScreenName } from '../types';
import { Box, Note } from '../types/notebox';
import { Search, ChevronLeft, ChevronRight } from 'lucide-react';
import { getActiveBoxes, getFilteredRecentNotes, getBoxById } from '../utils/boxSelectors';

interface ViewAllRecentNotesProps {
  onBack: () => void;
  onNavigate: (screen: ScreenName) => void;
  onSelectBox: (id: string) => void;
  onSelectNote: (id: string) => void;
}

export const ViewAllRecentNotes: React.FC<ViewAllRecentNotesProps> = ({
  onBack,
  onNavigate,
  onSelectBox,
  onSelectNote,
}) => {
  const [filterQuery, setFilterQuery] = useState('');
  const [selectedBoxId, setSelectedBoxId] = useState('All');
  const [page, setPage] = useState(0);

  const activeBoxes = getActiveBoxes();
  const filtered = getFilteredRecentNotes(selectedBoxId, filterQuery);

  const itemsPerPage = 3;
  const pageCount = Math.ceil(filtered.length / itemsPerPage);

  // Reset page when search or box filter changes
  useEffect(() => {
    setPage(0);
  }, [filterQuery, selectedBoxId]);

  const currentPageNotes = filtered.slice(page * itemsPerPage, (page + 1) * itemsPerPage);

  return (
    <AppScreen screenName="viewAllRecentNotes" className="animate-fade-in flex flex-col justify-between overflow-hidden bg-[var(--nb-background)]">
      <ScreenHeader title="Recent Notes" onBack={onBack} />

      <div className="flex-1 p-5 flex flex-col justify-between overflow-hidden">
        <div className="flex-1 flex flex-col justify-between overflow-hidden space-y-3.5">
          {/* Search input filter */}
          <div className="relative shrink-0">
            <input
              type="text"
              value={filterQuery}
              onChange={(e) => setFilterQuery(e.target.value)}
              placeholder="Search notes content"
              className="w-full bg-white border border-black/[0.015] rounded-xl pl-9 pr-4 py-2.5 text-xs text-[var(--nb-charcoal)] placeholder-[var(--nb-charcoal)]/40 focus:outline-none shadow-[0_6px_16px_rgba(44,44,42,0.02)] transition-all font-bold"
            />
            <div className="absolute inset-y-0 left-3 flex items-center pointer-events-none text-[var(--nb-charcoal)]/40">
              <Search className="w-3.5 h-3.5" />
            </div>
          </div>

          {/* Box Filter Rails */}
          <div className="flex gap-1.5 overflow-x-auto no-scrollbar py-0.5 shrink-0 select-none">
            <button
              onClick={() => setSelectedBoxId('All')}
              className={`text-[10px] font-extrabold px-3.5 py-1.5 rounded-full border transition-all cursor-pointer capitalize shrink-0 ${
                selectedBoxId === 'All'
                  ? 'bg-dynamic-pink border border-white/25 text-white shadow-[0_6px_16px_-3px_rgba(166,96,86,0.22),_inset_0_1.5px_3px_rgba(255,255,255,0.4)] scale-[1.01]'
                  : 'bg-white border border-black/[0.015] text-[var(--nb-charcoal)]/60 shadow-[0_4px_10px_-2px_rgba(44,44,42,0.02)]'
              }`}
            >
              All Boxes
            </button>
            {activeBoxes.map((box) => (
              <button
                key={box.id}
                onClick={() => setSelectedBoxId(box.id)}
                className={`text-[10px] font-extrabold px-3.5 py-1.5 rounded-full border transition-all cursor-pointer shrink-0 truncate max-w-[120px] ${
                  selectedBoxId === box.id
                    ? 'bg-dynamic-pink border border-white/25 text-white shadow-[0_6px_16px_-3px_rgba(166,96,86,0.22),_inset_0_1.5px_3px_rgba(255,255,255,0.4)] scale-[1.01]'
                    : 'bg-white border border-black/[0.015] text-[var(--nb-charcoal)]/60 shadow-[0_4px_10px_-2px_rgba(44,44,42,0.02)]'
                }`}
              >
                {box.name}
              </button>
            ))}
          </div>

          {/* Notes chronological list (capped at 3) */}
          <div className="flex-1 flex flex-col justify-between overflow-hidden">
            <div className="flex-1 overflow-hidden space-y-2">
              <span className="text-[10px] font-bold text-[var(--nb-secondary)] uppercase tracking-wider block select-none">
                Recent Notes ({filtered.length > 0 ? `${page * itemsPerPage + 1}-${Math.min((page + 1) * itemsPerPage, filtered.length)} of ${filtered.length}` : '0'})
              </span>

              {currentPageNotes.length > 0 ? (
                <div className="space-y-2.5">
                  {currentPageNotes.map((note) => {
                    const box = getBoxById(note.boxId);
                    return (
                      <NoteCard
                        key={note.id}
                        note={note}
                        boxName={box?.name}
                        onClick={() => {
                          onSelectNote(note.id);
                          if (box) onSelectBox(box.id);
                          onNavigate('noteDetail');
                        }}
                      />
                    );
                  })}
                </div>
              ) : (
                <div className="flex-1 flex items-center justify-center">
                  <p className="text-center text-[10px] text-[var(--nb-secondary)]/65 italic py-6">
                    No notes found. Double-check spelling.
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
      </div>
    </AppScreen>
  );
};
