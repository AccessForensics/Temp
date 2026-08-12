import React, { useState, useMemo } from 'react';
import { AppScreen } from '../components/AppScreen';
import { ScreenName } from '../types';
import { useNoteboxStore } from '../state/noteboxStore';
import { getNotesForBox, getPeopleForBox, getNotesInBoxFiltered } from '../utils/boxSelectors';
import { getFirstPersonForNote } from '../utils/personSelectors';
import { Box, Note } from '../types/notebox';
import { getFriendlyDate } from './Home';
import { boxService } from '../services/boxService';
import { 
  ArrowLeft, 
  Plus, 
  Search, 
  MoreVertical, 
  Trash2, 
  Calendar,
  Users,
  Archive,
  Download,
  Edit2,
  Check,
  X,
  ArrowUpDown,
  FileText
} from 'lucide-react';

interface BoxDetailProps {
  boxId: string;
  onBack: () => void;
  onNavigate: (screen: ScreenName) => void;
  onSelectNote: (id: string) => void;
  onComposeInBox: () => void;
}

export const BoxDetail: React.FC<BoxDetailProps> = ({
  boxId,
  onBack,
  onNavigate,
  onSelectNote,
  onComposeInBox,
}) => {
  const { 
    boxes, 
    notes: allNotes, 
    people: allPeople, 
    getBoxById,
  } = useNoteboxStore();

  const box = useMemo(() => {
    return getBoxById(boxId);
  }, [getBoxById, boxId]);

  const [showMenu, setShowMenu] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortOrder, setSortOrder] = useState<'newest' | 'oldest'>('newest');
  const [isRenaming, setIsRenaming] = useState(false);
  const [renamedName, setRenamedName] = useState(box?.name || '');
  const [isArchived, setIsArchived] = useState(false);
  const [showPaidNotice, setShowPaidNotice] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  if (!box) {
    return (
      <AppScreen screenName="boxDetail" className="animate-fade-in bg-[var(--nb-background)] flex flex-col justify-between overflow-hidden">
        <div className="flex-1 flex items-center justify-center text-[var(--nb-secondary)] font-bold">
          No active Box found.
        </div>
      </AppScreen>
    );
  }

  // Find all unique people tagged in notes belonging to this box using selector
  const rawBoxNotes = getNotesForBox(box.id);
  const allBoxPeople = getPeopleForBox(box.id);

  // Handle Note filtering (Search query)
  let filteredNotes = getNotesInBoxFiltered(box.id, searchQuery, allPeople);

  // Handle Note sorting
  filteredNotes = [...filteredNotes].sort((a, b) => {
    const timeA = new Date(a.createdAt).getTime() || 0;
    const timeB = new Date(b.createdAt).getTime() || 0;
    return sortOrder === 'newest' ? timeB - timeA : timeA - timeB;
  });

  const handleRenameSubmit = async () => {
    const trimmed = renamedName.trim();
    if (trimmed) {
      await boxService.updateBox({ id: box.id, name: trimmed });
    }
    setIsRenaming(false);
  };

  const handleDeleteTrigger = async () => {
    await boxService.deleteBox(box.id);
    onBack();
  };

  return (
    <AppScreen screenName="boxDetail" className="animate-fade-in flex flex-col h-full w-full overflow-hidden bg-[var(--nb-background)] justify-between">
      
      {/* HEADER SECTION */}
      <div className="px-4 py-3 bg-[var(--nb-background)] border-b border-[var(--nb-surface)]/25 flex items-center justify-between shrink-0 select-none text-left">
        <button
          onClick={onBack}
          className="p-2 rounded-full text-[var(--nb-charcoal)] active:scale-90 transition-all cursor-pointer"
          aria-label="Back"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>

        {/* Box Name only, styled cleanly */}
        <div className="flex-1 text-center px-3 min-w-0">
          {isRenaming ? (
            <div className="flex items-center justify-center gap-1.5">
              <input
                type="text"
                value={renamedName}
                onChange={(e) => setRenamedName(e.target.value)}
                className="bg-[var(--nb-soft-cream)] border border-[var(--nb-rose-gold)]/40 text-xs font-black text-[var(--nb-charcoal)] px-2 py-1 rounded-xl outline-none max-w-[140px]"
                autoFocus
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleRenameSubmit();
                  if (e.key === 'Escape') setIsRenaming(false);
                }}
              />
              <button 
                onClick={handleRenameSubmit}
                className="p-1.5 bg-dynamic-pink border border-white/20 text-white rounded-lg cursor-pointer shadow-sm active:scale-95 transition-all"
              >
                <Check className="w-3 h-3" />
              </button>
            </div>
          ) : (
            <div className="flex flex-col items-center">
              <h2 className="text-sm font-black text-[var(--nb-charcoal)] uppercase tracking-wider truncate max-w-[160px] leading-tight">
                {box.name}
              </h2>
            </div>
          )}
        </div>

        {/* Options Dropdown Menu */}
        <div className="relative shrink-0">
          <button
            onClick={() => setShowMenu(!showMenu)}
            className="p-2 rounded-full text-[var(--nb-charcoal)] active:scale-90 transition-all cursor-pointer"
            aria-label="Options"
          >
            <MoreVertical className="w-5 h-5" />
          </button>

          {showMenu && (
            <>
              <div className="fixed inset-0 z-20" onClick={() => setShowMenu(false)} />
              <div className="absolute right-0 mt-2 w-48 bg-gradient-to-b from-[#FAF9F6] via-[#EBEAE7] to-[#DCDAD6] border border-white/80 rounded-2xl shadow-[0_16px_36px_-6px_rgba(44,44,42,0.16)] py-2 z-30 animate-fade-in text-left">
                
                <button
                  onClick={() => {
                    setShowMenu(false);
                    setShowSearch(!showSearch);
                  }}
                  className="w-full px-4 py-2 text-[10px] font-black text-[var(--nb-charcoal)] flex items-center gap-2.5 transition-colors uppercase tracking-wider"
                >
                  <Search className="w-3.5 h-3.5" />
                  Search in this Box
                </button>

                <button
                  onClick={() => {
                    setShowMenu(false);
                    setSortOrder((prev) => (prev === 'newest' ? 'oldest' : 'newest'));
                  }}
                  className="w-full px-4 py-2 text-[10px] font-black text-[var(--nb-charcoal)] flex items-center gap-2.5 transition-colors uppercase tracking-wider"
                >
                  <ArrowUpDown className="w-3.5 h-3.5" />
                  Sort: {sortOrder === 'newest' ? 'Oldest First' : 'Newest First'}
                </button>

                <button
                  onClick={() => {
                    setShowMenu(false);
                    setIsRenaming(true);
                  }}
                  className="w-full px-4 py-2 text-[10px] font-black text-[var(--nb-charcoal)] flex items-center gap-2.5 transition-colors uppercase tracking-wider"
                >
                  <Edit2 className="w-3.5 h-3.5" />
                  Rename Box
                </button>

                <button
                  onClick={() => {
                    setShowMenu(false);
                    setIsArchived(!isArchived);
                  }}
                  className="w-full px-4 py-2 text-[10px] font-black text-[var(--nb-charcoal)] flex items-center gap-2.5 transition-colors uppercase tracking-wider"
                >
                  <Archive className="w-3.5 h-3.5" />
                  {isArchived ? 'Unarchive' : 'Archive'}
                </button>

                <button
                  onClick={() => {
                    setShowMenu(false);
                    setShowPaidNotice(true);
                  }}
                  className="w-full px-4 py-2 text-[10px] font-black text-[var(--nb-charcoal)] flex items-center gap-2.5 transition-colors uppercase tracking-wider"
                >
                  <Download className="w-3.5 h-3.5" />
                  Export Box, paid
                </button>

                <div className="border-t border-[var(--nb-surface)]/20 my-1.5" />

                <button
                  onClick={() => {
                    setShowMenu(false);
                    setShowDeleteConfirm(true);
                  }}
                  className="w-full px-4 py-2 text-[10px] font-black text-[var(--nb-rose-gold)] flex items-center gap-2.5 transition-colors uppercase tracking-wider"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Delete Box
                </button>
              </div>
            </>
          )}
        </div>
      </div>

      {/* BODY CONTENT AREA - NON-SCROLLING */}
      <div className="flex-1 p-5 flex flex-col justify-between overflow-hidden min-h-0 space-y-4">
        
        {/* TOP BOX VISUAL CARD */}
        <div className="bg-gradient-to-b from-[#FAF9F6] via-[#EBEAE7] to-[#DCDAD6] border border-white/80 rounded-[32px] p-5.5 flex flex-col items-center text-center space-y-3 select-none shrink-0 shadow-[0_12px_28px_-6px_rgba(44,44,42,0.12),_inset_0_2px_4px_rgba(255,255,255,0.95)]">
          {box.displayStyle === 'photo' && box.displayImageUri ? (
            <img
              src={box.displayImageUri}
              alt={box.name}
              className="w-16 h-16 rounded-[24px] object-cover border-2 border-[var(--nb-rose-gold)]/30 shadow-md"
              referrerPolicy="no-referrer"
            />
          ) : (
            <div className="w-16 h-16 rounded-[24px] bg-gradient-to-b from-white to-[#FAF9F6] border border-white shadow-[0_4px_12px_rgba(44,44,42,0.06),_inset_0_1.5px_3px_rgba(255,255,255,0.95)] flex items-center justify-center text-[var(--nb-charcoal)] font-black text-2xl uppercase">
              {box.name.charAt(0)}
            </div>
          )}
 
          <div>
            <span className="text-[9px] font-black text-[var(--nb-charcoal)]/60 uppercase tracking-wider">
              Box
            </span>
            <h3 className="text-base font-black text-[var(--nb-charcoal)] leading-tight mt-0.5">
              {box.name}
            </h3>
          </div>

          {isArchived && (
            <div className="px-3 py-1 bg-[var(--nb-rose-gold)]/10 border border-[var(--nb-rose-gold)]/30 rounded-full text-[8px] font-black text-[var(--nb-rose-gold)] uppercase tracking-widest animate-pulse">
              Archived (read-only)
            </div>
          )}
        </div>

        {/* SEARCH BAR (if toggled) */}
        {showSearch && (
          <div className="relative select-none shrink-0 animate-fade-in text-left">
            <input
              type="text"
              placeholder="Search in this Box..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full h-11 bg-gradient-to-b from-[#FAF9F6] via-[#EBEAE7] to-[#DCDAD6] border border-white/85 rounded-full pl-10 pr-12 text-xs text-[var(--nb-charcoal)] font-bold placeholder-[var(--nb-charcoal)]/40 focus:outline-none transition-all shadow-[0_4px_10px_-2px_rgba(44,44,42,0.08),_inset_0_1.5px_3px_rgba(255,255,255,0.95)]"
              autoFocus
            />
            <Search className="w-4 h-4 text-[var(--nb-warm-taupe)] absolute left-3.5 top-3.5" />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3.5 top-3 text-[10px] font-black text-[var(--nb-rose-gold)] cursor-pointer"
              >
                CLEAR
              </button>
            )}
          </div>
        )}

        {/* PEOPLE SECTION */}
        <div className="space-y-2 select-none shrink-0 text-left">
          <div className="flex items-center justify-between">
            <h4 className="text-[10px] font-black text-[var(--nb-charcoal)] uppercase tracking-wider flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5 text-[var(--nb-warm-taupe)]" />
              <span>People</span>
            </h4>
          </div>
 
          {allBoxPeople.length > 0 ? (
            <div className="flex flex-wrap gap-1.5">
              {allBoxPeople.map((person) => (
                <span
                  key={person.id}
                  className="px-3 py-1.5 bg-gradient-to-b from-[#FAF9F6] via-[#EBEAE7] to-[#DCDAD6] border border-white/80 text-[9px] font-black text-[var(--nb-charcoal)]/85 uppercase tracking-wider rounded-lg shadow-[0_2px_6px_rgba(44,44,42,0.04),_inset_0_1px_2px_rgba(255,255,255,0.95)]"
                >
                  @{person.name}
                </span>
              ))}
            </div>
          ) : (
            <p className="text-[10px] text-[var(--nb-secondary)]/70 italic font-bold">
              No tagged people in this Box.
            </p>
          )}
        </div>

        {/* NOTES SECTION */}
        <div className="flex-1 flex flex-col justify-between min-h-0 space-y-2 text-left">
          <div className="flex items-center justify-between select-none shrink-0">
            <h4 className="text-[10px] font-black text-[var(--nb-charcoal)] uppercase tracking-wider">
              Notes ({filteredNotes.length})
            </h4>
            
            {filteredNotes.length > 0 && (
              <button
                onClick={() => setShowSearch(!showSearch)}
                className="text-[9px] font-black text-[var(--nb-rose-gold)] uppercase tracking-wider cursor-pointer"
              >
                Search Notes
              </button>
            )}
          </div>

          {filteredNotes.length > 0 ? (
            /* Horizontal scrolling rail of notes */
            <div className="flex gap-3.5 overflow-x-auto no-scrollbar py-2.5 px-0.5 select-none shrink-0">
              {filteredNotes.map((note) => {
                const notePerson = getFirstPersonForNote(note.id);
                return (
                  <div
                    key={note.id}
                    onClick={() => {
                      onSelectNote(note.id);
                      onNavigate('noteDetail');
                    }}
                    className="w-[230px] h-[145px] shrink-0 bg-gradient-to-b from-[#FAF9F6] via-[#EBEAE7] to-[#DCDAD6] border border-white/85 rounded-[24px] p-4.5 flex flex-col justify-between shadow-[0_12px_28px_-6px_rgba(44,44,42,0.12),_0_4px_12px_-2px_rgba(44,44,42,0.05),_inset_0_2px_4px_rgba(255,255,255,0.95)] active:scale-[0.99] transition-all cursor-pointer text-left text-[var(--nb-charcoal)]"
                  >
                    {/* Note text excerpt */}
                    <div className="flex-1 min-w-0">
                      <p className="text-[11px] font-bold text-[var(--nb-charcoal)] leading-relaxed line-clamp-4">
                        "{note.text}"
                      </p>
                    </div>
   
                    {/* Footers */}
                    <div className="flex items-center justify-between pt-2 border-t border-[var(--nb-surface)]/15 shrink-0 mt-2">
                      <span className="text-[10px] font-bold text-[var(--nb-charcoal)]/50 flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 text-[var(--nb-rose-gold)]" />
                        {getFriendlyDate(note.createdAt)}
                      </span>
                      {notePerson && (
                        <span className="text-[8px] font-black text-[var(--nb-rose-gold)] bg-[var(--nb-rose-gold)]/10 px-1.5 py-0.5 rounded-md truncate max-w-[70px]">
                          @{notePerson.name}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            /* Elegant empty state */
            <div className="flex-1 flex flex-col items-center justify-center text-center p-6 bg-gradient-to-b from-[#FAF9F6]/50 via-[#EBEAE7]/50 to-[#DCDAD6]/50 border-2 border-dashed border-[#D8CEC7]/50 rounded-[28px] space-y-3 shadow-inner">
              <p className="text-xs font-black text-[var(--nb-charcoal)]">
                Nothing in this Box yet.
              </p>
              <p className="text-[10px] text-[var(--nb-charcoal)]/60 font-bold max-w-[200px] leading-relaxed">
                Drop the first note here when something feels worth keeping.
              </p>
              <button 
                onClick={onComposeInBox}
                className="w-full max-w-[260px] mx-auto py-3 bg-dynamic-pink border border-white/20 text-white rounded-full font-syne font-bold text-[14px] tracking-wide active:scale-95 transition-all cursor-pointer shadow-primary-btn-compact text-center"
              >
                Add Note
              </button>
            </div>
          )}
        </div>

      </div>

      {/* STICKY BOTTOM BUTTON SECTION */}
      {filteredNotes.length > 0 && (
        <div className="px-5 pb-5 pt-2 select-none shrink-0 flex justify-center">
          <button
            onClick={onComposeInBox}
            className="w-full max-w-[320px] py-4 bg-dynamic-pink border border-white/25 text-white rounded-full font-syne font-bold text-[16px] tracking-wide active:scale-95 transition-all cursor-pointer shadow-[0_12px_28px_-6px_rgba(166,96,86,0.32),_inset_0_2px_4px_rgba(255,255,255,0.4)] flex items-center justify-center gap-2"
          >
            <Plus className="w-5 h-5 stroke-[3]" />
            <span>Add Note</span>
          </button>
        </div>
      )}

      {/* Paid notice modal */}
      {showPaidNotice && (
        <div className="absolute inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-5 select-none text-left">
          <div className="bg-gradient-to-b from-[#FAF9F6] via-[#EBEAE7] to-[#DCDAD6] border border-white/85 rounded-[32px] p-6 max-w-sm w-full space-y-4 shadow-[0_24px_48px_rgba(44,44,42,0.2)]">
            <div className="w-10 h-10 rounded-full bg-[var(--nb-rose-gold)]/10 text-[var(--nb-rose-gold)] flex items-center justify-center mx-auto">
              <Download className="w-5 h-5" />
            </div>
            <div className="space-y-1.5 text-center">
              <h3 className="text-xs font-black text-[var(--nb-charcoal)] uppercase tracking-wider">Plus Feature</h3>
              <p className="text-[10px] text-[var(--nb-charcoal)]/60 font-bold leading-relaxed">
                Exporting Boxes is a NoteBox Plus feature. Upgrade your plan to export full logs.
              </p>
            </div>
            <button
              onClick={() => setShowPaidNotice(false)}
              className="w-full py-3 bg-[var(--nb-rose-gold)] text-white text-xs font-black rounded-full cursor-pointer shadow-sm text-center"
            >
              GOT IT
            </button>
          </div>
        </div>
      )}

      {/* Delete confirmation dialog */}
      {showDeleteConfirm && (
        <div className="absolute inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-5 select-none text-left">
          <div className="bg-gradient-to-b from-[#FAF9F6] via-[#EBEAE7] to-[#DCDAD6] border border-white/85 rounded-[32px] p-6 max-w-sm w-full space-y-4 shadow-[0_24px_48px_rgba(44,44,42,0.2)]">
            <div className="w-10 h-10 rounded-full bg-red-100 text-red-600 flex items-center justify-center mx-auto">
              <Trash2 className="w-5 h-5" />
            </div>
            <div className="space-y-1.5 text-center">
              <h3 className="text-xs font-black text-[var(--nb-charcoal)] uppercase tracking-wider text-red-600">Delete Box?</h3>
              <p className="text-[10px] text-[var(--nb-charcoal)]/60 font-bold leading-relaxed">
                Are you sure you want to delete "{box.name}" and all its notes? This action cannot be undone.
              </p>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setShowDeleteConfirm(false)}
                className="flex-1 py-3 text-xs font-bold text-[var(--nb-secondary)] bg-[var(--nb-surface)]/20 rounded-full cursor-pointer text-center"
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteTrigger}
                className="flex-1 py-3 text-xs font-black text-white bg-red-500 hover:bg-red-600 rounded-full cursor-pointer text-center"
              >
                Delete Box
              </button>
            </div>
          </div>
        </div>
      )}

    </AppScreen>
  );
};
