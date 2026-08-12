export type BoxType = "person" | "situation" | "topic" | "event" | "unspecified";

export interface User {
  id: string;
  email: string;
  isAuthenticated: boolean;
  isAdult: boolean;
  isPremium: boolean;
  createdAt: string;
}

export interface UserComplianceState {
  userId: string;
  termsAccepted: boolean;
  ageConfirmed: boolean;
  complianceUpdatedAt: string;
  privacyLockRequired?: boolean;
}

export interface AccountDeletionJob {
  id: string;
  userId: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  requestedAt: string;
  completedAt?: string;
}

export interface Subscription {
  id: string;
  userId: string;
  status: 'active' | 'canceled' | 'expired';
  currentPeriodEnd: string;
  planType: 'free' | 'plus';
}

export type AccessTier =
  | 'developer'
  | 'trial'
  | 'paid'
  | 'free';

export interface BoxEntitlement {
  tier: AccessTier;
  maxActiveBoxes: number | null;
  canCreateUnlimitedBoxes: boolean;
}

export interface LegacyEntitlementDTO {
  isPremium: boolean;
  maxBoxes: number;
  maxNotesPerBox: number;
  hasExtraRegen: boolean;
  hasPaidScope: boolean;
  hasPatterns: boolean;
  hasExport: boolean;
  tier?: AccessTier;
}

export interface Entitlement {
  isPremium: boolean;
  maxNotesPerBox: number;
  hasExtraRegen: boolean;
  hasPaidScope: boolean;
  hasPatterns: boolean;
  hasExport: boolean;
  tier?: AccessTier;
}

export type EntitlementStatus =
  | 'default_free'
  | 'available'
  | 'backend_dependency'
  | 'failed';

