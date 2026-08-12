import React, { useEffect, useState } from 'react';
import { AppScreen } from '../components/AppScreen';
import { Users, Plus, ChevronRight } from 'lucide-react';
import { OnboardingFeatureHighlight } from '../components/OnboardingFeatureHighlight';

interface SamplePeopleDemoProps {
  onContinue: () => void;
  onBack: () => void;
}

export const SamplePeopleDemo: React.FC<SamplePeopleDemoProps> = ({ onContinue, onBack }) => {
  const [peopleTags, setPeopleTags] = useState<string[]>([]);
  const [showPopup, setShowPopup] = useState(true);

  useEffect(() => {
    // Add Maya
    const t1 = setTimeout(() => setPeopleTags(['Maya']), 400);
    // Add Jess
    const t2 = setTimeout(() => setPeopleTags(['Maya', 'Jess']), 1000);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, []);

  return (
    <AppScreen screenName="samplePeopleDemo" className="animate-fade-in bg-[#F8F5F2]">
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
            Demo: Step 5 of 7
          </span>
          <div className="w-8 h-8 opacity-0" />
        </div>

        {/* Core Demo Area */}
        <div className="flex-1 flex flex-col justify-center max-w-sm mx-auto w-full space-y-3.5 my-auto">
          <div className="space-y-1 text-center">
            <span className="text-[10px] font-black uppercase tracking-widest text-[#B76E79] block">
              Tag the people involved
            </span>
            <h2 
              style={{ fontFamily: '"Cormorant Garamond", "Playfair Display", Georgia, serif', fontWeight: 600 }}
              className="text-3xl text-[#2E2A28] tracking-tight leading-none"
            >
              Tag the people involved.
            </h2>
            <p className="text-[12px] text-[#6F6763] font-medium leading-relaxed px-1">
              People tags help connect context across Notes and Boxes later.
            </p>
          </div>

          {/* Onboarding Feature Highlight Popup */}
          <OnboardingFeatureHighlight
            stepNumber={5}
            totalSteps={7}
            featureTitle="People Connections"
            featureBadge="Relationships"
            description="Tag individuals involved (e.g. Maya & Jess) to cross-reference conversations and see relational patterns over time."
            actionLabel="Add More"
            onAction={onContinue}
            isOpen={showPopup}
            onClose={() => setShowPopup(false)}
            highlightTargetText="Tagged Maya & Jess. Tap 'Add More' to see follow-up blocks!"
          />

          {/* People list container */}
          <div className="bg-white/50 backdrop-blur-md border border-[#E9C8C2]/60 rounded-3xl p-5 shadow-[0_12px_24px_-4px_rgba(111,103,99,0.04),_0_0_1px_rgba(255,255,255,1),_inset_0_1px_1px_rgba(255,255,255,0.8)] space-y-4 relative z-10">
            <div className="flex items-center gap-2 text-[10px] font-black text-[#6F6763] uppercase tracking-widest pb-3 border-b border-[#D8CEC7]/30">
              <Users className="w-4 h-4 text-[#B76E79]" />
              <span>People in this Note</span>
            </div>

            {/* Tags area */}
            <div className="flex flex-wrap gap-2.5 min-h-[48px] items-center">
              {peopleTags.map((name, i) => (
                <div 
                  key={name}
                  className="bg-[#FBF8F5] border border-[#2E2A28]/12 px-3.5 py-1.5 rounded-full flex items-center gap-1.5 font-bold text-xs text-[#2E2A28] animate-scale-up"
                >
                  <span className="w-2 h-2 rounded-full bg-[#D98D78]" />
                  <span>{name}</span>
                </div>
              ))}
              
              <div className="border border-dashed border-[#E9C8C2] px-3.5 py-1.5 rounded-full flex items-center gap-1 font-bold text-xs text-[#B76E79] bg-transparent">
                <Plus className="w-3 h-3" />
                <span>Tag Person</span>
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
            <span className="w-2.5 h-1.5 rounded-full bg-[#D98D78] transition-all" />
            <span className="w-1.5 h-1.5 rounded-full bg-[#D8CEC7]" />
            <span className="w-1.5 h-1.5 rounded-full bg-[#D8CEC7]" />
          </div>

          <button
            id="btn-sample-people-continue"
            type="button"
            onClick={onContinue}
            className="w-full py-4 text-xs font-black uppercase tracking-widest text-white bg-[#D98D78] hover:bg-[#C97D68] active:bg-[#B76E79] transition-all rounded-full shadow-[0_12px_28px_-6px_rgba(184,168,149,0.32),_inset_0_2px_4px_rgba(255,255,255,0.4)] active:scale-[0.98] cursor-pointer flex items-center justify-center gap-1.5 touch-manipulation min-h-[48px]"
          >
            <span>Add more</span>
          </button>
        </div>
      </div>
    </AppScreen>
  );
};
