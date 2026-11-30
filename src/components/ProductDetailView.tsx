import React, { useMemo, useState } from 'react';
import { ArrowLeft, Check, Minus, Plus, ShieldCheck, ShoppingBag, Star } from 'lucide-react';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { useApp } from '../contexts/AppContext';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { Product, VolumeMl } from '../types';
import {
  CATEGORY_LABELS,
  formatDateVN,
  formatVND,
  GENDER_LABELS,
  getProductPrice,
  getProductStock,
} from '../utils/format';
import { ProductCard } from './ProductCard';
import { ProductVisual } from './ProductVisual';

interface ProductDetailViewProps {
  product: Product;
  onBack: () => void;
  onSelectProduct: (product: Product) => void;
  onBuyNow: () => void;
}

export const ProductDetailView: React.FC<ProductDetailViewProps> = ({
  product,
  onBack,
  onSelectProduct,
  onBuyNow,
}) => {
  const { products, reviews, addToCart, user, signInWithGoogle, showToast } = useApp();
  const [selectedVol, setSelectedVol] = useState<VolumeMl>(100);
  const [quantity, setQuantity] = useState(1);

  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  const price = getProductPrice(product, selectedVol);
  const stock = getProductStock(product, selectedVol);
  const showPromo =
    selectedVol === 100 &&
    typeof product.originalPrice100ml === 'number' &&
    product.originalPrice100ml > product.price100ml;

  const productReviews = useMemo(
    () => reviews.filter((r) => r.productId === product.id),
    [reviews, product.id]
  );

  const relatedProducts = useMemo(
    () =>
      products
        .filter((p) => p.id !== product.id && (p.gender === product.gender || p.brand === product.brand))
        .slice(0, 3),
    [products, product]
  );

  const handleBuyNow = async () => {
    await addToCart(product, selectedVol, quantity);
    onBuyNow();
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !user.emailVerified) {
      await signInWithGoogle();
      return;
    }
    const cleanComment = reviewComment.trim();
    if (cleanComment.length < 3) {
      showToast('Vui lòng nhập nhận xét tối thiểu 3 ký tự.');
      return;
    }
    setSubmittingReview(true);
    try {
      await addDoc(collection(db, 'reviews'), {
        productId: product.id,
        userId: user.uid,
        userName: (user.displayName || 'Khách hàng MQ').slice(0, 120),
        rating: reviewRating,
        comment: cleanComment.slice(0, 1000),
        createdAt: serverTimestamp(),
      });
      setReviewComment('');
      setReviewRating(5);
      showToast('Cảm ơn bạn đã gửi đánh giá sản phẩm.');
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'reviews');
    } finally {
      setSubmittingReview(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-2 text-sm text-[#555D51] hover:text-[#1F241D] mb-8 cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        Quay lại danh sách sản phẩm
      </button>

      {/* Main Contiguous Purchase Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
        {/* Left Sticky Visual */}
        <div className="lg:col-span-6 lg:sticky lg:top-24">
          <div className="aspect-[4/3] rounded-2xl overflow-hidden bg-[#F3EFE6] border border-[#E8E1D3]">
            <ProductVisual
              imageUrl={product.imageUrl}
              name={product.name}
              brand={product.brand}
              gender={product.gender}
              productId={product.id}
              selectedVolume={selectedVol}
            />
          </div>
        </div>

        {/* Right Purchase Module */}
        <div className="lg:col-span-6 space-y-6">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#555D51]">
              <span className="uppercase tracking-widest font-semibold text-[#5E6E52]">
                {product.brand}
              </span>
              <span aria-hidden="true">·</span>
              <span>{GENDER_LABELS[product.gender]}</span>
              <span aria-hidden="true">·</span>
              <span>{CATEGORY_LABELS[product.category]}</span>
            </div>

            <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-semibold text-[#1F241D] mt-2">
              {product.name}
            </h1>

            <div className="flex items-center gap-3 mt-3 text-sm text-[#555D51]">
              <div className="flex items-center gap-1 text-[#C5A46D]">
                <Star className="w-4 h-4 fill-current" />
                <span className="font-semibold text-[#1F241D] tabular-nums">
                  {productReviews.length > 0
                    ? (
                        productReviews.reduce((s, r) => s + r.rating, 0) / productReviews.length
                      ).toFixed(1)
                    : '5.0'}
                </span>
              </div>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">{productReviews.length} đánh giá</span>
              <span aria-hidden="true">·</span>
              <span className={stock > 0 ? 'text-[#3D4A35] font-medium' : 'text-rose-700 font-medium'}>
                {stock > 0 ? `Còn ${stock} sản phẩm` : 'Tạm hết dung tích này'}
              </span>
            </div>
          </div>

          <div className="p-5 bg-[#F3EFE6] border border-[#E8E1D3] rounded-xl space-y-5">
            <div className="flex items-baseline gap-3">
              <span className="text-3xl font-semibold text-[#1F241D] tabular-nums">
                {formatVND(price)}
              </span>
              {showPromo && product.originalPrice100ml && (
                <span className="text-base text-[#7B8376] line-through tabular-nums">
                  {formatVND(product.originalPrice100ml)}
                </span>
              )}
            </div>

            {/* Volume Selector */}
            <div>
              <p className="text-xs uppercase tracking-wider text-[#555D51] font-medium mb-2">
                Chọn dung tích (100ml · 50ml · 10ml)
              </p>
              <div className="grid grid-cols-3 gap-2.5">
                {([100, 50, 10] as VolumeMl[]).map((vol) => {
                  const vPrice = getProductPrice(product, vol);
                  const vStock = getProductStock(product, vol);
                  const active = selectedVol === vol;
                  return (
                    <button
                      key={vol}
                      type="button"
                      onClick={() => {
                        setSelectedVol(vol);
                        setQuantity(1);
                      }}
                      className={`p-3 rounded-lg border text-left transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#3D4A35] text-[#FAF8F3] border-[#3D4A35]'
                          : 'bg-[#FAF8F3] text-[#1F241D] border-[#D8CEBC] hover:border-[#3D4A35]'
                      }`}
                    >
                      <p className="text-sm font-semibold tabular-nums">
                        {vol === 10 ? '10ml (Chiết)' : vol === 50 ? '50ml' : '100ml'}
                      </p>
                      <p
                        className={`text-xs mt-0.5 tabular-nums ${
                          active ? 'text-[#E8E1D3]' : 'text-[#555D51]'
                        }`}
                      >
                        {formatVND(vPrice)}
                      </p>
                      {vStock <= 0 && (
                        <p className="text-[11px] text-rose-400 mt-0.5">Hết hàng</p>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Quantity & CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="inline-flex items-center justify-between border border-[#D8CEBC] bg-[#FAF8F3] rounded-lg px-2 py-1.5 sm:w-32">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Giảm số lượng"
                  className="p-1.5 hover:bg-[#F3EFE6] rounded cursor-pointer"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="text-sm font-semibold tabular-nums">{quantity}</span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(Math.max(1, stock), q + 1))}
                  aria-label="Tăng số lượng"
                  className="p-1.5 hover:bg-[#F3EFE6] rounded cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              <button
                type="button"
                disabled={stock <= 0}
                onClick={() => void addToCart(product, selectedVol, quantity)}
                className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 border border-[#3D4A35] text-[#3D4A35] bg-[#FAF8F3] text-sm font-semibold rounded-lg hover:bg-[#EAECE6] disabled:opacity-50 transition-colors cursor-pointer"
              >
                <ShoppingBag className="w-4 h-4" />
                Thêm vào giỏ hàng
              </button>

              <button
                type="button"
                disabled={stock <= 0}
                onClick={() => void handleBuyNow()}
                className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 bg-[#3D4A35] text-[#FAF8F3] text-sm font-semibold rounded-lg hover:bg-[#303B2A] disabled:opacity-50 transition-colors cursor-pointer"
              >
                Mua ngay
              </button>
            </div>

            <div className="pt-3 border-t border-[#E8E1D3] flex flex-wrap gap-4 text-xs text-[#555D51]">
              <span className="inline-flex items-center gap-1.5">
                <Check className="w-3.5 h-3.5 text-[#3D4A35]" /> Chính hãng 100%
              </span>
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-[#3D4A35]" /> Bảo hành mùi hương đến giọt cuối cùng
              </span>
            </div>
          </div>

          {/* Scent Details */}
          <div className="space-y-5 pt-2">
            <div>
              <h2 className="font-display text-2xl font-semibold text-[#1F241D]">Mô tả mùi hương</h2>
              <p className="text-sm text-[#555D51] leading-relaxed mt-2">{product.description}</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-[#E8E1D3]">
              <div>
                <p className="text-xs uppercase tracking-wider text-[#5E6E52] font-medium">Nhóm hương</p>
                <p className="text-sm text-[#1F241D] font-medium mt-1">{product.scentFamily}</p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-wider text-[#5E6E52] font-medium">Phong cách</p>
                <p className="text-sm text-[#1F241D] font-medium mt-1">{product.style}</p>
              </div>
            </div>

            {/* 3-Layer Fragrance Pyramid */}
            <div className="bg-[#F3EFE6] border border-[#E8E1D3] rounded-xl p-5 space-y-3">
              <p className="text-xs uppercase tracking-wider text-[#5E6E52] font-semibold">
                Tầng hương đặc trưng
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
                <div>
                  <p className="text-xs text-[#555D51]">Hương đầu</p>
                  <p className="font-medium text-[#1F241D] mt-0.5">{product.topNotes}</p>
                </div>
                <div>
                  <p className="text-xs text-[#555D51]">Hương giữa</p>
                  <p className="font-medium text-[#1F241D] mt-0.5">{product.middleNotes}</p>
                </div>
                <div>
                  <p className="text-xs text-[#555D51]">Hương cuối</p>
                  <p className="font-medium text-[#1F241D] mt-0.5">{product.baseNotes}</p>
                </div>
              </div>
            </div>

            <div>
              <h3 className="font-display text-xl font-semibold text-[#1F241D]">Hướng dẫn sử dụng</h3>
              <p className="text-sm text-[#555D51] leading-relaxed mt-1.5">{product.usageGuide}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Customer Reviews Section */}
      <section className="mt-16 pt-12 border-t border-[#E8E1D3] grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-5">
          <h2 className="font-display text-3xl font-semibold text-[#1F241D]">Đánh giá khách hàng</h2>
          <p className="text-sm text-[#555D51] mt-2">
            Chia sẻ trải nghiệm thực tế của bạn về độ lưu hương và độ tỏa hương của {product.name}.
          </p>

          <form
            onSubmit={handleSubmitReview}
            className="mt-6 bg-[#F3EFE6] border border-[#E8E1D3] rounded-xl p-5 space-y-4"
          >
            <div>
              <label className="block text-xs font-medium text-[#555D51] mb-1.5">Chọn số sao</label>
              <div className="flex items-center gap-1.5">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setReviewRating(star)}
                    className="p-1 cursor-pointer"
                    aria-label={`${star} sao`}
                  >
                    <Star
                      className={`w-5 h-5 ${
                        star <= reviewRating ? 'text-[#C5A46D] fill-current' : 'text-[#D8CEBC]'
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#555D51] mb-1.5">
                Nhận xét của bạn
              </label>
              <textarea
                rows={3}
                value={reviewComment}
                onChange={(e) => setReviewComment(e.target.value)}
                placeholder="Cảm nhận mùi hương, độ lưu hương..."
                className="w-full bg-[#FAF8F3] border border-[#D8CEBC] rounded-lg px-3.5 py-2.5 text-sm text-[#1F241D] focus:outline-none focus:border-[#3D4A35]"
              />
            </div>

            <button
              type="submit"
              disabled={submittingReview}
              className="w-full py-2.5 bg-[#3D4A35] text-[#FAF8F3] text-sm font-medium rounded-lg hover:bg-[#303B2A] disabled:opacity-50 transition-colors cursor-pointer"
            >
              {user ? (submittingReview ? 'Đang gửi...' : 'Gửi đánh giá') : 'Đăng nhập Google để đánh giá'}
            </button>
          </form>
        </div>

        <div className="lg:col-span-7 space-y-4">
          {productReviews.length === 0 ? (
            <div className="bg-[#F3EFE6] border border-[#E8E1D3] rounded-xl p-8 text-center text-sm text-[#555D51]">
              Chưa có đánh giá nào cho sản phẩm này. Hãy là người đầu tiên chia sẻ cảm nhận!
            </div>
          ) : (
            productReviews.map((rev) => (
              <div key={rev.id} className="bg-[#F3EFE6] border border-[#E8E1D3] rounded-xl p-5">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-semibold text-[#1F241D]">{rev.userName}</p>
                  <span className="text-xs text-[#7B8376] tabular-nums">
                    {formatDateVN(rev.createdAtMs)}
                  </span>
                </div>
                <div className="flex items-center gap-1 text-[#C5A46D] my-2">
                  {Array.from({ length: rev.rating }).map((_, idx) => (
                    <Star key={idx} className="w-3.5 h-3.5 fill-current" />
                  ))}
                </div>
                <p className="text-sm text-[#555D51] leading-relaxed">{rev.comment}</p>
              </div>
            ))
          )}
        </div>
      </section>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <section className="mt-16 pt-12 border-t border-[#E8E1D3]">
          <h2 className="font-display text-3xl font-semibold text-[#1F241D] mb-8">
            Sản phẩm liên quan
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
            {relatedProducts.map((p) => (
              <ProductCard key={p.id} product={p} onSelect={onSelectProduct} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
