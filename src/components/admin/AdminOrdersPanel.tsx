import React, { useMemo, useState } from 'react';
import { Eye, Search, X } from 'lucide-react';
import { doc, serverTimestamp, writeBatch } from 'firebase/firestore';
import { useApp } from '../../contexts/AppContext';
import { db, handleFirestoreError, OperationType } from '../../lib/firebase';
import { Order, OrderStatus } from '../../types';
import {
  formatDateTimeVN,
  formatVND,
  ORDER_STATUS_LABELS,
  ORDER_STATUS_STYLES,
  PAYMENT_METHOD_LABELS,
} from '../../utils/format';

interface AdminOrdersPanelProps {
  orders: Order[];
}

export const AdminOrdersPanel: React.FC<AdminOrdersPanelProps> = ({ orders }) => {
  const { showToast } = useApp();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<OrderStatus | 'all'>('all');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return orders.filter((o) => {
      if (statusFilter !== 'all' && o.status !== statusFilter) return false;
      if (q) {
        const hay = `${o.orderCode} ${o.customerName} ${o.customerPhone} ${o.itemSummary}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [orders, searchTerm, statusFilter]);

  const handleUpdateStatus = async (order: Order, nextStatus: OrderStatus) => {
    setUpdatingId(order.id);
    try {
      const batch = writeBatch(db);
      batch.update(doc(db, 'orders', order.id), {
        status: nextStatus,
        updatedAt: serverTimestamp(),
      });
      batch.set(
        doc(db, 'order_tracking', order.orderCode),
        {
          orderCode: order.orderCode,
          status: nextStatus,
          totalAmount: order.totalAmount,
          totalQuantity: order.totalQuantity,
          paymentMethod: order.paymentMethod,
          isSampleData: order.isSampleData,
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );
      await batch.commit();
      if (selectedOrder?.id === order.id) {
        setSelectedOrder({ ...order, status: nextStatus });
      }
      showToast(`Đã cập nhật đơn ${order.orderCode} sang "${ORDER_STATUS_LABELS[nextStatus]}".`);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `orders/${order.id}`);
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-[#7B8376] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Tìm mã đơn, tên khách hàng, SĐT..."
            className="w-full pl-10 pr-4 py-2.5 bg-[#FAF8F3] border border-[#D8CEBC] rounded-lg text-sm focus:outline-none focus:border-[#3D4A35]"
          />
        </div>

        <div className="flex flex-wrap gap-1.5">
          {(['all', 'cho_xac_nhan', 'da_xac_nhan', 'dang_giao', 'da_giao', 'da_huy'] as const).map(
            (st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                  statusFilter === st
                    ? 'bg-[#3D4A35] text-[#FAF8F3] border-[#3D4A35]'
                    : 'bg-[#FAF8F3] text-[#555D51] border-[#D8CEBC] hover:border-[#3D4A35]'
                }`}
              >
                {st === 'all' ? 'Tất cả' : ORDER_STATUS_LABELS[st]}
              </button>
            )
          )}
        </div>
      </div>

      <div className="bg-[#FAF8F3] border border-[#E8E1D3] rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-[#F3EFE6] border-b border-[#E8E1D3] text-[11px] uppercase tracking-wider text-[#555D51]">
                <th className="py-3 px-4">Mã đơn hàng</th>
                <th className="py-3 px-4">Khách hàng</th>
                <th className="py-3 px-4">Sản phẩm đã mua</th>
                <th className="py-3 px-4 text-right">SL</th>
                <th className="py-3 px-4 text-right">Tổng tiền</th>
                <th className="py-3 px-4">Ngày đặt</th>
                <th className="py-3 px-4">Thanh toán</th>
                <th className="py-3 px-4">Trạng thái</th>
                <th className="py-3 px-4 text-right">Chi tiết</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E8E1D3]">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-10 text-center text-[#7B8376]">
                    Chưa có đơn hàng nào khớp với bộ lọc hiện tại.
                  </td>
                </tr>
              ) : (
                filtered.map((ord) => (
                  <tr key={ord.id} className="hover:bg-[#F3EFE6]/50 transition-colors">
                    <td className="py-3 px-4 font-mono text-xs font-semibold text-[#1F241D] whitespace-nowrap">
                      {ord.orderCode}
                    </td>
                    <td className="py-3 px-4">
                      <p className="font-medium text-[#1F241D]">{ord.customerName}</p>
                      <p className="text-xs text-[#555D51] font-mono tabular-nums">
                        {ord.customerPhone}
                      </p>
                    </td>
                    <td className="py-3 px-4 max-w-xs">
                      <p className="truncate text-xs text-[#1F241D]" title={ord.itemSummary}>
                        {ord.itemSummary}
                      </p>
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums">
                      {ord.totalQuantity}
                    </td>
                    <td className="py-3 px-4 text-right font-semibold tabular-nums whitespace-nowrap">
                      {formatVND(ord.totalAmount)}
                    </td>
                    <td className="py-3 px-4 text-xs text-[#555D51] tabular-nums whitespace-nowrap">
                      {formatDateTimeVN(ord.createdAtMs)}
                    </td>
                    <td className="py-3 px-4 text-xs text-[#555D51] whitespace-nowrap">
                      {ord.paymentMethod === 'cod'
                        ? 'COD'
                        : ord.paymentMethod === 'bank_transfer'
                          ? 'Chuyển khoản'
                          : 'MoMo'}
                    </td>
                    <td className="py-3 px-4">
                      <select
                        aria-label={`Cập nhật trạng thái đơn ${ord.orderCode}`}
                        disabled={updatingId === ord.id}
                        value={ord.status}
                        onChange={(e) => void handleUpdateStatus(ord, e.target.value as OrderStatus)}
                        className={`text-xs font-medium px-2.5 py-1 rounded-md border cursor-pointer focus:outline-none ${
                          ORDER_STATUS_STYLES[ord.status]
                        }`}
                      >
                        {(['cho_xac_nhan', 'da_xac_nhan', 'dang_giao', 'da_giao', 'da_huy'] as OrderStatus[]).map(
                          (st) => (
                            <option key={st} value={st}>
                              {ORDER_STATUS_LABELS[st]}
                            </option>
                          )
                        )}
                      </select>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => setSelectedOrder(ord)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-[#3D4A35] bg-[#EAECE6] hover:bg-[#D8CEBC] rounded-md cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        Xem
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Order Detail Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1F241D]/50 backdrop-blur-[2px]">
          <div className="bg-[#FAF8F3] border border-[#E8E1D3] rounded-2xl max-w-xl w-full p-6 space-y-5 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-[#E8E1D3]">
              <div>
                <p className="text-xs text-[#555D51]">Chi tiết đơn hàng</p>
                <h3 className="font-mono text-lg font-semibold text-[#1F241D]">
                  {selectedOrder.orderCode}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                className="p-2 text-[#555D51] hover:text-[#1F241D] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm bg-[#F3EFE6] p-4 rounded-xl border border-[#E8E1D3]">
              <div>
                <p className="text-xs text-[#555D51]">Khách hàng</p>
                <p className="font-semibold text-[#1F241D]">{selectedOrder.customerName}</p>
                <p className="font-mono text-xs text-[#555D51] mt-0.5">
                  {selectedOrder.customerPhone}
                </p>
              </div>
              <div>
                <p className="text-xs text-[#555D51]">Thanh toán</p>
                <p className="font-medium text-[#1F241D]">
                  {PAYMENT_METHOD_LABELS[selectedOrder.paymentMethod]}
                </p>
              </div>
              <div className="sm:col-span-2">
                <p className="text-xs text-[#555D51]">Địa chỉ giao hàng</p>
                <p className="text-[#1F241D] mt-0.5">{selectedOrder.shippingAddress}</p>
              </div>
              {selectedOrder.note && (
                <div className="sm:col-span-2">
                  <p className="text-xs text-[#555D51]">Ghi chú</p>
                  <p className="text-[#1F241D] italic mt-0.5">{selectedOrder.note}</p>
                </div>
              )}
            </div>

            <div className="space-y-2">
              <p className="text-xs uppercase tracking-wider text-[#555D51] font-semibold">
                Sản phẩm trong đơn
              </p>
              {selectedOrder.items.map((it, idx) => (
                <div
                  key={idx}
                  className="flex justify-between text-sm py-2 border-b border-[#E8E1D3] last:border-b-0"
                >
                  <div>
                    <p className="font-medium text-[#1F241D]">{it.productName}</p>
                    <p className="text-xs text-[#555D51] tabular-nums">
                      {it.brand} · {it.volumeMl}ml × {it.quantity}
                    </p>
                  </div>
                  <span className="font-semibold tabular-nums">
                    {formatVND(it.price * it.quantity)}
                  </span>
                </div>
              ))}
            </div>

            <div className="pt-3 border-t border-[#E8E1D3] flex items-center justify-between text-sm">
              <span className="text-[#555D51]">Tổng thanh toán (gồm phí ship)</span>
              <span className="text-lg font-semibold text-[#1F241D] tabular-nums">
                {formatVND(selectedOrder.totalAmount)}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
