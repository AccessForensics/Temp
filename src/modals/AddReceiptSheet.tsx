import React from 'react';
import { BottomSheetShell } from '../components/BottomSheetShell';
import { Camera, Image, FileText, Mic, Link as LinkIcon, X } from 'lucide-react';

interface AddReceiptSheetProps {
  isOpen: boolean;
  onClose: () => void;
  attachedReceipts: string[];
  onAddReceipt: (filename: string) => void;
  onRemoveReceipt: (filename: string) => void;
}

export const AddReceiptSheet: React.FC<AddReceiptSheetProps> = ({
  isOpen,
  onClose,
  attachedReceipts,
  onAddReceipt,
}) => {
  const handleOptionSelect = (filename: string) => {
    onAddReceipt(filename);
    onClose();
  };

  return (
    <BottomSheetShell isOpen={isOpen} onClose={onClose} title="Add Receipt">
      <div className="space-y-3 pb-4">
        {/* Compact tactile option list */}
        <div className="space-y-2 select-none">
          <button
            onClick={() => handleOptionSelect('screenshot.png')}
            className="w-full flex items-center gap-3 p-3 bg-[var(--nb-background-92)] border border-[var(--nb-secondary-18)] rounded-[var(--nb-radius-card)] active:scale-[0.99] transition-all cursor-pointer text-left"
          >
            <div className="w-8 h-8 rounded-full bg-[var(--nb-primary)]/10 flex items-center justify-center text-[var(--nb-primary)]">
              <Camera className="w-4 h-4" />
            </div>
            <div>
              <div className="text-xs font-bold text-[var(--nb-text-primary)]">Add Screenshot</div>
              <div className="text-[10px] text-[var(--nb-secondary)]/70">Attach a captured screen image</div>
            </div>
          </button>

          <button
            onClick={() => handleOptionSelect('photo_library_receipt.png')}
            className="w-full flex items-center gap-3 p-3 bg-[var(--nb-background-92)] border border-[var(--nb-secondary-18)] rounded-[var(--nb-radius-card)] active:scale-[0.99] transition-all cursor-pointer text-left"
          >
            <div className="w-8 h-8 rounded-full bg-[var(--nb-primary)]/10 flex items-center justify-center text-[var(--nb-primary)]">
              <Image className="w-4 h-4" />
            </div>
            <div>
              <div className="text-xs font-bold text-[var(--nb-text-primary)]">Photo Library</div>
              <div className="text-[10px] text-[var(--nb-secondary)]/70">Select from your saved photos</div>
            </div>
          </button>

          <button
            onClick={() => handleOptionSelect('receipt_document.pdf')}
            className="w-full flex items-center gap-3 p-3 bg-[var(--nb-background-92)] border border-[var(--nb-secondary-18)] rounded-[var(--nb-radius-card)] active:scale-[0.99] transition-all cursor-pointer text-left"
          >
            <div className="w-8 h-8 rounded-full bg-[var(--nb-primary)]/10 flex items-center justify-center text-[var(--nb-primary)]">
              <FileText className="w-4 h-4" />
            </div>
            <div>
              <div className="text-xs font-bold text-[var(--nb-text-primary)]">PDF / File</div>
              <div className="text-[10px] text-[var(--nb-secondary)]/70">Upload a PDF or digital document</div>
            </div>
          </button>

          <button
            onClick={() => handleOptionSelect('audio_note.m4a')}
            className="w-full flex items-center gap-3 p-3 bg-[var(--nb-background-92)] border border-[var(--nb-secondary-18)] rounded-[var(--nb-radius-card)] active:scale-[0.99] transition-all cursor-pointer text-left"
          >
            <div className="w-8 h-8 rounded-full bg-[var(--nb-primary)]/10 flex items-center justify-center text-[var(--nb-primary)]">
              <Mic className="w-4 h-4" />
            </div>
            <div>
              <div className="text-xs font-bold text-[var(--nb-text-primary)]">Upload audio file</div>
              <div className="text-[10px] text-[var(--nb-secondary)]/70">Attach an audio file</div>
            </div>
          </button>

          <button
            onClick={() => handleOptionSelect('link_reference.html')}
            className="w-full flex items-center gap-3 p-3 bg-[var(--nb-background-92)] border border-[var(--nb-secondary-18)] rounded-[var(--nb-radius-card)] active:scale-[0.99] transition-all cursor-pointer text-left"
          >
            <div className="w-8 h-8 rounded-full bg-[var(--nb-primary)]/10 flex items-center justify-center text-[var(--nb-primary)]">
              <LinkIcon className="w-4 h-4" />
            </div>
            <div>
              <div className="text-xs font-bold text-[var(--nb-text-primary)]">Link</div>
              <div className="text-[10px] text-[var(--nb-secondary)]/70">Add web link reference</div>
            </div>
          </button>
        </div>

        {/* Cancel Button */}
        <button
          onClick={onClose}
          className="w-full py-2.5 mt-2 rounded-[var(--nb-radius-card)] text-xs font-bold bg-[var(--nb-background-92)] text-[var(--nb-secondary)] border border-[var(--nb-secondary-18)] active:scale-[0.98] transition-all cursor-pointer text-center"
        >
          Cancel
        </button>
      </div>
    </BottomSheetShell>
  );
};
