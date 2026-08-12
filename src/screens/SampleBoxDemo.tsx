import React, { useEffect, useState } from 'react';
import { AppScreen } from '../components/AppScreen';
import { Calendar } from 'lucide-react';
import { OnboardingFeatureHighlight } from '../components/OnboardingFeatureHighlight';

interface SampleBoxDemoProps {
  onContinue: () => void;
  onBack: () => void;
}

export const SampleBoxDemo: React.FC<SampleBoxDemoProps> = ({ onContinue, onBack }) => {
  const [animateState, setAnimateState] = useState(0);
  const [showPopup, setShowPopup] = useState(true);

  useEffect(() => {
    // Stage 1: Card fades in
    const t1 = setTimeout(() => setAnimateState(1), 300);
    // Stage 2: Pill appears
    const t2 = setTimeout(() => setAnimateState(2), 800);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, []);

  return (
    <AppScreen screenName="sampleBoxDemo" className="animate-fade-in bg-[#F8F5F2]">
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
        <div className="relative z-10 flex items-center justify-between pt-2">
          <button 
            type="button"
            onClick={onBack} 
            className="text-[10px] font-black uppercase tracking-widest text-[#6F6763] hover:text-[#2E2A28] transition-colors p-2 touch-manipulation cursor-pointer"
          >
            Back
          </button>
          <span className="text-[10px] font-black uppercase tracking-widest text-[#6F6763]/70">
            Demo: Step 1 of 7
          </span>
          <div className="w-8 h-8 opacity-0" />
        </div>

        {/* Core Demo Area */}
        <div className="relative z-10 flex-1 flex flex-col justify-center max-w-sm mx-auto w-full space-y-4 my-auto">
          <div className="space-y-1.5 text-center">
            <span className="text-[10px] font-black uppercase tracking-widest text-[#B76E79] block">
              Everything together
            </span>
            <h2 
              style={{ fontFamily: '"Cormorant Garamond", "Playfair Display", Georgia, serif', fontWeight: 600 }}
              className="text-3xl text-[#2E2A28] tracking-tight leading-none"
            >
              A Box keeps the context in one place.
            </h2>
            <p className="text-[12.5px] text-[#6F6763] font-medium leading-relaxed px-1">
              Here is a sample Box, so you can see how NoteBox works before adding anything real.
            </p>
          </div>

          {/* Onboarding Feature Highlight Popup */}
          <OnboardingFeatureHighlight
            stepNumber={1}
            totalSteps={7}
            featureTitle="Private Boxes"
            featureBadge="Organization"
            description="Boxes act as private folders (e.g. 'Birthday Dinner') to keep all notes, screenshots, receipts, and tagged people together."
            actionLabel="See Next Feature"
            onAction={onContinue}
            isOpen={showPopup}
            onClose={() => setShowPopup(false)}
            highlightTargetText="Tap below or 'See Next Feature' to create a note"
          />

          {/* Interactive Box Card Simulation - Option 9 Satin Frost Glass */}
          <div 
            className={`bg-white/50 backdrop-blur-md border border-[#E9C8C2]/60 rounded-[28px] p-6 shadow-[0_12px_24px_-4px_rgba(111,103,99,0.04),_0_0_1px_rgba(255,255,255,1),_inset_0_1px_1px_rgba(255,255,255,0.8)] transition-all duration-700 transform ${
              animateState >= 1 ? 'opacity-100 translate-y-0 scale-100' : 'opacity-0 translate-y-4 scale-95'
            }`}
          >
            <div className="flex justify-between items-start">
              <div className="space-y-1">
                <span className="text-[9px] font-black uppercase tracking-widest text-[#B76E79] bg-[#E9C8C2]/20 px-2.5 py-0.5 rounded-full inline-block">
                  Personal
                </span>
                <h3 className="text-xl font-bold text-[#2E2A28] font-syne mt-1">
                  Birthday Dinner
                </h3>
              </div>
              
              <div 
                className={`transition-all duration-500 transform ${
                  animateState >= 2 ? 'opacity-100 scale-100' : 'opacity-0 scale-90'
                } bg-[#C7D4C5]/80 backdrop-blur-sm text-[#2E2A28] text-[8px] font-black uppercase tracking-widest px-2.5 py-1 rounded-full border border-white/50`}
              >
                Sample Box
              </div>
            </div>

            <div className="mt-8 pt-4 border-t border-[#EBE6E0]/50 flex justify-between items-center text-[10px] font-black uppercase tracking-widest text-[#6F6763]/80">
              <div className="flex items-center gap-1.5">
                <span>Just now</span>
              </div>
              <div>
                <span>0 Notes</span>
              </div>
            </div>
          </div>
        </div>

        {/* Progress dots & CTA */}
        <div className="relative z-10 space-y-4 max-w-[260px] mx-auto w-full pb-3 select-none">
          {/* Progress Indicator Dots */}
          <div className="flex justify-center gap-1.5">
            <span className="w-2.5 h-1.5 rounded-full bg-[#D98D78] transition-all" />
            <span className="w-1.5 h-1.5 rounded-full bg-[#D8CEC7]/70" />
            <span className="w-1.5 h-1.5 rounded-full bg-[#D8CEC7]/70" />
            <span className="w-1.5 h-1.5 rounded-full bg-[#D8CEC7]/70" />
            <span className="w-1.5 h-1.5 rounded-full bg-[#D8CEC7]/70" />
            <span className="w-1.5 h-1.5 rounded-full bg-[#D8CEC7]/70" />
            <span className="w-1.5 h-1.5 rounded-full bg-[#D8CEC7]/70" />
          </div>

          <button
            id="btn-sample-box-continue"
            type="button"
            onClick={onContinue}
            className="w-full py-4 text-xs font-black uppercase tracking-widest text-white bg-[#D98D78] hover:bg-[#C97D68] active:bg-[#B76E79] transition-all rounded-full shadow-[0_12px_28px_-6px_rgba(184,168,149,0.32),_inset_0_2px_4px_rgba(255,255,255,0.4)] active:scale-[0.98] cursor-pointer flex items-center justify-center gap-2 touch-manipulation min-h-[48px]"
          >
            Continue
          </button>
        </div>
      </div>
    </AppScreen>
  );
};
