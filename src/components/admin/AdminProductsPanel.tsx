import React, { useMemo, useState } from 'react';
import { Edit2, Plus, RefreshCw, Trash2, Upload, X } from 'lucide-react';
import { deleteDoc, doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { useApp } from '../../contexts/AppContext';
import { BOTTLE_SPECS } from '../../data/bottleSpecs';
import {
  DEFAULT_USAGE_GUIDE,
  OFFICIAL_CATALOG,
  seedCatalogToFirestore,
  STUDIO_IMAGES,
} from '../../data/catalogSeed';
import { db, handleFirestoreError, OperationType } from '../../lib/firebase';
import { CategoryType, GenderType, Product } from '../../types';
import {
  CATEGORY_LABELS,
  compressImageToDataUrl,
  formatVND,
  GENDER_LABELS,
  generateSafeId,
  getTotalStock,
} from '../../utils/format';
import { ProductVisual } from '../ProductVisual';

const EMPTY_FORM: Omit<Product, 'createdAt' | 'updatedAt'> = {
  id: '',
  name: '',
  brand: '',
  gender: 'unisex',
  category: 'nuoc-hoa-unisex',
  description: '',
  scentFamily: '',
  style: '',
  usageGuide: DEFAULT_USAGE_GUIDE,
  topNotes: '',
  middleNotes: '',
  baseNotes: '',
  imageUrl: STUDIO_IMAGES.unisex,
  price10ml: 350000,
  price50ml: 2400000,
  price100ml: 3200000,
  originalPrice100ml: undefined,
  stock10ml: 15,
  stock50ml: 10,
  stock100ml: 10,
  isBestSeller: false,
  isNew: true,
  isLuxury: false,
  isGiftSet: false,
  isOnSale: false,
};

export const AdminProductsPanel: React.FC = () => {
  const { products, showToast } = useApp();
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<CategoryType | 'all'>('all');
  const [editing, setEditing] = useState<Omit<Product, 'createdAt' | 'updatedAt'> | null>(null);
  const [isNewRecord, setIsNewRecord] = useState(false);
  const [saving, setSaving] = useState(false);

  const filtered = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return products.filter((p) => {
      if (categoryFilter !== 'all' && p.category !== categoryFilter) return false;
      if (q && !`${p.name} ${p.brand}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [products, searchTerm, categoryFilter]);

  const handleOpenCreate = () => {
    setIsNewRecord(true);
    setEditing({ ...EMPTY_FORM, id: generateSafeId('perfume') });
  };

  const handleOpenEdit = (p: Product) => {
    setIsNewRecord(false);
    setEditing({
      id: p.id,
      name: p.name,
      brand: p.brand,
      gender: p.gender,
      category: p.category,
      description: p.description,
      scentFamily: p.scentFamily,
      style: p.style,
      usageGuide: p.usageGuide,
      topNotes: p.topNotes,
      middleNotes: p.middleNotes,
      baseNotes: p.baseNotes,
      imageUrl: p.imageUrl,
      price10ml: p.price10ml,
      price50ml: p.price50ml,
      price100ml: p.price100ml,
      originalPrice100ml: p.originalPrice100ml,
      stock10ml: p.stock10ml,
      stock50ml: p.stock50ml,
      stock100ml: p.stock100ml,
      isBestSeller: p.isBestSeller,
      isNew: p.isNew,
      isLuxury: p.isLuxury,
      isGiftSet: p.isGiftSet,
      isOnSale: p.isOnSale,
    });
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !editing) return;
    try {
      const dataUrl = await compressImageToDataUrl(file);
      setEditing({ ...editing, imageUrl: dataUrl });
      showToast('Đã tải và tối ưu ảnh sản phẩm.');
    } catch {
      showToast('Không thể xử lý tệp hình ảnh này.');
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    if (!editing.name.trim() || !editing.brand.trim() || !editing.description.trim()) {
      showToast('Vui lòng điền đầy đủ tên, thương hiệu và mô tả.');
      return;
    }

    setSaving(true);
    const cleanId = editing.id.replace(/[^a-zA-Z0-9_-]/g, '') || generateSafeId('perfume');
    const payload: Record<string, unknown> = {
      id: cleanId,
      name: editing.name.trim().slice(0, 160),
      brand: editing.brand.trim().slice(0, 100),
      gender: editing.gender,
      category: editing.category,
      description: editing.description.trim().slice(0, 2000),
      scentFamily: editing.scentFamily.trim().slice(0, 160),
      style: editing.style.trim().slice(0, 200),
      usageGuide: editing.usageGuide.trim().slice(0, 1000),
      topNotes: editing.topNotes.trim().slice(0, 300),
      middleNotes: editing.middleNotes.trim().slice(0, 300),
      baseNotes: editing.baseNotes.trim().slice(0, 300),
      imageUrl: editing.imageUrl.trim().slice(0, 250000) || STUDIO_IMAGES.unisex,
      price10ml: Math.max(0, Number(editing.price10ml) || 0),
      price50ml: Math.max(0, Number(editing.price50ml) || 0),
      price100ml: Math.max(0, Number(editing.price100ml) || 0),
      stock10ml: Math.max(0, Math.round(Number(editing.stock10ml) || 0)),
      stock50ml: Math.max(0, Math.round(Number(editing.stock50ml) || 0)),
      stock100ml: Math.max(0, Math.round(Number(editing.stock100ml) || 0)),
      isBestSeller: Boolean(editing.isBestSeller),
      isNew: Boolean(editing.isNew),
      isLuxury: Boolean(editing.isLuxury),
      isGiftSet: Boolean(editing.isGiftSet),
      isOnSale: Boolean(editing.isOnSale),
      updatedAt: serverTimestamp(),
    };
    if (typeof editing.originalPrice100ml === 'number' && editing.originalPrice100ml > 0) {
      payload.originalPrice100ml = editing.originalPrice100ml;
    }

    try {
      if (isNewRecord) {
        payload.createdAt = serverTimestamp();
        await setDoc(doc(db, 'products', cleanId), payload);
      } else {
        const existingProd = products.find((p) => p.id === cleanId);
        payload.createdAt = existingProd?.createdAt || serverTimestamp();
        await setDoc(doc(db, 'products', cleanId), payload);
      }
      showToast(isNewRecord ? 'Đã thêm sản phẩm mới.' : 'Đã cập nhật thông tin sản phẩm.');
      setEditing(null);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `products/${cleanId}`);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (p: Product) => {
    try {
      await deleteDoc(doc(db, 'products', p.id));
      showToast(`Đã xóa sản phẩm "${p.name}".`);
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `products/${p.id}`);
    }
  };

  const handleSyncCatalog = async () => {
    const count = await seedCatalogToFirestore(true);
    showToast(`Đã đồng bộ ${count} sản phẩm chính thức vào Firestore.`);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <input
            type="search"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Tìm sản phẩm hoặc thương hiệu..."
            className="w-64 bg-[#FAF8F3] border border-[#D8CEBC] rounded-lg px-3.5 py-2 text-sm focus:outline-none focus:border-[#3D4A35]"
          />
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value as CategoryType | 'all')}
            className="bg-[#FAF8F3] border border-[#D8CEBC] rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-[#3D4A35]"
          >
            <option value="all">Tất cả danh mục</option>
            {Object.entries(CATEGORY_LABELS).map(([k, label]) => (
              <option key={k} value={k}>
                {label}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={() => void handleSyncCatalog()}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#F3EFE6] border border-[#D8CEBC] text-xs font-medium text-[#1F241D] rounded-lg hover:border-[#3D4A35] cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Khôi phục danh mục chuẩn
          </button>
          <button
            type="button"
            onClick={handleOpenCreate}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#3D4A35] text-[#FAF8F3] text-xs font-medium rounded-lg hover:bg-[#303B2A] cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Thêm sản phẩm mới
          </button>
        </div>
      </div>

      <div className="bg-[#FAF8F3] border border-[#E8E1D3] rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-[#F3EFE6] border-b border-[#E8E1D3] text-[11px] uppercase tracking-wider text-[#555D51]">
                <th className="py-3 px-4">Sản phẩm</th>
                <th className="py-3 px-4">Danh mục</th>
                <th className="py-3 px-4 text-right">10ml</th>
                <th className="py-3 px-4 text-right">50ml</th>
                <th className="py-3 px-4 text-right">100ml</th>
                <th className="py-3 px-4 text-right">Tồn kho</th>
                <th className="py-3 px-4 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E8E1D3]">
              {filtered.map((p) => {
                const totalStock = getTotalStock(p);
                const lowStock = p.stock10ml < 5 || p.stock50ml < 5 || p.stock100ml < 5;
                return (
                  <tr key={p.id} className="hover:bg-[#F3EFE6]/50">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <div className="w-11 h-11 rounded-lg overflow-hidden border border-[#E8E1D3] shrink-0">
                          <ProductVisual
                            imageUrl={p.imageUrl}
                            name={p.name}
                            brand={p.brand}
                            gender={p.gender}
                            productId={p.id}
                          />
                        </div>
                        <div>
                          <p className="font-semibold text-[#1F241D]">{p.name}</p>
                          <p className="text-xs text-[#555D51]">
                            {p.brand} · {GENDER_LABELS[p.gender]}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-xs text-[#555D51]">{CATEGORY_LABELS[p.category]}</td>
                    <td className="py-3 px-4 text-right font-mono text-xs tabular-nums">
                      {formatVND(p.price10ml)}
                    </td>
                    <td className="py-3 px-4 text-right font-mono text-xs tabular-nums">
                      {formatVND(p.price50ml)}
                    </td>
                    <td className="py-3 px-4 text-right font-mono text-xs font-semibold tabular-nums">
                      {formatVND(p.price100ml)}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <span
                        className={`font-mono text-xs font-semibold tabular-nums ${
                          lowStock ? 'text-amber-700' : 'text-[#3D4A35]'
                        }`}
                      >
                        {totalStock} ({p.stock10ml}/{p.stock50ml}/{p.stock100ml})
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap space-x-2">
                      <button
                        type="button"
                        onClick={() => handleOpenEdit(p)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium bg-[#EAECE6] text-[#3D4A35] rounded hover:bg-[#D8CEBC] cursor-pointer"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                        Sửa
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleDelete(p)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium bg-rose-50 text-rose-700 rounded hover:bg-rose-100 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Xóa
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Modal */}
      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1F241D]/50 backdrop-blur-[2px]">
          <form
            onSubmit={handleSave}
            className="bg-[#FAF8F3] border border-[#E8E1D3] rounded-2xl max-w-3xl w-full p-6 space-y-5 shadow-2xl max-h-[92vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between pb-3 border-b border-[#E8E1D3]">
              <h3 className="font-display text-2xl font-semibold text-[#1F241D]">
                {isNewRecord ? 'Thêm sản phẩm nước hoa mới' : `Chỉnh sửa: ${editing.name}`}
              </h3>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="p-2 text-[#555D51] hover:text-[#1F241D] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#555D51] mb-1">Tên sản phẩm *</label>
                <input
                  type="text"
                  required
                  value={editing.name}
                  onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                  className="w-full bg-[#F3EFE6] border border-[#D8CEBC] rounded-lg px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#555D51] mb-1">Thương hiệu *</label>
                <input
                  type="text"
                  required
                  value={editing.brand}
                  onChange={(e) => setEditing({ ...editing, brand: e.target.value })}
                  className="w-full bg-[#F3EFE6] border border-[#D8CEBC] rounded-lg px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#555D51] mb-1">Giới tính</label>
                <select
                  value={editing.gender}
                  onChange={(e) => setEditing({ ...editing, gender: e.target.value as GenderType })}
                  className="w-full bg-[#F3EFE6] border border-[#D8CEBC] rounded-lg px-3 py-2 text-sm"
                >
                  <option value="nam">Nam</option>
                  <option value="nu">Nữ</option>
                  <option value="unisex">Unisex</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#555D51] mb-1">Danh mục</label>
                <select
                  value={editing.category}
                  onChange={(e) =>
                    setEditing({ ...editing, category: e.target.value as CategoryType })
                  }
                  className="w-full bg-[#F3EFE6] border border-[#D8CEBC] rounded-lg px-3 py-2 text-sm"
                >
                  {Object.entries(CATEGORY_LABELS).map(([k, label]) => (
                    <option key={k} value={k}>
                      {label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Prices & Stock */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-[#F3EFE6] p-4 rounded-xl border border-[#E8E1D3]">
              <div>
                <label className="block text-[11px] text-[#555D51] mb-1">Giá 10ml (₫)</label>
                <input
                  type="number"
                  min={0}
                  value={editing.price10ml}
                  onChange={(e) => setEditing({ ...editing, price10ml: Number(e.target.value) })}
                  className="w-full bg-[#FAF8F3] border border-[#D8CEBC] rounded px-2.5 py-1.5 text-sm font-mono tabular-nums"
                />
              </div>
              <div>
                <label className="block text-[11px] text-[#555D51] mb-1">Giá 50ml (₫)</label>
                <input
                  type="number"
                  min={0}
                  value={editing.price50ml}
                  onChange={(e) => setEditing({ ...editing, price50ml: Number(e.target.value) })}
                  className="w-full bg-[#FAF8F3] border border-[#D8CEBC] rounded px-2.5 py-1.5 text-sm font-mono tabular-nums"
                />
              </div>
              <div>
                <label className="block text-[11px] text-[#555D51] mb-1">Giá 100ml (₫)</label>
                <input
                  type="number"
                  min={0}
                  value={editing.price100ml}
                  onChange={(e) => setEditing({ ...editing, price100ml: Number(e.target.value) })}
                  className="w-full bg-[#FAF8F3] border border-[#D8CEBC] rounded px-2.5 py-1.5 text-sm font-mono tabular-nums"
                />
              </div>
              <div>
                <label className="block text-[11px] text-[#555D51] mb-1">Giá gốc 100ml (nếu KM)</label>
                <input
                  type="number"
                  min={0}
                  value={editing.originalPrice100ml || ''}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      originalPrice100ml: e.target.value ? Number(e.target.value) : undefined,
                    })
                  }
                  className="w-full bg-[#FAF8F3] border border-[#D8CEBC] rounded px-2.5 py-1.5 text-sm font-mono tabular-nums"
                />
              </div>

              <div>
                <label className="block text-[11px] text-[#555D51] mb-1">Tồn kho 10ml</label>
                <input
                  type="number"
                  min={0}
                  value={editing.stock10ml}
                  onChange={(e) => setEditing({ ...editing, stock10ml: Number(e.target.value) })}
                  className="w-full bg-[#FAF8F3] border border-[#D8CEBC] rounded px-2.5 py-1.5 text-sm font-mono tabular-nums"
                />
              </div>
              <div>
                <label className="block text-[11px] text-[#555D51] mb-1">Tồn kho 50ml</label>
                <input
                  type="number"
                  min={0}
                  value={editing.stock50ml}
                  onChange={(e) => setEditing({ ...editing, stock50ml: Number(e.target.value) })}
                  className="w-full bg-[#FAF8F3] border border-[#D8CEBC] rounded px-2.5 py-1.5 text-sm font-mono tabular-nums"
                />
              </div>
              <div>
                <label className="block text-[11px] text-[#555D51] mb-1">Tồn kho 100ml</label>
                <input
                  type="number"
                  min={0}
                  value={editing.stock100ml}
                  onChange={(e) => setEditing({ ...editing, stock100ml: Number(e.target.value) })}
                  className="w-full bg-[#FAF8F3] border border-[#D8CEBC] rounded px-2.5 py-1.5 text-sm font-mono tabular-nums"
                />
              </div>
            </div>

            {/* Image Upload / Selection */}
            <div className="space-y-2">
              <label className="block text-xs font-medium text-[#555D51]">
                Hình ảnh sản phẩm (tải ảnh từ máy hoặc chọn ảnh studio / URL)
              </label>
              <div className="flex flex-wrap items-center gap-3">
                <div className="w-14 h-14 rounded-lg overflow-hidden border border-[#E8E1D3] shrink-0 bg-[#F3EFE6]">
                  <ProductVisual
                    imageUrl={editing.imageUrl}
                    name={editing.name || 'MQ Perfume'}
                    brand={editing.brand || 'MQ'}
                    gender={editing.gender}
                    productId={editing.id}
                  />
                </div>
                <label className="inline-flex items-center gap-2 px-4 py-2 bg-[#EAECE6] text-[#3D4A35] text-xs font-medium rounded-lg cursor-pointer hover:bg-[#D8CEBC]">
                  <Upload className="w-4 h-4" />
                  Tải hình ảnh lên
                  <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                </label>
                <select
                  value=""
                  onChange={(e) => {
                    if (e.target.value) setEditing({ ...editing, imageUrl: e.target.value });
                  }}
                  className="bg-[#F3EFE6] border border-[#D8CEBC] rounded-lg px-3 py-2 text-xs"
                >
                  <option value="">Chọn ảnh sản phẩm chính hãng hoặc studio...</option>
                  <optgroup label="Ảnh chính hãng từ PDF">
                    {OFFICIAL_CATALOG.filter((item) => item.imageUrl.includes('/perfumes/')).map((item) => (
                      <option key={item.id} value={item.imageUrl}>
                        {item.brand} – {item.name}
                      </option>
                    ))}
                  </optgroup>
                  <optgroup label="Ảnh Studio chung">
                    <option value={STUDIO_IMAGES.mens}>Studio Nước hoa Nam</option>
                    <option value={STUDIO_IMAGES.womens}>Studio Nước hoa Nữ</option>
                    <option value={STUDIO_IMAGES.unisex}>Studio Nước hoa Unisex</option>
                    <option value={STUDIO_IMAGES.gift}>Studio Set Quà Tặng</option>
                  </optgroup>
                  <optgroup label="Thiết kế chai minh họa">
                    {Object.values(BOTTLE_SPECS).map((spec) => (
                      <option key={spec.id} value={`bottle://${spec.id}`}>
                        {spec.brandText} – {spec.titleLines.join(' ')}
                      </option>
                    ))}
                  </optgroup>
                </select>
                <input
                  type="text"
                  value={editing.imageUrl.startsWith('data:') ? '[Đã tải ảnh từ máy]' : editing.imageUrl}
                  onChange={(e) => setEditing({ ...editing, imageUrl: e.target.value })}
                  placeholder="Hoặc dán đường dẫn https://..."
                  className="flex-1 min-w-[180px] bg-[#F3EFE6] border border-[#D8CEBC] rounded-lg px-3 py-2 text-xs"
                />
              </div>
            </div>

            {/* Scent Notes & Description */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#555D51] mb-1">Nhóm hương</label>
                <input
                  type="text"
                  value={editing.scentFamily}
                  onChange={(e) => setEditing({ ...editing, scentFamily: e.target.value })}
                  className="w-full bg-[#F3EFE6] border border-[#D8CEBC] rounded-lg px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#555D51] mb-1">Phong cách</label>
                <input
                  type="text"
                  value={editing.style}
                  onChange={(e) => setEditing({ ...editing, style: e.target.value })}
                  className="w-full bg-[#F3EFE6] border border-[#D8CEBC] rounded-lg px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-medium text-[#555D51] mb-1">Hương đầu</label>
                <input
                  type="text"
                  value={editing.topNotes}
                  onChange={(e) => setEditing({ ...editing, topNotes: e.target.value })}
                  className="w-full bg-[#F3EFE6] border border-[#D8CEBC] rounded-lg px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#555D51] mb-1">Hương giữa</label>
                <input
                  type="text"
                  value={editing.middleNotes}
                  onChange={(e) => setEditing({ ...editing, middleNotes: e.target.value })}
                  className="w-full bg-[#F3EFE6] border border-[#D8CEBC] rounded-lg px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#555D51] mb-1">Hương cuối</label>
                <input
                  type="text"
                  value={editing.baseNotes}
                  onChange={(e) => setEditing({ ...editing, baseNotes: e.target.value })}
                  className="w-full bg-[#F3EFE6] border border-[#D8CEBC] rounded-lg px-3 py-2 text-xs"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#555D51] mb-1">Mô tả mùi hương *</label>
              <textarea
                rows={3}
                required
                value={editing.description}
                onChange={(e) => setEditing({ ...editing, description: e.target.value })}
                className="w-full bg-[#F3EFE6] border border-[#D8CEBC] rounded-lg px-3 py-2 text-sm"
              />
            </div>

            <div className="flex flex-wrap gap-4 text-xs">
              {(
                [
                  ['isBestSeller', 'Bán chạy'],
                  ['isNew', 'Mới về'],
                  ['isOnSale', 'Đang ưu đãi'],
                  ['isLuxury', 'Cao cấp'],
                  ['isGiftSet', 'Set quà tặng'],
                ] as const
              ).map(([field, label]) => (
                <label key={field} className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(editing[field])}
                    onChange={(e) => setEditing({ ...editing, [field]: e.target.checked })}
                    className="accent-[#3D4A35]"
                  />
                  <span>{label}</span>
                </label>
              ))}
            </div>

            <div className="flex justify-end gap-3 pt-3 border-t border-[#E8E1D3]">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="px-5 py-2.5 bg-[#F3EFE6] border border-[#D8CEBC] text-sm font-medium rounded-lg cursor-pointer"
              >
                Hủy
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-6 py-2.5 bg-[#3D4A35] text-[#FAF8F3] text-sm font-medium rounded-lg hover:bg-[#303B2A] disabled:opacity-50 cursor-pointer"
              >
                {saving ? 'Đang lưu...' : 'Lưu sản phẩm'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
