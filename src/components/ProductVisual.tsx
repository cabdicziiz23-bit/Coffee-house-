import React, { useState } from 'react';
import { Coffee } from 'lucide-react';
import { ProductCategory } from '../types';

interface ProductVisualProps {
  imageUrl: string;
  alt: string;
  category: ProductCategory;
  className?: string;
}

export const ProductVisual: React.FC<ProductVisualProps> = ({
  imageUrl,
  alt,
  category,
  className = '',
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  if (imageUrl && !imgFailed) {
    return (
      <img
        src={imageUrl}
        alt={alt}
        referrerPolicy="no-referrer"
        onError={() => setImgFailed(true)}
        className={`w-full h-full object-cover ${className}`}
      />
    );
  }

  // Bespoke luxury botanical & artisanal tea/coffee vector artwork fallback
  if (category === 'tea') {
    return (
      <div
        className={`w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-[#231912] via-[#1A130E] to-[#110B08] text-[#FAF6F0] p-6 relative overflow-hidden ${className}`}
        aria-label={alt}
      >
        <svg
          viewBox="0 0 200 160"
          className="w-36 h-28 text-[#C69749]"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <path
            d="M84 30C84 22 90 18 90 12M100 28C100 19 106 16 106 9M116 30C116 22 122 18 122 12"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            opacity="0.7"
          />
          <path
            d="M52 54H138V92C138 115.748 118.748 135 95 135C71.2518 135 52 115.748 52 92V54Z"
            stroke="currentColor"
            strokeWidth="2.5"
            fill="#291D15"
          />
          <path
            d="M138 64H151C159.284 64 166 70.7157 166 79C166 87.2843 159.284 94 151 94H138"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          <path
            d="M42 138H148"
            stroke="#D8AD60"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <path
            d="M78 86C84 74 96 70 109 76C103 88 91 92 78 86Z"
            stroke="#D8AD60"
            strokeWidth="1.75"
            fill="#C69749"
            fillOpacity="0.22"
          />
        </svg>
        <span className="mt-2 text-[11px] tracking-[0.18em] uppercase text-[#D8AD60] font-medium">
          Botanical Reserve Infusion
        </span>
      </div>
    );
  }

  return (
    <div
      className={`w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-[#291D15] to-[#110B08] text-[#D8AD60] p-6 ${className}`}
      aria-label={alt}
    >
      <Coffee className="w-10 h-10 mb-2 opacity-85" />
      <span className="text-xs tracking-widest uppercase text-[#FAF6F0]/75 text-center line-clamp-1">
        {alt}
      </span>
    </div>
  );
};
