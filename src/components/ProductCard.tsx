import React, { useState } from 'react';
import { ShoppingBag } from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import { Product, VolumeMl } from '../types';
import { formatVND, GENDER_LABELS, getProductPrice, getProductStock } from '../utils/format';
import { ProductVisual } from './ProductVisual';

interface ProductCardProps {
  product: Product;
  onSelect: (product: Product) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product, onSelect }) => {
  const { addToCart } = useApp();
  const [selectedVol, setSelectedVol] = useState<VolumeMl>(100);

  const currentPrice = getProductPrice(product, selectedVol);
  const stock = getProductStock(product, selectedVol);
  const showOriginal =
    selectedVol === 100 &&
    typeof product.originalPrice100ml === 'number' &&
    product.originalPrice100ml > product.price100ml;

  const kickerText = product.isOnSale
    ? 'Ưu đãi đặc biệt'
    : product.isBestSeller
      ? 'Bán chạy'
      : product.isNew
        ? 'Mới về'
        : GENDER_LABELS[product.gender];

  return (
    <article className="group bg-[#F3EFE6] border border-[#E8E1D3] rounded-xl overflow-hidden flex flex-col transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
      <button
        type="button"
        onClick={() => onSelect(product)}
        className="relative aspect-[4/3] w-full overflow-hidden bg-[#E8E1D3] text-left cursor-pointer"
      >
        <ProductVisual
          imageUrl={product.imageUrl}
          name={product.name}
          brand={product.brand}
          gender={product.gender}
          productId={product.id}
          selectedVolume={selectedVol}
          className="transition-transform duration-300 group-hover:scale-[1.03]"
        />
      </button>

      <div className="p-5 flex-1 flex flex-col">
        <div className="flex items-center justify-between gap-2 text-xs text-[#555D51] mb-1.5">
          <span className="uppercase tracking-wider font-medium truncate">{product.brand}</span>
          <span aria-hidden="true">·</span>
          <span className="text-[#5E6E52] font-medium whitespace-nowrap shrink-0">{kickerText}</span>
        </div>

        <button
          type="button"
          onClick={() => onSelect(product)}
          className="text-left font-sans text-base font-semibold text-[#1F241D] hover:text-[#3D4A35] transition-colors line-clamp-1 cursor-pointer"
        >
          {product.name}
        </button>

        <p className="text-xs text-[#555D51] mt-1 line-clamp-1">{product.scentFamily}</p>

        {/* Interactive Volume Selector (100ml, 50ml, 10ml) */}
        <div className="mt-4 flex items-center gap-1 p-1 bg-[#FAF8F3] border border-[#E8E1D3] rounded-lg">
          {([100, 50, 10] as VolumeMl[]).map((vol) => (
            <button
              key={vol}
              type="button"
              onClick={() => setSelectedVol(vol)}
              className={`flex-1 py-1 text-xs font-medium rounded-md transition-colors tabular-nums cursor-pointer ${
                selectedVol === vol
                  ? 'bg-[#3D4A35] text-[#FAF8F3]'
                  : 'text-[#555D51] hover:text-[#1F241D]'
              }`}
            >
              {vol}ml
            </button>
          ))}
        </div>

        {/* All 3 volumes price overview */}
        <div className="mt-2.5 grid grid-cols-3 gap-1 pt-2 border-t border-[#E8E1D3]/70 text-center">
          <div className="px-0.5">
            <span className="block text-[10px] text-[#7B8376]">100ml</span>
            <span className="block text-[11px] font-medium text-[#1F241D] font-mono tabular-nums truncate">
              {formatVND(product.price100ml)}
            </span>
          </div>
          <div className="px-0.5 border-x border-[#E8E1D3]/70">
            <span className="block text-[10px] text-[#7B8376]">50ml</span>
            <span className="block text-[11px] font-medium text-[#1F241D] font-mono tabular-nums truncate">
              {formatVND(product.price50ml)}
            </span>
          </div>
          <div className="px-0.5">
            <span className="block text-[10px] text-[#7B8376]">10ml</span>
            <span className="block text-[11px] font-medium text-[#1F241D] font-mono tabular-nums truncate">
              {formatVND(product.price10ml)}
            </span>
          </div>
        </div>

        <div className="mt-3 pt-3 border-t border-[#E8E1D3] flex items-center justify-between gap-3">
          <div>
            <p className="text-[15px] font-semibold text-[#1F241D] tabular-nums">
              {formatVND(currentPrice)}
            </p>
            {showOriginal && product.originalPrice100ml && (
              <p className="text-xs text-[#7B8376] line-through tabular-nums">
                {formatVND(product.originalPrice100ml)}
              </p>
            )}
          </div>

          <button
            type="button"
            disabled={stock <= 0}
            onClick={() => void addToCart(product, selectedVol, 1)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#3D4A35] text-[#FAF8F3] text-xs font-medium rounded-lg hover:bg-[#303B2A] disabled:opacity-50 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            {stock > 0 ? 'Thêm giỏ' : 'Hết hàng'}
          </button>
        </div>
      </div>
    </article>
  );
};
