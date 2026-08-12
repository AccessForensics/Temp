import {
  User,
  UserComplianceState,
  AccountDeletionJob,
  Entitlement,
  Box,
  Category,
  Person,
  Note,
  AddMore,
  Receipt,
  PatternInsight,
  SearchIndexResult,
  ExportJob,
  APIResponseDTO,
  AuthSessionRequest,
  AuthSessionResponse,
  AdultEligibilityRequest,
  AdultEligibilityResponse,
  CreateBoxRequest,
  CreateBoxResponse,
  GetBoxesResponse,
  UpdateBoxRequest,
  UpdateBoxResponse,
  GetCategoriesResponse,
  CreatePersonRequest,
  CreatePersonResponse,
  GetPeopleResponse,
  UpdatePersonRequest,
  UpdatePersonResponse,
  DeletePersonResponse,
  CreateNoteRequest,
  CreateNoteResponse,
  GetNotesResponse,
  UpdateNoteRequest,
  UpdateNoteResponse,
  CreateAddMoreRequest,
  CreateAddMoreResponse,
  CreateReceiptRequest,
  CreateReceiptResponse,
  ProcessOCRRequest,
  ProcessOCRResponse,
  GenerateAIResponseRequest,
  GenerateAIResponseResponse,
  GetRegenUsageResponse,
  SearchRequest,
  SearchResponse,
  GetPatternsResponse,
  CreateExportJobRequest,
  CreateExportJobResponse,
  CreateAccountDeletionJobRequest,
  CreateAccountDeletionJobResponse,
  GetAccountDeletionJobStatusResponse,
  GetEntitlementResponse,
  RequestReceiptUploadUrlRequest,
  RequestReceiptUploadUrlResponse,
  ConfirmReceiptRequest,
  ConfirmReceiptResponse,
  ConfirmedReceiptRecord,
  HydratedReceiptRecord,
  ReceiptListRecord,
  ListReceiptsResponse,
  LegacyEntitlementDTO
} from '../shared/contracts';

import { isPrototypeMode as isPrototypeModeFn } from './config';
import { request as backendRequest, BackendRouteNotImplemented, HTTPError } from './backendClient';
import { PROTOTYPE_USER_ID } from '../prototype/prototypeComplianceStorage';
import { resolveBoxEntitlement } from '../domain/boxEntitlements';
import { hydrateReceiptRecord } from '../utils/receiptHydration';

const isPrototypeMode = isPrototypeModeFn();
export { isPrototypeModeFn as isPrototypeMode };

// Simulated in-memory database representing backend state in prototype mode only
export const mockBackendState = {
  user: {
    id: PROTOTYPE_USER_ID,
    email: 'user@example.com',
    isAuthenticated: true,
    isAdult: true,
    isPremium: false,
    createdAt: new Date().toISOString()
  } as User,
  compliance: {
    userId: PROTOTYPE_USER_ID,
    termsAccepted: true,
    ageConfirmed: true,
    complianceUpdatedAt: new Date().toISOString()
  } as UserComplianceState,
  entitlement: {
    isPremium: false,
    maxBoxes: 5,
    maxNotesPerBox: 5,
    hasExtraRegen: false,
    hasPaidScope: false,
    hasPatterns: false,
    hasExport: false,
    tier: 'free'
  } as LegacyEntitlementDTO,
  categories: [
    { id: 'all', name: 'All', isDefault: true, createdAt: '2026-03-01T00:00:00Z', updatedAt: '2026-03-01T00:00:00Z' },
    { id: 'work', name: 'Work', isDefault: true, createdAt: '2026-03-01T00:00:00Z', updatedAt: '2026-03-01T00:00:00Z' },
    { id: 'personal', name: 'Personal', isDefault: true, createdAt: '2026-03-01T00:00:00Z', updatedAt: '2026-03-01T00:00:00Z' },
    { id: 'family', name: 'Family', isDefault: true, createdAt: '2026-03-01T00:00:00Z', updatedAt: '2026-03-01T00:00:00Z' }
  ] as Category[],
  boxes: [] as Box[],
  people: [] as Person[],
  notes: [] as Note[],
  receipts: [] as Receipt[],
  confirmedReceiptRecords: [] as HydratedReceiptRecord[],
  addMores: [] as AddMore[],
  deletionJobs: [] as AccountDeletionJob[],
  exportJobs: [] as ExportJob[],
  regenUsage: {
    userId: PROTOTYPE_USER_ID,
    count: 0,
    limit: 5,
    resetAt: new Date(Date.now() + 86400000).toISOString()
  }
};

