import React, { useState, useRef } from 'react';
import { BottomSheetShell } from '../components/BottomSheetShell';
import { Button } from '../components/Buttons';
import { Check, Plus, Search } from 'lucide-react';

interface TagPeopleSheetProps {
  isOpen: boolean;
  onClose: () => void;
  allPeople: string[];
  taggedPeople: string[];
  onTogglePerson: (person: string) => void;
  onAddNewPerson: (person: string) => void;
}

export const TagPeopleSheet: React.FC<TagPeopleSheetProps> = ({
  isOpen,
  onClose,
  allPeople,
  taggedPeople,
  onTogglePerson,
  onAddNewPerson,
}) => {
  const [search, setSearch] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  const placeholderPeople = ['Susan', 'Deborah', 'Alex', 'Jamie'];

  // Combine placeholder people with any dynamically added people
  const uniquePeopleList = Array.from(new Set([...placeholderPeople, ...allPeople]));

  const filteredPeople = uniquePeopleList.filter((p) =>
    p.toLowerCase().includes(search.toLowerCase())
  );

  const handleAddNewPerson = () => {
    const name = search.trim();
    if (!name) {
      inputRef.current?.focus();
      return;
    }
    if (!uniquePeopleList.includes(name)) {
      onAddNewPerson(name);
    }
    if (!taggedPeople.includes(name)) {
      onTogglePerson(name);
    }
    setSearch('');
  };

  return (
    <BottomSheetShell isOpen={isOpen} onClose={onClose} title="Tag People">
      <div className="space-y-3 text-left">
        {/* Search input with dedicated Add Person button */}
        <div className="flex gap-2 items-center">
          <div className="relative flex-1">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[#6F6763] pointer-events-none" />
            <input
              ref={inputRef}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search or type name..."
              className="w-full pl-9 pr-3 py-2 bg-white border border-[#E2DCD5] rounded-xl text-xs focus:outline-none focus:border-[#D98D78] focus:ring-1 focus:ring-[#D98D78] transition-all text-[#2E2A28] placeholder-[#6F6763]/60"
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleAddNewPerson();
                }
              }}
            />
          </div>
          <button
            type="button"
            onClick={handleAddNewPerson}
            className="h-[38px] px-3.5 rounded-full bg-dynamic-pink border border-white/20 text-white font-syne font-bold text-xs shadow-primary-btn-compact active:scale-95 transition-all flex items-center gap-1 shrink-0 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Person</span>
          </button>
        </div>

        {/* Unified People Selection 2-Column Grid */}
        <div className="grid grid-cols-2 gap-2 max-h-[220px] overflow-y-auto no-scrollbar p-0.5">
          {filteredPeople.map((person) => {
            const isTagged = taggedPeople.includes(person);
            const initial = person.charAt(0).toUpperCase();

            return (
              <button
                key={person}
                type="button"
                onClick={() => {
                  if (!allPeople.includes(person)) {
                    onAddNewPerson(person);
                  }
                  onTogglePerson(person);
                }}
                className={`p-2.5 rounded-xl border text-xs font-bold transition-all cursor-pointer flex items-center justify-between gap-2 text-left shadow-2xs active:scale-98 ${
                  isTagged
                    ? 'border-[#D98D78] bg-[#D98D78] text-white'
                    : 'border-[#E2DCD5] bg-white text-[#2E2A28] hover:border-[#D8CEC7] hover:bg-[#FBF8F5]'
                }`}
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className={`w-5 h-5 rounded-full flex items-center justify-center text-[9px] font-black shrink-0 leading-none ${
                      isTagged
                        ? 'bg-white/25 text-white'
                        : 'bg-[#F2ECE6] text-[#6F6763]'
                    }`}
                  >
                    {initial}
                  </span>
                  <span className="truncate">{person}</span>
                </div>
                {isTagged ? (
                  <Check className="w-3.5 h-3.5 text-white shrink-0" />
                ) : (
                  <Plus className="w-3.5 h-3.5 text-[#6F6763]/40 shrink-0" />
                )}
              </button>
            );
          })}
        </div>

        {/* Selected Counter & Done Action */}
        <div className="pt-1">
          <Button variant="primary" onClick={onClose}>
            {taggedPeople.length > 0 ? `Done (${taggedPeople.length} Tagged)` : 'Done'}
          </Button>
        </div>
      </div>
    </BottomSheetShell>
  );
};

