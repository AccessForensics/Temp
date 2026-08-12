import React, { useState, useRef, useEffect } from 'react';
import { AppScreen } from '../components/AppScreen';
import { Button } from '../components/Buttons';
import { Input } from '../components/Inputs';
import { ArrowLeft, Check, Camera, FileText, UserPlus, Paperclip, Plus, X, Search, Sparkles } from 'lucide-react';
import { useNoteboxStore } from '../state/noteboxStore';
import { Box, Person } from '../types/notebox';
import { peopleService } from '../services/peopleService';
import { getVisibleComposerBoxes } from '../utils/boxSelectors';
import { getVisiblePeopleForPicker } from '../utils/personSelectors';
import { EntitlementStatus, ReceiptDraft } from '../shared/contracts';
import { resolveEntitlementAccess } from '../domain/entitlementAccess';
import { OnboardingFeatureHighlight } from '../components/OnboardingFeatureHighlight';

interface NoteComposerProps {
  onBack: () => void;
  onSave: (noteData: {
    boxId: string;
    text: string;
    personIds: string[];
    receiptDrafts: ReceiptDraft[];
    addMores: { text: string; personIds: string[]; receiptIds: string[] }[];
  }) => void;
  initialBoxId?: string;
  initialText?: string;
  initialPersonIds?: string[];
  isPremium?: boolean;
  entitlementStatus: EntitlementStatus;
  maxNotesPerBox?: number;
  onUpgradeClick?: () => void;
  isFirstNote?: boolean;
}

