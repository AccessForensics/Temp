import React from 'react';
import { ModalShell } from '../components/ModalShell';
import { Button } from '../components/Buttons';
import { Lock } from 'lucide-react';

interface LockedBoxModalProps {
  isOpen: boolean;
  onClose: () => void;
  onUpgradeClick: () => void;
}

export const LockedBoxModal: React.FC<LockedBoxModalProps> = ({
  isOpen,
  onClose,
  onUpgradeClick,
}) => {
  return (
    <ModalShell isOpen={isOpen} onClose={onClose}>
      <div className="space-y-5 p-2 text-center select-none">
        {/* Modal Header */}
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-[var(--nb-secondary)]/10 flex items-center justify-center">
            <Lock className="w-5 h-5 text-[var(--nb-secondary)]" />
          </div>
          <div className="space-y-1">
            <h3 className="text-sm font-bold text-[var(--nb-text-primary)] tracking-tight">
              This Box is locked for new notes.
            </h3>
            <p className="text-xs text-[var(--nb-secondary)]/75 font-medium leading-relaxed">
              You can still read everything.
            </p>
          </div>
        </div>

        {/* Buttons */}
        <div className="space-y-2 pt-2">
          <Button
            id="btn-lockedbox-upgrade"
            onClick={onUpgradeClick}
            variant="primary"
          >
            Upgrade to keep adding
          </Button>
          <Button
            id="btn-lockedbox-cancel"
            onClick={onClose}
            variant="secondary"
          >
            Not now
          </Button>
        </div>
      </div>
    </ModalShell>
  );
};
