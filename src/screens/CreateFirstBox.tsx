import React, { useState } from 'react';
import { AppScreen } from '../components/AppScreen';
import { Button } from '../components/Buttons';
import { Input } from '../components/Inputs';
import { Camera, ArrowLeft } from 'lucide-react';
import { OnboardingFeatureHighlight } from '../components/OnboardingFeatureHighlight';

interface CreateFirstBoxProps {
  boxName: string;
  setBoxName: (val: string) => void;
  boxStyle: 'photo' | 'initial' | 'name_only';
  setBoxStyle: (val: 'photo' | 'initial' | 'name_only') => void;
  onBack: () => void;
  onSubmit: () => void;
  isFirst?: boolean;
  categoryName: string;
}

export const CreateFirstBox: React.FC<CreateFirstBoxProps> = ({
  boxName,
  setBoxName,
  boxStyle,
  setBoxStyle,
  onBack,
  onSubmit,
  isFirst = true,
  categoryName,
}) => {
  const [hasPhotoPreview, setHasPhotoPreview] = React.useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = React.useState<boolean>(false);
  const [showPopup, setShowPopup] = useState<boolean>(true);
  const suggestions = ['Mom', 'Work', 'Apartment'];

  const handleAddPhoto = () => {
    if (isSubmitting) return;
    setHasPhotoPreview(true);
  };

  const handleOnSubmit = async () => {
    if (isSubmitting || !boxName.trim()) return;
    setIsSubmitting(true);
    try {
      await onSubmit();
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AppScreen screenName="createFirstBox" className="animate-fade-in flex flex-col justify-between h-full bg-[var(--nb-background)]">
      {/* Editorial Header */}
      <div className="px-5 pt-4 pb-1 flex flex-col bg-transparent shrink-0 text-left">
        {onBack && (
          <button
            type="button"
            onClick={() => {
              if (!isSubmitting) {
                onBack();
              }
            }}
            disabled={isSubmitting}
            className={`w-9 h-9 rounded-full bg-light-glass border border-white/40 text-[var(--nb-charcoal)] flex items-center justify-center transition-all cursor-pointer shrink-0 shadow-[0_8px_16px_-4px_rgba(44,44,42,0.08),_inset_0_1.5px_3px_rgba(255,255,255,0.9)] mb-2 touch-manipulation ${
              isSubmitting ? 'opacity-50 cursor-not-allowed' : 'active:scale-95'
            }`}
            aria-label="Go back"
          >
            <ArrowLeft className="w-[18px] h-[18px] text-[var(--nb-text-primary)] stroke-[2.2]" />
          </button>
        )}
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
          {isFirst ? "Name your first Box" : "Name this Box"}
        </h1>
      </div>
      
      <div className="flex-1 px-5 pb-3 pt-1 flex flex-col justify-between overflow-hidden min-h-0 max-w-[340px] mx-auto w-full">
        {/* Content inside fixed viewport */}
        <div className="flex-1 flex flex-col justify-evenly min-h-0 space-y-2.5">
          <div className="space-y-0.5">
            <h2 className="text-xs font-bold text-[var(--nb-text-primary)]">
              {isFirst ? "Start with one place to keep the context." : "Create a place to keep the context."}
            </h2>
            <p className="text-[11px] text-[var(--nb-secondary)]/85 font-medium leading-snug">
              Start with a person, situation, topic, or event.
            </p>
          </div>

          {/* Real Onboarding Feature Highlight Callout */}
          {isFirst && (
            <OnboardingFeatureHighlight
              stepNumber={1}
              totalSteps={7}
              featureTitle="Create Your First Private Box"
              featureBadge="Real Onboarding"
              description="Name your container (e.g. 'Mom', 'Work', 'Apartment'). A Box holds your notes, screenshots, receipts, and tagged people together."
              actionLabel="Understood"
              onAction={() => setShowPopup(false)}
              isOpen={showPopup}
              onClose={() => setShowPopup(false)}
              highlightTargetText="Type a name below or tap an example chip to begin!"
            />
          )}

          <div className="space-y-2.5">
            <Input
              id="input-box-name"
              label="Box name"
              value={boxName}
              onChange={(e) => {
                if (!isSubmitting) {
                  setBoxName(e.target.value);
                }
              }}
              placeholder="e.g. Mom, Work, Apartment"
              maxLength={28}
              disabled={isSubmitting}
            />

            {/* Suggestions list */}
            <div className="space-y-1">
              <span className="text-[9px] font-bold text-[var(--nb-secondary)] uppercase tracking-wider block">
                Examples
              </span>
              <div className="flex flex-wrap gap-1.5">
                {suggestions.map((chip) => (
                  <button
                    key={chip}
                    type="button"
                    onClick={() => {
                      if (!isSubmitting) {
                        setBoxName(chip);
                      }
                    }}
                    disabled={isSubmitting}
                    className={`px-3 py-1 text-[11px] font-bold tracking-wide bg-light-glass text-[var(--nb-charcoal)] border border-white/40 shadow-[0_4px_10px_-2px_rgba(44,44,42,0.06),_inset_0_1px_2px_rgba(255,255,255,0.9)] rounded-full transition-all cursor-pointer touch-manipulation ${
                      isSubmitting ? 'opacity-50 cursor-not-allowed' : 'active:scale-[0.97]'
                    }`}
                  >
                    {chip}
                  </button>
                ))}
              </div>
            </div>

            {/* Display Style Selection */}
            <div className="space-y-1">
              <span className="text-[9px] font-bold text-[var(--nb-secondary)] uppercase tracking-wider block">
                Display style
              </span>
              <div className="grid grid-cols-3 gap-1.5">
                {([
                  { key: 'photo', label: 'Photo' },
                  { key: 'initial', label: 'Initial' },
                  { key: 'name_only', label: 'Name only' }
                ] as const).map((style) => {
                  const isSelected = boxStyle === style.key;
                  return (
                    <button
                      key={style.key}
                      onClick={() => {
                        if (!isSubmitting) {
                          setBoxStyle(style.key);
                        }
                      }}
                      disabled={isSubmitting}
                      className={`py-1.5 px-1 rounded-full border text-center font-syne font-bold text-[11px] tracking-wide transition-all cursor-pointer select-none ${
                        isSubmitting ? 'opacity-50 cursor-not-allowed' : ''
                      } ${
                        isSelected
                          ? 'border-dynamic-pink bg-light-glass text-dynamic-pink shadow-[0_8px_16px_-4px_rgba(166,96,86,0.18),_inset_0_1px_2px_rgba(255,255,255,0.9)] scale-[1.02]'
                          : 'border-white/40 bg-light-glass text-[var(--nb-charcoal)]/70 shadow-[0_4px_10px_-2px_rgba(44,44,42,0.06),_inset_0_1px_2px_rgba(255,255,255,0.9)]'
                      }`}
                    >
                      {style.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Real-time Box Preview */}
            <div className="space-y-1 pt-0.5">
              <span className="text-[9px] font-bold text-[var(--nb-secondary)] uppercase tracking-wider block">
                Preview
              </span>
              <div 
                className="bg-white border border-white/80 rounded-[18px] p-2.5 shadow-[0_8px_20px_-4px_rgba(44,44,42,0.1),_inset_0_1.5px_3px_rgba(255,255,255,0.95)] select-none flex items-center gap-3 transition-all"
              >
                {/* Photo Display Style */}
                {boxStyle === 'photo' && (
                  hasPhotoPreview ? (
                    <div className="flex items-center gap-2 shrink-0">
                      <div className="relative">
                        <div className="w-9 h-9 rounded-full bg-[var(--nb-rose-gold)]/15 border border-[var(--nb-rose-gold)]/30 flex items-center justify-center text-[var(--nb-rose-gold)]">
                          <Camera className="w-4 h-4" />
                        </div>
                        <button 
                          type="button"
                          onClick={() => {
                            if (!isSubmitting) {
                              setHasPhotoPreview(false);
                            }
                          }}
                          disabled={isSubmitting}
                          className="absolute -top-1 -right-1 bg-[var(--nb-rose-gold)] text-white w-3.5 h-3.5 rounded-full flex items-center justify-center text-[9px] font-bold border border-white transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                          title="Remove photo"
                        >
                          ×
                        </button>
                      </div>
                      <span className="text-[10px] font-bold text-[var(--nb-rose-gold)] bg-[var(--nb-rose-gold)]/10 px-2 py-0.5 rounded-full">
                        Photo selected
                      </span>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={handleAddPhoto}
                      disabled={isSubmitting}
                      className="flex items-center gap-2 transition-opacity cursor-pointer text-left shrink-0 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <div className="w-9 h-9 rounded-full bg-[var(--nb-rose-gold)]/10 border border-dashed border-[var(--nb-rose-gold)]/30 flex items-center justify-center text-[var(--nb-rose-gold)] shadow-sm">
                        <Camera className="w-4 h-4 text-[var(--nb-rose-gold)]" />
                      </div>
                      <span className="text-[12px] font-bold text-[var(--nb-rose-gold)]">
                        Add photo
                      </span>
                    </button>
                  )
                )}

                {/* Initial Display Style */}
                {boxStyle === 'initial' && (
                  <div className="w-9 h-9 rounded-full bg-gradient-to-b from-white to-[#FAF9F6] border border-white shadow-[0_3px_8px_rgba(44,44,42,0.06),_inset_0_1px_2px_rgba(255,255,255,0.95)] flex items-center justify-center text-[var(--nb-charcoal)] text-sm font-extrabold shrink-0">
                    {boxName.trim() ? boxName.trim().charAt(0).toUpperCase() : 'B'}
                  </div>
                )}

                {/* Name Only Display Style - No Icon or Avatar Tile */}
                {boxStyle === 'name_only' && null}

                <div className="flex-1 min-w-0">
                  <h4 className="text-xs font-bold text-[var(--nb-charcoal)] truncate leading-tight">
                    {boxName.trim() ? boxName.trim() : 'Box name'}
                  </h4>
                  <p className="text-[9px] text-[var(--nb-secondary)]/80 font-extrabold uppercase tracking-wider mt-0.5">
                    {categoryName}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Action Bottom Section */}
        <div className="pt-2 border-t border-[var(--nb-surface)]/15 bg-transparent shrink-0 max-w-[340px] mx-auto w-full">
          <Button
            id="btn-create-box"
            disabled={!boxName.trim() || isSubmitting}
            onClick={handleOnSubmit}
            variant="primary"
          >
            {isSubmitting ? "Creating Box..." : "Create Box"}
          </Button>
        </div>
      </div>
    </AppScreen>
  );
};
