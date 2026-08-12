import { getBoxesForCategory, getMostRecentBoxForCategory, getCategorySummaries } from '../state/noteboxStore';
import { Box, Category } from '../types/notebox';

export { getBoxesForCategory, getMostRecentBoxForCategory, getCategorySummaries };

export function getFilteredBoxesForCategory(category: string, query: string): Box[] {
  const catBoxes = getBoxesForCategory(category);
  const q = query.toLowerCase();
  return catBoxes.filter((b) => b.name.toLowerCase().includes(q));
}

export function getCategoryById(categories: Category[], categoryId: string): Category | undefined {
  return categories.find(c => c.id === categoryId);
}

export function getCategoryNameById(categories: Category[], categoryId: string): string {
  return categories.find(c => c.id === categoryId)?.name || 'Category unavailable';
}

export function getCategoryByName(categories: Category[], name: string): Category | undefined {
  const nameLower = name.toLowerCase();
  return categories.find(c => c.name.toLowerCase() === nameLower);
}

export function getSelectableCategories(categories: Category[]): Category[] {
  return categories.filter(c => c.id !== 'all');
}

export function getDefaultPersonalCategory(
  categories: Category[]
): Category | undefined {
  return (
    categories.find(
      category =>
        category.isDefault === true &&
        category.name.trim().toLowerCase() === 'personal'
    ) ??
    categories.find(
      category =>
        category.name.trim().toLowerCase() === 'personal'
    )
  );
}
