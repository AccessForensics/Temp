import React, { useState, useEffect, useMemo } from 'react';
import { AppScreen } from '../components/AppScreen';
import { ScreenName } from '../types';
import { 
  Search, 
  SlidersHorizontal, 
  ChevronRight, 
  Plus, 
  User, 
  LayoutGrid,
  MoreHorizontal,
  FileText,
  Sparkles,
  Eye,
  HelpCircle,
  X
} from 'lucide-react';
import { useNoteboxStore } from '../state/noteboxStore';
import { getBoxesForCategory, getMostRecentBoxForCategory, getCategoryNameById, getDefaultPersonalCategory } from '../utils/categorySelectors';
import { getRecentNotesForBox, getNotesForBox, selectActiveRealBoxes } from '../utils/boxSelectors';
import { OnboardingFeatureHighlight } from '../components/OnboardingFeatureHighlight';

interface HomeProps {
  onNavigate: (screen: ScreenName) => void;
  onCreateBox: (categoryId: string, targetFlow: 'boxDetail' | 'noteComposer') => void;
  onPlusClick: (boxId?: string) => void;
  onSelectBox: (id: string) => void;
  onSelectNote: (id: string) => void;
  searchQuery: string;
  setSearchQuery: (val: string) => void;
  selectedCategoryId: string;
  setSelectedCategoryId: (val: string) => void;
  selectedBoxId?: string;
  onReplaceSampleBox?: () => void;
}

export function getFriendlyDate(timestamp?: string): string {
  if (!timestamp) return '';
  const date = new Date(timestamp);
  if (isNaN(date.getTime())) return timestamp;
  
  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);
  
  if (date.toDateString() === today.toDateString()) {
    return 'Today';
  } else if (date.toDateString() === yesterday.toDateString()) {
    return 'Yesterday';
  } else {
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  }
}

