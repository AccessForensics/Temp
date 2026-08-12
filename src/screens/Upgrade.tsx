import React, { useState } from 'react';
import { AppScreen } from '../components/AppScreen';
import { ScreenHeader } from '../components/ScreenHeader';
import { Button } from '../components/Buttons';
import { Check, Star, Sparkles, AlertTriangle } from 'lucide-react';
import { isPrototypeMode } from '../services/apiAdapter';
import { EntitlementStatus } from '../shared/contracts';
import { resolveEntitlementAccess } from '../domain/entitlementAccess';

interface UpgradeProps {
  isPremium: boolean;
  entitlementStatus: EntitlementStatus;
  onPurchase: () => Promise<void>;
  onRestore: () => Promise<void>;
  onBack: () => void;
}

export const Upgrade: React.FC<UpgradeProps> = ({
  isPremium,
  entitlementStatus,
  onPurchase,
  onRestore,
  onBack,
}) => {
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const appIsPrototypeMode =
    isPrototypeMode();

  const entitlementAccess =
    resolveEntitlementAccess(
      entitlementStatus,
      isPremium
    );

  const isConfirmedPremium =
    entitlementAccess ===
    'confirmed_premium';

  const entitlementUnavailable =
    entitlementAccess ===
    'unavailable';

  const handleUnlock = async () => {
    if (entitlementUnavailable) {
      setErrorMsg(
        'NoteBox could not confirm your membership. Purchase is temporarily unavailable.'
      );
      return;
    }

    if (!appIsPrototypeMode) {
      setErrorMsg('Plus requires backend entitlement routes before this build can unlock paid access.');
      return;
    }
    setLoading(true);
    setErrorMsg(null);
    try {
      await onPurchase();
    } catch (err: any) {
      setErrorMsg(err.message || 'Purchase failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleRestore = async () => {
    if (entitlementUnavailable) {
      setErrorMsg(
        'NoteBox could not confirm your membership. Restore is temporarily unavailable.'
      );
      return;
    }

    if (!appIsPrototypeMode) {
      setErrorMsg('Plus requires backend entitlement routes before this build can unlock paid access.');
      return;
    }
    setLoading(true);
    setErrorMsg(null);
    try {
      await onRestore();
    } catch (err: any) {
      setErrorMsg(err.message || 'Restore failed.');
    } finally {
      setLoading(false);
    }
  };

  const featureBullets = [
    'Unlimited Boxes',
    'Unlimited Notes',
    'Receipts attached',
    'Patterns & Perspectives',
    'Comprehensive Export',
    'Direct Editing'
  ];

  return (
    <AppScreen 
      screenName="upgrade" 
      className="animate-fade-in flex flex-col h-full w-full bg-[var(--nb-background)] overflow-hidden"
    >
      {/* 1. Sticky Navigation Header */}
      <ScreenHeader title="NoteBox Plus" onBack={onBack} />

      {/* 2. Main Paywall content container */}
      <div className="flex-1 overflow-hidden px-4.5 py-2 space-y-3 no-scrollbar min-h-0 flex flex-col justify-between">
        <div className="max-w-[345px] mx-auto w-full flex flex-col space-y-2.5 flex-1 min-h-0 justify-around">
          
          {!appIsPrototypeMode && (
            <div className="bg-amber-50 border border-amber-200 text-amber-800 rounded-xl p-3 text-center text-[11px] font-bold flex items-center justify-center gap-1.5 shadow-[0_2px_8px_rgba(0,0,0,0.05)]">
              <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
              <span>Plus requires backend entitlement routes before this build can unlock paid access.</span>
            </div>
          )}

          {/* Main Glass Paywall Banner */}
          <div className="bg-light-glass border border-white/85 rounded-[28px] p-5 text-center space-y-2.5 shadow-[0_12px_28px_rgba(44,44,42,0.04),_inset_0_1.5px_3px_rgba(255,255,255,0.96)] w-full select-none">
            <div className="flex justify-center mb-0.5">
              <div className="bg-dynamic-pink border border-white/20 text-white text-[10px] font-black uppercase tracking-widest px-3.5 py-1 rounded-full flex items-center gap-1 shadow-[0_4px_10px_rgba(166,96,86,0.15)]">
                <Star className="w-3 h-3 fill-current text-white animate-pulse" />
                <span>NoteBox Plus</span>
              </div>
            </div>
            
            <h3 className="text-[14.5px] font-black text-[var(--nb-charcoal)] font-syne tracking-tight leading-tight">
              {entitlementUnavailable
                ? 'Membership unavailable'
                : isConfirmedPremium
                  ? 'You are a Plus Member'
                  : 'Upgrade to NoteBox Plus'}
            </h3>
            
            <p className="text-[10.5px] text-[var(--nb-charcoal)]/70 font-bold leading-relaxed max-w-[250px] mx-auto">
              {entitlementUnavailable
                ? 'NoteBox could not confirm your membership. Purchase and restore actions are temporarily unavailable.'
                : isConfirmedPremium
                  ? 'All premium features are fully active on your account.'
                  : 'Unlock comprehensive exports, unlimited Boxes, and deeper insights.'}
            </p>
          </div>

          {/* Spacing optimization description text */}
          <div className="text-center py-0.5 select-none">
            <p className="text-[11px] text-[var(--nb-secondary)] max-w-[280px] mx-auto font-extrabold leading-normal tracking-wide">
              Create unlimited Boxes, more Notes, and access comprehensive PDF/CSV export capabilities.
            </p>
          </div>

          {/* Feature Highlights Grid - Premium Glassmorphism Cards */}
          <div className="grid grid-cols-2 gap-2.5 w-full select-none">
            {featureBullets.map((feat, idx) => (
              <div
                key={idx}
                className="bg-light-glass border border-white/80 rounded-[20px] py-2 px-3 flex gap-2.5 items-center shadow-[0_8px_18px_rgba(44,44,42,0.03),_inset_0_1px_2px_rgba(255,255,255,0.95)]"
              >
                <div className="w-5 h-5 rounded-full bg-[var(--nb-rose-gold)]/10 border border-[var(--nb-rose-gold)]/20 flex items-center justify-center shrink-0">
                  <Check className="w-3 h-3 text-[var(--nb-rose-gold)] stroke-[3]" />
                </div>
                <span className="text-[10.5px] font-black text-[var(--nb-charcoal)] leading-tight tracking-tight">
                  {feat}
                </span>
              </div>
            ))}
          </div>
          
        </div>
      </div>

      {/* 3. Sticky Action Buttons Container (Always docked at bottom, never overlaps) */}
      <div className="border-t border-[var(--nb-surface)]/15 bg-[var(--nb-background)]/80 backdrop-blur-md px-4.5 pt-3 pb-5 shrink-0 select-none w-full max-w-[345px] mx-auto space-y-2.5">
        {errorMsg && (
          <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl p-2.5 text-center text-[11px] font-bold flex items-center justify-center gap-1.5 shadow-[0_2px_8px_rgba(0,0,0,0.05)]">
            <AlertTriangle className="w-3.5 h-3.5 text-red-600 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {isConfirmedPremium ? (
          <div className="space-y-2">
            <div className="bg-light-glass border border-white/90 text-[var(--nb-rose-gold)] rounded-[18px] p-2.5 text-center text-[11.5px] font-black flex items-center justify-center gap-2 shadow-[0_6px_16px_rgba(44,44,42,0.03),_inset_0_1px_1.5px_rgba(255,255,255,0.95)]">
              <Sparkles className="w-4 h-4 text-[var(--nb-rose-gold)] animate-pulse" />
              <span>Premium Access Active</span>
            </div>
            <Button onClick={onBack} variant="primary">
              Return to NoteBox
            </Button>
          </div>
        ) : entitlementUnavailable ? (
          <div className="space-y-2">
            <div className="bg-amber-50 border border-amber-200 text-amber-800 rounded-[18px] p-3 text-center text-[11px] font-bold">
              Membership unavailable. Try again after reconnecting.
            </div>

            <Button
              onClick={onBack}
              variant="primary"
            >
              Return to NoteBox
            </Button>
          </div>
        ) : (
          <div className="space-y-2">
            <Button
              id="btn-trigger-purchase"
              onClick={handleUnlock}
              variant="primary"
              disabled={loading || entitlementUnavailable}
            >
              {loading ? "Processing..." : "Upgrade to Plus — $4.99/mo"}
            </Button>
            <Button
              id="btn-trigger-restore"
              onClick={handleRestore}
              variant="secondary"
              disabled={loading || entitlementUnavailable}
            >
              Restore Purchases
            </Button>
            <Button
              id="btn-upgrade-cancel"
              onClick={onBack}
              variant="secondary"
              disabled={loading || entitlementUnavailable}
            >
              Not now
            </Button>
          </div>
        )}

        <p className="text-[8.5px] text-[var(--nb-secondary)]/60 text-center leading-normal font-bold max-w-[270px] mx-auto">
          Subscription automatically renews monthly. Cancel anytime in your Account settings.
        </p>
      </div>
    </AppScreen>
  );
};
