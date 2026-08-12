import { apiAdapter } from './apiAdapter';
import {
  APIResponseDTO,
  Box,
  CreateBoxRequest,
  CreateBoxResponse,
  UpdateBoxRequest
} from '../shared/contracts';
import {
  setStoreBoxes,
  getBoxes
} from '../state/noteboxStore';

function persistenceError(message: string): APIResponseDTO<CreateBoxResponse> {
  return {
    data: null as never,
    error: {
      code: 'BOX_PERSISTENCE_VERIFICATION_FAILED',
      message
    }
  };
}

function normalizeOptionalString(
  value: string | null | undefined
): string | undefined {
  const normalized = value?.trim();
  return normalized ? normalized : undefined;
}

function validatePersistedBox(
  box: Box,
  request: CreateBoxRequest
): string | null {
    if (!box.id?.trim()) {
        return 'The created Box is missing a valid ID.';
    }

    if (box.categoryId !== request.categoryId) {
        return 'The Box Category did not persist correctly.';
    }

    if (box.name.trim() !== request.name.trim()) {
        return 'The Box name did not persist correctly.';
    }

    if (box.type !== request.type) {
        return 'The Box type did not persist correctly.';
    }

    if (box.displayStyle !== request.displayStyle) {
        return 'The Box display style did not persist correctly.';
    }

    const expectedImage =
        normalizeOptionalString(request.displayImageUri);

    const persistedImage =
        normalizeOptionalString(box.displayImageUri);

    if (
        expectedImage !== undefined &&
        persistedImage !== expectedImage
    ) {
        return 'The Box display image did not persist correctly.';
    }

    return null;
}

export const boxService = {
  async getBoxes() {
    const response = await apiAdapter.getBoxes();

    if (response.data?.boxes) {
      setStoreBoxes(response.data.boxes);
    }

    return response;
  },

  async createBox(
    request: CreateBoxRequest
  ): Promise<APIResponseDTO<CreateBoxResponse>> {
    const originalBoxes = getBoxes();

    const createResponse = await apiAdapter.createBox(request);

    if (createResponse.error) {
      return createResponse;
    }

    const immediateBox = createResponse.data?.box;

    if (!immediateBox) {
      return persistenceError(
        'The server returned an incomplete Box creation response.'
      );
    }

    const immediateValidationError = validatePersistedBox(
      immediateBox,
      request
    );

    if (immediateValidationError) {
      return persistenceError(immediateValidationError);
    }

    const adapter = apiAdapter;
    const listResponse = await adapter.getBoxes();

    if (listResponse.error || !Array.isArray(listResponse.data?.boxes)) {
      setStoreBoxes(originalBoxes);

      return persistenceError(
        listResponse.error?.message ??
          'The created Box could not be verified in the canonical Box list.'
      );
    }

    const persistedBox = listResponse.data.boxes.find(
      box => box.id === immediateBox.id
    );

    if (!persistedBox) {
      setStoreBoxes(originalBoxes);

      return persistenceError(
        'The created Box did not survive the canonical Box list check.'
      );
    }

    const persistedValidationError = validatePersistedBox(
      persistedBox,
      request
    );

    if (persistedValidationError) {
      setStoreBoxes(originalBoxes);
      return persistenceError(persistedValidationError);
    }

    setStoreBoxes(listResponse.data.boxes);

    return {
      data: {
        box: persistedBox
      }
    };
  },

  async updateBox(request: UpdateBoxRequest) {
    const response = await apiAdapter.updateBox(request);

    if (response.data?.box) {
      const current = getBoxes();
      const updated = current.map(box =>
        box.id === request.id ? response.data!.box : box
      );
      setStoreBoxes(updated);
    }

    return response;
  },

  async archiveBox(id: string) {
    const response = await apiAdapter.updateBox({
      id,
      archivedAt: new Date().toISOString()
    });

    if (response.data?.box) {
      const current = getBoxes();
      const updated = current.map(box =>
        box.id === id ? response.data!.box : box
      );
      setStoreBoxes(updated);
    }

    return response;
  },

  async deleteBox(id: string) {
    const response = await apiAdapter.deleteBox(id);

    if (response.data?.success) {
      const current = getBoxes();
      const updated = current.filter(box => box.id !== id);
      setStoreBoxes(updated);
    }

    return response;
  }
};
