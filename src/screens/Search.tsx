import React, { useState, useEffect } from 'react';
import { AppScreen } from '../components/AppScreen';
import { BoxCard } from '../components/BoxCard';
import { NoteCard } from '../components/NoteCard';
import { ScreenName } from '../types';
import { Box, Note } from '../types/notebox';
import { formatDate } from '../utils/date';
import { useNoteboxStore } from '../state/noteboxStore';
import { getSearchResults } from '../utils/searchSelectors';
import { getNotesForBox, getActiveBoxes, getBoxById, getFilteredRecentNotes, getNoteById, getPersonById } from '../utils/boxSelectors';
import { isPrototypeMode } from '../services/apiAdapter';
import { searchService } from '../services/searchService';
import { 
  Search as SearchIcon, 
  ArrowLeft, 
  ChevronLeft, 
  ChevronRight, 
  History, 
  FileText,
  Clock,
  ShieldAlert
} from 'lucide-react';

interface SearchProps {
  onNavigate: (screen: ScreenName) => void;
  onSelectBox: (id: string) => void;
  onSelectNote: (id: string) => void;
  query: string;
  setQuery: (val: string) => void;
}

export const Search: React.FC<SearchProps> = ({
  onNavigate,
  onSelectBox,
  onSelectNote,
  query,
  setQuery,
}) => {
  const [searchFilter, setSearchFilter] = useState<'all' | 'boxes' | 'notes'>('all');
  const [page, setPage] = useState(0);
  const { receipts = [], addMores = [], people = [], boxes = [], notes = [], isAddMoreAvailable } = useNoteboxStore();

  // Default suggested / recent searches to make empty state feel alive
  const [recentSearches, setRecentSearches] = useState<string[]>([
    'Susan',
    'screenshot',
    'receipt',
    'Meeting moved'
  ]);

  const [backendResults, setBackendResults] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  // Reset page when query or filter changes
  useEffect(() => {
    setPage(0);
  }, [query, searchFilter]);

  // Fetch search results from backend in production mode
  useEffect(() => {
    if (isPrototypeMode()) return;
    if (query.trim() === '') {
      setBackendResults([]);
      return;
    }
    const fetchSearch = async () => {
      setIsLoading(true);
      try {
        const res = await searchService.search({ query, page: page + 1, pageSize: 20 });
        if (res.data && res.data.results) {
          setBackendResults(res.data.results);
        }
      } catch (err) {
        console.error("Search error:", err);
      } finally {
        setIsLoading(false);
      }
    };
    const timer = setTimeout(fetchSearch, 300);
    return () => clearTimeout(timer);
  }, [query, page]);

  const searchResults = query.trim() === '' ? [] : getSearchResults(query);

  const combinedResults: (
    | { type: 'box'; data: Box; matchSource: string }
    | { type: 'note'; data: Note; matchSource: string }
  )[] = [];

  const seenBoxIds = new Set<string>();

  if (isPrototypeMode()) {
    searchResults.forEach(res => {
      const matchSource = 
        res.matchType === 'box' ? 'Matched Box name' :
        res.matchType === 'text' ? 'Matched Note text' :
        res.matchType === 'ocr' ? 'Matched receipt OCR' :
        res.matchType === 'addmore' ? 'Matched added block' :
        res.matchType === 'person' ? 'Matched tagged person' : 'Matched content';

      if (res.matchType === 'box') {
        if (!seenBoxIds.has(res.box.id)) {
          seenBoxIds.add(res.box.id);
          if (searchFilter === 'all' || searchFilter === 'boxes') {
            combinedResults.push({ type: 'box', data: res.box, matchSource });
          }
        }
      } else {
        if (searchFilter === 'all' || searchFilter === 'notes') {
          combinedResults.push({ type: 'note', data: res.note, matchSource });
        }
      }
    });
  } else {
    backendResults.forEach(res => {
      if (res.type === 'box') {
        const foundBox = getBoxById(res.refId);
        if (foundBox && !seenBoxIds.has(foundBox.id)) {
          seenBoxIds.add(foundBox.id);
          if (searchFilter === 'all' || searchFilter === 'boxes') {
            combinedResults.push({ type: 'box', data: foundBox, matchSource: 'Matched Box' });
          }
        }
      } else if (res.type === 'note' || res.type === 'add_more') {
        const foundNote = getNoteById(res.refId);
        if (foundNote) {
          if (searchFilter === 'all' || searchFilter === 'notes') {
            combinedResults.push({ type: 'note', data: foundNote, matchSource: res.type === 'add_more' ? 'Matched Block text' : 'Matched Note text' });
          }
        }
      } else if (res.type === 'person') {
        const foundPerson = getPersonById(res.refId);
        if (foundPerson && foundPerson.linkedBoxId) {
          const foundBox = getBoxById(foundPerson.linkedBoxId);
          if (foundBox && !seenBoxIds.has(foundBox.id)) {
            seenBoxIds.add(foundBox.id);
            if (searchFilter === 'all' || searchFilter === 'boxes') {
              combinedResults.push({ type: 'box', data: foundBox, matchSource: 'Matched Person' });
            }
          }
        }
      }
    });
  }

  const itemsPerPage = 5;
  const pageCount = Math.ceil(combinedResults.length / itemsPerPage);
  const currentPageResults = combinedResults.slice(page * itemsPerPage, (page + 1) * itemsPerPage);

  const handlePrevPage = () => {
    if (page > 0) setPage(p => p - 1);
  };

  const handleNextPage = () => {
    if (page < pageCount - 1) setPage(p => p + 1);
  };

  // Recently opened/recent 3 Notes to keep screen active
  const recentlyOpened = getFilteredRecentNotes('All', '').slice(0, 3);

  const handleRecentSearchClick = (term: string) => {
    setQuery(term);
  };

  return (
    <AppScreen screenName="search" className="animate-fade-in flex flex-col justify-between overflow-hidden bg-[var(--nb-background)]">
      <div className="flex flex-col flex-1 overflow-hidden">
        
        {/* Search Input Custom Header */}
        <div className="px-4 py-3 bg-[var(--nb-background)] border-b border-[var(--nb-surface)]/25 flex items-center gap-2 shrink-0">
          <button
            onClick={() => {
              setQuery('');
              onNavigate('home');
            }}
            className="w-11 h-11 rounded-full bg-light-glass border border-white/40 text-[var(--nb-charcoal)] flex items-center justify-center transition-all active:scale-95 cursor-pointer shadow-[0_8px_16px_-4px_rgba(44,44,42,0.08),_inset_0_1.5px_3px_rgba(255,255,255,0.9)] shrink-0"
            aria-label="Back home"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>

          <div className="relative flex-1">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search your Boxes"
              className="w-full h-[54px] bg-light-glass border border-white/45 rounded-2xl pl-11 pr-12 text-xs text-[var(--nb-charcoal)] placeholder-[var(--nb-charcoal)]/45 focus:outline-none shadow-[0_12px_24px_-4px_rgba(44,44,42,0.1),_inset_0_2px_4px_rgba(255,255,255,0.9)] transition-all font-bold"
              autoFocus
            />
            <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none text-[var(--nb-charcoal)]/40">
              <SearchIcon className="w-4 h-4" />
            </div>
            {query.length > 0 && (
              <button
                onClick={() => setQuery('')}
                className="absolute inset-y-0 right-4 flex items-center text-xs font-black text-dynamic-pink cursor-pointer"
              >
                Clear
              </button>
            )}
          </div>
        </div>

        {/* Filter Chips row (only show if has query) */}
        {query.trim() !== '' && (
          <div className="px-5 py-2.5 bg-[var(--nb-background)] border-b border-[var(--nb-surface)]/15 flex gap-2 shrink-0 overflow-x-auto no-scrollbar select-none">
            {(['all', 'boxes', 'notes'] as const).map((f) => (
              <button
                key={f}
                onClick={() => setSearchFilter(f)}
                className={`text-[10px] font-extrabold px-4 py-2 rounded-full border transition-all cursor-pointer capitalize ${
                  searchFilter === f
                    ? 'bg-dynamic-pink-glass border border-white/25 text-white shadow-[0_12px_24px_-4px_rgba(166,96,86,0.28),_inset_0_2px_4px_rgba(255,255,255,0.4)] scale-[1.02]'
                    : 'bg-light-glass border border-white/40 text-[var(--nb-charcoal)]/60 shadow-[0_8px_16px_-4px_rgba(44,44,42,0.08),_inset_0_1.5px_3px_rgba(255,255,255,0.9)]'
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        )}

        {/* Main Results Body (no-scroll) */}
        <div className="flex-1 p-5 flex flex-col justify-between overflow-hidden">
          {!isAddMoreAvailable && (
            <div className="mb-4 p-3 bg-amber-50 border border-amber-200 text-amber-900 rounded-xl text-[11px] font-bold leading-relaxed flex items-center gap-2 select-none">
              <ShieldAlert className="w-4.5 h-4.5 text-amber-600 shrink-0" />
              <span>Search is partially unavailable. Supplemental blocks ("Add more") cannot be queried because the backend route is not implemented.</span>
            </div>
          )}
          
          {query.trim() === '' ? (
            /* ACTIVE EMPTY STATE (Feels alive, not dead) */
            <div className="flex-1 flex flex-col justify-between overflow-hidden space-y-4">
              
              <div className="flex-1 overflow-hidden space-y-5 text-left">
                {/* Section A: Recent Searches */}
                <div className="space-y-2 select-none">
                  <div className="flex items-center gap-1.5 text-[10px] font-black text-[var(--nb-charcoal)]/60 uppercase tracking-wider">
                    <History className="w-3.5 h-3.5 text-[var(--nb-charcoal)]/40" />
                    <span>Recent Searches</span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {recentSearches.map((term, idx) => (
                      <button
                        key={idx}
                        onClick={() => handleRecentSearchClick(term)}
                        className="px-3.5 py-2 bg-light-glass border border-white/40 rounded-xl text-[10px] font-bold text-[var(--nb-charcoal)] shadow-[0_8px_16px_-4px_rgba(44,44,42,0.08),_inset_0_1.5px_3px_rgba(255,255,255,0.9)] active:scale-95 transition-all cursor-pointer"
                      >
                        {term}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Section B: Recently Opened Notes */}
                <div className="space-y-2 select-none">
                  <div className="flex items-center gap-1.5 text-[10px] font-black text-[var(--nb-charcoal)]/60 uppercase tracking-wider">
                    <Clock className="w-3.5 h-3.5 text-[var(--nb-charcoal)]/40" />
                    <span>Recently Opened Notes</span>
                  </div>
                  <div className="bg-light-glass border border-white/40 rounded-2xl divide-y divide-white/20 shadow-[0_12px_28px_-6px_rgba(44,44,42,0.12),_inset_0_2px_4px_rgba(255,255,255,0.9)] overflow-hidden">
                    {recentlyOpened.map((note) => {
                      const noteBox = getBoxById(note.boxId);
                      return (
                        <div
                          key={note.id}
                          onClick={() => {
                            onSelectNote(note.id);
                            if (noteBox) onSelectBox(noteBox.id);
                            onNavigate('noteDetail');
                          }}
                          className="p-3 transition-all cursor-pointer flex items-start gap-2.5 rounded-2xl"
                        >
                          <FileText className="w-4 h-4 text-dynamic-pink shrink-0 mt-0.5" />
                          <div className="flex-1 min-w-0">
                            <p className="text-[11px] font-bold text-[var(--nb-charcoal)] truncate leading-normal">
                              "{note.text}"
                            </p>
                            <span className="text-[13px] font-normal text-[var(--nb-charcoal)]/50 block mt-0.5 font-mono">
                              {noteBox?.name || 'Mom'} • {formatDate(note.createdAt || '')}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Search Scope Notice */}
              <div className="bg-light-glass border border-white/40 rounded-2xl p-4.5 space-y-2 select-none text-left shadow-[0_12px_24px_-4px_rgba(44,44,42,0.1),_inset_0_2px_4px_rgba(255,255,255,0.9)]">
                <div className="flex items-center gap-1.5">
                  <ShieldAlert className="w-4 h-4 text-dynamic-pink" />
                  <span className="text-[10px] font-black text-[var(--nb-charcoal)]/80 uppercase tracking-wider">
                    Search scope
                  </span>
                </div>
                <p className="text-[10px] text-[var(--nb-charcoal)]/60 font-bold leading-relaxed">
                  Search includes note text, Add more blocks, Box titles, and People names. Receipts appear only after text has been extracted.
                </p>
              </div>

            </div>
          ) : combinedResults.length > 0 ? (
            /* SEARCH RESULTS */
            <div className="flex-1 flex flex-col justify-between overflow-hidden">
              <div className="space-y-2.5 overflow-hidden flex-1 pb-2">
                <span className="text-[10px] font-bold text-[var(--nb-secondary)] uppercase tracking-wider block select-none text-left">
                  Results ({page * itemsPerPage + 1}-{Math.min((page + 1) * itemsPerPage, combinedResults.length)} of {combinedResults.length})
                </span>

                <div className="space-y-2 text-left">
                  {currentPageResults.map((result, i) => {
                    const matchSource = result.matchSource;
                    if (result.type === 'box') {
                      const box = result.data;
                      return (
                        <div key={`box-wrapper-${box.id}-${i}`} className="space-y-1">
                          <BoxCard
                            box={box}
                            noteCount={getNotesForBox(box.id).length}
                            onClick={() => {
                              onSelectBox(box.id);
                              onNavigate('boxDetail');
                            }}
                          />
                          {matchSource && (
                            <div className="px-3 text-[9px] font-black uppercase text-[var(--nb-rose-gold)] tracking-wider">
                              ✨ {matchSource}
                            </div>
                          )}
                        </div>
                      );
                    } else {
                      const note = result.data;
                      const box = getBoxById(note.boxId);
                      return (
                        <div key={`note-wrapper-${note.id}-${i}`} className="space-y-1">
                          <NoteCard
                            note={note}
                            boxName={box?.name}
                            onClick={() => {
                              onSelectNote(note.id);
                              if (box) onSelectBox(box.id);
                              onNavigate('noteDetail');
                            }}
                          />
                          {matchSource && (
                            <div className="px-3 text-[9px] font-black uppercase text-[var(--nb-rose-gold)] tracking-wider">
                              ✨ {matchSource}
                            </div>
                          )}
                        </div>
                      );
                    }
                  })}
                </div>
              </div>

              {/* Pagination Controls */}
              {pageCount > 1 && (
                <div className="flex items-center justify-between py-2 border-t border-[var(--nb-surface)]/15 mt-2 select-none shrink-0">
                  <button
                    onClick={handlePrevPage}
                    disabled={page === 0}
                    className="flex items-center gap-1.5 text-[10px] font-black text-[var(--nb-secondary)] disabled:opacity-45 cursor-pointer transition-colors"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                    Previous
                  </button>
                  <span className="text-[10px] font-bold text-[var(--nb-secondary)]">
                    Page {page + 1} of {pageCount}
                  </span>
                  <button
                    onClick={handleNextPage}
                    disabled={page === pageCount - 1}
                    className="flex items-center gap-1.5 text-[10px] font-black text-[var(--nb-secondary)] disabled:opacity-45 cursor-pointer transition-colors"
                  >
                    Next
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>
          ) : (
            /* EMPTY RESULTS STATE */
            <div className="flex-1 flex flex-col items-center justify-center text-center select-none space-y-2">
              <div className="w-12 h-12 rounded-full bg-gradient-to-b from-[#FAF9F6] via-[#EBEAE7] to-[#DCDAD6] border border-white/80 flex items-center justify-center text-[var(--nb-charcoal)]/50 shadow-[0_4px_10px_rgba(44,44,42,0.05),_inset_0_1.5px_3px_rgba(255,255,255,0.95)] mb-1">
                <SearchIcon className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-black text-[var(--nb-charcoal)]">
                {isAddMoreAvailable ? "No matches found" : "No matches found among available content"}
              </h3>
              <p className="text-[11px] text-[var(--nb-charcoal)]/60 font-bold max-w-xs leading-relaxed">
                {isAddMoreAvailable 
                  ? "Double-check spelling or try another word."
                  : "Supplemental blocks search is unavailable. Try another query or check other sections."
                }
              </p>
            </div>
          )}
        </div>
      </div>
    </AppScreen>
  );
};
