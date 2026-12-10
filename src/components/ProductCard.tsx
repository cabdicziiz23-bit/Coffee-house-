import React, { useState } from 'react';
import { Check, Heart, Plus } from 'lucide-react';
import { Translations } from '../i18n/translations';
import { Language, Product } from '../types';
import { formatCurrency } from '../utils/validation';
import { ProductVisual } from './ProductVisual';

interface ProductCardProps {
  product: Product;
  lang: Language;
  t: Translations;
  isFavorite: boolean;
  onToggleFavorite: (productId: string) => void;
  onAddToCart: (product: Product) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  lang,
  t,
  isFavorite,
  onToggleFavorite,
  onAddToCart,
}) => {
  const [justAdded, setJustAdded] = useState(false);

  const name = lang === 'so' ? product.nameSo : product.name;
  const description = lang === 'so' ? product.descriptionSo : product.description;
  const categoryLabel = t.categories[product.category];

  const handleAdd = () => {
    if (!product.available) return;
    onAddToCart(product);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1100);
  };

  return (
    <article className="group flex flex-col bg-[#FDFBF7] border border-[#E5D9C8] rounded-xl overflow-hidden transition-transform duration-200 hover:-translate-y-0.5 hover:shadow-md">
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#1A130E]">
        <ProductVisual
          imageUrl={product.imageUrl}
          alt={name}
          category={product.category}
          className="transition-transform duration-300 group-hover:scale-[1.03]"
        />
        <button
          type="button"
          onClick={() => onToggleFavorite(product.id)}
          aria-label={isFavorite ? 'Remove from favorites' : 'Save to favorites'}
          className="absolute top-3 right-3 w-10 h-10 rounded-full bg-[#110B08]/70 backdrop-blur-sm text-[#FAF6F0] flex items-center justify-center hover:bg-[#110B08] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#C69749]"
        >
          <Heart
            className={`w-4 h-4 transition-colors ${
              isFavorite ? 'fill-[#C69749] text-[#C69749]' : 'text-[#FAF6F0]'
            }`}
          />
        </button>
      </div>

      <div className="flex flex-col flex-1 p-5">
        <div className="flex items-center justify-between gap-2 text-xs text-[#594131] mb-1.5">
          <div className="flex items-center gap-1.5 truncate">
            <span className="uppercase tracking-[0.08em] font-medium">{categoryLabel}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">
              {product.prepTimeMinutes} {t.menu.prepMinutes}
            </span>
          </div>
          {product.isSpecialOffer && product.available && (
            <span className="text-[11px] font-semibold text-[#A77A31] uppercase tracking-[0.06em] whitespace-nowrap shrink-0">
              {t.admin.offerFlag}
            </span>
          )}
        </div>

        <h3 className="text-lg font-display font-semibold text-[#1A130E] leading-snug mb-1.5">
          {name}
        </h3>

        <p className="text-sm text-[#594131] leading-relaxed line-clamp-2 mb-5 flex-1">
          {description}
        </p>

        <div className="flex items-center justify-between gap-3 pt-4 border-t border-[#E5D9C8]/80">
          <div className="flex items-baseline gap-2">
            <span className="text-base font-semibold text-[#1A130E] tabular-nums">
              {formatCurrency(product.price)}
            </span>
            {product.originalPrice && product.originalPrice > product.price && (
              <span className="text-xs text-[#594131]/70 line-through tabular-nums">
                {formatCurrency(product.originalPrice)}
              </span>
            )}
          </div>

          <button
            type="button"
            disabled={!product.available}
            onClick={handleAdd}
            className={`inline-flex items-center gap-1.5 px-4 py-2.5 min-h-[40px] rounded-lg text-xs font-semibold tracking-wide transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#C69749] ${
              !product.available
                ? 'bg-[#E5D9C8] text-[#594131] cursor-not-allowed'
                : justAdded
                ? 'bg-[#A77A31] text-[#FDFBF7]'
                : 'bg-[#1A130E] text-[#FAF6F0] hover:bg-[#C69749] hover:text-[#110B08]'
            }`}
          >
            {!product.available ? (
              <span>{t.menu.unavailable}</span>
            ) : justAdded ? (
              <>
                <Check className="w-3.5 h-3.5" />
                <span>{t.menu.added}</span>
              </>
            ) : (
              <>
                <Plus className="w-3.5 h-3.5" />
                <span>{t.menu.addToCart}</span>
              </>
            )}
          </button>
        </div>
      </div>
    </article>
  );
};
