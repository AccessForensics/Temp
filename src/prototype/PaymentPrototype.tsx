import React, { useState } from 'react';
import { AppScreen } from '../components/AppScreen';
import { ScreenHeader } from '../components/ScreenHeader';
import { CreditCard, Calendar, Lock, ShieldCheck, Apple, Check, AlertCircle } from 'lucide-react';

interface PaymentProps {
  onPaymentSuccess: () => void;
  onBack: () => void;
}

export const Payment: React.FC<PaymentProps> = ({ onPaymentSuccess, onBack }) => {
  const [cardNumber, setCardNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvv, setCvv] = useState('');
  const [cardName, setCardName] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'card' | 'apple' | 'google' | 'paypal'>('card');
  const [completed, setCompleted] = useState(false);

  // Formatting utility for credit card number: adds spaces every 4 digits
  const handleCardNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let val = e.target.value.replace(/\D/g, '');
    if (val.length > 16) val = val.slice(0, 16);
    
    const formatted = val.replace(/(\d{4})(?=\d)/g, '$1 ');
    setCardNumber(formatted);
    if (errorMessage) setErrorMessage('');
  };

  // Formatting utility for expiry date (MM/YY)
  const handleExpiryChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let val = e.target.value.replace(/\D/g, '');
    if (val.length > 4) val = val.slice(0, 4);
    
    if (val.length > 2) {
      val = val.slice(0, 2) + '/' + val.slice(2);
    }
    setExpiry(val);
    if (errorMessage) setErrorMessage('');
  };

  // CVV max length 3/4 digits
  const handleCvvChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let val = e.target.value.replace(/\D/g, '');
    if (val.length > 4) val = val.slice(0, 4);
    setCvv(val);
    if (errorMessage) setErrorMessage('');
  };

  const handlePay = (method: 'card' | 'apple' | 'google' | 'paypal' = 'card') => {
    setErrorMessage('');
    
    if (method === 'card') {
      if (!cardNumber || cardNumber.replace(/\s/g, '').length < 15) {
        setErrorMessage('Please enter a valid card number');
        return;
      }
      if (!expiry || expiry.length < 5) {
        setErrorMessage('Please enter a valid expiry date (MM/YY)');
        return;
      }
      if (!cvv || cvv.length < 3) {
        setErrorMessage('Please enter a valid CVV');
        return;
      }
      if (!cardName.trim()) {
        setErrorMessage('Please enter the cardholder name');
        return;
      }
    }

    setIsSubmitting(true);
    
    // Simulate a secure, beautiful loading delay
    setTimeout(() => {
      setIsSubmitting(false);
      setCompleted(true);
      setTimeout(() => {
        onPaymentSuccess();
      }, 1500);
    }, 1800);
  };

  return (
    <AppScreen screenName={"payment" as any} className="animate-fade-in flex flex-col justify-between overflow-hidden bg-[var(--nb-background)] h-full w-full">
      <ScreenHeader title="Secure Checkout" onBack={onBack} />

      <div className="flex-1 p-4.5 flex flex-col justify-between overflow-hidden no-scrollbar min-h-0">
        
        {/* Main Content Area */}
        <div className="w-full max-w-[380px] mx-auto space-y-4">
          
          {/* Summary / Order Header */}
          <div className="bg-white/90 border border-white/70 shadow-[0_12px_24px_-6px_rgba(44,44,42,0.04),_inset_0_1px_3px_rgba(255,255,255,0.9)] rounded-[24px] p-4 flex items-center justify-between select-none">
            <div className="text-left">
              <span className="text-[10px] font-extrabold uppercase tracking-widest text-[#6F6763] px-2 py-0.5 bg-[#FAF9F6] border border-black/[0.02] rounded-full">
                Subscription
              </span>
              <h4 className="text-[14px] font-bold text-[#2C2C2A] mt-1 font-syne">
                NoteBox Plus Member
              </h4>
            </div>
            <div className="text-right">
              <span className="text-[18px] font-serif font-bold text-[#E98D7D]">
                $4.99
              </span>
              <span className="text-[10px] text-[#6F6763]/70 font-semibold block leading-none">
                / month
              </span>
            </div>
          </div>

          {/* Secure Card Payment Form */}
          <div className="bg-white/90 border border-white/70 shadow-[0_16px_36px_-8px_rgba(44,44,42,0.06),_inset_0_1px_3px_rgba(255,255,255,0.9)] rounded-[28px] p-4.5 space-y-4">
            
            {/* Payment Options Header / Tabs */}
            <div className="grid grid-cols-3 gap-2 shrink-0">
              {/* Apple Pay Button styled using NoteBox guidelines */}
              <button
                type="button"
                onClick={() => {
                  setPaymentMethod('apple');
                  handlePay('apple');
                }}
                disabled={isSubmitting || completed}
                className="py-2.5 px-3 bg-gradient-to-b from-[#2C2C2A] to-[#141413] text-white rounded-xl border border-black/10 shadow-[0_4px_12px_-2px_rgba(44,44,42,0.1),_inset_0_1px_2px_rgba(255,255,255,0.15)] active:scale-[0.96] transition-all cursor-pointer flex flex-col items-center justify-center gap-0.5 select-none hover:opacity-95"
              >
                <Apple className="w-4 h-4 fill-current" />
                <span className="text-[9px] font-extrabold uppercase tracking-wider opacity-90">Pay</span>
              </button>

              {/* Google Pay Button */}
              <button
                type="button"
                onClick={() => {
                  setPaymentMethod('google');
                  handlePay('google');
                }}
                disabled={isSubmitting || completed}
                className="py-2.5 px-3 bg-white text-[var(--nb-charcoal)] rounded-xl border border-black/[0.08] shadow-[0_4px_12px_-2px_rgba(44,44,42,0.04),_inset_0_1px_2px_rgba(255,255,255,0.95)] active:scale-[0.96] transition-all cursor-pointer flex flex-col items-center justify-center gap-0.5 select-none hover:bg-slate-50/50"
              >
                <svg className="w-4.5 h-4.5" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                  <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                  <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" fill="#FBBC05" />
                  <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" fill="#EA4335" />
                </svg>
                <span className="text-[9px] font-extrabold uppercase tracking-wider text-[var(--nb-charcoal)]/80">G Pay</span>
              </button>

              {/* PayPal Button */}
              <button
                type="button"
                onClick={() => {
                  setPaymentMethod('paypal');
                  handlePay('paypal');
                }}
                disabled={isSubmitting || completed}
                className="py-2.5 px-3 bg-[#FFC439] text-[#003087] rounded-xl border border-black/[0.04] shadow-[0_4px_12px_-2px_rgba(217,141,120,0.15)] active:scale-[0.96] transition-all cursor-pointer flex flex-col items-center justify-center gap-0.5 select-none hover:opacity-95"
              >
                <span className="font-serif font-black italic text-[13px] leading-tight select-none">PayPal</span>
              </button>
            </div>

            {/* Elegant Separator */}
            <div className="flex items-center justify-center gap-3 py-1 select-none">
              <span className="flex-1 h-[1px] bg-black/[0.06]" />
              <span className="text-[9px] font-extrabold uppercase tracking-widest text-[#6F6763]/60">Or Pay with Card</span>
              <span className="flex-1 h-[1px] bg-black/[0.06]" />
            </div>

            {/* Error Message */}
            {errorMessage && (
              <div className="bg-[#E98D7D]/10 border border-[#E98D7D]/25 rounded-xl p-2.5 flex items-start gap-2 text-left">
                <AlertCircle className="w-4 h-4 text-dynamic-pink shrink-0 mt-0.5" />
                <span className="text-[11px] font-bold text-[#2C2C2A]/80 leading-normal">{errorMessage}</span>
              </div>
            )}

            {/* Credit Card Fields Form */}
            <div className="space-y-3.5 text-left">
              {/* Cardholder Name */}
              <div className="space-y-1">
                <label className="text-[9px] font-extrabold uppercase tracking-wider text-[#6F6763] block px-0.5 select-none">
                  Cardholder Name
                </label>
                <div className="relative flex items-center">
                  <input
                    type="text"
                    value={cardName}
                    onChange={(e) => {
                      setCardName(e.target.value);
                      if (errorMessage) setErrorMessage('');
                    }}
                    placeholder="Jane Doe"
                    disabled={isSubmitting || completed}
                    className="w-full bg-[#FAF9F6] border border-white/50 focus:border-transparent focus:ring-2 focus:ring-[#E98D7D]/40 outline-none rounded-xl px-3.5 py-2 text-[12.5px] font-semibold text-[#2C2C2A] shadow-[inset_0_1.5px_3px_rgba(0,0,0,0.01)] transition-all placeholder:text-[#2C2C2A]/30"
                  />
                </div>
              </div>

              {/* Card Number */}
              <div className="space-y-1">
                <label className="text-[9px] font-extrabold uppercase tracking-wider text-[#6F6763] block px-0.5 select-none">
                  Card Number
                </label>
                <div className="relative flex items-center">
                  <input
                    type="text"
                    value={cardNumber}
                    onChange={handleCardNumberChange}
                    placeholder="•••• •••• •••• ••••"
                    disabled={isSubmitting || completed}
                    className="w-full bg-[#FAF9F6] border border-white/50 focus:border-transparent focus:ring-2 focus:ring-[#E98D7D]/40 outline-none rounded-xl pl-9.5 pr-3.5 py-2 text-[12.5px] font-mono font-semibold text-[#2C2C2A] tracking-wider shadow-[inset_0_1.5px_3px_rgba(0,0,0,0.01)] transition-all placeholder:text-[#2C2C2A]/30"
                  />
                  <CreditCard className="w-4 h-4 text-[#2C2C2A]/30 absolute left-3.5" />
                </div>
              </div>

              {/* Exp & CVV splits */}
              <div className="grid grid-cols-2 gap-3.5">
                <div className="space-y-1">
                  <label className="text-[9px] font-extrabold uppercase tracking-wider text-[#6F6763] block px-0.5 select-none">
                    Expiry Date
                  </label>
                  <div className="relative flex items-center">
                    <input
                      type="text"
                      value={expiry}
                      onChange={handleExpiryChange}
                      placeholder="MM/YY"
                      disabled={isSubmitting || completed}
                      className="w-full bg-[#FAF9F6] border border-white/50 focus:border-transparent focus:ring-2 focus:ring-[#E98D7D]/40 outline-none rounded-xl pl-9 px-3 py-2 text-[12.5px] font-semibold text-[#2C2C2A] shadow-[inset_0_1.5px_3px_rgba(0,0,0,0.01)] transition-all placeholder:text-[#2C2C2A]/30 text-center"
                    />
                    <Calendar className="w-4 h-4 text-[#2C2C2A]/30 absolute left-3" />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[9px] font-extrabold uppercase tracking-wider text-[#6F6763] block px-0.5 select-none">
                    Security Code
                  </label>
                  <div className="relative flex items-center">
                    <input
                      type="password"
                      value={cvv}
                      onChange={handleCvvChange}
                      placeholder="CVV"
                      disabled={isSubmitting || completed}
                      className="w-full bg-[#FAF9F6] border border-white/50 focus:border-transparent focus:ring-2 focus:ring-[#E98D7D]/40 outline-none rounded-xl pl-9 px-3 py-2 text-[12.5px] font-semibold text-[#2C2C2A] shadow-[inset_0_1.5px_3px_rgba(0,0,0,0.01)] transition-all placeholder:text-[#2C2C2A]/30 text-center"
                    />
                    <Lock className="w-4 h-4 text-[#2C2C2A]/30 absolute left-3" />
                  </div>
                </div>
              </div>
            </div>

            {/* Footer Trust Shield Badging */}
            <div className="flex items-center justify-center gap-1.5 text-[#6F6763]/60 text-[9px] font-bold select-none pt-1">
              <ShieldCheck className="w-4 h-4 text-[#E98D7D] stroke-[2.5]" />
              <span>256-bit AES secure encrypted payment</span>
            </div>
          </div>
        </div>

        {/* Action Button Section */}
        <div className="pt-4 max-w-[280px] mx-auto w-full select-none shrink-0 space-y-2">
          <button
            onClick={() => handlePay('card')}
            disabled={isSubmitting || completed}
            className={`w-full py-3.5 px-6 rounded-full font-syne font-bold text-[14px] tracking-wide text-white flex items-center justify-center gap-2 cursor-pointer shadow-[0_12px_24px_-4px_rgba(217,141,120,0.35),_inset_0_-2px_4px_rgba(0,0,0,0.06),_inset_0_2px_4px_rgba(255,255,255,0.2)] active:scale-[0.98] transition-all duration-300 border border-white/10 ${
              completed
                ? 'bg-emerald-500 shadow-[0_12px_24px_-4px_rgba(16,185,129,0.3)]'
                : isSubmitting
                ? 'bg-[#E98D7D]/80 opacity-90'
                : 'bg-gradient-to-r from-[#E98D7D] to-[#E98D7D] hover:opacity-95'
            }`}
          >
            {completed ? (
              <>
                <Check className="w-4 h-4 animate-bounce" />
                <span>Payment Success!</span>
              </>
            ) : isSubmitting ? (
              <div className="flex items-center gap-2">
                <svg className="animate-spin h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                <span>Processing secure order...</span>
              </div>
            ) : (
              <span>Complete Payment — $4.99</span>
            )}
          </button>

          <button
            onClick={onBack}
            disabled={isSubmitting || completed}
            className="w-full py-2 bg-transparent text-[#6F6763]/70 hover:text-[#2C2C2A] text-[12px] font-bold cursor-pointer transition-colors"
          >
            Cancel and Return
          </button>
        </div>
      </div>
    </AppScreen>
  );
};
