import React, { useState } from 'react';
import { AppScreen } from '../components/AppScreen';
import { Lock, Mail, ChevronLeft, Eye, EyeOff, AlertCircle } from 'lucide-react';

interface SignInProps {
  onSignInSuccess: () => void;
  onBack?: () => void;
}

export const SignIn: React.FC<SignInProps> = ({ onSignInSuccess, onBack }) => {
  const [loginMethod, setLoginMethod] = useState<'options' | 'email'>('options');
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleEmailSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!email.trim()) {
      setError('Email address is required');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setError('Please enter a valid email address');
      return;
    }

    if (!password) {
      setError('Password is required');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    if (isSignUp) {
      if (!confirmPassword) {
        setError('Please confirm your password');
        return;
      }
      if (password !== confirmPassword) {
        setError('Passwords do not match');
        return;
      }
    }

    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      onSignInSuccess();
    }, 800);
  };

  const handleOAuthClick = () => {
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      onSignInSuccess();
    }, 800);
  };

  return (
    <AppScreen screenName="signIn" className="animate-fade-in">
      <div className="flex-1 flex flex-col justify-between p-4 h-full">
        {/* Header Bar */}
        <div className="flex items-center justify-between select-none shrink-0 pt-0.5">
          {loginMethod === 'email' ? (
            <button
              onClick={() => {
                setLoginMethod('options');
                setError('');
              }}
              className="p-2 rounded-xl bg-white border border-white/80 text-[var(--nb-charcoal)] shadow-[0_4px_10px_-2px_rgba(44,44,42,0.06),_inset_0_1.5px_3px_rgba(255,255,255,0.95)] active:scale-95 transition-all cursor-pointer"
              aria-label="Back to Sign-in Options"
            >
              <ChevronLeft className="w-4 h-4 stroke-[2.5]" />
            </button>
          ) : onBack ? (
            <button
              onClick={onBack}
              className="px-3.5 py-1.5 rounded-full bg-white border border-white/80 text-[10px] font-black text-[var(--nb-charcoal)] shadow-[0_4px_10px_-2px_rgba(44,44,42,0.06),_inset_0_1.5px_3px_rgba(255,255,255,0.95)] active:scale-95 transition-all cursor-pointer uppercase tracking-wider"
            >
              Back
            </button>
          ) : (
            <div className="w-8 h-8" />
          )}
          <span className="text-[12px] font-bold font-josefin text-[var(--nb-secondary)] tracking-widest uppercase">
            NOTEBOX
          </span>
          <div className="w-8 h-8" />
        </div>

        {/* Content Area with tighter spacing to eliminate dead space */}
        <div className="flex-1 flex flex-col justify-center space-y-2 select-none text-center max-w-sm mx-auto w-full my-auto">
          {/* Locked NoteBox Icon Treatment */}
          <div className="mx-auto w-14 h-14 rounded-[16px] bg-white border border-white/50 shadow-[0_6px_20px_rgba(44,44,42,0.06),_inset_0_2px_4px_rgba(255,255,255,0.8)] relative flex flex-col overflow-hidden select-none shrink-0 mb-1">
            {/* Rose-Gold Flap */}
            <div className="w-full h-[18px] bg-dynamic-pink border-b border-black/5 flex items-center justify-center relative shadow-sm">
              <div className="absolute bottom-[-3px] left-1/2 transform -translate-x-1/2 w-2 h-2 bg-dynamic-pink rotate-45 border-r border-b border-black/5" />
            </div>
            {/* Deep Charcoal Lower Mark with Lock Icon */}
            <div className="flex-1 flex flex-col items-center justify-center bg-transparent mt-0.5 relative">
              <span className="font-josefin font-bold text-base text-[var(--nb-charcoal)] tracking-widest leading-none">
                NB
              </span>
              <div className="absolute bottom-0.5 right-0.5 bg-[var(--nb-charcoal)] text-[var(--nb-warm-ivory)] p-0.5 rounded shadow-sm">
                <Lock className="w-1.5 h-1.5" />
              </div>
            </div>
          </div>

          <div className="space-y-1">
            <h1 
              style={{ fontFamily: '"Lastik", "Cormorant Garamond", "Playfair Display", Georgia, serif' }}
              className="text-3xl font-bold text-[var(--nb-text-primary)] tracking-widest uppercase"
            >
              NOTEBOX
            </h1>
            <p className="text-[13px] font-libre font-normal text-[var(--nb-primary)] italic leading-relaxed">
              Keep the moments you do not want to lose.
            </p>
          </div>

          {loginMethod === 'options' ? (
            <div className="w-full max-w-[260px] mx-auto space-y-2.5 pt-1">
              {/* Apple Button */}
              <button
                id="btn-apple-signin"
                onClick={handleOAuthClick}
                className="relative py-3 px-5 w-full flex justify-center items-center gap-2 rounded-full bg-light-glass text-[var(--nb-charcoal)] border border-white/45 shadow-[0_10px_24px_rgba(44,44,42,0.08),_inset_0_2px_4px_rgba(255,255,255,0.9)] font-libre font-normal text-[13.5px] normal-case cursor-pointer active:scale-[0.98] transition-all duration-200 select-none"
              >
                <Lock className="w-3.5 h-3.5 text-[var(--nb-charcoal)]/80 shrink-0" />
                <span>Sign in with Apple</span>
              </button>

              {/* Google Button */}
              <button
                id="btn-google-signin"
                onClick={handleOAuthClick}
                className="relative py-3 px-5 w-full flex justify-center items-center gap-2 rounded-full bg-light-glass text-[var(--nb-charcoal)] border border-white/45 shadow-[0_10px_24px_rgba(44,44,42,0.08),_inset_0_2px_4px_rgba(255,255,255,0.9)] font-libre font-normal text-[13.5px] normal-case cursor-pointer active:scale-[0.98] transition-all duration-200 select-none"
              >
                <svg className="w-3.5 h-3.5 shrink-0 text-[var(--nb-charcoal)]/80" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                  <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                  <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
                  <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
                </svg>
                <span>Sign in with Google</span>
              </button>

              {/* Email Button */}
              <button
                id="btn-email-signin"
                onClick={() => {
                  setLoginMethod('email');
                  setIsSignUp(false);
                }}
                className="relative py-3 px-5 w-full flex justify-center items-center gap-2 rounded-full bg-light-glass text-[var(--nb-charcoal)] border border-white/45 shadow-[0_12px_28px_-6px_rgba(44,44,42,0.12),_inset_0_2px_4px_rgba(255,255,255,0.9)] font-libre font-normal text-[13.5px] normal-case cursor-pointer active:scale-[0.98] transition-all duration-200 select-none"
              >
                <Mail className="w-3.5 h-3.5 text-[var(--nb-charcoal)]/80 shrink-0" />
                <span>Sign in with Email</span>
              </button>
            </div>
          ) : (
            <form onSubmit={handleEmailSubmit} className="w-full max-w-[280px] mx-auto flex flex-col pt-1">
              
              {/* Tab Selector Pill - 6px - 8px below header text, 6px - 8px above inputs */}
              <div className="flex bg-white p-1 rounded-full border border-white/60 shadow-[inset_0_1.5px_3px_rgba(0,0,0,0.05)] w-full mb-2">
                <button
                  type="button"
                  onClick={() => {
                    setIsSignUp(false);
                    setError('');
                  }}
                  className={`flex-1 py-1.5 text-[11px] font-bold font-josefin uppercase tracking-widest rounded-full transition-all ${
                    !isSignUp
                      ? 'bg-white text-[var(--nb-charcoal)] shadow-[0_2px_6px_rgba(44,44,42,0.1)]'
                      : 'text-[var(--nb-charcoal)]/60 hover:text-[var(--nb-charcoal)]'
                  }`}
                >
                  Log In
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsSignUp(true);
                    setError('');
                  }}
                  className={`flex-1 py-1.5 text-[11px] font-bold font-josefin uppercase tracking-widest rounded-full transition-all ${
                    isSignUp
                      ? 'bg-white text-[var(--nb-charcoal)] shadow-[0_2px_6px_rgba(44,44,42,0.1)]'
                      : 'text-[var(--nb-charcoal)]/60 hover:text-[var(--nb-charcoal)]'
                  }`}
                >
                  Sign Up
                </button>
              </div>

              {/* Input container with exactly 6px-8px spacing */}
              <div className="flex flex-col gap-1.5">
                {/* Email Input */}
                <div className="relative">
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Email address"
                    className="w-full h-11 px-4 text-xs font-libre font-normal bg-white/70 border border-white/50 rounded-full text-[var(--nb-charcoal)] placeholder-[var(--nb-charcoal)]/40 focus:outline-none focus:border-dynamic-pink shadow-[inset_0_1px_2px_rgba(0,0,0,0.03)]"
                  />
                </div>

                {/* Password Input with optional eye icon toggling visibility */}
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={isSignUp ? 'Create password' : 'Password'}
                    className="w-full h-11 pl-4 pr-10 text-xs font-libre font-normal bg-white/70 border border-white/50 rounded-full text-[var(--nb-charcoal)] placeholder-[var(--nb-charcoal)]/40 focus:outline-none focus:border-dynamic-pink shadow-[inset_0_1px_2px_rgba(0,0,0,0.03)]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[var(--nb-charcoal)]/45 hover:text-[var(--nb-charcoal)] focus:outline-none"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>

                {/* Confirm Password (only for Sign Up) */}
                {isSignUp && (
                  <div className="relative animate-fade-in">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Confirm password"
                      className="w-full h-11 px-4 text-xs font-libre font-normal bg-white/70 border border-white/50 rounded-full text-[var(--nb-charcoal)] placeholder-[var(--nb-charcoal)]/40 focus:outline-none focus:border-dynamic-pink shadow-[inset_0_1px_2px_rgba(0,0,0,0.03)]"
                    />
                  </div>
                )}
              </div>

              {/* Error box with exactly 6-8px margin top/bottom if exists */}
              {error && (
                <div className="my-1.5 flex items-center gap-1.5 p-2 bg-rose-50 border border-rose-100 text-rose-800 rounded-xl text-[11px] font-libre font-normal text-left leading-tight animate-fade-in">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0 text-rose-500" />
                  <span>{error}</span>
                </div>
              )}

              {/* Submit button - positioned 6px-8px below error/fields */}
              <button
                type="submit"
                disabled={loading}
                className="mt-1.5 h-[46px] rounded-full bg-dynamic-pink border border-white/20 px-5 py-2.5 text-[12px] font-josefin font-bold tracking-widest uppercase leading-none text-white shadow-primary-btn-compact transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-[0.98] disabled:opacity-60"
              >
                {loading ? (
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : isSignUp ? (
                  'Create Account'
                ) : (
                  'Log In'
                )}
              </button>

              {/* Toggle text link - 6px-8px margin top */}
              <button
                type="button"
                onClick={() => {
                  setIsSignUp(!isSignUp);
                  setError('');
                }}
                className="mt-2 text-[11px] font-libre font-normal text-[var(--nb-primary)] hover:underline italic"
              >
                {isSignUp ? 'Already have an account? Log In' : "Don't have an account? Sign Up"}
              </button>
            </form>
          )}
        </div>

        {/* Footer */}
        <div className="text-center text-[10px] font-libre font-normal text-[var(--nb-secondary)]/75 leading-relaxed px-4 pb-1 select-none shrink-0 mt-2">
          By signing in, you agree to our{' '}
          <a href="https://notebox.app/terms" target="_blank" rel="noopener noreferrer" className="underline">
            Terms of Service
          </a>{' '}
          and{' '}
          <a href="https://notebox.app/privacy" target="_blank" rel="noopener noreferrer" className="underline">
            Privacy Policy
          </a>.{' '}
          Minimum age requirement is 18 years.
        </div>
      </div>
    </AppScreen>
  );
};
