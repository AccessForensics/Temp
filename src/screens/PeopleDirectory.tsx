import React, { useState } from 'react';
import { AppScreen } from '../components/AppScreen';
import { Person, Box, Note } from '../types/notebox';
import { ArrowLeft, Plus, Search, User, Check, ChevronRight } from 'lucide-react';
import { getFilteredPeople, getNoteCountForPerson, getConnectedBoxesForPerson, getAllActivePeopleCount } from '../utils/personSelectors';

interface PeopleDirectoryProps {
  onBack: () => void;
  onSelectPerson: (id: string) => void;
  onNavigate: (screen: any) => void;
  onAddNewPerson: (person: Person) => void;
}

export const PeopleDirectory: React.FC<PeopleDirectoryProps> = ({
  onBack,
  onSelectPerson,
  onNavigate,
  onAddNewPerson,
}) => {
  const [activeTab, setActiveTab] = useState<'people' | 'toReview'>('people');
  const [searchQuery, setSearchQuery] = useState('');
  const [showQuickAdd, setShowQuickAdd] = useState(false);

  // Quick Add states
  const [newName, setNewName] = useState('');

  // Unresolved mock people list for the "To review" tab
  const [unresolvedMentions, setUnresolvedMentions] = useState([
    { id: 'review-sara', name: 'Sara', noteCount: 3, notes: ['note-1'] },
    { id: 'review-lara', name: 'Lara', noteCount: 1, notes: ['note-3'] }
  ]);

  // Handle Quick Add submission
  const handleQuickAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;

    // Use standard UUID-like ID for new entities, satisfying Part 4's ID rule
    const newPersonObj: Person = {
      id: 'person-' + Math.random().toString(36).substr(2, 9),
      name: newName.trim(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    onAddNewPerson(newPersonObj);
    
    // Reset fields
    setNewName('');
    setShowQuickAdd(false);
  };

  // Filter people list based on search
  const filteredPeople = getFilteredPeople(searchQuery);

  return (
    <AppScreen screenName="peopleDirectory" className="animate-fade-in flex flex-col justify-between overflow-hidden bg-[var(--nb-background)] h-full">
      {/* Header */}
      <div className="flex justify-between items-center px-4 py-3 shrink-0 bg-transparent border-b border-[var(--nb-surface)]/10">
        <button onClick={onBack} className="p-2 text-[var(--nb-charcoal)] rounded-full active:scale-95 transition-all cursor-pointer">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <span 
          style={{ fontFamily: '"Cormorant Garamond", "Playfair Display", Georgia, serif' }}
          className="text-lg font-bold text-[var(--nb-charcoal)] italic"
        >
          People
        </span>
        <button 
          onClick={() => setShowQuickAdd(true)}
          className="p-2 text-[var(--nb-rose-gold)] rounded-full active:scale-95 transition-all cursor-pointer"
          title="Add Person"
        >
          <Plus className="w-5 h-5" />
        </button>
      </div>

      {/* Tabs segment (Fixed, no scrolling) */}
      <div className="px-6 pt-4 pb-2 shrink-0 select-none">
        <div className="bg-[#EAE5DF]/20 border border-[#D8CEC7]/40 rounded-full p-1 grid grid-cols-2 gap-1.5">
          <button
            onClick={() => setActiveTab('people')}
            className={`py-2.5 text-xs font-bold rounded-full transition-all cursor-pointer text-center ${
              activeTab === 'people'
                ? 'bg-gradient-to-b from-[#FAF9F6] via-[#EBEAE7] to-[#DCDAD6] border border-white/80 text-[var(--nb-charcoal)] shadow-[0_4px_10px_-2px_rgba(44,44,42,0.08),_inset_0_1.5px_3px_rgba(255,255,255,0.95)]'
                : 'text-[var(--nb-charcoal)]/50'
            }`}
          >
            People ({getAllActivePeopleCount()})
          </button>
          <button
            onClick={() => setActiveTab('toReview')}
            className={`py-2.5 text-xs font-bold rounded-full transition-all cursor-pointer text-center ${
              activeTab === 'toReview'
                ? 'bg-gradient-to-b from-[#FAF9F6] via-[#EBEAE7] to-[#DCDAD6] border border-white/80 text-[var(--nb-charcoal)] shadow-[0_4px_10px_-2px_rgba(44,44,42,0.08),_inset_0_1.5px_3px_rgba(255,255,255,0.95)]'
                : 'text-[var(--nb-charcoal)]/50'
            }`}
          >
            To Review ({unresolvedMentions.length})
          </button>
        </div>
      </div>

      {/* Main Content Pane (Non-scrolling except list container) */}
      <div className="flex-1 flex flex-col min-h-0 px-6 pb-6 pt-2 overflow-hidden">
        {activeTab === 'people' ? (
          <div className="flex-1 flex flex-col min-h-0 space-y-4 overflow-hidden">
            {/* Search Input */}
            <div className="relative shrink-0">
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--nb-secondary)]/60" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search people by name..."
                className="w-full pl-10 pr-4 py-2.5 bg-white border border-[#dfd7d0]/30 rounded-full text-xs font-medium focus:outline-none focus:border-[var(--nb-rose-gold)] transition-all text-[var(--nb-charcoal)] shadow-[0_4px_12px_rgba(44,44,42,0.03)]"
              />
            </div>

            {/* People List */}
            <div className="flex-1 overflow-hidden no-scrollbar space-y-3 pr-0.5">
              {filteredPeople.length > 0 ? (
                filteredPeople.map((p) => {
                  const initial = p.name.charAt(0).toUpperCase();
                  const noteCount = getNoteCountForPerson(p.id);
                  const connectedBoxes = getConnectedBoxesForPerson(p.id);

                  return (
                    <button
                      key={p.id}
                      onClick={() => {
                        onSelectPerson(p.id);
                        onNavigate('personDetail');
                      }}
                      className="w-full text-left bg-white border border-[#dfd7d0]/30 p-4 rounded-2xl shadow-[0_8px_20px_-4px_rgba(44,44,42,0.08),_inset_0_2px_4px_rgba(255,255,255,0.95)] active:scale-[0.99] transition-all cursor-pointer flex items-center justify-between group"
                    >
                      <div className="flex items-center gap-3.5 min-w-0">
                        {/* Initial Avatar */}
                        <div className="w-10 h-10 rounded-full bg-[var(--nb-rose-gold)]/10 text-[var(--nb-rose-gold)] font-bold font-syne text-sm flex items-center justify-center border border-[var(--nb-rose-gold)]/15 shrink-0 shadow-sm">
                          {initial}
                        </div>
                        <div className="min-w-0 text-left">
                          <span className="text-xs font-bold text-[var(--nb-charcoal)] block truncate">
                            {p.name}
                          </span>
                          <div className="flex items-center gap-2 mt-1 flex-wrap">
                            <span className="text-[9px] bg-white/60 border border-white text-[var(--nb-secondary)] px-1.5 py-0.5 rounded font-bold uppercase tracking-wider">
                              {noteCount} {noteCount === 1 ? 'Note' : 'Notes'}
                            </span>
                            {connectedBoxes.map(b => (
                              <span key={b.id} className="text-[9px] bg-[var(--nb-rose-gold)]/10 text-[var(--nb-rose-gold)] px-1.5 py-0.5 rounded font-bold uppercase tracking-wide">
                                {b.name}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>
                      <ChevronRight className="w-4 h-4 text-[var(--nb-secondary)]/40 group-hover:translate-x-0.5 transition-transform" />
                    </button>
                  );
                })
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-center p-6 bg-white rounded-3xl border border-[#dfd7d0]/30 shadow-[0_8px_24px_rgba(44,44,42,0.04)] select-none">
                  <User className="w-8 h-8 text-[var(--nb-secondary)]/40 mb-2.5" />
                  <p className="text-xs font-bold text-[var(--nb-charcoal)] uppercase tracking-wider">No People yet.</p>
                  <p className="text-[10px] text-[var(--nb-secondary)]/80 font-semibold max-w-xs mt-1 leading-relaxed">
                    Tag someone in a Note when they become part of the context.
                  </p>
                  <button
                    onClick={() => setShowQuickAdd(true)}
                    className="mt-4 px-5 py-2.5 bg-[var(--nb-rose-gold)] text-white text-[11px] font-black rounded-full shadow-sm active:scale-95 transition-all cursor-pointer"
                  >
                    Add Person
                  </button>
                </div>
              )}
            </div>
          </div>
        ) : (
          /* To Review Tab */
          <div className="flex-1 flex flex-col min-h-0 space-y-4 overflow-hidden">
            <div className="flex-1 overflow-hidden no-scrollbar space-y-3">
              {unresolvedMentions.length > 0 ? (
                unresolvedMentions.map((item) => (
                  <div
                    key={item.id}
                    className="bg-white border border-[#dfd7d0]/30 p-4.5 rounded-2xl shadow-[0_8px_20px_-4px_rgba(44,44,42,0.08),_inset_0_2px_4px_rgba(255,255,255,0.95)] flex flex-col space-y-3 select-none text-left"
                  >
                    <div className="flex justify-between items-start">
                      <div>
                        <h4 className="text-xs font-bold text-[var(--nb-charcoal)]">{item.name}</h4>
                        <span className="text-[10px] text-[var(--nb-secondary)]/70 font-semibold mt-0.5 block">
                          Possible mention in {item.noteCount} {item.noteCount === 1 ? 'Note' : 'Notes'}
                        </span>
                      </div>
                      <span className="w-2 h-2 rounded-full bg-[var(--nb-rose-gold)] animate-pulse" />
                    </div>

                    <div className="grid grid-cols-2 gap-2.5 pt-1">
                      <button
                        onClick={() => {
                          // Quick ignore
                          setUnresolvedMentions(prev => prev.filter(x => x.id !== item.id));
                        }}
                        className="py-2 px-3 bg-white hover:bg-[#FAF9F6] text-[var(--nb-secondary)] border border-[#dfd7d0]/30 text-[10px] font-black rounded-xl transition-all cursor-pointer text-center uppercase tracking-wider"
                      >
                        Ignore
                      </button>
                      <button
                        onClick={() => {
                          // Connect/Review: prefill Quick Add
                          setNewName(item.name);
                          setShowQuickAdd(true);
                          // Also remove from review after they handle it
                          setUnresolvedMentions(prev => prev.filter(x => x.id !== item.id));
                        }}
                        className="py-2 px-3 bg-[var(--nb-rose-gold)]/10 hover:bg-[var(--nb-rose-gold)]/20 text-[var(--nb-rose-gold)] border border-[var(--nb-rose-gold)]/20 text-[10px] font-black rounded-xl transition-all cursor-pointer text-center uppercase tracking-wider"
                      >
                        Review
                      </button>
                    </div>
                  </div>
                ))
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-center p-6 bg-white rounded-3xl border border-[#dfd7d0]/30 shadow-[0_8px_24px_rgba(44,44,42,0.04)] select-none">
                  <Check className="w-8 h-8 text-[var(--nb-rose-gold)] mb-2.5" />
                  <p className="text-xs font-bold text-[var(--nb-charcoal)] uppercase tracking-wider">Nothing to review.</p>
                  <p className="text-[10px] text-[var(--nb-secondary)]/80 font-semibold max-w-xs mt-1 leading-relaxed">
                    Possible mentions will appear here only when clarification could help.
                  </p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Quick Add Person Bottom Sheet */}
      {showQuickAdd && (
        <div className="fixed inset-0 z-50 bg-[var(--nb-charcoal)]/30 backdrop-blur-xs flex items-end justify-center select-none animate-fade-in">
          <div className="fixed inset-0" onClick={() => setShowQuickAdd(false)} />
          <div className="w-full max-w-md bg-white border-t border-[#dfd7d0]/30 p-6 rounded-t-[28px] shadow-[0_-8px_32px_rgba(44,44,42,0.1)] space-y-4 animate-slide-up relative z-10 text-left">
            <div className="flex justify-between items-center pb-2 border-b border-[#dfd7d0]/20">
              <h3 className="text-sm font-bold text-[var(--nb-charcoal)] font-syne uppercase tracking-wider">
                New Profile
              </h3>
              <button 
                onClick={() => setShowQuickAdd(false)}
                className="text-xs font-bold text-[var(--nb-secondary)] cursor-pointer"
              >
                Cancel
              </button>
            </div>

            <form onSubmit={handleQuickAddSubmit} className="space-y-3">
              <div>
                <label className="text-[10px] font-bold text-[var(--nb-secondary)] uppercase tracking-wider block mb-1">
                  Name *
                </label>
                <input
                  type="text"
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="e.g. Laura"
                  className="w-full px-3.5 py-2.5 bg-white border border-[#dfd7d0]/30 rounded-xl text-xs font-semibold text-[var(--nb-charcoal)] focus:outline-none focus:border-[var(--nb-rose-gold)]"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-[var(--nb-rose-gold)] text-white text-xs font-bold rounded-full shadow-[var(--nb-shadow-soft)] active:scale-98 transition-all cursor-pointer text-center mt-2 uppercase tracking-widest font-syne"
              >
                Add Person
              </button>
            </form>
          </div>
        </div>
      )}
    </AppScreen>
  );
};
