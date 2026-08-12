import React, { useState, useEffect } from 'react';
import { AppScreen } from '../components/AppScreen';
import { Button } from '../components/Buttons';
import { CheckCircle, Sparkles, AlertCircle, Check, HelpCircle, ArrowRight, UserPlus } from 'lucide-react';
import { Person } from '../types';
import { OnboardingFeatureHighlight } from '../components/OnboardingFeatureHighlight';

interface SaveSuccessProps {
  selectedBoxName: string;
  onOpenNote: () => void;
  onOpenPerspectives: () => void;
  onEditNote: () => void;
  onBackHome: () => void;
  onCardClick: (type: 'aligned' | 'objective' | 'unfiltered') => void;
  onAddMoreClick?: () => void;
  onReceiptsClick?: () => void;
  isSample?: boolean;
  onCreateRealBox?: () => void;
  noteText?: string;
  noteDate?: string;
  onWriteAnotherNote?: () => void;
  
  // Rich people integration
  peopleList: Person[];
  onCreatePerson?: (newPerson: Person) => void;
  noteId?: string;
  onUpdateNotePeople?: (noteId: string, personIds: string[]) => void;
}

interface ClarificationQuestion {
  id: string;
  type: 'same-name' | 'alias' | 'new-person' | 'role';
  text: string;
  options: { label: string; value: string; action?: () => void }[];
  status: 'pending' | 'answered' | 'deferred' | 'error';
  selectedOptionValue?: string;
}

