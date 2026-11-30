import React, { useEffect, useState } from 'react';
import { LogOut, Package, ShieldCheck, User as UserIcon } from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import { RouteView } from '../types';
import {
  formatDateTimeVN,
  formatVND,
  ORDER_STATUS_LABELS,
  ORDER_STATUS_STYLES,
} from '../utils/format';

interface AccountViewProps {
  onNavigate: (route: RouteView) => void;
  onTrackOrder: (orderCode: string) => void;
}

export const AccountView: React.FC<AccountViewProps> = ({ onNavigate, onTrackOrder }) => {
  const {
    user,
    userProfile,
    isAdminOrStaff,
    staffRole,
    orders,
    signInWithGoogle,
    signOutUser,
    updateUserProfile,
  } = useApp();

  const [displayName, setDisplayName] = useState(userProfile?.displayName || '');
  const [phone, setPhone] = useState(userProfile?.phone || '');
  const [address, setAddress] = useState(userProfile?.address || '');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (userProfile) {
      setDisplayName(userProfile.displayName || '');
      setPhone(userProfile.phone || '');
      setAddress(userProfile.address || '');
    }
  }, [userProfile]);

  const myOrders = orders.filter((o) => o.customerUid === user?.uid && !o.isSampleData);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!displayName.trim()) return;
    setSaving(true);
    try {
      await updateUserProfile({ displayName, phone, address });
    } finally {
      setSaving(false);
    }
  };

  if (!user) {
    return (
      <div className="max-w-lg mx-auto px-4 py-16">
        <div className="bg-[#F3EFE6] border border-[#E8E1D3] rounded-2xl p-8 sm:p-10 text-center">
          <UserIcon className="w-10 h-10 text-[#3D4A35] mx-auto mb-4" />
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#1F241D]">
            Tài khoản khách hàng
          </h1>
          <p className="text-sm text-[#555D51] mt-3 mb-7 leading-relaxed">
            Đăng nhập bằng Google để lưu thông tin giao hàng, đồng bộ giỏ hàng giữa các thiết bị và
            theo dõi toàn bộ lịch sử đơn hàng tại MQ Perfume.
          </p>
          <button
            type="button"
            onClick={() => void signInWithGoogle()}
            className="w-full py-3 px-6 bg-[#3D4A35] text-[#FAF8F3] text-sm font-medium rounded-lg hover:bg-[#303B2A] transition-colors cursor-pointer"
          >
            Đăng nhập với Google
          </button>
          <div className="mt-6 pt-6 border-t border-[#E8E1D3]">
            <button
              type="button"
              onClick={() => onNavigate('order-tracking')}
              className="text-xs font-medium text-[#3D4A35] hover:underline cursor-pointer"
            >
              Tra cứu đơn hàng không cần đăng nhập →
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-10">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#E8E1D3]">
        <div>
          <p className="text-xs uppercase tracking-[0.18em] text-[#5E6E52] font-medium">
            Tài khoản thành viên
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#1F241D] mt-1">
            Xin chào, {userProfile?.displayName || user.displayName}
          </h1>
          <p className="text-sm text-[#555D51] mt-1">{user.email}</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          {isAdminOrStaff && (
            <button
              type="button"
              onClick={() => onNavigate('admin')}
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#3D4A35] text-[#FAF8F3] text-xs font-medium rounded-lg hover:bg-[#303B2A] transition-colors cursor-pointer"
            >
              <ShieldCheck className="w-4 h-4 text-[#C5A46D]" />
              Mở Dashboard ({staffRole === 'owner' ? 'Chủ cửa hàng' : 'Nhân viên'})
            </button>
          )}
          <button
            type="button"
            onClick={() => void signOutUser()}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#F3EFE6] border border-[#D8CEBC] text-[#1F241D] text-xs font-medium rounded-lg hover:border-[#3D4A35] transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            Đăng xuất
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Profile Form */}
        <form
          onSubmit={handleSaveProfile}
          className="lg:col-span-5 bg-[#F3EFE6] border border-[#E8E1D3] rounded-xl p-6 space-y-4 self-start"
        >
          <h2 className="font-display text-2xl font-semibold text-[#1F241D]">
            Thông tin giao hàng mặc định
          </h2>
          <div>
            <label className="block text-xs font-medium text-[#555D51] mb-1">Họ và tên</label>
            <input
              type="text"
              required
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className="w-full bg-[#FAF8F3] border border-[#D8CEBC] rounded-lg px-3.5 py-2.5 text-sm text-[#1F241D] focus:outline-none focus:border-[#3D4A35]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#555D51] mb-1">Số điện thoại</label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="0372638026"
              className="w-full bg-[#FAF8F3] border border-[#D8CEBC] rounded-lg px-3.5 py-2.5 text-sm text-[#1F241D] focus:outline-none focus:border-[#3D4A35]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#555D51] mb-1">Địa chỉ nhận hàng</label>
            <textarea
              rows={2}
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="Địa chỉ giao hàng của bạn..."
              className="w-full bg-[#FAF8F3] border border-[#D8CEBC] rounded-lg px-3.5 py-2.5 text-sm text-[#1F241D] focus:outline-none focus:border-[#3D4A35]"
            />
          </div>
          <button
            type="submit"
            disabled={saving}
            className="w-full py-2.5 bg-[#3D4A35] text-[#FAF8F3] text-sm font-medium rounded-lg hover:bg-[#303B2A] disabled:opacity-50 transition-colors cursor-pointer"
          >
            {saving ? 'Đang lưu...' : 'Lưu thông tin'}
          </button>
        </form>

        {/* Personal Order History */}
        <div className="lg:col-span-7 space-y-4">
          <h2 className="font-display text-2xl font-semibold text-[#1F241D]">
            Lịch sử đơn hàng ({myOrders.length})
          </h2>

          {myOrders.length === 0 ? (
            <div className="bg-[#F3EFE6] border border-[#E8E1D3] rounded-xl p-10 text-center">
              <Package className="w-8 h-8 text-[#7B8376] mx-auto mb-2" />
              <p className="text-sm text-[#555D51]">Bạn chưa có đơn hàng nào được ghi nhận.</p>
            </div>
          ) : (
            myOrders.map((ord) => (
              <div
                key={ord.id}
                className="bg-[#F3EFE6] border border-[#E8E1D3] rounded-xl p-5 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <span className="font-mono text-sm font-semibold text-[#1F241D]">
                      {ord.orderCode}
                    </span>
                    <span className="text-xs text-[#555D51] ml-3 tabular-nums">
                      {formatDateTimeVN(ord.createdAtMs)}
                    </span>
                  </div>
                  <span
                    className={`px-2.5 py-1 rounded-md border text-xs font-medium ${
                      ORDER_STATUS_STYLES[ord.status]
                    }`}
                  >
                    {ORDER_STATUS_LABELS[ord.status]}
                  </span>
                </div>
                <p className="text-sm text-[#555D51]">{ord.itemSummary}</p>
                <div className="flex items-center justify-between pt-2 border-t border-[#E8E1D3]">
                  <span className="text-sm font-semibold text-[#1F241D] tabular-nums">
                    Tổng: {formatVND(ord.totalAmount)}
                  </span>
                  <button
                    type="button"
                    onClick={() => onTrackOrder(ord.orderCode)}
                    className="text-xs font-medium text-[#3D4A35] hover:underline cursor-pointer"
                  >
                    Xem hành trình đơn →
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
