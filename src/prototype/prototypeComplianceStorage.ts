// Prototype-only storage for adult eligibility confirmation to keep App.tsx clean
const STORAGE_KEY = 'nb_prototype_is_adult_confirmed';

export const PROTOTYPE_USER_ID = 'nb_prototype_user';

export const prototypeComplianceStorage = {
  isAdultConfirmed(): boolean {
    if (typeof window !== 'undefined') {
      return localStorage.getItem(STORAGE_KEY) === 'true';
    }
    return false;
  },
  setAdultConfirmed(confirmed: boolean) {
    if (typeof window !== 'undefined') {
      localStorage.setItem(STORAGE_KEY, confirmed ? 'true' : 'false');
    }
  },
  clear() {
    if (typeof window !== 'undefined') {
      localStorage.removeItem(STORAGE_KEY);
    }
  }
};
