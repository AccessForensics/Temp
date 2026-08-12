import React, { useState, useRef } from 'react';
import { AppScreen } from '../components/AppScreen';
import { Button } from '../components/Buttons';
import { Input } from '../components/Inputs';
import { ArrowLeft, Check, Sparkles, Camera } from 'lucide-react';
import { useNoteboxStore } from '../state/noteboxStore';
import { BoxType } from '../types/notebox';
import { boxService } from '../services/boxService';
import { getCategoryById, getSelectableCategories } from '../utils/categorySelectors';

import { BoxEntitlement } from '../types';

interface CreateBoxProps {
  onBack: () => void;
  onSuccess: (
    boxId: string,
    categoryId: string,
    targetFlow: 'boxDetail' | 'noteComposer'
  ) => void;
  initialCategoryId: string;
  targetFlow?: 'boxDetail' | 'noteComposer';
  boxEntitlement: BoxEntitlement;
  entitlementStatus?:
    | 'not_loaded'
    | 'loading'
    | 'available'
    | 'backend_dependency'
    | 'failed'
    | 'default_free';
  onUpgradeClick: () => void;
  onArchiveClick: () => void;
}

export const CreateBox: React.FC<CreateBoxProps> = ({
  onBack,
  onSuccess,
  initialCategoryId,
  targetFlow = 'boxDetail',
  boxEntitlement,
  entitlementStatus,
  onUpgradeClick,
  onArchiveClick
}) => {
  const { categories, boxes, getCountableActiveBoxes } = useNoteboxStore();

  const [boxName, setBoxName] = useState('');
  const [selectedCategoryId, setSelectedCategoryId] =
    useState(initialCategoryId);
  const [boxType, setBoxType] = useState<BoxType>('unspecified');
  const [displayStyle, setDisplayStyle] = useState<'photo' | 'initial' | 'nameOnly'>('initial');
  const [hasPhotoPreview, setHasPhotoPreview] = useState(false);

  // Submission States
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const submissionLockRef = useRef(false);

  // Protection Modal State
  const [showProtection, setShowProtection] = useState(false);
  const [conflictCategoryName, setConflictCategoryName] = useState('');

  // Countable active boxes check
  const activeBoxesCount = getCountableActiveBoxes().length;
  const limit = boxEntitlement.maxActiveBoxes;
  const isAtLimit = entitlementStatus === 'available' && !boxEntitlement.canCreateUnlimitedBoxes && limit !== null && activeBoxesCount >= limit;

  const [showLimitModal, setShowLimitModal] = useState(isAtLimit);

  const typeOptions: { key: BoxType; label: string }[] = [
    { key: 'unspecified', label: 'Unspecified' },
    { key: 'person', label: 'Person' },
    { key: 'situation', label: 'Situation' },
    { key: 'topic', label: 'Topic' },
    { key: 'event', label: 'Event' }
  ];

  const styleOptions: { key: 'photo' | 'initial' | 'nameOnly'; label: string }[] = [
    { key: 'photo', label: 'Photo' },
    { key: 'initial', label: 'Initial' },
    { key: 'nameOnly', label: 'Name Only' }
  ];

  // Suggestions for categories
  const getSuggestionsForCategory = (catId: string) => {
    const category = getCategoryById(categories, catId);
    if (!category) return ['Partner', 'Roommate', 'Project', 'Car'];
    
    const name = category.name.toLowerCase();
    if (name === 'work') return ['Boss', 'HR situation', 'Team meeting', 'Client issue', 'Project'];
    if (name === 'personal') return ['Apartment', 'Birthday Dinner', 'Maya', 'Wedding weekend'];
    if (name === 'family') return ['Mom', 'Dad', 'Sibling', 'Family issue'];
    return ['Partner', 'Roommate', 'Project', 'Car'];
  };

  const handleCreate = async (forceName?: string) => {
    const finalName = (forceName || boxName).trim();
    if (!finalName) return;

    if (!selectedCategoryId.trim()) {
      setSubmitError(
        'A valid Category must be selected before creating a Box.'
      );
      return;
    }

    // Entitlement check
    if (isAtLimit) {
      setShowLimitModal(true);
      return;
    }

    // Check conflict: Is the name exactly equal to the currently selected category name?
    const currentCat = getCategoryById(categories, selectedCategoryId);
    const hasConflict = currentCat && currentCat.name.toLowerCase() === finalName.toLowerCase();

    if (hasConflict && !forceName && currentCat) {
      setConflictCategoryName(currentCat.name);
      setShowProtection(true);
      return;
    }

    if (submissionLockRef.current) return;

    submissionLockRef.current = true;
    setIsSubmitting(true);
    setSubmitError(null);

    try {
      const response = await boxService.createBox({
        name: finalName,
        categoryId: selectedCategoryId,
        type: boxType,
        displayStyle: displayStyle === 'nameOnly' ? 'name_only' : displayStyle,
        displayImageUri: hasPhotoPreview ? 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=250' : undefined
      });

      if (!response) {
        throw new Error('No response returned from createBox service.');
      }

      if (response.error) {
        if (response.error.code === 'BOX_LIMIT_REACHED') {
          setShowLimitModal(true);
        } else {
          setSubmitError(response.error.message || `Failed to create Box (code: ${response.error.code}).`);
        }
        return;
      }

      if (
        response.data?.box?.id &&
        response.data.box.categoryId
      ) {
        onSuccess(
          response.data.box.id,
          response.data.box.categoryId,
          targetFlow
        );
        return;
      }

      throw new Error(
        'The verified Box response is incomplete.'
      );
    } catch (err: any) {
      console.error('Error during Box submission:', err);
      setSubmitError(err.message || 'A network error occurred. Please try again.');
    } finally {
      submissionLockRef.current = false;
      setIsSubmitting(false);
    }
  };

  const handleSelectSuggestion = (suggestion: string) => {
    setShowProtection(false);
    setBoxName(suggestion);
    // Submit with suggestion name
    handleCreate(suggestion);
  };

  return (
    <AppScreen screenName="createBox" className="animate-fade-in flex flex-col justify-between h-full bg-[var(--nb-background)] relative">
      
      {/* Editorial Header */}
      <div className="px-5 pt-4 pb-1 flex flex-col bg-transparent shrink-0 select-none text-left">
        <button
          onClick={onBack}
          className="w-9 h-9 rounded-full bg-light-glass border border-white/40 text-[var(--nb-charcoal)] flex items-center justify-center transition-all active:scale-95 cursor-pointer shrink-0 shadow-[0_8px_16px_-4px_rgba(44,44,42,0.08),_inset_0_1.5px_3px_rgba(255,255,255,0.9)] mb-2"
          aria-label="Go back"
        >
          <ArrowLeft className="w-[18px] h-[18px] text-[var(--nb-text-primary)] stroke-[2.2]" />
        </button>
        <h1 
          style={{
            fontFamily: '"Cormorant Garamond", "Playfair Display", Georgia, serif',
            fontWeight: 600,
            fontSize: '32px',
            lineHeight: '1.0',
            letterSpacing: '-0.02em',
            color: '#2E2A28',
          }}
          className="tracking-tight"
        >
          Create Box
        </h1>
        <p className="text-[11px] text-[var(--nb-secondary)]/80 font-medium mt-0.5">
          A Box is a dedicated private record space where your stories live.
        </p>
      </div>

      {/* Main Form Container */}
      <div className="flex-1 overflow-hidden px-5 py-2 space-y-2.5 text-left flex flex-col justify-between min-h-0">
        
        {/* Box Name input */}
        <div className="space-y-0.5">
          <Input
            id="input-create-box-name"
            label="Box Name"
            value={boxName}
            onChange={(e) => setBoxName(e.target.value)}
            placeholder="e.g. Boss, Apartment, Mom"
            maxLength={28}
            disabled={isSubmitting}
          />
        </div>

        {/* Category Selector */}
        <div className="space-y-1">
          <label className="text-[10px] font-extrabold text-[var(--nb-charcoal)]/80 tracking-wide uppercase">
            Category
          </label>
          <div className="flex flex-wrap gap-1.5 select-none">
            {getSelectableCategories(categories)
              .map((cat) => {
                const isSelected = selectedCategoryId === cat.id;
                return (
                  <button
                    key={cat.id}
                    disabled={isSubmitting}
                    onClick={() => setSelectedCategoryId(cat.id)}
                    className={`px-3 py-1 rounded-full text-[11px] font-bold transition-all border shadow-[0_2px_8px_rgba(44,44,42,0.03)] cursor-pointer ${
                      isSelected
                        ? 'bg-[var(--nb-rose-gold)] text-white border-transparent'
                        : 'bg-white text-[var(--nb-charcoal)] border-black/[0.04]'
                    } disabled:opacity-50 disabled:cursor-not-allowed`}
                  >
                    {cat.name}
                  </button>
                );
              })}
          </div>
        </div>

        {/* Optional Box Type selector */}
        <div className="space-y-1">
          <div className="flex items-center justify-between">
            <label className="text-[10px] font-extrabold text-[var(--nb-charcoal)]/80 tracking-wide uppercase flex items-center gap-1">
              Box Type <span className="text-[9px] font-medium text-[var(--nb-secondary)]/70 capitalize">(Optional)</span>
            </label>
          </div>
          <div className="grid grid-cols-2 gap-1.5">
            {typeOptions.map((opt) => {
              const isSelected = boxType === opt.key;
              return (
                <button
                  key={opt.key}
                  disabled={isSubmitting}
                  onClick={() => setBoxType(opt.key)}
                  className={`px-2.5 py-1.5 rounded-xl text-[11px] font-bold border text-left transition-all flex items-center justify-between cursor-pointer ${
                    isSelected
                      ? 'bg-[var(--nb-rose-gold)]/5 border-[var(--nb-rose-gold)]/50 text-[var(--nb-rose-gold)]'
                      : 'bg-white border-black/[0.04] text-[var(--nb-charcoal)]'
                  } disabled:opacity-50 disabled:cursor-not-allowed`}
                >
                  <span>{opt.label}</span>
                  {isSelected && <Check className="w-3.5 h-3.5 text-[var(--nb-rose-gold)] shrink-0" />}
                </button>
              );
            })}
          </div>
        </div>

        {/* Display Style options */}
        <div className="space-y-1.5">
          <label className="text-[10px] font-extrabold text-[var(--nb-charcoal)]/80 tracking-wide uppercase">
            Display Style
          </label>
          <div className="flex bg-black/[0.02] p-0.5 rounded-xl border border-black/[0.03] select-none">
            {styleOptions.map((opt) => {
              const isSelected = displayStyle === opt.key;
              return (
                <button
                  key={opt.key}
                  disabled={isSubmitting}
                  onClick={() => setDisplayStyle(opt.key)}
                  className={`flex-1 py-1.5 text-[11px] font-bold rounded-lg transition-all text-center cursor-pointer ${
                    isSelected
                      ? 'bg-white text-[var(--nb-charcoal)] shadow-xs'
                      : 'text-[var(--nb-secondary)] hover:text-[var(--nb-charcoal)]'
                  } disabled:opacity-50 disabled:cursor-not-allowed`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>

          {/* Photo style picker preview */}
          {displayStyle === 'photo' && (
            <div className="pt-1 animate-fade-in">
              <div className="flex items-center gap-2.5">
                <button
                  disabled={isSubmitting}
                  onClick={() => setHasPhotoPreview(true)}
                  className="w-12 h-12 rounded-full border border-dashed border-[var(--nb-rose-gold)]/30 flex flex-col items-center justify-center gap-0.5 text-[var(--nb-rose-gold)] bg-[var(--nb-rose-gold)]/[0.02] hover:bg-[var(--nb-rose-gold)]/[0.04] transition-all cursor-pointer shadow-xs disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Camera className="w-4 h-4 stroke-[1.8]" />
                  <span className="text-[9px] font-extrabold">Upload</span>
                </button>
                {hasPhotoPreview ? (
                  <div className="flex items-center gap-2 animate-fade-in">
                    <img
                      src="https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=250"
                      alt="Preview"
                      className="w-10 h-10 rounded-full object-cover border border-white shadow-sm referrerPolicy='no-referrer'"
                    />
                    <span className="text-[11px] font-bold text-emerald-600">Photo linked successfully</span>
                  </div>
                ) : (
                  <span className="text-[11px] text-[var(--nb-secondary)]">Link an image or avatar photo.</span>
                )}
              </div>
            </div>
          )}
        </div>

      </div>

      {/* Action Footer */}
      <div className="p-4 bg-white/70 backdrop-blur-md border-t border-black/[0.02] shrink-0 space-y-2">
        {submitError && (
          <div className="text-red-600 text-[11px] font-bold bg-red-50 border border-red-200 rounded-lg p-2 text-center select-none animate-fade-in">
            {submitError}
          </div>
        )}
        <Button
          id="btn-confirm-create-box"
          onClick={() => handleCreate()}
          disabled={!boxName.trim() || isSubmitting}
          className="w-full h-11 text-xs font-extrabold tracking-wider bg-[var(--nb-rose-gold)] text-white shadow-[0_6px_16px_-4px_rgba(212,143,143,0.3)] hover:brightness-[1.03] transition-all rounded-full cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isSubmitting ? 'CREATING...' : 'CREATE BOX'}
        </Button>
      </div>

      {/* Duplicate Category-Name Protection Soft Sheet */}
      {showProtection && (
        <div className="absolute inset-0 z-50 bg-black/40 backdrop-blur-xs flex flex-col justify-end">
          {/* Overlay dismissal */}
          <div className="absolute inset-0 cursor-pointer" onClick={() => setShowProtection(false)} />
          
          <div className="bg-white rounded-t-[32px] p-6 shadow-2xl relative z-10 text-left border-t border-black/[0.02] max-w-md mx-auto w-full animate-slide-up">
            <div className="w-12 h-1.5 bg-black/10 rounded-full mx-auto mb-4" />
            
            <div className="flex items-start gap-3 mb-3">
              <div className="p-2 rounded-full bg-amber-50 text-amber-500 shrink-0">
                <Sparkles className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg font-black text-[var(--nb-charcoal)] leading-tight">
                  Make this Box more specific?
                </h3>
                <p className="text-xs text-[var(--nb-secondary)]/90 font-medium leading-relaxed mt-1">
                  <strong>{conflictCategoryName}</strong> is already a category. A Box usually works better as a person, situation, topic, or event.
                </p>
              </div>
            </div>

            <div className="space-y-3 my-5">
              <span className="text-[10px] font-extrabold tracking-widest text-[var(--nb-secondary)]/70 uppercase block">
                Recommended Specific Boxes
              </span>
              <div className="flex flex-wrap gap-2">
                {getSuggestionsForCategory(selectedCategoryId).map((suggestion) => (
                  <button
                    key={suggestion}
                    disabled={isSubmitting}
                    onClick={() => handleSelectSuggestion(suggestion)}
                    className="px-4 py-2.5 bg-black/[0.02] hover:bg-black/[0.04] text-[var(--nb-charcoal)] text-xs font-bold border border-black/[0.04] rounded-full active:scale-98 transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2 pt-2 border-t border-black/[0.04]">
              <button
                disabled={isSubmitting}
                onClick={() => {
                  setShowProtection(false);
                  handleCreate(boxName); // bypass protection
                }}
                className="w-full py-3 bg-[var(--nb-rose-gold)]/10 hover:bg-[var(--nb-rose-gold)]/15 text-[var(--nb-rose-gold)] text-xs font-extrabold rounded-full transition-all cursor-pointer text-center disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Use "{boxName}" anyway
              </button>
              <button
                disabled={isSubmitting}
                onClick={() => setShowProtection(false)}
                className="w-full py-3 bg-white text-[var(--nb-secondary)] hover:text-[var(--nb-charcoal)] text-xs font-bold rounded-full transition-all cursor-pointer text-center disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Cancel & Edit
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Box Creation Limit Paywall Modal */}
      {showLimitModal && (
        <div className="absolute inset-0 z-50 bg-black/45 backdrop-blur-xs flex flex-col justify-end">
          <div className="absolute inset-0 cursor-pointer" onClick={() => {
            if (isAtLimit) {
              onBack();
            } else {
              setShowLimitModal(false);
            }
          }} />
          
          <div className="bg-white rounded-t-[32px] p-6 shadow-2xl relative z-10 text-left border-t border-black/[0.02] max-w-md mx-auto w-full animate-slide-up space-y-4">
            <div className="w-12 h-1.5 bg-black/10 rounded-full mx-auto" />
            
            <div className="text-center space-y-2 select-none pt-2">
              <h3 className="text-[16px] font-black text-[var(--nb-charcoal)] font-syne tracking-tight leading-tight">
                You have reached 5 active Boxes.
              </h3>
              
              <p className="text-[12px] text-[var(--nb-charcoal)]/70 font-medium leading-relaxed max-w-[320px] mx-auto">
                Upgrade for unlimited Boxes, or archive one you are not using right now. Everything inside archived Boxes stays available.
              </p>
            </div>

            <div className="space-y-2 pt-2 border-t border-black/[0.04]">
              <button
                id="limit-modal-upgrade"
                onClick={() => {
                  setShowLimitModal(false);
                  onUpgradeClick();
                }}
                className="w-full py-3.5 bg-[var(--nb-rose-gold)] text-white text-xs font-extrabold rounded-full transition-all cursor-pointer text-center shadow-md hover:brightness-[1.03]"
              >
                Upgrade
              </button>
              <button
                id="limit-modal-archive"
                onClick={() => {
                  setShowLimitModal(false);
                  onArchiveClick();
                }}
                className="w-full py-3.5 bg-gradient-to-b from-[#FAF9F6] via-[#EBEAE7] to-[#DCDAD6] border border-white/80 text-[var(--nb-charcoal)] text-xs font-extrabold rounded-full transition-all cursor-pointer text-center shadow-sm"
              >
                Archive a Box
              </button>
              <button
                id="limit-modal-cancel"
                onClick={() => {
                  setShowLimitModal(false);
                  if (isAtLimit) {
                    onBack();
                  }
                }}
                className="w-full py-3 bg-white text-[var(--nb-secondary)] hover:text-[var(--nb-charcoal)] text-xs font-bold rounded-full transition-all cursor-pointer text-center"
              >
                Not now
              </button>
            </div>
          </div>
        </div>
      )}

    </AppScreen>
  );
};
