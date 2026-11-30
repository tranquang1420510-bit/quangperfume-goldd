import React, { useState } from 'react';
import { Globe, KeyRound, ShieldCheck, Trash2, UserPlus } from 'lucide-react';
import { deleteDoc, doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { useApp } from '../../contexts/AppContext';
import { initGA4 } from '../../lib/analytics';
import { db, handleFirestoreError, OperationType } from '../../lib/firebase';
import { StaffRoleType } from '../../types';

export const AdminSettingsPanel: React.FC = () => {
  const { isOwner, user, staffRoles, staffInvites, settings, showToast } = useApp();

  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteName, setInviteName] = useState('');
  const [inviteRole, setInviteRole] = useState<StaffRoleType>('staff');

  const [gaId, setGaId] = useState(settings.gaMeasurementId);
  const [promoText, setPromoText] = useState(settings.promoBannerText);
  const [promoActive, setPromoActive] = useState(settings.promoActive);
  const [freeThreshold, setFreeThreshold] = useState(settings.freeShippingThreshold);
  const [savingSettings, setSavingSettings] = useState(false);

  const handleInviteStaff = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isOwner) return;
    const cleanEmail = inviteEmail.trim().toLowerCase();
    if (!cleanEmail.includes('@') || !inviteName.trim()) {
      showToast('Vui lòng nhập email Google và họ tên nhân viên hợp lệ.');
      return;
    }

    try {
      await setDoc(doc(db, 'staff_invites', cleanEmail), {
        email: cleanEmail,
        displayName: inviteName.trim().slice(0, 120),
        role: inviteRole,
        invitedBy: (user?.email || 'owner').toLowerCase(),
        createdAt: serverTimestamp(),
      });
      setInviteEmail('');
      setInviteName('');
      showToast(`Đã cấp quyền ${inviteRole === 'owner' ? 'Chủ cửa hàng' : 'Nhân viên'} cho ${cleanEmail}.`);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `staff_invites/${cleanEmail}`);
    }
  };

  const handleRevokeInvite = async (email: string) => {
    if (!isOwner) return;
    await deleteDoc(doc(db, 'staff_invites', email));
    showToast(`Đã thu hồi lời mời của ${email}.`);
  };

  const handleRevokeStaff = async (uid: string, email: string) => {
    if (!isOwner || uid === user?.uid) return;
    await deleteDoc(doc(db, 'staff_roles', uid));
    showToast(`Đã thu hồi quyền truy cập của ${email}.`);
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isOwner) return;
    setSavingSettings(true);
    try {
      const cleanGa = gaId.trim().toUpperCase();
      await setDoc(doc(db, 'settings', 'store'), {
        gaMeasurementId: cleanGa.slice(0, 40),
        promoBannerText: promoText.trim().slice(0, 200),
        promoActive,
        freeShippingThreshold: Math.max(0, Number(freeThreshold) || 0),
        updatedAt: serverTimestamp(),
      });
      if (cleanGa) initGA4(cleanGa);
      showToast('Đã lưu cấu hình hệ thống và Google Analytics 4.');
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'settings/store');
    } finally {
      setSavingSettings(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* RBAC Management */}
      <div className="bg-[#FAF8F3] border border-[#E8E1D3] rounded-xl p-6 space-y-5">
        <div className="flex items-center gap-2.5">
          <ShieldCheck className="w-5 h-5 text-[#3D4A35]" />
          <h3 className="font-display text-2xl font-semibold text-[#1F241D]">
            Phân quyền Chủ cửa hàng & Nhân viên (RBAC)
          </h3>
        </div>

        {!isOwner ? (
          <p className="text-sm text-[#555D51]">
            Bạn đang đăng nhập với quyền <strong>Nhân viên</strong>. Chỉ Chủ cửa hàng mới có thể cấp
            hoặc thu hồi quyền truy cập quản trị.
          </p>
        ) : (
          <>
            <form onSubmit={handleInviteStaff} className="grid grid-cols-1 md:grid-cols-4 gap-3">
              <input
                type="email"
                required
                value={inviteEmail}
                onChange={(e) => setInviteEmail(e.target.value)}
                placeholder="Email Google nhân viên..."
                className="bg-[#F3EFE6] border border-[#D8CEBC] rounded-lg px-3.5 py-2 text-sm"
              />
              <input
                type="text"
                required
                value={inviteName}
                onChange={(e) => setInviteName(e.target.value)}
                placeholder="Họ và tên..."
                className="bg-[#F3EFE6] border border-[#D8CEBC] rounded-lg px-3.5 py-2 text-sm"
              />
              <select
                value={inviteRole}
                onChange={(e) => setInviteRole(e.target.value as StaffRoleType)}
                className="bg-[#F3EFE6] border border-[#D8CEBC] rounded-lg px-3.5 py-2 text-sm"
              >
                <option value="staff">Nhân viên (Đơn hàng & Sản phẩm)</option>
                <option value="owner">Chủ cửa hàng (Toàn quyền)</option>
              </select>
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 px-4 py-2 bg-[#3D4A35] text-[#FAF8F3] text-xs font-medium rounded-lg hover:bg-[#303B2A] cursor-pointer"
              >
                <UserPlus className="w-4 h-4" />
                Cấp quyền truy cập
              </button>
            </form>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
              <div className="bg-[#F3EFE6] border border-[#E8E1D3] rounded-xl p-4 space-y-2.5">
                <p className="text-xs uppercase tracking-wider font-semibold text-[#555D51]">
                  Tài khoản đang hoạt động
                </p>
                <div className="flex items-center justify-between text-sm py-2 border-b border-[#E8E1D3]">
                  <div>
                    <p className="font-medium text-[#1F241D]">tranquang1420510@gmail.com</p>
                    <p className="text-xs text-[#5E6E52]">Chủ cửa hàng gốc (Root Owner)</p>
                  </div>
                </div>
                {staffRoles.map((sr) => (
                  <div
                    key={sr.uid}
                    className="flex items-center justify-between text-sm py-2 border-b border-[#E8E1D3] last:border-b-0"
                  >
                    <div>
                      <p className="font-medium text-[#1F241D]">{sr.displayName}</p>
                      <p className="text-xs text-[#555D51]">
                        {sr.email} · {sr.role === 'owner' ? 'Chủ cửa hàng' : 'Nhân viên'}
                      </p>
                    </div>
                    {sr.uid !== user?.uid && (
                      <button
                        type="button"
                        onClick={() => void handleRevokeStaff(sr.uid, sr.email)}
                        className="p-1.5 text-rose-700 hover:bg-rose-50 rounded cursor-pointer"
                        title="Thu hồi quyền"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                ))}
              </div>

              <div className="bg-[#F3EFE6] border border-[#E8E1D3] rounded-xl p-4 space-y-2.5">
                <p className="text-xs uppercase tracking-wider font-semibold text-[#555D51]">
                  Email đã cấp quyền (chờ đăng nhập lần đầu)
                </p>
                {staffInvites.length === 0 ? (
                  <p className="text-xs text-[#7B8376]">Chưa có lời mời bổ sung nào.</p>
                ) : (
                  staffInvites.map((inv) => (
                    <div
                      key={inv.email}
                      className="flex items-center justify-between text-sm py-2 border-b border-[#E8E1D3] last:border-b-0"
                    >
                      <div>
                        <p className="font-medium text-[#1F241D]">{inv.displayName}</p>
                        <p className="text-xs text-[#555D51]">
                          {inv.email} · {inv.role === 'owner' ? 'Chủ cửa hàng' : 'Nhân viên'}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => void handleRevokeInvite(inv.email)}
                        className="p-1.5 text-rose-700 hover:bg-rose-50 rounded cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          </>
        )}
      </div>

      {/* GA4 & Storefront Settings */}
      <form
        onSubmit={handleSaveSettings}
        className="bg-[#FAF8F3] border border-[#E8E1D3] rounded-xl p-6 space-y-4"
      >
        <div className="flex items-center gap-2.5">
          <KeyRound className="w-5 h-5 text-[#3D4A35]" />
          <h3 className="font-display text-2xl font-semibold text-[#1F241D]">
            Cấu hình Google Analytics 4 & Cửa hàng
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-[#555D51] mb-1">
              GA4 Measurement ID (ví dụ: G-ABC123XYZ)
            </label>
            <input
              type="text"
              disabled={!isOwner}
              value={gaId}
              onChange={(e) => setGaId(e.target.value)}
              placeholder="G-XXXXXXXXXX"
              className="w-full bg-[#F3EFE6] border border-[#D8CEBC] rounded-lg px-3.5 py-2 text-sm font-mono"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#555D51] mb-1">
              Ngưỡng miễn phí vận chuyển (₫)
            </label>
            <input
              type="number"
              disabled={!isOwner}
              value={freeThreshold}
              onChange={(e) => setFreeThreshold(Number(e.target.value))}
              className="w-full bg-[#F3EFE6] border border-[#D8CEBC] rounded-lg px-3.5 py-2 text-sm font-mono tabular-nums"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-[#555D51] mb-1">
            Nội dung thanh thông báo khuyến mãi đầu trang
          </label>
          <input
            type="text"
            disabled={!isOwner}
            value={promoText}
            onChange={(e) => setPromoText(e.target.value)}
            className="w-full bg-[#F3EFE6] border border-[#D8CEBC] rounded-lg px-3.5 py-2 text-sm"
          />
        </div>

        <label className="inline-flex items-center gap-2 text-xs cursor-pointer">
          <input
            type="checkbox"
            disabled={!isOwner}
            checked={promoActive}
            onChange={(e) => setPromoActive(e.target.checked)}
            className="accent-[#3D4A35]"
          />
          <span>Hiển thị thanh thông báo ưu đãi ở đầu website</span>
        </label>

        {isOwner && (
          <div>
            <button
              type="submit"
              disabled={savingSettings}
              className="px-5 py-2.5 bg-[#3D4A35] text-[#FAF8F3] text-xs font-medium rounded-lg hover:bg-[#303B2A] cursor-pointer"
            >
              {savingSettings ? 'Đang lưu...' : 'Lưu cấu hình hệ thống'}
            </button>
          </div>
        )}
      </form>

      {/* Deployment & Tracking Setup Guide */}
      <div className="bg-[#FAF8F3] border border-[#E8E1D3] rounded-xl p-6 space-y-4">
        <div className="flex items-center gap-2.5">
          <Globe className="w-5 h-5 text-[#3D4A35]" />
          <h3 className="font-display text-2xl font-semibold text-[#1F241D]">
            Hướng dẫn triển khai website & hệ thống đo lường thực tế
          </h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-[#555D51]">
          <div className="bg-[#F3EFE6] border border-[#E8E1D3] rounded-xl p-4 space-y-2">
            <p className="font-semibold text-[#1F241D]">1. Triển khai website lên Internet</p>
            <p>
              • Chạy lệnh <code className="font-mono text-xs bg-[#FAF8F3] px-1.5 py-0.5 rounded">npm run build</code> để đóng gói tối ưu SEO và tốc độ tải trang vào thư mục <code className="font-mono text-xs">dist/</code>.
            </p>
            <p>
              • Triển khai trực tiếp qua nút Share/Deploy của AI Studio hoặc kết nối tên miền riêng (ví dụ: <em>mqperfume.vn</em>) trên Firebase Hosting / Cloud Run.
            </p>
            <p>
              • Thêm tên miền chính thức vào mục <strong>Authentication → Settings → Authorized domains</strong> trong Firebase Console để đăng nhập Google hoạt động trơn tru.
            </p>
          </div>
          <div className="bg-[#F3EFE6] border border-[#E8E1D3] rounded-xl p-4 space-y-2">
            <p className="font-semibold text-[#1F241D]">2. Cấu hình Google Analytics 4 (GA4)</p>
            <p>
              • Tạo thuộc tính (Property) mới tại <strong>analytics.google.com</strong> và lấy mã đo lường dạng <code className="font-mono text-xs bg-[#FAF8F3] px-1.5 py-0.5 rounded">G-XXXXXXXXXX</code>.
            </p>
            <p>
              • Nhập mã vào ô <strong>GA4 Measurement ID</strong> ở trên và bấm Lưu cấu hình (hoặc đặt biến <code className="font-mono text-xs">VITE_GA_MEASUREMENT_ID</code>).
            </p>
            <p>
              • Hệ thống tự động bắn các sự kiện chuẩn GA4: <code className="font-mono text-xs">page_view</code>, <code className="font-mono text-xs">view_item</code>, <code className="font-mono text-xs">add_to_cart</code>, <code className="font-mono text-xs">begin_checkout</code> và <code className="font-mono text-xs">purchase</code> (chống trùng lặp khi tải lại trang).
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
