import React, { useMemo, useState } from 'react';
import { ArrowRight, Award, ShieldCheck, Star, Truck } from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import { STUDIO_IMAGES } from '../data/catalogSeed';
import { CategoryType, GenderType, Product, RouteView } from '../types';
import { ProductCard } from './ProductCard';

interface HomeViewProps {
  onSelectProduct: (product: Product) => void;
  onNavigate: (
    route: RouteView,
    opts?: {
      gender?: GenderType | 'all';
      category?: CategoryType | 'all';
      onlySale?: boolean;
      search?: string;
    }
  ) => void;
}

export const HomeView: React.FC<HomeViewProps> = ({ onSelectProduct, onNavigate }) => {
  const { products, reviews } = useApp();
  const [showcaseTab, setShowcaseTab] = useState<'bestseller' | 'new' | 'sale'>('bestseller');

  const showcasedProducts = useMemo(() => {
    if (showcaseTab === 'bestseller') return products.filter((p) => p.isBestSeller).slice(0, 6);
    if (showcaseTab === 'new') return products.filter((p) => p.isNew).slice(0, 6);
    return products.filter((p) => p.isOnSale).slice(0, 6);
  }, [products, showcaseTab]);

  const highlightedReviews = useMemo(() => {
    if (reviews.length > 0) return reviews.slice(0, 3);
    return [
      {
        id: 'r1',
        productId: 'bleu-de-chanel-edp',
        userId: 'guest',
        userName: 'Nguyễn Minh Quân · Quy Nhơn',
        rating: 5,
        comment:
          'Mùi hương Bleu de Chanel EDP chuẩn chỉnh, lưu hương trên áo đến cuối ngày. Hộp đóng gói cẩn thận và tư vấn rất tinh tế.',
        createdAtMs: 0,
      },
      {
        id: 'r2',
        productId: 'ysl-libre-edp',
        userId: 'guest',
        userName: 'Trần Bảo Ngọc · TP. HCM',
        rating: 5,
        comment:
          'Mình đặt bản chiết 10ml YSL Libre dùng thử trước khi mua fullbox 100ml. Rất thích sự chỉn chu và giao hàng nhanh của MQ Perfume.',
        createdAtMs: 0,
      },
      {
        id: 'r3',
        productId: 'baccarat-rouge-540',
        userId: 'guest',
        userName: 'Lê Hoàng Khang · Đà Nẵng',
        rating: 5,
        comment:
          'Set quà tặng màu xanh olive sang trọng vượt mong đợi. Baccarat Rouge 540 đúng chất niche đẳng cấp.',
        createdAtMs: 0,
      },
    ];
  }, [reviews]);

  const featuredCategories = [
    {
      title: 'Nước hoa nữ',
      subtitle: 'Thanh tao, kiêu sa & đầy cuốn hút',
      image: STUDIO_IMAGES.womens,
      action: () => onNavigate('products', { gender: 'nu', category: 'all', onlySale: false }),
    },
    {
      title: 'Nước hoa nam',
      subtitle: 'Lịch lãm, bản lĩnh & trầm ấm',
      image: STUDIO_IMAGES.mens,
      action: () => onNavigate('products', { gender: 'nam', category: 'all', onlySale: false }),
    },
    {
      title: 'Nước hoa Unisex',
      subtitle: 'Tối giản, tự do & khác biệt',
      image: STUDIO_IMAGES.unisex,
      action: () => onNavigate('products', { gender: 'unisex', category: 'all', onlySale: false }),
    },
    {
      title: 'Set quà tặng',
      subtitle: 'Hộp quà olive ép kim tinh tế',
      image: STUDIO_IMAGES.gift,
      action: () => onNavigate('products', { gender: 'all', category: 'set-qua-tang', onlySale: false }),
    },
  ];

  return (
    <div>
      {/* 1. Hero Campaign Section */}
      <section className="relative bg-[#F3EFE6] border-b border-[#E8E1D3]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-20 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          <div className="lg:col-span-5 flex flex-col justify-center">
            <p className="text-xs uppercase tracking-[0.2em] text-[#5E6E52] font-medium mb-4">
              Nước Hoa Minh Quang Perfume
            </p>
            <h1 className="font-display text-4xl sm:text-5xl lg:text-[54px] leading-[1.08] font-semibold text-[#1F241D] text-balance">
              Tỏa hương riêng – Khẳng định chất tôi
            </h1>
            <p className="mt-5 text-base text-[#555D51] leading-relaxed max-w-xl">
              “Khí chất tạo nên đẳng cấp - hương thơm định vị bản thân”. Khám phá bộ sưu tập nước hoa
              nam, nữ và unisex chính hãng được tuyển chọn khắt khe với các dung tích linh hoạt 10ml,
              50ml và 100ml.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onNavigate('products', { gender: 'all', category: 'all', onlySale: false })}
                className="inline-flex items-center gap-2 px-6 py-3 bg-[#3D4A35] text-[#FAF8F3] text-sm font-medium rounded-lg hover:bg-[#303B2A] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Khám phá ngay
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('products', { gender: 'all', category: 'all', onlySale: true })}
                className="inline-flex items-center gap-2 px-6 py-3 bg-[#FAF8F3] border border-[#D8CEBC] text-[#1F241D] text-sm font-medium rounded-lg hover:border-[#3D4A35] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Mua sắm ngay
              </button>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="relative h-full min-h-[300px] sm:min-h-[420px] rounded-2xl overflow-hidden border border-[#E8E1D3] bg-[#E8E1D3]">
              <img
                src={STUDIO_IMAGES.hero}
                alt="Nước hoa cao cấp MQ Perfume"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#1F241D]/55 via-transparent to-transparent flex items-end p-6 sm:p-8">
                <div className="text-[#FAF8F3]">
                  <p className="text-xs uppercase tracking-widest text-[#D2B47E]">
                    Bộ sưu tập chọn lọc
                  </p>
                  <p className="font-display text-2xl sm:text-3xl font-medium mt-1">
                    Từ những nốt hương kinh điển đến dòng niche độc bản
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Clean 3-pillar trust strip */}
        <div className="border-t border-[#E8E1D3] bg-[#FAF8F3]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 grid grid-cols-1 md:grid-cols-3 gap-6 text-sm text-[#555D51]">
            <div className="flex items-center gap-3">
              <ShieldCheck className="w-5 h-5 text-[#3D4A35] shrink-0" />
              <span>Cam kết 100% nước hoa chính hãng, kiểm tra hương trước khi nhận</span>
            </div>
            <div className="flex items-center gap-3">
              <Truck className="w-5 h-5 text-[#3D4A35] shrink-0" />
              <span>Miễn phí giao hàng toàn quốc cho đơn từ 2.000.000₫</span>
            </div>
            <div className="flex items-center gap-3">
              <Award className="w-5 h-5 text-[#3D4A35] shrink-0" />
              <span>Đa dạng dung tích 10ml · 50ml · 100ml phù hợp mọi nhu cầu</span>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Featured Categories */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs uppercase tracking-[0.18em] text-[#5E6E52] font-medium">
              Danh mục nổi bật
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#1F241D] mt-1">
              Chọn dấu ấn mùi hương của riêng bạn
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('products', { gender: 'all', category: 'all', onlySale: false })}
            className="text-sm font-medium text-[#3D4A35] hover:text-[#1F241D] inline-flex items-center gap-1.5 cursor-pointer self-start sm:self-auto"
          >
            Xem toàn bộ bộ sưu tập
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {featuredCategories.map((cat) => (
            <button
              key={cat.title}
              type="button"
              onClick={cat.action}
              className="group relative aspect-[4/3] rounded-xl overflow-hidden border border-[#E8E1D3] text-left cursor-pointer"
            >
              <img
                src={cat.image}
                alt={cat.title}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#1F241D]/85 via-[#1F241D]/25 to-transparent p-5 flex flex-col justify-end">
                <h3 className="font-display text-2xl font-semibold text-[#FAF8F3]">{cat.title}</h3>
                <p className="text-xs text-[#E8E1D3] mt-1">{cat.subtitle}</p>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* 3. Best Sellers / New Arrivals / Promotions Showcase */}
      <section className="bg-[#F3EFE6]/60 border-y border-[#E8E1D3] py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <div>
              <p className="text-xs uppercase tracking-[0.18em] text-[#5E6E52] font-medium">
                Tuyển chọn từ MQ Perfume
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#1F241D] mt-1">
                {showcaseTab === 'bestseller'
                  ? 'Sản phẩm bán chạy nhất'
                  : showcaseTab === 'new'
                    ? 'Sản phẩm mới ra mắt'
                    : 'Chương trình khuyến mãi'}
              </h2>
            </div>

            <div className="inline-flex items-center gap-1 p-1 bg-[#FAF8F3] border border-[#E8E1D3] rounded-lg self-start">
              <button
                type="button"
                onClick={() => setShowcaseTab('bestseller')}
                className={`px-4 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  showcaseTab === 'bestseller'
                    ? 'bg-[#3D4A35] text-[#FAF8F3]'
                    : 'text-[#555D51] hover:text-[#1F241D]'
                }`}
              >
                Bán chạy
              </button>
              <button
                type="button"
                onClick={() => setShowcaseTab('new')}
                className={`px-4 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  showcaseTab === 'new'
                    ? 'bg-[#3D4A35] text-[#FAF8F3]'
                    : 'text-[#555D51] hover:text-[#1F241D]'
                }`}
              >
                Sản phẩm mới
              </button>
              <button
                type="button"
                onClick={() => setShowcaseTab('sale')}
                className={`px-4 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  showcaseTab === 'sale'
                    ? 'bg-[#3D4A35] text-[#FAF8F3]'
                    : 'text-[#555D51] hover:text-[#1F241D]'
                }`}
              >
                Ưu đãi
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
            {showcasedProducts.map((product) => (
              <ProductCard key={product.id} product={product} onSelect={onSelectProduct} />
            ))}
          </div>

          {/* Promotion Highlight Strip */}
          <div className="mt-12 bg-[#3D4A35] text-[#FAF8F3] rounded-2xl p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-[#D2B47E]">
                Ưu đãi đặc quyền tại MQ Perfume
              </p>
              <h3 className="font-display text-2xl sm:text-3xl font-semibold mt-1">
                Giảm trực tiếp đến 10% cho bộ sưu tập bán chạy & Set quà tặng
              </h3>
              <p className="text-sm text-[#E8E1D3] mt-2">
                Áp dụng miễn phí giao hàng toàn quốc cho đơn hàng từ 2.000.000₫ và tặng kèm hộp quà sang trọng.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('products', { gender: 'all', category: 'all', onlySale: true })}
              className="px-6 py-3 bg-[#C5A46D] text-[#1F241D] text-sm font-semibold rounded-lg hover:bg-[#D2B47E] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Xem ưu đãi ngay
            </button>
          </div>
        </div>
      </section>

      {/* 4. Brand Story & Customer Reviews */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-16">
        {/* Atelier Story */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 rounded-2xl overflow-hidden border border-[#E8E1D3] aspect-[16/10]">
            <img
              src={STUDIO_IMAGES.atelier}
              alt="Không gian tinh chế và tuyển chọn mùi hương MQ Perfume"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="lg:col-span-6 space-y-4">
            <p className="text-xs uppercase tracking-[0.18em] text-[#5E6E52] font-medium">
              Câu chuyện thương hiệu
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#1F241D]">
              Nước Hoa Minh Quang Perfume
            </h2>
            <p className="text-base text-[#555D51] leading-relaxed">
              MQ Perfume ra đời với mong muốn giúp mỗi khách hàng tìm thấy mùi hương phản chiếu đúng
              khí chất, cảm xúc và phong cách sống riêng. Từ những nốt cam chanh tươi mát ban mai đến
              gỗ trầm ấm áp về đêm, từng chai nước hoa đều được bảo quản nghiêm ngặt và tư vấn tận tâm.
            </p>
            <div className="pt-2 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => onNavigate('about')}
                className="px-5 py-2.5 border border-[#3D4A35] text-[#3D4A35] text-sm font-medium rounded-lg hover:bg-[#3D4A35] hover:text-[#FAF8F3] transition-colors cursor-pointer"
              >
                Tìm hiểu về MQ Perfume
              </button>
              <button
                type="button"
                onClick={() => onNavigate('contact')}
                className="px-5 py-2.5 bg-[#F3EFE6] text-[#1F241D] text-sm font-medium rounded-lg hover:bg-[#E8E1D3] transition-colors cursor-pointer"
              >
                Tư vấn chọn hương
              </button>
            </div>
          </div>
        </div>

        {/* Customer Reviews */}
        <div className="pt-12 border-t border-[#E8E1D3]">
          <div className="mb-8">
            <p className="text-xs uppercase tracking-[0.18em] text-[#5E6E52] font-medium">
              Cảm nhận thực tế
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#1F241D] mt-1">
              Đánh giá từ khách hàng
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {highlightedReviews.map((rev) => (
              <div
                key={rev.id}
                className="bg-[#F3EFE6] border border-[#E8E1D3] rounded-xl p-6 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center gap-1 text-[#C5A46D] mb-3">
                    {Array.from({ length: rev.rating }).map((_, idx) => (
                      <Star key={idx} className="w-4 h-4 fill-current" />
                    ))}
                  </div>
                  <p className="text-sm text-[#1F241D] leading-relaxed">“{rev.comment}”</p>
                </div>
                <p className="text-xs font-medium text-[#555D51] mt-5 pt-3 border-t border-[#E8E1D3]">
                  {rev.userName}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
