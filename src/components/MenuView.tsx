import React, { useMemo, useState } from 'react';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { Translations } from '../i18n/translations';
import { Language, Product, ProductCategory } from '../types';
import { PRODUCT_CATEGORIES } from '../utils/validation';
import { ProductCard } from './ProductCard';

interface MenuViewProps {
  products: Product[];
  lang: Language;
  t: Translations;
  favoriteIds: string[];
  initialSearch?: string;
  initialOffersOnly?: boolean;
  onToggleFavorite: (productId: string) => void;
  onAddToCart: (product: Product) => void;
}

export const MenuView: React.FC<MenuViewProps> = ({
  products,
  lang,
  t,
  favoriteIds,
  initialSearch = '',
  initialOffersOnly = false,
  onToggleFavorite,
  onAddToCart,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<ProductCategory | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState(initialSearch);
  const [sortBy, setSortBy] = useState<'featured' | 'price-asc' | 'price-desc'>('featured');
  const [offersOnly, setOffersOnly] = useState(initialOffersOnly);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = products.filter((item) => {
      if (selectedCategory !== 'all' && item.category !== selectedCategory) return false;
      if (offersOnly && !item.isSpecialOffer) return false;
      if (q) {
        const hay = `${item.name} ${item.nameSo} ${item.description} ${item.descriptionSo} ${item.category}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (sortBy === 'price-asc') {
      return [...list].sort((a, b) => a.price - b.price);
    }
    if (sortBy === 'price-desc') {
      return [...list].sort((a, b) => b.price - a.price);
    }
    return [...list].sort((a, b) => Number(b.featured) - Number(a.featured));
  }, [products, selectedCategory, offersOnly, searchQuery, sortBy]);

  const handleReset = () => {
    setSelectedCategory('all');
    setSearchQuery('');
    setOffersOnly(false);
    setSortBy('featured');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
      <div className="mb-8">
        <h1 className="text-3xl sm:text-4xl font-display font-semibold text-[#1A130E]">
          {offersOnly ? t.home.offersTitle : t.menu.title}
        </h1>
        <p className="text-sm sm:text-base text-[#594131] mt-2 max-w-2xl">
          {offersOnly ? t.home.offersSubtitle : t.menu.subtitle}
        </p>
      </div>

      {/* Controls Toolbar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 border-b border-[#E5D9C8] mb-8">
        <div className="flex items-center gap-3 flex-1 max-w-md">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#594131] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t.menu.searchPlaceholder}
              className="w-full pl-10 pr-9 py-2.5 bg-[#FDFBF7] border border-[#E5D9C8] rounded-lg text-sm text-[#1A130E] placeholder:text-[#594131]/60 focus:outline-none focus:border-[#C69749]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#594131] hover:text-[#1A130E] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => setOffersOnly((prev) => !prev)}
            className={`px-3.5 py-2.5 rounded-lg text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              offersOnly
                ? 'bg-[#1A130E] text-[#D8AD60] border-[#1A130E]'
                : 'bg-[#FDFBF7] text-[#1A130E] border-[#E5D9C8] hover:border-[#C69749]'
            }`}
          >
            {t.menu.onlyOffers}
          </button>

          <div className="inline-flex items-center gap-2 bg-[#FDFBF7] border border-[#E5D9C8] rounded-lg px-3 py-2">
            <SlidersHorizontal className="w-3.5 h-3.5 text-[#594131]" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as 'featured' | 'price-asc' | 'price-desc')}
              aria-label="Sort menu"
              className="bg-transparent text-xs font-semibold text-[#1A130E] focus:outline-none cursor-pointer"
            >
              <option value="featured">{t.menu.sortFeatured}</option>
              <option value="price-asc">{t.menu.sortPriceAsc}</option>
              <option value="price-desc">{t.menu.sortPriceDesc}</option>
            </select>
          </div>
        </div>
      </div>

      {/* Category Segmented Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-3 mb-8">
        <button
          type="button"
          onClick={() => setSelectedCategory('all')}
          className={`px-4 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            selectedCategory === 'all'
              ? 'bg-[#1A130E] text-[#FAF6F0]'
              : 'bg-[#F2EAE0] text-[#594131] hover:text-[#1A130E]'
          }`}
        >
          {t.menu.allCategories}
        </button>
        {PRODUCT_CATEGORIES.map((category) => (
          <button
            key={category}
            type="button"
            onClick={() => setSelectedCategory(category)}
            className={`px-4 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              selectedCategory === category
                ? 'bg-[#1A130E] text-[#FAF6F0]'
                : 'bg-[#F2EAE0] text-[#594131] hover:text-[#1A130E]'
            }`}
          >
            {t.categories[category]}
          </button>
        ))}
      </div>

      {/* Product Grid */}
      {filteredProducts.length === 0 ? (
        <div className="bg-[#FDFBF7] border border-[#E5D9C8] rounded-xl p-12 text-center">
          <p className="text-base text-[#594131] mb-4">{t.menu.noResults}</p>
          <button
            type="button"
            onClick={handleReset}
            className="px-5 py-2.5 bg-[#1A130E] text-[#FAF6F0] text-xs font-semibold rounded-lg hover:bg-[#291D15] transition-colors cursor-pointer"
          >
            {t.menu.clearFilters}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
          {filteredProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              lang={lang}
              t={t}
              isFavorite={favoriteIds.includes(product.id)}
              onToggleFavorite={onToggleFavorite}
              onAddToCart={onAddToCart}
            />
          ))}
        </div>
      )}
    </div>
  );
};
