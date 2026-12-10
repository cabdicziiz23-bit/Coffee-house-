import React, { useState } from 'react';
import { ArrowRight, Search } from 'lucide-react';
import { STUDIO_IMAGES } from '../data/sampleProducts';
import { Translations } from '../i18n/translations';
import { AppView, Language, Product } from '../types';
import { ProductCard } from './ProductCard';

interface HomeViewProps {
  products: Product[];
  lang: Language;
  t: Translations;
  favoriteIds: string[];
  onToggleFavorite: (productId: string) => void;
  onAddToCart: (product: Product) => void;
  onNavigate: (view: AppView) => void;
  onSearchToMenu: (query: string) => void;
}

export const HomeView: React.FC<HomeViewProps> = ({
  products,
  lang,
  t,
  favoriteIds,
  onToggleFavorite,
  onAddToCart,
  onNavigate,
  onSearchToMenu,
}) => {
  const [heroSearch, setHeroSearch] = useState('');

  const featuredProducts = products.filter((p) => p.featured).slice(0, 3);
  const popularProducts = products.filter((p) => p.popular).slice(0, 3);
  const offerProducts = products.filter((p) => p.isSpecialOffer).slice(0, 3);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearchToMenu(heroSearch.trim());
  };

  return (
    <div className="space-y-16 pb-16">
      {/* Storefront Hero Banner */}
      <section className="relative bg-[#110B08] text-[#FAF6F0] overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center">
              <p className="text-xs uppercase tracking-[0.2em] text-[#D8AD60] font-medium mb-4">
                {t.hero.kicker}
              </p>
              <h1 className="text-4xl sm:text-5xl lg:text-[3.5rem] font-display font-semibold leading-[1.08] tracking-tight text-balance mb-5">
                {t.hero.title}
              </h1>
              <p className="text-base text-[#FAF6F0]/80 leading-relaxed max-w-xl mb-7">
                {t.hero.subtitle}
              </p>

              {/* Search Bar */}
              <form onSubmit={handleSearchSubmit} className="mb-7 max-w-xl">
                <div className="flex items-center bg-[#1A130E] border border-[#3E2C20] rounded-xl p-1.5 focus-within:border-[#C69749] transition-colors">
                  <Search className="w-4 h-4 text-[#D8AD60] ml-3 shrink-0" />
                  <input
                    type="text"
                    value={heroSearch}
                    onChange={(e) => setHeroSearch(e.target.value)}
                    placeholder={t.hero.searchPlaceholder}
                    className="w-full bg-transparent px-3 py-2.5 text-sm text-[#FAF6F0] placeholder:text-[#FAF6F0]/45 focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2.5 bg-[#C69749] text-[#110B08] text-xs font-semibold rounded-lg hover:bg-[#D8AD60] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {t.nav.menu}
                  </button>
                </div>
              </form>

              <div className="flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => onNavigate('menu')}
                  className="inline-flex items-center gap-2 px-6 py-3 bg-[#C69749] text-[#110B08] text-sm font-semibold rounded-lg hover:bg-[#D8AD60] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>{t.hero.exploreMenu}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('offers')}
                  className="px-6 py-3 border border-[#3E2C20] text-[#FAF6F0] text-sm font-medium rounded-lg hover:border-[#C69749] hover:text-[#D8AD60] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {t.hero.viewOffers}
                </button>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="relative h-72 sm:h-96 lg:h-full min-h-[340px] rounded-xl overflow-hidden border border-[#291D15]">
                <img
                  src={STUDIO_IMAGES.hero}
                  alt="COFFEE HOUSE Luxury Espresso Bar"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#110B08]/55 via-transparent to-transparent pointer-events-none" />
              </div>
            </div>
          </div>

          {/* Full-width 3-column roastery strip below hero split */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mt-10 pt-8 border-t border-[#291D15]">
            <div>
              <p className="text-xs uppercase tracking-[0.14em] text-[#D8AD60] mb-1">
                {t.hero.roastStatLabel}
              </p>
              <p className="text-base font-medium text-[#FAF6F0]">{t.hero.roastStatValue}</p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-[0.14em] text-[#D8AD60] mb-1">
                {t.hero.originStatLabel}
              </p>
              <p className="text-base font-medium text-[#FAF6F0]">{t.hero.originStatValue}</p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-[0.14em] text-[#D8AD60] mb-1">
                {t.hero.prepStatLabel}
              </p>
              <p className="text-base font-medium text-[#FAF6F0] tabular-nums">
                {t.hero.prepStatValue}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Coffee Products */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <h2 className="text-2xl sm:text-3xl font-display font-semibold text-[#1A130E]">
              {t.home.featuredTitle}
            </h2>
            <p className="text-sm text-[#594131] mt-1">{t.home.featuredSubtitle}</p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('menu')}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1A130E] hover:text-[#A77A31] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>{t.home.seeFullMenu}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
          {featuredProducts.map((product) => (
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
      </section>

      {/* Popular Drinks */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4">
        <div className="border-t border-[#E5D9C8] pt-12">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <h2 className="text-2xl sm:text-3xl font-display font-semibold text-[#1A130E]">
                {t.home.popularTitle}
              </h2>
              <p className="text-sm text-[#594131] mt-1">{t.home.popularSubtitle}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
            {popularProducts.map((product) => (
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
        </div>
      </section>

      {/* Special Offers */}
      {offerProducts.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-[#1A130E] text-[#FAF6F0] rounded-2xl p-6 sm:p-10">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
              <div>
                <p className="text-xs uppercase tracking-[0.18em] text-[#D8AD60] font-medium mb-2">
                  {t.nav.offers}
                </p>
                <h2 className="text-2xl sm:text-3xl font-display font-semibold">
                  {t.home.offersTitle}
                </h2>
                <p className="text-sm text-[#FAF6F0]/75 mt-1">{t.home.offersSubtitle}</p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('offers')}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#D8AD60] hover:text-[#FAF6F0] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>{t.hero.viewOffers}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {offerProducts.map((product) => (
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
          </div>
        </section>
      )}

      {/* Craftsmanship Story */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="border-t border-[#E5D9C8] pt-14 grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-5">
            <h2 className="text-2xl sm:text-3xl font-display font-semibold text-[#1A130E] text-balance mb-4">
              {t.home.craftTitle}
            </h2>
            <p className="text-sm sm:text-base text-[#594131] leading-relaxed">
              {t.home.craftBody}
            </p>
          </div>
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-6">
            <div className="border-t border-[#E5D9C8] pt-4">
              <p className="text-xs font-mono text-[#A77A31] mb-2">01.</p>
              <h3 className="text-base font-display font-semibold text-[#1A130E] mb-1.5">
                {t.home.craftPoint1Title}
              </h3>
              <p className="text-sm text-[#594131] leading-relaxed">
                {t.home.craftPoint1Desc}
              </p>
            </div>
            <div className="border-t border-[#E5D9C8] pt-4">
              <p className="text-xs font-mono text-[#A77A31] mb-2">02.</p>
              <h3 className="text-base font-display font-semibold text-[#1A130E] mb-1.5">
                {t.home.craftPoint2Title}
              </h3>
              <p className="text-sm text-[#594131] leading-relaxed">
                {t.home.craftPoint2Desc}
              </p>
            </div>
            <div className="border-t border-[#E5D9C8] pt-4">
              <p className="text-xs font-mono text-[#A77A31] mb-2">03.</p>
              <h3 className="text-base font-display font-semibold text-[#1A130E] mb-1.5">
                {t.home.craftPoint3Title}
              </h3>
              <p className="text-sm text-[#594131] leading-relaxed">
                {t.home.craftPoint3Desc}
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
