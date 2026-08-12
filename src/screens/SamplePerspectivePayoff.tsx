import React, { useState } from 'react';
import { AppScreen } from '../components/AppScreen';
import { OnboardingFeatureHighlight } from '../components/OnboardingFeatureHighlight';

interface SamplePerspectivePayoffProps {
  onSelectPath: (path: 'sample' | 'real' | null) => void;
  onBack: () => void;
}

export const SamplePerspectivePayoff: React.FC<SamplePerspectivePayoffProps> = ({ onSelectPath, onBack }) => {
  const [activeModal, setActiveModal] = useState<'aligned' | 'objective' | 'unfiltered' | null>(null);
  const [showPopup, setShowPopup] = useState(true);

  const perspectivesContent = {
    aligned: {
      title: "Aligned",
      subtitle: "Feel understood, right now.",
      color: "bg-[#E9C8C2]/15 border-[#E9C8C2]/45",
      fullText: "You were not being difficult. You were trying to get basic information after already doing the organizing. It makes sense that Maya’s response bothered you, because the screenshot and receipt show you were carrying the logistics, not creating the problem."
    },
    objective: {
      title: "Objective",
      subtitle: "Outside perspective.",
      color: "bg-[#E9C8C2]/15 border-[#E9C8C2]/45",
      fullText: "A fair outside read is that Maya may have felt pressured or annoyed in the moment, especially if she did not realize you had already handled the reservation and deposit. But the saved context still matters: your question was practical, repeated because it had not been answered, and tied to an actual plan you were managing."
    },
    unfiltered: {
      title: "Unfiltered",
      subtitle: "No holding back.",
      color: "bg-[#D98D78]/10 border-[#D98D78]/25",
      fullText: "No, this is not you “making it complicated.” This is you doing the invisible work, then getting blamed for asking for the information required to finish the work. The screenshot is the whole point, because without it, she gets to make you sound dramatic. With it, the context is sitting right there."
    }
  };

  return (
    <AppScreen screenName="samplePerspectivePayoff" className="animate-fade-in flex flex-col h-full bg-[#F8F5F2]">
      {/* Background Soft Glow */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden select-none z-0">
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

      {/* Step Indicator Header */}
      <div className="relative z-10 flex items-center justify-between px-4 pt-3 pb-2 shrink-0 border-b border-[#E9C8C2]/25 bg-[#F8F5F2]/80 backdrop-blur-sm">
        <button 
          type="button"
          onClick={onBack} 
          className="text-[10px] font-black uppercase tracking-widest text-[#6F6763] hover:text-[#2E2A28] transition-colors p-2 touch-manipulation cursor-pointer"
        >
          Back
        </button>
        <span className="text-[10px] font-black uppercase tracking-widest text-[#6F6763]/70">
          Demo: Step 7 of 7
        </span>
        <div className="w-8 h-8 opacity-0" />
      </div>

      {/* Scrollable Content Body */}
      <div className="relative z-10 flex-1 overflow-y-auto px-4 py-4 space-y-4 max-w-sm mx-auto w-full text-left min-h-0">
        <div className="space-y-1 text-center">
          <span className="text-[10px] font-black uppercase tracking-widest text-[#B76E79] block">
            Perspective Payoff
          </span>
          <h2 
            style={{ fontFamily: '"Cormorant Garamond", "Playfair Display", Georgia, serif', fontWeight: 600 }}
            className="text-2.5xl sm:text-3xl text-[#2E2A28] tracking-tight leading-none"
          >
            One note. Three ways to see it.
          </h2>
          <p className="text-[12px] text-[#6F6763] font-medium leading-relaxed px-1">
            The same saved context can be viewed through different lenses. Tap any card to open the perspective readout.
          </p>
        </div>

        {/* Onboarding Feature Highlight Popup */}
        <OnboardingFeatureHighlight
          stepNumber={7}
          totalSteps={7}
          featureTitle="Multi-Lens AI Perspectives"
          featureBadge="Perspective Analysis"
          description="View your saved note and context through Aligned (empathic), Objective (balanced), and Unfiltered (direct) AI perspectives."
          actionLabel="Start NoteBox"
          onAction={() => onSelectPath('sample')}
          isOpen={showPopup}
          onClose={() => setShowPopup(false)}
          highlightTargetText="Tap any card to read perspectives or tap 'Start NoteBox' below"
        />

        {/* Three Cards Shown Together */}
        <div className="space-y-3 pb-2">
          
          {/* Aligned Card */}
          <div 
            onClick={() => setActiveModal('aligned')}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setActiveModal('aligned'); } }}
            className="w-full text-left bg-white/80 backdrop-blur-md border border-[#E9C8C2]/60 p-4 rounded-[20px] shadow-[0_8px_20px_-4px_rgba(111,103,99,0.06),_0_0_1px_rgba(255,255,255,1),_inset_0_1px_1px_rgba(255,255,255,0.8)] hover:bg-white transition-all active:scale-[0.99] group cursor-pointer touch-manipulation space-y-2"
          >
            <div className="flex items-center justify-between">
              <div>
                <span className="text-xs font-black text-[#B76E79] uppercase tracking-wider block">Aligned</span>
                <span className="text-[10px] text-[#6F6763] font-bold block mt-0.5">{perspectivesContent.aligned.subtitle}</span>
              </div>
              <span className="text-[9px] font-black uppercase tracking-wider text-[#6F6763]/60 transition-all shrink-0 ml-2">Read Full →</span>
            </div>
            <p className="text-[11px] text-[#2E2A28] font-medium leading-relaxed bg-[#FBF8F5] p-3 rounded-xl border border-[#E9C8C2]/40 italic line-clamp-2">
              "{perspectivesContent.aligned.fullText}"
            </p>
          </div>

          {/* Objective Card */}
          <div 
            onClick={() => setActiveModal('objective')}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setActiveModal('objective'); } }}
            className="w-full text-left bg-white/80 backdrop-blur-md border border-[#E9C8C2]/60 p-4 rounded-[20px] shadow-[0_8px_20px_-4px_rgba(111,103,99,0.06),_0_0_1px_rgba(255,255,255,1),_inset_0_1px_1px_rgba(255,255,255,0.8)] hover:bg-white transition-all active:scale-[0.99] group cursor-pointer touch-manipulation space-y-2"
          >
            <div className="flex items-center justify-between">
              <div>
                <span className="text-xs font-black text-[#B76E79] uppercase tracking-wider block">Objective</span>
                <span className="text-[10px] text-[#B76E79]/80 font-bold block mt-0.5">{perspectivesContent.objective.subtitle}</span>
              </div>
              <span className="text-[9px] font-black uppercase tracking-wider text-[#B76E79]/60 transition-all shrink-0 ml-2">Read Full →</span>
            </div>
            <p className="text-[11px] text-[#2E2A28] font-medium leading-relaxed bg-[#FBF8F5] p-3 rounded-xl border border-[#E9C8C2]/40 italic line-clamp-2">
              "{perspectivesContent.objective.fullText}"
            </p>
          </div>

          {/* Unfiltered Card */}
          <div 
            onClick={() => setActiveModal('unfiltered')}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setActiveModal('unfiltered'); } }}
            className="w-full text-left bg-white/80 backdrop-blur-md border border-[#D98D78]/35 p-4 rounded-[20px] shadow-[0_8px_20px_-4px_rgba(111,103,99,0.06),_0_0_1px_rgba(255,255,255,1),_inset_0_1px_1px_rgba(255,255,255,0.8)] hover:bg-white transition-all active:scale-[0.99] group cursor-pointer touch-manipulation space-y-2"
          >
            <div className="flex items-center justify-between">
              <div>
                <span className="text-xs font-black text-[#D98D78] uppercase tracking-wider block">Unfiltered</span>
                <span className="text-[10px] text-[#B76E79] font-bold block mt-0.5">{perspectivesContent.unfiltered.subtitle}</span>
              </div>
              <span className="text-[9px] font-black uppercase tracking-wider text-[#B76E79]/60 transition-all shrink-0 ml-2">Read Full →</span>
            </div>
            <p className="text-[11px] text-[#2E2A28] font-medium leading-relaxed bg-[#FBF8F5] p-3 rounded-xl border border-[#D98D78]/25 italic line-clamp-2">
              "{perspectivesContent.unfiltered.fullText}"
            </p>
          </div>

        </div>
      </div>

      {/* Sticky Bottom Action Tray */}
      <div className="relative z-20 shrink-0 border-t border-[#E9C8C2]/30 bg-[#F8F5F2]/95 backdrop-blur-md px-4 py-3.5 pb-6 space-y-2.5 max-w-sm mx-auto w-full shadow-[0_-6px_20px_rgba(44,44,42,0.05)]">
        <button
          id="btn-payoff-try-sample"
          type="button"
          onClick={() => onSelectPath('sample')}
          className="w-full py-3.5 text-xs font-black uppercase tracking-widest text-white bg-[#D98D78] hover:bg-[#C97D68] active:bg-[#B76E79] transition-all rounded-full shadow-[0_12px_28px_-6px_rgba(184,168,149,0.32),_inset_0_2px_4px_rgba(255,255,255,0.4)] active:scale-[0.98] cursor-pointer flex items-center justify-center gap-2 touch-manipulation min-h-[46px]"
        >
          Try with this sample Box
        </button>

        <button
          id="btn-payoff-create-real"
          type="button"
          onClick={() => onSelectPath('real')}
          className="w-full py-3.5 bg-white/90 backdrop-blur-md text-[#2E2A28] border border-white text-xs font-black uppercase tracking-widest rounded-full shadow-[0_12px_28px_-6px_rgba(44,44,42,0.12),_inset_0_2px_4px_rgba(255,255,255,0.9)] hover:bg-white transition-all active:scale-[0.98] cursor-pointer flex items-center justify-center gap-2 touch-manipulation min-h-[46px]"
        >
          Create my own Box
        </button>

        <button
          type="button"
          onClick={() => onSelectPath(null)}
          className="w-full py-2 text-center text-[10px] font-bold uppercase tracking-wider text-[#6F6763] hover:text-[#2E2A28] active:text-[#B76E79] transition-all cursor-pointer touch-manipulation block"
        >
          Sign in first
        </button>
      </div>

        {/* Expanded Perspective Modal */}
        {activeModal && (
          <div 
            className="fixed inset-0 bg-black/45 backdrop-blur-sm z-50 flex items-end sm:items-center justify-center p-4 animate-fade-in"
            onClick={() => setActiveModal(null)}
          >
            <div 
              className="w-full max-w-sm bg-[#FBF8F5] border border-[#D8CEC7]/70 rounded-t-[32px] sm:rounded-[32px] p-6 space-y-4 shadow-2xl text-left animate-scale-up"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between pb-2.5 border-b border-[#D8CEC7]/30">
                <div>
                  <h3 className="text-sm font-black text-[#2E2A28] uppercase tracking-wider">
                    {perspectivesContent[activeModal].title} perspective
                  </h3>
                  <p className="text-[10px] text-[#6F6763] font-semibold">
                    {perspectivesContent[activeModal].subtitle}
                  </p>
                </div>
                
                <button 
                  onClick={() => setActiveModal(null)}
                  className="px-2 py-1 text-xs font-bold text-[#6F6763] hover:text-[#2E2A28] transition-colors"
                >
                  ✕
                </button>
              </div>

              <div className="py-2.5">
                <p 
                  style={{ fontFamily: '"Cormorant Garamond", "Playfair Display", Georgia, serif' }}
                  className="text-lg text-[#2E2A28] leading-relaxed font-semibold italic"
                >
                  "{perspectivesContent[activeModal].fullText}"
                </p>
              </div>

              <div className="pt-2">
                <button
                  onClick={() => setActiveModal(null)}
                  className="w-full py-3 bg-[#6F6763] text-white text-[10px] font-black uppercase tracking-wider rounded-xl transition-all cursor-pointer text-center"
                >
                  Back to Demo
                </button>
              </div>
            </div>
          </div>
        )}
    </AppScreen>
  );
};
