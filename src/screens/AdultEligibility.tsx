import React, { useState } from 'react';
import { AppScreen } from '../components/AppScreen';
import { ChevronLeft, ChevronRight, ShieldCheck, HelpCircle, ArrowRight } from 'lucide-react';

interface AdultEligibilityProps {
  isConfirmed: boolean;
  onToggleConfirm: (val: boolean) => void;
  onContinue: () => void;
  onDecline: () => void;
}

export const AdultEligibility: React.FC<AdultEligibilityProps> = ({
  isConfirmed,
  onToggleConfirm,
  onContinue,
  onDecline,
}) => {
  const [showFaq, setShowFaq] = useState(false);

  return (
    <AppScreen screenName="adultEligibility" className="animate-fade-in flex flex-col h-full w-full overflow-hidden bg-transparent justify-between p-4">
      
      {/* Header Bar */}
      <div className="flex items-center justify-between select-none shrink-0 pt-1">
        <button
          onClick={onDecline}
          className="p-2 rounded-xl bg-white border border-white/80 text-[var(--nb-charcoal)] shadow-[0_4px_10_rgba(44,44,42,0.05),_inset_0_1.5px_3px_rgba(255,255,255,0.95)] active:scale-90 cursor-pointer transition-all"
          aria-label="Decline or Go back"
        >
          <ChevronLeft className="w-4 h-4 stroke-[2.5]" />
        </button>
        <span className="text-xs font-black text-[var(--nb-secondary)] tracking-tight uppercase">
          Before we start
        </span>
        <div className="w-8 h-8" /> {/* Spacer */}
      </div>

      {/* Main content body - compact flex space to avoid overflow */}
      <div className="flex-1 flex flex-col justify-center select-none py-4 space-y-4 min-h-0">
        
        {/* CREAM GLASS CARD WITH CHARCOAL TEXT */}
        <div className="bg-white border border-white/80 rounded-[24px] p-6 shadow-[0_12px_28px_-6px_rgba(44,44,42,0.12),_inset_0_2px_4px_rgba(255,255,255,0.95)] text-left space-y-4 shrink-0 select-none">
          <p className="text-[12px] font-bold text-[var(--nb-charcoal)] leading-relaxed">
            NoteBox is designed for adults. You must be 18 years or older to use NoteBox. It may contain private notes, receipts, emotionally sensitive context, and AI-generated perspectives.
          </p>

          {/* Interactive Checkbox Row with Rose Gold accent */}
          <label className="flex items-center gap-3 p-4 bg-white border border-white/80 rounded-xl cursor-pointer transition-all select-none w-full shadow-[0_4px_12px_rgba(44,44,42,0.04),_inset_0_1.5px_3px_rgba(255,255,255,0.95)] active:scale-[0.99]">
            <input
              id="chk-age-confirm"
              type="checkbox"
              checked={isConfirmed}
              onChange={(e) => onToggleConfirm(e.target.checked)}
              className="rounded accent-[var(--nb-rose-gold)] bg-white border-white/60 focus:ring-0 w-4.5 h-4.5 cursor-pointer shrink-0"
            />
            <span className="text-[12px] font-extrabold text-[var(--nb-charcoal)] leading-none">
              I am 18 years of age or older.
            </span>
          </label>
        </div>

        {/* BOTTOM ACTIVE ACTION PANEL */}
        <div className="space-y-2.5 shrink-0 max-w-[260px] mx-auto w-full">
          
          {/* Continue button with Rose Gold and Disabled states */}
          <button
            id="btn-eligibility-continue"
            disabled={!isConfirmed}
            onClick={onContinue}
            className={`w-full py-3.5 px-6 rounded-full font-syne font-bold text-[16px] tracking-wide flex items-center justify-center gap-2.5 transition-all duration-200 select-none ${
              isConfirmed 
                ? 'bg-dynamic-pink-glass border border-white/25 text-white shadow-[0_12px_28px_-6px_rgba(166, 96, 86, 0.32),_inset_0_2px_4px_rgba(255,255,255,0.4)] active:scale-[0.98] cursor-pointer' 
                : 'bg-light-glass border border-white/40 text-[var(--nb-charcoal)]/30 cursor-not-allowed opacity-50 shadow-[inset_0_1.5px_3px_rgba(255,255,255,0.9)]'
            }`}
          >
            <span>Continue</span>
            <ArrowRight className="w-4 h-4" />
          </button>

          {/* Collapsible FAQ selection drawer */}
          <div className="space-y-1.5">
            <button
              onClick={() => setShowFaq(!showFaq)}
              className="w-full bg-light-glass border border-white/45 rounded-full px-6 py-3.5 flex items-center justify-between text-left font-syne font-bold text-[16px] tracking-wide text-[var(--nb-charcoal)] shadow-[0_12px_28px_-6px_rgba(44,44,42,0.12),_inset_0_2px_4px_rgba(255,255,255,0.9)] transition-all active:scale-[0.98] cursor-pointer"
            >
              <div className="flex items-center gap-2.5">
                <HelpCircle className="w-4 h-4 text-dynamic-pink shrink-0" />
                <span>Why is this required?</span>
              </div>
              <ChevronRight className={`w-4 h-4 text-[var(--nb-charcoal)]/50 transition-transform shrink-0 ${showFaq ? 'rotate-90' : ''}`} />
            </button>

            {/* FAQ Box */}
            {showFaq && (
              <div className="animate-fade-in p-4 bg-light-glass border border-white/40 rounded-[20px] text-[11px] font-bold text-[var(--nb-charcoal)]/60 leading-relaxed text-left space-y-1 shadow-[0_8px_20px_-4px_rgba(44,44,42,0.06),_inset_0_1.5px_3px_rgba(255,255,255,0.95)]">
                <p>
                  You must be 18 years or older to use NoteBox. It may include private notes, receipts, and emotionally sensitive context.
                </p>
              </div>
            )}
          </div>

        </div>

      </div>

      {/* Terms Footer text */}
      <div className="text-center select-none shrink-0 pt-2 pb-2">
        <p className="text-[10px] text-[var(--nb-secondary)] font-medium leading-relaxed px-4">
          By continuing, you agree to our{' '}
          <a href="https://notebox.app/terms" target="_blank" rel="noopener noreferrer" className="underline text-[var(--nb-rose-gold)]">
            Terms of Service
          </a>{' '}
          and{' '}
          <a href="https://notebox.app/privacy" target="_blank" rel="noopener noreferrer" className="underline text-[var(--nb-rose-gold)]">
            Privacy Policy
          </a>.
        </p>
      </div>

    </AppScreen>
  );
};
