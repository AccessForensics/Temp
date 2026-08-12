import React from 'react';
import { AppScreen } from '../components/AppScreen';
import { ScreenHeader } from '../components/ScreenHeader';
import { Pattern } from '../types';
import { Button } from '../components/Buttons';
import { Activity, FileText } from 'lucide-react';

interface PatternDetailProps {
  pattern: Pattern | null;
  onBack: () => void;
  onViewRelatedNotes?: () => void;
  onViewThroughPerspective?: () => void;
}

export const PatternDetail: React.FC<PatternDetailProps> = ({
  pattern,
  onBack,
  onViewRelatedNotes = () => {},
  onViewThroughPerspective = () => {},
}) => {
  if (!pattern) {
    return (
      <AppScreen screenName="patternDetail" className="animate-fade-in flex flex-col overflow-hidden">
        <ScreenHeader title="Pattern Detail" onBack={onBack} />
        <div className="flex-1 flex items-center justify-center text-[var(--nb-secondary)]">
          No active pattern details found.
        </div>
      </AppScreen>
    );
  }

  const displayedExcerpts = (pattern.supportingSnippets || []).slice(0, 3);

  return (
    <AppScreen screenName="patternDetail" className="animate-fade-in flex flex-col justify-between overflow-hidden">
      <ScreenHeader title="Pattern Detail" onBack={onBack} />

      <div className="flex-1 p-5 flex flex-col justify-between overflow-hidden">
        {/* Main Content (Enforce No Scroll) */}
        <div className="flex-1 flex flex-col justify-between overflow-hidden space-y-3.5">
          {/* Pattern summary header block */}
          <div className="bg-gradient-to-b from-[#FAF9F6] via-[#EBEAE7] to-[#DCDAD6] border border-white/80 p-4 rounded-2xl flex items-center gap-3 select-none shadow-[0_8px_20px_-4px_rgba(44,44,42,0.08),_inset_0_2px_4px_rgba(255,255,255,0.95)] shrink-0">
            <div className="w-8.5 h-8.5 bg-gradient-to-b from-[#FAF9F6] via-[#EBEAE7] to-[#DCDAD6] border border-white/80 text-[var(--nb-rose-gold)] rounded-xl flex items-center justify-center shrink-0 shadow-sm">
              <Activity className="w-4.5 h-4.5 text-[var(--nb-rose-gold)]" />
            </div>
            <div className="min-w-0">
              <h3 className="text-[13px] font-black text-[var(--nb-charcoal)] leading-tight truncate uppercase tracking-wider">
                {pattern.title}
              </h3>
            </div>
          </div>

          {/* Section: What NoteBox noticed */}
          <div className="space-y-1.5 shrink-0">
            <span className="text-[10px] font-black text-[var(--nb-charcoal)]/60 uppercase tracking-wider block select-none">
              What NoteBox noticed
            </span>
            <div className="bg-gradient-to-b from-[#FAF9F6] via-[#EBEAE7] to-[#DCDAD6] border border-white/80 p-4 rounded-2xl text-[12px] text-[var(--nb-charcoal)] leading-relaxed font-bold shadow-[0_6px_16px_-3px_rgba(44,44,42,0.06),_inset_0_1.5px_3px_rgba(255,255,255,0.95)]">
              {pattern.explanation}
            </div>
          </div>

          {/* Supporting snippets (cap at 3) */}
          <div className="flex-1 flex flex-col justify-start space-y-2.5 overflow-hidden">
            <span className="text-[10px] font-black text-[var(--nb-charcoal)]/60 uppercase tracking-wider block select-none shrink-0">
              Supporting snippets ({displayedExcerpts.length} shown)
            </span>

            {displayedExcerpts.length > 0 ? (
              <div className="space-y-2.5 flex-1 overflow-hidden">
                {displayedExcerpts.map((excerptItem, idx) => (
                  <div
                    key={idx}
                    className="bg-gradient-to-b from-[#FAF9F6] via-[#EBEAE7] to-[#DCDAD6] border border-white/80 rounded-xl p-4 flex flex-col gap-2.5 animate-fade-in shadow-[0_6px_16px_-3px_rgba(44,44,42,0.06),_inset_0_1.5px_3px_rgba(255,255,255,0.95)]"
                  >
                    <div className="flex justify-between items-center text-[9px] font-mono text-[var(--nb-charcoal)]/60 select-none shrink-0">
                       <div className="flex items-center gap-1">
                        <FileText className="w-3.5 h-3.5 text-[var(--nb-charcoal)]/40" />
                        <span className="font-bold">DATE: {excerptItem.date}</span>
                      </div>
                      <span className="bg-gradient-to-b from-[#FAF9F6] to-[#EBEAE7] border border-white/80 text-[var(--nb-charcoal)]/80 px-2.5 py-0.5 rounded font-black shadow-[0_2px_4px_rgba(44,44,42,0.02)] uppercase tracking-wider">
                        BOX: {excerptItem.boxName}
                      </span>
                    </div>

                    <p className="text-[11.5px] text-[var(--nb-charcoal)] italic leading-relaxed font-bold pl-2.5 border-l-2 border-[var(--nb-rose-gold)] bg-gradient-to-b from-[#FAF9F6]/50 to-[#EBEAE7]/50 p-2.5 rounded-r-lg line-clamp-2">
                      Snippet: "{excerptItem.excerpt}"
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-[10px] text-[var(--nb-secondary)]/65 italic py-2 shrink-0">
                No supporting snippets available.
              </p>
            )}
          </div>
        </div>

        {/* Actions */}
        <div className="pt-4 border-t border-[var(--nb-surface)]/15 bg-transparent space-y-2 shrink-0 max-w-[260px] mx-auto w-full">
          <Button
            id="btn-pattern-view-notes"
            onClick={onViewRelatedNotes}
            variant="primary"
          >
            View related Notes
          </Button>
          <Button
            id="btn-pattern-view-perspective"
            onClick={onViewThroughPerspective}
            variant="secondary"
          >
            View through Perspective
          </Button>
        </div>
      </div>
    </AppScreen>
  );
};
