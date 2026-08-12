import { 
  Person as StorePerson, 
  Box as StoreBox, 
  Note as StoreNote, 
  Category as StoreCategory, 
  Receipt as StoreReceipt, 
  AddMore as StoreAddMore,
  AccessTier as StoreAccessTier,
  BoxEntitlement as StoreBoxEntitlement
} from './types/notebox';
import { Entitlement as SharedEntitlement } from './shared/contracts';

export type Person = StorePerson;
export type Box = StoreBox;
export type Note = StoreNote;
export type Category = StoreCategory;
export type Receipt = StoreReceipt;
export type AddMore = StoreAddMore;
export type AccessTier = StoreAccessTier;
export type BoxEntitlement = StoreBoxEntitlement;
export type Entitlement = SharedEntitlement;

export interface AddMoreBlock {
  text: string;
  timestamp: string;
  receipts: string[];
  people: string[];
}

export interface NoteVersion {
  id: string;
  text: string;
  receipts: string[];
  people: string[];
  timestamp: string;
  reason: 'created' | 'edited' | 'reverted';
}

export interface ReceiptText {
  receiptId: string;
  extractedText: string;
  extractedAt: string;
  useInResponse: boolean;
}

export interface Pattern {
  id: string;
  title: string;
  explanation: string;
  supportingSnippets: {
    date: string;
    boxName: string;
    excerpt: string;
  }[];
}

export type ScreenName =
  | 'splash'
  | 'valueIntro'
  | 'sampleBoxDemo'
  | 'sampleNoteDemo'
  | 'sampleScreenshotDemo'
  | 'sampleReceiptDemo'
  | 'samplePeopleDemo'
  | 'sampleAddMoreDemo'
  | 'samplePerspectivePayoff'
  | 'setupChoice'
  | 'signIn'
  | 'adultEligibility'
  | 'createFirstBox'
  | 'firstNoteComposer'
  | 'saveSuccessPerspectiveIntro'
  | 'noteDetail'
  | 'home'
  | 'search'
  | 'categories'
  | 'categoryDetail'
  | 'boxDetail'
  | 'createBox'
  | 'noteComposer'
  | 'upgrade'
  | 'patternsPreview'
  | 'patternDetail'
  | 'profile'
  | 'privacySecurity'
  | 'privacyReturn'
  | 'viewAllBoxes'
  | 'viewAllRecentNotes'
  | 'peopleDirectory'
  | 'personDetail';

export type ModalName =
  | 'addReceiptSheet'
  | 'tagPeopleSheet'
  | 'perspectiveExpandedModal'
  | 'addMoreModal'
  | 'lockedBoxModal';