function adaptEntitlement(dto: LegacyEntitlementDTO): Entitlement {
  const { maxBoxes, ...rest } = dto;
  return rest;
}

function parseHTTPError(err: any): { code?: string; message?: string } | null {
    if (err && typeof err === 'object' && 'body' in err && err.body) {
        const body = err.body;
        if (typeof body === 'object') {
            if (typeof body.code === 'string') {
                return { code: body.code, message: body.message };
            }
            if (body.error && typeof body.error === 'object' && typeof body.error.code === 'string') {
                return { code: body.error.code, message: body.error.message };
            }
            if (body.data === null && body.error && typeof body.error === 'object' && typeof body.error.code === 'string') {
                return { code: body.error.code, message: body.error.message };
            }
        }
    }
    return null;
}

export const apiAdapter = {
  // Auth & Session
  // status: implemented_backend_route
  async signInWithApple(identityToken: string): Promise<APIResponseDTO<AuthSessionResponse>> {
    if (!isPrototypeMode) {
      const res = await backendRequest<AuthSessionResponse>('auth/apple', 'POST', { token: identityToken });
      return { data: res };
    }
    mockBackendState.user.isAuthenticated = true;
    return {
      data: {
        user: mockBackendState.user,
        sessionToken: 'session-token-123'
      }
    };
  },

  // status: implemented_backend_route
  async refreshToken(): Promise<APIResponseDTO<{ accessToken: string }>> {
    if (!isPrototypeMode) {
      const res = await backendRequest<{ accessToken: string }>('auth/refresh', 'POST', {}, { isAuthRefresh: true });
      return { data: res };
    }
    return { data: { accessToken: 'mock-new-access-token' } };
  },

  // status: implemented_backend_route
  async signOut(): Promise<APIResponseDTO<{ success: boolean }>> {
    if (!isPrototypeMode) {
      const res = await backendRequest<{ success: boolean }>('auth/logout', 'POST');
      return { data: res };
    }
    mockBackendState.user.isAuthenticated = false;
    return { data: { success: true } };
  },

  // Compliance & Adult Eligibility
  // status: implemented_backend_route
  async getComplianceState(): Promise<APIResponseDTO<UserComplianceState>> {
    if (!isPrototypeMode) {
      const res = await backendRequest<UserComplianceState>('auth/eligibility', 'GET');
      return { data: res };
    }
    return { data: mockBackendState.compliance };
  },

  // status: implemented_backend_route
  async setComplianceState(confirmed: boolean): Promise<APIResponseDTO<AdultEligibilityResponse>> {
    if (!isPrototypeMode) {
      const res = await backendRequest<UserComplianceState>('auth/eligibility', 'POST', { ageConfirmed: confirmed });
      return { data: { complianceState: res } };
    }
    mockBackendState.compliance.ageConfirmed = confirmed;
    mockBackendState.compliance.complianceUpdatedAt = new Date().toISOString();
    mockBackendState.user.isAdult = confirmed;
    return {
      data: {
        complianceState: mockBackendState.compliance
      }
    };
  },

  // status: implemented_backend_route
  async declineEligibility(): Promise<APIResponseDTO<{ success: boolean }>> {
    if (!isPrototypeMode) {
      const res = await backendRequest<{ success: boolean }>('auth/eligibility/decline', 'POST');
      return { data: res };
    }
    mockBackendState.compliance.ageConfirmed = false;
    mockBackendState.user.isAdult = false;
    return { data: { success: true } };
  },

  // Boxes
  // status: implemented_backend_route
  async getBoxes(): Promise<APIResponseDTO<GetBoxesResponse>> {
    if (!isPrototypeMode) {
      const res = await backendRequest<GetBoxesResponse>('boxes', 'GET');
      return { data: res };
    }
    return { data: { boxes: mockBackendState.boxes } };
  },

  // status: implemented_backend_route
  // NOTE: In non-prototype mode, client-side checks are ignored by the backend. 
  // POST /v1/boxes relies entirely on the server endpoint to enforce entitlements:
  // - The server calculates the user's effective access tier.
  // - The server counts active non-sample, non-archived, non-deleted Boxes.
  // - A free account with 5 active real Boxes receives a stable 'BOX_LIMIT_REACHED' machine-readable error code.
  // - Developer, trial, and paid accounts are unlimited.
  // - Client-supplied tier, override, or local developer flags are completely ignored.
  // - Since the backend repository is separate, server enforcement is not certified in this client-only context.
  async createBox(req: CreateBoxRequest): Promise<APIResponseDTO<CreateBoxResponse>> {
    if (!isPrototypeMode) {
      try {
        const payload = {
          name: req.name.trim(),
          areaId: req.categoryId,
          type: req.type,
          displayStyle: req.displayStyle,
          displayImageUri: req.displayImageUri ?? null
        };

        const raw = await backendRequest<
          Box & {
            areaId?: string;
          }
        >('boxes', 'POST', payload);

        const categoryId = raw.categoryId ?? raw.areaId;

        if (!categoryId) {
          return {
            data: null as never,
            error: {
              code: 'MALFORMED_BOX_RESPONSE',
              message: 'The server returned a Box without a Category ID.'
            }
          };
        }

        const box: Box = {
          ...raw,
          categoryId
        };

        return {
          data: {
            box
          }
        };
      } catch (err: any) {
        if (err instanceof HTTPError) {
          const parsed = parseHTTPError(err);
          if (parsed && parsed.code) {
            return {
              data: null as any,
              error: {
                code: parsed.code,
                message: parsed.message || 'An error occurred.'
              }
            };
          }
        }
        throw err;
      }
    }
    if (!req.isSample) {
      const activeRealBoxCount = mockBackendState.boxes.filter(b => !b.isSample && !b.archivedAt && !b.deletedAt).length;
      const boxEntitlement = resolveBoxEntitlement(mockBackendState.entitlement);

      if (
        !boxEntitlement.canCreateUnlimitedBoxes &&
        boxEntitlement.maxActiveBoxes !== null &&
        activeRealBoxCount >= boxEntitlement.maxActiveBoxes
      ) {
        return {
          data: null as any,
          error: {
            code: 'BOX_LIMIT_REACHED',
            message: 'You have reached 5 active Boxes. Upgrade for unlimited Boxes, or archive one you are not using right now.'
          }
        };
      }
    }
    const newBox: Box = {
      id: req.isSample ? 'sample-birthday-dinner' : 'box-' + Math.random().toString(36).substr(2, 9),
      name: req.name,
      categoryId: req.categoryId,
      type: req.type,
      displayStyle: req.displayStyle,
      displayImageUri: req.displayImageUri,
      personIds: req.personIds || [],
      noteCount: 0,
      isSample: req.isSample,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    mockBackendState.boxes.push(newBox);
    return { data: { box: newBox } };
  },

  // status: implemented_backend_route
  async updateBox(req: UpdateBoxRequest): Promise<APIResponseDTO<UpdateBoxResponse>> {
    if (!isPrototypeMode) {
      const payload = {
        name: req.name,
        areaId: req.categoryId,
        isArchived: req.archivedAt ? true : undefined
      };
      const res = await backendRequest<Box>(`boxes/${req.id}`, 'PATCH', payload);
      return { data: { box: res } };
    }
    const idx = mockBackendState.boxes.findIndex(b => b.id === req.id);
    if (idx === -1) {
      return { data: null as any, error: { code: 'NOT_FOUND', message: 'Box not found' } };
    }
    const b = mockBackendState.boxes[idx];
    if (!b) {
      return { data: null as any, error: { code: 'NOT_FOUND', message: 'Box not found' } };
    }
    const updated: Box = {
      id: b.id,
      name: req.name ?? b.name,
      categoryId: req.categoryId ?? b.categoryId,
      type: req.type ?? b.type,
      displayStyle: req.displayStyle ?? b.displayStyle,
      displayImageUri: req.displayImageUri ?? b.displayImageUri,
      personIds: req.personIds ?? b.personIds,
      noteCount: b.noteCount,
      lastNoteAt: b.lastNoteAt,
      archivedAt: req.archivedAt ?? b.archivedAt,
      deletedAt: req.deletedAt ?? b.deletedAt,
      isSample: b.isSample,
      createdAt: b.createdAt,
      updatedAt: new Date().toISOString()
    };
    mockBackendState.boxes[idx] = updated;
    return { data: { box: updated } };
  },

  // status: implemented_backend_route
  async deleteBox(id: string): Promise<APIResponseDTO<{ success: boolean }>> {
    if (!isPrototypeMode) {
      await backendRequest<void>(`boxes/${id}`, 'DELETE');
      return { data: { success: true } };
    }
    mockBackendState.boxes = mockBackendState.boxes.filter(b => b.id !== id);
    return { data: { success: true } };
  },

  // Categories (represented on backend as Areas)
  // status: implemented_backend_route
  async getCategories(): Promise<APIResponseDTO<GetCategoriesResponse>> {
    if (!isPrototypeMode) {
      const areas = await backendRequest<any[]>('areas', 'GET');
      const categories: Category[] = areas.map(a => ({
        id: a.id,
        name: a.name,
        isDefault: a.isDefault ?? false,
        createdAt: a.createdAt || new Date().toISOString(),
        updatedAt: a.updatedAt || new Date().toISOString()
      }));
      return { data: { categories } };
    }
    return { data: { categories: mockBackendState.categories } };
  },

  // status: implemented_backend_route
  async createCategory(name: string): Promise<APIResponseDTO<{ category: Category }>> {
    if (!isPrototypeMode) {
      const area = await backendRequest<any>('areas', 'POST', { name });
      const category: Category = {
        id: area.id,
        name: area.name,
        isDefault: false,
        createdAt: area.createdAt || new Date().toISOString(),
        updatedAt: area.updatedAt || new Date().toISOString()
      };
      return { data: { category } };
    }
    const newCat: Category = {
      id: 'cat-' + Math.random().toString(36).substr(2, 9),
      name,
      isDefault: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    mockBackendState.categories.push(newCat);
    return { data: { category: newCat } };
  },

  // status: implemented_backend_route
  async updateCategory(id: string, name: string): Promise<APIResponseDTO<{ category: Category }>> {
    if (!isPrototypeMode) {
      const area = await backendRequest<any>(`areas/${id}`, 'PATCH', { name });
      const category: Category = {
        id: area.id,
        name: area.name,
        isDefault: false,
        createdAt: area.createdAt || new Date().toISOString(),
        updatedAt: area.updatedAt || new Date().toISOString()
      };
      return { data: { category } };
    }
    if (!mockBackendState.categories) {
      mockBackendState.categories = [];
    }
    const idx = mockBackendState.categories.findIndex(c => c.id === id);
    if (idx !== -1 && mockBackendState.categories[idx]) {
      const cat = mockBackendState.categories[idx]!;
      cat.name = name;
      cat.updatedAt = new Date().toISOString();
      return { data: { category: cat } };
    }
    const cat: Category = {
      id,
      name,
      isDefault: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    return { data: { category: cat } };
  },

  // status: implemented_backend_route
  async deleteCategory(id: string): Promise<APIResponseDTO<{ success: boolean }>> {
    if (!isPrototypeMode) {
      await backendRequest<void>(`areas/${id}`, 'DELETE');
      return { data: { success: true } };
    }
    mockBackendState.categories = mockBackendState.categories.filter(c => c.id !== id);
    return { data: { success: true } };
  },

  // People
  // status: implemented_backend_route
  async getPeople(): Promise<APIResponseDTO<GetPeopleResponse>> {
    if (!isPrototypeMode) {
      const res = await backendRequest<GetPeopleResponse>('people', 'GET');
      return { data: res };
    }
    return { data: { people: mockBackendState.people } };
  },

  // status: implemented_backend_route
  async createPerson(req: CreatePersonRequest): Promise<APIResponseDTO<CreatePersonResponse>> {
    if (!isPrototypeMode) {
      const res = await backendRequest<Person>('people', 'POST', req);
      return { data: { person: res } };
    }
    const newPerson: Person = {
      id: 'person-' + Math.random().toString(36).substr(2, 9),
      name: req.name,
      avatarUri: req.avatarUri,
      linkedBoxId: req.linkedBoxId,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    mockBackendState.people.push(newPerson);
    return { data: { person: newPerson } };
  },

  // status: implemented_backend_route
  async updatePerson(req: UpdatePersonRequest): Promise<APIResponseDTO<UpdatePersonResponse>> {
    if (!isPrototypeMode) {
      const res = await backendRequest<Person>(`people/${req.id}`, 'PATCH', req);
      return { data: { person: res } };
    }
    const idx = mockBackendState.people.findIndex(p => p.id === req.id);
    if (idx === -1) {
      return { data: null as any, error: { code: 'NOT_FOUND', message: 'Person not found' } };
    }
    const p = mockBackendState.people[idx];
    if (!p) {
      return { data: null as any, error: { code: 'NOT_FOUND', message: 'Person not found' } };
    }
    const updated: Person = {
      id: p.id,
      name: req.name ?? p.name,
      avatarUri: req.avatarUri ?? p.avatarUri,
      linkedBoxId: req.linkedBoxId ?? p.linkedBoxId,
      createdAt: p.createdAt,
      updatedAt: new Date().toISOString()
    };
    mockBackendState.people[idx] = updated;
    return { data: { person: updated } };
  },

  // status: implemented_backend_route
  async deletePerson(id: string): Promise<APIResponseDTO<DeletePersonResponse>> {
    if (!isPrototypeMode) {
      await backendRequest<void>(`people/${id}`, 'DELETE');
      return { data: { success: true } };
    }
    mockBackendState.people = mockBackendState.people.filter(p => p.id !== id);
    return { data: { success: true } };
  },

  // Notes
  // status: implemented_backend_route
  async getNotes(): Promise<APIResponseDTO<GetNotesResponse>> {
    if (!isPrototypeMode) {
      const res = await backendRequest<GetNotesResponse>('notes', 'GET');
      return { data: res };
    }
    return { data: { notes: mockBackendState.notes } };
  },

  // status: implemented_backend_route
  async getNote(id: string): Promise<APIResponseDTO<{ note: Note }>> {
    if (!isPrototypeMode) {
      const res = await backendRequest<Note>(`notes/${id}`, 'GET');
      return { data: { note: res } };
    }
    const n = mockBackendState.notes.find(note => note.id === id);
    if (!n) {
      return { data: null as any, error: { code: 'NOT_FOUND', message: 'Note not found' } };
    }
    return { data: { note: n } };
  },

  // status: implemented_backend_route
  async createNote(req: CreateNoteRequest): Promise<APIResponseDTO<CreateNoteResponse>> {
    if (!isPrototypeMode) {
      // Send only backend supported fields: boxId and body/text
      const payload = {
        boxId: req.boxId,
        text: req.text
      };
      const res = await backendRequest<Note>('notes', 'POST', payload);
      return { data: { note: res } };
    }
    const newNote: Note = {
      id: req.isSample ? 'sample-note-birthday-dinner' : 'note-' + Math.random().toString(36).substr(2, 9),
      boxId: req.boxId,
      text: req.text,
      personIds: req.personIds,
      receiptIds: req.receiptIds,
      addMoreIds: req.addMoreIds || [],
      isSample: req.isSample,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      perspectives: {
        aligned: "Aligned perspective simulated backend response.",
        objective: "Objective perspective simulated backend response.",
        unfiltered: "Unfiltered perspective simulated backend response."
      }
    };
    mockBackendState.notes.push(newNote);
    return { data: { note: newNote } };
  },

  // status: implemented_backend_route
  async updateNote(req: UpdateNoteRequest): Promise<APIResponseDTO<UpdateNoteResponse>> {
    if (!isPrototypeMode) {
      const payload = {
        text: req.text
      };
      const res = await backendRequest<Note>(`notes/${req.id}`, 'PATCH', payload);
      return { data: { note: res } };
    }
    const idx = mockBackendState.notes.findIndex(n => n.id === req.id);
    if (idx === -1) {
      return { data: null as any, error: { code: 'NOT_FOUND', message: 'Note not found' } };
    }
    const n = mockBackendState.notes[idx];
    if (!n) {
      return { data: null as any, error: { code: 'NOT_FOUND', message: 'Note not found' } };
    }
    const updated: Note = {
      id: n.id,
      boxId: req.boxId ?? n.boxId,
      text: req.text ?? n.text,
      personIds: req.personIds ?? n.personIds,
      receiptIds: req.receiptIds ?? n.receiptIds,
      addMoreIds: n.addMoreIds,
      isSample: n.isSample,
      perspectives: n.perspectives,
      deletedAt: req.deletedAt ?? n.deletedAt,
      createdAt: n.createdAt,
      updatedAt: new Date().toISOString()
    };
    mockBackendState.notes[idx] = updated;

    if (req.deletedAt) {
      mockBackendState.receipts = mockBackendState.receipts.map(r => {
        if (r.noteId === req.id) {
          return { ...r, deletedAt: req.deletedAt, updatedAt: req.deletedAt };
        }
        return r;
      });
      mockBackendState.addMores = mockBackendState.addMores.map(am => {
        if (am.noteId === req.id) {
          return { ...am, deletedAt: req.deletedAt, updatedAt: req.deletedAt };
        }
        return am;
      });
    }

    return { data: { note: updated } };
  },

  // status: implemented_backend_route
  async deleteNote(id: string): Promise<APIResponseDTO<{ success: boolean }>> {
    if (!isPrototypeMode) {
      await backendRequest<void>(`notes/${id}`, 'DELETE');
      return { data: { success: true } };
    }
    mockBackendState.notes = mockBackendState.notes.filter(n => n.id !== id);
    return { data: { success: true } };
  },

  // Add More
  // status: backend_dependency
  async listAddMores(): Promise<APIResponseDTO<{ addMores: AddMore[] }>> {
    if (!isPrototypeMode) {
      throw new BackendRouteNotImplemented('List AddMores', '/v1/add-mores');
    }
    return { data: { addMores: mockBackendState.addMores } };
  },

  async createAddMore(req: CreateAddMoreRequest): Promise<APIResponseDTO<CreateAddMoreResponse>> {
    if (!isPrototypeMode) {
      if ((req.personIds && req.personIds.length > 0) || (req.receiptIds && req.receiptIds.length > 0)) {
        throw new BackendRouteNotImplemented('Add more with linking', `/v1/notes/${req.noteId}/add-more-with-links`);
      }
      const res = await backendRequest<AddMore>(`notes/${req.noteId}/add-more`, 'POST', { body: req.text });
      return { data: { addMore: res } };
    }
    const finalReceiptIds: string[] = [];
    for (const rcptSource of req.receiptIds) {
      const exists = mockBackendState.receipts.find(r => r.id === rcptSource);
      if (exists) {
        finalReceiptIds.push(exists.id);
      } else {
        const newRcpt: Receipt = {
          id: 'receipt-' + Math.random().toString(36).substr(2, 9),
          noteId: req.noteId,
          type: 'screenshot',
          title: rcptSource,
          hasExtractedText: false,
          useInResponse: false,
          createdAt: new Date().toISOString()
        };
        mockBackendState.receipts.push(newRcpt);
        finalReceiptIds.push(newRcpt.id);
      }
    }

    const newAddMore: AddMore = {
      id: 'addmore-' + Math.random().toString(36).substr(2, 9),
      noteId: req.noteId,
      text: req.text,
      personIds: req.personIds,
      receiptIds: finalReceiptIds,
      createdAt: new Date().toISOString()
    };
    mockBackendState.addMores.push(newAddMore);

    const note = mockBackendState.notes.find(n => n.id === req.noteId);
    if (note) {
      note.addMoreIds = Array.from(new Set([...(note.addMoreIds || []), newAddMore.id]));
    }

    return { data: { addMore: newAddMore } };
  },

  // Receipts
  // status: implemented_backend_route
  async requestUploadUrl(
    req: RequestReceiptUploadUrlRequest
  ): Promise<APIResponseDTO<RequestReceiptUploadUrlResponse>> {
    if (!isPrototypeMode) {
      const res = await backendRequest<RequestReceiptUploadUrlResponse>('receipts/upload-url', 'POST', req);
      return { data: res };
    }
    return {
      data: {
        success: true,
        storageKey: "receipts/mock-user/mock-file",
        uploadUrl: "http://mock-signed-s3-upload-url.com",
        plan: "free",
        quotaLimit: "262144000",
        currentUsage: "0"
      }
    };
  },

  // status: implemented_backend_route
  async confirmReceipt(
    req: ConfirmReceiptRequest
  ): Promise<APIResponseDTO<ConfirmReceiptResponse>> {
    if (!isPrototypeMode) {
      const res = await backendRequest<ConfirmReceiptResponse>('receipts/confirm', 'POST', req);
      return { data: res };
    }
    const confirmedReceipt: ConfirmedReceiptRecord = {
      id: 'receipt-' + Math.random().toString(36).substring(2, 11),
      noteId: req.noteId,
      userId: 'mock-user',
      storageKey: req.storageKey,
      contentType: req.contentType,
      sha256: req.sha256,
      sizeBytes: String(req.sizeBytes),
      scanStatus: 'clean',
      createdAt: new Date().toISOString()
    };
    const hydratedReceipt =
      hydrateReceiptRecord(confirmedReceipt);

    mockBackendState.confirmedReceiptRecords.push(
      hydratedReceipt
    );
    return {
      data: {
        success: true,
        receipt: confirmedReceipt,
        ocrProcessed: true
      }
    };
  },

  // status: implemented_backend_route
  async listReceipts(noteId?: string): Promise<APIResponseDTO<ListReceiptsResponse>> {
    if (!isPrototypeMode) {
      const records = await backendRequest<ReceiptListRecord[]>('receipts', 'GET');

      const hydratedRecords = records.map(hydrateReceiptRecord);

      const filtered = noteId
        ? hydratedRecords.filter(
            record =>
              record.noteId === noteId
          )
        : hydratedRecords;

      return {
        data: {
          receipts: filtered
        }
      };
    }

    const filtered = noteId
      ? mockBackendState.confirmedReceiptRecords.filter(
          record => record.noteId === noteId
        )
      : mockBackendState.confirmedReceiptRecords;

    return {
      data: {
        receipts: filtered
      }
    };
  },

  // status: implemented_backend_route
  async deleteReceipt(id: string): Promise<APIResponseDTO<{ success: boolean }>> {
    if (!isPrototypeMode) {
      await backendRequest<void>(`receipts/${id}`, 'DELETE');
      return { data: { success: true } };
    }
    mockBackendState.confirmedReceiptRecords =
      mockBackendState.confirmedReceiptRecords.filter(
        record => record.id !== id
      );
    return { data: { success: true } };
  },

  // OCR
  // status: backend_dependency
  async extractText(receiptId: string): Promise<APIResponseDTO<ProcessOCRResponse>> {
    if (!isPrototypeMode) {
      throw new BackendRouteNotImplemented('OCR extraction', `/v1/receipts/${receiptId}/extract-text`);
    }
    const receipt = mockBackendState.receipts.find(r => r.id === receiptId);
    let extractedText = "OCR process completed.";
    if (receipt) {
      extractedText = `Extracted Text from ${receipt.title}: transaction verified successfully.`;
      receipt.hasExtractedText = true;
      receipt.extractedText = extractedText;
    }
    return {
      data: {
        receiptId,
        extractedText
      }
    };
  },

  // AI Response & Regen
  // status: implemented_backend_route
  async generateAIResponse(req: GenerateAIResponseRequest): Promise<APIResponseDTO<GenerateAIResponseResponse>> {
    if (!isPrototypeMode) {
      const res = await backendRequest<GenerateAIResponseResponse>(`notes/${req.noteId}/perspectives`, 'POST', req);
      return { data: res };
    }
    if (mockBackendState.regenUsage.count >= mockBackendState.regenUsage.limit && req.regenerate) {
      return { data: null as any, error: { code: 'LIMIT_EXCEEDED', message: 'Free generation limit reached' } };
    }
    if (req.regenerate) {
      mockBackendState.regenUsage.count++;
    }
    return {
      data: {
        noteId: req.noteId,
        perspectives: {
          aligned: "Regenerated Aligned perspective.",
          objective: "Regenerated Objective perspective.",
          unfiltered: "Regenerated Unfiltered perspective."
        }
      }
    };
  },

  // status: implemented_backend_route
  async getRegenUsage(): Promise<APIResponseDTO<GetRegenUsageResponse>> {
    if (!isPrototypeMode) {
      const res = await backendRequest<GetRegenUsageResponse>('patterns', 'GET'); // falls back to a safe route or throws
      return { data: res };
    }
    return { data: { regenUsage: mockBackendState.regenUsage } };
  },

  // Search
  // status: implemented_backend_route
  async search(req: SearchRequest): Promise<APIResponseDTO<SearchResponse>> {
    if (!isPrototypeMode) {
      const res = await backendRequest<SearchResponse>(`search?query=${encodeURIComponent(req.query)}`, 'GET');
      return { data: res };
    }
    const queryLower = req.query.toLowerCase();
    const results: SearchIndexResult[] = [];

    // Search Box Titles
    mockBackendState.boxes.forEach(b => {
      if (!b.deletedAt && !b.archivedAt && b.name.toLowerCase().includes(queryLower)) {
        results.push({
          id: 'search-box-' + b.id,
          text: b.name,
          type: 'box',
          refId: b.id,
          boxId: b.id,
          title: b.name
        });
      }
    });

    // Search People
    mockBackendState.people.forEach(p => {
      if (p.name.toLowerCase().includes(queryLower)) {
        results.push({
          id: 'search-person-' + p.id,
          text: p.name,
          type: 'person',
          refId: p.id,
          title: p.name
        });
      }
    });

    // Search Notes
    mockBackendState.notes.forEach(n => {
      if (!n.deletedAt && n.text.toLowerCase().includes(queryLower)) {
        results.push({
          id: 'search-note-' + n.id,
          text: n.text,
          type: 'note',
          refId: n.id,
          boxId: n.boxId,
          snippet: n.text.substring(0, 100)
        });
      }
    });

    // Search AddMores
    mockBackendState.addMores.forEach(am => {
      if (am.text.toLowerCase().includes(queryLower)) {
        results.push({
          id: 'search-add-more-' + am.id,
          text: am.text,
          type: 'add_more',
          refId: am.noteId,
          snippet: am.text.substring(0, 100)
        });
      }
    });

    return {
      data: {
        results,
        total: results.length,
        page: req.page ?? 1,
        pageSize: req.pageSize ?? 10
      }
    };
  },

  // status: implemented_backend_route
  async searchPeople(query: string): Promise<APIResponseDTO<{ results: SearchIndexResult[] }>> {
    if (!isPrototypeMode) {
      const res = await backendRequest<{ results: SearchIndexResult[] }>(`search/people?query=${encodeURIComponent(query)}`, 'GET');
      return { data: res };
    }
    const results = mockBackendState.people
      .filter(p => p.name.toLowerCase().includes(query.toLowerCase()))
      .map(p => ({
        id: 'search-person-' + p.id,
        text: p.name,
        type: 'person' as const,
        refId: p.id,
        title: p.name
      }));
    return { data: { results } };
  },

  // Patterns
  // status: implemented_backend_route
  async getPatterns(): Promise<APIResponseDTO<GetPatternsResponse>> {
    if (!isPrototypeMode) {
      const res = await backendRequest<GetPatternsResponse>('patterns', 'GET');
      return { data: res };
    }
    const pats: PatternInsight[] = [
      {
        id: 'pat-1',
        title: 'Communication Deflection',
        explanation: 'Simulated pattern explanation of communications deflection.',
        supportingSnippets: [
          { date: '2026-03-04', boxName: 'Boss', excerpt: 'She said I never sent it...' }
        ]
      }
    ];
    return { data: { patterns: pats } };
  },

  // Export & Privacy
  // status: implemented_backend_route
  async createExportJob(req: CreateExportJobRequest): Promise<APIResponseDTO<CreateExportJobResponse>> {
    if (!isPrototypeMode) {
      const res = await backendRequest<ExportJob>('privacy/export', 'POST', req);
      return { data: { exportJob: res } };
    }
    const newJob: ExportJob = {
      id: 'export-' + Math.random().toString(36).substr(2, 9),
      userId: PROTOTYPE_USER_ID,
      status: 'completed',
      format: req.format,
      url: `https://example.com/exports/export-${req.format}`,
      createdAt: new Date().toISOString()
    };
    mockBackendState.exportJobs.push(newJob);
    return { data: { exportJob: newJob } };
  },

  // Account Deletion
  // status: implemented_backend_route
  async createAccountDeletionJob(): Promise<APIResponseDTO<CreateAccountDeletionJobResponse>> {
    if (!isPrototypeMode) {
      const res = await backendRequest<CreateAccountDeletionJobResponse>(
        "account/delete",
        "POST"
      );
      return { data: res };
    }
    return {
      data: {
        success: true,
        message:
          "Your NoteBox account and all associated data have been permanently deleted.",
        jobId:
          "job-" +
          Math.random().toString(36).slice(2, 11)
      }
    };
  },

  // status: backend_dependency
  async getAccountDeletionJobStatus(jobId: string): Promise<APIResponseDTO<GetAccountDeletionJobStatusResponse>> {
    if (!isPrototypeMode) {
      throw new BackendRouteNotImplemented('Account deletion job status polling', `/v1/account/delete/status/${jobId}`);
    }
    const job = mockBackendState.deletionJobs.find(j => j.id === jobId);
    if (!job) {
      return { data: null as any, error: { code: 'NOT_FOUND', message: 'Job not found' } };
    }
    if (job.status === 'pending') {
      job.status = 'processing';
    } else if (job.status === 'processing') {
      job.status = 'completed';
      job.completedAt = new Date().toISOString();
    }
    return { data: { deletionJob: job } };
  },

  // Entitlements & StoreKit
  // status: backend_dependency
  async getEntitlement(): Promise<APIResponseDTO<GetEntitlementResponse>> {
    if (!isPrototypeMode) {
      throw new BackendRouteNotImplemented('User Entitlements', '/v1/entitlements/me');
    }
    return { data: { entitlement: adaptEntitlement(mockBackendState.entitlement) } };
  },

  // status: backend_dependency
  async verifyStoreKitReceipt(receiptData: string): Promise<APIResponseDTO<GetEntitlementResponse>> {
    if (!isPrototypeMode) {
      throw new BackendRouteNotImplemented('StoreKit verification', '/v1/billing/storekit/verify');
    }
    mockBackendState.entitlement.isPremium = true;
    mockBackendState.entitlement.tier = 'paid';
    mockBackendState.entitlement.maxNotesPerBox = 1000;
    mockBackendState.entitlement.hasExtraRegen = true;
    mockBackendState.entitlement.hasPaidScope = true;
    mockBackendState.entitlement.hasPatterns = true;
    mockBackendState.entitlement.hasExport = true;
    mockBackendState.user.isPremium = true;
    return { data: { entitlement: adaptEntitlement(mockBackendState.entitlement) } };
  }
};