export const Home: React.FC<HomeProps> = ({
  onNavigate,
  onCreateBox,
  onPlusClick,
  onSelectBox,
  onSelectNote,
  selectedCategoryId,
  setSelectedCategoryId,
  selectedBoxId,
  onReplaceSampleBox,
}) => {
  const { 
    categories, 
    notes,
    boxes: allBoxes,
    getBoxById
  } = useNoteboxStore();

  const [tourStep, setTourStep] = useState<number | null>(null);

  const categoryId = selectedCategoryId;

  // 1. Fetch boxes for active category
  const displayBoxes = useMemo(() => {
    return getBoxesForCategory(categoryId);
  }, [categoryId]);

  // 2. Fetch current active box
  const currentBox = useMemo(() => {
    if (displayBoxes.length === 0) return null;
    return getBoxById(selectedBoxId || '') || displayBoxes[0];
  }, [displayBoxes, selectedBoxId, getBoxById]);

  // 3. Keep selectedBoxId updated with active category selection change
  useEffect(() => {
    const mostRecent = getMostRecentBoxForCategory(categoryId);
    if (mostRecent) {
      const exists = displayBoxes.some(b => b.id === selectedBoxId);
      if (!exists) {
        onSelectBox(mostRecent.id);
      }
    } else {
      onSelectBox('');
    }
  }, [categoryId, displayBoxes, selectedBoxId, onSelectBox]);

  // 4. Fetch 3 most recent notes for the active category (across all boxes in this category)
  const recentNotes = useMemo(() => {
    if (displayBoxes.length === 0) return [];
    const categoryNotes = displayBoxes.flatMap(b => getNotesForBox(b.id));
    const sorted = [...categoryNotes].sort((a, b) => new Date(b.createdAt || '').getTime() - new Date(a.createdAt || '').getTime());
    return sorted.slice(0, 3);
  }, [displayBoxes, notes]);

  // Transform boxes for carousel
  const carouselBoxes = useMemo(() => {
    return displayBoxes.map((box) => {
      const count = getNotesForBox(box.id).length;
      return {
        id: box.id,
        name: box.name,
        category: getCategoryNameById(categories, box.categoryId),
        noteCount: count,
        initial: box.name.trim().charAt(0).toUpperCase(),
        photoUrl: box.displayStyle === 'photo' ? box.displayImageUri : undefined,
      };
    });
  }, [displayBoxes, notes, categories]);

  // Tapping primary plus button behavior
  const handlePlusClick = () => {
    if (displayBoxes.length > 0) {
      // selected Category has at least one Box, route to NoteComposer with selected Box pre-filled
      const targetId = currentBox?.id || displayBoxes[0]?.id;
      onPlusClick(targetId);
    } else {
      // selected Category has 0 Boxes, route to CreateBox with noteComposer target
      const actualCategory =
        categoryId === 'all'
          ? getDefaultPersonalCategory(categories)?.id
          : categoryId;

      if (!actualCategory) {
        return;
      }
      onCreateBox(actualCategory, 'noteComposer');
    }
  };

  return (
    <AppScreen screenName="home" className="animate-fade-in flex flex-col h-full w-full overflow-hidden bg-[var(--nb-background)] justify-between">
      
      {/* 1. COMPACT MAIN CONTENT AREA (NON-SCROLLABLE) */}
      <div className="flex-1 px-4 pt-1.5 pb-20 flex flex-col justify-between overflow-hidden min-h-0">
        
        {/* BRAND HEADER */}
        <div className="text-center shrink-0 py-1 relative">
          <div className="flex items-center justify-between px-1">
            <button
              type="button"
              onClick={() => setTourStep(tourStep === null ? 1 : null)}
              className="px-2.5 py-1 bg-[#E9C8C2]/30 hover:bg-[#E9C8C2]/50 text-[#B76E79] text-[9.5px] font-black uppercase tracking-wider rounded-full transition-all flex items-center gap-1 cursor-pointer touch-manipulation border border-[#E9C8C2]/40"
              title="See around your real NoteBox workspace"
            >
              <Eye className="w-3 h-3" />
              <span>{tourStep === null ? 'See around NoteBox' : 'Close Tour'}</span>
            </button>

            <h1 className="text-2xl font-semibold text-[var(--nb-text-primary)] tracking-tight font-syne leading-none">
              NoteBox
            </h1>

            <div className="w-16" />
          </div>
          <p className="text-[10px] text-[var(--nb-secondary)] max-w-xs mx-auto leading-relaxed font-medium font-serif italic mt-1">
            Private notes, real context, clearer perspective.
          </p>
        </div>

        {/* Real Workspace Guided Tour Callouts */}
        {tourStep !== null && (
          <div className="shrink-0 px-1">
            {tourStep === 1 && (
              <OnboardingFeatureHighlight
                stepNumber={1}
                totalSteps={5}
                featureTitle="Categories & Workspace"
                featureBadge="See Around Step 1"
                description="Use Personal, Work, or Custom categories to group your Boxes, or use search to find any past note instantly."
                actionLabel="Next: Private Boxes"
                onAction={() => setTourStep(2)}
                isOpen={true}
                onClose={() => setTourStep(null)}
                highlightTargetText="Tap category chips below to filter your workspace"
              />
            )}
            {tourStep === 2 && (
              <OnboardingFeatureHighlight
                stepNumber={2}
                totalSteps={5}
                featureTitle="Your Private Boxes"
                featureBadge="See Around Step 2"
                description="Each Box is a private container dedicated to a person, event, or topic. Keep notes, screenshots, receipts, and people together."
                actionLabel="Next: Saved Notes"
                onAction={() => setTourStep(3)}
                isOpen={true}
                onClose={() => setTourStep(null)}
                highlightTargetText="Swipe through your Carousel of Boxes below"
              />
            )}
            {tourStep === 3 && (
              <OnboardingFeatureHighlight
                stepNumber={3}
                totalSteps={5}
                featureTitle="Timestamped Notes & Evidence"
                featureBadge="See Around Step 3"
                description="Notes preserve your thoughts and evidence (texts, receipts) so important details are never lost."
                actionLabel="Next: AI Perspectives"
                onAction={() => setTourStep(4)}
                isOpen={true}
                onClose={() => setTourStep(null)}
                highlightTargetText="Tap any recent note to view full details"
              />
            )}
            {tourStep === 4 && (
              <OnboardingFeatureHighlight
                stepNumber={4}
                totalSteps={5}
                featureTitle="Multi-Lens AI Perspectives"
                featureBadge="See Around Step 4"
                description="Read saved notes through Aligned (empathic), Objective (balanced), and Unfiltered (direct) lenses for instant clarity."
                actionLabel="Next: Quick Composer"
                onAction={() => setTourStep(5)}
                isOpen={true}
                onClose={() => setTourStep(null)}
                highlightTargetText="Perspectives are generated after saving any note"
              />
            )}
            {tourStep === 5 && (
              <OnboardingFeatureHighlight
                stepNumber={5}
                totalSteps={5}
                featureTitle="Quick Composer (+)"
                featureBadge="See Around Step 5"
                description="Tap the big '+' action button at the bottom of your screen anytime to record a new note or create a new Box."
                actionLabel="Got It!"
                onAction={() => setTourStep(null)}
                isOpen={true}
                onClose={() => setTourStep(null)}
                highlightTargetText="You are ready to use NoteBox!"
              />
            )}
          </div>
        )}
        
        {/* TOP INTEGRATED SEARCH & CATEGORIES PANEL */}
        <div className="w-full space-y-3 select-none shrink-0">
          {/* Connected Search Line */}
          <div 
            onClick={() => onNavigate('search')}
            className="flex items-center justify-between py-2 transition-all cursor-pointer hover:opacity-80"
          >
            <div className="flex items-center gap-2.5">
              <Search className="w-4 h-4 text-[#2C2C2A]/40" />
              <span className="text-[12.5px] text-[#2C2C2A]/50 font-semibold tracking-tight">Search your Boxes</span>
            </div>
            <SlidersHorizontal className="w-4 h-4 text-[#E98D7D]" />
          </div>

          {/* Category Chips Selection Row */}
          <div className="flex gap-4 overflow-x-auto no-scrollbar items-center px-1 py-1">
            {categories.map((cat) => {
              const isActive = selectedCategoryId === cat.id;
              return (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategoryId(cat.id)}
                  className={`py-1 text-[11px] font-extrabold tracking-tight transition-all cursor-pointer whitespace-nowrap ${
                    isActive 
                      ? 'text-[#E98D7D] border-b-2 border-[#E98D7D]'
                      : 'text-[#2C2C2A]/60 hover:text-[#2C2C2A]'
                  }`}
                >
                  {cat.name}
                </button>
              );
            })}
          </div>
        </div>

        {/* BOXES CAROUSEL VIEWPORT */}
        <div className="flex flex-col justify-center select-none shrink-0">
          <div className="flex items-center justify-between px-1 mb-1.5 shrink-0">
            <h4 className="text-[14px] font-serif font-bold text-[#2C2C2A] tracking-tight">
              Recent Boxes
            </h4>
            <button 
              onClick={() => onNavigate('viewAllBoxes')}
              className="text-[11px] font-serif italic text-[#E98D7D] font-bold cursor-pointer hover:underline flex items-center gap-0.5"
            >
              View all <ChevronRight className="w-2.5 h-2.5 stroke-[3]" />
            </button>
          </div>

          {/* If Category is empty, show empty state */}
          {displayBoxes.length === 0 ? (
            <div className="nb-carousel-empty text-left">
              <div className="nb-empty-card py-5 px-4 flex flex-col items-center justify-center text-center bg-white border border-black/[0.02] shadow-xs rounded-2xl min-h-[140px]">
                <div className="nb-empty-title font-serif font-black text-[#2e2a28] text-base">
                  No {getCategoryNameById(categories, selectedCategoryId)} Boxes yet.
                </div>
                <div className="nb-empty-copy text-[11px] text-[#6f6763] max-w-[240px] mt-1.5 font-medium leading-relaxed">
                  A Box usually works better as a person, situation, topic, or event.
                </div>
                <button 
                  className="nb-empty-button mt-4 px-5 py-2.5 bg-[#d98d78] text-white font-extrabold text-xs rounded-full shadow-md active:scale-95 transition-all cursor-pointer"
                  onClick={() => {
                    const actualCategory =
                      categoryId === 'all'
                        ? getDefaultPersonalCategory(categories)?.id
                        : categoryId;

                    if (!actualCategory) {
                      return;
                    }

                    onCreateBox(actualCategory, 'boxDetail');
                  }}
                >
                  Create {getCategoryNameById(categories, selectedCategoryId)} Box
                </button>
              </div>
            </div>
          ) : (
            <RecentBoxesCarousel
              boxes={carouselBoxes}
              selectedBoxId={selectedBoxId}
              onSelectedBoxChange={(box) => {
                onSelectBox(box.id);
              }}
              onOpenBox={(box) => {
                onSelectBox(box.id);
                onNavigate('boxDetail');
              }}
              onMenuPress={(box) => {
                onSelectBox(box.id);
                onNavigate('boxDetail');
              }}
              onReplaceSampleBox={onReplaceSampleBox}
              onAddBox={() => {
                const actualCategory =
                  categoryId === 'all'
                    ? getDefaultPersonalCategory(categories)?.id
                    : categoryId;

                if (!actualCategory) {
                  return;
                }

                onCreateBox(actualCategory, 'boxDetail');
              }}
            />
          )}
        </div>

        {/* RECENT NOTES SECTION */}
        <div className="shrink-0 select-none text-left">
          <div className="flex items-center justify-between px-1 mb-1 shrink-0">
            <h4 className="text-[13.5px] font-serif font-bold text-[#2C2C2A] tracking-tight">
              Recent Notes
            </h4>
            <button 
              onClick={() => onNavigate('viewAllRecentNotes')}
              className="text-[11px] font-serif italic text-[#E98D7D] font-bold cursor-pointer hover:underline flex items-center gap-0.5"
            >
              View all <ChevronRight className="w-2.5 h-2.5 stroke-[3]" />
            </button>
          </div>

          <div className="space-y-1">
            {displayBoxes.length > 0 ? (
              recentNotes.length > 0 ? (
                recentNotes.map((note) => {
                  const noteBox = getBoxById(note.boxId);
                  return (
                    <div
                      key={note.id}
                      onClick={() => {
                        onSelectNote(note.id);
                        onNavigate('noteDetail');
                      }}
                      className="py-1.5 hover:opacity-80 transition-all cursor-pointer flex items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-2 flex-1 min-w-0">
                        <div className="w-7.5 h-7.5 rounded-full bg-[#FCF7F2] border border-[#F6EFEA] flex items-center justify-center text-[#E98D7D] shrink-0 shadow-[inset_0_1px_2px_rgba(0,0,0,0.01)]">
                          <FileText className="w-3.5 h-3.5 stroke-[2]" />
                        </div>
                        
                        <div className="flex-1 min-w-0">
                          <p className="text-[11.5px] font-semibold text-[#2C2C2A] truncate leading-snug">
                            {note.text}
                          </p>
                          <p className="text-[9px] font-extrabold text-[#E98D7D] mt-0.5 tracking-tight uppercase">
                            {noteBox ? noteBox.name : 'Note'} · {getFriendlyDate(note.createdAt)} · {note.receiptIds && note.receiptIds.length > 0 ? 'Receipts' : 'Note'}
                          </p>
                        </div>
                      </div>
                      <button className="text-black/25 hover:text-black/50 p-0.5">
                        <MoreHorizontal className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  );
                })
              ) : (
                /* Category with 0 notes empty state */
                <div className="py-4 px-4 bg-white border border-black/[0.015] rounded-2xl shadow-xs text-center flex flex-col items-center justify-center">
                  <p className="text-xs font-serif font-bold text-[#2e2a28]">
                    No moments saved in {getCategoryNameById(categories, selectedCategoryId)} yet.
                  </p>
                  <button 
                    onClick={() => handlePlusClick()}
                    className="mt-2.5 px-4 py-1.5 bg-[#d98d78]/10 hover:bg-[#d98d78]/15 text-[#d98d78] text-[10px] font-black rounded-full cursor-pointer transition-all active:scale-97"
                  >
                    Write First Note
                  </button>
                </div>
              )
            ) : (
              <div className="py-4 text-center text-[10px] font-bold text-[#6F6763]/60">
                Create a Box to start writing notes.
              </div>
            )}
          </div>
        </div>

      </div>

      {/* FLOATING GLASS DOCK */}
      <div className="px-4 pb-3.5 pt-1 w-full shrink-0 select-none bg-gradient-to-t from-[var(--nb-background)] via-[var(--nb-background)]/80 to-transparent z-40">
        <div className="relative max-w-[340px] mx-auto h-[58px] bg-white/80 backdrop-blur-md border border-white/70 shadow-[0_12px_24px_-4px_rgba(44,44,42,0.05),_0_2px_8px_rgba(44,44,42,0.01)] rounded-full flex items-center justify-between px-8">
          
          {/* Categories Button */}
          <button
            onClick={() => onNavigate('categories')}
            className="flex flex-col items-center justify-center gap-0.5 text-[#6F6763] hover:text-[#2C2C2A] transition-colors cursor-pointer"
          >
            <LayoutGrid className="w-4.5 h-4.5" />
            <span className="text-[10px] font-bold">Categories</span>
          </button>

          {/* Plus Action */}
          <button
            onClick={handlePlusClick}
            className="absolute left-1/2 -translate-x-1/2 -top-3.5 w-13 h-13 rounded-full bg-gradient-to-tr from-[#E98D7D] via-[#F4B2A6] to-white flex items-center justify-center shadow-[0_12px_24px_-4px_rgba(217,141,120,0.4),_inset_0_-2px_4px_rgba(0,0,0,0.06),_inset_0_2px_4px_rgba(255,255,255,0.9)] text-white hover:scale-105 active:scale-95 transition-all cursor-pointer border-[3px] border-white z-50"
          >
            <Plus className="w-5.5 h-5.5 stroke-[3]" />
          </button>

          {/* Profile Button */}
          <button
            onClick={() => onNavigate('profile')}
            className="flex flex-col items-center justify-center gap-0.5 text-[#6F6763] hover:text-[#2C2C2A] transition-colors cursor-pointer"
          >
            <User className="w-4.5 h-4.5" />
            <span className="text-[10px] font-bold">Profile</span>
          </button>

        </div>
      </div>

    </AppScreen>
  );
};

