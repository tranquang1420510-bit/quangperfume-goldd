import React from 'react';
import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import { formatVND } from '../utils/format';
import { ProductVisual } from './ProductVisual';

interface CartDrawerProps {
  onCheckout: () => void;
  onBrowse: () => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({ onCheckout, onBrowse }) => {
  const {
    cart,
    cartCount,
    cartSubtotal,
    isCartOpen,
    setIsCartOpen,
    updateCartQuantity,
    removeFromCart,
    settings,
  } = useApp();

  if (!isCartOpen) return null;

  const threshold = settings.freeShippingThreshold || 2000000;
  const remainingForFreeShip = Math.max(0, threshold - cartSubtotal);

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="fixed inset-0 bg-[#1F241D]/45 backdrop-blur-[2px]"
        onClick={() => setIsCartOpen(false)}
        aria-hidden="true"
      />
      <aside
        aria-label="Giỏ hàng"
        className="relative z-10 w-full max-w-md bg-[#FAF8F3] h-full flex flex-col border-l border-[#E8E1D3] shadow-2xl"
      >
        <div className="px-6 py-4 border-b border-[#E8E1D3] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-[#3D4A35]" />
            <h2 className="font-display text-2xl font-semibold text-[#1F241D]">
              Giỏ hàng ({cartCount})
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setIsCartOpen(false)}
            aria-label="Đóng giỏ hàng"
            className="p-2 text-[#555D51] hover:text-[#1F241D] rounded-lg hover:bg-[#F3EFE6] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Free shipping indicator */}
        <div className="px-6 py-3 bg-[#F3EFE6] border-b border-[#E8E1D3] text-xs text-[#3D4A35]">
          {remainingForFreeShip === 0 && cart.length > 0 ? (
            <p className="font-medium">Đơn hàng của bạn đã đủ điều kiện miễn phí vận chuyển toàn quốc.</p>
          ) : (
            <p>
              Mua thêm <span className="font-semibold tabular-nums">{formatVND(remainingForFreeShip)}</span> để
              được miễn phí vận chuyển toàn quốc.
            </p>
          )}
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
          {cart.length === 0 ? (
            <div className="py-16 text-center">
              <ShoppingBag className="w-10 h-10 text-[#7B8376] mx-auto mb-3" />
              <p className="font-display text-2xl font-medium text-[#1F241D]">Giỏ hàng đang trống</p>
              <p className="text-sm text-[#555D51] mt-2 mb-6">
                Khám phá bộ sưu tập nước hoa nam, nữ và unisex tại MQ Perfume.
              </p>
              <button
                type="button"
                onClick={() => {
                  setIsCartOpen(false);
                  onBrowse();
                }}
                className="px-5 py-2.5 bg-[#3D4A35] text-[#FAF8F3] text-sm font-medium rounded-lg hover:bg-[#303B2A] transition-colors cursor-pointer"
              >
                Khám phá sản phẩm
              </button>
            </div>
          ) : (
            cart.map((item) => (
              <div
                key={item.id}
                className="flex gap-4 pb-4 border-b border-[#E8E1D3] last:border-b-0"
              >
                <div className="w-20 h-20 rounded-lg overflow-hidden bg-[#F3EFE6] border border-[#E8E1D3] shrink-0">
                  <ProductVisual
                    imageUrl={item.imageUrl}
                    name={item.productName}
                    brand={item.brand}
                    gender="unisex"
                    productId={item.productId}
                    selectedVolume={item.volumeMl}
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-[11px] uppercase tracking-wider text-[#555D51]">{item.brand}</p>
                  <p className="text-sm font-semibold text-[#1F241D] truncate">{item.productName}</p>
                  <p className="text-xs text-[#5E6E52] mt-0.5 tabular-nums">
                    Dung tích: {item.volumeMl}ml · {formatVND(item.price)}
                  </p>

                  <div className="mt-3 flex items-center justify-between">
                    <div className="inline-flex items-center border border-[#D8CEBC] rounded-lg bg-[#F3EFE6]">
                      <button
                        type="button"
                        onClick={() => void updateCartQuantity(item.id, item.quantity - 1)}
                        aria-label="Giảm số lượng"
                        className="p-1.5 text-[#1F241D] hover:bg-[#E8E1D3] rounded-l-lg cursor-pointer"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="px-3 text-xs font-medium tabular-nums">{item.quantity}</span>
                      <button
                        type="button"
                        onClick={() => void updateCartQuantity(item.id, item.quantity + 1)}
                        aria-label="Tăng số lượng"
                        className="p-1.5 text-[#1F241D] hover:bg-[#E8E1D3] rounded-r-lg cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="flex items-center gap-3">
                      <span className="text-sm font-semibold text-[#1F241D] tabular-nums">
                        {formatVND(item.price * item.quantity)}
                      </span>
                      <button
                        type="button"
                        onClick={() => void removeFromCart(item.id)}
                        aria-label="Xóa sản phẩm"
                        className="p-1 text-[#7B8376] hover:text-rose-700 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {cart.length > 0 && (
          <div className="p-6 bg-[#F3EFE6] border-t border-[#E8E1D3] space-y-4">
            <div className="flex items-center justify-between text-sm">
              <span className="text-[#555D51]">Tạm tính</span>
              <span className="text-lg font-semibold text-[#1F241D] tabular-nums">
                {formatVND(cartSubtotal)}
              </span>
            </div>
            <button
              type="button"
              onClick={() => {
                setIsCartOpen(false);
                onCheckout();
              }}
              className="w-full py-3 bg-[#3D4A35] text-[#FAF8F3] text-sm font-medium rounded-lg hover:bg-[#303B2A] transition-colors cursor-pointer"
            >
              Tiến hành đặt hàng
            </button>
          </div>
        )}
      </aside>
    </div>
  );
};
