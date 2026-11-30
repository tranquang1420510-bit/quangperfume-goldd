import React, { useMemo, useState } from 'react';
import { SlidersHorizontal, X } from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import { CategoryType, GenderType, Product, VolumeMl } from '../types';
import { CATEGORY_LABELS, GENDER_LABELS, getProductPrice } from '../utils/format';
import { ProductCard } from './ProductCard';

interface CatalogViewProps {
  genderFilter: GenderType | 'all';
  categoryFilter: CategoryType | 'all';
  onlySale: boolean;
  searchQuery: string;
  onChangeFilters: (next: {
    gender: GenderType | 'all';
    category: CategoryType | 'all';
    onlySale: boolean;
    search: string;
  }) => void;
  onSelectProduct: (product: Product) => void;
}

type SortOption = 'featured' | 'bestseller' | 'price_asc' | 'price_desc' | 'newest';
type PriceRangeOption = 'all' | 'under_500k' | '500k_2500k' | '2500k_5000k' | 'over_5000k';

export const CatalogView: React.FC<CatalogViewProps> = ({
  genderFilter,
  categoryFilter,
  onlySale,
  searchQuery,
  onChangeFilters,
  onSelectProduct,
}) => {
  const { products, orders } = useApp();
  const [brandFilter, setBrandFilter] = useState<string>('all');
  const [volumeFilter, setVolumeFilter] = useState<VolumeMl | 'all'>('all');
  const [priceRange, setPriceRange] = useState<PriceRangeOption>('all');
  const [sortBy, setSortBy] = useState<SortOption>('featured');

  const brands = useMemo(() => {
    const set = new Set(products.map((p) => p.brand));
    return Array.from(set).sort();
  }, [products]);

  // Compute real sold quantity per product from non-cancelled real orders
  const realSoldMap = useMemo(() => {
    const map: Record<string, number> = {};
    for (const ord of orders) {
      if (ord.isSampleData || ord.status === 'da_huy') continue;
      for (const item of ord.items) {
        map[item.productId] = (map[item.productId] || 0) + item.quantity;
      }
    }
    return map;
  }, [orders]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const checkVolume: VolumeMl = volumeFilter === 'all' ? 100 : volumeFilter;

    const list = products.filter((p) => {
      if (genderFilter !== 'all' && p.gender !== genderFilter) return false;
      if (categoryFilter === 'nuoc-hoa-cao-cap' && !p.isLuxury && p.category !== 'nuoc-hoa-cao-cap') {
        return false;
      }
      if (categoryFilter === 'set-qua-tang' && !p.isGiftSet && p.category !== 'set-qua-tang') {
        return false;
      }
      if (
        categoryFilter !== 'all' &&
        categoryFilter !== 'nuoc-hoa-cao-cap' &&
        categoryFilter !== 'set-qua-tang' &&
        p.category !== categoryFilter
      ) {
        return false;
      }
      if (onlySale && !p.isOnSale) return false;
      if (brandFilter !== 'all' && p.brand !== brandFilter) return false;

      if (q) {
        const hay = `${p.name} ${p.brand} ${p.scentFamily} ${p.description}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }

      const refPrice = getProductPrice(p, checkVolume);
      if (priceRange === 'under_500k' && refPrice >= 500000) return false;
      if (priceRange === '500k_2500k' && (refPrice < 500000 || refPrice > 2500000)) return false;
      if (priceRange === '2500k_5000k' && (refPrice < 2500000 || refPrice > 5000000)) return false;
      if (priceRange === 'over_5000k' && refPrice <= 5000000) return false;

      return true;
    });

    const sorted = [...list];
    if (sortBy === 'price_asc') {
      sorted.sort((a, b) => getProductPrice(a, checkVolume) - getProductPrice(b, checkVolume));
    } else if (sortBy === 'price_desc') {
      sorted.sort((a, b) => getProductPrice(b, checkVolume) - getProductPrice(a, checkVolume));
    } else if (sortBy === 'newest') {
      sorted.sort((a, b) => Number(b.isNew) - Number(a.isNew));
    } else if (sortBy === 'bestseller') {
      sorted.sort((a, b) => {
        const diff = (realSoldMap[b.id] || 0) - (realSoldMap[a.id] || 0);
        if (diff !== 0) return diff;
        return Number(b.isBestSeller) - Number(a.isBestSeller);
      });
    }
    return sorted;
  }, [
    products,
    genderFilter,
    categoryFilter,
    onlySale,
    brandFilter,
    volumeFilter,
    priceRange,
    searchQuery,
    sortBy,
    realSoldMap,
  ]);

  const pageTitle = onlySale
    ? 'Ưu đãi đặc biệt'
    : categoryFilter !== 'all'
      ? CATEGORY_LABELS[categoryFilter]
      : genderFilter !== 'all'
        ? GENDER_LABELS[genderFilter]
        : 'Tất cả sản phẩm nước hoa';

  const resetAllFilters = () => {
    setBrandFilter('all');
    setVolumeFilter('all');
    setPriceRange('all');
    setSortBy('featured');
    onChangeFilters({ gender: 'all', category: 'all', onlySale: false, search: '' });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      <div className="border-b border-[#E8E1D3] pb-6 mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.18em] text-[#5E6E52] font-medium">
            Bộ sưu tập MQ Perfume
          </p>
          <h1 className="font-display text-3xl sm:text-5xl font-semibold text-[#1F241D] mt-1">
            {pageTitle}
          </h1>
          {searchQuery && (
            <p className="text-sm text-[#555D51] mt-2">
              Kết quả tìm kiếm cho: <span className="font-semibold text-[#1F241D]">“{searchQuery}”</span>
            </p>
          )}
        </div>
        <p className="text-sm text-[#555D51] tabular-nums">
          Hiển thị <span className="font-semibold text-[#1F241D]">{filteredProducts.length}</span> sản phẩm
        </p>
      </div>

      {/* Category & Gender Quick Tabs */}
      <div className="flex flex-wrap items-center gap-2 mb-6">
        <button
          type="button"
          onClick={() =>
            onChangeFilters({ gender: 'all', category: 'all', onlySale: false, search: searchQuery })
          }
          className={`px-4 py-2 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
            genderFilter === 'all' && categoryFilter === 'all' && !onlySale
              ? 'bg-[#3D4A35] text-[#FAF8F3] border-[#3D4A35]'
              : 'bg-[#F3EFE6] text-[#1F241D] border-[#E8E1D3] hover:border-[#3D4A35]'
          }`}
        >
          Tất cả
        </button>
        {(['nam', 'nu', 'unisex'] as GenderType[]).map((g) => (
          <button
            key={g}
            type="button"
            onClick={() =>
              onChangeFilters({ gender: g, category: 'all', onlySale: false, search: searchQuery })
            }
            className={`px-4 py-2 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
              genderFilter === g
                ? 'bg-[#3D4A35] text-[#FAF8F3] border-[#3D4A35]'
                : 'bg-[#F3EFE6] text-[#1F241D] border-[#E8E1D3] hover:border-[#3D4A35]'
            }`}
          >
            {GENDER_LABELS[g]}
          </button>
        ))}
        <button
          type="button"
          onClick={() =>
            onChangeFilters({
              gender: 'all',
              category: 'nuoc-hoa-cao-cap',
              onlySale: false,
              search: searchQuery,
            })
          }
          className={`px-4 py-2 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
            categoryFilter === 'nuoc-hoa-cao-cap'
              ? 'bg-[#3D4A35] text-[#FAF8F3] border-[#3D4A35]'
              : 'bg-[#F3EFE6] text-[#1F241D] border-[#E8E1D3] hover:border-[#3D4A35]'
          }`}
        >
          Nước hoa cao cấp
        </button>
        <button
          type="button"
          onClick={() =>
            onChangeFilters({
              gender: 'all',
              category: 'set-qua-tang',
              onlySale: false,
              search: searchQuery,
            })
          }
          className={`px-4 py-2 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
            categoryFilter === 'set-qua-tang'
              ? 'bg-[#3D4A35] text-[#FAF8F3] border-[#3D4A35]'
              : 'bg-[#F3EFE6] text-[#1F241D] border-[#E8E1D3] hover:border-[#3D4A35]'
          }`}
        >
          Set quà tặng
        </button>
      </div>

      {/* Filter & Sort Toolbar */}
      <div className="bg-[#F3EFE6] border border-[#E8E1D3] rounded-xl p-4 mb-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-center">
        <div>
          <label className="block text-[11px] uppercase tracking-wider text-[#555D51] mb-1">
            Thương hiệu
          </label>
          <select
            value={brandFilter}
            onChange={(e) => setBrandFilter(e.target.value)}
            className="w-full bg-[#FAF8F3] border border-[#D8CEBC] rounded-lg px-3 py-2 text-sm text-[#1F241D] focus:outline-none focus:border-[#3D4A35]"
          >
            <option value="all">Tất cả thương hiệu</option>
            {brands.map((b) => (
              <option key={b} value={b}>
                {b}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-[11px] uppercase tracking-wider text-[#555D51] mb-1">
            Dung tích tham chiếu
          </label>
          <select
            value={volumeFilter}
            onChange={(e) =>
              setVolumeFilter(e.target.value === 'all' ? 'all' : (Number(e.target.value) as VolumeMl))
            }
            className="w-full bg-[#FAF8F3] border border-[#D8CEBC] rounded-lg px-3 py-2 text-sm text-[#1F241D] focus:outline-none focus:border-[#3D4A35]"
          >
            <option value="all">Đủ 10ml · 50ml · 100ml</option>
            <option value="10">Chiết 10ml</option>
            <option value="50">Chai 50ml</option>
            <option value="100">Chai 100ml</option>
          </select>
        </div>

        <div>
          <label className="block text-[11px] uppercase tracking-wider text-[#555D51] mb-1">
            Khoảng giá
          </label>
          <select
            value={priceRange}
            onChange={(e) => setPriceRange(e.target.value as PriceRangeOption)}
            className="w-full bg-[#FAF8F3] border border-[#D8CEBC] rounded-lg px-3 py-2 text-sm text-[#1F241D] focus:outline-none focus:border-[#3D4A35]"
          >
            <option value="all">Tất cả mức giá</option>
            <option value="under_500k">Dưới 500.000₫</option>
            <option value="500k_2500k">500.000₫ – 2.500.000₫</option>
            <option value="2500k_5000k">2.500.000₫ – 5.000.000₫</option>
            <option value="over_5000k">Trên 5.000.000₫</option>
          </select>
        </div>

        <div>
          <label className="block text-[11px] uppercase tracking-wider text-[#555D51] mb-1">
            Sắp xếp theo
          </label>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortOption)}
            className="w-full bg-[#FAF8F3] border border-[#D8CEBC] rounded-lg px-3 py-2 text-sm text-[#1F241D] focus:outline-none focus:border-[#3D4A35]"
          >
            <option value="featured">Nổi bật</option>
            <option value="bestseller">Sản phẩm bán chạy</option>
            <option value="price_asc">Giá: Thấp đến Cao</option>
            <option value="price_desc">Giá: Cao đến Thấp</option>
            <option value="newest">Mới nhất</option>
          </select>
        </div>

        <div className="flex items-end h-full">
          <button
            type="button"
            onClick={resetAllFilters}
            className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2 bg-[#FAF8F3] border border-[#D8CEBC] text-xs font-medium text-[#1F241D] rounded-lg hover:border-[#3D4A35] transition-colors cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
            Đặt lại bộ lọc
          </button>
        </div>
      </div>

      {/* Product Grid */}
      {filteredProducts.length === 0 ? (
        <div className="bg-[#F3EFE6] border border-[#E8E1D3] rounded-2xl p-12 text-center">
          <SlidersHorizontal className="w-8 h-8 text-[#7B8376] mx-auto mb-3" />
          <h2 className="font-display text-2xl font-semibold text-[#1F241D]">
            Không tìm thấy sản phẩm phù hợp
          </h2>
          <p className="text-sm text-[#555D51] mt-2 mb-6">
            Hãy thử điều chỉnh khoảng giá, thương hiệu hoặc từ khóa tìm kiếm khác.
          </p>
          <button
            type="button"
            onClick={resetAllFilters}
            className="px-5 py-2.5 bg-[#3D4A35] text-[#FAF8F3] text-sm font-medium rounded-lg hover:bg-[#303B2A] transition-colors cursor-pointer"
          >
            Xem tất cả sản phẩm
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
          {filteredProducts.map((product) => (
            <ProductCard key={product.id} product={product} onSelect={onSelectProduct} />
          ))}
        </div>
      )}
    </div>
  );
};