export interface Box {
  id: string;
  name: string;
  categoryId: string;
  type: BoxType;
  displayStyle: "photo" | "initial" | "name_only";
  displayImageUri?: string;
  linkedPersonId?: string;
  personIds: string[];
  noteCount: number;
  lastNoteAt?: string;
  archivedAt?: string;
  deletedAt?: string;
  isSample?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Category {
  id: string;
  name: string;
  isDefault: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Person {
  id: string;
  name: string;
  avatarUri?: string;
  linkedBoxId?: string;
  deletedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface BoxPerson {
  boxId: string;
  personId: string;
  createdAt: string;
}

export interface Note {
  id: string;
  boxId: string;
  text: string;
  personIds: string[];
  receiptIds: string[];
  addMoreIds: string[];
  createdAt: string;
  updatedAt: string;
  isSample?: boolean;
  deletedAt?: string;
  perspectives?: {
    aligned: string;
    objective: string;
    unfiltered: string;
  };
}

export interface NoteVersion {
  id: string;
  noteId: string;
  text: string;
  receiptIds: string[];
  personIds: string[];
  timestamp: string;
  reason: 'created' | 'edited' | 'reverted';
}

export interface AddMore {
  id: string;
  noteId: string;
  text: string;
  personIds: string[];
  receiptIds: string[];
  createdAt: string;
  deletedAt?: string;
  updatedAt?: string;
}

export interface NotePerson {
  noteId: string;
  personId: string;
  createdAt: string;
}

export interface Receipt {
  id: string;
  noteId: string;
  type: "screenshot" | "image" | "pdf" | "audio" | "link";
  title: string;
  uri?: string;
  storageKey?: string;
  contentType?: string;
  hasExtractedText: boolean;
  useInResponse: boolean;
  extractedText?: string;
  createdAt: string;
  deletedAt?: string;
  updatedAt?: string;
}

export interface OCRText {
  receiptId: string;
  extractedText: string;
  extractedAt: string;
}

export interface AIResponse {
  noteId: string;
  responseText: string;
  model: string;
  timestamp: string;
}

export interface RegenUsage {
  userId: string;
  count: number;
  limit: number;
  resetAt: string;
}

export interface PatternInsight {
  id: string;
  title: string;
  explanation: string;
  supportingSnippets: {
    date: string;
    boxName: string;
    excerpt: string;
  }[];
}

export interface SearchIndexResult {
  id: string;
  text: string;
  type: 'note' | 'add_more' | 'box' | 'person' | 'ocr';
  refId: string;
  boxId?: string;
  title?: string;
  snippet?: string;
}

export interface ExportJob {
  id: string;
  userId: string;
  status: 'pending' | 'completed' | 'failed';
  format: 'pdf' | 'csv' | 'json';
  url?: string;
  createdAt: string;
}

export interface SafetyResourceInteraction {
  id: string;
  userId: string;
  resourceType: string;
  interactedAt: string;
}

export interface AnalyticsEvent {
  id: string;
  userId: string;
  eventName: string;
  properties: Record<string, unknown>;
  timestamp: string;
}

// API DTO Layer
export interface APIRequestDTO<T> {
  data: T;
}

export interface APIResponseDTO<T> {
  data: T;
  error?: APIErrorDTO;
}

export interface APIErrorDTO {
  code: string;
  message: string;
  details?: Record<string, unknown>;
}

export interface PaginationDTO<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  hasMore: boolean;
}

// Auth / Session
export interface AuthSessionRequest {
  token?: string;
  provider?: string;
}
export interface AuthSessionResponse {
  user: User;
  sessionToken: string;
}

// Adult Eligibility
export interface AdultEligibilityRequest {
  userId: string;
  ageConfirmed: boolean;
}
export interface AdultEligibilityResponse {
  complianceState: UserComplianceState;
}

// Boxes
export interface CreateBoxRequest {
  name: string;
  categoryId: string;
  type: BoxType;
  displayStyle: "photo" | "initial" | "name_only";
  displayImageUri?: string;
  personIds?: string[];
  isSample?: boolean;
}
export interface CreateBoxResponse {
  box: Box;
}

export interface GetBoxesResponse {
  boxes: Box[];
}

export interface UpdateBoxRequest {
  id: string;
  name?: string;
  categoryId?: string;
  type?: BoxType;
  displayStyle?: "photo" | "initial" | "name_only";
  displayImageUri?: string;
  personIds?: string[];
  archivedAt?: string;
  deletedAt?: string;
}
export interface UpdateBoxResponse {
  box: Box;
}

// Categories
export interface GetCategoriesResponse {
  categories: Category[];
}

// People
export interface CreatePersonRequest {
  name: string;
  avatarUri?: string;
  linkedBoxId?: string;
}
export interface CreatePersonResponse {
  person: Person;
}

export interface GetPeopleResponse {
  people: Person[];
}

export interface UpdatePersonRequest {
  id: string;
  name?: string;
  avatarUri?: string;
  linkedBoxId?: string;
}
export interface UpdatePersonResponse {
  person: Person;
}

export interface DeletePersonRequest {
  id: string;
}
export interface DeletePersonResponse {
  success: boolean;
}

// Notes
export interface CreateNoteRequest {
  boxId: string;
  text: string;
  personIds: string[];
  receiptIds: string[];
  addMoreIds?: string[];
  isSample?: boolean;
}
export interface CreateNoteResponse {
  note: Note;
}

export interface GetNotesResponse {
  notes: Note[];
}

export interface UpdateNoteRequest {
  id: string;
  boxId?: string;
  text?: string;
  personIds?: string[];
  receiptIds?: string[];
  deletedAt?: string;
}
export interface UpdateNoteResponse {
  note: Note;
}

// Add More
export interface CreateAddMoreRequest {
  noteId: string;
  text: string;
  personIds: string[];
  receiptIds: string[];
}
export interface CreateAddMoreResponse {
  addMore: AddMore;
}

// Receipts
export interface CreateReceiptRequest {
  noteId: string;
  type: "screenshot" | "image" | "pdf" | "audio" | "link";
  title: string;
  uri?: string;
  hasExtractedText?: boolean;
  useInResponse?: boolean;
  extractedText?: string;
}
export interface CreateReceiptResponse {
  receipt: Receipt;
}

// OCR
export interface ProcessOCRRequest {
  receiptId: string;
}
export interface ProcessOCRResponse {
  receiptId: string;
  extractedText: string;
}

// AI Generation / Regen
export interface GenerateAIResponseRequest {
  noteId: string;
  regenerate?: boolean;
}
export interface GenerateAIResponseResponse {
  noteId: string;
  perspectives: {
    aligned: string;
    objective: string;
    unfiltered: string;
  };
}

// Regen Usage
export interface GetRegenUsageResponse {
  regenUsage: RegenUsage;
}

// Search
export interface SearchRequest {
  query: string;
  scope?: 'global' | 'box' | 'category';
  boxId?: string;
  categoryId?: string;
  page?: number;
  pageSize?: number;
}
export interface SearchResponse {
  results: SearchIndexResult[];
  total: number;
  page: number;
  pageSize: number;
}

// Patterns
export interface GetPatternsResponse {
  patterns: PatternInsight[];
}

// Export
export interface CreateExportJobRequest {
  format: 'pdf' | 'csv' | 'json';
}
export interface CreateExportJobResponse {
  exportJob: ExportJob;
}

// Account Deletion
export interface CreateAccountDeletionJobRequest {
}
export interface CreateAccountDeletionJobResponse {
  success: boolean;
  message: string;
  jobId?: string;
}

export interface GetAccountDeletionJobStatusResponse {
  deletionJob: AccountDeletionJob;
}

// Entitlements
export interface GetEntitlementResponse {
  entitlement: Entitlement;
}

// Receipt Upload DTOs
export interface RequestReceiptUploadUrlRequest {
  noteId: string;
  contentType: string;
  sizeBytes: number;
}

export interface RequestReceiptUploadUrlResponse {
  success: boolean;
  storageKey: string;
  uploadUrl: string;
  plan: "free" | "trial" | "paid";
  quotaLimit: string;
  currentUsage: string;
}

export interface ConfirmReceiptRequest {
  noteId: string;
  storageKey: string;
  contentType: string;
  sizeBytes: number;
  sha256: string;
}

export interface ConfirmedReceiptRecord {
  id: string;
  noteId: string;
  userId: string;
  storageKey: string;
  contentType: string;
  sha256: string;
  sizeBytes: string;
  scanStatus: "pending" | "clean" | "rejected";
  createdAt: string;
}

export type ReceiptType = "screenshot" | "image" | "pdf" | "audio" | "link";

export interface HydratedReceiptRecord
  extends ConfirmedReceiptRecord {
  receiptType: ReceiptType;
  hasExtractedText: boolean;
  useInResponse: boolean;
}

export interface ConfirmReceiptResponse {
  success: boolean;
  receipt: ConfirmedReceiptRecord;
  ocrProcessed: boolean;
}

export type ReceiptListRecord =
  ConfirmedReceiptRecord &
  Partial<
    Pick<
      HydratedReceiptRecord,
      'receiptType' | 'hasExtractedText' | 'useInResponse'
    >
  >;

export interface ListReceiptsResponse {
  receipts: HydratedReceiptRecord[];
}

export interface ReceiptDraft {
  draftId: string;
  file: File | Blob;
  title: string;
  contentType: string;
  sizeBytes: number;
  useInResponse: boolean;
}


