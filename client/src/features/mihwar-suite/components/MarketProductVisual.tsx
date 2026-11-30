import React, { useState } from 'react';
import { Package } from 'lucide-react';
import { MarketProduct } from '../data/marketplaceData';

interface MarketProductVisualProps {
  product: MarketProduct;
  className?: string;
}

export const MarketProductVisual: React.FC<MarketProductVisualProps> = ({
  product,
  className = '',
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  if (product.bundleGalleryImages && product.bundleGalleryImages.length > 0) {
    const count = product.bundleGalleryImages.length;
    return (
      <div
        className={`w-full h-full grid ${
          count === 2 ? 'grid-cols-2' : 'grid-cols-2 grid-rows-2'
        } gap-1 p-1 bg-[#EBF5F5] dark:bg-[#0D2229] ${className}`}
      >
        {product.bundleGalleryImages.slice(0, 4).map((item, idx) => (
          <div
            key={idx}
            className="w-full h-full overflow-hidden rounded-md bg-white dark:bg-[#112A32]"
          >
            <img
              src={item.src}
              alt={item.alt}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
        ))}
      </div>
    );
  }

  if (product.image && !imgFailed) {
    return (
      <img
        src={product.image}
        alt={product.imageAlt}
        referrerPolicy="no-referrer"
        onError={() => setImgFailed(true)}
        className={`w-full h-full object-cover ${className}`}
      />
    );
  }

  return (
    <div
      className={`w-full h-full bg-gradient-to-br from-[#EAF6F6] to-[#FAF3E3] dark:from-[#0E262E] dark:to-[#132930] flex flex-col items-center justify-center p-4 text-center gap-2 ${className}`}
    >
      <Package className="w-8 h-8 text-[#0B6E7A] dark:text-[#56C8CE]" aria-hidden="true" />
      <span className="text-xs font-extrabold text-[#084F5A] dark:text-white line-clamp-2">
        {product.titleAr}
      </span>
    </div>
  );
};
