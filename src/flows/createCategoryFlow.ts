import { Category } from '../shared/contracts';
import { categoryService } from '../services/categoryService';

export interface CreateCategoryDependencies {
  createCategory: typeof categoryService.createCategory;
  listCategories: typeof categoryService.listCategories;
  replaceCategories: (categories: Category[]) => void;
}

export async function createCategoryFlow(
  name: string,
  dependencies: CreateCategoryDependencies
): Promise<Category> {
  const trimmedName = name.trim();

  if (!trimmedName) {
    throw new Error('Category name is required.');
  }

  const createResponse = await dependencies.createCategory(
    trimmedName
  );

  if (
    createResponse.error ||
    !createResponse.data?.category?.id?.trim()
  ) {
    throw new Error(
      createResponse.error?.message ??
        'The Category could not be created.'
    );
  }

  const createdCategory = createResponse.data.category;

  if (createdCategory.name.trim() !== trimmedName) {
    throw new Error(
      'The Category name did not persist correctly.'
    );
  }

  const listResponse = await dependencies.listCategories();

  if (
    listResponse.error ||
    !Array.isArray(listResponse.data?.categories)
  ) {
    throw new Error(
      listResponse.error?.message ??
        'The Category could not be verified.'
    );
  }

  const persistedCategory =
    listResponse.data.categories.find(
      category => category.id === createdCategory.id
    );

  if (!persistedCategory) {
    throw new Error(
      'The Category did not survive the canonical list check.'
    );
  }

  if (persistedCategory.name.trim() !== trimmedName) {
    throw new Error(
      'The verified Category name does not match.'
    );
  }

  dependencies.replaceCategories(
    listResponse.data.categories
  );

  return persistedCategory;
}
