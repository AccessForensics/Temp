import React from 'react';
import { AppScreen } from '../components/AppScreen';
import { ScreenHeader } from '../components/ScreenHeader';
import { Pattern, ScreenName } from '../types';
import { EntitlementStatus } from '../shared/contracts';
import { resolveEntitlementAccess } from '../domain/entitlementAccess';
import { 
  Sparkles, 
  Activity, 
  ChevronRight, 
  Lock, 
  ArrowRight,
  Users,
  RefreshCw,
  CalendarDays,
  FileText
} from 'lucide-react';

interface PatternsPreviewProps {
  patterns: Pattern[];
  onSelectPattern: (id: string) => void;
  onNavigate: (screen: ScreenName) => void;
  onBack: () => void;
  isPremium?: boolean;
  entitlementStatus: EntitlementStatus;
}

export const PatternsPreview: React.FC<PatternsPreviewProps> = ({
  patterns = [],
  onSelectPattern,
  onNavigate,
  onBack,
  isPremium = false,
  entitlementStatus,
}) => {
  // We use the first pattern if available, or fall back to mock data
  const mainPattern = patterns[0] || {
    id: 'pattern-1',
    title: 'Repeated schedule changes',
    explanation: 'Several saved Notes mention plans changing after you asked for clarity.',
    supportingSnippets: [
      { date: 'Yesterday', boxName: 'Work', excerpt: 'Meeting moved after I asked.' },
      { date: 'Monday', boxName: 'Work', excerpt: 'The time changed again after I followed up.' },
    ],
  };

  const handleViewPattern = () => {
    onSelectPattern(mainPattern.id);
    onNavigate('patternDetail');
  };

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

  return (
    <AppScreen screenName="patternsPreview" className="animate-fade-in flex flex-col justify-between overflow-hidden bg-[var(--nb-background)]">
      <ScreenHeader title="Patterns" onBack={onBack} />

      <div className="flex-1 p-5 flex flex-col justify-between overflow-hidden min-h-0 space-y-5">
        
        {/* ENTITLEMENT STATE */}
        {entitlementUnavailable ? (
          <div className="flex flex-1 items-center justify-center p-6 text-center">
            <div className="space-y-2 max-w-sm">
              <h2 className="text-sm font-black text-[var(--nb-charcoal)] uppercase tracking-wider">
                Membership unavailable
              </h2>

              <p className="text-[11px] text-[var(--nb-charcoal)]/60 font-bold leading-relaxed">
                NoteBox could not confirm your membership right now. Try again after reconnecting.
              </p>
            </div>
          </div>
        ) : isConfirmedFree ? (
          <div className="flex flex-col flex-1 justify-between space-y-6">
            
            {/* Elegant Copy Board */}
            <div className="bg-gradient-to-b from-[#FAF9F6] via-[#EBEAE7] to-[#DCDAD6] border border-white/80 rounded-[28px] p-5 space-y-4 text-center select-none shadow-[0_12px_28px_-6px_rgba(44,44,42,0.12),_inset_0_2px_4px_rgba(255,255,255,0.95)] shrink-0">
              <div className="w-12 h-12 rounded-[18px] bg-gradient-to-b from-[#FAF9F6] via-[#EBEAE7] to-[#DCDAD6] border border-white/80 text-[var(--nb-rose-gold)] flex items-center justify-center mx-auto shadow-[0_4px_10px_rgba(44,44,42,0.05),_inset_0_1.5px_3px_rgba(255,255,255,0.95)]">
                <Sparkles className="w-5.5 h-5.5 text-[var(--nb-rose-gold)]" />
              </div>
              <div className="space-y-1.5">
                <h2 className="text-sm font-black text-[var(--nb-charcoal)] uppercase tracking-wider leading-snug">
                  Patterns help you see what keeps repeating.
                </h2>
                <p className="text-[10.5px] text-[var(--nb-charcoal)]/60 leading-relaxed font-bold max-w-[280px] mx-auto">
                  Upgrade to unlock grounded patterns with supporting snippets.
                </p>
              </div>

              {/* Upgrade Trigger Button */}
              <button
                onClick={() => onNavigate('upgrade')}
                className="w-full h-12 bg-dynamic-pink border border-white/25 text-white text-[10px] font-black uppercase tracking-widest rounded-xl shadow-[0_12px_28px_-6px_rgba(166,96,86,0.3),_inset_0_2px_4px_rgba(255,255,255,0.4)] flex items-center justify-center gap-2 active:scale-95 transition-all cursor-pointer mt-2"
              >
                <span>Upgrade to NoteBox Plus</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Locked Visual Preview Cards */}
            <div className="flex-1 space-y-3.5 select-none relative pb-4">
              <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-[var(--nb-background)] pointer-events-none z-10" />
              
              <span className="text-[9px] font-black text-[var(--nb-secondary)]/50 uppercase tracking-widest block text-center">
                PREMIUM PATTERN PREVIEW
              </span>

              {/* Blurred "I noticed something." Card */}
              <div className="bg-gradient-to-b from-[#FAF9F6] via-[#EBEAE7] to-[#DCDAD6] border border-white/80 rounded-[24px] p-4.5 space-y-2.5 opacity-40 blur-[1px] shadow-[0_8px_20px_-4px_rgba(44,44,42,0.08),_inset_0_2px_4px_rgba(255,255,255,0.95)]">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-[var(--nb-rose-gold)]" />
                  <span className="text-[10px] font-black text-[var(--nb-charcoal)] uppercase tracking-wider">
                    I noticed something.
                  </span>
                </div>
                <div className="h-3.5 bg-[var(--nb-charcoal)]/15 rounded-md w-3/4 animate-pulse" />
                <div className="h-3 bg-[var(--nb-charcoal)]/10 rounded-md w-5/6 animate-pulse" />
              </div>

              {/* Blurred Note snippets preview */}
              <div className="bg-gradient-to-b from-[#FAF9F6] via-[#EBEAE7] to-[#DCDAD6] border border-white/80 rounded-[24px] p-4.5 space-y-2 opacity-40 blur-[1px] shadow-[0_8px_20px_-4px_rgba(44,44,42,0.08),_inset_0_2px_4px_rgba(255,255,255,0.95)]">
                <span className="text-[8px] font-black text-[var(--nb-charcoal)]/50 uppercase tracking-wider block">
                  Note previews
                </span>
                <div className="space-y-1.5">
                  <div className="h-2.5 bg-[var(--nb-charcoal)]/10 rounded w-1/2" />
                  <div className="h-2.5 bg-[var(--nb-charcoal)]/10 rounded w-2/3" />
                </div>
              </div>

              {/* Faded Detail Blocks with Lock Badges */}
              <div className="grid grid-cols-3 gap-2 opacity-40 blur-[1px]">
                <div className="bg-white border border-black/[0.015] p-3 rounded-xl flex flex-col items-center justify-center text-center shadow-sm">
                  <Users className="w-4 h-4 text-[var(--nb-charcoal)]/60 mb-1" />
                  <span className="text-[8px] font-black text-[var(--nb-charcoal)]/60 uppercase">People</span>
                </div>
                <div className="bg-white border border-black/[0.015] p-3 rounded-xl flex flex-col items-center justify-center text-center shadow-sm">
                  <RefreshCw className="w-4 h-4 text-[var(--nb-charcoal)]/60 mb-1" />
                  <span className="text-[8px] font-black text-[var(--nb-charcoal)]/60 uppercase">Sequence</span>
                </div>
                <div className="bg-white border border-black/[0.015] p-3 rounded-xl flex flex-col items-center justify-center text-center shadow-sm">
                  <CalendarDays className="w-4 h-4 text-[var(--nb-charcoal)]/60 mb-1" />
                  <span className="text-[8px] font-black text-[var(--nb-charcoal)]/60 uppercase">Frequency</span>
                </div>
              </div>

            </div>

          </div>
        ) : (
          /* PREMIUM FUNCTIONAL STATE */
          <div className="flex flex-col flex-1 justify-between space-y-4">
            
            <div className="space-y-4 flex-1">
              
              {/* Premium Intro Banner: "I noticed something." */}
              <div className="bg-white border border-black/[0.015] rounded-[28px] p-4.5 flex gap-3 shadow-[0_8px_16px_-4px_rgba(44,44,42,0.03)] animate-fade-in text-left">
                <div className="w-9 h-9 rounded-[14px] bg-white border border-black/[0.015] text-[var(--nb-rose-gold)] flex items-center justify-center shrink-0 shadow-sm">
                  <Sparkles className="w-4.5 h-4.5 text-[var(--nb-rose-gold)]" />
                </div>
                <div className="min-w-0 space-y-1">
                  <span className="text-[9px] font-black text-[var(--nb-rose-gold)] uppercase tracking-wider block">
                    NoteBox Pattern
                  </span>
                  <h3 className="text-xs font-black text-[var(--nb-charcoal)] uppercase tracking-wider leading-none">
                    I noticed something.
                  </h3>
                  <p className="text-[10px] text-[var(--nb-charcoal)]/60 font-bold leading-relaxed">
                    A sequence is recurring inside your <span className="font-extrabold text-[var(--nb-charcoal)]">Work</span> box.
                  </p>
                </div>
              </div>

              {/* Main Insight Card */}
              <div 
                onClick={handleViewPattern}
                className="bg-white border border-black/[0.015] rounded-[28px] p-5 space-y-4 shadow-[0_12px_24px_-6px_rgba(44,44,42,0.04),_0_4px_12px_rgba(44,44,42,0.03)] text-left cursor-pointer transition-all hover:shadow-md"
              >
                <div className="flex items-center gap-1.5 text-[9px] font-black text-[var(--nb-rose-gold)] uppercase tracking-widest">
                  <Activity className="w-3.5 h-3.5" />
                  <span>Pattern Identified</span>
                </div>

                <div className="space-y-1">
                  <h4 className="text-xs font-black text-[var(--nb-charcoal)] uppercase tracking-wider leading-snug">
                    {mainPattern.title}
                  </h4>
                  <p className="text-[10.5px] text-[var(--nb-charcoal)]/60 font-bold leading-relaxed">
                    {mainPattern.explanation}
                  </p>
                </div>

                 {/* Supporting snippets preview section */}
                 <div className="pt-3 border-t border-[#D8CEC7]/40 space-y-2.5">
                   <span className="text-[8px] font-black text-[var(--nb-charcoal)]/50 uppercase tracking-wider block">
                     Supporting snippets preview
                   </span>
                   
                   <div className="space-y-1.5">
                     {(mainPattern.supportingSnippets || []).map((excerptItem, i) => (
                       <div key={i} className="flex items-start gap-1.5 text-[9.5px] font-bold text-[var(--nb-charcoal)] leading-tight bg-gradient-to-b from-[#FAF9F6] to-[#EBEAE7] p-2 rounded-lg border border-white/80 shadow-[inset_0_1px_2px_rgba(255,255,255,0.95)]">
                         <FileText className="w-3 h-3 text-[var(--nb-rose-gold)] shrink-0 mt-0.5" />
                         <span className="truncate">"{excerptItem.excerpt}"</span>
                       </div>
                     ))}
                   </div>
                 </div>
              </div>

              {/* Grid of details cards */}
              <div className="grid grid-cols-1 gap-2.5">
                
                {/* People pattern card */}
                <div className="bg-white border border-black/[0.015] p-4 rounded-[22px] flex items-center gap-3.5 text-left select-none shadow-[0_6px_12px_rgba(44,44,42,0.02)]">
                  <div className="w-8 h-8 rounded-xl bg-white border border-black/[0.015] flex items-center justify-center text-[var(--nb-rose-gold)] shrink-0 shadow-sm">
                    <Users className="w-4 h-4 text-[var(--nb-rose-gold)]" />
                  </div>
                  <div className="min-w-0">
                    <span className="text-[8px] font-black text-[var(--nb-charcoal)]/50 uppercase tracking-widest block leading-none">
                      People involved
                    </span>
                    <p className="text-[10px] font-black text-[var(--nb-charcoal)] mt-1 truncate leading-tight">
                      Susan is involved in 100% of occurrences.
                    </p>
                  </div>
                </div>

                {/* Recurring sequence card */}
                <div className="bg-white border border-black/[0.015] p-4 rounded-[22px] flex items-center gap-3.5 text-left select-none shadow-[0_6px_12px_rgba(44,44,42,0.02)]">
                  <div className="w-8 h-8 rounded-xl bg-white border border-black/[0.015] flex items-center justify-center text-[var(--nb-charcoal)]/60 shrink-0 shadow-sm">
                    <RefreshCw className="w-4 h-4 text-[var(--nb-charcoal)]/60" />
                  </div>
                  <div className="min-w-0">
                    <span className="text-[8px] font-black text-[var(--nb-charcoal)]/50 uppercase tracking-widest block leading-none">
                      Observed sequence
                    </span>
                    <p className="text-[10px] font-black text-[var(--nb-charcoal)] mt-1 truncate leading-tight">
                      Time modification follows clarification request.
                    </p>
                  </div>
                </div>

                {/* Frequency note card */}
                <div className="bg-white border border-black/[0.015] p-4 rounded-[22px] flex items-center gap-3.5 text-left select-none shadow-[0_6px_12px_rgba(44,44,42,0.02)]">
                  <div className="w-8 h-8 rounded-xl bg-white border border-black/[0.015] flex items-center justify-center text-[var(--nb-rose-gold)] shrink-0 shadow-sm">
                    <CalendarDays className="w-4 h-4 text-[var(--nb-rose-gold)]" />
                  </div>
                  <div className="min-w-0">
                    <span className="text-[8px] font-black text-[var(--nb-charcoal)]/50 uppercase tracking-widest block leading-none">
                      Pattern frequency
                    </span>
                    <p className="text-[10px] font-black text-[var(--nb-charcoal)] mt-1 truncate leading-tight">
                      Occurs multiple times weekly in Work box.
                    </p>
                  </div>
                </div>

              </div>

            </div>

            {/* Sticky View pattern CTA */}
            <div className="pt-2 select-none shrink-0">
              <button
                onClick={handleViewPattern}
                className="w-full h-12 bg-dynamic-pink border border-white/25 text-white font-black text-xs uppercase tracking-widest rounded-2xl flex items-center justify-center gap-1.5 shadow-[0_12px_28px_-6px_rgba(166,96,86,0.3),_inset_0_2px_4px_rgba(255,255,255,0.4)] active:scale-[0.98] transition-all cursor-pointer"
              >
                <span>View this pattern</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

          </div>
        )}

        {/* Footer info block */}
        <div className="pt-3.5 border-t border-[var(--nb-surface)]/15 text-center select-none shrink-0">
          <p className="text-[8px] text-[var(--nb-secondary)]/60 leading-normal font-semibold">
            NoteBox matches sequences and keywords objectively. We never provide medical or legal claims.
          </p>
        </div>

      </div>
    </AppScreen>
  );
};
