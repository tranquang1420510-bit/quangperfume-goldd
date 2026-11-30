import React, { useState } from 'react';
import { Clock, Mail, MapPin, Phone, Send } from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import { STUDIO_IMAGES } from '../data/catalogSeed';
import { RouteView } from '../types';

interface InfoPagesViewProps {
  page: Extract<
    RouteView,
    'about' | 'contact' | 'policy-purchase' | 'policy-shipping' | 'policy-return' | 'policy-privacy'
  >;
  onNavigate: (route: RouteView) => void;
}

export const InfoPagesView: React.FC<InfoPagesViewProps> = ({ page, onNavigate }) => {
  const { showToast } = useApp();
  const [contactForm, setContactForm] = useState({ name: '', phone: '', message: '' });
  const [sent, setSent] = useState(false);

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactForm.name.trim() || !contactForm.phone.trim()) return;
    setSent(true);
    showToast('Đã ghi nhận yêu cầu tư vấn. MQ Perfume sẽ liên hệ lại sớm nhất.');
    setContactForm({ name: '', phone: '', message: '' });
  };

  if (page === 'about') {
    return (
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12 sm:py-16 space-y-12">
        <div className="text-center max-w-3xl mx-auto">
          <p className="text-xs uppercase tracking-[0.2em] text-[#5E6E52] font-medium">
            Nước Hoa Minh Quang Perfume
          </p>
          <h1 className="font-display text-4xl sm:text-5xl font-semibold text-[#1F241D] mt-2">
            Khí chất tạo nên đẳng cấp - hương thơm định vị bản thân
          </h1>
          <p className="text-base text-[#555D51] mt-4 leading-relaxed">
            Tại MQ Perfume, mỗi giọt hương là một tác phẩm nghệ thuật kể câu chuyện riêng về bản lĩnh,
            gu thẩm mỹ và cảm xúc của người sở hữu.
          </p>
        </div>

        <div className="rounded-2xl overflow-hidden border border-[#E8E1D3] aspect-[16/9]">
          <img
            src={STUDIO_IMAGES.atelier}
            alt="Atelier Nước Hoa Minh Quang Perfume"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-[#F3EFE6] border border-[#E8E1D3] rounded-xl p-6">
            <h2 className="font-display text-2xl font-semibold text-[#1F241D]">
              Tuyển chọn khắt khe
            </h2>
            <p className="text-sm text-[#555D51] mt-2 leading-relaxed">
              100% sản phẩm chính hãng từ các nhà mốt danh tiếng như Dior, Chanel, YSL, Hermès, Tom
              Ford, Le Labo và Maison Francis Kurkdjian.
            </p>
          </div>
          <div className="bg-[#F3EFE6] border border-[#E8E1D3] rounded-xl p-6">
            <h2 className="font-display text-2xl font-semibold text-[#1F241D]">
              Dung tích linh hoạt
            </h2>
            <p className="text-sm text-[#555D51] mt-2 leading-relaxed">
              Cung cấp đầy đủ phiên bản chiết chuẩn 10ml tiện mang theo, chai 50ml và fullbox 100ml
              để bạn dễ dàng trải nghiệm và sưu tầm.
            </p>
          </div>
          <div className="bg-[#F3EFE6] border border-[#E8E1D3] rounded-xl p-6">
            <h2 className="font-display text-2xl font-semibold text-[#1F241D]">
              Tư vấn theo cá tính
            </h2>
            <p className="text-sm text-[#555D51] mt-2 leading-relaxed">
              Đội ngũ tư vấn am hiểu tầng hương sẵn sàng gợi ý mùi hương phù hợp với môi trường làm
              việc, hẹn hò hoặc quà tặng doanh nhân.
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (page === 'contact') {
    return (
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
        <div className="mb-10">
          <p className="text-xs uppercase tracking-[0.2em] text-[#5E6E52] font-medium">
            Kết nối cùng MQ Perfume
          </p>
          <h1 className="font-display text-4xl sm:text-5xl font-semibold text-[#1F241D] mt-1">
            Liên hệ & Tư vấn mùi hương
          </h1>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-5 bg-[#F3EFE6] border border-[#E8E1D3] rounded-2xl p-6 sm:p-8 space-y-6">
            <h2 className="font-display text-2xl font-semibold text-[#1F241D]">
              Showroom Nước Hoa Minh Quang
            </h2>
            <ul className="space-y-4 text-sm text-[#1F241D]">
              <li className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-[#3D4A35] shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold">Địa chỉ cửa hàng</p>
                  <p className="text-[#555D51]">306/22 Hoàng Văn Thụ - Phường Quy Nhơn - Tỉnh Gia Lai</p>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <Phone className="w-5 h-5 text-[#3D4A35] shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold">Hotline đặt hàng</p>
                  <a href="tel:0372638026" className="text-[#3D4A35] font-medium tabular-nums">
                    0372638026
                  </a>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <Mail className="w-5 h-5 text-[#3D4A35] shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold">Email hỗ trợ</p>
                  <a href="mailto:tranquang1420510@gmail.com" className="text-[#3D4A35]">
                    tranquang1420510@gmail.com
                  </a>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <Clock className="w-5 h-5 text-[#3D4A35] shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold">Giờ phục vụ</p>
                  <p className="text-[#555D51]">08:30 - 21:30 hàng ngày</p>
                </div>
              </li>
            </ul>
          </div>

          <form
            onSubmit={handleContactSubmit}
            className="lg:col-span-7 bg-[#F3EFE6] border border-[#E8E1D3] rounded-2xl p-6 sm:p-8 space-y-4"
          >
            <h2 className="font-display text-2xl font-semibold text-[#1F241D]">
              Gửi tin nhắn tư vấn
            </h2>
            {sent && (
              <div className="p-3 rounded-lg bg-[#EAECE6] border border-[#C9D0C0] text-xs text-[#3D4A35]">
                Yêu cầu của bạn đã được ghi nhận. Bạn cũng có thể gọi trực tiếp hotline 0372638026
                từ 08:30 – 21:30 hàng ngày.
              </div>
            )}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#555D51] mb-1">Họ và tên *</label>
                <input
                  type="text"
                  required
                  value={contactForm.name}
                  onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
                  className="w-full bg-[#FAF8F3] border border-[#D8CEBC] rounded-lg px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#3D4A35]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#555D51] mb-1">Số điện thoại *</label>
                <input
                  type="tel"
                  required
                  value={contactForm.phone}
                  onChange={(e) => setContactForm({ ...contactForm, phone: e.target.value })}
                  className="w-full bg-[#FAF8F3] border border-[#D8CEBC] rounded-lg px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#3D4A35]"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#555D51] mb-1">
                Nhu cầu mùi hương hoặc câu hỏi
              </label>
              <textarea
                rows={4}
                value={contactForm.message}
                onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
                placeholder="Ví dụ: Cần tư vấn nước hoa nam đi làm văn phòng, độ lưu hương 8 tiếng..."
                className="w-full bg-[#FAF8F3] border border-[#D8CEBC] rounded-lg px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#3D4A35]"
              />
            </div>
            <button
              type="submit"
              className="inline-flex items-center gap-2 px-6 py-3 bg-[#3D4A35] text-[#FAF8F3] text-sm font-medium rounded-lg hover:bg-[#303B2A] transition-colors cursor-pointer"
            >
              <Send className="w-4 h-4" />
              Gửi yêu cầu tư vấn
            </button>
          </form>
        </div>
      </div>
    );
  }

  const policyContent: Record<
    'policy-purchase' | 'policy-shipping' | 'policy-return' | 'policy-privacy',
    { title: string; sections: Array<{ heading: string; body: string }> }
  > = {
    'policy-purchase': {
      title: 'Chính sách mua hàng',
      sections: [
        {
          heading: '1. Đặt hàng trực tuyến & Qua Hotline',
          body: 'Quý khách có thể đặt hàng trực tiếp trên website MQ Perfume hoặc liên hệ Hotline 0372638026 (08:30 – 21:30 hàng ngày) để được tư vấn chọn dung tích 10ml, 50ml, 100ml và set quà tặng.',
        },
        {
          heading: '2. Xác nhận đơn hàng minh bạch',
          body: 'Sau khi đặt hàng thành công, hệ thống cấp mã đơn hàng riêng để quý khách theo dõi tiến độ. Nhân viên MQ Perfume sẽ liên hệ xác nhận trước khi đóng gói và bàn giao vận chuyển.',
        },
        {
          heading: '3. Phương thức thanh toán linh hoạt',
          body: 'Hỗ trợ thanh toán khi nhận hàng (COD), chuyển khoản ngân hàng và ví điện tử MoMo với thông tin minh bạch trên từng hóa đơn.',
        },
      ],
    },
    'policy-shipping': {
      title: 'Chính sách vận chuyển',
      sections: [
        {
          heading: '1. Phạm vi & Thời gian giao hàng',
          body: 'MQ Perfume giao hàng toàn quốc. Khu vực nội tỉnh nhận hàng trong 24 giờ; các tỉnh thành lớn (TP.HCM, Hà Nội, Đà Nẵng) từ 2–3 ngày làm việc.',
        },
        {
          heading: '2. Chi phí vận chuyển',
          body: 'Miễn phí vận chuyển toàn quốc cho đơn hàng từ 2.000.000₫ trở lên. Đơn hàng dưới 2.000.000₫ áp dụng mức phí đồng giá 30.000₫.',
        },
        {
          heading: '3. Đóng gói chống sốc tiêu chuẩn',
          body: 'Tất cả chai nước hoa thủy tinh được bọc nhiều lớp chống sốc, niêm phong hộp chắc chắn và cho phép đồng kiểm ngoại quan trước khi thanh toán.',
        },
      ],
    },
    'policy-return': {
      title: 'Chính sách đổi trả & Bảo hành',
      sections: [
        {
          heading: '1. Điều kiện đổi trả trong 7 ngày',
          body: 'Hỗ trợ đổi mới 100% trong vòng 7 ngày kể từ khi nhận hàng nếu sản phẩm bị lỗi vòi xịt, nứt vỡ do vận chuyển hoặc giao nhầm dung tích/mùi hương.',
        },
        {
          heading: '2. Cam kết chính hãng trọn đời',
          body: 'MQ Perfume hoàn tiền 200% nếu phát hiện sản phẩm không chính hãng. Với sản phẩm còn nguyên seal màng co chưa sử dụng, quý khách được hỗ trợ đổi sang mùi hương khác trong 7 ngày.',
        },
        {
          heading: '3. Quy trình tiếp nhận nhanh',
          body: 'Quý khách chỉ cần cung cấp mã đơn hàng và hình ảnh/video mở hộp qua hotline 0372638026 hoặc email tranquang1420510@gmail.com.',
        },
      ],
    },
    'policy-privacy': {
      title: 'Chính sách bảo mật thông tin',
      sections: [
        {
          heading: '1. Mục đích thu thập thông tin',
          body: 'Họ tên, số điện thoại, địa chỉ nhận hàng và email chỉ được sử dụng để xử lý đơn hàng, giao nhận và hỗ trợ bảo hành sản phẩm cho quý khách.',
        },
        {
          heading: '2. Bảo vệ dữ liệu khách hàng',
          body: 'Dữ liệu cá nhân và lịch sử mua hàng được lưu trữ trên hệ thống bảo mật phân quyền nghiêm ngặt. Chỉ chủ cửa hàng và nhân viên được cấp quyền mới có thể xem thông tin đơn hàng để xử lý giao vận.',
        },
        {
          heading: '3. Cam kết không chia sẻ cho bên thứ ba',
          body: 'MQ Perfume tuyệt đối không bán, trao đổi hay chia sẻ thông tin khách hàng cho bất kỳ bên thứ ba nào ngoài đơn vị vận chuyển phục vụ giao hàng.',
        },
      ],
    },
  };

  const activePolicy = policyContent[page];

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
      <div className="mb-8 pb-6 border-b border-[#E8E1D3]">
        <p className="text-xs uppercase tracking-[0.2em] text-[#5E6E52] font-medium">
          Quy định & Cam kết
        </p>
        <h1 className="font-display text-4xl sm:text-5xl font-semibold text-[#1F241D] mt-1">
          {activePolicy.title}
        </h1>
      </div>

      <div className="space-y-6">
        {activePolicy.sections.map((sec) => (
          <div key={sec.heading} className="bg-[#F3EFE6] border border-[#E8E1D3] rounded-xl p-6">
            <h2 className="font-display text-2xl font-semibold text-[#1F241D]">{sec.heading}</h2>
            <p className="text-sm text-[#555D51] mt-2 leading-relaxed">{sec.body}</p>
          </div>
        ))}
      </div>

      <div className="mt-10 flex flex-wrap gap-3">
        <button
          type="button"
          onClick={() => onNavigate('products')}
          className="px-5 py-2.5 bg-[#3D4A35] text-[#FAF8F3] text-sm font-medium rounded-lg hover:bg-[#303B2A] transition-colors cursor-pointer"
        >
          Tiếp tục mua sắm
        </button>
        <button
          type="button"
          onClick={() => onNavigate('contact')}
          className="px-5 py-2.5 bg-[#F3EFE6] border border-[#D8CEBC] text-[#1F241D] text-sm font-medium rounded-lg hover:border-[#3D4A35] transition-colors cursor-pointer"
        >
          Liên hệ hỗ trợ
        </button>
      </div>
    </div>
  );
};
