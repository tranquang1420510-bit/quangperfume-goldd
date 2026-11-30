import React from 'react';
import { Clock, Mail, MapPin, Phone, ShieldCheck } from 'lucide-react';
import { RouteView } from '../types';

interface FooterProps {
  onNavigate: (route: RouteView) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  return (
    <footer className="bg-[#242C1F] text-[#E8E1D3] border-t border-[#3D4A35]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
        <div>
          <p className="font-display text-2xl font-semibold text-[#FAF8F3] tracking-tight">
            MQ Perfume
          </p>
          <p className="text-xs tracking-widest uppercase text-[#C5A46D] mt-1 mb-4">
            Nước Hoa Minh Quang Perfume
          </p>
          <p className="text-sm text-[#D8CEBC] leading-relaxed">
            “Khí chất tạo nên đẳng cấp - hương thơm định vị bản thân”. Mang đến trải nghiệm thưởng
            thức mùi hương tinh tế, chính hãng và tận tâm.
          </p>
        </div>

        <div>
          <h3 className="font-sans text-sm font-semibold text-[#FAF8F3] uppercase tracking-wider mb-4">
            Thông tin liên hệ
          </h3>
          <ul className="space-y-3 text-sm text-[#D8CEBC]">
            <li className="flex items-start gap-2.5">
              <MapPin className="w-4 h-4 text-[#C5A46D] shrink-0 mt-0.5" />
              <span>306/22 Hoàng Văn Thụ - Phường Quy Nhơn - Tỉnh Gia Lai</span>
            </li>
            <li className="flex items-center gap-2.5">
              <Phone className="w-4 h-4 text-[#C5A46D] shrink-0" />
              <a href="tel:0372638026" className="hover:text-[#FAF8F3] tabular-nums">
                Hotline: 0372638026
              </a>
            </li>
            <li className="flex items-center gap-2.5">
              <Mail className="w-4 h-4 text-[#C5A46D] shrink-0" />
              <a href="mailto:tranquang1420510@gmail.com" className="hover:text-[#FAF8F3] break-all">
                tranquang1420510@gmail.com
              </a>
            </li>
            <li className="flex items-center gap-2.5">
              <Clock className="w-4 h-4 text-[#C5A46D] shrink-0" />
              <span>08:30 - 21:30 hàng ngày</span>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="font-sans text-sm font-semibold text-[#FAF8F3] uppercase tracking-wider mb-4">
            Hỗ trợ & Chính sách
          </h3>
          <ul className="space-y-2.5 text-sm text-[#D8CEBC]">
            <li>
              <button
                type="button"
                onClick={() => onNavigate('order-tracking')}
                className="hover:text-[#C5A46D] transition-colors cursor-pointer"
              >
                Theo dõi đơn hàng
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onNavigate('policy-purchase')}
                className="hover:text-[#C5A46D] transition-colors cursor-pointer"
              >
                Chính sách mua hàng
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onNavigate('policy-shipping')}
                className="hover:text-[#C5A46D] transition-colors cursor-pointer"
              >
                Chính sách vận chuyển
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onNavigate('policy-return')}
                className="hover:text-[#C5A46D] transition-colors cursor-pointer"
              >
                Chính sách đổi trả
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onNavigate('policy-privacy')}
                className="hover:text-[#C5A46D] transition-colors cursor-pointer"
              >
                Chính sách bảo mật
              </button>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="font-sans text-sm font-semibold text-[#FAF8F3] uppercase tracking-wider mb-4">
            Thương hiệu & Quản trị
          </h3>
          <ul className="space-y-2.5 text-sm text-[#D8CEBC]">
            <li>
              <button
                type="button"
                onClick={() => onNavigate('about')}
                className="hover:text-[#C5A46D] transition-colors cursor-pointer"
              >
                Giới thiệu MQ Perfume
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onNavigate('contact')}
                className="hover:text-[#C5A46D] transition-colors cursor-pointer"
              >
                Liên hệ tư vấn mùi hương
              </button>
            </li>
            <li className="pt-2">
              <button
                type="button"
                onClick={() => onNavigate('admin')}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-[#5E6E52] text-xs font-medium text-[#FAF8F3] hover:bg-[#3D4A35] transition-colors cursor-pointer"
              >
                <ShieldCheck className="w-4 h-4 text-[#C5A46D]" />
                Cổng quản trị cửa hàng
              </button>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-[#3D4A35]/70 py-5 px-4 text-center text-xs text-[#9BA394]">
        © {new Date().getFullYear()} Nước Hoa Minh Quang Perfume (MQ Perfume). Bảo lưu mọi quyền.
      </div>
    </footer>
  );
};
