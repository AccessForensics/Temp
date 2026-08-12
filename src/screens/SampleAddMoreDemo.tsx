import React, { useEffect, useState } from 'react';
import { AppScreen } from '../components/AppScreen';
import { CornerDownRight, ChevronRight } from 'lucide-react';
import { OnboardingFeatureHighlight } from '../components/OnboardingFeatureHighlight';

interface SampleAddMoreDemoProps {
  onContinue: () => void;
  onBack: () => void;
}

export const SampleAddMoreDemo: React.FC<SampleAddMoreDemoProps> = ({ onContinue, onBack }) => {
  const [showBlock, setShowBlock] = useState(false);
  const [showPopup, setShowPopup] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setShowBlock(true), 600);
    return () => clearTimeout(timer);
  }, []);

  return (
    <AppScreen screenName="sampleAddMoreDemo" className="animate-fade-in bg-[#F8F5F2]">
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
            Demo: Step 6 of 7
          </span>
          <div className="w-8 h-8 opacity-0" />
        </div>

        {/* Core Demo Area */}
        <div className="flex-1 flex flex-col justify-center max-w-sm mx-auto w-full space-y-3.5 my-auto">
          <div className="space-y-1 text-center">
            <span className="text-[10px] font-black uppercase tracking-widest text-[#B76E79] block">
              Add context later
            </span>
            <h2 
              style={{ fontFamily: '"Cormorant Garamond", "Playfair Display", Georgia, serif', fontWeight: 600 }}
              className="text-3xl text-[#2E2A28] tracking-tight leading-none"
            >
              Add context later without rewriting the original.
            </h2>
            <p className="text-[12px] text-[#6F6763] font-medium leading-relaxed px-1">
              Add more keeps the first Note intact while letting the story continue.
            </p>
          </div>

          {/* Onboarding Feature Highlight Popup */}
          <OnboardingFeatureHighlight
            stepNumber={6}
            totalSteps={7}
            featureTitle="Add More Blocks"
            featureBadge="Append Follow-ups"
            description="Append new updates, texts, or developments over time without altering or overwriting your original timestamped note."
            actionLabel="See Perspectives"
            onAction={onContinue}
            isOpen={showPopup}
            onClose={() => setShowPopup(false)}
            highlightTargetText="New update block added. Tap 'See Perspectives' to analyze!"
          />

          {/* Note & Add More Block Stack */}
          <div className="space-y-2">
            
            {/* Original Note Card */}
            <div className="bg-white/50 backdrop-blur-md border border-[#E9C8C2]/60 rounded-3xl p-5 shadow-[0_12px_24px_-4px_rgba(111,103,99,0.04),_0_0_1px_rgba(255,255,255,1),_inset_0_1px_1px_rgba(255,255,255,0.8)] relative z-10">
              <div className="flex items-center justify-between text-[8px] font-black text-[#6F6763]/60 uppercase tracking-widest pb-2.5 border-b border-[#E9C8C2]/25 mb-2.5">
                <span>Original Note</span>
                <span>Saturday, 5:12 PM</span>
              </div>
              <p className="text-[12px] text-[#2E2A28] font-bold italic leading-relaxed">
                "Maya said I was making the dinner complicated when I asked what time we were meeting..."
              </p>
            </div>

            {/* Connecting visual & Add More Block */}
            <div 
              className={`transition-all duration-700 transform flex gap-2 relative z-10 ${
                showBlock ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-2'
              }`}
            >
              <div className="pl-3 pt-2 text-[#B76E79]">
                <CornerDownRight className="w-4 h-4 stroke-[2.5]" />
              </div>
              
              <div className="flex-1 bg-white/40 backdrop-blur-md border border-[#E9C8C2]/45 rounded-2xl p-4 shadow-sm">
                <div className="flex items-center justify-between text-[8px] font-black text-[#B76E79] uppercase tracking-widest pb-1.5 border-b border-[#D8CEC7]/20 mb-2">
                  <span>Add More block</span>
                  <span>Saturday, 6:45 PM</span>
                </div>
                <p className="text-[11.5px] text-[#2E2A28] font-semibold leading-relaxed">
                  "Jess texted later that she also never got the final time."
                </p>
                <div className="mt-2.5 flex gap-1 items-center">
                  <span className="text-[8px] bg-white border border-[#D8CEC7]/40 text-[#6F6763] px-2 py-0.5 rounded-full font-bold">
                    Jess
                  </span>
                </div>
              </div>
            </div>

          </div>
        </div>

        {/* Progress dots & CTA */}
        <div className="space-y-4 max-w-[260px] mx-auto w-full pb-3">
          {/* Progress Indicator Dots */}
          <div className="flex justify-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-[#D8CEC7]" />
            <span className="w-1.5 h-1.5 rounded-full bg-[#D8CEC7]" />
            <span className="w-1.5 h-1.5 rounded-full bg-[#D8CEC7]" />
            <span className="w-1.5 h-1.5 rounded-full bg-[#D8CEC7]" />
            <span className="w-1.5 h-1.5 rounded-full bg-[#D8CEC7]" />
            <span className="w-2.5 h-1.5 rounded-full bg-[#D98D78] transition-all" />
            <span className="w-1.5 h-1.5 rounded-full bg-[#D8CEC7]" />
          </div>

          <button
            id="btn-sample-add-more-continue"
            type="button"
            onClick={onContinue}
            className="w-full py-4 text-xs font-black uppercase tracking-widest text-white bg-[#D98D78] hover:bg-[#C97D68] active:bg-[#B76E79] transition-all rounded-full shadow-[0_12px_28px_-6px_rgba(184,168,149,0.32),_inset_0_2px_4px_rgba(255,255,255,0.4)] active:scale-[0.98] cursor-pointer flex items-center justify-center gap-1.5 touch-manipulation min-h-[48px]"
          >
            <span>See the perspectives</span>
          </button>
        </div>
      </div>
    </AppScreen>
  );
};
