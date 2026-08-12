import React from 'react';
import { ScreenName } from '../types';
import { Plus, User, List } from 'lucide-react';

interface BottomDockProps {
  currentScreen: ScreenName;
  onNavigate: (screen: ScreenName) => void;
  onPlusClick: () => void;
}

export const BottomDock: React.FC<BottomDockProps> = ({
  currentScreen,
  onNavigate,
  onPlusClick,
}) => {
  const isCategories = currentScreen === 'categories' || currentScreen === 'categoryDetail';
  const isProfile = currentScreen === 'profile' || currentScreen === 'privacySecurity';

  return (
    <div className="w-full px-5 pb-4 bg-transparent shrink-0 select-none">
      <div className="mx-auto flex h-[70px] w-full max-w-[360px] items-center justify-between rounded-[28px] border border-[var(--nb-surface)]/25 bg-[var(--nb-soft-cream)] px-3 py-1.5 shadow-[var(--nb-shadow-soft)] backdrop-blur-md">
        {/* Categories Button */}
        <button
          id="btn-dock-categories"
          onClick={() => onNavigate('categories')}
          className={`flex flex-col items-center justify-center w-[84px] h-12 rounded-[28px] transition-all cursor-pointer active:scale-95 ${
            isCategories ? 'text-[var(--nb-rose-gold)] font-black' : 'text-[var(--nb-secondary)]'
          }`}
        >
          <List className="w-[20px] h-[20px] stroke-[2.4]" />
          <span className="text-[10px] font-bold tracking-wider uppercase leading-none mt-1">Categories</span>
        </button>

        {/* Plus Button */}
        <button
          id="btn-dock-compose"
          onClick={onPlusClick}
          className="grid h-[56px] w-[56px] place-items-center rounded-full bg-[var(--nb-rose-gold)] text-white shadow-[var(--nb-shadow-card)] transition-all active:scale-95 cursor-pointer"
          aria-label="Create note"
        >
          <Plus className="w-6 h-6 stroke-[2.5]" />
        </button>

        {/* Profile Button */}
        <button
          id="btn-dock-profile"
          onClick={() => onNavigate('profile')}
          className={`flex flex-col items-center justify-center w-[84px] h-12 rounded-[28px] transition-all cursor-pointer active:scale-95 ${
            isProfile ? 'text-[var(--nb-rose-gold)] font-black' : 'text-[var(--nb-secondary)]/60'
          }`}
        >
          <User className="w-[20px] h-[20px] stroke-[2.4]" />
          <span className="text-[10px] font-bold tracking-wider uppercase leading-none mt-1">Profile</span>
        </button>
      </div>
    </div>
  );
};
