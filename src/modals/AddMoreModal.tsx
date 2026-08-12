import React, { useState } from 'react';
import { ModalShell } from '../components/ModalShell';
import { Button } from '../components/Buttons';
import { Textarea } from '../components/Inputs';
import { TagPeopleSheet } from './TagPeopleSheet';
import { UserPlus } from 'lucide-react';

interface AddMoreModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (text: string, people: string[]) => void;
  allPeople: string[];
}

export const AddMoreModal: React.FC<AddMoreModalProps> = ({
  isOpen,
  onClose,
  onSave,
  allPeople,
}) => {
  const [text, setText] = useState('');
  const [people, setPeople] = useState<string[]>([]);
  const [modalAllPeople, setModalAllPeople] = useState<string[]>(allPeople);

  const [isPeopleSheetOpen, setIsPeopleSheetOpen] = useState(false);

  const handleSave = () => {
    if (!text.trim()) return;
    onSave(text, people);
    setText('');
    setPeople([]);
  };

  return (
    <>
      <ModalShell isOpen={isOpen} onClose={onClose}>
        <div className="space-y-4 text-left select-none">
          {/* Header */}
          <div className="space-y-1">
            <h3 className="text-base font-bold text-[var(--nb-text-primary)]">
              Add more
            </h3>
            <p className="text-xs text-[var(--nb-secondary)]/80 font-medium">
              This keeps the original note intact.
            </p>
          </div>

          {/* Textarea */}
          <div className="space-y-1">
            <Textarea
              id="textarea-add-more"
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Type your additional details or updates here..."
              className="placeholder:text-[var(--nb-warm-taupe)] placeholder:opacity-100 font-medium"
              rows={4}
            />
          </div>

          {/* Action Row */}
          <div className="flex justify-start">
            <button
              type="button"
              onClick={() => setIsPeopleSheetOpen(true)}
              className="py-2 px-4 rounded-[var(--nb-radius-card)] border border-[var(--nb-secondary-18)] bg-[var(--nb-background-92)] text-[11px] font-bold text-[var(--nb-secondary)] flex items-center justify-center gap-1.5 transition-all cursor-pointer"
            >
              <UserPlus className="w-3.5 h-3.5 text-[var(--nb-primary)]" />
              <span>Tag People</span>
            </button>
          </div>

          {/* Tagged People Preview */}
          {people.length > 0 && (
            <div className="flex flex-wrap gap-1.5 p-2 bg-[var(--nb-background)]/45 border border-[var(--nb-surface)]/15 rounded-[var(--nb-radius-card)]">
              {people.map((p, i) => (
                <span
                  key={i}
                  className="bg-[var(--nb-primary)]/10 text-[var(--nb-primary)] border border-[var(--nb-primary)]/20 px-2 py-0.5 rounded-full text-[9px] font-semibold flex items-center gap-1 cursor-pointer"
                  onClick={() => setPeople((prev) => prev.filter((item) => item !== p))}
                >
                  👤 {p} <span className="opacity-60 text-[8px]">✕</span>
                </span>
              ))}
            </div>
          )}

          {/* CTA Buttons */}
          <div className="space-y-2 pt-2">
            <Button
              id="btn-add-more-save"
              onClick={handleSave}
              disabled={!text.trim()}
              variant="primary"
              className="w-full"
            >
              Save Add More
            </Button>
            <Button
              id="btn-add-more-close"
              onClick={onClose}
              variant="secondary"
              className="w-full"
            >
              Cancel
            </Button>
          </div>
        </div>
      </ModalShell>

      {/* Embedded tag people sheet */}
      <TagPeopleSheet
        isOpen={isPeopleSheetOpen}
        onClose={() => setIsPeopleSheetOpen(false)}
        allPeople={modalAllPeople}
        taggedPeople={people}
        onTogglePerson={(person) => setPeople((prev) => prev.includes(person) ? prev.filter((p) => p !== person) : [...prev, person])}
        onAddNewPerson={(person) => setModalAllPeople((prev) => [...prev, person])}
      />
    </>
  );
};
