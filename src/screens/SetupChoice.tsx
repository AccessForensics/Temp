import React from 'react';
import { AppScreen } from '../components/AppScreen';

interface SetupChoiceProps {
  onChooseSample: () => void;
  onChooseReal: () => void;
  onBack: () => void;
  onChooseSetup?: (path: 'new' | 'restore') => void;
}

export const SetupChoice: React.FC<SetupChoiceProps> = ({ onChooseSample, onChooseReal, onBack, onChooseSetup }) => {
  return (
    <AppScreen screenName="setupChoice" className="animate-fade-in bg-[#F8F5F2]">
      <div className="flex-1 flex flex-col justify-between p-6 relative overflow-hidden">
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

        {/* Header Bar */}
        <div className="relative z-10 flex items-center justify-between pt-2">
          <button 
            type="button"
            onClick={onBack} 
            className="text-[10px] font-black uppercase tracking-widest text-[#6F6763] hover:text-[#2E2A28] transition-colors p-2 touch-manipulation cursor-pointer"
          >
            Back
          </button>
          <span className="text-[10px] font-black uppercase tracking-widest text-[#6F6763]/70">
            Setup Choice
          </span>
          <div className="w-8 h-8 opacity-0" />
        </div>

        {/* Content Body */}
        <div className="relative z-10 flex-1 flex flex-col justify-center max-w-sm mx-auto w-full space-y-7 my-auto">
          <div className="space-y-1.5 text-center">
            <span className="text-[10px] font-black uppercase tracking-widest text-[#B76E79] block">
              Getting started
            </span>
            <h2 
              style={{ fontFamily: '"Cormorant Garamond", "Playfair Display", Georgia, serif', fontWeight: 600 }}
              className="text-3xl text-[#2E2A28] tracking-tight leading-none"
            >
              Start with a sample, or make it yours.
            </h2>
            <p className="text-[13px] text-[#6F6763] font-medium leading-relaxed px-2">
              You can try NoteBox with a disposable sample Box first. Nothing here has to be real.
            </p>
          </div>

          {/* Cards for path selection - Clean Typography Layout */}
          <div className="space-y-3.5">
            
            {/* Try with sample card */}
            <div
              id="btn-choose-sample-box"
              onClick={() => {
                onChooseSample();
                if (onChooseSetup) onChooseSetup('restore');
              }}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => { 
                if (e.key === 'Enter' || e.key === ' ') { 
                  e.preventDefault(); 
                  onChooseSample(); 
                  if (onChooseSetup) onChooseSetup('restore');
                } 
              }}
              className="w-full text-left bg-white/60 backdrop-blur-md border border-[#E9C8C2]/60 p-5 rounded-[22px] shadow-[0_12px_24px_-4px_rgba(111,103,99,0.04),_0_0_1px_rgba(255,255,255,1),_inset_0_1px_1px_rgba(255,255,255,0.8)] hover:bg-white/80 transition-all active:scale-[0.99] group cursor-pointer touch-manipulation space-y-1"
            >
              <div className="flex justify-between items-center">
                <span className="text-xs font-black text-[#2E2A28] uppercase tracking-wider">Try with a sample Box</span>
                <span className="text-[10px] font-bold text-[#B76E79] uppercase tracking-wider">Sample</span>
              </div>
              <span className="text-[11px] text-[#6F6763] font-medium leading-relaxed block pt-0.5">
                Use a prefilled Box to see how Notes, Receipts, People, and Perspectives work.
              </span>
            </div>

            {/* Create my own box card */}
            <div
              id="btn-choose-real-box"
              onClick={() => {
                onChooseReal();
                if (onChooseSetup) onChooseSetup('new');
              }}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => { 
                if (e.key === 'Enter' || e.key === ' ') { 
                  e.preventDefault(); 
                  onChooseReal(); 
                  if (onChooseSetup) onChooseSetup('new');
                } 
              }}
              className="w-full text-left bg-white/60 backdrop-blur-md border border-[#E9C8C2]/45 p-5 rounded-[22px] shadow-[0_12px_24px_-4px_rgba(111,103,99,0.04),_0_0_1px_rgba(255,255,255,1),_inset_0_1px_1px_rgba(255,255,255,0.8)] hover:bg-white/80 transition-all active:scale-[0.99] group cursor-pointer touch-manipulation space-y-1"
            >
              <div className="flex justify-between items-center">
                <span className="text-xs font-black text-[#2E2A28] uppercase tracking-wider">Create my own Box</span>
                <span className="text-[10px] font-bold text-[#6F6763] uppercase tracking-wider">New</span>
              </div>
              <span className="text-[11px] text-[#6F6763] font-medium leading-relaxed block pt-0.5">
                Start with a person, situation, topic, or event.
              </span>
            </div>

          </div>
        </div>

        {/* Footer */}
        <div className="relative z-10 text-center text-[10px] text-[#6F6763]/70 font-black uppercase tracking-wider pb-3">
          You can delete the sample anytime.
        </div>

      </div>
    </AppScreen>
  );
};
