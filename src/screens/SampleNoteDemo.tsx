import React, { useEffect, useState } from 'react';
import { AppScreen } from '../components/AppScreen';
import { Sparkles, ChevronRight } from 'lucide-react';
import { OnboardingFeatureHighlight } from '../components/OnboardingFeatureHighlight';

interface SampleNoteDemoProps {
  onContinue: () => void;
  onBack: () => void;
}

export const SampleNoteDemo: React.FC<SampleNoteDemoProps> = ({ onContinue, onBack }) => {
  const [animateState, setAnimateState] = useState(0);
  const [showPopup, setShowPopup] = useState(true);

  useEffect(() => {
    // Stage 1: Card slides in
    const t1 = setTimeout(() => setAnimateState(1), 300);
    // Stage 2: Saved Toast appears
    const t2 = setTimeout(() => setAnimateState(2), 1000);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, []);

  return (
    <AppScreen screenName="sampleNoteDemo" className="animate-fade-in bg-[#F8F5F2]">
      <div className="flex-1 flex flex-col justify-between p-4 sm:p-5 relative overflow-y-auto min-h-0">
        {/* Soft custom Satin Velvet radial glow overlay (Option 9) */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden select-none">
          <div 
            className="absolute top-[-5%] left-[-15%] w-[90%] h-[75%] rounded-full opacity-[0.5] blur-[110px]"
            style={{
              background: 'radial-gradient(circle, #FFFFFF 0%, #F5F1EC 55%, #EFE9E2 100%)'
            }}
          />
          <div 
            className="absolute bottom-[-10%] right-[-10%] w-[85%] h-[70%] rounded-full opacity-[0.4] blur-[90px]"
            style={{
              background: 'radial-gradient(circle, #FFFFFF 0%, #FAF6F0 60%, #E9DEC3 100%)'
            }}
          />
        </div>

        {/* Step Indicator */}
        <div className="relative z-10 flex items-center justify-between select-none pt-2">
          <button onClick={onBack} className="text-[10px] font-black uppercase tracking-widest text-[#6F6763] hover:text-[#2E2A28] transition-colors">
            Back
          </button>
          <span className="text-[10px] font-black uppercase tracking-widest text-[#6F6763]/70">
            Demo: Step 2 of 7
          </span>
          <div className="w-8 h-8 opacity-0" />
        </div>

        {/* Core Demo Area */}
        <div className="flex-1 flex flex-col justify-center max-w-sm mx-auto w-full space-y-3.5 my-auto">
          <div className="space-y-1 text-center">
            <span className="text-[10px] font-black uppercase tracking-widest text-[#B76E79] block">
              First, save the moment
            </span>
            <h2 
              style={{ fontFamily: '"Cormorant Garamond", "Playfair Display", Georgia, serif', fontWeight: 600 }}
              className="text-3xl text-[#2E2A28] tracking-tight leading-none"
            >
              First, save the moment.
            </h2>
            <p className="text-[12px] text-[#6F6763] font-medium leading-relaxed px-1">
              The Note keeps what happened before the details get blurry.
            </p>
          </div>

          {/* Onboarding Feature Highlight Popup */}
          <OnboardingFeatureHighlight
            stepNumber={2}
            totalSteps={7}
            featureTitle="Timestamped Notes"
            featureBadge="Core Recording"
            description="Notes preserve exact thoughts and conversations. Tap 'Add the context' to attach text screenshots, receipts, and people to this note."
            actionLabel="Add the context"
            onAction={onContinue}
            isOpen={showPopup}
            onClose={() => setShowPopup(false)}
            highlightTargetText="Tap 'Add the context' below or above to attach evidence"
          />

          {/* Compact Box Header context */}
          <div className="bg-white/40 backdrop-blur-md border border-[#E9C8C2]/45 rounded-2xl p-3.5 flex items-center justify-between shadow-sm relative z-10">
            <div className="flex flex-col">
              <span className="text-[8px] font-black uppercase tracking-wider text-[#6F6763]/50">Box Context</span>
              <span className="text-sm font-extrabold text-[#2E2A28]">Birthday Dinner</span>
            </div>
            <div className="text-[9px] font-black text-[#6F6763] uppercase bg-[#E9C8C2]/20 px-2.5 py-0.5 rounded-full">
              {animateState >= 1 ? '1 Note' : '0 Notes'}
            </div>
          </div>

          {/* Sliding Note Card */}
          <div 
            className={`bg-white/50 backdrop-blur-md border border-[#E9C8C2]/60 rounded-[24px] p-5 shadow-[0_12px_24px_-4px_rgba(111,103,99,0.04),_0_0_1px_rgba(255,255,255,1),_inset_0_1px_1px_rgba(255,255,255,0.8)] transition-all duration-700 transform relative ${
              animateState >= 1 ? 'opacity-100 translate-y-0 scale-100' : 'opacity-0 translate-y-8 scale-95'
            }`}
          >
            <div className="flex items-center justify-between text-[9px] font-black text-[#6F6763]/70 uppercase tracking-widest pb-3 border-b border-[#D8CEC7]/35">
              <span>Saved Note</span>
              <span>Saturday 5:12 PM</span>
            </div>
            <p className="text-[13.5px] text-[#2E2A28] leading-relaxed font-semibold mt-3 italic">
              "Maya said I was making the dinner complicated when I asked what time we were meeting. But I had already asked twice, booked the reservation, and paid the deposit."
            </p>
          </div>

          {/* Animated Success Message */}
          <div 
            className={`transition-all duration-500 flex items-center justify-center gap-2 bg-[#C7D4C5]/40 text-[#2E2A28] border border-[#C7D4C5]/80 py-2.5 px-4 rounded-xl text-[10px] font-black uppercase tracking-wider ${
              animateState >= 2 ? 'opacity-100 scale-100 translate-y-0' : 'opacity-0 scale-95 translate-y-2 pointer-events-none'
            }`}
          >
            <span>Note Saved to Box</span>
          </div>
        </div>

        {/* Progress dots & CTA */}
        <div className="space-y-4 max-w-[260px] mx-auto w-full pb-3">
          {/* Progress Indicator Dots */}
          <div className="flex justify-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-[#D8CEC7]" />
            <span className="w-2.5 h-1.5 rounded-full bg-[#D98D78] transition-all" />
            <span className="w-1.5 h-1.5 rounded-full bg-[#D8CEC7]" />
            <span className="w-1.5 h-1.5 rounded-full bg-[#D8CEC7]" />
            <span className="w-1.5 h-1.5 rounded-full bg-[#D8CEC7]" />
            <span className="w-1.5 h-1.5 rounded-full bg-[#D8CEC7]" />
            <span className="w-1.5 h-1.5 rounded-full bg-[#D8CEC7]" />
          </div>

          <button
            id="btn-sample-note-continue"
            type="button"
            onClick={onContinue}
            className="w-full py-4 text-xs font-black uppercase tracking-widest text-white bg-[#D98D78] hover:bg-[#C97D68] active:bg-[#B76E79] transition-all rounded-full shadow-[0_12px_28px_-6px_rgba(184,168,149,0.32),_inset_0_2px_4px_rgba(255,255,255,0.4)] active:scale-[0.98] cursor-pointer flex items-center justify-center gap-1.5 touch-manipulation min-h-[48px]"
          >
            <span>Add the context</span>
          </button>
        </div>
      </div>
    </AppScreen>
  );
};
