import React, { useEffect, useState } from 'react';
import { CheckCircle2, Lock, PackageCheck, Truck } from 'lucide-react';
import { doc, serverTimestamp, writeBatch } from 'firebase/firestore';
import { useApp } from '../contexts/AppContext';
import { recordAnalyticsEvent } from '../lib/analytics';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { PaymentMethod } from '../types';
import {
  formatVND,
  generateOrderCode,
  generateSafeId,
  PAYMENT_METHOD_LABELS,
} from '../utils/format';

interface CheckoutViewProps {
  onBackToShop: () => void;
  onTrackOrder: (orderCode: string) => void;
}

export const CheckoutView: React.FC<CheckoutViewProps> = ({ onBackToShop, onTrackOrder }) => {
  const { cart, cartSubtotal, user, userProfile, clearCart, settings, showToast } = useApp();

  const [customerName, setCustomerName] = useState(userProfile?.displayName || user?.displayName || '');
  const [customerPhone, setCustomerPhone] = useState(userProfile?.phone || '');
  const [customerEmail, setCustomerEmail] = useState(userProfile?.email || user?.email || '');
  const [shippingAddress, setShippingAddress] = useState(userProfile?.address || '');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cod');
  const [note, setNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const [placedOrder, setPlacedOrder] = useState<{
    orderCode: string;
    totalAmount: number;
    customerName: string;
    paymentMethod: PaymentMethod;
    itemSummary: string;
  } | null>(null);

  useEffect(() => {
    if (cart.length > 0 && !placedOrder) {
      void recordAnalyticsEvent({
        eventType: 'begin_checkout',
        amount: cartSubtotal,
      });
    }
  }, []);

  const threshold = settings.freeShippingThreshold || 2000000;
  const shippingFee = cartSubtotal >= threshold || cartSubtotal === 0 ? 0 : 30000;
  const discount = 0;
  const totalAmount = cartSubtotal + shippingFee - discount;

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    const cleanName = customerName.trim();
    const cleanPhone = customerPhone.replace(/\s+/g, '');
    const cleanAddress = shippingAddress.trim();
    const cleanEmail = customerEmail.trim();

    if (cleanName.length < 2) {
      setErrorMsg('Vui lòng nhập họ và tên hợp lệ.');
      return;
    }
    if (!/^[0-9+]{8,15}$/.test(cleanPhone)) {
      setErrorMsg('Số điện thoại không hợp lệ (8–15 chữ số).');
      return;
    }
    if (cleanAddress.length < 5) {
      setErrorMsg('Vui lòng nhập địa chỉ nhận hàng đầy đủ.');
      return;
    }
    if (cart.length === 0) {
      setErrorMsg('Giỏ hàng đang trống.');
      return;
    }

    setSubmitting(true);
    const orderCode = generateOrderCode();
    const orderId = generateSafeId('ord');
    const items = cart.map((c) => ({
      productId: c.productId,
      productName: c.productName,
      brand: c.brand,
      volumeMl: c.volumeMl,
      price: c.price,
      quantity: c.quantity,
    }));
    const itemSummary = items
      .map((it) => `${it.productName} (${it.volumeMl}ml) x${it.quantity}`)
      .join(', ')
      .slice(0, 990);
    const totalQuantity = items.reduce((sum, it) => sum + it.quantity, 0);

    const customerUid = user && user.emailVerified ? user.uid : 'guest';

    const orderPayload: Record<string, unknown> = {
      orderCode,
      customerUid,
      customerName: cleanName.slice(0, 120),
      customerPhone: cleanPhone.slice(0, 20),
      shippingAddress: cleanAddress.slice(0, 350),
      paymentMethod,
      itemSummary,
      items,
      totalQuantity,
      subtotal: cartSubtotal,
      shippingFee,
      discount,
      totalAmount,
      status: 'cho_xac_nhan',
      isSampleData: false,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    if (cleanEmail) orderPayload.customerEmail = cleanEmail.slice(0, 200);
    if (note.trim()) orderPayload.note = note.trim().slice(0, 500);

    try {
      const batch = writeBatch(db);
      batch.set(doc(db, 'orders', orderId), orderPayload);
      batch.set(doc(db, 'order_tracking', orderCode), {
        orderCode,
        status: 'cho_xac_nhan',
        totalAmount,
        totalQuantity,
        paymentMethod,
        isSampleData: false,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      await batch.commit();

      // Track purchase exactly once with transaction_id deduplication
      await recordAnalyticsEvent({
        eventType: 'purchase',
        orderCode,
        amount: totalAmount,
        productId: items[0]?.productId,
        productName: items[0]?.productName,
      });

      await clearCart();
      setPlacedOrder({
        orderCode,
        totalAmount,
        customerName: cleanName,
        paymentMethod,
        itemSummary,
      });
      showToast(`Đặt hàng thành công! Mã đơn hàng: ${orderCode}`);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `orders/${orderId}`);
    } finally {
      setSubmitting(false);
    }
  };

  if (placedOrder) {
    return (
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-14">
        <div className="bg-[#F3EFE6] border border-[#E8E1D3] rounded-2xl p-8 sm:p-10 text-center">
          <CheckCircle2 className="w-12 h-12 text-[#3D4A35] mx-auto mb-4" />
          <p className="text-xs uppercase tracking-[0.2em] text-[#5E6E52] font-medium">
            Đặt hàng thành công
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#1F241D] mt-2">
            Cảm ơn {placedOrder.customerName} đã tin chọn MQ Perfume
          </h1>
          <p className="text-sm text-[#555D51] mt-3">
            Đơn hàng của bạn đã được tiếp nhận và đang ở trạng thái <strong>Chờ xác nhận</strong>.
          </p>

          <div className="mt-6 p-5 bg-[#FAF8F3] border border-[#E8E1D3] rounded-xl text-left space-y-2.5 text-sm">
            <div className="flex justify-between gap-4">
              <span className="text-[#555D51]">Mã đơn hàng:</span>
              <span className="font-mono font-semibold text-[#3D4A35]">{placedOrder.orderCode}</span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-[#555D51]">Sản phẩm:</span>
              <span className="text-right font-medium text-[#1F241D]">{placedOrder.itemSummary}</span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-[#555D51]">Thanh toán:</span>
              <span className="text-[#1F241D]">
                {PAYMENT_METHOD_LABELS[placedOrder.paymentMethod]}
              </span>
            </div>
            <div className="flex justify-between gap-4 pt-2 border-t border-[#E8E1D3]">
              <span className="font-medium text-[#1F241D]">Tổng thanh toán:</span>
              <span className="font-semibold text-base text-[#1F241D] tabular-nums">
                {formatVND(placedOrder.totalAmount)}
              </span>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => onTrackOrder(placedOrder.orderCode)}
              className="px-6 py-3 bg-[#3D4A35] text-[#FAF8F3] text-sm font-medium rounded-lg hover:bg-[#303B2A] transition-colors cursor-pointer"
            >
              Theo dõi đơn hàng
            </button>
            <button
              type="button"
              onClick={onBackToShop}
              className="px-6 py-3 bg-[#FAF8F3] border border-[#D8CEBC] text-[#1F241D] text-sm font-medium rounded-lg hover:border-[#3D4A35] transition-colors cursor-pointer"
            >
              Tiếp tục mua sắm
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center">
        <PackageCheck className="w-10 h-10 text-[#7B8376] mx-auto mb-3" />
        <h1 className="font-display text-3xl font-semibold text-[#1F241D]">Giỏ hàng đang trống</h1>
        <p className="text-sm text-[#555D51] mt-2 mb-6">
          Vui lòng chọn nước hoa yêu thích trước khi tiến hành thanh toán.
        </p>
        <button
          type="button"
          onClick={onBackToShop}
          className="px-6 py-3 bg-[#3D4A35] text-[#FAF8F3] text-sm font-medium rounded-lg hover:bg-[#303B2A] transition-colors cursor-pointer"
        >
          Khám phá sản phẩm
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#1F241D] mb-8">
        Thông tin đặt hàng
      </h1>

      <form onSubmit={handleSubmitOrder} className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-[#F3EFE6] border border-[#E8E1D3] rounded-xl p-6 space-y-4">
            <h2 className="font-display text-2xl font-semibold text-[#1F241D]">
              Địa chỉ người nhận
            </h2>

            {errorMsg && (
              <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-800">
                {errorMsg}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#555D51] mb-1">
                  Họ và tên *
                </label>
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Nguyễn Văn A"
                  className="w-full bg-[#FAF8F3] border border-[#D8CEBC] rounded-lg px-3.5 py-2.5 text-sm text-[#1F241D] focus:outline-none focus:border-[#3D4A35]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#555D51] mb-1">
                  Số điện thoại *
                </label>
                <input
                  type="tel"
                  required
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="0372638026"
                  className="w-full bg-[#FAF8F3] border border-[#D8CEBC] rounded-lg px-3.5 py-2.5 text-sm text-[#1F241D] focus:outline-none focus:border-[#3D4A35]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#555D51] mb-1">
                Email nhận thông báo (không bắt buộc)
              </label>
              <input
                type="email"
                value={customerEmail}
                onChange={(e) => setCustomerEmail(e.target.value)}
                placeholder="khachhang@email.com"
                className="w-full bg-[#FAF8F3] border border-[#D8CEBC] rounded-lg px-3.5 py-2.5 text-sm text-[#1F241D] focus:outline-none focus:border-[#3D4A35]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#555D51] mb-1">
                Địa chỉ nhận hàng *
              </label>
              <input
                type="text"
                required
                value={shippingAddress}
                onChange={(e) => setShippingAddress(e.target.value)}
                placeholder="Số nhà, đường, phường/xã, quận/huyện, tỉnh/thành phố"
                className="w-full bg-[#FAF8F3] border border-[#D8CEBC] rounded-lg px-3.5 py-2.5 text-sm text-[#1F241D] focus:outline-none focus:border-[#3D4A35]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#555D51] mb-1">
                Ghi chú đơn hàng
              </label>
              <textarea
                rows={2}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Gói quà tặng, giao giờ hành chính..."
                className="w-full bg-[#FAF8F3] border border-[#D8CEBC] rounded-lg px-3.5 py-2.5 text-sm text-[#1F241D] focus:outline-none focus:border-[#3D4A35]"
              />
            </div>
          </div>

          <div className="bg-[#F3EFE6] border border-[#E8E1D3] rounded-xl p-6 space-y-4">
            <h2 className="font-display text-2xl font-semibold text-[#1F241D]">
              Phương thức thanh toán
            </h2>
            <div className="space-y-2.5">
              {(['cod', 'bank_transfer', 'momo'] as PaymentMethod[]).map((method) => (
                <label
                  key={method}
                  className={`flex items-start gap-3 p-3.5 rounded-lg border cursor-pointer transition-colors ${
                    paymentMethod === method
                      ? 'bg-[#FAF8F3] border-[#3D4A35]'
                      : 'bg-[#FAF8F3]/50 border-[#D8CEBC] hover:border-[#3D4A35]'
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    checked={paymentMethod === method}
                    onChange={() => setPaymentMethod(method)}
                    className="mt-1 accent-[#3D4A35]"
                  />
                  <div>
                    <p className="text-sm font-medium text-[#1F241D]">
                      {PAYMENT_METHOD_LABELS[method]}
                    </p>
                    <p className="text-xs text-[#555D51] mt-0.5">
                      {method === 'cod'
                        ? 'Kiểm tra niêm phong sản phẩm trước khi thanh toán cho đơn vị vận chuyển.'
                        : method === 'bank_transfer'
                          ? 'Chuyển khoản theo mã đơn hàng hiển thị sau khi xác nhận.'
                          : 'Thanh toán nhanh chóng qua ví MoMo theo số hotline 0372638026.'}
                    </p>
                  </div>
                </label>
              ))}
            </div>
          </div>
        </div>

        {/* Order Summary */}
        <div className="lg:col-span-5">
          <div className="bg-[#F3EFE6] border border-[#E8E1D3] rounded-xl p-6 space-y-5 sticky top-24">
            <h2 className="font-display text-2xl font-semibold text-[#1F241D]">
              Tóm tắt đơn hàng
            </h2>

            <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
              {cart.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-3 text-sm pb-3 border-b border-[#E8E1D3] last:border-b-0"
                >
                  <div className="min-w-0">
                    <p className="font-medium text-[#1F241D] truncate">{item.productName}</p>
                    <p className="text-xs text-[#555D51] tabular-nums">
                      {item.volumeMl}ml × {item.quantity}
                    </p>
                  </div>
                  <span className="font-medium text-[#1F241D] tabular-nums shrink-0">
                    {formatVND(item.price * item.quantity)}
                  </span>
                </div>
              ))}
            </div>

            <div className="pt-3 border-t border-[#E8E1D3] space-y-2 text-sm">
              <div className="flex justify-between text-[#555D51]">
                <span>Tạm tính</span>
                <span className="tabular-nums">{formatVND(cartSubtotal)}</span>
              </div>
              <div className="flex justify-between text-[#555D51]">
                <span className="inline-flex items-center gap-1.5">
                  <Truck className="w-4 h-4" /> Phí vận chuyển
                </span>
                <span className="tabular-nums">
                  {shippingFee === 0 ? 'Miễn phí' : formatVND(shippingFee)}
                </span>
              </div>
              <div className="flex justify-between pt-3 border-t border-[#E8E1D3] text-base font-semibold text-[#1F241D]">
                <span>Tổng thanh toán</span>
                <span className="tabular-nums">{formatVND(totalAmount)}</span>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3.5 bg-[#3D4A35] text-[#FAF8F3] text-sm font-semibold rounded-lg hover:bg-[#303B2A] disabled:opacity-50 transition-colors cursor-pointer"
            >
              {submitting ? 'Đang xử lý đơn hàng...' : 'Xác nhận đơn hàng'}
            </button>

            <p className="text-xs text-[#555D51] flex items-center justify-center gap-1.5">
              <Lock className="w-3.5 h-3.5" /> Thông tin đơn hàng được bảo mật tuyệt đối
            </p>
          </div>
        </div>
      </form>
    </div>
  );
};