type BoxSummary = {
  id: string;
  name: string;
  category?: string;
  noteCount: number;
  initial?: string;
  photoUrl?: string;
};

type RecentBoxesCarouselProps = {
  boxes: BoxSummary[];
  selectedBoxId?: string;
  onSelectedBoxChange?: (box: BoxSummary) => void;
  onOpenBox?: (box: BoxSummary) => void;
  onMenuPress?: (box: BoxSummary) => void;
  onAddBox?: () => void;
  onReplaceSampleBox?: () => void;
};

function formatNoteCount(count: number) {
  if (count === 0) return "No notes yet";
  if (count === 1) return "1 note";
  return `${count} notes`;
}

function getInitial(box: BoxSummary) {
  return box.initial || box.name.trim().charAt(0).toUpperCase();
}

export function RecentBoxesCarousel({
  boxes,
  selectedBoxId,
  onSelectedBoxChange,
  onOpenBox,
  onMenuPress,
  onAddBox,
  onReplaceSampleBox,
}: RecentBoxesCarouselProps) {
  const initialIndex = Math.max(
    0,
    boxes?.findIndex((box) => box.id === selectedBoxId) ?? 0
  );

  const [activeIndex, setActiveIndex] = useState(initialIndex);

  useEffect(() => {
    const nextIndex = boxes?.findIndex((box) => box.id === selectedBoxId) ?? -1;
    if (nextIndex >= 0) setActiveIndex(nextIndex);
  }, [selectedBoxId, boxes]);

  const activeBox = boxes[activeIndex] as BoxSummary | undefined;

  const selectIndex = (nextIndex: number) => {
    if (!boxes.length) return;

    const normalizedIndex = (nextIndex + boxes.length) % boxes.length;
    const targetBox = boxes[normalizedIndex];
    if (targetBox) {
      setActiveIndex(normalizedIndex);
      onSelectedBoxChange?.(targetBox);
    }
  };

  const goPrev = () => {
    if (boxes.length <= 1) return;
    selectIndex(activeIndex - 1);
  };

  const goNext = () => {
    if (boxes.length <= 1) return;
    selectIndex(activeIndex + 1);
  };

  const visibleCards = useMemo(() => {
    type CardItem = {
      box: BoxSummary;
      index: number;
      slot: "single" | "duoSide" | "duoCenter" | "left" | "right" | "center";
    };

    if (boxes.length === 0) return [] as CardItem[];

    if (boxes.length === 1) {
      const b0 = boxes[0];
      if (!b0) return [] as CardItem[];
      return [
        {
          box: b0,
          index: 0,
          slot: "single",
        },
      ] as CardItem[];
    }

    if (boxes.length === 2) {
      const otherIndex = activeIndex === 0 ? 1 : 0;
      const bSide = boxes[otherIndex];
      const bCenter = boxes[activeIndex];
      const list: CardItem[] = [];
      if (bSide) {
        list.push({
          box: bSide,
          index: otherIndex,
          slot: "duoSide",
        });
      }
      if (bCenter) {
        list.push({
          box: bCenter,
          index: activeIndex,
          slot: "duoCenter",
        });
      }
      return list;
    }

    const previousIndex = (activeIndex - 1 + boxes.length) % boxes.length;
    const nextIndex = (activeIndex + 1) % boxes.length;

    const bPrev = boxes[previousIndex];
    const bNext = boxes[nextIndex];
    const bActive = boxes[activeIndex];

    const list: CardItem[] = [];
    if (bPrev) {
      list.push({
        box: bPrev,
        index: previousIndex,
        slot: "left",
      });
    }
    if (bNext) {
      list.push({
        box: bNext,
        index: nextIndex,
        slot: "right",
      });
    }
    if (bActive) {
      list.push({
        box: bActive,
        index: activeIndex,
        slot: "center",
      });
    }
    return list;
  }, [boxes, activeIndex]);

  if (boxes.length === 0) {
    return (
      <div className="nb-carousel-empty">
        <div className="nb-empty-card">
          <div className="nb-empty-title">No Boxes yet</div>
          <div className="nb-empty-copy">
            Create your first Box to keep the note and the context together.
          </div>
          <button className="nb-empty-button" onClick={onAddBox}>
            Add Box
          </button>
        </div>

        <RecentBoxesCarouselStyles />
      </div>
    );
  }

  return (
    <section className="nb-carousel-shell" aria-label="Recent Boxes carousel">
      <div
        className="nb-carousel-stage"
        onTouchStart={(event) => {
          const firstTouch = event.touches[0];
          if (!firstTouch) return;
          const startX = firstTouch.clientX;

          const handleTouchEnd = (endEvent: TouchEvent) => {
            const firstChangedTouch = endEvent.changedTouches[0];
            if (!firstChangedTouch) return;
            const endX = firstChangedTouch.clientX;
            const deltaX = endX - startX;

            if (Math.abs(deltaX) > 38) {
              if (deltaX > 0) goPrev();
              else goNext();
            }

            window.removeEventListener("touchend", handleTouchEnd);
          };

          window.addEventListener("touchend", handleTouchEnd);
        }}
      >
        {visibleCards.map(({ box, index, slot }) => {
          const isSelected = box.id === activeBox?.id;

          return (
            <article
              key={`${box.id}-${slot}`}
              className={`nb-box-card ${slot} ${isSelected ? "selected" : ""}`}
              onClick={() => {
                if (isSelected) {
                  onOpenBox?.(box);
                } else {
                  selectIndex(index);
                }
              }}
              role="button"
              tabIndex={0}
              aria-label={
                isSelected
                  ? `Open ${box.name}. ${formatNoteCount(box.noteCount)}.`
                  : `Select ${box.name}. ${formatNoteCount(box.noteCount)}.`
              }
              onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();

                  if (isSelected) {
                    onOpenBox?.(box);
                  } else {
                    selectIndex(index);
                  }
                }
              }}
            >
              <div className="nb-box-visual">
                {box.photoUrl ? (
                  <img
                    src={box.photoUrl}
                    alt=""
                    className="nb-box-photo"
                    draggable={false}
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <span>{getInitial(box)}</span>
                )}
              </div>

              <div className="nb-box-title">{box.name}</div>

              {box.category ? (
                <div className="nb-box-category">{box.category}</div>
              ) : (
                <div className="nb-box-category invisible">Box</div>
              )}
            </article>
          );
        })}
      </div>

      <div className="nb-carousel-controls">
        <div className="nb-carousel-dots" aria-label="Carousel position">
          {boxes.map((box, index) => (
            <button
              key={box.id}
              className={`nb-carousel-dot ${
                index === activeIndex ? "active" : ""
              }`}
              aria-label={`Go to ${box.name}`}
              onClick={() => selectIndex(index)}
            />
          ))}
        </div>

        {boxes.length > 1 && (
          <div className="nb-arrow-pill" aria-label="Carousel controls">
            <button aria-label="Previous Box" onClick={goPrev}>
              ‹
            </button>
            <span className="nb-arrow-divider" />
            <button aria-label="Next Box" onClick={goNext}>
              ›
            </button>
          </div>
        )}
      </div>

      <RecentBoxesCarouselStyles />
    </section>
  );
}

