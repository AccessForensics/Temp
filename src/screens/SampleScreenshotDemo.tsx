import React, { useEffect, useState } from 'react';
import { AppScreen } from '../components/AppScreen';
import { Paperclip, Plus } from 'lucide-react';
import { OnboardingFeatureHighlight } from '../components/OnboardingFeatureHighlight';

interface SampleScreenshotDemoProps {
  onContinue: () => void;
  onBack: () => void;
}

export const SampleScreenshotDemo: React.FC<SampleScreenshotDemoProps> = ({ onContinue, onBack }) => {
  const [attached, setAttached] = useState(false);
  const [showPopup, setShowPopup] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setAttached(true), 600);
    return () => clearTimeout(timer);
  }, []);

  return (
    <AppScreen screenName="sampleScreenshotDemo" className="animate-fade-in bg-[#F8F5F2]">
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
            className="text-[10px] font-black uppercase tracking-widest text-[#6F6763] hover:text-[#2D3139] transition-colors p-2 touch-manipulation cursor-pointer"
          >
            Back
          </button>
          <span className="text-[10px] font-black uppercase tracking-widest text-[#6F6763]/70">
            Demo: Step 3 of 7
          </span>
          <div className="w-8 h-8 opacity-0" />
        </div>

        {/* Core Demo Area */}
        <div className="relative z-10 flex-1 flex flex-col justify-center max-w-sm mx-auto w-full space-y-3.5 my-auto">
          <div className="space-y-1 text-center">
            <span className="text-[10px] font-black uppercase tracking-widest text-[#B76E79] block">
              Then attach what was said
            </span>
            <h2 
              style={{ fontFamily: '"Cormorant Garamond", "Playfair Display", Georgia, serif', fontWeight: 600 }}
              className="text-3xl text-[#2E2A28] tracking-tight leading-none"
            >
              Then attach what was said.
            </h2>
            <p className="text-[12px] text-[#6F6763] font-medium leading-relaxed px-1">
              The screenshot keeps the exact words with the Note.
            </p>
          </div>

          {/* Onboarding Feature Highlight Popup */}
          <OnboardingFeatureHighlight
            stepNumber={3}
            totalSteps={7}
            featureTitle="Screenshot Verification"
            featureBadge="Visual Proof"
            description="Attach text message threads or emails so exact words, timestamps, and quotes remain verifiable alongside your note."
            actionLabel="Add Receipt"
            onAction={onContinue}
            isOpen={showPopup}
            onClose={() => setShowPopup(false)}
            highlightTargetText="Text thread attached. Tap 'Add Receipt' next!"
          />

          {/* Screenshot Card Simulation - Option 5 Alabaster Sleek Minimalist Glass */}
          <div className="space-y-2">
            <div className="flex justify-between items-center text-[8px] font-black text-[#6F6763]/70 uppercase tracking-widest px-1">
              <span>Receipt Context: Text Thread</span>
              <span className="text-[#B76E79]">{attached ? '1 Receipt' : 'No receipts'}</span>
            </div>

            {/* Chat Container - Satin Frost Glass */}
            <div 
              className={`bg-white/50 backdrop-blur-md border border-[#E9C8C2]/60 rounded-3xl p-4 shadow-[0_12px_24px_-4px_rgba(111,103,99,0.04),_0_0_1px_rgba(255,255,255,1),_inset_0_1px_1px_rgba(255,255,255,0.8)] transition-all duration-700 transform ${
                attached ? 'border-[#B76E79]/50 scale-100 ring-4 ring-[#B76E79]/5' : 'scale-[0.98] opacity-80'
              }`}
            >
              {/* Chat bubble stream */}
              <div className="space-y-3 font-sans">
                {/* Outgoing Bubble */}
                <div className="flex flex-col items-end">
                  <span className="text-[7px] font-bold text-[#6F6763]/50 mr-2 mb-0.5">YOU</span>
                  <div className="bg-dynamic-pink text-white text-[11px] font-medium py-2 px-3.5 rounded-2xl rounded-tr-sm max-w-[85%] leading-normal shadow-[0_4px_10px_rgba(166,96,86,0.15)]">
                    Can you confirm what time we are meeting Saturday?
                  </div>
                </div>

                {/* Incoming Bubble */}
                <div className="flex flex-col items-start">
                  <span className="text-[7px] font-black text-[#B76E79] ml-2 mb-0.5">MAYA</span>
                  <div className="bg-[#FBF8F5]/90 border border-[#D8CEC7]/40 text-[#2E2A28] text-[11px] font-semibold py-2 px-3.5 rounded-2xl rounded-tl-sm max-w-[85%] leading-normal shadow-[0_1px_2px_rgba(0,0,0,0.01)]">
                    I’ll let you know tomorrow.
                  </div>
                </div>

                {/* Outgoing Bubble */}
                <div className="flex flex-col items-end">
                  <div className="bg-dynamic-pink text-white text-[11px] font-medium py-2 px-3.5 rounded-2xl rounded-tr-sm max-w-[85%] leading-normal shadow-[0_4px_10px_rgba(166,96,86,0.15)]">
                    Checking again before I book it.
                  </div>
                </div>

                {/* Incoming Bubble */}
                <div className="flex flex-col items-start">
                  <div className="bg-[#FBF8F5]/90 border border-[#D8CEC7]/40 text-[#2E2A28] text-[11px] font-semibold py-2 px-3.5 rounded-2xl rounded-tl-sm max-w-[85%] leading-normal shadow-[0_1px_2px_rgba(0,0,0,0.01)]">
                    Why are you making this complicated?
                  </div>
                </div>
              </div>
            </div>

            {/* Receipt pill indicator */}
            <div className="flex justify-center">
              <div 
                className={`transition-all duration-500 flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[9px] font-black uppercase tracking-wider ${
                  attached 
                    ? 'bg-[#B76E79]/15 text-[#B76E79] border border-[#B76E79]/25 backdrop-blur-sm shadow-sm' 
                    : 'bg-[#E9C8C2]/20 text-[#B76E79] border border-transparent'
                }`}
              >
                <span>{attached ? 'Screenshot Attached' : 'Attaching Screenshot...'}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Progress dots & CTA */}
        <div className="relative z-10 space-y-4 max-w-[260px] mx-auto w-full pb-3">
          {/* Progress Indicator Dots */}
          <div className="flex justify-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-[#D8CEC7]/70" />
            <span className="w-1.5 h-1.5 rounded-full bg-[#D8CEC7]/70" />
            <span className="w-2.5 h-1.5 rounded-full bg-[#D98D78] transition-all" />
            <span className="w-1.5 h-1.5 rounded-full bg-[#D8CEC7]/70" />
            <span className="w-1.5 h-1.5 rounded-full bg-[#D8CEC7]/70" />
            <span className="w-1.5 h-1.5 rounded-full bg-[#D8CEC7]/70" />
            <span className="w-1.5 h-1.5 rounded-full bg-[#D8CEC7]/70" />
          </div>

          <button
            id="btn-sample-screenshot-continue"
            type="button"
            onClick={onContinue}
            className="w-full py-4 text-xs font-black uppercase tracking-widest text-white bg-[#D98D78] hover:bg-[#C97D68] active:bg-[#B76E79] transition-all rounded-full shadow-[0_12px_28px_-6px_rgba(184,168,149,0.32),_inset_0_2px_4px_rgba(255,255,255,0.4)] active:scale-[0.98] cursor-pointer flex items-center justify-center gap-1.5 touch-manipulation min-h-[48px]"
          >
            <span>Add receipt</span>
          </button>
        </div>
      </div>
    </AppScreen>
  );
};