export const SaveSuccess: React.FC<SaveSuccessProps> = ({
  selectedBoxName,
  onOpenNote,
  onOpenPerspectives,
  onEditNote,
  onBackHome,
  onCardClick,
  onAddMoreClick,
  onReceiptsClick,
  isSample,
  onCreateRealBox,
  noteText = '',
  noteDate = 'Just now',
  onWriteAnotherNote,
  peopleList,
  onCreatePerson,
  noteId,
  onUpdateNotePeople,
}) => {
  const displayDate = isSample ? 'Saturday 5:12 PM' : noteDate;
  const displayText = isSample
    ? 'Maya said I was making the dinner complicated when I asked what time we were meeting. But I had already asked twice, booked the reservation, and paid the deposit.'
    : noteText;

  // State to control post-save clarification sheet visibility
  const [showClarificationSheet, setShowClarificationSheet] = useState<boolean>(false);
  const [questions, setQuestions] = useState<ClarificationQuestion[]>([]);
  const [currentQuestionIdx, setCurrentQuestionIdx] = useState<number>(0);
  const [showPopup, setShowPopup] = useState<boolean>(true);

  // State for inline "Add a new Person..." text input form
  const [showNewPersonInput, setShowNewPersonInput] = useState<boolean>(false);
  const [newPersonInputValue, setNewPersonInputValue] = useState<string>('');
  const [activeQuestionIdForNewPerson, setActiveQuestionIdForNewPerson] = useState<string | null>(null);

  // Generate dynamic questions on mount based on note content
  useEffect(() => {
    const textLower = displayText.toLowerCase();
    const list: ClarificationQuestion[] = [];

    // Sample mode logic: Do NOT trigger auto-clarification sheet during sample walkthrough
    if (isSample) {
      setQuestions([]);
      setShowClarificationSheet(false);
      return;
    }

    // 1. Role keyword detection in actual note content
      const roleKeywords = [
        { key: 'manager', label: 'manager' },
        { key: 'boss', label: 'boss' },
        { key: 'partner', label: 'partner' },
        { key: 'husband', label: 'husband' },
        { key: 'wife', label: 'wife' },
        { key: 'mom', label: 'mom' },
        { key: 'dad', label: 'dad' },
        { key: 'sister', label: 'sister' },
        { key: 'brother', label: 'brother' },
        { key: 'doctor', label: 'doctor' },
        { key: 'therapist', label: 'therapist' },
        { key: 'landlord', label: 'landlord' },
      ];

      for (const r of roleKeywords) {
        if (textLower.includes(r.key)) {
          const peopleOptions = (peopleList || []).map(p => ({
            label: p.name,
            value: p.id
          }));

          list.push({
            id: `q-role-${r.key}`,
            type: 'role',
            text: `You mentioned "${r.label}" in your note. Who is your ${r.label}?`,
            status: 'pending',
            options: [
              ...peopleOptions,
              { label: 'Add a new Person...', value: 'new-person' },
              { label: 'Skip', value: 'unresolved' }
            ]
          });
          break; // Limit to 1 role question
        }
      }

      // 2. Ambiguity resolution for existing people with same first name
      if (peopleList && peopleList.length > 0) {
        peopleList.forEach(p => {
          if (!p.name) return;
          const firstName = p.name.split(' ')[0]?.toLowerCase();
          if (firstName && firstName.length >= 3 && textLower.includes(firstName)) {
            const matches = peopleList.filter(other => 
              other.name?.split(' ')[0]?.toLowerCase() === firstName
            );
            if (matches.length > 1) {
              if (!list.some(q => q.id === `q-ambiguous-${firstName}`)) {
                list.push({
                  id: `q-ambiguous-${firstName}`,
                  type: 'same-name',
                  text: `We found multiple people named ${p.name.split(' ')[0]} in your NoteBox. Which one did you mean?`,
                  status: 'pending',
                  options: [
                    ...matches.map(m => ({
                      label: m.name,
                      value: m.id
                    })),
                    { label: 'Add a new Person...', value: 'new-person' },
                    { label: 'Skip', value: 'unresolved' }
                  ]
                });
              }
            }
          }
        });
      }

      // 3. New person detection for capitalized potential proper names
      if (displayText) {
        const words = displayText.match(/\b[A-Z][a-z]{2,15}\b/g) || [];
        const commonWords = new Set([
          'The', 'This', 'That', 'They', 'There', 'When', 'What', 'Where', 'Which', 'Who', 'How',
          'Today', 'Yesterday', 'Tomorrow', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday',
          'January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December',
          'Dear', 'Also', 'After', 'Before', 'Some', 'Many', 'Most', 'Every', 'Note', 'Box', 'NoteBox', 'Just', 'About', 'With', 'From', 'Have', 'Been', 'Will', 'Would', 'Could', 'Should'
        ]);

        for (const w of words) {
          if (commonWords.has(w)) continue;
          const existsInPeople = peopleList?.some(p => p.name.toLowerCase().includes(w.toLowerCase()));
          if (!existsInPeople) {
            if (!list.some(q => q.type === 'new-person')) {
              list.push({
                id: `q-new-${w.toLowerCase()}`,
                type: 'new-person',
                text: `You mentioned "${w}". Would you like to add them as a confirmed Person?`,
                status: 'pending',
                options: [
                  { label: `Yes, add and connect ${w}`, value: `add-person-${w}` },
                  { label: 'Skip', value: 'ignore' }
                ]
              });
              break;
            }
          }
        }
      }

    // Limit to max 3 questions per save
    const cappedList = list.slice(0, 3);
    setQuestions(cappedList);

    // ONLY trigger clarification overlay if there are actual questions generated
    if (cappedList.length > 0) {
      const timer = setTimeout(() => {
        setShowClarificationSheet(true);
      }, 600);
      return () => clearTimeout(timer);
    } else {
      setShowClarificationSheet(false);
    }
  }, [displayText, isSample, peopleList]);

  // Handle submitting a newly typed person name
  const handleConfirmNewPersonSubmit = () => {
    const name = newPersonInputValue.trim();
    if (!name) return;

    const newP: Person = {
      id: 'person-' + Math.random().toString(36).substr(2, 9),
      name,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    if (onCreatePerson) {
      onCreatePerson(newP);
    }
    if (noteId && onUpdateNotePeople) {
      onUpdateNotePeople(noteId, [newP.id]);
    }

    if (activeQuestionIdForNewPerson) {
      const updated = questions.map(q => {
        if (q.id === activeQuestionIdForNewPerson) {
          return {
            ...q,
            status: 'answered' as const,
            selectedOptionValue: `new-person-${newP.id}`
          };
        }
        return q;
      });
      setQuestions(updated);
    }

    setShowNewPersonInput(false);
    setNewPersonInputValue('');
    setActiveQuestionIdForNewPerson(null);

    // Stagger transition to next question or completion
    setTimeout(() => {
      if (currentQuestionIdx < questions.length - 1) {
        setCurrentQuestionIdx(prev => prev + 1);
      } else {
        setShowClarificationSheet(false);
      }
    }, 800);
  };

  // Handle answering a clarification question
  const handleAnswerOption = (questionId: string, optionValue: string) => {
    // If option requires typing a new person's name
    if (
      optionValue === 'new-person' ||
      optionValue === 'new-laura' ||
      optionValue === 'different' ||
      optionValue === 'new-person-custom'
    ) {
      const activeQ = questions.find(q => q.id === questionId);
      let defaultVal = '';
      if (activeQ) {
        // Try to extract quoted text from question, e.g., 'You mentioned "mom"' -> 'Mom'
        const match = activeQ.text.match(/"([^"]+)"/);
        if (match && match[1]) {
          const word = match[1].trim();
          defaultVal = word.charAt(0).toUpperCase() + word.slice(1);
        }
      }
      setNewPersonInputValue(defaultVal);
      setActiveQuestionIdForNewPerson(questionId);
      setShowNewPersonInput(true);
      return;
    }

    const updated = questions.map(q => {
      if (q.id === questionId) {
        // Simple mock of database update or side-effect:
        if (optionValue.startsWith('person-')) {
          // Add this person to the saved note's explicit people list
          if (noteId && onUpdateNotePeople) {
            onUpdateNotePeople(noteId, [optionValue]);
          }
        } else if (optionValue === 'add-sara' || optionValue === 'add-maya' || optionValue.startsWith('add-person-')) {
          // Add a new person using onCreatePerson prop to keep lists synchronized
          let name = 'Person';
          if (optionValue === 'add-sara') name = 'Sara';
          else if (optionValue === 'add-maya') name = 'Maya';
          else if (optionValue.startsWith('add-person-')) {
            const raw = optionValue.replace('add-person-', '');
            name = raw.charAt(0).toUpperCase() + raw.slice(1);
          }

          const newP: Person = {
            id: 'person-' + Math.random().toString(36).substr(2, 9),
            name,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
          };
          if (onCreatePerson) {
            onCreatePerson(newP);
          }
          if (noteId && onUpdateNotePeople) {
            onUpdateNotePeople(noteId, [newP.id]);
          }
        }
        return {
          ...q,
          status: 'answered' as const,
          selectedOptionValue: optionValue
        };
      }
      return q;
    });

    setQuestions(updated);

    // Stagger transition to next question or completion
    setTimeout(() => {
      if (currentQuestionIdx < questions.length - 1) {
        setCurrentQuestionIdx(prev => prev + 1);
      } else {
        // Completed all questions
        setShowClarificationSheet(false);
      }
    }, 800);
  };

  return (
    <AppScreen screenName="saveSuccessPerspectiveIntro" className="animate-fade-in h-full overflow-hidden bg-[var(--nb-soft-cream)]/30">
      
      {/* Primary Page Content - Fits view without scrolling */}
      <div className="h-full max-w-md mx-auto w-full p-4 flex flex-col justify-between overflow-hidden select-none">
        
        {/* Top: Success Header */}
        <div className="flex flex-col items-center text-center gap-1 shrink-0 pt-1">
          <div className="w-9 h-9 bg-[var(--nb-rose-gold)]/10 border border-[var(--nb-rose-gold)]/20 text-[var(--nb-rose-gold)] rounded-full flex items-center justify-center shadow-xs">
            <CheckCircle className="w-4 h-4" />
          </div>
          <h2 className="text-sm font-bold text-[var(--nb-charcoal)] font-syne tracking-tight mt-0.5">
            Saved to {isSample ? 'Birthday Dinner' : (selectedBoxName || 'Box')}
          </h2>
          <div className="bg-[#D8CEC7]/30 px-2.5 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider text-[#6F6763]">
            {isSample ? 'Sample Path' : 'Note Saved'}
          </div>
        </div>

        {/* Middle: Note & Perspectives */}
        <div className="space-y-3 shrink-0 my-auto">
          {/* Saved Note Card */}
          <div className="bg-white/80 backdrop-blur-md border border-white/80 rounded-xl p-3 shadow-xs">
            <div className="flex justify-between items-center text-[8px] font-black uppercase tracking-widest text-[#6F6763]/60 pb-1.5 border-b border-[#D8CEC7]/20 mb-1.5">
              <span>Saved Note Content</span>
              <span>{displayDate}</span>
            </div>
            <p className="text-xs text-[#2E2A28] leading-relaxed font-normal italic line-clamp-2">
              "{displayText || 'No content provided.'}"
            </p>
          </div>

          {/* Brand Bridge Text */}
          <div 
            style={{ fontFamily: '"Cormorant Garamond", "Playfair Display", Georgia, serif' }}
            className="text-center italic text-[#2E2A28] font-bold text-xs shrink-0 py-0.5"
          >
            One note. Three ways to see it.
          </div>

          {/* Feature 7 Onboarding Highlight Callout */}
          <OnboardingFeatureHighlight
            stepNumber={7}
            totalSteps={7}
            featureTitle="Multi-Lens AI Perspectives"
            featureBadge="Perspectives Payoff"
            description="Your note and context are analyzed through Aligned (empathic), Objective (balanced), and Unfiltered (direct) AI lenses."
            actionLabel="Understood"
            onAction={() => setShowPopup(false)}
            isOpen={showPopup}
            onClose={() => setShowPopup(false)}
            highlightTargetText="Tap any card (Aligned, Objective, Unfiltered) to open perspectives"
          />

          {/* Three Perspective cards - Horizontal 3-column grid */}
          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => onCardClick('aligned')}
              className="bg-white/90 border border-white/80 p-2.5 rounded-xl transition-all active:scale-95 cursor-pointer text-left flex flex-col justify-between shadow-xs hover:border-[#E9C8C2] group min-h-[115px]"
            >
              <div>
                <span className="text-[9px] font-black text-[#B76E79] uppercase tracking-wider block">Aligned</span>
                <span className="text-[8px] font-bold text-[#6F6763]/70 block mt-0.5">Feel understood</span>
                <p className="text-[9.5px] text-[#2E2A28] font-medium leading-tight mt-1.5 italic line-clamp-3">
                  "You were not being difficult. You were getting basic info after organizing."
                </p>
              </div>
              <span className="text-[8px] font-bold text-[#6F6763]/60 group-hover:text-[#B76E79] uppercase tracking-wider mt-2 block">Read →</span>
            </button>

            <button
              type="button"
              onClick={() => onCardClick('objective')}
              className="bg-white/90 border border-white/80 p-2.5 rounded-xl transition-all active:scale-95 cursor-pointer text-left flex flex-col justify-between shadow-xs hover:border-[#E9C8C2] group min-h-[115px]"
            >
              <div>
                <span className="text-[9px] font-black text-[#B76E79] uppercase tracking-wider block">Objective</span>
                <span className="text-[8px] font-bold text-[#6F6763]/70 block mt-0.5">Outside perspective</span>
                <p className="text-[9.5px] text-[#2E2A28] font-medium leading-tight mt-1.5 italic line-clamp-3">
                  "Maya may have felt pressured, but your question was practical."
                </p>
              </div>
              <span className="text-[8px] font-bold text-[#6F6763]/60 group-hover:text-[#B76E79] uppercase tracking-wider mt-2 block">Read →</span>
            </button>

            <button
              type="button"
              onClick={() => onCardClick('unfiltered')}
              className="bg-white/90 border border-white/80 p-2.5 rounded-xl transition-all active:scale-95 cursor-pointer text-left flex flex-col justify-between shadow-xs hover:border-[#D98D78] group min-h-[115px]"
            >
              <div>
                <span className="text-[9px] font-black text-[#D98D78] uppercase tracking-wider block">Unfiltered</span>
                <span className="text-[8px] font-bold text-[#D98D78]/80 block mt-0.5">No holding back</span>
                <p className="text-[9.5px] text-[#2E2A28] font-medium leading-tight mt-1.5 italic line-clamp-3">
                  "You did the invisible work, then got blamed for needing details."
                </p>
              </div>
              <span className="text-[8px] font-bold text-[#D98D78]/70 group-hover:text-[#D98D78] uppercase tracking-wider mt-2 block">Read →</span>
            </button>
          </div>
        </div>

        {/* Bottom Action Rail - Side-by-side buttons */}
        <div className="shrink-0 pb-1 pt-2">
          {isSample ? (
            <div className="flex gap-2 w-full">
              <Button variant="primary" onClick={onBackHome} className="flex-1">
                Home
              </Button>

              <Button variant="secondary" onClick={onCreateRealBox} className="flex-1">
                Create Real Box
              </Button>
            </div>
          ) : (
            <div className="flex gap-2 w-full">
              <Button variant="primary" onClick={onWriteAnotherNote} className="flex-1">
                Write Another
              </Button>
              
              <Button variant="secondary" onClick={onBackHome} className="flex-1">
                Home
              </Button>
            </div>
          )}
        </div>

      </div>

      {/* Save-Time Clarification Bottom Sheet Overlay */}
      {showClarificationSheet && questions.length > 0 && (
        <div className="fixed inset-0 z-50 bg-[var(--nb-charcoal)]/30 backdrop-blur-xs flex items-end justify-center select-none animate-fade-in">
          <div className="fixed inset-0" onClick={() => setShowClarificationSheet(false)} />
          <div className="w-full max-w-md bg-[var(--nb-soft-cream)] border-t border-[var(--nb-surface)]/30 p-6 rounded-t-[28px] shadow-[0_-8px_32px_rgba(44,44,42,0.1)] space-y-4 relative z-10 text-left animate-slide-up">
            
            {/* Header */}
            <div className="flex justify-between items-center pb-2 border-b border-[var(--nb-surface)]/10 select-none">
              <h3 className="text-sm font-bold text-[var(--nb-charcoal)] font-syne uppercase tracking-wider">
                Confirm Context
              </h3>
              <span className="text-[10px] font-black text-[var(--nb-rose-gold)] uppercase tracking-wider bg-[var(--nb-rose-gold)]/10 px-2.5 py-0.5 rounded-full border border-[var(--nb-rose-gold)]/15">
                Question {currentQuestionIdx + 1} of {questions.length}
              </span>
            </div>

            {/* Active Question Panel */}
            {(() => {
              const activeQ = questions[currentQuestionIdx];
              if (!activeQ) return null;
              return (
                <div className="space-y-4">
                  <div className="bg-gradient-to-b from-[#FAF9F6] to-[#EBEAE7] border border-white p-4.5 rounded-2xl shadow-sm text-xs font-semibold text-[var(--nb-charcoal)] flex items-start gap-3 select-none">
                    <div>
                      {activeQ.status === 'answered' ? (
                        <div className="flex items-center gap-2">
                          <span className="text-emerald-700 font-bold">✓ Answered</span>
                        </div>
                      ) : (
                        <p className="leading-relaxed font-pt-sans italic font-normal text-sm">
                          {activeQ.text}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Neutral Options list or New Person Input Form */}
                  <div className="space-y-2 select-none">
                    {activeQ.status === 'answered' ? (
                      <div className="p-4 bg-emerald-50/50 border border-emerald-100 rounded-xl text-xs font-bold text-emerald-800 text-center">
                        Updating your NoteBox records...
                      </div>
                    ) : showNewPersonInput ? (
                      <div className="space-y-3 bg-[#FAF9F6] border border-white p-4 rounded-xl shadow-xs animate-fade-in">
                        <label className="text-xs font-bold text-[var(--nb-charcoal)] block">
                          Enter Person's Name
                        </label>
                        <input
                          type="text"
                          value={newPersonInputValue}
                          onChange={(e) => setNewPersonInputValue(e.target.value)}
                          placeholder="e.g. Sarah Jenkins"
                          autoFocus
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              handleConfirmNewPersonSubmit();
                            }
                          }}
                          className="w-full px-3.5 py-2.5 rounded-xl border border-black/15 bg-white text-xs font-semibold text-[var(--nb-charcoal)] focus:outline-none focus:border-[var(--nb-rose-gold)] shadow-xs"
                        />
                        <div className="flex gap-2 justify-end pt-1">
                          <button
                            type="button"
                            onClick={() => {
                              setShowNewPersonInput(false);
                              setNewPersonInputValue('');
                              setActiveQuestionIdForNewPerson(null);
                            }}
                            className="px-3 py-1.5 rounded-lg text-xs font-bold text-[var(--nb-secondary)] hover:bg-black/5 cursor-pointer"
                          >
                            Cancel
                          </button>
                          <button
                            type="button"
                            disabled={!newPersonInputValue.trim()}
                            onClick={handleConfirmNewPersonSubmit}
                            className="px-4 py-1.5 rounded-lg text-xs font-bold text-white bg-[var(--nb-rose-gold)] hover:brightness-105 disabled:opacity-50 cursor-pointer shadow-xs"
                          >
                            Save Person
                          </button>
                        </div>
                      </div>
                    ) : (
                      activeQ.options.map((opt, oIdx) => (
                        <button
                          key={oIdx}
                          onClick={() => handleAnswerOption(activeQ.id, opt.value)}
                          className="w-full text-left p-3.5 bg-[#FAF9F6] hover:bg-white/90 border border-white rounded-xl text-xs font-bold text-[var(--nb-charcoal)] active:scale-[0.99] transition-all cursor-pointer flex items-center justify-between"
                        >
                          <span>{opt.label}</span>
                          <span className="text-[10px] text-[var(--nb-secondary)]/50 uppercase tracking-wider font-bold">Select →</span>
                        </button>
                      ))
                    )}
                  </div>
                </div>
              );
            })()}

            {/* Footer buttons */}
            <div className="flex items-center justify-between pt-2 border-t border-[var(--nb-surface)]/10 select-none">
              <button
                onClick={() => {
                  setShowClarificationSheet(false);
                  if (onEditNote) {
                    onEditNote();
                  }
                }}
                className="text-xs font-bold text-[var(--nb-secondary)]/80 hover:text-[var(--nb-secondary)] cursor-pointer"
              >
                Back to note
              </button>
              
              <button
                onClick={() => setShowClarificationSheet(false)}
                className="px-4 py-2 bg-[#FAF9F6] border border-white text-xs font-black text-[var(--nb-charcoal)] rounded-full shadow-sm active:scale-95 transition-all cursor-pointer"
              >
                Done
              </button>
            </div>

          </div>
        </div>
      )}

    </AppScreen>
  );
};
