import React from 'react';
import { AppScreen } from '../components/AppScreen';
import { ScreenHeader } from '../components/ScreenHeader';
import { Toggle } from '../components/Inputs';
import { ShieldAlert, Lock, Clock, EyeOff, Zap, ShieldCheck } from 'lucide-react';

interface PrivacySecurityProps {
  privacyLockRequired: boolean;
  setPrivacyLockRequired: (val: boolean) => void;
  onBack: () => void;
}

export const PrivacySecurity: React.FC<PrivacySecurityProps> = ({
  privacyLockRequired,
  setPrivacyLockRequired,
  onBack,
}) => {
  return (
    <AppScreen screenName="privacySecurity" className="animate-fade-in flex flex-col justify-between overflow-hidden bg-[var(--nb-background)] h-full">
      <ScreenHeader title="Privacy and Security" onBack={onBack} />

      {/* Main Container - Non scrolling, height-confined layout */}
      <div className="flex-1 p-5 flex flex-col justify-between min-h-0 select-none">
        
        <div className="space-y-3">
          {/* Custom Info Badge */}
          <div className="bg-gradient-to-b from-[#FAF9F6] via-[#EBEAE7] to-[#DCDAD6] border border-white/80 p-4 rounded-2xl flex items-start gap-2.5 shadow-[0_8px_20px_-4px_rgba(44,44,42,0.08),_inset_0_2px_4px_rgba(255,255,255,0.95)]">
            <ShieldAlert className="w-4 h-4 text-[var(--nb-rose-gold)] shrink-0 mt-0.5" />
            <div className="min-w-0">
              <span className="text-[9px] font-black text-[var(--nb-rose-gold)] uppercase tracking-wider block">
                Privacy controls
              </span>
              <p className="text-[10px] text-[var(--nb-charcoal)] leading-relaxed font-bold mt-0.5">
                Choose how NoteBox hides and locks when you leave the app. Your settings are applied on this device.
              </p>
            </div>
          </div>

          <span className="text-[9px] font-black text-[var(--nb-charcoal)] uppercase tracking-wider block pt-1">
            Privacy controls
          </span>

          {/* Compact Settings Rows */}
          <div className="bg-gradient-to-b from-[#FAF9F6] via-[#EBEAE7] to-[#DCDAD6] border border-white/80 rounded-[24px] divide-y divide-[#D8CEC7]/40 overflow-hidden shadow-[0_12px_28px_-6px_rgba(44,44,42,0.12),_inset_0_2px_4px_rgba(255,255,255,0.95)]">
            
            {/* Row 1: Face ID / Touch ID */}
            <div className="px-4 py-3.5 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <ShieldCheck className="w-4 h-4 text-[var(--nb-rose-gold)]" />
                <span className="text-[11px] text-[var(--nb-charcoal)] font-bold uppercase tracking-wider">Face ID / Touch ID</span>
              </div>
              <Toggle
                id="toggle-privacy-lock"
                checked={privacyLockRequired}
                onChange={(e) => setPrivacyLockRequired(e.target.checked)}
                className="py-0"
              />
            </div>

            {/* Row 2: Passcode */}
            <div className="px-4 py-3.5 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Lock className="w-4 h-4 text-[var(--nb-rose-gold)]" />
                <span className="text-[11px] text-[var(--nb-charcoal)] font-bold uppercase tracking-wider">Passcode</span>
              </div>
              <span className="text-[8px] font-black text-[var(--nb-charcoal)]/60 bg-gradient-to-b from-[#FAF9F6] via-[#EBEAE7] to-[#DCDAD6] border border-white/80 px-2.5 py-0.5 rounded-full uppercase tracking-wider shadow-[0_2px_6px_rgba(44,44,42,0.04),_inset_0_1px_2px_rgba(255,255,255,0.95)]">
                Active
              </span>
            </div>

            {/* Row 3: Auto-lock */}
            <div className="px-4 py-3.5 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Clock className="w-4 h-4 text-[var(--nb-rose-gold)]" />
                <span className="text-[11px] text-[var(--nb-charcoal)] font-bold uppercase tracking-wider">Auto-lock timer</span>
              </div>
              <span className="text-[8px] font-black text-[var(--nb-rose-gold)] bg-[var(--nb-rose-gold)]/10 border border-[var(--nb-rose-gold)]/20 px-2.5 py-0.5 rounded-full uppercase tracking-wider shadow-sm">
                Immediate
              </span>
            </div>

            {/* Row 4: App Switcher Blur */}
            <div className="px-4 py-3.5 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <EyeOff className="w-4 h-4 text-[var(--nb-rose-gold)]" />
                <span className="text-[11px] text-[var(--nb-charcoal)] font-bold uppercase tracking-wider">App switcher blur</span>
              </div>
              <span className="text-[8px] font-black text-[var(--nb-rose-gold)] bg-[var(--nb-rose-gold)]/10 border border-[var(--nb-rose-gold)]/20 px-2.5 py-0.5 rounded-full uppercase tracking-wider shadow-sm">
                On
              </span>
            </div>

            {/* Row 5: Panic Close Gesture */}
            <div className="px-4 py-3.5 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Zap className="w-4 h-4 text-[var(--nb-rose-gold)]" />
                <span className="text-[11px] text-[var(--nb-charcoal)] font-bold uppercase tracking-wider">Panic close gesture</span>
              </div>
              <span className="text-[8px] font-black text-[var(--nb-charcoal)]/60 bg-gradient-to-b from-[#FAF9F6] via-[#EBEAE7] to-[#DCDAD6] border border-white/80 px-2.5 py-0.5 rounded-full uppercase tracking-wider shadow-[0_2px_6px_rgba(44,44,42,0.04),_inset_0_1px_2px_rgba(255,255,255,0.95)]">
                Shake to lock
              </span>
            </div>

          </div>
        </div>

        {/* Footer Area with autosave copy */}
        <div className="space-y-3 pt-3 max-w-[260px] mx-auto w-full">
          <p className="text-[9px] text-[var(--nb-warm-taupe)] font-semibold text-center leading-relaxed">
            Draft autosave runs automatically. <br />
            Backgrounding hides the app. Nothing gets deleted.
          </p>
          
          <button 
            onClick={onBack} 
            className="w-full py-3.5 px-6 bg-dynamic-pink-glass border border-white/25 text-white rounded-full flex items-center justify-center gap-2.5 cursor-pointer shadow-[0_12px_24px_-4px_rgba(166,96,86,0.22),_inset_0_1.5px_3px_rgba(255,255,255,0.4)] font-syne font-bold text-[16px] tracking-wide active:scale-[0.98] transition-all duration-200 select-none text-center"
          >
            Confirm Settings
          </button>
        </div>

      </div>
    </AppScreen>
  );
};
