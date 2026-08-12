import React, { useState } from 'react';
import { ModalShell } from '../components/ModalShell';
import { Heart, Compass, ShieldAlert, Sparkles, Sliders } from 'lucide-react';
import { EntitlementStatus } from '../shared/contracts';
import { resolveEntitlementAccess } from '../domain/entitlementAccess';

interface PerspectiveExpandedModalProps {
  isOpen: boolean;
  onClose: () => void;
  type: 'aligned' | 'objective' | 'unfiltered';
  content?: string;
  hardRead?: boolean;
  isPremium?: boolean;
  entitlementStatus: EntitlementStatus;
  onUpgradeClick?: () => void;
}

export const PerspectiveExpandedModal: React.FC<PerspectiveExpandedModalProps> = ({
  isOpen,
  onClose,
  type,
  content,
  hardRead,
  isPremium = false,
  entitlementStatus,
  onUpgradeClick,
}) => {
  const [localContentOffset, setLocalContentOffset] = useState(0);
  const [isScopeMenuOpen, setIsScopeMenuOpen] = useState(false);
  const [selectedScope, setSelectedScope] = useState('This note only');

  const contentVariants = {
    aligned: [
      'A supportive read of the saved Note.',
      'Another supportive read of the saved Note.'
    ],
    objective: [
      'A neutral read of the saved Note.',
      'Another neutral read of the saved Note.'
    ],
    unfiltered: [
      'A direct read of the saved Note.',
      'Another direct read of the saved Note.'
    ]
  };

  const handleSayItDifferently = () => {
    setLocalContentOffset((prev) => (prev + 1) % 2);
  };

  const contentMap = {
    aligned: {
      title: 'Aligned',
      icon: <Heart className="w-5 h-5 text-[var(--nb-rose-gold)]" />,
      heading: 'Feel understood, right now.',
      defaultSummary: contentVariants.aligned[localContentOffset],
    },
    objective: {
      title: 'Objective',
      icon: <Compass className="w-5 h-5 text-[var(--nb-rose-gold)]" />,
      heading: 'Outside perspective.',
      defaultSummary: contentVariants.objective[localContentOffset],
    },
    unfiltered: {
      title: 'Unfiltered',
      icon: <ShieldAlert className="w-5 h-5 text-[var(--nb-rose-gold)]" />,
      heading: 'No holding back.',
      defaultSummary: contentVariants.unfiltered[localContentOffset],
    }
  };

  const active = contentMap[type] || contentMap.aligned;
  
  // Use provided content if it exists and we haven't toggled "Say it differently", otherwise use our variants
  const displayContent = (localContentOffset === 0 && content && content.trim() !== '') ? content : active.defaultSummary;

  const entitlementAccess =
    resolveEntitlementAccess(
      entitlementStatus,
      isPremium
    );

  const isConfirmedFree =
    entitlementAccess ===
    'confirmed_free';

  const entitlementUnavailable =
    entitlementAccess ===
    'unavailable';

  const handleScopeSelect = (sc: string) => {
    const isPaidScope =
      sc === 'Include tagged people across Boxes';

    if (isPaidScope && entitlementUnavailable) {
      return;
    }

    if (isPaidScope && isConfirmedFree) {
      if (onUpgradeClick) {
        onUpgradeClick();
      }

      onClose();
      return;
    }

    setSelectedScope(sc);
    setIsScopeMenuOpen(false);
  };



  return (
    <ModalShell isOpen={isOpen} onClose={onClose}>
      <div className="space-y-4 p-2 text-center select-none">
        {/* Header Icon & Title */}
        <div className="flex flex-col items-center gap-2">
          <div className="w-12 h-12 rounded-full bg-[var(--nb-rose-gold)]/10 flex items-center justify-center">
            {active.icon}
          </div>
          <h2 className="text-sm font-black text-[var(--nb-charcoal)] tracking-tight flex items-center gap-1.5">
            {active.title}
            {type === 'unfiltered' && hardRead && (
              <span className="text-[9px] font-bold tracking-wider uppercase bg-[var(--nb-background-92)] text-[var(--nb-secondary)] px-1.5 py-0.5 rounded-[var(--nb-radius-chip)] border border-[var(--nb-surface)]/40">
                Hard read
              </span>
            )}
          </h2>
        </div>

        {/* Dynamic Detail Panel */}
        <div className="bg-[var(--nb-soft-cream)] border border-[var(--nb-surface)]/25 rounded-[var(--nb-radius-card)] p-4 text-left space-y-2 shadow-[inset_0_2px_4px_rgba(44,44,42,0.03)]">
          <h3 className="text-xs font-extrabold text-[var(--nb-charcoal)] leading-tight">
            {active.heading}
          </h3>
          <p className="text-[11px] text-[var(--nb-charcoal)] leading-relaxed font-bold">
            {displayContent}
          </p>
        </div>



        {/* Controls: Say it differently & Scope */}
        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={handleSayItDifferently}
            className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-[var(--nb-radius-card)] border border-[var(--nb-surface)]/35 bg-[var(--nb-background-92)] text-[10px] font-black text-[var(--nb-secondary)] transition-all cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5 text-[var(--nb-rose-gold)]" />
            <span>Say it differently</span>
          </button>

          <button
            onClick={() => setIsScopeMenuOpen(!isScopeMenuOpen)}
            className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-[var(--nb-radius-card)] border border-[var(--nb-surface)]/35 bg-[var(--nb-background-92)] text-[10px] font-black text-[var(--nb-secondary)] transition-all cursor-pointer"
          >
            <Sliders className="w-3.5 h-3.5 text-[var(--nb-rose-gold)]" />
            <span>Scope</span>
          </button>
        </div>

        {/* Scope Dropdown / Menu placeholder */}
        {isScopeMenuOpen && (
          <div className="bg-[var(--nb-background-92)] border border-[var(--nb-surface)]/35 rounded-[var(--nb-radius-card)] p-2 text-left space-y-1">
            <span className="text-[9px] font-bold text-[var(--nb-secondary)]/70 uppercase block px-1">Choose Scope</span>
            {['This note only', 'Include this Box history', 'Include tagged people across Boxes'].map((sc) => {
              const isPaidScope =
                sc === 'Include tagged people across Boxes';

              const isLocked =
                isPaidScope &&
                isConfirmedFree;

              const isUnavailable =
                isPaidScope &&
                entitlementUnavailable;

              return (
                <button
                  key={sc}
                  onClick={() => handleScopeSelect(sc)}
                  disabled={isUnavailable}
                  className={`w-full text-left px-2 py-1.5 rounded text-[10px] font-bold flex items-center justify-between cursor-pointer ${
                    selectedScope === sc 
                      ? 'bg-[var(--nb-rose-gold)]/10 text-[var(--nb-rose-gold)] font-extrabold' 
                      : 'text-[var(--nb-secondary)]'
                  }`}
                >
                  <span>{sc}</span>

                  {isLocked && (
                    <span className="text-[8px] opacity-75">
                      Locked
                    </span>
                  )}

                  {isUnavailable && (
                    <span className="text-[8px] opacity-75">
                      Unavailable
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        )}

        {/* Plain Disclaimer */}
        <div className="text-[10px] text-[var(--nb-secondary)]/60 font-bold italic pt-1">
          Perspective is optional. Your Note is primary.
        </div>

        <button
          onClick={onClose}
          className="w-full py-3.5 rounded-[22px] text-xs font-black text-white bg-[var(--nb-rose-gold)] active:scale-[0.98] transition-all cursor-pointer shadow-[var(--nb-shadow-soft)] text-center block"
        >
          Close
        </button>
      </div>
    </ModalShell>
  );
};
