import React from 'react';

interface OnboardingFeatureHighlightProps {
  stepNumber: number;
  totalSteps?: number;
  featureTitle: string;
  featureBadge?: string;
  description: string;
  actionLabel: string;
  onAction: () => void;
  isOpen: boolean;
  onClose?: () => void;
  highlightTargetText?: string;
}

export const OnboardingFeatureHighlight: React.FC<OnboardingFeatureHighlightProps> = ({
  stepNumber,
  totalSteps = 7,
  featureTitle,
  featureBadge = 'Onboarding Feature',
  description,
  actionLabel,
  onAction,
  isOpen,
  onClose,
  highlightTargetText,
}) => {
  if (!isOpen) return null;

  return (
    <div className="z-50 w-full animate-fade-in my-2 touch-manipulation">
      <div className="bg-[#2E2A28] text-white p-4 rounded-2xl shadow-[0_16px_36px_-8px_rgba(46,42,40,0.35)] border border-white/15 relative overflow-hidden pointer-events-auto">
        {/* Soft Accent Radial Glow */}
        <div 
          className="absolute top-0 right-0 w-32 h-32 rounded-full opacity-25 pointer-events-none blur-2xl"
          style={{ background: 'radial-gradient(circle, #D98D78 0%, transparent 70%)' }}
        />

        <div className="relative z-10 space-y-2.5">
          {/* Header Row */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <span className="bg-[#D98D78] text-white text-[9px] font-black uppercase tracking-wider px-2.5 py-1 rounded-full flex items-center">
                <span>Feature {stepNumber} of {totalSteps}</span>
              </span>
              {featureBadge && (
                <span className="text-[9px] font-bold text-white/60 uppercase tracking-widest hidden sm:inline">
                  {featureBadge}
                </span>
              )}
            </div>

            {onClose && (
              <button 
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onClose();
                }}
                className="text-white/60 hover:text-white px-2 py-1 text-[11px] font-bold transition-colors cursor-pointer touch-manipulation active:scale-90"
                title="Dismiss tip"
              >
                ✕
              </button>
            )}
          </div>

          {/* Title & Description */}
          <div className="space-y-1">
            <h4 className="text-sm font-bold text-white tracking-tight">
              {featureTitle}
            </h4>
            <p className="text-[12px] text-white/85 leading-relaxed font-normal">
              {description}
            </p>
          </div>

          {/* Target callout pill if specified */}
          {highlightTargetText && (
            <div className="bg-white/10 backdrop-blur-md rounded-lg p-2 border border-white/10 text-[11px] text-[#E9C8C2] font-semibold">
              <span>{highlightTargetText}</span>
            </div>
          )}

          {/* Primary Action Button */}
          <div className="pt-1 flex items-center justify-end">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onAction();
              }}
              className="px-4 py-2.5 bg-[#D98D78] hover:bg-[#C97D68] active:bg-[#B76E79] text-white text-[11px] font-black uppercase tracking-wider rounded-xl transition-all shadow-sm active:scale-95 cursor-pointer flex items-center justify-center min-h-[40px] touch-manipulation"
            >
              <span>{actionLabel}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
