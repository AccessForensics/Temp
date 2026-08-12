import React, { useState, useEffect, useMemo } from 'react';
import { AppScreen } from '../components/AppScreen';
import { ScreenName } from '../types';
import { useNoteboxStore } from '../state/noteboxStore';
import { Note, Box, Person } from '../types/notebox';
import { getFriendlyDate } from './Home';
import { noteService } from '../services/noteService';
import { addMoreService } from '../services/addMoreService';
import { ConfirmedReceiptRecord } from '../shared/contracts';
import { receiptService } from '../services/receiptService';
import { 
  ArrowLeft, 
  MoreHorizontal, 
  FileText, 
  Clock, 
  Plus, 
  Paperclip, 
  AlertCircle, 
  Sparkles, 
  User, 
  Check, 
  Trash2 
} from 'lucide-react';

interface NoteDetailProps {
  noteId: string;
  onBack: () => void;
  onBoxChipClick: () => void;
  onPerspectiveClick: (type: 'aligned' | 'objective' | 'unfiltered') => void;
  onNavigate: (screen: ScreenName) => void;
  initialTab?: 'Note' | 'Receipts' | 'Perspectives';
  isPremium?: boolean;
}

const RECEIPTS_PER_PAGE = 3;

export const NoteDetail: React.FC<NoteDetailProps> = ({
  noteId,
  onBack,
  onBoxChipClick,
  onPerspectiveClick,
  onNavigate,
  initialTab = 'Note',
  isPremium = false,
}) => {
  const { getNoteById, getBoxById, getAddMoresForNote, getPeopleForNote } = useNoteboxStore();

  const note = useMemo(() => {
    return getNoteById(noteId);
  }, [getNoteById, noteId]);

  const noteAddMores = useMemo(() => {
    if (!note) return [];
    return getAddMoresForNote(note.id);
  }, [getAddMoresForNote, note]);

  const box = useMemo(() => {
    if (!note) return null;
    return getBoxById(note.boxId);
  }, [getBoxById, note]);

  const [activeSegment, setActiveSegment] = useState<'Note' | 'Receipts' | 'Perspectives'>(initialTab);
  const [confirmedReceipts, setConfirmedReceipts] =
    useState<ConfirmedReceiptRecord[]>([]);
  const [receiptLoadState, setReceiptLoadState] =
    useState<"idle" | "loading" | "loaded" | "error">("idle");
  const [receiptPage, setReceiptPage] = useState(0);

  const receiptPageCount = Math.max(
    1,
    Math.ceil(confirmedReceipts.length / RECEIPTS_PER_PAGE)
  );

  useEffect(() => {
    if (activeSegment !== 'Receipts') {
      return;
    }
    if (!note?.id) {
      return;
    }
    let cancelled = false;

    const fetchReceipts = async () => {
      setReceiptLoadState("loading");
      setReceiptPage(0);
      try {
        const response = await receiptService.listReceipts(note.id);
        if (cancelled) {
          return;
        }
        const receipts = Array.isArray(response.data?.receipts) ? response.data.receipts : [];
        setConfirmedReceipts(receipts);
        setReceiptLoadState("loaded");
      } catch (error) {
        if (cancelled) {
          return;
        }
        console.error("Failed to load Receipts:", error);
        setConfirmedReceipts([]);
        setReceiptLoadState("error");
      }
    };

    fetchReceipts();

    return () => {
      cancelled = true;
    };
  }, [activeSegment, note?.id]);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<boolean>(false);
  const [showEllipsisMenu, setShowEllipsisMenu] = useState<boolean>(false);
  const [showFullNoteModal, setShowFullNoteModal] = useState<boolean>(false);

  // Add More inline state
  const [showAddMoreSheet, setShowAddMoreSheet] = useState<boolean>(false);
  const [newAddMoreText, setNewAddMoreText] = useState<string>('');

  useEffect(() => {
    if (initialTab) {
      setActiveSegment(initialTab);
    }
  }, [initialTab, noteId]);

  const confirmedPeople = useMemo(() => {
    if (!note) {
      return [];
    }

    return getPeopleForNote(note.id);
  }, [getPeopleForNote, note]);

  if (!note) {
    return (
      <AppScreen screenName="noteDetail" className="animate-fade-in flex flex-col justify-between overflow-hidden bg-[var(--nb-background)] text-left">
        <div className="flex justify-between items-center p-4 border-b border-[var(--nb-surface)]/15 shrink-0 bg-white">
          <button onClick={onBack} className="p-1 text-[var(--nb-text-primary)] rounded-full cursor-pointer">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <span className="text-sm font-bold text-[var(--nb-text-primary)]">No Note Selected</span>
          <div className="w-7 h-7" />
        </div>
        <div className="flex-1 flex items-center justify-center p-6 text-[var(--nb-secondary)] text-xs font-semibold">
          Select or compose a note to view detail.
        </div>
      </AppScreen>
    );
  }

  const handleSaveAddMore = async () => {
    const text = newAddMoreText.trim();
    if (!text) return;

    await addMoreService.createAddMore({ noteId: note.id, text, personIds: [], receiptIds: [] });
    setNewAddMoreText('');
    setShowAddMoreSheet(false);
  };

  const handleDeleteTrigger = async () => {
    await noteService.deleteNote(note.id);
    setShowDeleteConfirm(false);
    onBack();
  };

  // Determine if Perspectives should be locked (paywall)
  const isPerspectivesLocked = false;

  return (
    <AppScreen screenName="noteDetail" className="animate-fade-in flex flex-col justify-between overflow-hidden bg-[var(--nb-background)] h-full text-left">
      {/* Header with Back, Box Chip, and Custom Ellipsis Menu */}
      <div className="flex justify-between items-center px-4 py-3 shrink-0 select-none bg-transparent">
        <button onClick={onBack} className="p-2 text-[var(--nb-charcoal)] rounded-full transition-all cursor-pointer">
          <ArrowLeft className="w-5 h-5" />
        </button>

        <button 
          onClick={onBoxChipClick}
          className="px-5 py-1.5 bg-white text-[var(--nb-rose-gold)] rounded-full text-xs font-extrabold border border-black/[0.015] shadow-[0_4px_12px_rgba(44,44,42,0.03)] active:scale-[0.97] transition-all cursor-pointer"
        >
          {box?.name || 'Box'}
        </button>

        {/* Ellipsis Menu */}
        <div className="relative">
          <button 
            onClick={() => setShowEllipsisMenu(!showEllipsisMenu)}
            className="p-2 text-[var(--nb-charcoal)] rounded-full transition-all cursor-pointer"
            title="More actions"
          >
            <MoreHorizontal className="w-5 h-5" />
          </button>
          
          {showEllipsisMenu && (
            <>
              {/* Overlay to dismiss menu */}
              <div className="fixed inset-0 z-40" onClick={() => setShowEllipsisMenu(false)} />
              
              {/* Menu items list */}
              <div className="absolute right-0 mt-1 w-44 bg-white border border-[var(--nb-surface)]/40 rounded-xl shadow-lg py-1.5 z-50 animate-fade-in text-left">
                <button
                  onClick={() => {
                    setShowEllipsisMenu(false);
                    setShowAddMoreSheet(true);
                  }}
                  className="w-full px-4 py-2 text-xs font-bold text-[var(--nb-charcoal)] text-left flex items-center gap-2 cursor-pointer"
                >
                  Add more
                </button>
                <button
                  onClick={() => {
                    setShowEllipsisMenu(false);
                    navigator.clipboard.writeText(note.text);
                  }}
                  className="w-full px-4 py-2 text-xs font-bold text-[var(--nb-charcoal)] text-left flex items-center gap-2 cursor-pointer"
                >
                  Copy Text
                </button>
                <div className="border-t border-[var(--nb-surface)]/20 my-1" />
                <button
                  onClick={() => {
                    setShowEllipsisMenu(false);
                    setShowDeleteConfirm(true);
                  }}
                  className="w-full px-4 py-2 text-xs font-bold text-[var(--nb-rose-gold)] text-left flex items-center gap-2 cursor-pointer"
                >
                  Delete Note
                </button>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Primary Page Layout: Flex container, non-scrollable */}
      <div className="flex-1 px-6 pb-6 pt-2 flex flex-col min-h-0 overflow-hidden space-y-4">
        
        {/* Note Preview Card */}
        <div className="bg-white border border-black/[0.015] rounded-[28px] p-5 shadow-[0_12px_24px_-6px_rgba(44,44,42,0.04),_0_4px_12px_rgba(44,44,42,0.03)] space-y-2.5 shrink-0 select-none text-left">
          <div className="flex items-center justify-between">
            <span className="text-[10px] text-[var(--nb-charcoal)]/60 font-semibold font-mono">
              Saved {getFriendlyDate(note.createdAt)}
            </span>
            <button 
              onClick={() => setShowFullNoteModal(true)}
              className="text-[10px] font-black text-[var(--nb-rose-gold)] uppercase tracking-wider cursor-pointer"
            >
              View full Note
            </button>
          </div>
          <p className="text-xs md:text-sm text-[var(--nb-charcoal)] font-bold leading-relaxed line-clamp-3">
            "{note.text}"
          </p>
        </div>

        {/* Segmented Tabs */}
        <div className="bg-[#EAE5DF]/20 border border-[#D8CEC7]/40 rounded-full p-1 grid grid-cols-3 gap-1.5 select-none shrink-0">
          {(['Note', 'Receipts', 'Perspectives'] as const).map((tab) => {
            const isActive = activeSegment === tab;
            return (
              <button
                key={tab}
                onClick={() => setActiveSegment(tab)}
                className={`py-3 text-xs font-bold rounded-full transition-all cursor-pointer text-center select-none ${
                  isActive
                    ? 'bg-white border border-black/[0.015] text-[var(--nb-charcoal)] shadow-[0_4px_12px_rgba(44,44,42,0.04)] scale-[1.01]'
                    : 'text-[var(--nb-charcoal)]/60'
                }`}
              >
                {tab}
              </button>
            );
          })}
        </div>

        {/* Tab Contents */}
        <div className="flex-1 min-h-0 overflow-hidden pb-1">
          {activeSegment === 'Note' && (
            <div className="flex flex-col space-y-4 h-full justify-between">
              
              {/* Updates Section */}
              <div className="bg-white border border-black/[0.015] rounded-[28px] p-5 text-left flex flex-col space-y-2.5 flex-1 min-h-0 shadow-[0_12px_24px_-6px_rgba(44,44,42,0.04),_0_4px_12px_rgba(44,44,42,0.03)]">
                <div className="flex justify-between items-center pb-1.5 border-b border-[#dfd7d0]/40 shrink-0 select-none">
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-[#c59b8e]" />
                    <span className="text-xs font-black text-[var(--nb-charcoal)]/60 uppercase tracking-wider">Updates ({noteAddMores?.length || 0})</span>
                  </div>
                  <button
                    onClick={() => setShowAddMoreSheet(true)}
                    className="px-3 py-1.5 bg-white border border-[#dfd7d0]/30 hover:bg-[#FAF9F6] text-[var(--nb-rose-gold)] rounded-lg text-[10px] font-black transition-all cursor-pointer flex items-center gap-1 shadow-sm"
                  >
                    <Plus className="w-3 h-3" />
                    <span>Add</span>
                  </button>
                </div>

                <div className="flex-1 overflow-hidden no-scrollbar space-y-2.5 pr-1 min-h-0 select-none">
                  {noteAddMores && noteAddMores.length > 0 ? (
                    noteAddMores.map((block, idx) => (
                      <div key={idx} className="space-y-1 bg-white/55 p-3 rounded-xl border border-white/60 shadow-sm text-left">
                        <div className="flex justify-between items-center text-[9px] font-extrabold text-[#c59b8e]">
                          <span>{getFriendlyDate(block.createdAt)}</span>
                        </div>
                        <p className="text-[11px] text-[var(--nb-charcoal)] font-bold leading-snug">
                          "{block.text}"
                        </p>
                      </div>
                    ))
                  ) : (
                    <div className="h-full flex flex-col items-center justify-center text-center py-4">
                      <p className="text-[11px] text-[var(--nb-charcoal)]/50 italic font-medium">No updates added to this note yet.</p>
                      <p className="text-[9px] text-[var(--nb-charcoal)]/30 font-semibold mt-1">Updates allow you to pile on details as things unfold.</p>
                    </div>
                  )}
                </div>
              </div>

              {/* People Section */}
              <div className="space-y-1 text-left shrink-0 select-none">
                <div className="flex items-center justify-between px-1">
                  <span className="text-[9px] font-black text-[var(--nb-charcoal)]/60 uppercase tracking-wider">People</span>
                </div>
                
                <div className="flex gap-1.5 overflow-x-auto no-scrollbar py-0.5">
                  {confirmedPeople.length > 0 ? (
                    confirmedPeople.map((p, i) => (
                      <span 
                        key={i} 
                        className="text-[10px] bg-white border border-black/[0.015] text-[var(--nb-charcoal)] px-3.5 py-1.5 rounded-full font-extrabold shrink-0 shadow-[0_2px_8px_rgba(44,44,42,0.03)] flex items-center gap-1.5"
                      >
                        <User className="w-3 h-3 text-[var(--nb-rose-gold)]" />
                        <span>@{p.name}</span>
                      </span>
                    ))
                  ) : (
                    <span className="text-[10px] text-[var(--nb-charcoal)]/40 italic px-1 font-semibold">No people tagged</span>
                  )}
                </div>
              </div>

            </div>
          )}

          {activeSegment === 'Receipts' && (
            <div className="bg-white border border-black/[0.015] rounded-[28px] p-5 text-center shadow-[0_12px_24px_-6px_rgba(44,44,42,0.04),_0_4px_12px_rgba(44,44,42,0.03)] animate-fade-in flex flex-col justify-between h-full">
              {receiptLoadState === 'loading' && (
                <div className="flex-1 flex items-center justify-center text-xs font-semibold text-[var(--nb-charcoal)]/60">
                  Loading Receipts...
                </div>
              )}
              
              {receiptLoadState === 'error' && (
                <div className="flex-1 flex items-center justify-center text-xs font-semibold text-[var(--nb-rose-gold)]">
                  Receipts could not be loaded.
                </div>
              )}

              {receiptLoadState === 'loaded' && confirmedReceipts.length === 0 && (
                <div className="flex-1 flex items-center justify-center text-xs font-semibold text-[var(--nb-charcoal)]/50 italic">
                  No Receipts attached yet.
                </div>
              )}

              {receiptLoadState === 'loaded' && confirmedReceipts.length > 0 && (
                <div className="flex-1 flex flex-col justify-between h-full">
                  <div className="flex flex-col gap-3 py-2 select-none">
                    {confirmedReceipts
                      .slice(receiptPage * RECEIPTS_PER_PAGE, receiptPage * RECEIPTS_PER_PAGE + RECEIPTS_PER_PAGE)
                      .map((receipt) => (
                        <div
                          key={receipt.id}
                          className="bg-gradient-to-b from-white to-[#FAF9F6] border border-white rounded-2xl p-4.5 text-left shadow-sm w-full font-sans space-y-2 text-[var(--nb-charcoal)] shadow-[0_4px_12px_rgba(44,44,42,0.04),_inset_0_1.5px_3px_rgba(255,255,255,0.95)]"
                        >
                          <div className="flex items-center gap-1.5 text-[9px] font-black text-[var(--nb-charcoal)]/60 uppercase tracking-wider border-b border-[#dfd7d0]/35 pb-1.5">
                            <FileText className="w-3.5 h-3.5 text-[#c59b8e]" />
                            <span>Receipt</span>
                          </div>
                          <div className="space-y-1 text-[10px] text-[var(--nb-charcoal)] leading-normal font-semibold font-sans">
                            <div>Type: {receipt.contentType}</div>
                            <div>Status: {receipt.scanStatus}</div>
                            <div>Date: {getFriendlyDate(receipt.createdAt)}</div>
                            {receipt.sizeBytes !== undefined && (
                              <div>Size: {receipt.sizeBytes} bytes</div>
                            )}
                          </div>
                        </div>
                      ))}
                  </div>

                  {receiptPageCount > 1 && (
                    <div className="flex items-center justify-between mt-auto pt-2 shrink-0 select-none">
                      <button
                        disabled={receiptPage === 0}
                        onClick={() => setReceiptPage(Math.max(0, receiptPage - 1))}
                        className="px-3 py-1.5 text-[10px] font-bold bg-white border border-[#dfd7d0]/40 rounded-full text-[var(--nb-charcoal)] disabled:opacity-30 cursor-pointer"
                      >
                        Previous
                      </button>
                      <span className="text-[10px] font-bold text-[var(--nb-charcoal)]/60">
                        Page {receiptPage + 1} of {receiptPageCount}
                      </span>
                      <button
                        disabled={receiptPage === receiptPageCount - 1}
                        onClick={() => setReceiptPage(Math.min(receiptPageCount - 1, receiptPage + 1))}
                        className="px-3 py-1.5 text-[10px] font-bold bg-white border border-[#dfd7d0]/40 rounded-full text-[var(--nb-charcoal)] disabled:opacity-30 cursor-pointer"
                      >
                        Next
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {activeSegment === 'Perspectives' && (
            <div className="h-full relative overflow-hidden">
              {/* If locked, render Paywall */}
              {isPerspectivesLocked ? (
                <div className="absolute inset-0 bg-white/95 backdrop-blur-xs flex flex-col items-center justify-center p-5 text-center z-10 space-y-3 rounded-2xl border border-black/[0.02]">
                  <div className="w-10 h-10 rounded-full bg-[var(--nb-rose-gold)]/10 text-[var(--nb-rose-gold)] flex items-center justify-center animate-bounce">
                    <Sparkles className="w-5 h-5" />
                  </div>
                  <h3 className="text-xs font-black text-[var(--nb-charcoal)] uppercase tracking-widest font-syne">Lock in Perspectives</h3>
                  <p className="text-[10px] text-[var(--nb-secondary)] leading-relaxed max-w-[240px] font-medium">
                    Perspectives uses private, offline-first intelligence to cross-reference saved moments for aligned, objective, and unfiltered breakdowns.
                  </p>
                  <button
                    onClick={() => onNavigate('upgrade')}
                    className="px-5 py-2.5 bg-[var(--nb-rose-gold)] hover:bg-[var(--nb-rose-gold)]/90 text-white font-black text-[10px] tracking-widest rounded-full uppercase cursor-pointer"
                  >
                    Unlock Perspectives
                  </button>
                </div>
              ) : null}

              {/* Perspectives List */}
              <div className="flex flex-col space-y-2.5 animate-fade-in select-none">
                {(['aligned', 'objective', 'unfiltered'] as const).map((type) => {
                  const getDesc = (t: typeof type) => {
                    switch (t) {
                      case 'aligned': return 'Feel understood, right now.';
                      case 'objective': return 'Outside perspective.';
                      case 'unfiltered': return 'No holding back.';
                    }
                  };
                  return (
                    <div
                      key={type}
                      onClick={() => !isPerspectivesLocked && onPerspectiveClick(type)}
                      className="w-full text-left bg-gradient-to-b from-[#FAF9F6] via-[#EBEAE7] to-[#DCDAD6] border border-white/80 p-4.5 rounded-[22px] transition-all cursor-pointer shadow-[0_8px_20px_-4px_rgba(44,44,42,0.08),_inset_0_2px_4px_rgba(255,255,255,0.95)] flex flex-col space-y-1.5"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-black text-[#c59b8e] uppercase tracking-wider">
                          {type}
                        </span>
                        <span className="text-[8px] font-bold text-[var(--nb-charcoal)]/50 tracking-wider uppercase">{getDesc(type)}</span>
                      </div>
                      <p className="text-xs text-[var(--nb-charcoal)] font-bold leading-normal truncate">
                        {note.perspectives?.[type] || 'Perspective initialized...'}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Bottom Actions */}
        <div className="pt-2 border-t border-[var(--nb-surface)]/10 bg-transparent grid grid-cols-3 gap-3 shrink-0 select-none">
          <button
            onClick={() => setShowAddMoreSheet(true)}
            className="py-4 bg-white border border-[#dfd7d0]/40 hover:bg-[#FAF9F6] text-[var(--nb-charcoal)] text-[11px] md:text-xs font-extrabold rounded-2xl active:scale-[0.98] shadow-sm cursor-pointer text-center tracking-wide transition-all"
          >
            Add more
          </button>
          
          <button
            onClick={() => setActiveSegment('Receipts')}
            className={`py-4 border text-[11px] md:text-xs font-extrabold rounded-2xl cursor-pointer text-center tracking-wide transition-all ${
              activeSegment === 'Receipts'
                ? 'bg-dynamic-pink border border-white/25 text-white shadow-primary-btn active:scale-[0.98]'
                : 'bg-white border border-[#dfd7d0]/40 text-[var(--nb-charcoal)] hover:bg-[#FAF9F6] shadow-sm'
            }`}
          >
            Receipts
          </button>
 
          <button
            onClick={() => setActiveSegment('Perspectives')}
            className={`py-4 border text-[11px] md:text-xs font-extrabold rounded-2xl cursor-pointer text-center tracking-wide transition-all ${
              activeSegment === 'Perspectives'
                ? 'bg-dynamic-pink border border-white/25 text-white shadow-primary-btn active:scale-[0.98]'
                : 'bg-white border border-[#dfd7d0]/40 text-[var(--nb-charcoal)] hover:bg-[#FAF9F6] shadow-sm'
            }`}
          >
            Perspectives
          </button>
        </div>
      </div>

      {/* Inline Add More sheet drawer overlay */}
      {showAddMoreSheet && (
        <div className="fixed inset-0 z-50 bg-black/30 backdrop-blur-xs flex flex-col justify-end">
          <div className="absolute inset-0 cursor-pointer" onClick={() => setShowAddMoreSheet(false)} />
          <div className="bg-white rounded-t-3xl max-h-[50%] p-5 relative z-10 animate-slide-up border-t border-black/[0.02] flex flex-col">
            <div className="w-12 h-1 bg-black/10 rounded-full mx-auto mb-4 shrink-0" />
            <h3 className="text-xs font-black text-[var(--nb-charcoal)] tracking-widest uppercase mb-3 text-left">
              Add more
            </h3>
            <textarea
              value={newAddMoreText}
              onChange={(e) => setNewAddMoreText(e.target.value)}
              placeholder="What else happened later? Type here..."
              className="w-full flex-1 min-h-[100px] bg-black/[0.01] border border-black/[0.04] p-3 rounded-xl text-xs font-semibold focus:outline-none resize-none leading-relaxed"
            />
            <div className="flex gap-2 mt-4">
              <button
                onClick={() => {
                  setNewAddMoreText('');
                  setShowAddMoreSheet(false);
                }}
                className="flex-1 py-3 text-xs font-bold text-[var(--nb-secondary)] bg-black/[0.03] rounded-full cursor-pointer text-center"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveAddMore}
                disabled={!newAddMoreText.trim()}
                className="flex-1 py-3 text-xs font-black text-white bg-[var(--nb-rose-gold)] rounded-full cursor-pointer text-center disabled:opacity-50"
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Full Note Reader Modal */}
      {showFullNoteModal && (
        <div className="fixed inset-0 z-50 bg-[var(--nb-charcoal)]/45 backdrop-blur-sm flex items-center justify-center p-5 select-none animate-fade-in" onClick={() => setShowFullNoteModal(false)}>
          <div className="w-full max-w-md bg-white border border-[var(--nb-surface)]/30 p-6 rounded-[28px] shadow-[0_12px_48px_rgba(44,44,42,0.12)] space-y-4 max-h-[80vh] flex flex-col animate-scale-up" onClick={(e) => e.stopPropagation()}>
            <div className="flex justify-between items-center pb-3 border-b border-[var(--nb-surface)]/10">
              <span className="text-[10px] font-black text-[var(--nb-rose-gold)] uppercase tracking-widest bg-[var(--nb-rose-gold)]/10 px-2.5 py-0.5 rounded-[var(--nb-radius-chip)] border border-[var(--nb-rose-gold)]/15">
                Full Note
              </span>
              <button 
                onClick={() => setShowFullNoteModal(false)}
                className="text-xs font-bold text-[var(--nb-secondary)] cursor-pointer"
              >
                Close
              </button>
            </div>
            <div className="flex-1 overflow-hidden pr-1 text-left">
              <p className="text-sm text-[var(--nb-charcoal)] font-semibold leading-relaxed whitespace-pre-wrap select-text">
                {note.text}
              </p>
            </div>
            <div className="pt-2 text-center text-[9px] text-[var(--nb-secondary)] font-semibold font-mono">
              Saved {getFriendlyDate(note.createdAt)}
            </div>
          </div>
        </div>
      )}

      {/* Custom delete confirmation bottom drawer */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 z-50 bg-[var(--nb-charcoal)]/45 backdrop-blur-sm flex items-end justify-center select-none animate-fade-in">
          <div className="w-full max-w-md bg-[var(--nb-soft-cream)] border-t border-[var(--nb-surface)]/30 p-6 rounded-t-[var(--nb-radius-panel)] shadow-[0_-8px_32px_rgba(44,44,42,0.08)] space-y-4 animate-slide-up">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-[var(--nb-rose-gold)]/10 text-[var(--nb-rose-gold)] flex items-center justify-center">
                <AlertCircle className="w-5 h-5" />
              </div>
              <div className="text-left">
                <h3 className="text-sm font-bold text-[var(--nb-charcoal)] font-syne">Delete Note?</h3>
                <p className="text-[10px] text-[var(--nb-secondary)] font-semibold mt-0.5">This will remove this Note from NoteBox.</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-2">
              <button
                onClick={() => setShowDeleteConfirm(false)}
                className="py-3 px-5 bg-light-glass text-[var(--nb-charcoal)] rounded-full border border-white/40 shadow-[0_8px_16px_-4px_rgba(44,44,42,0.08),_inset_0_1.5px_3px_rgba(255,255,255,0.9)] font-syne font-bold text-[14px] cursor-pointer transition-all active:scale-95 text-center"
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteTrigger}
                className="py-3 px-5 bg-red-500 border border-white/25 text-white rounded-full shadow-[0_8px_20px_-4px_rgba(166,96,86,0.28),_inset_0_1.5px_3px_rgba(255,255,255,0.4)] font-syne font-bold text-[14px] cursor-pointer active:scale-95 transition-all text-center"
              >
                Delete Note
              </button>
            </div>
          </div>
        </div>
      )}
    </AppScreen>
  );
};
