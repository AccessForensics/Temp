import React, { useState } from 'react';
import { AppScreen } from '../components/AppScreen';
import { Button } from '../components/Buttons';
import { Lock, Check, ShieldCheck, Sparkles, AlertCircle } from 'lucide-react';

interface PrivacyReturnProps {
  onUnlockSuccess: () => void;
  onBack: () => void;
}

export const PrivacyReturn: React.FC<PrivacyReturnProps> = ({
  onUnlockSuccess,
  onBack,
}) => {
  const [isAuthenticating, setIsAuthenticating] = useState(false);
  const [authSuccess, setAuthSuccess] = useState(false);
  const [showFaceIDPrompt, setShowFaceIDPrompt] = useState(false);
  const [faceIDState, setFaceIDState] = useState<'idle' | 'scanning' | 'success'>('idle');

  const triggerUnlock = () => {
    setShowFaceIDPrompt(true);
    setFaceIDState('scanning');
    
    // Simulate biometric scan
    setTimeout(() => {
      setFaceIDState('success');
      
      setTimeout(() => {
        setShowFaceIDPrompt(false);
        setIsAuthenticating(true);
        setAuthSuccess(true);
        
        setTimeout(() => {
          onUnlockSuccess();
          setAuthSuccess(false);
          setIsAuthenticating(false);
        }, 800);
      }, 800);
    }, 1500);
  };

  return (
    <AppScreen screenName="privacyReturn" className="animate-fade-in bg-stone-900/40 backdrop-blur-2xl flex flex-col justify-between overflow-hidden">
      
      {/* Blurred overlay wrapper */}
      <div className="flex-1 flex flex-col justify-between p-6 relative">
        
        {/* Spacer */}
        <div className="h-10 shrink-0" />

        {/* Security Core */}
        <div className="flex-1 flex flex-col justify-center items-center text-center space-y-5 select-none animate-fade-in z-10">
          
          {/* NoteBox Security Hex Shield / Icon */}
          <div className="relative mx-auto w-24 h-24 flex items-center justify-center">
            {/* Dynamic rings */}
            <div className="absolute inset-0 bg-[var(--nb-rose-gold)]/10 rounded-3xl animate-pulse opacity-40 scale-110" />
            <div className="w-20 h-20 bg-gradient-to-b from-[#FAF9F6] via-[#EBEAE7] to-[#DCDAD6] border border-white/80 rounded-3xl flex items-center justify-center text-[var(--nb-rose-gold)] relative shadow-[0_8px_20px_-4px_rgba(44,44,42,0.08),_inset_0_2px_4px_rgba(255,255,255,0.95)]">
              {authSuccess ? (
                <Check className="w-10 h-10 text-[var(--nb-rose-gold)] animate-scale-up stroke-[3.5]" />
              ) : (
                <Lock className="w-9 h-9 animate-pulse text-[var(--nb-rose-gold)] stroke-[2.5]" />
              )}
            </div>
          </div>

          <div className="space-y-2">
            <span className="text-[9px] font-black tracking-widest text-[var(--nb-rose-gold)] uppercase bg-[var(--nb-rose-gold)]/10 px-3 py-1 rounded-full">
              NoteBox
            </span>
            <h1 className="text-sm font-black text-[var(--nb-charcoal)] uppercase tracking-wider leading-none pt-2">
              {isAuthenticating 
                ? 'Checking privacy lock...' 
                : authSuccess 
                  ? 'Access Approved' 
                  : 'NoteBox is Locked'}
            </h1>
            <p className="text-[10px] text-[var(--nb-secondary)] max-w-xs leading-relaxed font-semibold">
              {isAuthenticating
                ? 'Checking privacy lock...'
                : authSuccess
                  ? 'Reopening NoteBox.'
                  : 'Tap to reveal.'}
            </p>
          </div>
        </div>

        {/* Action Button and Back */}
        <div className="space-y-3 z-10 max-w-[260px] mx-auto w-full">
          {authSuccess ? (
            <div className="w-full h-12 bg-gradient-to-b from-[#FAF9F6] via-[#EBEAE7] to-[#DCDAD6] border border-white/80 text-[var(--nb-rose-gold)] rounded-2xl text-xs font-black uppercase tracking-wider flex items-center justify-center gap-1.5 animate-fade-in shadow-[0_8px_20px_-4px_rgba(44,44,42,0.08),_inset_0_2px_4px_rgba(255,255,255,0.95)]">
              <Check className="w-4 h-4 stroke-[3]" />
              Ready
            </div>
          ) : (
            <button
              id="btn-trigger-biometrics"
              onClick={triggerUnlock}
              disabled={isAuthenticating}
              className="w-full py-3.5 px-6 bg-dynamic-pink border border-white/25 text-white rounded-full flex items-center justify-center gap-2.5 cursor-pointer shadow-[0_12px_28px_-6px_rgba(166,96,86,0.32),_inset_0_2px_4px_rgba(255,255,255,0.4)] font-syne font-bold text-[16px] tracking-wide active:scale-[0.98] transition-all duration-200 select-none text-center disabled:opacity-50"
            >
              {isAuthenticating ? 'Authorizing...' : 'Tap to reveal'}
            </button>
          )}

          <button
            onClick={onBack}
            disabled={isAuthenticating}
            className="text-[10px] font-black uppercase tracking-wider text-[var(--nb-secondary)]/60 cursor-pointer py-2 block w-full text-center disabled:opacity-45"
          >
            Cancel and Return
          </button>
        </div>

        {/* Dynamic iOS Face ID Biometric Dialog Overlay */}
        {showFaceIDPrompt && (
          <div className="absolute inset-0 bg-black/60 backdrop-blur-md flex items-center justify-center z-50 p-6 animate-fade-in">
            <div className="bg-gradient-to-b from-[#FAF9F6] via-[#EBEAE7] to-[#DCDAD6] border border-white/80 rounded-[32px] p-6 w-full max-w-[260px] text-center space-y-4 shadow-[0_12px_28px_-6px_rgba(44,44,42,0.12),_inset_0_2px_4px_rgba(255,255,255,0.95)] animate-scale-up">
              
              {/* Scan Vector Indicator */}
              <div className="relative w-16 h-16 mx-auto flex items-center justify-center">
                <div className="absolute inset-0 border-2 border-dashed border-[var(--nb-rose-gold)]/30 rounded-2xl animate-spin" style={{ animationDuration: '8s' }} />
                <div className="w-12 h-12 bg-gradient-to-b from-[#FAF9F6] via-[#EBEAE7] to-[#DCDAD6] border border-white/80 rounded-xl flex items-center justify-center text-[var(--nb-rose-gold)] shadow-sm">
                  {faceIDState === 'success' ? (
                    <ShieldCheck className="w-7 h-7 animate-scale-up text-[var(--nb-rose-gold)] stroke-[2.5]" />
                  ) : (
                    <Sparkles className="w-6 h-6 animate-pulse text-[var(--nb-rose-gold)]" />
                  )}
                </div>
              </div>

              <div className="space-y-1.5">
                <h3 className="text-xs font-black text-[var(--nb-charcoal)] uppercase tracking-wider">
                  Face ID
                </h3>
                <p className="text-[9px] text-[var(--nb-secondary)] font-semibold leading-relaxed px-2">
                  {faceIDState === 'scanning' 
                    ? 'Checking Face ID...' 
                    : 'Face ID confirmed'}
                </p>
              </div>

              {/* Loader bars */}
              <div className="h-1 bg-[var(--nb-surface)]/10 rounded-full overflow-hidden w-24 mx-auto">
                <div 
                  className="h-full bg-[var(--nb-rose-gold)] transition-all duration-[1500ms] ease-out rounded-full"
                  style={{ width: faceIDState === 'success' ? '100%' : '50%' }}
                />
              </div>

            </div>
          </div>
        )}

      </div>
    </AppScreen>
  );
};
