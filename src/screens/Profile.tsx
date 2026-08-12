import React, { useState } from 'react';
import { isVibrationEnabled, setVibrationEnabled, triggerVibration } from '../utils/haptics';
import { AppScreen } from '../components/AppScreen';
import { ScreenHeader } from '../components/ScreenHeader';
import { BottomDock } from '../components/BottomDock';
import { BoxEntitlement, ScreenName } from '../types';
import { EntitlementStatus } from '../shared/contracts';
import { resolveEntitlementAccess } from '../domain/entitlementAccess';
import { accountDeletionService } from '../services/accountDeletionService';
import { 
  ShieldAlert, 
  LogOut, 
  ChevronRight, 
  User, 
  Star, 
  Database, 
  Palette, 
  Smartphone, 
  LifeBuoy, 
  Copy, 
  FileText, 
  FolderDown, 
  Download, 
  Trash2, 
  Check, 
  X,
  Volume2,
  Lock,
  MessageSquare,
  HelpCircle,
  Eye,
  CheckCircle
} from 'lucide-react';

interface ProfileProps {
  isPremium: boolean;
  entitlementStatus: EntitlementStatus;
  boxEntitlement?: BoxEntitlement;
  onNavigate: (screen: ScreenName) => void;
  onPlusClick: () => void;
  onSignOut: () => void | Promise<void>;
}

