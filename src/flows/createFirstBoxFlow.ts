import {
  Box,
  BoxType
} from '../shared/contracts';
import { boxService } from '../services/boxService';

export interface CreateFirstBoxInput {
  name: string;
  categoryId: string;
  type: BoxType;
  displayStyle: 'photo' | 'initial' | 'name_only';
  displayImageUri?: string;
}

export interface CreateFirstBoxDependencies {
  createBox: typeof boxService.createBox;
  setSelectedBoxId: (id: string) => void;
  setComposerBoxId: (id: string) => void;
  completeSetup: (boxId: string) => void;
  navigateToFirstComposer: () => void;
}

export interface CreateFirstBoxResult {
  box: Box;
}

export async function createFirstBoxFlow(
  input: CreateFirstBoxInput,
  dependencies: CreateFirstBoxDependencies
): Promise<CreateFirstBoxResult> {
  const normalizedName = input.name.trim();

  if (!normalizedName) {
    throw new Error('Box name is required.');
  }

  if (!input.categoryId.trim()) {
    throw new Error('A valid Category is required.');
  }

  const response = await dependencies.createBox({
    name: normalizedName,
    categoryId: input.categoryId,
    type: input.type,
    displayStyle: input.displayStyle,
    displayImageUri: input.displayImageUri
  });

  if (response.error) {
    const error = new Error(response.error.message);
    error.name = response.error.code;
    throw error;
  }

  const box = response.data?.box;

  if (!box) {
    throw new Error('The verified Box response is missing.');
  }

  if (box.categoryId !== input.categoryId) {
    throw new Error('The verified Box Category does not match.');
  }

  if (box.name.trim() !== normalizedName) {
    throw new Error('The verified Box name does not match.');
  }

  if (box.type !== input.type) {
    throw new Error('The verified Box type does not match.');
  }

  if (box.displayStyle !== input.displayStyle) {
    throw new Error('The verified Box display style does not match.');
  }

  dependencies.setSelectedBoxId(box.id);
  dependencies.setComposerBoxId(box.id);
  dependencies.completeSetup(box.id);
  dependencies.navigateToFirstComposer();

  return {
    box
  };
}