export const NoteComposer: React.FC<NoteComposerProps> = ({
  onBack,
  onSave,
  initialBoxId,
  initialText = '',
  initialPersonIds,
  isPremium = false,
  entitlementStatus,
  maxNotesPerBox = 5,
  onUpgradeClick,
  isFirstNote = false,
}) => {
  const {
    boxes,
    people,
    notes,
    getCountableActiveBoxes,
    getCountableNotesForBox,
    getBoxById,
    getPersonById
  } = useNoteboxStore();

  const [showLimitModal, setShowLimitModal] = useState(false);
  const [showPopup, setShowPopup] = useState(true);

  // Active Box
  const [selectedBoxId, setSelectedBoxId] = useState<string>(
    initialBoxId || (getCountableActiveBoxes()[0]?.id || boxes[0]?.id || '')
  );
  const [showBoxSelector, setShowBoxSelector] = useState(false);

  // Note Content
  const [noteText, setNoteText] = useState(initialText);
  const [selectedPersonIds, setSelectedPersonIds] = useState<string[]>(initialPersonIds || []);
  const [selectedReceipts, setSelectedReceipts] = useState<ReceiptDraft[]>([]);

  useEffect(() => {
    if (initialText !== undefined) {
      setNoteText(initialText);
    }
  }, [initialText]);

  useEffect(() => {
    if (initialBoxId) {
      setSelectedBoxId(initialBoxId);
    }
  }, [initialBoxId]);

  useEffect(() => {
    if (initialPersonIds) {
      setSelectedPersonIds(initialPersonIds);
    }
  }, [initialPersonIds]);

  // Add More Block Compose state
  const [addMoreBlocks, setAddMoreBlocks] = useState<{ id: string; text: string; personIds: string[]; receipts: string[] }[]>([]);
  const [newAddMoreText, setNewAddMoreText] = useState('');
  const [showAddMoreInput, setShowAddMoreInput] = useState(false);

  // Sheets and Picker states
  const [showPeoplePicker, setShowPeoplePicker] = useState(false);
  const [showReceiptPicker, setShowReceiptPicker] = useState(false);
  const [peopleSearch, setPeopleSearch] = useState('');
  const [showQuickAddPerson, setShowQuickAddPerson] = useState(false);
  const [newPersonName, setNewPersonName] = useState('');

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const receiptFileInputRef = useRef<HTMLInputElement>(null);

  const currentBox = getBoxById(selectedBoxId) || boxes[0];

  function handleSave() {
    if (!noteText.trim() || !selectedBoxId) return;

    // Enforce the free Note limit only when the entitlement is confirmed.
    const boxNotesCount = getCountableNotesForBox(selectedBoxId).length;
    const entitlementAccess =
      resolveEntitlementAccess(
        entitlementStatus,
        isPremium
      );

    const isConfirmedFree =
      entitlementAccess ===
      'confirmed_free';

    if (isConfirmedFree && boxNotesCount >= maxNotesPerBox) {
      setShowLimitModal(true);
      return;
    }

    onSave({
      boxId: selectedBoxId,
      text: noteText,
      personIds: selectedPersonIds,
      receiptDrafts: selectedReceipts,
      addMores: addMoreBlocks.map(b => ({
        text: b.text,
        personIds: b.personIds,
        receiptIds: b.receipts
      }))
    });
  }

  const togglePersonTag = (id: string) => {
    if (selectedPersonIds.includes(id)) {
      setSelectedPersonIds(prev => prev.filter(pId => pId !== id));
    } else {
      setSelectedPersonIds(prev => [...prev, id]);
    }
  };

  const handleCreateNewPerson = async (e: React.FormEvent) => {
    e.preventDefault();
    const name = newPersonName.trim();
    if (!name) return;

    // Call service to create person
    const res = await peopleService.createPerson({ name });
    if (res.data && res.data.person) {
      setSelectedPersonIds(prev => [...prev, res.data!.person.id]);
    }
    setNewPersonName('');
    setShowQuickAddPerson(false);
  };

  function handleReceiptFileSelected(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size === 0) return;
    if (!file.type || file.type.trim() === '') return;

    const draftId = 'receipt-draft-' + (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function' ? crypto.randomUUID() : Date.now() + '-' + Math.floor(Math.random() * 1000));

    const draft: ReceiptDraft = {
      draftId,
      file,
      title: file.name,
      contentType: file.type,
      sizeBytes: file.size,
      useInResponse: false
    };

    setSelectedReceipts(prev => [...prev, draft]);
    setShowReceiptPicker(false);
    if (e.target) {
      e.target.value = '';
    }
  }

  const handleAddMoreBlock = () => {
    const txt = newAddMoreText.trim();
    if (!txt) return;

    setAddMoreBlocks(prev => [
      ...prev,
      {
        id: 'am-' + Date.now(),
        text: txt,
        personIds: [],
        receipts: []
      }
    ]);
    setNewAddMoreText('');
    setShowAddMoreInput(false);
  };

  return (
    <AppScreen screenName="noteComposer" className="animate-fade-in flex flex-col justify-between h-full bg-[var(--nb-background)] relative">
      
      {/* Editor Header */}
      <div className="px-4 py-3 flex items-center justify-between bg-transparent border-b border-black/[0.02] shrink-0">
        <button
          onClick={onBack}
          className="p-2 text-[var(--nb-charcoal)] rounded-full hover:bg-black/[0.02] transition-all cursor-pointer"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>

        {/* Box Selector Pill */}
        <button
          onClick={() => setShowBoxSelector(true)}
          className="px-5 py-1.5 bg-white text-[var(--nb-rose-gold)] rounded-full text-xs font-black border border-black/[0.02] shadow-[0_4px_12px_rgba(44,44,42,0.03)] active:scale-[0.97] transition-all cursor-pointer"
        >
          {currentBox?.name || 'Select Box'}
        </button>

        <button
          onClick={handleSave}
          disabled={!noteText.trim()}
          className="px-4 py-1.5 bg-[var(--nb-rose-gold)] text-white text-xs font-extrabold rounded-full active:scale-[0.97] transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
        >
          Save
        </button>
      </div>

      {/* Editor Main Canvas */}
      <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4 text-left">
        
        {/* Onboarding Callout Popup for Real Note Composition */}
        {(isFirstNote || notes.length === 0) && (
          <OnboardingFeatureHighlight
            stepNumber={2}
            totalSteps={7}
            featureTitle="Record Your First Note"
            featureBadge="Step 2: Real Note"
            description="Write down what happened or what was said in your own words. Use the tool dock below to tag people, add receipts, or append follow-up blocks."
            actionLabel="Understood"
            onAction={() => setShowPopup(false)}
            isOpen={showPopup}
            onClose={() => setShowPopup(false)}
            highlightTargetText="Write your note above, then tap 'Tag People' or 'Add Receipt' below!"
          />
        )}

        {/* Main Entry Textarea */}
        <div className="space-y-1">
          <textarea
            ref={textareaRef}
            value={noteText}
            onChange={(e) => setNoteText(e.target.value)}
            placeholder="What happened? Type your saved moment here..."
            className="w-full min-h-[140px] bg-transparent text-sm text-[var(--nb-charcoal)] font-semibold placeholder:text-[var(--nb-secondary)]/50 focus:outline-none resize-none leading-relaxed"
          />
        </div>

        {/* Dynamic receipts and tags preview */}
        <div className="space-y-2">
          {/* Tagged People */}
          {selectedPersonIds.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {selectedPersonIds.map(pId => {
                const personObj = getPersonById(pId);
                if (!personObj) return null;
                return (
                  <span
                    key={pId}
                    className="inline-flex items-center gap-1 px-2.5 py-1 bg-amber-50 border border-amber-100 text-amber-700 rounded-full text-[10px] font-bold"
                  >
                    <span>@{personObj.name}</span>
                    <button
                      onClick={() => togglePersonTag(pId)}
                      className="hover:bg-amber-100/50 rounded-full p-0.5 cursor-pointer"
                    >
                      <X className="w-2.5 h-2.5" />
                    </button>
                  </span>
                );
              })}
            </div>
          )}

          {/* Attached Receipts */}
          {selectedReceipts.length > 0 && (
            <div className="grid grid-cols-2 gap-2">
              {selectedReceipts.map(draft => (
                <div
                  key={draft.draftId}
                  className="flex items-center justify-between p-2.5 bg-sky-50/50 border border-sky-100/70 rounded-xl text-sky-800"
                >
                  <div className="flex items-center gap-1.5 min-w-0">
                    <FileText className="w-3.5 h-3.5 text-sky-600 shrink-0" />
                    <span className="text-[10px] font-bold truncate">{draft.title}</span>
                  </div>
                  <button
                    onClick={() => setSelectedReceipts(prev => prev.filter(r => r.draftId !== draft.draftId))}
                    className="text-sky-500 hover:text-sky-700 cursor-pointer"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Add more blocks preview */}
          {addMoreBlocks.length > 0 && (
            <div className="space-y-2 pt-2 border-t border-black/[0.03]">
              <span className="text-[10px] font-black tracking-wider text-[var(--nb-secondary)] uppercase">
                Later updates
              </span>
              {addMoreBlocks.map(b => (
                <div key={b.id} className="p-3 bg-white border border-black/[0.02] shadow-xs rounded-xl relative">
                  <button
                    onClick={() => setAddMoreBlocks(prev => prev.filter(bl => bl.id !== b.id))}
                    className="absolute top-2 right-2 text-black/20 hover:text-black/50 cursor-pointer"
                  >
                    <X className="w-3 h-3" />
                  </button>
                  <p className="text-[11px] font-semibold text-[var(--nb-charcoal)] pr-4">
                    {b.text}
                  </p>
                  <span className="text-[9px] font-extrabold text-[var(--nb-rose-gold)] block mt-1.5">
                    Added moment
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Input for Add More block */}
        {showAddMoreInput ? (
          <div className="p-3 bg-white border border-black/[0.04] rounded-xl space-y-2 animate-fade-in">
            <textarea
              value={newAddMoreText}
              onChange={(e) => setNewAddMoreText(e.target.value)}
              placeholder="Add update..."
              className="w-full h-16 bg-transparent text-xs text-[var(--nb-charcoal)] font-semibold placeholder:text-[var(--nb-secondary)]/50 focus:outline-none resize-none leading-relaxed"
            />
            <div className="flex justify-end gap-2">
              <button
                onClick={() => {
                  setNewAddMoreText('');
                  setShowAddMoreInput(false);
                }}
                className="px-3 py-1 bg-black/[0.03] hover:bg-black/[0.06] text-black/60 rounded-full text-[10px] font-bold cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleAddMoreBlock}
                disabled={!newAddMoreText.trim()}
                className="px-3 py-1 bg-[var(--nb-rose-gold)] hover:bg-[var(--nb-rose-gold)]/90 text-white rounded-full text-[10px] font-bold cursor-pointer disabled:opacity-50"
              >
                Add Block
              </button>
            </div>
          </div>
        ) : (
          <button
            onClick={() => setShowAddMoreInput(true)}
            className="flex items-center gap-1 px-3 py-1.5 text-[10px] font-black text-[var(--nb-rose-gold)] border border-dashed border-[var(--nb-rose-gold)]/30 rounded-full bg-[var(--nb-rose-gold)]/[0.01] hover:bg-[var(--nb-rose-gold)]/[0.03] transition-all cursor-pointer"
          >
            <Plus className="w-3 h-3" /> Add more
          </button>
        )}

      </div>

      {/* Editor Tool Dock */}
      <div className="p-4 bg-white/75 backdrop-blur-md border-t border-black/[0.02] flex items-center justify-around shrink-0 select-none">
        <button
          onClick={() => setShowPeoplePicker(true)}
          className="flex flex-col items-center gap-1 text-[var(--nb-secondary)] hover:text-[var(--nb-charcoal)] cursor-pointer"
        >
          <UserPlus className="w-5 h-5 text-amber-500" />
          <span className="text-[9px] font-bold">Tag People</span>
        </button>

        <button
          onClick={() => setShowReceiptPicker(true)}
          className="flex flex-col items-center gap-1 text-[var(--nb-secondary)] hover:text-[var(--nb-charcoal)] cursor-pointer"
        >
          <Paperclip className="w-5 h-5 text-sky-500" />
          <span className="text-[9px] font-bold">Add Receipt</span>
        </button>
      </div>

      {/* Box Selector Drawer Overlay */}
      {showBoxSelector && (
        <div className="absolute inset-0 z-50 bg-black/30 backdrop-blur-xs flex flex-col justify-end">
          <div className="absolute inset-0 cursor-pointer" onClick={() => setShowBoxSelector(false)} />
          <div className="bg-white rounded-t-3xl max-h-[60%] overflow-hidden p-5 relative z-10 animate-slide-up border-t border-black/[0.02]">
            <div className="w-12 h-1 bg-black/10 rounded-full mx-auto mb-4" />
            <h3 className="text-xs font-black text-[var(--nb-charcoal)] tracking-widest uppercase mb-3">
              Select Destination Box
            </h3>
            <div className="space-y-1.5">
              {getVisibleComposerBoxes(boxes)
                .map(box => (
                  <button
                    key={box.id}
                    onClick={() => {
                      setSelectedBoxId(box.id);
                      setShowBoxSelector(false);
                    }}
                    className={`w-full p-3 rounded-xl text-left text-xs font-bold transition-all border flex items-center justify-between cursor-pointer ${
                      selectedBoxId === box.id
                        ? 'bg-[var(--nb-rose-gold)]/5 border-[var(--nb-rose-gold)]/30 text-[var(--nb-rose-gold)]'
                        : 'bg-black/[0.01] border-transparent text-[var(--nb-charcoal)] hover:bg-black/[0.03]'
                    }`}
                  >
                    <span>{box.name}</span>
                    {selectedBoxId === box.id && <Check className="w-4 h-4 text-[var(--nb-rose-gold)] shrink-0" />}
                  </button>
                ))}
            </div>
          </div>
        </div>
      )}

      {/* People Picker Sheet Overlay */}
      {showPeoplePicker && (
        <div className="absolute inset-0 z-50 bg-black/30 backdrop-blur-xs flex flex-col justify-end">
          <div className="absolute inset-0 cursor-pointer" onClick={() => setShowPeoplePicker(false)} />
          <div className="bg-white rounded-t-3xl max-h-[75%] overflow-hidden p-5 relative z-10 animate-slide-up border-t border-black/[0.02] flex flex-col">
            <div className="w-12 h-1 bg-black/10 rounded-full mx-auto mb-4 shrink-0" />
            
            <div className="flex items-center justify-between mb-3 shrink-0">
              <h3 className="text-xs font-black text-[var(--nb-charcoal)] tracking-widest uppercase">
                Tag People
              </h3>
              <button
                onClick={() => setShowQuickAddPerson(true)}
                className="text-[11px] font-black text-[var(--nb-rose-gold)] hover:underline flex items-center gap-0.5 cursor-pointer"
              >
                <Plus className="w-3 h-3" /> Create Person
              </button>
            </div>

            <div className="mb-3 shrink-0 relative">
              <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-black/30" />
              <input
                type="text"
                value={peopleSearch}
                onChange={(e) => setPeopleSearch(e.target.value)}
                placeholder="Search people..."
                className="w-full pl-9 pr-3 py-2 bg-black/[0.02] rounded-xl text-xs font-semibold placeholder:text-black/30 focus:outline-none"
              />
            </div>

            {/* Quick Add Form nested */}
            {showQuickAddPerson && (
              <form onSubmit={handleCreateNewPerson} className="p-3 bg-amber-50/50 border border-amber-100 rounded-xl mb-3 animate-fade-in shrink-0 space-y-2">
                <span className="text-[9px] font-bold text-amber-700 block uppercase">
                  New Person Tag
                </span>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newPersonName}
                    onChange={(e) => setNewPersonName(e.target.value)}
                    placeholder="Enter name..."
                    className="flex-1 px-3 py-1.5 bg-white border border-amber-100 rounded-lg text-xs font-semibold focus:outline-none"
                    autoFocus
                  />
                  <button
                    type="submit"
                    disabled={!newPersonName.trim()}
                    className="px-3 bg-amber-600 text-white text-[11px] font-extrabold rounded-lg hover:bg-amber-700 cursor-pointer disabled:opacity-40"
                  >
                    Add
                  </button>
                </div>
              </form>
            )}

            <div className="flex-1 overflow-hidden space-y-1">
              {getVisiblePeopleForPicker(people, peopleSearch)
                .map(p => {
                  const isTagged = selectedPersonIds.includes(p.id);
                  return (
                    <button
                      key={p.id}
                      onClick={() => togglePersonTag(p.id)}
                      className={`w-full p-2.5 rounded-xl text-left text-xs font-bold transition-all border flex items-center justify-between cursor-pointer ${
                        isTagged
                          ? 'bg-amber-500/5 border-amber-500/20 text-amber-700'
                          : 'bg-black/[0.01] border-transparent text-[var(--nb-charcoal)] hover:bg-black/[0.02]'
                      }`}
                    >
                      <span>{p.name}</span>
                      {isTagged && <Check className="w-4 h-4 text-amber-600 shrink-0" />}
                    </button>
                  );
                })}
            </div>

            <Button
              onClick={() => setShowPeoplePicker(false)}
              className="w-full mt-4 h-11 bg-[var(--nb-rose-gold)] text-white text-xs font-black rounded-full cursor-pointer"
            >
              DONE
            </Button>
          </div>
        </div>
      )}

      {/* Hidden File Input */}
      <input
        ref={receiptFileInputRef}
        type="file"
        className="hidden"
        accept="image/*,.pdf,application/pdf,audio/*,text/plain,message/rfc822"
        onChange={handleReceiptFileSelected}
      />

      {/* Receipt Picker Sheet Overlay */}
      {showReceiptPicker && (
        <div className="absolute inset-0 z-50 bg-black/30 backdrop-blur-xs flex flex-col justify-end">
          <div className="absolute inset-0 cursor-pointer" onClick={() => setShowReceiptPicker(false)} />
          <div className="bg-white rounded-t-3xl max-h-[50%] p-5 relative z-10 animate-slide-up border-t border-black/[0.02] space-y-3 text-left">
            <div className="w-12 h-1 bg-black/10 rounded-full mx-auto mb-2" />
            <h3 className="text-xs font-black text-[var(--nb-charcoal)] tracking-widest uppercase">
              Add Receipt
            </h3>
            <p className="text-[11px] text-[var(--nb-secondary)] leading-relaxed">
              Attach real context (screenshots, emails, messages, voice notes) to verify the saved moment.
            </p>

            <div className="grid grid-cols-3 gap-2.5 pt-2">
              <button
                onClick={() => receiptFileInputRef.current?.click()}
                className="p-3.5 bg-sky-50/50 hover:bg-sky-50 border border-sky-100 rounded-2xl flex flex-col items-center gap-1.5 text-sky-800 transition-all cursor-pointer"
              >
                <Camera className="w-5 h-5 text-sky-600" />
                <span className="text-[10px] font-black">Screenshot</span>
              </button>

              <button
                onClick={() => receiptFileInputRef.current?.click()}
                className="p-3.5 bg-emerald-50/50 hover:bg-emerald-50 border border-emerald-100 rounded-2xl flex flex-col items-center gap-1.5 text-emerald-800 transition-all cursor-pointer"
              >
                <FileText className="w-5 h-5 text-emerald-600" />
                <span className="text-[10px] font-black">Email/PDF</span>
              </button>

              <button
                onClick={() => receiptFileInputRef.current?.click()}
                className="p-3.5 bg-indigo-50/50 hover:bg-indigo-50 border border-indigo-100 rounded-2xl flex flex-col items-center gap-1.5 text-indigo-800 transition-all cursor-pointer"
              >
                <Paperclip className="w-5 h-5 text-indigo-600" />
                <span className="text-[10px] font-black">Voice/Link</span>
              </button>
            </div>

            <button
              onClick={() => setShowReceiptPicker(false)}
              className="w-full py-3 text-xs font-bold text-center text-[var(--nb-secondary)] hover:text-[var(--nb-charcoal)] cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Note Creation Limit Paywall Modal */}
      {showLimitModal && (
        <div className="absolute inset-0 z-50 bg-black/40 backdrop-blur-xs flex flex-col justify-end">
          <div className="absolute inset-0 cursor-pointer" onClick={() => setShowLimitModal(false)} />
          
          <div className="bg-white rounded-t-[32px] p-6 shadow-2xl relative z-10 text-left border-t border-black/[0.02] max-w-md mx-auto w-full animate-slide-up space-y-4">
            <div className="w-12 h-1.5 bg-black/10 rounded-full mx-auto" />
            
            <div className="flex justify-center">
              <div className="bg-dynamic-pink border border-white/20 text-white text-[10px] font-black uppercase tracking-widest px-3.5 py-1 rounded-full flex items-center gap-1">
                <Sparkles className="w-3 h-3 fill-current text-white animate-pulse" />
                <span>Limit Reached</span>
              </div>
            </div>

            <div className="text-center space-y-2 select-none">
              <h3 className="text-[16px] font-black text-[var(--nb-charcoal)] font-syne tracking-tight leading-tight">
                Upgrade to NoteBox Plus
              </h3>
              
              <p className="text-[12px] text-[var(--nb-charcoal)]/70 font-bold leading-relaxed max-w-[280px] mx-auto">
                You've reached the free tier limit of {maxNotesPerBox} active notes in this Box. Upgrade to create unlimited Notes, attach receipts, and access deeper insights.
              </p>
            </div>

            <div className="space-y-2 pt-2 border-t border-black/[0.04]">
              <button
                onClick={() => {
                  setShowLimitModal(false);
                  if (onUpgradeClick) onUpgradeClick();
                }}
                className="w-full py-3 bg-[var(--nb-rose-gold)] text-white text-xs font-extrabold rounded-full transition-all cursor-pointer text-center shadow-lg hover:brightness-[1.03]"
              >
                Upgrade to Plus — $4.99/mo
              </button>
              <button
                onClick={() => setShowLimitModal(false)}
                className="w-full py-3 bg-white text-[var(--nb-secondary)] hover:text-[var(--nb-charcoal)] text-xs font-bold rounded-full transition-all cursor-pointer text-center"
              >
                Maybe later
              </button>
            </div>
          </div>
        </div>
      )}

    </AppScreen>
  );
};
