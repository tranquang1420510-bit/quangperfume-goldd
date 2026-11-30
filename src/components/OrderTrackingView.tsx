import React, { useEffect, useState } from 'react';
import { CheckCircle2, Clock, Package, Search, Truck, XCircle } from 'lucide-react';
import { doc, getDoc } from 'firebase/firestore';
import { db, timestampToMs } from '../lib/firebase';
import { OrderStatus, OrderTrackingInfo } from '../types';
import {
  formatDateTimeVN,
  formatVND,
  ORDER_STATUS_LABELS,
  ORDER_STATUS_STYLES,
  PAYMENT_METHOD_LABELS,
} from '../utils/format';

interface OrderTrackingViewProps {
  initialOrderCode?: string;
}

const STEPS: Array<{ key: OrderStatus; label: string; icon: React.ReactNode }> = [
  { key: 'cho_xac_nhan', label: 'Chờ xác nhận', icon: <Clock className="w-4 h-4" /> },
  { key: 'da_xac_nhan', label: 'Đã xác nhận', icon: <CheckCircle2 className="w-4 h-4" /> },
  { key: 'dang_giao', label: 'Đang giao hàng', icon: <Truck className="w-4 h-4" /> },
  { key: 'da_giao', label: 'Đã giao thành công', icon: <Package className="w-4 h-4" /> },
];

export const OrderTrackingView: React.FC<OrderTrackingViewProps> = ({ initialOrderCode = '' }) => {
  const [codeInput, setCodeInput] = useState(initialOrderCode);
  const [loading, setLoading] = useState(false);
  const [notFound, setNotFound] = useState(false);
  const [tracking, setTracking] = useState<OrderTrackingInfo | null>(null);

  const lookupOrder = async (rawCode: string) => {
    const clean = rawCode.trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '');
    if (clean.length < 4) return;

    setLoading(true);
    setNotFound(false);
    try {
      const snap = await getDoc(doc(db, 'order_tracking', clean));
      if (!snap.exists()) {
        setTracking(null);
        setNotFound(true);
      } else {
        const d = snap.data();
        setTracking({
          orderCode: String(d.orderCode || clean),
          status: (d.status as OrderStatus) || 'cho_xac_nhan',
          totalAmount: Number(d.totalAmount || 0),
          totalQuantity: Number(d.totalQuantity || 0),
          paymentMethod: (d.paymentMethod as OrderTrackingInfo['paymentMethod']) || 'cod',
          isSampleData: Boolean(d.isSampleData),
          createdAtMs: timestampToMs(d.createdAt),
          updatedAtMs: timestampToMs(d.updatedAt),
        });
      }
    } catch {
      setTracking(null);
      setNotFound(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (initialOrderCode) {
      setCodeInput(initialOrderCode);
      void lookupOrder(initialOrderCode);
    }
  }, [initialOrderCode]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void lookupOrder(codeInput);
  };

  const activeStepIdx = tracking
    ? STEPS.findIndex((s) => s.key === tracking.status)
    : -1;

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
      <div className="text-center mb-10">
        <p className="text-xs uppercase tracking-[0.2em] text-[#5E6E52] font-medium">
          Tra cứu hành trình đơn hàng
        </p>
        <h1 className="font-display text-3xl sm:text-5xl font-semibold text-[#1F241D] mt-1">
          Theo dõi đơn hàng
        </h1>
        <p className="text-sm text-[#555D51] mt-3">
          Nhập mã đơn hàng (ví dụ: MQ261130-ABCD) để kiểm tra tiến độ xử lý và giao nhận theo thời gian thực.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3 mb-8">
        <input
          type="text"
          value={codeInput}
          onChange={(e) => setCodeInput(e.target.value)}
          placeholder="Nhập mã đơn hàng của bạn..."
          className="flex-1 bg-[#FAF8F3] border border-[#D8CEBC] rounded-lg px-4 py-3 text-sm font-mono uppercase text-[#1F241D] focus:outline-none focus:border-[#3D4A35]"
        />
        <button
          type="submit"
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-[#3D4A35] text-[#FAF8F3] text-sm font-medium rounded-lg hover:bg-[#303B2A] disabled:opacity-50 transition-colors cursor-pointer"
        >
          <Search className="w-4 h-4" />
          {loading ? 'Đang tìm...' : 'Tra cứu'}
        </button>
      </form>

      {notFound && (
        <div className="bg-[#F3EFE6] border border-[#E8E1D3] rounded-xl p-8 text-center">
          <p className="font-display text-2xl font-semibold text-[#1F241D]">
            Không tìm thấy đơn hàng
          </p>
          <p className="text-sm text-[#555D51] mt-2">
            Vui lòng kiểm tra lại mã đơn hàng hoặc liên hệ hotline 0372638026 để được hỗ trợ.
          </p>
        </div>
      )}

      {tracking && (
        <div className="bg-[#F3EFE6] border border-[#E8E1D3] rounded-2xl p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-[#E8E1D3]">
            <div>
              <p className="text-xs text-[#555D51]">Mã đơn hàng</p>
              <p className="font-mono text-xl font-semibold text-[#1F241D] mt-0.5">
                {tracking.orderCode}
              </p>
            </div>
            <span
              className={`inline-flex items-center px-3 py-1 rounded-lg border text-xs font-semibold ${
                ORDER_STATUS_STYLES[tracking.status]
              }`}
            >
              {ORDER_STATUS_LABELS[tracking.status]}
            </span>
          </div>

          {tracking.status === 'da_huy' ? (
            <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 flex items-center gap-3 text-sm text-rose-800">
              <XCircle className="w-5 h-5 shrink-0" />
              <span>Đơn hàng này đã bị hủy. Vui lòng liên hệ hotline 0372638026 nếu cần đặt lại.</span>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {STEPS.map((step, idx) => {
                const completed = idx <= activeStepIdx;
                return (
                  <div
                    key={step.key}
                    className={`p-3.5 rounded-xl border ${
                      completed
                        ? 'bg-[#3D4A35] text-[#FAF8F3] border-[#3D4A35]'
                        : 'bg-[#FAF8F3] text-[#7B8376] border-[#E8E1D3]'
                    }`}
                  >
                    <div className="mb-2">{step.icon}</div>
                    <p className="text-xs font-medium">{step.label}</p>
                  </div>
                );
              })}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-[#E8E1D3] text-sm">
            <div>
              <p className="text-xs text-[#555D51]">Tổng thanh toán ({tracking.totalQuantity} sản phẩm)</p>
              <p className="font-semibold text-[#1F241D] tabular-nums mt-0.5">
                {formatVND(tracking.totalAmount)}
              </p>
            </div>
            <div>
              <p className="text-xs text-[#555D51]">Phương thức thanh toán</p>
              <p className="font-medium text-[#1F241D] mt-0.5">
                {PAYMENT_METHOD_LABELS[tracking.paymentMethod]}
              </p>
            </div>
            <div>
              <p className="text-xs text-[#555D51]">Ngày đặt hàng</p>
              <p className="text-[#1F241D] tabular-nums mt-0.5">
                {formatDateTimeVN(tracking.createdAtMs)}
              </p>
            </div>
            <div>
              <p className="text-xs text-[#555D51]">Cập nhật gần nhất</p>
              <p className="text-[#1F241D] tabular-nums mt-0.5">
                {formatDateTimeVN(tracking.updatedAtMs)}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