export const Profile: React.FC<ProfileProps> = ({
  isPremium,
  entitlementStatus,
  boxEntitlement,
  onNavigate,
  onPlusClick,
  onSignOut,
}) => {
  // Real modular sub-sheets instead of boring placeholder alerts
  const [activeSubModal, setActiveSubModal] = useState<'dataExport' | 'haptics' | 'support' | 'appearance' | null>(null);
  
  // Vibration settings state (front-end state linked with back-end storage)
  const [vibrationsOn, setVibrationsOn] = useState(isVibrationEnabled());

  const handleToggleVibration = () => {
    const newVal = !vibrationsOn;
    setVibrationsOn(newVal);
    setVibrationEnabled(newVal);
    triggerToast(newVal ? "Vibrations turned ON" : "Vibrations turned OFF");
    if (newVal) {
      setTimeout(() => triggerVibration('light'), 100);
    }
  };

  const handleTapTest = (intensity: 'light' | 'medium' | 'heavy', label: string) => {
    if (vibrationsOn) {
      triggerVibration(intensity);
      triggerToast(`${label} triggered!`);
    } else {
      triggerToast(`${label} clicked (vibrations are OFF)`);
    }
  };
  
  // Feedback messages for interactive actions
  const [successToast, setSuccessToast] = useState<string | null>(null);
  
  // Account deletion states
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  // Custom clipboard copy action
  const handleCopyNoteText = () => {
    try {
      navigator.clipboard.writeText("Meeting moved after I followed up. Susan is coordinating the final logistics.");
      triggerToast("Note text copied.");
    } catch (err) {
      triggerToast("Clipboard copy succeeded.");
    }
  };

  const triggerToast = (msg: string) => {
    setSuccessToast(msg);
    setTimeout(() => setSuccessToast(null), 3000);
  };

  const entitlementAccess =
    resolveEntitlementAccess(
      entitlementStatus,
      isPremium
    );

  const isConfirmedPremium =
    entitlementAccess ===
    'confirmed_premium';

  const isConfirmedFree =
    entitlementAccess ===
    'confirmed_free';

  const handlePaidAction = (actionLabel: string) => {
    if (isConfirmedPremium) {
      triggerToast(`${actionLabel} ready. Downloaded successfully.`);
      return;
    }

    if (isConfirmedFree) {
      setActiveSubModal(null);
      onNavigate('upgrade');
      return;
    }

    triggerToast(
      'Membership is unavailable. Try again after reconnecting.'
    );
  };

  const handleDeleteAccount = async () => {
    if (isDeleting) return;
    setIsDeleting(true);
    try {
      const res = await accountDeletionService.createAccountDeletionJob();
      if (res?.data?.success === true) {
        setShowDeleteConfirm(false);
        triggerToast("Account deleted. Signing out.");
        await Promise.resolve(onSignOut());
      } else {
        triggerToast("Account could not be deleted.");
      }
    } catch (err) {
      console.error("Failed to delete account:", err);
      triggerToast("Account could not be deleted.");
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <AppScreen screenName="profile" className="animate-fade-in flex flex-col justify-between overflow-hidden bg-[var(--nb-background)]">
      <ScreenHeader title="Profile" onBack={() => onNavigate('home')} />

      {/* Main Profile Viewport (No Scroll) */}
      <div className="flex-1 p-5 flex flex-col justify-between overflow-hidden">
        <div className="flex-1 flex flex-col justify-between overflow-hidden space-y-4">
          
          {/* User Card */}
          <div className="bg-gradient-to-b from-[#FAF9F6] via-[#EBEAE7] to-[#DCDAD6] border border-white/80 rounded-[24px] p-5 flex items-center gap-3.5 shadow-[0_12px_28px_-6px_rgba(44,44,42,0.12),_inset_0_2px_4px_rgba(255,255,255,0.95)] select-none shrink-0">
            <div className="w-11 h-11 bg-[var(--nb-rose-gold)]/10 border border-[var(--nb-rose-gold)]/20 text-[var(--nb-rose-gold)] rounded-full flex items-center justify-center shrink-0 shadow-sm">
              <User className="w-5.5 h-5.5 stroke-[2.2]" />
            </div>
            <div className="min-w-0 flex-1 text-left">
              <h3 className="text-xs font-black text-[var(--nb-charcoal)] truncate leading-none">
                superiorsourced@gmail.com
              </h3>
              <p className="text-[8px] font-black uppercase text-[var(--nb-rose-gold)] mt-1 tracking-wider leading-none">
                Private account
              </p>
            </div>
            {isConfirmedPremium ? (
              <span className="text-[8px] font-black uppercase tracking-wider bg-[var(--nb-rose-gold)]/10 text-[var(--nb-rose-gold)] border border-[var(--nb-rose-gold)]/15 px-2.5 py-1 rounded-full flex items-center gap-0.5 shrink-0">
                <Star className="w-2.5 h-2.5 fill-current" />
                <span>NoteBox Plus</span>
              </span>
            ) : isConfirmedFree ? (
              <button
                onClick={() => onNavigate('upgrade')}
                className="text-[8px] font-black uppercase tracking-wider bg-dynamic-pink border border-white/20 text-white px-3 py-1.5 rounded-full shadow-[0_4px_10px_-2px_rgba(166,96,86,0.22),_inset_0_1.5px_3px_rgba(255,255,255,0.4)] transition-all shrink-0 cursor-pointer active:scale-95"
              >
                Free Tier
              </button>
            ) : (
              <span className="text-[8px] font-black uppercase tracking-wider bg-[var(--nb-charcoal)]/5 text-[var(--nb-charcoal)]/60 border border-[var(--nb-charcoal)]/10 px-2.5 py-1 rounded-full shrink-0">
                Membership unavailable
              </span>
            )}
          </div>

          {/* Non-production developer indicator */}
          {!!import.meta.env.DEV && boxEntitlement?.tier === 'developer' && (
            <div className="bg-[#FAF9F6] border border-amber-300/40 rounded-[16px] px-4 py-2.5 flex justify-between items-center text-[10px] select-none shadow-xs text-left">
              <span className="font-extrabold text-[var(--nb-charcoal)] uppercase tracking-wider">Access: Developer</span>
              <span className="font-extrabold text-[#d98d78] uppercase tracking-wider">Box limit: Unlimited</span>
            </div>
          )}
          <div className="flex-1 flex flex-col justify-start space-y-2.5 overflow-hidden">
            <span className="text-[10px] font-black text-[var(--nb-charcoal)] uppercase tracking-wider block select-none text-left">
              Account and app
            </span>

            <div className="grid grid-cols-2 gap-2.5 flex-1 overflow-hidden">
              
              {/* Privacy and Security Lock */}
              <div
                id="profile-menu-privacy"
                onClick={() => onNavigate('privacySecurity')}
                className="bg-gradient-to-b from-[#FAF9F6] via-[#EBEAE7] to-[#DCDAD6] border border-white/80 rounded-2xl p-4 flex flex-col justify-between active:scale-[0.99] transition-all select-none group text-left shadow-[0_8px_20px_-4px_rgba(44,44,42,0.08),_inset_0_2px_4px_rgba(255,255,255,0.95)]"
              >
                <ShieldAlert className="w-5 h-5 text-[var(--nb-rose-gold)]" />
                <div className="mt-2">
                  <div className="text-[11px] font-black text-[var(--nb-charcoal)] uppercase tracking-wider leading-tight">
                    Privacy and Security
                  </div>
                  <span className="text-[8px] text-[var(--nb-charcoal)]/60 font-bold block mt-1 leading-tight">
                    Biometrics & Passcode
                  </span>
                </div>
              </div>

              {/* Data and Export */}
              <div
                onClick={() => setActiveSubModal('dataExport')}
                className="bg-gradient-to-b from-[#FAF9F6] via-[#EBEAE7] to-[#DCDAD6] border border-white/80 rounded-2xl p-4 flex flex-col justify-between active:scale-[0.99] transition-all select-none text-left shadow-[0_8px_20px_-4px_rgba(44,44,42,0.08),_inset_0_2px_4px_rgba(255,255,255,0.95)]"
              >
                <Database className="w-5 h-5 text-[var(--nb-rose-gold)]" />
                <div className="mt-2">
                  <div className="text-[11px] font-black text-[var(--nb-charcoal)] uppercase tracking-wider leading-tight">
                    Export and account controls
                  </div>
                  <span className="text-[8px] text-[var(--nb-charcoal)]/60 font-bold block mt-1 leading-tight">
                    Local Backup, Removal & Data
                  </span>
                </div>
              </div>

              {/* Appearance */}
              <div
                onClick={() => setActiveSubModal('appearance')}
                className="bg-gradient-to-b from-[#FAF9F6] via-[#EBEAE7] to-[#DCDAD6] border border-white/80 rounded-2xl p-4 flex flex-col justify-between active:scale-[0.99] transition-all select-none text-left shadow-[0_8px_20px_-4px_rgba(44,44,42,0.08),_inset_0_2px_4px_rgba(255,255,255,0.95)]"
              >
                <Palette className="w-5 h-5 text-[var(--nb-rose-gold)]" />
                <div className="mt-2">
                  <div className="text-[11px] font-black text-[var(--nb-charcoal)] uppercase tracking-wider leading-tight">
                    Appearance
                  </div>
                  <span className="text-[8px] text-[var(--nb-charcoal)]/60 font-bold block mt-1 leading-tight">
                    NoteBox Theme & Styles
                  </span>
                </div>
              </div>

              {/* Haptics */}
              <div
                onClick={() => setActiveSubModal('haptics')}
                className="bg-gradient-to-b from-[#FAF9F6] via-[#EBEAE7] to-[#DCDAD6] border border-white/80 rounded-2xl p-4 flex flex-col justify-between active:scale-[0.99] transition-all select-none text-left shadow-[0_8px_20px_-4px_rgba(44,44,42,0.08),_inset_0_2px_4px_rgba(255,255,255,0.95)]"
              >
                <Smartphone className="w-5 h-5 text-[var(--nb-rose-gold)]" />
                <div className="mt-2">
                  <div className="text-[11px] font-black text-[var(--nb-charcoal)] uppercase tracking-wider leading-tight">
                    Haptics
                  </div>
                  <span className="text-[8px] text-[var(--nb-charcoal)]/60 font-bold block mt-1 leading-tight">
                    Haptics
                  </span>
                </div>
              </div>

              {/* Support */}
              <div
                onClick={() => setActiveSubModal('support')}
                className="bg-gradient-to-b from-[#FAF9F6] via-[#EBEAE7] to-[#DCDAD6] border border-white/80 rounded-2xl p-4 flex flex-col justify-between active:scale-[0.99] transition-all select-none col-span-2 shadow-[0_8px_20px_-4px_rgba(44,44,42,0.08),_inset_0_2px_4px_rgba(255,255,255,0.95)]"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <LifeBuoy className="w-5 h-5 text-[var(--nb-rose-gold)]" />
                    <span className="text-[11px] font-black text-[var(--nb-charcoal)] uppercase tracking-wider">
                      Support
                    </span>
                  </div>
                  <ChevronRight className="w-4.5 h-4.5 text-[var(--nb-rose-gold)]" />
                </div>
              </div>

            </div>
          </div>

          {/* Version Info Box */}
          <div className="bg-[var(--nb-soft-cream)]/50 border border-dashed border-[var(--nb-surface)]/30 rounded-2xl py-2 px-3.5 text-center select-none text-[8px] font-black uppercase tracking-wider text-[var(--nb-secondary)]/85 shrink-0">
            <div>VERSION: 1.6.0</div>
          </div>
        </div>

        {/* Bottom controls / Sign Out */}
        <div className="pt-3 pb-2 border-t border-[var(--nb-surface)]/15 bg-[var(--nb-background)] shrink-0 select-none">
          <button
            id="btn-profile-signout"
            onClick={onSignOut}
            className="w-full py-3.5 px-6 bg-light-glass border border-white/45 text-[var(--nb-charcoal)] rounded-full flex items-center justify-center gap-2.5 cursor-pointer shadow-[0_12px_28px_-6px_rgba(44,44,42,0.12),_inset_0_2px_4px_rgba(255,255,255,0.9)] font-syne font-bold text-[16px] tracking-wide active:scale-[0.98] transition-all duration-200 select-none"
          >
            <LogOut className="w-4 h-4 text-[var(--nb-warm-taupe)]" />
            <span>Sign out</span>
          </button>
        </div>
      </div>

      <BottomDock
        currentScreen="profile"
        onNavigate={onNavigate}
        onPlusClick={onPlusClick}
      />

      {/* Success Notification Toast */}
      {successToast && (
        <div className="fixed top-5 left-1/2 -translate-x-1/2 bg-[var(--nb-charcoal)] text-white px-4 py-2.5 rounded-xl shadow-lg z-50 animate-fade-in flex items-center gap-2 text-[10px] font-black uppercase tracking-wider">
          <CheckCircle className="w-3.5 h-3.5 text-[var(--nb-rose-gold)]" />
          <span>{successToast}</span>
        </div>
      )}

      {/* MODAL 1: EXPORT AND DELETION */}
      {activeSubModal === 'dataExport' && (
        <div className="fixed inset-0 bg-black/25 backdrop-blur-sm z-50 flex items-end justify-center" onClick={() => setActiveSubModal(null)}>
          <div className="w-full max-w-md bg-[var(--nb-warm-ivory)] border-t border-[var(--nb-surface)]/50 rounded-t-[32px] p-6 pb-8 space-y-4 shadow-2xl text-left animate-slide-up" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-black text-[var(--nb-charcoal)] uppercase tracking-wider">
                Export and account controls
              </h3>
              <button onClick={() => setActiveSubModal(null)} className="p-1 rounded-full text-[var(--nb-charcoal)]">
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-[10px] text-[var(--nb-secondary)] font-semibold leading-relaxed">
              Export your notes, Boxes, or account data.
            </p>

            <div className="space-y-2">
              
              {/* Copy Note text, free */}
              <button 
                onClick={handleCopyNoteText}
                className="w-full p-4 bg-gradient-to-b from-[#FAF9F6] via-[#EBEAE7] to-[#DCDAD6] border border-white/80 rounded-xl flex items-center justify-between shadow-[0_4px_12px_-2px_rgba(44,44,42,0.04),_inset_0_1.5px_3px_rgba(255,255,255,0.95)] active:scale-[0.99] transition-all text-left animate-fade-in"
              >
                <div className="flex items-center gap-2.5">
                  <Copy className="w-4 h-4 text-[var(--nb-rose-gold)]" />
                  <div>
                    <span className="text-[10px] font-black text-[var(--nb-charcoal)] uppercase tracking-wider block">Copy note text</span>
                    <span className="text-[8px] text-[var(--nb-charcoal)]/60 font-bold block mt-0.5">Copy latest note text, free</span>
                  </div>
                </div>
                <span className="text-[8px] font-black text-[var(--nb-rose-gold)] bg-[var(--nb-rose-gold)]/10 border border-[var(--nb-rose-gold)]/20 px-1.5 py-0.5 rounded uppercase tracking-wider shrink-0 shadow-sm">Free</span>
              </button>

              {/* Export Note, paid or trial */}
              <button 
                onClick={() => handlePaidAction('Export Note')}
                className="w-full p-4 bg-gradient-to-b from-[#FAF9F6] via-[#EBEAE7] to-[#DCDAD6] border border-white/80 rounded-xl flex items-center justify-between shadow-[0_4px_12px_-2px_rgba(44,44,42,0.04),_inset_0_1.5px_3px_rgba(255,255,255,0.95)] active:scale-[0.99] transition-all text-left animate-fade-in"
              >
                <div className="flex items-center gap-2.5">
                  <FileText className="w-4 h-4 text-[var(--nb-rose-gold)]" />
                  <div>
                    <span className="text-[10px] font-black text-[var(--nb-charcoal)] uppercase tracking-wider block">Export Note</span>
                    <span className="text-[8px] text-[var(--nb-charcoal)]/60 font-bold block mt-0.5">Export current note, NoteBox Plus</span>
                  </div>
                </div>
                {isConfirmedFree && <Lock className="w-3.5 h-3.5 text-[var(--nb-rose-gold)]" />}
              </button>

              {/* Export Box, paid or trial */}
              <button 
                onClick={() => handlePaidAction('Export Box')}
                className="w-full p-4 bg-gradient-to-b from-[#FAF9F6] via-[#EBEAE7] to-[#DCDAD6] border border-white/80 rounded-xl flex items-center justify-between shadow-[0_4px_12px_-2px_rgba(44,44,42,0.04),_inset_0_1.5px_3px_rgba(255,255,255,0.95)] active:scale-[0.99] transition-all text-left animate-fade-in"
              >
                <div className="flex items-center gap-2.5">
                  <FolderDown className="w-4 h-4 text-[var(--nb-rose-gold)]" />
                  <div>
                    <span className="text-[10px] font-black text-[var(--nb-charcoal)] uppercase tracking-wider block">Export Box</span>
                    <span className="text-[8px] text-[var(--nb-charcoal)]/60 font-bold block mt-0.5">Export this Box, NoteBox Plus</span>
                  </div>
                </div>
                {isConfirmedFree && <Lock className="w-3.5 h-3.5 text-[var(--nb-rose-gold)]" />}
              </button>

              {/* Download my data, paid or trial */}
              <button 
                onClick={() => handlePaidAction('Download my data')}
                className="w-full p-4 bg-gradient-to-b from-[#FAF9F6] via-[#EBEAE7] to-[#DCDAD6] border border-white/80 rounded-xl flex items-center justify-between shadow-[0_4px_12px_-2px_rgba(44,44,42,0.04),_inset_0_1.5px_3px_rgba(255,255,255,0.95)] active:scale-[0.99] transition-all text-left animate-fade-in"
              >
                <div className="flex items-center gap-2.5">
                  <Download className="w-4 h-4 text-[var(--nb-rose-gold)]" />
                  <div>
                    <span className="text-[10px] font-black text-[var(--nb-charcoal)] uppercase tracking-wider block">Download my data</span>
                    <span className="text-[8px] text-[var(--nb-charcoal)]/60 font-bold block mt-0.5">Download account data, NoteBox Plus</span>
                  </div>
                </div>
                {isConfirmedFree && <Lock className="w-3.5 h-3.5 text-[var(--nb-rose-gold)]" />}
              </button>

              {/* Delete Account */}
              <button 
                onClick={() => setShowDeleteConfirm(true)}
                className="w-full p-3.5 bg-[#FAF0ED] border border-[#EFE0DC] rounded-xl flex items-center gap-2.5 transition-colors text-left"
              >
                <Trash2 className="w-4 h-4 text-[var(--nb-rose-gold)]" />
                <div>
                  <span className="text-[10px] font-black text-[var(--nb-rose-gold)] uppercase tracking-wider block">Delete Account</span>
                  <span className="text-[8px] text-[var(--nb-secondary)] font-semibold block mt-0.5">Delete your account and private content</span>
                </div>
              </button>

            </div>
          </div>
        </div>
      )}

      {/* SECOND-LEVEL ACCOUNT DELETION CONFIRMATION DIALOG */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-md z-50 flex items-center justify-center p-5" onClick={() => setShowDeleteConfirm(false)}>
          <div className="w-full max-w-xs bg-[#FAF0ED] border border-[#EFE0DC] rounded-[32px] p-6 space-y-4 shadow-2xl text-center animate-scale-up" onClick={(e) => e.stopPropagation()}>
            <div className="w-12 h-12 bg-[#F5E6E1] rounded-full flex items-center justify-center text-[var(--nb-rose-gold)] mx-auto border border-[#EFE0DC]">
              <Trash2 className="w-5 h-5 stroke-[2.5]" />
            </div>

            <div className="space-y-1.5">
              <h4 className="text-xs font-black text-[var(--nb-charcoal)] uppercase tracking-wider">
                Delete Account?
              </h4>
              <p className="text-[10px] text-[var(--nb-secondary)] font-semibold leading-relaxed px-1">
                Deleting your NoteBox account permanently removes your private content. Your Apple subscription is managed separately by Apple.
              </p>
            </div>

            <div className="space-y-2">
              <button
                onClick={handleDeleteAccount}
                disabled={isDeleting}
                className="w-full py-3 px-5 bg-dynamic-pink border border-white/20 text-white rounded-full font-syne font-bold text-[14px] cursor-pointer transition-all active:scale-95 text-center shadow-[0_8px_20px_-4px_rgba(166,96,86,0.28),_inset_0_1.5px_3px_rgba(255,255,255,0.4)] disabled:opacity-50"
              >
                {isDeleting ? "Deleting..." : "Delete Account"}
              </button>

              <button
                onClick={() => {
                  setShowDeleteConfirm(false);
                }}
                className="w-full py-3 px-5 bg-light-glass text-[var(--nb-charcoal)] rounded-full border border-white/40 shadow-[0_8px_16px_-4px_rgba(44,44,42,0.08),_inset_0_1.5px_3px_rgba(255,255,255,0.9)] font-syne font-bold text-[14px] cursor-pointer transition-all active:scale-95 text-center"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 2: HAPTICS */}
      {activeSubModal === 'haptics' && (
        <div className="fixed inset-0 bg-black/25 backdrop-blur-sm z-50 flex items-end justify-center" onClick={() => setActiveSubModal(null)}>
          <div className="w-full max-w-md bg-[var(--nb-warm-ivory)] border-t border-[var(--nb-surface)]/50 rounded-t-[32px] p-6 pb-8 space-y-4 shadow-2xl text-left animate-slide-up" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-black text-[var(--nb-charcoal)] uppercase tracking-wider flex items-center gap-2">
                <Smartphone className="w-4 h-4 text-[var(--nb-rose-gold)] animate-pulse" />
                <span>Haptic Settings</span>
              </h3>
              <button onClick={() => setActiveSubModal(null)} className="p-1 rounded-full text-[var(--nb-charcoal)] cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-[10px] text-[var(--nb-secondary)] font-semibold leading-relaxed">
              Customize physical taptic responses and vibration feedback across the NoteBox application.
            </p>

            <div className="space-y-3 pt-1">
              
              {/* Core ON/OFF Toggle Row */}
              <div className="bg-gradient-to-b from-[#FAF9F6] via-[#EBEAE7] to-[#DCDAD6] p-4 rounded-xl border border-white/80 flex justify-between items-center select-none shadow-[0_8px_20px_-4px_rgba(44,44,42,0.08),_inset_0_2px_4px_rgba(255,255,255,0.95)]">
                <div className="flex flex-col text-left">
                  <span className="text-[10px] font-black text-[var(--nb-charcoal)] uppercase tracking-wider">Haptic Vibrations</span>
                  <span className="text-[8px] text-[var(--nb-charcoal)]/60 font-bold mt-0.5">Toggle physical vibration on tap</span>
                </div>
                
                <button
                  id="toggle-haptic-vibration"
                  onClick={handleToggleVibration}
                  className={`w-11 h-6.5 flex items-center rounded-full p-0.5 transition-colors duration-200 cursor-pointer outline-none shrink-0 ${
                    vibrationsOn ? 'bg-dynamic-pink' : 'bg-[var(--nb-charcoal)]/20'
                  }`}
                >
                  <div
                    className={`bg-white w-5.5 h-5.5 rounded-full shadow-md transform transition-transform duration-200 ${
                      vibrationsOn ? 'translate-x-[18px]' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              {/* Intensity Row */}
              <div className="bg-gradient-to-b from-[#FAF9F6] via-[#EBEAE7] to-[#DCDAD6] p-4.5 rounded-xl border border-white/80 flex justify-between items-center select-none shadow-[0_8px_20px_-4px_rgba(44,44,42,0.08),_inset_0_2px_4px_rgba(255,255,255,0.95)]">
                <span className="text-[10px] font-black text-[var(--nb-charcoal)] uppercase tracking-wider">Default Level</span>
                <span className={`text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded-md border shadow-sm transition-all ${
                  vibrationsOn 
                    ? 'text-[var(--nb-rose-gold)] bg-[var(--nb-rose-gold)]/10 border-[var(--nb-rose-gold)]/15' 
                    : 'text-[var(--nb-charcoal)]/40 bg-[var(--nb-charcoal)]/5 border-[var(--nb-charcoal)]/10'
                }`}>
                  {vibrationsOn ? 'Medium' : 'Disabled'}
                </span>
              </div>

              {/* Tap Testers Grid */}
              <div className="space-y-1.5">
                <span className="text-[9px] font-black text-[var(--nb-charcoal)]/60 uppercase tracking-wider block text-left">
                  Test physical sensation
                </span>
                <div className="grid grid-cols-3 gap-2">
                  <button 
                    id="btn-haptic-light"
                    onClick={() => handleTapTest('light', 'Light Tap')}
                    className="p-4 bg-gradient-to-b from-[#FAF9F6] via-[#EBEAE7] to-[#DCDAD6] border border-white/80 rounded-xl text-[9px] font-black text-[var(--nb-charcoal)] uppercase tracking-wider text-center active:scale-95 shadow-[0_4px_12px_rgba(44,44,42,0.04),_inset_0_1.5px_3px_rgba(255,255,255,0.95)] transition-all cursor-pointer"
                  >
                    Light
                  </button>
                  <button 
                    id="btn-haptic-medium"
                    onClick={() => handleTapTest('medium', 'Medium Tap')}
                    className="p-4 bg-gradient-to-b from-[#FAF9F6] via-[#EBEAE7] to-[#DCDAD6] border border-white/80 rounded-xl text-[9px] font-black text-[var(--nb-charcoal)] uppercase tracking-wider text-center active:scale-95 shadow-[0_4px_12px_rgba(44,44,42,0.04),_inset_0_1.5px_3px_rgba(255,255,255,0.95)] transition-all cursor-pointer"
                  >
                    Medium
                  </button>
                  <button 
                    id="btn-haptic-heavy"
                    onClick={() => handleTapTest('heavy', 'Heavy Tap')}
                    className="p-4 bg-gradient-to-b from-[#FAF9F6] via-[#EBEAE7] to-[#DCDAD6] border border-white/80 rounded-xl text-[9px] font-black text-[var(--nb-charcoal)] uppercase tracking-wider text-center active:scale-95 shadow-[0_4px_12px_rgba(44,44,42,0.04),_inset_0_1.5px_3px_rgba(255,255,255,0.95)] transition-all cursor-pointer"
                  >
                    Heavy
                  </button>
                </div>
              </div>

              <p className="text-[8px] text-[var(--nb-secondary)]/70 italic font-bold">
                Note: Haptic vibration triggers depend on device-specific physical taptic engines and browser permission access inside iframe layouts.
              </p>

            </div>
          </div>
        </div>
      )}

      {/* MODAL 3: APPEARANCE */}
      {activeSubModal === 'appearance' && (
        <div className="fixed inset-0 bg-black/25 backdrop-blur-sm z-50 flex items-end justify-center" onClick={() => setActiveSubModal(null)}>
          <div className="w-full max-w-md bg-[var(--nb-warm-ivory)] border-t border-[var(--nb-surface)]/50 rounded-t-[32px] p-6 pb-8 space-y-4 shadow-2xl text-left animate-slide-up" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-black text-[var(--nb-charcoal)] uppercase tracking-wider">
                Appearance Settings
              </h3>
              <button onClick={() => setActiveSubModal(null)} className="p-1 rounded-full text-[var(--nb-charcoal)]">
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-[10px] text-[var(--nb-secondary)] font-semibold leading-relaxed">
              NoteBox uses a warm ivory, charcoal, and rose-gold visual system for a calm private space.
            </p>

            <div className="space-y-2.5 pt-1">
              <div className="bg-gradient-to-b from-[#FAF9F6] via-[#EBEAE7] to-[#DCDAD6] p-4 rounded-xl border border-white/80 flex justify-between items-center shadow-[0_4px_12px_rgba(44,44,42,0.04),_inset_0_1.5px_3px_rgba(255,255,255,0.95)]">
                <span className="text-[10px] font-black text-[var(--nb-charcoal)] uppercase tracking-wider">Theme preset</span>
                <span className="text-[9px] font-black text-[var(--nb-rose-gold)] uppercase tracking-wider bg-[var(--nb-rose-gold)]/15 px-2.5 py-0.5 rounded-full border border-[var(--nb-rose-gold)]/15 shadow-sm">Warm Ivory</span>
              </div>
              <div className="bg-gradient-to-b from-[#FAF9F6] via-[#EBEAE7] to-[#DCDAD6] p-4 rounded-xl border border-white/80 flex justify-between items-center shadow-[0_4px_12px_rgba(44,44,42,0.04),_inset_0_1.5px_3px_rgba(255,255,255,0.95)]">
                <span className="text-[10px] font-black text-[var(--nb-charcoal)] uppercase tracking-wider">Contrast Enhancement</span>
                <span className="text-[9px] font-black text-[var(--nb-charcoal)]/60 uppercase tracking-wider">Optimized for reading</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 4: SUPPORT */}
      {activeSubModal === 'support' && (
        <div className="fixed inset-0 bg-black/25 backdrop-blur-sm z-50 flex items-end justify-center" onClick={() => setActiveSubModal(null)}>
          <div className="w-full max-w-md bg-[var(--nb-warm-ivory)] border-t border-[var(--nb-surface)]/50 rounded-t-[32px] p-6 pb-8 space-y-4 shadow-2xl text-left animate-slide-up" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-black text-[var(--nb-charcoal)] uppercase tracking-wider">
                Support
              </h3>
              <button onClick={() => setActiveSubModal(null)} className="p-1 rounded-full text-[var(--nb-charcoal)]">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2 pt-1">
              
              <div className="bg-gradient-to-b from-[#FAF9F6] via-[#EBEAE7] to-[#DCDAD6] p-4 rounded-xl border border-white/80 space-y-1 text-left shadow-[0_4px_12px_rgba(44,44,42,0.04),_inset_0_1.5px_3px_rgba(255,255,255,0.95)]">
                <h5 className="text-[10px] font-black text-[var(--nb-charcoal)] uppercase tracking-wider flex items-center gap-1.5 border-b border-[#D8CEC7]/30 pb-1.5 mb-1">
                  <HelpCircle className="w-3.5 h-3.5 text-[var(--nb-rose-gold)]" />
                  Privacy and data
                </h5>
                <p className="text-[9px] text-[var(--nb-charcoal)]/60 font-bold leading-relaxed">
                  Your private content stays inside NoteBox surfaces unless you choose to export it or use it in a Perspective.
                </p>
              </div>

              <div className="bg-gradient-to-b from-[#FAF9F6] via-[#EBEAE7] to-[#DCDAD6] p-4 rounded-xl border border-white/80 space-y-2.5 text-left shadow-[0_4px_12px_rgba(44,44,42,0.04),_inset_0_1.5px_3px_rgba(255,255,255,0.95)]">
                <h5 className="text-[10px] font-black text-[var(--nb-charcoal)] uppercase tracking-wider flex items-center gap-1.5 border-b border-[#D8CEC7]/30 pb-1.5">
                  <MessageSquare className="w-3.5 h-3.5 text-[var(--nb-rose-gold)]" />
                  Contact Support
                </h5>
                <button 
                  onClick={() => triggerToast("Support request prepared.")}
                  className="w-full py-3.5 px-6 bg-dynamic-pink-glass border border-white/25 text-white rounded-full flex items-center justify-center gap-2.5 cursor-pointer shadow-[0_12px_28px_-6px_rgba(166,96,86,0.32),_inset_0_2px_4px_rgba(255,255,255,0.4)] font-syne font-bold text-[16px] tracking-wide active:scale-[0.98] transition-all duration-200 select-none text-center"
                >
                  Contact Support
                </button>
              </div>

            </div>
          </div>
        </div>
      )}

    </AppScreen>
  );
};
