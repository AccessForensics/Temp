import React from 'react';
import { Note } from '../types';
import { Tag, Paperclip, ChevronRight, Calendar } from 'lucide-react';
import { nb } from '../design/figmaPrimitives';
import { formatDate } from '../utils/date';
import { getPeopleForNote } from '../utils/personSelectors';
import { getReceiptsForNote } from '../utils/boxSelectors';

interface NoteCardProps {
  note: Note;
  boxName?: string;
  onClick?: () => void;
  compact?: boolean;
}

export const NoteCard: React.FC<NoteCardProps> = ({
  note,
  boxName,
  onClick,
  compact = false,
}) => {
  if (compact) {
    return (
      <div
        onClick={onClick}
        className="py-3.5 border-b border-[#2C2C2A]/5 flex items-center justify-between cursor-pointer transition-all active:opacity-80 group select-none"
      >
        <div className="flex-1 min-w-0 pr-3">
          <div className="flex items-center gap-2 mb-1 text-[10px] font-bold text-[var(--nb-charcoal)]/60">
            <span className="w-1.5 h-1.5 rounded-full bg-[var(--nb-rose-gold)] shrink-0" />
            <span className="truncate text-[13px] font-normal text-[var(--nb-charcoal)]/60 font-mono">{formatDate(note.createdAt || '')}</span>
            {boxName && (
              <span className="bg-[var(--nb-rose-gold)]/10 text-[var(--nb-rose-gold)] px-1.5 py-0.5 rounded-[var(--nb-radius-chip)] text-[9px] font-extrabold uppercase tracking-wide shrink-0 border border-[var(--nb-rose-gold)]/15">
                {boxName}
              </span>
            )}
          </div>
          <p className="text-xs text-[var(--nb-charcoal)] truncate font-bold leading-none">
            {note.text}
          </p>
        </div>
        <ChevronRight className="w-3.5 h-3.5 text-[var(--nb-charcoal)]/40 shrink-0 transition-colors" />
      </div>
    );
  }

  const noteReceipts = getReceiptsForNote(note.id);
  const notePeople = getPeopleForNote(note.id);

  const hasReceipts = noteReceipts.length > 0;
  const hasPeople = notePeople.length > 0;

  return (
    <div
      onClick={onClick}
      className={`${nb.card.base} cursor-pointer transition-all duration-200 active:scale-[0.99] flex flex-col gap-4 group select-none`}
    >
      <div className="flex justify-between items-center pb-2.5 border-b border-[#D8CEC7]/40 shrink-0">
        <div className="flex items-center gap-2 text-[13px] font-normal text-[var(--nb-charcoal)]/60">
          <Calendar className="w-4 h-4 text-[var(--nb-rose-gold)]" />
          <span className="font-mono">{formatDate(note.createdAt || '')}</span>
        </div>
        {boxName && (
          <span className="text-xs font-bold uppercase tracking-wider bg-[var(--nb-rose-gold)]/10 text-[var(--nb-rose-gold)] border border-[var(--nb-rose-gold)]/15 px-2.5 py-1 rounded-[var(--nb-radius-pill)]">
            {boxName}
          </span>
        )}
      </div>

      <p className="text-base text-[var(--nb-charcoal)] leading-relaxed line-clamp-3 font-extrabold transition-colors">
        {note.text}
      </p>

      {/* Receipts & Tags Row */}
      {(hasReceipts || hasPeople) && (
        <div className="flex flex-wrap gap-2 pt-2.5 border-t border-[#D8CEC7]/40">
          {hasReceipts && (
            <div className="flex items-center gap-1.5 text-xs text-[var(--nb-charcoal)]/60 bg-[var(--nb-charcoal)]/5 border border-[var(--nb-charcoal)]/10 px-2.5 py-1 rounded-[var(--nb-radius-pill)] font-bold">
              <Paperclip className="w-3.5 h-3.5 text-[var(--nb-rose-gold)]" />
              <span>{noteReceipts.length} receipt{noteReceipts.length > 1 ? 's' : ''}</span>
            </div>
          )}
          {hasPeople && (
            <div className="flex items-center gap-1.5 text-xs text-[var(--nb-rose-gold)] bg-[var(--nb-rose-gold)]/10 border border-[var(--nb-rose-gold)]/15 px-2.5 py-1 rounded-[var(--nb-radius-pill)] font-bold">
              <Tag className="w-3.5 h-3.5" />
              <span className="truncate max-w-[150px]">{notePeople.map(p => p.name).join(', ')}</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
