import { ScreenName } from '../types';

export const ROUTES: Record<string, ScreenName> = {
  Splash: 'splash',
  SignIn: 'signIn',
  AgeGate: 'adultEligibility',
  CreateFirstBox: 'createFirstBox',
  FirstNoteComposer: 'firstNoteComposer',
  Home: 'home',
  Search: 'search',
  Categories: 'categories',
  CategoryDetail: 'categoryDetail',
  CreateBox: 'createBox',
  BoxDetail: 'boxDetail',
  NoteComposer: 'noteComposer',
  PeoplePickerSheet: 'peopleDirectory', // maps to the screen or modal
  NoteDetail: 'noteDetail',
  ViewAllBoxes: 'viewAllBoxes',
  ViewAllRecentNotes: 'viewAllRecentNotes',
  Profile: 'profile',
  PrivacyAndSecurity: 'privacySecurity',
  PrivacyReturn: 'privacyReturn'
};
