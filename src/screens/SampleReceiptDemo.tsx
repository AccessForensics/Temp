import React, { useEffect, useState } from 'react';
import { AppScreen } from '../components/AppScreen';
import { CreditCard, CheckCircle2, ChevronRight } from 'lucide-react';
import { OnboardingFeatureHighlight } from '../components/OnboardingFeatureHighlight';

interface SampleReceiptDemoProps {
  onContinue: () => void;
  onBack: () => void;
}

export const SampleReceiptDemo: React.FC<SampleReceiptDemoProps> = ({ onContinue, onBack }) => {
  const [attached, setAttached] = useState(false);
  const [showPopup, setShowPopup] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setAttached(true), 600);
    return () => clearTimeout(timer);
  }, []);

  return (
    <AppScreen screenName="sampleReceiptDemo" className="animate-fade-in bg-[#F8F5F2]">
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
            Demo: Step 4 of 7
          </span>
          <div className="w-8 h-8 opacity-0" />
        </div>

        {/* Core Demo Area */}
        <div className="flex-1 flex flex-col justify-center max-w-sm mx-auto w-full space-y-3.5 my-auto">
          <div className="space-y-1 text-center">
            <span className="text-[10px] font-black uppercase tracking-widest text-[#B76E79] block">
              receipts and verification
            </span>
            <h2 
              style={{ fontFamily: '"Cormorant Garamond", "Playfair Display", Georgia, serif', fontWeight: 600 }}
              className="text-3xl text-[#2E2A28] tracking-tight leading-none"
            >
              Receipts keep the details from getting separated.
            </h2>
            <p className="text-[12px] text-[#6F6763] font-medium leading-relaxed px-1">
              The reservation and deposit stay with the Note, not buried somewhere else.
            </p>
          </div>

          {/* Onboarding Feature Highlight Popup */}
          <OnboardingFeatureHighlight
            stepNumber={4}
            totalSteps={7}
            featureTitle="Financial Receipts & Deposits"
            featureBadge="Fact Checking"
            description="Attach venue deposits, Uber receipts, or booking confirmations to substantiate financial contributions and logistics."
            actionLabel="Tag People"
            onAction={onContinue}
            isOpen={showPopup}
            onClose={() => setShowPopup(false)}
            highlightTargetText="$40 deposit confirmed. Tap 'Tag People' next!"
          />

          {/* Receipt Layout Simulation */}
          <div className="space-y-2">
            <div className="flex justify-between items-center text-[8px] font-black text-[#6F6763]/60 uppercase tracking-widest px-1">
              <span>Receipt Context: Reservation</span>
              <span className="text-[#B76E79]">{attached ? '2 Receipts' : '1 Receipt'}</span>
            </div>

            {/* Receipt Card */}
            <div 
              className={`bg-white/50 backdrop-blur-md border border-[#E9C8C2]/60 rounded-3xl p-5 shadow-[0_12px_24px_-4px_rgba(111,103,99,0.04),_0_0_1px_rgba(255,255,255,1),_inset_0_1px_1px_rgba(255,255,255,0.8)] transition-all duration-700 transform ${
                attached ? 'border-[#C7D4C5]/80 scale-100 ring-2 ring-[#C7D4C5]/10' : 'scale-[0.98] opacity-80'
              }`}
            >
              {/* Receipt Header */}
              <div className="flex items-start justify-between pb-3.5 border-b border-[#D8CEC7]/40">
                <div className="space-y-0.5">
                  <h4 className="text-[12px] font-black text-[#2E2A28] uppercase tracking-wider">RESERVATION CONFIRMED</h4>
                  <p className="text-[9px] text-[#6F6763]/70 font-semibold">Saturday Dinner, 7:30 PM</p>
                </div>
                <div className="bg-[#C7D4C5]/30 p-1 rounded-full border border-[#C7D4C5]/60 text-[#2E2A28]">
                  <CheckCircle2 className="w-4 h-4 stroke-[2.5]" />
                </div>
              </div>

              {/* Receipt Fields */}
              <div className="py-3.5 space-y-2 text-[10px] font-semibold text-[#6F6763]">
                <div className="flex justify-between">
                  <span>Merchant:</span>
                  <span className="text-[#2E2A28] font-bold">L'Avenue Brasserie</span>
                </div>
                <div className="flex justify-between">
                  <span>Date/Time:</span>
                  <span className="text-[#2E2A28] font-bold">Saturday, 7:30 PM</span>
                </div>
                <div className="flex justify-between">
                  <span>Party size:</span>
                  <span className="text-[#2E2A28] font-bold">3 guests</span>
                </div>
              </div>

              {/* Deposit Total */}
              <div className="pt-3 border-t border-dashed border-[#D8CEC7]/50 flex justify-between items-center text-[11px] font-black uppercase text-[#2E2A28]">
                <span className="tracking-wider">Deposit paid:</span>
                <span className="text-sm tracking-tight text-[#B76E79]">$40.00</span>
              </div>
            </div>

            {/* Receipts and people pill indicator */}
            <div className="flex justify-center">
              <div 
                className={`transition-all duration-500 flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[9px] font-black uppercase tracking-wider ${
                  attached 
                    ? 'bg-[#C7D4C5]/25 text-[#2E2A28] border border-[#C7D4C5]/40' 
                    : 'bg-[#E9C8C2]/20 text-[#B76E79] border border-transparent'
                }`}
              >
                <CreditCard className="w-3 h-3 text-[#B76E79]" />
                <span>{attached ? 'Reservation Receipt Attached' : 'Attaching Receipt...'}</span>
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
            <span className="w-2.5 h-1.5 rounded-full bg-[#D98D78] transition-all" />
            <span className="w-1.5 h-1.5 rounded-full bg-[#D8CEC7]" />
            <span className="w-1.5 h-1.5 rounded-full bg-[#D8CEC7]" />
            <span className="w-1.5 h-1.5 rounded-full bg-[#D8CEC7]" />
          </div>

          <button
            id="btn-sample-receipt-continue"
            type="button"
            onClick={onContinue}
            className="w-full py-4 text-xs font-black uppercase tracking-widest text-white bg-[#D98D78] hover:bg-[#C97D68] active:bg-[#B76E79] transition-all rounded-full shadow-[0_12px_28px_-6px_rgba(184,168,149,0.32),_inset_0_2px_4px_rgba(255,255,255,0.4)] active:scale-[0.98] cursor-pointer flex items-center justify-center gap-1.5 touch-manipulation min-h-[48px]"
          >
            <span>Tag People</span>
          </button>
        </div>
      </div>
    </AppScreen>
  );
};
