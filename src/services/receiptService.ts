import { apiAdapter, isPrototypeMode } from './apiAdapter';
import { RequestReceiptUploadUrlRequest, ConfirmReceiptRequest, ReceiptDraft } from '../shared/contracts';

async function computeBlobSha256(fileOrBlob: File | Blob): Promise<string> {
    if (typeof crypto === 'undefined' || !crypto.subtle || typeof crypto.subtle.digest !== 'function') {
        throw new Error('SHA-256 is unavailable in this environment.');
    }
    const arrayBuffer = await fileOrBlob.arrayBuffer();
    const hashBuffer = await crypto.subtle.digest('SHA-256', arrayBuffer);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
    return hashHex.toLowerCase();
}

export async function uploadAndConfirmReceipt(
  noteId: string,
  draft: ReceiptDraft
) {
    if (!noteId || noteId.trim() === '') {
        throw new Error('Note ID is required.');
    }
    if (!draft.file) {
        throw new Error('Receipt file is required.');
    }
    if (draft.file.size === 0) {
        throw new Error('Receipt file is empty.');
    }
    if (!draft.contentType || draft.contentType.trim() === '') {
        throw new Error('Content type is required.');
    }
    if (draft.sizeBytes !== draft.file.size) {
        throw new Error('Receipt byte size does not match the selected file.');
    }
    if (draft.file.type && draft.file.type !== draft.contentType) {
        throw new Error('Receipt content type does not match the selected file.');
    }

    // Step 1: Compute SHA-256
    const sha256 = await computeBlobSha256(draft.file);
    if (!/^[a-f0-9]{64}$/.test(sha256)) {
        throw new Error('Receipt SHA-256 calculation failed.');
    }

    // Step 2: Request Upload URL
    const uploadUrlResponse = await receiptService.requestUploadUrl({
        noteId,
        contentType: draft.contentType,
        sizeBytes: draft.file.size
    });

    // Step 3: Validate Upload URL response
    if (!uploadUrlResponse.data || !uploadUrlResponse.data.success || !uploadUrlResponse.data.uploadUrl || !uploadUrlResponse.data.storageKey) {
        throw new Error('Receipt upload authorization was incomplete.');
    }

    // Step 4: Upload to signed URL
    const uploadResult = await receiptService.uploadToSignedUrl(
        uploadUrlResponse.data.uploadUrl,
        draft.file
    );
    if (!uploadResult || !uploadResult.success) {
        throw new Error('Upload failed.');
    }

    // Step 5: Confirm Receipt
    return await receiptService.confirmReceipt({
        noteId,
        storageKey: uploadUrlResponse.data.storageKey,
        contentType: draft.contentType,
        sizeBytes: draft.file.size,
        sha256
    });
}


export const receiptService = {
  // status: implemented_backend_route
  async requestUploadUrl(req: RequestReceiptUploadUrlRequest) {
    return await apiAdapter.requestUploadUrl(req);
  },

  // status: implemented_backend_route
  async uploadToSignedUrl(uploadUrl: string, fileOrBlob: File | Blob) {
    if (isPrototypeMode()) {
      return { success: true };
    }
    const response = await fetch(uploadUrl, {
      method: 'PUT',
      body: fileOrBlob,
      headers: {
        'Content-Type': fileOrBlob.type,
      },
    });
    if (!response.ok) {
      throw new Error(`Failed to upload to signed URL: ${response.statusText}`);
    }
    return { success: true };
  },

  // status: implemented_backend_route
  async confirmReceipt(req: ConfirmReceiptRequest) {
    return await apiAdapter.confirmReceipt(req);
  },

  // status: implemented_backend_route
  async listReceipts(noteId?: string) {
    return await apiAdapter.listReceipts(noteId);
  },

  // status: implemented_backend_route
  async deleteReceipt(id: string) {
    return await apiAdapter.deleteReceipt(id);
  },

  // status: backend_dependency
  async extractText(receiptId: string) {
    return await apiAdapter.extractText(receiptId);
  }
};
