import React, { useState, useEffect } from 'react';
import { ScreenName, ModalName } from '../types';
import { routeMap } from '../navigation/routeMap';
import { 
  Info, 
  Shield, 
  Brain, 
  Laptop, 
  AppWindow, 
  Search, 
  X, 
  Sliders, 
  RotateCcw, 
  ChevronLeft, 
  ChevronRight, 
  CheckCircle2, 
  Lock, 
  Unlock, 
  Sparkles, 
  Menu, 
  Flame, 
  Eye, 
  Play,
  Star
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface AppShellProps {
  children: React.ReactNode;
  currentScreen: ScreenName;
  activeModal: ModalName | null;
  navigateTo: (screen: ScreenName) => void;
  setActiveModal: (modal: ModalName | null) => void;
  isPremium: boolean;
  setIsPremium: (val: boolean) => void;
  isAdultConfirmed: boolean;
  setIsAdultConfirmed: (val: boolean) => void;
  isAuthenticated: boolean;
  setIsAuthenticated: (val: boolean) => void;
  privacyLockRequired: boolean;
  setPrivacyLockRequired: (val: boolean) => void;
  onResetSession: (
    target?: 'splash' | 'signIn'
  ) => void;
}

// CONSTANT NEUTRAL WHITE FROSTED GLASS BACKGROUND COMPONENT WITH SMOOTH DIMENSION
const WallpaperBackground: React.FC = () => {
  return (
    <div className="absolute inset-0 w-full h-full overflow-hidden pointer-events-none select-none bg-[#F7F6F3]">
      {/* 1. SOFT GLOWING AMBIENT VOLUMES (NO LINES, NO JAGGED EDGES) */}
      <div className="absolute inset-0 w-full h-full">
        {/* Soft Warm/White Core Glow */}
        <div 
          className="absolute top-[-10%] left-[-10%] w-[80%] h-[70%] rounded-full opacity-[0.45] blur-[120px]"
          style={{
            background: 'radial-gradient(circle, #FFFFFF 0%, #F5F2EB 60%, #E8E3D9 100%)'
          }}
        />
        
        {/* Soft Pearl highlight */}
        <div 
          className="absolute bottom-[-15%] right-[-10%] w-[90%] h-[75%] rounded-full opacity-[0.35] blur-[140px]"
          style={{
            background: 'radial-gradient(circle, #FFFFFF 0%, #ECE7DE 50%, #DFD9CE 100%)'
          }}
        />

        {/* Delicate Center Ambient Lift */}
        <div 
          className="absolute top-[30%] left-[20%] w-[70%] h-[50%] rounded-full opacity-[0.25] blur-[100px]"
          style={{
            background: 'radial-gradient(circle, #FFFFFF 0%, #EFECE5 70%, transparent 100%)'
          }}
        />
      </div>

      {/* 2. FROSTED GLASS FILTER LAYER */}
      <div className="absolute inset-0 w-full h-full backdrop-blur-[60px] bg-white/[0.15] pointer-events-none z-0" />
    </div>
  );
};

export const AppShell: React.FC<AppShellProps> = ({
  children,
  currentScreen,
  activeModal,
  navigateTo,
  setActiveModal,
  isPremium,
  setIsPremium,
  isAdultConfirmed,
  setIsAdultConfirmed,
  isAuthenticated,
  setIsAuthenticated,
  privacyLockRequired,
  setPrivacyLockRequired,
  onResetSession,
}) => {
  const isDevMode = 
    !!import.meta.env.DEV || 
    (typeof window !== 'undefined' && (
      window.location.hostname.includes('ais-dev') || 
      window.location.hostname.includes('ais-pre') || 
      window.location.hostname.includes('localhost') || 
      window.location.hostname.includes('127.0.0.1')
    ));
  const [showDevPanel, setShowDevPanel] = useState(isDevMode);

  const [
    hasWideDevWorkspace,
    setHasWideDevWorkspace
  ] = useState(
    typeof window !== 'undefined'
      ? window.innerWidth >= 900
      : false
  );

  useEffect(() => {
    const updateWorkspaceMode = () => {
      setHasWideDevWorkspace(
        window.innerWidth >= 900
      );
    };

    updateWorkspaceMode();

    window.addEventListener(
      'resize',
      updateWorkspaceMode
    );

    return () => {
      window.removeEventListener(
        'resize',
        updateWorkspaceMode
      );
    };
  }, []);

  useEffect(() => {
    if (
      isDevMode &&
      window.innerWidth < 900 &&
      showDevPanel
    ) {
      console.info(
        'Developer Desk is hidden in phone-width preview. Use AI Studio wide preview for Developer Desk navigation.'
      );
    }
  }, [
    isDevMode,
    showDevPanel,
    hasWideDevWorkspace
  ]);

  const hasOpenDevPanel =
    isDevMode &&
    hasWideDevWorkspace &&
    showDevPanel;

  const [devSearch, setDevSearch] = useState('');

  const phase1Items = [
    { name: '1. Splash', id: 'splash' },
    { name: '2. Sign In', id: 'signIn' },
    { name: '3. Eligibility Gate', id: 'adultEligibility' },
    { name: '4. Create First Box', id: 'createFirstBox' },
    { name: '5. Note Composer', id: 'firstNoteComposer' },
    { name: '6. Add Receipt Sheet', id: 'addReceiptSheet', isModal: true },
    { name: '7. Tag People Sheet', id: 'tagPeopleSheet', isModal: true },
    { name: '8. Save Success', id: 'saveSuccessPerspectiveIntro' },
  ];

  const phase2Items = [
    { name: '9. Note Detail', id: 'noteDetail' },
    { name: '10. Expanded Perspective', id: 'perspectiveExpandedModal', isModal: true },
    { name: '11. Home', id: 'home' },
    { name: '12. Search', id: 'search' },
    { name: '13. Categories', id: 'categories' },
    { name: '14. Category Detail', id: 'categoryDetail' },
    { name: '15. Box Detail', id: 'boxDetail' },
    { name: '16. Add More Modal', id: 'addMoreModal', isModal: true },
    { name: '17. Locked Box Modal', id: 'lockedBoxModal', isModal: true },
    { name: '18. Upgrade Screen', id: 'upgrade' },
    { name: '19. Patterns Preview', id: 'patternsPreview' },
    { name: '20. Pattern Detail', id: 'patternDetail' },
    { name: '21. Profile Screen', id: 'profile' },
    { name: '22. Privacy and Security', id: 'privacySecurity' },
    { name: '23. Privacy Return', id: 'privacyReturn' },
    { name: '24. View All Boxes', id: 'viewAllBoxes' },
    { name: '25. View All Recent Notes', id: 'viewAllRecentNotes' },
  ];

  const currentRouteMeta = routeMap[currentScreen];

  // Preset Actions
  const handleQuickBypass = () => {
    setIsAuthenticated(true);
    setIsAdultConfirmed(true);
    setPrivacyLockRequired(false);
    navigateTo('home');
  };

  const handleResetToSplash = () => {
    onResetSession('splash');
  };

  // Filtering based on devSearch
  const filteredPhase1 = phase1Items.filter(item => 
    item.name.toLowerCase().includes(devSearch.toLowerCase()) || 
    item.id.toLowerCase().includes(devSearch.toLowerCase())
  );

  const filteredPhase2 = phase2Items.filter(item => 
    item.name.toLowerCase().includes(devSearch.toLowerCase()) || 
    item.id.toLowerCase().includes(devSearch.toLowerCase())
  );

  const handleDevDestination = (
    item: {
      id: string;
      isModal?: boolean;
    }
  ) => {
    if (item.isModal) {
      setActiveModal(
        item.id as ModalName
      );
    } else {
      setActiveModal(null);
      navigateTo(
        item.id as ScreenName
      );
    }
  };

  // Common Dev Panel Controls Content
  const renderDevControlsContent = () => {
    return (
      <div className="flex-1 flex flex-col min-h-0 justify-between select-none">
        <div className="flex-1 flex flex-col space-y-4 overflow-hidden">
          {/* Header Card */}
          <div className="bg-[var(--nb-background-92)] border border-[var(--nb-surface)]/20 p-4 rounded-[var(--nb-radius-panel)] flex items-center gap-3 shadow-[var(--nb-shadow-soft)] shrink-0">
            <div className="w-10 h-10 bg-[var(--nb-primary)] text-[var(--nb-background)] rounded-[var(--nb-radius-card)] flex items-center justify-center font-serif text-xl font-bold shadow-[var(--nb-shadow-soft)] shrink-0">
              N
            </div>
            <div className="min-w-0">
              <h1 className="text-xs font-semibold text-[var(--nb-text-primary)] tracking-tight font-syne">
                NoteBox
              </h1>
              <p className="text-[8px] font-mono text-[var(--nb-secondary)]/80 uppercase tracking-widest leading-tight mt-0.5">
                Developer Desk
              </p>
            </div>
          </div>

          {/* Quick Actions Preset Panel */}
          <div className="bg-[var(--nb-background-92)] border border-[var(--nb-surface)]/20 p-3 rounded-[var(--nb-radius-panel)] shadow-[var(--nb-shadow-soft)] space-y-2 shrink-0">
            <span className="text-[9px] font-black text-[var(--nb-secondary)] uppercase tracking-wider block">
              ⚡ Presets & Quick Actions
            </span>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={handleQuickBypass}
                className="flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-[var(--nb-radius-chip)] bg-[var(--nb-rose-gold)]/10 text-[var(--nb-rose-gold)] border border-[var(--nb-rose-gold)]/25 text-[10px] font-bold transition-all active:scale-[0.97] cursor-pointer"
              >
                <Play className="w-3 h-3 fill-[var(--nb-rose-gold)] text-[var(--nb-rose-gold)]" />
                <span>Bypass & Home</span>
              </button>
              <button
                onClick={handleResetToSplash}
                className="flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-[var(--nb-radius-chip)] bg-[var(--nb-rose-gold)]/10 text-[var(--nb-rose-gold)] border border-[var(--nb-rose-gold)]/25 text-[10px] font-bold transition-all active:scale-[0.97] cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Reset Splash</span>
              </button>
            </div>
          </div>

          {/* State Toggles Block */}
          <div className="bg-[var(--nb-background-92)] border border-[var(--nb-surface)]/20 p-3 rounded-[var(--nb-radius-panel)] shadow-[var(--nb-shadow-soft)] shrink-0 space-y-2">
            <span className="font-black text-[9px] text-[var(--nb-secondary)] uppercase tracking-wider block">🛠️ State Controllers</span>
            <div className="grid grid-cols-2 gap-x-3 gap-y-1.5 font-bold text-[10px] text-[var(--nb-secondary)]">
              <label className="flex items-center gap-1.5 cursor-pointer transition-all select-none">
                <input 
                  type="checkbox" 
                  checked={isAuthenticated} 
                  onChange={(e) => {
                    if (e.target.checked) {
                      setIsAuthenticated(true);
                      return;
                    }

                    onResetSession('splash');
                  }}
                  className="accent-[var(--nb-primary)] rounded w-3.5 h-3.5 cursor-pointer"
                />
                <span className="flex items-center gap-1">
                  {isAuthenticated ? <Unlock className="w-3 h-3 text-[var(--nb-rose-gold)]" /> : <Lock className="w-3 h-3 text-rose-500/70" />}
                  <span>Auth Verified</span>
                </span>
              </label>

              <label className="flex items-center gap-1.5 cursor-pointer transition-all select-none">
                <input 
                  type="checkbox" 
                  checked={isAdultConfirmed} 
                  onChange={(e) => setIsAdultConfirmed(e.target.checked)}
                  className="accent-[var(--nb-primary)] rounded w-3.5 h-3.5 cursor-pointer"
                />
                <span className="flex items-center gap-1">
                  <CheckCircle2 className={`w-3 h-3 ${isAdultConfirmed ? 'text-[var(--nb-primary)]' : 'text-gray-400'}`} />
                  <span>Adult Access</span>
                </span>
              </label>

              <label className="flex items-center gap-1.5 cursor-pointer transition-all select-none">
                <input 
                  type="checkbox" 
                  checked={isPremium} 
                  onChange={(e) => setIsPremium(e.target.checked)}
                  className="accent-[var(--nb-primary)] rounded w-3.5 h-3.5 cursor-pointer"
                />
                <span className="flex items-center gap-1">
                  <Star className={`w-3 h-3 ${isPremium ? 'text-[var(--nb-rose-gold)] fill-[var(--nb-rose-gold)]' : 'text-gray-400'}`} />
                  <span>Pro Member</span>
                </span>
              </label>

              <label className="flex items-center gap-1.5 cursor-pointer transition-all select-none">
                <input 
                  type="checkbox" 
                  checked={privacyLockRequired} 
                  onChange={(e) => setPrivacyLockRequired(e.target.checked)}
                  className="accent-[var(--nb-primary)] rounded w-3.5 h-3.5 cursor-pointer"
                />
                <span className="flex items-center gap-1">
                  <Shield className={`w-3 h-3 ${privacyLockRequired ? 'text-[var(--nb-primary)]' : 'text-gray-400'}`} />
                  <span>Privacy Lock</span>
                </span>
              </label>
            </div>
          </div>

          {/* Search Box */}
          <div className="relative shrink-0">
            <Search className="absolute left-3 top-2.5 w-3.5 h-3.5 text-[var(--nb-secondary)]/50" />
            <input 
              type="text" 
              placeholder="Search screens..." 
              value={devSearch} 
              onChange={(e) => setDevSearch(e.target.value)}
              className="w-full bg-[var(--nb-background-92)] border border-[var(--nb-surface)]/20 pl-9 pr-8 py-2 rounded-xl text-xs font-semibold text-[var(--nb-text-primary)] placeholder-[var(--nb-secondary)]/45 focus:outline-none focus:border-[var(--nb-primary)] transition-all shadow-[var(--nb-shadow-soft)]"
            />
            {devSearch && (
              <button 
                onClick={() => setDevSearch('')} 
                className="absolute right-2.5 top-1.5 w-6 h-6 rounded-full flex items-center justify-center text-[var(--nb-secondary)] text-sm font-bold"
              >
                ×
              </button>
            )}
          </div>

          {/* Quick-Jump Section */}
          <div className="bg-[var(--nb-background-92)] border border-[var(--nb-surface)]/20 p-3 rounded-[var(--nb-radius-panel)] shadow-[var(--nb-shadow-soft)] flex-1 flex flex-col overflow-hidden min-h-0">
            <div className="flex items-center justify-between mb-2 shrink-0">
              <span className="text-[9px] font-black text-[var(--nb-secondary)] uppercase tracking-wider">
                🌐 Jump to App Screens
              </span>
              {devSearch && (
                <span className="text-[7px] font-bold bg-[var(--nb-primary)]/10 text-[var(--nb-primary)] px-1 py-0.2 rounded">
                  Filtered
                </span>
              )}
            </div>

            <div className="flex-1 overflow-y-auto pr-1 space-y-3.5">
              {filteredPhase1.length > 0 && (
                <div>
                  <div className="text-[8px] font-bold text-[var(--nb-secondary)]/50 uppercase tracking-widest mb-1 flex items-center gap-1">
                    <span>Activation Flow</span>
                    <span className="w-1 h-1 rounded-full bg-[var(--nb-secondary)]/30"></span>
                    <span>{filteredPhase1.length}</span>
                  </div>
                  <div className="grid grid-cols-2 gap-1">
                    {filteredPhase1.map((item) => {
                      const isActive = item.isModal 
                        ? activeModal === item.id 
                        : currentScreen === item.id;
                      return (
                        <button
                          key={item.id}
                          onClick={() =>
                            handleDevDestination(item)
                          }
                          className={`text-left py-1.5 px-2 rounded-[var(--nb-radius-chip)] border text-[10px] font-bold transition-all active:scale-[0.98] cursor-pointer truncate flex items-center gap-1 ${
                            isActive
                              ? 'bg-[var(--nb-primary)] text-[var(--nb-background)] border-[var(--nb-primary)] shadow-[var(--nb-shadow-soft)]'
                              : 'bg-[var(--nb-background-72)] border-[var(--nb-surface)]/10 text-[var(--nb-secondary)]'
                          }`}
                        >
                          {isActive && <span className="w-1 h-1 rounded-full bg-[var(--nb-rose-gold)] animate-pulse shrink-0"></span>}
                          <span className="truncate">{item.name}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {filteredPhase2.length > 0 && (
                <div>
                  <div className="text-[8px] font-bold text-[var(--nb-secondary)]/50 uppercase tracking-widest mb-1 flex items-center gap-1">
                    <span>Detail & Perspective</span>
                    <span className="w-1 h-1 rounded-full bg-[var(--nb-secondary)]/30"></span>
                    <span>{filteredPhase2.length}</span>
                  </div>
                  <div className="grid grid-cols-2 gap-1">
                    {filteredPhase2.map((item) => {
                      const isActive = item.isModal 
                        ? activeModal === item.id 
                        : currentScreen === item.id;
                      return (
                        <button
                          key={item.id}
                          onClick={() =>
                            handleDevDestination(item)
                          }
                          className={`text-left py-1.5 px-2 rounded-[var(--nb-radius-chip)] border text-[10px] font-bold transition-all active:scale-[0.98] cursor-pointer truncate flex items-center gap-1 ${
                            isActive
                              ? 'bg-[var(--nb-primary)] text-[var(--nb-background)] border-[var(--nb-primary)] shadow-[var(--nb-shadow-soft)]'
                              : 'bg-[var(--nb-background-72)] border-[var(--nb-surface)]/10 text-[var(--nb-secondary)]'
                          }`}
                        >
                          {isActive && <span className="w-1 h-1 rounded-full bg-[var(--nb-rose-gold)] animate-pulse shrink-0"></span>}
                          <span className="truncate">{item.name}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {filteredPhase1.length === 0 && filteredPhase2.length === 0 && (
                <div className="flex flex-col items-center justify-center py-6 text-center text-[var(--nb-secondary)]/60">
                  <p className="text-[10px] font-bold">No matching screens</p>
                  <button onClick={() => setDevSearch('')} className="mt-1 text-[9px] text-[var(--nb-primary)] underline font-bold cursor-pointer">
                    Clear filter
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Current Screen Meta block */}
        {currentRouteMeta && (
          <div className="mt-3 pt-2.5 border-t border-[var(--nb-surface)]/15 shrink-0 space-y-0.5 bg-[var(--nb-background-92)]/40 p-2 rounded-xl border border-[var(--nb-surface)]/10">
            <div className="font-bold flex items-center gap-1 text-[var(--nb-primary)] text-[10px]">
              <Info className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">{currentRouteMeta.title}</span>
            </div>
            <p className="text-[9px] text-[var(--nb-text-primary)]/80 leading-snug font-medium">
              {currentRouteMeta.purpose}
            </p>
          </div>
        )}
      </div>
    );
  };

  return (
    <div 
      className="
        relative
        flex
        w-screen
        h-screen
        overflow-hidden
        select-none
      "
      style={{ 
        backgroundColor: 'var(--nb-background)',
        fontFamily: 'var(--nb-font-family)' 
      }}
    >
      {hasOpenDevPanel && (
        <aside
          className="
            relative
            z-50
            w-[350px]
            h-screen
            shrink-0
            flex
            flex-col
            overflow-hidden
            p-4
            border-r
            border-[var(--nb-surface)]/25
            bg-[var(--nb-background-72)]
            text-[var(--nb-text-primary)]
            [backdrop-filter:var(--nb-blur-glass)]
          "
          aria-label="NoteBox Developer Desk"
        >
          <button 
            type="button"
            onClick={() => setShowDevPanel(false)}
            className="
              absolute
              top-4
              right-4
              z-10
              p-1
              rounded-full
              text-[var(--nb-secondary)]
              hover:bg-[var(--nb-surface)]/10
            "
            aria-label="Hide Developer Desk"
            title="Hide Developer Desk"
          >
            <X className="w-4 h-4" />
          </button>
          {renderDevControlsContent()}
        </aside>
      )}

      {isDevMode &&
       hasWideDevWorkspace &&
       !hasOpenDevPanel && (
        <button
          onClick={() => setShowDevPanel(true)}
          className="fixed bottom-4 left-4 z-50 p-2.5 px-3.5 bg-[var(--nb-soft-cream)] border border-[var(--nb-surface)]/25 rounded-full shadow-lg text-[var(--nb-rose-gold)] transition-all active:scale-95 cursor-pointer flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest border-dashed border-[var(--nb-rose-gold)]/40 hover:bg-white"
          title="Show Dev Panel"
        >
          <Sliders className="w-3.5 h-3.5" />
          <span>Dev Desk</span>
        </button>
      )}

      <main
        className="
          relative
          flex-1
          min-w-0
          h-screen
          overflow-hidden
          flex
          items-center
          justify-center
          bg-transparent
        "
      >
        <div 
          className="
            relative
            w-full
            sm:max-w-[420px]
            h-[100dvh]
            sm:h-[844px]
            max-h-[100dvh]
            sm:max-h-[96vh]
            sm:rounded-[40px]
            sm:shadow-[0_25px_60px_-15px_rgba(46,42,40,0.25)]
            sm:border
            sm:border-white/60
            my-auto
            overflow-hidden
            flex
            flex-col
            bg-transparent
            transition-all
            duration-300
          "
          style={{
            background:
              'var(--nb-background)',

            fontFamily:
              'var(--nb-font-family)'
          }}
        >
          <WallpaperBackground />

          <div
            className="
              relative
              z-10
              flex-1
              min-h-0
              w-full
              h-full
              overflow-hidden
              flex
              flex-col
              bg-transparent
            "
          >
            {children}
          </div>
        </div>
      </main>
    </div>
  );
};
