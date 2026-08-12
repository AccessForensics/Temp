import React from 'react';
import { AppScreen } from '../components/AppScreen';
import { Button } from '../components/Buttons';

interface ValueIntroProps {
  onShowHow: () => void;
  onSignIn: () => void;
}

export const ValueIntro: React.FC<ValueIntroProps> = ({ onShowHow, onSignIn }) => {
  return (
    <AppScreen screenName="valueIntro" className="animate-fade-in bg-[#F8F5F2]">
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
        
        {/* Top Header/Wordmark */}
        <div className="relative z-10 flex justify-center pt-2 select-none">
          <span className="text-[10px] font-black uppercase tracking-widest text-[#6F6763]">
            NoteBox
          </span>
        </div>

        {/* Brand Core & Message */}
        <div className="relative z-10 flex-1 flex flex-col justify-center items-center text-center max-w-sm mx-auto select-none space-y-7">
          
          {/* NoteBox Icon Treatment */}
          <div className="w-20 h-20 rounded-[22px] bg-white border border-black/[0.015] shadow-[0_12px_24px_-6px_rgba(44,44,42,0.04),_0_4px_12px_rgba(44,44,42,0.03)] relative flex flex-col overflow-hidden">
            {/* Rose-Gold Flap */}
            <div className="w-full h-[24px] bg-[#D98D78] border-b border-black/5 flex items-center justify-center relative shadow-sm">
              <div className="absolute bottom-[-5px] left-1/2 transform -translate-x-1/2 w-3.5 h-3.5 bg-[#D98D78] rotate-45 border-r border-b border-black/5" />
            </div>
            {/* Logo initials */}
            <div className="flex-1 flex items-center justify-center bg-transparent mt-0.5">
              <span className="font-syne font-extrabold text-xl text-[#2E2A28] tracking-tighter leading-none">
                NB
              </span>
            </div>
          </div>

          <div className="space-y-4">
            <span className="text-[10px] font-black uppercase tracking-widest text-[#B76E79]">
              Private notes, real context, clearer perspective.
            </span>
            
            <h1 
              style={{ fontFamily: '"Cormorant Garamond", "Playfair Display", Georgia, serif', fontWeight: 600 }}
              className="text-4xl md:text-5xl text-[#2E2A28] tracking-tight leading-[1.05]"
            >
              The note is not the whole story.
            </h1>
            
            <p className="text-[14px] text-[#6F6763] font-medium leading-relaxed px-2">
              NoteBox keeps the note, the screenshot, the receipt, the people, and the context together in one private Box.
            </p>
          </div>
        </div>

        {/* Call to Actions */}
        <div className="space-y-4 max-w-[260px] mx-auto w-full pb-3 select-none">
          <button
            id="btn-intro-show-how"
            onClick={onShowHow}
            className="w-full py-3.5 px-6 bg-dynamic-pink border border-white/25 text-white rounded-full flex items-center justify-center gap-2.5 cursor-pointer shadow-[0_12px_28px_-6px_rgba(166,96,86,0.32),_inset_0_2px_4px_rgba(255,255,255,0.4)] font-syne font-bold text-[16px] tracking-wide active:scale-[0.98] transition-all duration-200 select-none text-center"
          >
            Show me how it works
          </button>

          <button
            id="btn-intro-signin"
            onClick={onSignIn}
            className="w-full text-center text-[13px] font-syne font-bold tracking-wide text-[#6F6763] transition-all py-1.5 cursor-pointer hover:text-[var(--nb-charcoal)]"
          >
            I already know, sign in
          </button>
        </div>
      </div>
    </AppScreen>
  );
};
