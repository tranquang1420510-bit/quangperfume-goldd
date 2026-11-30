import React from 'react';
import { ArrowLeft, Lock, ShieldAlert } from 'lucide-react';
import { useApp } from '../../contexts/AppContext';

interface AdminLoginGateProps {
  onBackToStore: () => void;
}

export const AdminLoginGate: React.FC<AdminLoginGateProps> = ({ onBackToStore }) => {
  const { user, authReady, isAdminOrStaff, signInWithGoogle, signOutUser } = useApp();

  if (!authReady) {
    return (
      <div className="min-h-screen bg-[#FAF8F3] flex items-center justify-center p-6">
        <p className="text-sm text-[#555D51]">Đang kiểm tra phiên đăng nhập quản trị...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAF8F3] flex items-center justify-center p-6">
      <div className="max-w-md w-full bg-[#F3EFE6] border border-[#E8E1D3] rounded-2xl p-8 text-center space-y-5">
        <div className="w-12 h-12 rounded-xl bg-[#3D4A35] text-[#C5A46D] flex items-center justify-center mx-auto">
          {user && !isAdminOrStaff ? <ShieldAlert className="w-6 h-6" /> : <Lock className="w-6 h-6" />}
        </div>

        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-[#5E6E52] font-medium">
            MQ Perfume · Quản trị nội bộ
          </p>
          <h1 className="font-display text-3xl font-semibold text-[#1F241D] mt-1">
            {user && !isAdminOrStaff ? 'Không có quyền truy cập' : 'Đăng nhập quản trị'}
          </h1>
        </div>

        {!user ? (
          <>
            <p className="text-sm text-[#555D51] leading-relaxed">
              Khu vực này chỉ dành riêng cho Chủ cửa hàng và Nhân viên được cấp quyền tại Nước Hoa
              Minh Quang Perfume.
            </p>
            <button
              type="button"
              onClick={() => void signInWithGoogle()}
              className="w-full py-3 bg-[#3D4A35] text-[#FAF8F3] text-sm font-medium rounded-lg hover:bg-[#303B2A] transition-colors cursor-pointer"
            >
              Đăng nhập bằng tài khoản Google quản trị
            </button>
          </>
        ) : (
          <>
            <p className="text-sm text-[#555D51] leading-relaxed">
              Tài khoản <span className="font-medium text-[#1F241D]">{user.email}</span> hiện chưa
              được cấp quyền Chủ cửa hàng hoặc Nhân viên. Vui lòng liên hệ quản trị viên để được
              phân quyền.
            </p>
            <button
              type="button"
              onClick={() => void signOutUser()}
              className="w-full py-2.5 bg-[#FAF8F3] border border-[#D8CEBC] text-[#1F241D] text-sm font-medium rounded-lg hover:border-[#3D4A35] transition-colors cursor-pointer"
            >
              Đăng xuất và đổi tài khoản khác
            </button>
          </>
        )}

        <div className="pt-4 border-t border-[#E8E1D3]">
          <button
            type="button"
            onClick={onBackToStore}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#3D4A35] hover:underline cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Quay lại trang bán hàng MQ Perfume
          </button>
        </div>
      </div>
    </div>
  );
};
