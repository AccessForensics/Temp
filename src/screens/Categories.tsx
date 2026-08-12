import React, { useState, useEffect } from 'react';
import { AppScreen } from '../components/AppScreen';
import { ScreenName } from '../types';
import { 
  Briefcase, 
  User, 
  Heart, 
  LayoutGrid, 
  ChevronRight, 
  Plus, 
  Compass, 
  ChevronLeft,
} from 'lucide-react';
import { useNoteboxStore } from '../state/noteboxStore';
import { categoryService } from '../services/categoryService';
import { createCategoryFlow } from '../flows/createCategoryFlow';

interface CategoriesProps {
  onNavigate: (screen: ScreenName) => void;
  onSelectCategory: (categoryId: string) => void;
}

export const Categories: React.FC<CategoriesProps> = ({
  onNavigate,
  onSelectCategory,
}) => {
  const { categories, boxes, upsertStoreCategory, getBoxesForCategory, setStoreCategories } = useNoteboxStore();

  const [isAdding, setIsAdding] = useState(false);
  const [newCatName, setNewCatName] = useState('');
  const [categoryPage, setCategoryPage] = useState(0);
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const saveLockRef = React.useRef(false);

  const itemsPerPage = 4;
  const pageCount = Math.ceil(categories.length / itemsPerPage);

  useEffect(() => {
    if (categoryPage >= pageCount && pageCount > 0) {
      setCategoryPage(pageCount - 1);
    }
  }, [categories.length, pageCount, categoryPage]);

  const getCategoryIcon = (name: string) => {
    switch (name.toLowerCase()) {
      case 'all':
        return <LayoutGrid className="w-5 h-5 text-[var(--nb-rose-gold)]" />;
      case 'work':
        return <Briefcase className="w-5 h-5 text-[var(--nb-rose-gold)]" />;
      case 'personal':
        return <User className="w-5 h-5 text-[var(--nb-rose-gold)]" />;
      case 'family':
        return <Heart className="w-5 h-5 text-[var(--nb-rose-gold)]" />;
      default:
        return <Compass className="w-5 h-5 text-[var(--nb-rose-gold)]" />;
    }
  };

  const handleSaveCategory = async () => {
    const trimmed = newCatName.trim();
    if (!trimmed) return;
    if (saveLockRef.current) return;

    const alreadyExists = categories.some(c => c.name.toLowerCase() === trimmed.toLowerCase());
    if (alreadyExists) {
      setSaveError("A category with this name already exists.");
      return;
    }

    saveLockRef.current = true;
    setIsSaving(true);
    setSaveError(null);

    const setSelectedCategoryId = onSelectCategory;
    const setSubmitError = setSaveError;

    try {
      const category = await createCategoryFlow(
        newCatName,
        {
          createCategory: categoryService.createCategory,
          listCategories: categoryService.listCategories,
          replaceCategories: setStoreCategories
        }
      );

      setSelectedCategoryId(category.id);
      setNewCatName('');
      setSubmitError(null);
      setIsAdding(false);
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : 'Category creation failed.';

      setSubmitError(message);
    } finally {
      saveLockRef.current = false;
      setIsSaving(false);
    }
  };

  const currentPageCategories = categories.slice(categoryPage * itemsPerPage, (categoryPage + 1) * itemsPerPage);

  return (
    <AppScreen screenName="categories" className="animate-fade-in flex flex-col justify-between overflow-hidden bg-[var(--nb-background)]">
      <div className="flex flex-col flex-1 overflow-hidden">
        
        {/* Custom Header */}
        <div className="px-4 py-3 bg-[var(--nb-background)] border-b border-[var(--nb-surface)]/25 flex items-center justify-between shrink-0 select-none text-left">
          <button
            onClick={() => onNavigate('home')}
            className="p-2 rounded-full text-[var(--nb-charcoal)] active:scale-90 transition-all cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <h2 className="text-sm font-black text-[var(--nb-charcoal)] uppercase tracking-wider">
            Categories
          </h2>
          <div className="w-9 h-9" /> {/* Spacer */}
        </div>

        {/* Content Area */}
        <div className="flex-1 p-5 flex flex-col justify-between overflow-hidden">
          <div className="space-y-4 flex-1 flex flex-col justify-between overflow-hidden">
            
            <div className="space-y-3 flex-1 overflow-hidden text-left">
              <div className="select-none">
                <p className="text-[11px] text-[var(--nb-secondary)] font-bold tracking-wide uppercase">
                  Keep your Boxes grouped.
                </p>
              </div>

              {/* Cards Grid / List */}
              <div className="grid grid-cols-1 gap-3 pt-1">
                {currentPageCategories.map((cat) => {
                  const icon = getCategoryIcon(cat.name);
                  const sortedFiltered = getBoxesForCategory(cat.id);
                  const count = sortedFiltered.length;
                  const mostRecentBox = sortedFiltered.length > 0 ? sortedFiltered[0] : null;
                  
                  // Get first 2 or 3 boxes for the mini preview strip
                  const previewBoxes = sortedFiltered.slice(0, 3);

                  return (
                    <div
                      key={cat.id}
                      id={`category-row-${cat.id}`}
                      onClick={() => {
                        onSelectCategory(cat.id);
                        onNavigate('categoryDetail');
                      }}
                      className="bg-gradient-to-b from-[#FAF9F6] via-[#EBEAE7] to-[#DCDAD6] border border-white/80 rounded-[var(--nb-radius-card)] p-4.5 active:scale-[0.99] transition-all cursor-pointer shadow-[0_12px_28px_-6px_rgba(44,44,42,0.12),_0_4px_12px_-2px_rgba(44,44,42,0.05),_inset_0_2px_4px_rgba(255,255,255,0.95)] flex flex-col gap-3 group animate-fade-in"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2.5">
                          <div className="w-8 h-8 rounded-xl bg-[var(--nb-rose-gold)]/10 flex items-center justify-center shrink-0">
                            {icon}
                          </div>
                          <div>
                            <h3 className="text-xs font-black text-[var(--nb-charcoal)] uppercase tracking-wider leading-none">
                              {cat.name}
                            </h3>
                            <span className="text-[9px] text-[var(--nb-charcoal)]/50 font-bold mt-1 block">
                              {count} {count === 1 ? 'Box' : 'Boxes'} stored
                            </span>
                          </div>
                        </div>

                        <ChevronRight className="w-4 h-4 text-[var(--nb-warm-taupe)] transition-colors" />
                      </div>

                      {/* Bottom Info: Recent Box & Preview Strip */}
                      <div className="flex items-center justify-between pt-2 border-t border-[#D8CEC7]/40">
                        <div className="min-w-0 flex-1">
                          {mostRecentBox ? (
                            <p className="text-[9px] text-[var(--nb-charcoal)]/60 font-bold truncate">
                              Recent: <span className="text-[var(--nb-charcoal)] font-black">{mostRecentBox.name}</span>
                            </p>
                          ) : (
                            <p className="text-[9px] text-[var(--nb-charcoal)]/40 font-bold italic">
                              No Boxes yet
                            </p>
                          )}
                        </div>

                        {/* Mini preview strip of 2 to 3 box initials */}
                        {previewBoxes.length > 0 && (
                          <div className="flex -space-x-1.5 overflow-hidden shrink-0">
                            {previewBoxes.map((box) => (
                              <div
                                key={box.id}
                                className="w-5 h-5 rounded-full bg-gradient-to-b from-white to-[#FAF9F6] border border-white/80 flex items-center justify-center text-[7px] font-black text-[var(--nb-rose-gold)] uppercase shadow-md"
                                title={box.name}
                              >
                                {box.name.charAt(0)}
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Pagination controls */}
            {pageCount > 1 && (
              <div className="flex items-center justify-between py-1.5 select-none shrink-0 border-t border-[var(--nb-surface)]/10">
                <button
                  type="button"
                  onClick={() => setCategoryPage(p => Math.max(0, p - 1))}
                  disabled={categoryPage === 0}
                  className="flex items-center gap-1 text-[10px] font-black text-[var(--nb-secondary)] disabled:opacity-35 cursor-pointer"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                  PREV
                </button>
                <div className="flex gap-1.5">
                  {Array.from({ length: pageCount }).map((_, i) => (
                    <button
                      key={i}
                      onClick={() => setCategoryPage(i)}
                      className={`w-1.5 h-1.5 rounded-full transition-colors ${
                        categoryPage === i ? 'bg-[var(--nb-rose-gold)]' : 'bg-[var(--nb-secondary)]/20'
                      }`}
                    />
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => setCategoryPage(p => Math.min(pageCount - 1, p + 1))}
                  disabled={categoryPage === pageCount - 1}
                  className="flex items-center gap-1 text-[10px] font-black text-[var(--nb-secondary)] disabled:opacity-35 cursor-pointer"
                >
                  NEXT
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>

          {/* Add Category Section */}
          <div className="pt-4 border-t border-[var(--nb-surface)]/15 shrink-0 text-left">
            {isAdding ? (
              <div className="space-y-3 animate-fade-in">
                {saveError && (
                  <div className="text-red-600 text-[11px] font-bold bg-red-50 border border-red-200 rounded-lg p-2.5 text-center select-none animate-fade-in">
                    {saveError}
                  </div>
                )}
                <input
                  type="text"
                  value={newCatName}
                  onChange={(e) => {
                    setNewCatName(e.target.value);
                    if (saveError) setSaveError(null);
                  }}
                  disabled={isSaving}
                  placeholder="e.g. Health, Travel, Side Project"
                  className="w-full px-4 py-3 bg-[#FAF9F6] border border-[#D8CEC7]/50 rounded-[var(--nb-radius-card)] text-xs font-bold text-[var(--nb-charcoal)] placeholder-[var(--nb-secondary)]/40 focus:outline-none focus:border-[var(--nb-rose-gold)] transition-colors disabled:opacity-50"
                  autoFocus
                />
                <div className="flex gap-2">
                  <button
                    disabled={isSaving}
                    onClick={() => {
                      setIsAdding(false);
                      setNewCatName('');
                      setSaveError(null);
                    }}
                    className="flex-1 py-3 text-xs font-bold text-[var(--nb-secondary)] bg-[var(--nb-surface)]/15 hover:bg-[var(--nb-surface)]/25 rounded-full transition-colors cursor-pointer text-center disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Cancel
                  </button>
                  <button
                    disabled={!newCatName.trim() || isSaving}
                    onClick={handleSaveCategory}
                    className="flex-1 py-3 text-xs font-black text-white bg-[var(--nb-rose-gold)] hover:bg-[var(--nb-rose-gold)]/95 rounded-full transition-colors cursor-pointer text-center disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isSaving ? 'SAVING...' : 'Save Category'}
                  </button>
                </div>
              </div>
            ) : (
              <button
                onClick={() => setIsAdding(true)}
                className="w-full h-12 bg-white hover:bg-black/[0.01] border border-[#D8CEC7]/40 shadow-xs text-[var(--nb-rose-gold)] rounded-full text-xs font-extrabold tracking-wider transition-all cursor-pointer flex items-center justify-center gap-1.5"
              >
                <Plus className="w-4 h-4 stroke-[2.2]" />
                ADD CATEGORY
              </button>
            )}
          </div>
        </div>
      </div>
    </AppScreen>
  );
};