function RecentBoxesCarouselStyles() {
  return (
    <style>{`
      .nb-carousel-shell {
        width: 100%;
        margin-top: 6px;
      }

      .nb-carousel-stage {
        position: relative;
        width: 100%;
        height: 146px;
        overflow: visible;
      }

      .nb-box-card {
        position: absolute;
        top: 0;
        left: 50%;
        display: flex;
        flex-direction: column;
        align-items: center;
        border-radius: 20px;
        border: 1px solid rgba(255, 255, 255, 0.82);
        background:
          linear-gradient(
            180deg,
            rgba(255, 255, 255, 0.96) 0%,
            rgba(251, 248, 245, 0.96) 100%
          );
        box-shadow:
          0 10px 20px rgba(46, 42, 40, 0.06),
          inset 0 1px 0 rgba(255, 255, 255, 0.92);
        cursor: pointer;
        user-select: none;
        transition:
          transform 260ms ease,
          opacity 260ms ease,
          box-shadow 260ms ease;
      }

      .nb-box-card.center {
        z-index: 5;
        width: min(150px, 40vw);
        height: 132px;
        padding: 16px 14px 10px;
        opacity: 1;
        transform: translateX(-50%) translateY(0) scale(1);
        box-shadow:
          0 14px 28px rgba(46, 42, 40, 0.08),
          0 4px 10px rgba(183, 110, 121, 0.04),
          inset 0 1px 0 rgba(255, 255, 255, 0.96);
      }

      .nb-box-card.left {
        z-index: 2;
        width: min(136px, 36vw);
        height: 118px;
        padding: 14px 12px 8px;
        opacity: 0.96;
        transform:
          translateX(calc(-50% - min(100px, 28vw)))
          translateY(16px)
          rotate(-3deg)
          scale(0.96);
      }

      .nb-box-card.right {
        z-index: 2;
        width: min(136px, 36vw);
        height: 118px;
        padding: 14px 12px 8px;
        opacity: 0.96;
        transform:
          translateX(calc(-50% + min(100px, 28vw)))
          translateY(16px)
          rotate(3deg)
          scale(0.96);
      }

      .nb-box-card.duoCenter {
        z-index: 4;
        width: min(150px, 40vw);
        height: 132px;
        padding: 16px 14px 10px;
        opacity: 1;
        transform:
          translateX(calc(-50% - min(24px, 6vw)))
          translateY(0)
          scale(1);
      }

      .nb-box-card.duoSide {
        z-index: 2;
        width: min(136px, 36vw);
        height: 118px;
        padding: 14px 12px 8px;
        opacity: 0.96;
        transform:
          translateX(calc(-50% + min(76px, 20vw)))
          translateY(16px)
          rotate(3deg)
          scale(0.96);
      }

      .nb-box-card.single {
        z-index: 4;
        width: min(150px, 40vw);
        height: 132px;
        padding: 16px 14px 10px;
        opacity: 1;
        transform: translateX(-50%) translateY(0) scale(1);
      }

      .nb-box-card.left:hover,
      .nb-box-card.right:hover,
      .nb-box-card.duoSide:hover {
        opacity: 1;
        transform:
          translateX(calc(-50% - min(100px, 28vw)))
          translateY(12px)
          rotate(-2deg)
          scale(0.98);
      }

      .nb-box-card.right:hover {
        transform:
          translateX(calc(-50% + min(100px, 28vw)))
          translateY(12px)
          rotate(2deg)
          scale(0.98);
      }

      .nb-box-card.duoSide:hover {
        transform:
          translateX(calc(-50% + min(76px, 20vw)))
          translateY(12px)
          rotate(2deg)
          scale(0.98);
      }

      .nb-box-visual {
        width: 42px;
        height: 42px;
        border-radius: 999px;
        display: grid;
        place-items: center;
        flex: 0 0 auto;
        background:
          radial-gradient(
            circle at 35% 20%,
            rgba(255, 255, 255, 0.95),
            rgba(246, 242, 239, 0.88)
          );
        border: 1px solid rgba(216, 206, 199, 0.65);
        box-shadow:
          inset 0 1px 2px rgba(255, 255, 255, 0.95),
          0 4px 8px rgba(46, 42, 40, 0.04);
        color: #d98d78;
        font-family: Georgia, "Times New Roman", serif;
        font-size: 18px;
        font-weight: 700;
        line-height: 1;
      }

      .nb-box-card.left .nb-box-visual,
      .nb-box-card.right .nb-box-visual,
      .nb-box-card.duoSide .nb-box-visual {
        width: 34px;
        height: 34px;
        font-size: 15px;
      }

      .nb-box-photo {
        width: 100%;
        height: 100%;
        border-radius: inherit;
        object-fit: cover;
      }

      .nb-box-title {
        margin-top: 10px;
        max-width: 100%;
        color: #2e2a28;
        font-family:
          Inter,
          ui-sans-serif,
          system-ui,
          -apple-system,
          BlinkMacSystemFont,
          "Segoe UI",
          sans-serif;
        font-size: 15px;
        font-weight: 760;
        letter-spacing: -0.03em;
        line-height: 1.1;
        text-align: center;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }

      .nb-box-card.left .nb-box-title,
      .nb-box-card.right .nb-box-title,
      .nb-box-card.duoSide .nb-box-title {
        margin-top: 8px;
        font-size: 13px;
      }

      .nb-box-category {
        margin-top: 4px;
        color: rgba(111, 103, 99, 0.68);
        font-family:
          Inter,
          ui-sans-serif,
          system-ui,
          -apple-system,
          BlinkMacSystemFont,
          "Segoe UI",
          sans-serif;
        font-size: 8.5px;
        font-weight: 800;
        letter-spacing: 0.16em;
        line-height: 1;
        text-align: center;
        text-transform: uppercase;
      }

      .nb-box-category.invisible {
        visibility: hidden;
      }

      .nb-box-footer {
        display: none !important;
      }

      .nb-box-menu {
        display: none !important;
      }

      .nb-carousel-controls {
        display: flex;
        align-items: center;
        justify-content: space-between;
        min-height: 32px;
        margin-top: 2px;
        padding: 0 12px;
      }

      .nb-carousel-dots {
        display: flex;
        align-items: center;
        gap: 8px;
      }

      .nb-carousel-dot {
        width: 8px;
        height: 8px;
        border: 0;
        border-radius: 999px;
        background: rgba(111, 103, 99, 0.28);
        cursor: pointer;
        padding: 0;
        transition:
          width 220ms ease,
          background 220ms ease,
          opacity 220ms ease;
      }

      .nb-carousel-dot.active {
        width: 14px;
        background: #d98d78;
      }

      .nb-arrow-pill {
        min-width: 80px;
        height: 32px;
        border-radius: 999px;
        display: flex;
        align-items: center;
        justify-content: center;
        overflow: hidden;
        background:
          linear-gradient(
            180deg,
            rgba(255, 255, 255, 0.96) 0%,
            rgba(251, 248, 245, 0.88) 100%
          );
        border: 1px solid rgba(255, 255, 255, 0.82);
        box-shadow:
          0 10px 20px rgba(46, 42, 40, 0.06),
          inset 0 1px 0 rgba(255, 255, 255, 0.92);
      }

      .nb-arrow-pill button {
        width: 38px;
        min-width: 32px;
        height: 32px;
        border: 0;
        display: grid;
        place-items: center;
        background: transparent;
        color: #1f2426;
        cursor: pointer;
        font-size: 24px;
        font-family: Georgia, "Times New Roman", serif;
        line-height: 1;
      }

      .nb-arrow-pill button:hover {
        background: rgba(216, 206, 199, 0.18);
      }

      .nb-arrow-divider {
        width: 1px;
        height: 18px;
        background: rgba(216, 206, 199, 0.58);
      }

      .nb-carousel-empty {
        width: 100%;
        margin-top: 12px;
      }

      .nb-empty-card {
        min-height: 130px;
        border-radius: 20px;
        padding: 18px 16px;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        text-align: center;
        background: rgba(251, 248, 245, 0.84);
        border: 1px solid rgba(255, 255, 255, 0.78);
        box-shadow:
          0 10px 20px rgba(46, 42, 40, 0.06),
          inset 0 1px 0 rgba(255, 255, 255, 0.92);
      }

      .nb-empty-title {
        color: #2e2a28;
        font-family: Georgia, "Times New Roman", serif;
        font-size: 18px;
        font-weight: 700;
      }

      .nb-empty-copy {
        max-width: 250px;
        margin-top: 6px;
        color: #6f6763;
        font-size: 12px;
        line-height: 1.3;
      }

      .nb-empty-button {
        margin-top: 12px;
        height: 36px;
        padding: 0 18px;
        border: 0;
        border-radius: 999px;
        background: #d98d78;
        color: white;
        font-weight: 760;
        cursor: pointer;
        box-shadow: 0 8px 16px rgba(217, 141, 120, 0.2);
        font-size: 13px;
      }

      @media (max-width: 380px) {
        .nb-carousel-stage {
          height: 136px;
        }

        .nb-box-card.center,
        .nb-box-card.duoCenter,
        .nb-box-card.single {
          height: 122px;
        }

        .nb-box-card.left,
        .nb-box-card.right,
        .nb-box-card.duoSide {
          height: 108px;
        }

        .nb-box-title {
          font-size: 13px;
        }

        .nb-box-card.left .nb-box-title,
        .nb-box-card.right .nb-box-title,
        .nb-box-card.duoSide .nb-box-title {
          font-size: 11px;
        }
      }
    `}</style>
  );
}
