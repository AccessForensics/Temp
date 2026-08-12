import React, { useState } from 'react';
import { AppScreen } from '../components/AppScreen';
import { Person, Box, Note } from '../types/notebox';
import { ArrowLeft, Check, ChevronRight, MoreHorizontal, Calendar } from 'lucide-react';
import { formatDate } from '../utils/date';
import { 
  getConfirmedNotesForPerson, 
  getPossibleNotesForPerson, 
  getConnectedBoxesForPerson, 
  getActivePeopleExcluding, 
  getPersonById 
} from '../utils/personSelectors';
import { getBoxById } from '../utils/boxSelectors';
import { getNotes, getPeople } from '../state/noteboxStore';

interface PersonDetailProps {
  person: Person;
  onBack: () => void;
  onSelectNote: (id: string) => void;
  onUpdatePerson: (person: Person) => void;
  onDeletePerson: (id: string) => void;
  onUpdateNotes: (notes: Note[]) => void;
}

export const PersonDetail: React.FC<PersonDetailProps> = ({
  person,
  onBack,
  onSelectNote,
  onUpdatePerson,
  onDeletePerson,
  onUpdateNotes,
}) => {
  const [showEllipsis, setShowEllipsis] = useState(false);
  const [showMergeModal, setShowMergeModal] = useState(false);
  const [mergeTargetId, setMergeTargetId] = useState('');
  const [mergeKeptId, setMergeKeptId] = useState(person.id);
  const [isMerged, setIsMerged] = useState(false);
  const [preMergeBackup, setPreMergeBackup] = useState<{ people: Person[]; notes: Note[] } | null>(null);

  const [showRecoveryCard, setShowRecoveryCard] = useState(true);
  const [showRecoveryModal, setShowRecoveryModal] = useState(false);
  const [recoveryNotes, setRecoveryNotes] = useState<Note[]>([]);
  const [selectedRecoveryNoteIds, setSelectedRecoveryNoteIds] = useState<string[]>([]);

  if (!person) {
    return (
      <AppScreen screenName="personDetail" className="flex flex-col justify-center items-center p-6 bg-[var(--nb-background)]">
        <p className="text-xs font-semibold text-[var(--nb-secondary)]">No Person Selected</p>
        <button onClick={onBack} className="mt-4 px-4 py-2 bg-[var(--nb-rose-gold)] text-white text-xs font-bold rounded-full">
          Go Back
        </button>
      </AppScreen>
    );
  }

  const initialLetter = person.name.charAt(0).toUpperCase();

  // Filter notes that have confirmed association to this person
  const confirmedNotes = getConfirmedNotesForPerson(person.id);

  // Find other notes that *may* mention this person
  const possibleNotes = getPossibleNotesForPerson(person.id, person.name);

  // Handle confirming a possible mention
  const handleConnectMention = (noteId: string) => {
    const updatedNotes = getNotes().map(n => {
      if (n.id === noteId) {
        return {
          ...n,
          personIds: Array.from(new Set([...(n.personIds || []), person.id]))
        };
      }
      return n;
    });
    onUpdateNotes(updatedNotes);
  };

  // Person Merge Flow
  const handleMergeAction = () => {
    if (!mergeTargetId) return;

    const targetPerson = getPersonById(mergeTargetId);
    const keeperPerson = getPersonById(mergeKeptId);
    if (!targetPerson || !keeperPerson) return;

    // Backup current state for Undo
    setPreMergeBackup({
      people: [...getPeople()],
      notes: [...getNotes()]
    });

    // Merge confirmed Note associations
    const updatedNotes = getNotes().map(n => {
      let updatedPeople = [...(n.personIds || [])];
      if (updatedPeople.includes(targetPerson.id)) {
        // Replace target ID with keeper ID
        updatedPeople = updatedPeople.map(pid => pid === targetPerson.id ? keeperPerson.id : pid);
      }
      return {
        ...n,
        personIds: Array.from(new Set(updatedPeople))
      };
    });

    // Update parent states
    onUpdateNotes(updatedNotes);
    onDeletePerson(targetPerson.id);

    setIsMerged(true);
    setShowMergeModal(false);
  };

  const handleUndoMerge = () => {
    if (preMergeBackup) {
      onUpdateNotes(preMergeBackup.notes);
      preMergeBackup.people.forEach(p => onUpdatePerson(p));
      setIsMerged(false);
      setPreMergeBackup(null);
    }
  };

  // Historical Mention Recovery trigger
  const handleOpenRecovery = () => {
    const found = getPossibleNotesForPerson(person.id, person.name);
    setRecoveryNotes(found);
    setSelectedRecoveryNoteIds(found.map(n => n.id));
    setShowRecoveryModal(true);
  };

  const handleConfirmRecovery = () => {
    const updatedNotes = getNotes().map(n => {
      if (selectedRecoveryNoteIds.includes(n.id)) {
        return {
          ...n,
          personIds: Array.from(new Set([...(n.personIds || []), person.id]))
        };
      }
      return n;
    });
    onUpdateNotes(updatedNotes);
    setShowRecoveryModal(false);
    setShowRecoveryCard(false);
  };

  const toggleRecoverySelection = (noteId: string) => {
    if (selectedRecoveryNoteIds.includes(noteId)) {
      setSelectedRecoveryNoteIds(prev => prev.filter(id => id !== noteId));
    } else {
      setSelectedRecoveryNoteIds(prev => [...prev, noteId]);
    }
  };

  const connectedBoxes = getConnectedBoxesForPerson(person.id);

  return (
    <AppScreen screenName="personDetail" className="animate-fade-in flex flex-col justify-between overflow-hidden bg-[var(--nb-background)] h-full">
      {/* Header */}
      <div className="flex justify-between items-center px-4 py-3 shrink-0 bg-transparent border-b border-[var(--nb-surface)]/10">
        <button onClick={onBack} className="p-2 text-[var(--nb-charcoal)] rounded-full active:scale-95 transition-all cursor-pointer">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <span 
          style={{ fontFamily: '"Cormorant Garamond", "Playfair Display", Georgia, serif' }}
          className="text-lg font-bold text-[var(--nb-charcoal)] italic"
        >
          Person Profile
        </span>
        
        {/* Profile Options Ellipsis */}
        <div className="relative">
          <button 
            onClick={() => setShowEllipsis(!showEllipsis)}
            className="p-2 text-[var(--nb-charcoal)] rounded-full active:scale-95 transition-all cursor-pointer"
          >
            <MoreHorizontal className="w-5 h-5" />
          </button>
          
          {showEllipsis && (
            <>
              <div className="fixed inset-0 z-40" onClick={() => setShowEllipsis(false)} />
              <div className="absolute right-0 mt-1 w-44 bg-white border border-[var(--nb-surface)]/40 rounded-xl shadow-lg py-1.5 z-50 animate-fade-in text-left">
                <button
                  onClick={() => {
                    setShowEllipsis(false);
                    setShowMergeModal(true);
                  }}
                  className="w-full px-4 py-2 text-xs font-bold text-[var(--nb-charcoal)] text-left flex items-center gap-2 cursor-pointer hover:bg-gray-50"
                >
                  Merge Profile
                </button>
                <div className="border-t border-[var(--nb-surface)]/20 my-1" />
                <button
                  onClick={() => {
                    setShowEllipsis(false);
                    if (window.confirm('Delete this person? Note text will stay intact.')) {
                      onDeletePerson(person.id);
                      onBack();
                    }
                  }}
                  className="w-full px-4 py-2 text-xs font-bold text-[#D95F76] hover:bg-[#D95F76]/5 text-left flex items-center gap-2 cursor-pointer transition-colors"
                >
                  Delete Profile
                </button>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 px-6 py-4 flex flex-col min-h-0 overflow-hidden space-y-4">
        {/* Profile Header Block */}
        <div className="flex items-center gap-4 shrink-0 bg-white border border-[#dfd7d0]/30 p-4 rounded-2xl shadow-[0_8px_20px_-4px_rgba(44,44,42,0.08),_inset_0_2px_4px_rgba(255,255,255,0.95)]">
          <div className="w-12 h-12 rounded-full bg-[var(--nb-rose-gold)]/10 border border-[var(--nb-rose-gold)]/25 text-[var(--nb-rose-gold)] font-bold text-lg font-syne flex items-center justify-center shadow-inner">
            {initialLetter}
          </div>
          <div className="text-left min-w-0">
            <h2 className="text-sm font-bold text-[var(--nb-charcoal)] block truncate">
              {person.name}
            </h2>
          </div>
        </div>

        {/* Merge Undo feedback */}
        {isMerged && (
          <div className="bg-white border border-[#dfd7d0]/30 p-3 rounded-xl flex items-center justify-between text-xs text-[var(--nb-charcoal)] font-bold select-none shrink-0 shadow-[0_8px_20px_-4px_rgba(44,44,42,0.08)]">
            <div className="flex items-center gap-2">
              <Check className="w-4 h-4 text-[var(--nb-rose-gold)]" />
              <span>Profiles merged successfully.</span>
            </div>
            <button
              onClick={handleUndoMerge}
              className="px-3 py-1 bg-[var(--nb-rose-gold)] text-white text-[10px] font-black uppercase tracking-wider rounded-full active:scale-95 transition-all"
            >
              Undo
            </button>
          </div>
        )}

        {/* Historical Recover Card */}
        {showRecoveryCard && getNotes().some(n => n.text.toLowerCase().includes(person.name.toLowerCase()) && !(n.personIds || []).includes(person.id)) && (
          <div className="bg-[#FAF9F6] border border-dashed border-[var(--nb-rose-gold)]/40 p-4 rounded-2xl flex flex-col space-y-2 select-none text-left shrink-0 shadow-sm">
            <div>
              <h4 className="text-[11px] font-bold text-[var(--nb-charcoal)]">Historical Mentions</h4>
              <p className="text-[10px] text-[var(--nb-secondary)] font-medium mt-0.5 leading-relaxed">
                We found earlier Notes that may mention {person.name}.
              </p>
            </div>
            <div className="flex gap-2 justify-end pt-1">
              <button
                onClick={() => setShowRecoveryCard(false)}
                className="py-1 px-3 bg-white border border-white text-[9px] font-bold rounded text-[var(--nb-secondary)] cursor-pointer"
              >
                Not now
              </button>
              <button
                onClick={handleOpenRecovery}
                className="py-1 px-3 bg-[var(--nb-rose-gold)] text-white text-[9px] font-bold rounded cursor-pointer shadow-sm"
              >
                Review
              </button>
            </div>
          </div>
        )}

        {/* Container */}
        <div className="flex-1 overflow-hidden no-scrollbar space-y-4">
          
          {/* Confirmed Notes */}
          <div className="space-y-1.5 text-left">
            <span className="text-[10px] font-black text-[var(--nb-charcoal)]/60 uppercase tracking-wider block px-1">
              Confirmed Notes ({confirmedNotes.length})
            </span>
            <div className="flex gap-3 overflow-x-auto no-scrollbar py-1">
              {confirmedNotes.length > 0 ? (
                confirmedNotes.map((note) => {
                  const box = getBoxById(note.boxId);
                  return (
                    <button
                      key={note.id}
                      onClick={() => onSelectNote(note.id)}
                      className="w-[220px] bg-white border border-[#dfd7d0]/30 hover:border-[var(--nb-rose-gold)]/40 p-4 rounded-2xl shadow-[0_8px_20px_-4px_rgba(44,44,42,0.08),_inset_0_2px_4px_rgba(255,255,255,0.95)] shrink-0 flex flex-col justify-between h-[110px] text-left active:scale-[0.98] transition-all cursor-pointer"
                    >
                      <p className="text-[11px] text-[var(--nb-charcoal)] font-bold leading-normal italic line-clamp-3">
                        "{note.text}"
                      </p>
                      <div className="flex justify-between items-center border-t border-[#dfd7d0]/45 pt-1.5 mt-1.5 w-full">
                        <span className="text-[8px] bg-white/50 px-1.5 py-0.5 rounded font-black uppercase text-[var(--nb-rose-gold)] tracking-wider">
                          {box?.name || 'Box'}
                        </span>
                        <span className="text-[8px] text-[var(--nb-secondary)] font-semibold font-mono">
                          {formatDate(note.createdAt || '')}
                        </span>
                      </div>
                    </button>
                  );
                })
              ) : (
                <div className="w-full bg-white border border-dashed border-[#dfd7d0]/50 rounded-2xl p-6 text-center select-none h-[110px] flex flex-col justify-center">
                  <p className="text-[10px] text-[var(--nb-secondary)] font-bold italic">No confirmed Notes yet.</p>
                  <p className="text-[9px] text-[var(--nb-secondary)]/70 font-semibold mt-0.5">
                    Tag this person in a Note or connect a possible mention.
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Possible Mentions List */}
          {possibleNotes.length > 0 && (
            <div className="space-y-1.5 text-left bg-[var(--nb-rose-gold)]/5 border border-[var(--nb-rose-gold)]/10 rounded-2xl p-3">
              <span className="text-[10px] font-black text-[var(--nb-rose-gold)] uppercase tracking-wider block px-1">
                Possible mentions ({possibleNotes.length})
              </span>
              <p className="text-[9px] text-[var(--nb-secondary)]/80 font-semibold px-1 pb-1.5">
                These may refer to {person.name}, but have not been confirmed.
              </p>
              <div className="space-y-2 max-h-[140px] overflow-hidden no-scrollbar">
                {possibleNotes.map((note) => (
                  <div key={note.id} className="bg-white border border-[#dfd7d0]/30 rounded-xl p-3 space-y-2 text-left">
                    <p className="text-[10.5px] text-[var(--nb-charcoal)] font-semibold italic">
                      "{note.text}"
                    </p>
                    <div className="flex justify-between items-center gap-2">
                      <button
                        onClick={() => {}}
                        className="py-1 px-3 bg-white border border-[#dfd7d0]/30 text-[9px] font-black text-[var(--nb-secondary)] rounded shadow-sm"
                      >
                        Not {person.name}
                      </button>
                      <button
                        onClick={() => handleConnectMention(note.id)}
                        className="py-1 px-3 bg-[var(--nb-rose-gold)] text-white text-[9px] font-black rounded shadow-sm"
                      >
                        Connect
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Connected Boxes */}
          <div className="bg-white border border-[#dfd7d0]/30 p-4.5 rounded-2xl shadow-[0_8px_20px_-4px_rgba(44,44,42,0.08),_inset_0_2px_4px_rgba(255,255,255,0.95)] text-left space-y-2.5">
            <span className="text-[10px] font-black text-[var(--nb-charcoal)]/60 uppercase tracking-wider block pb-1 border-b border-[#dfd7d0]/40">
              Connected Boxes
            </span>
            <div className="flex flex-wrap gap-2">
              {connectedBoxes.length > 0 ? (
                connectedBoxes.map(box => (
                  <span
                    key={box.id}
                    className="text-[10px] bg-[#FCF7F2] border border-[#F6EFEA] text-[var(--nb-rose-gold)] px-3 py-1.5 rounded-full font-bold shadow-sm"
                  >
                    {box.name}
                  </span>
                ))
              ) : (
                <p className="text-[10px] text-[var(--nb-secondary)] font-medium italic">No box associations established yet.</p>
              )}
            </div>
          </div>

        </div>
      </div>

      {/* Person Merge Modal */}
      {showMergeModal && (
        <div className="fixed inset-0 z-50 bg-[var(--nb-charcoal)]/30 backdrop-blur-xs flex items-center justify-center p-4 select-none animate-fade-in">
          <div className="w-full max-w-sm bg-white border border-[#dfd7d0]/30 p-6 rounded-[28px] shadow-[0_16px_36px_rgba(44,44,42,0.12)] text-left space-y-4">
            <div>
              <h3 className="text-sm font-bold text-[var(--nb-charcoal)] font-syne uppercase tracking-wider">
                Merge these Profiles?
              </h3>
              <p className="text-[10px] text-[var(--nb-secondary)] font-medium mt-1 leading-relaxed">
                Their confirmed Note records will be brought together.
              </p>
            </div>

            <div className="space-y-3 pt-1">
              <div>
                <label className="text-[9px] font-bold text-[var(--nb-secondary)] uppercase tracking-wider block mb-1">
                  Merge INTO (Profile to Keep)
                </label>
                <select
                  value={mergeKeptId}
                  onChange={(e) => setMergeKeptId(e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-[#dfd7d0]/30 rounded-lg text-xs font-semibold"
                >
                  <option value={person.id}>{person.name} (Keep)</option>
                </select>
              </div>

              <div>
                <label className="text-[9px] font-bold text-[var(--nb-secondary)] uppercase tracking-wider block mb-1">
                  Profile to Merge (Profile to Delete)
                </label>
                <select
                  value={mergeTargetId}
                  onChange={(e) => setMergeTargetId(e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-[#dfd7d0]/30 rounded-lg text-xs font-semibold text-[var(--nb-charcoal)]"
                >
                  <option value="">Select profile to merge...</option>
                  {getActivePeopleExcluding(person.id).map(p => (
                    <option key={p.id} value={p.id}>{p.name}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-2">
              <button
                onClick={() => setShowMergeModal(false)}
                className="py-2.5 bg-white border border-[#dfd7d0]/30 text-xs font-bold text-[var(--nb-secondary)] rounded-full text-center"
              >
                Cancel
              </button>
              <button
                disabled={!mergeTargetId}
                onClick={handleMergeAction}
                className="py-2.5 bg-[var(--nb-rose-gold)] text-white text-xs font-bold rounded-full text-center disabled:opacity-50"
              >
                Merge Profiles
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Historical Recovery Modal */}
      {showRecoveryModal && (
        <div className="fixed inset-0 z-50 bg-[var(--nb-charcoal)]/30 backdrop-blur-xs flex items-center justify-center p-4 select-none animate-fade-in">
          <div className="w-full max-w-sm bg-white border border-[#dfd7d0]/30 p-5 rounded-[28px] shadow-[0_16px_36px_rgba(44,44,42,0.12)] text-left space-y-4 max-h-[80vh] flex flex-col">
            <div className="pb-2 border-b border-[#dfd7d0]/20">
              <h3 className="text-xs font-bold text-[var(--nb-charcoal)] uppercase tracking-wider font-syne">
                Review Historical Mentions
              </h3>
              <p className="text-[10px] text-[var(--nb-secondary)] font-medium mt-0.5">
                Select earlier Notes where "{person.name}" refers to {person.name}.
              </p>
            </div>

            <div className="flex-1 overflow-hidden no-scrollbar space-y-2">
              {recoveryNotes.map(n => {
                const isSelected = selectedRecoveryNoteIds.includes(n.id);
                return (
                  <button
                    key={n.id}
                    onClick={() => toggleRecoverySelection(n.id)}
                    className={`w-full text-left p-3 border rounded-xl transition-all cursor-pointer flex items-start gap-3 ${
                      isSelected
                        ? 'border-[var(--nb-rose-gold)] bg-[var(--nb-rose-gold)]/5'
                        : 'border-[#dfd7d0]/30 bg-white/50'
                    }`}
                  >
                    <div className={`w-4 h-4 rounded border mt-0.5 flex items-center justify-center shrink-0 ${
                      isSelected ? 'bg-[var(--nb-rose-gold)] border-[var(--nb-rose-gold)] text-white' : 'border-gray-300'
                    }`}>
                      {isSelected && <span className="text-[10px] font-bold">✓</span>}
                    </div>
                    <div className="min-w-0">
                      <p className="text-[10.5px] text-[var(--nb-charcoal)] font-semibold italic">"{n.text}"</p>
                      <span className="text-[8px] text-[var(--nb-secondary)] font-semibold font-mono mt-1 block">{formatDate(n.createdAt || '')}</span>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-2 gap-3 pt-2">
              <button
                onClick={() => setShowRecoveryModal(false)}
                className="py-2.5 bg-white border border-[#dfd7d0]/30 text-xs font-bold text-[var(--nb-secondary)] rounded-full text-center"
              >
                Leave unresolved
              </button>
              <button
                onClick={handleConfirmRecovery}
                className="py-2.5 bg-[var(--nb-rose-gold)] text-white text-xs font-bold rounded-full text-center"
              >
                Connect selected
              </button>
            </div>
          </div>
        </div>
      )}

    </AppScreen>
  );
};
