import React, { useState } from 'react';
import { Menu, Search, ShieldCheck, ShoppingBag, User as UserIcon, X } from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import { CategoryType, GenderType, RouteView } from '../types';

interface NavbarProps {
  currentRoute: RouteView;
  activeCategory: CategoryType | 'all';
  activeGender: GenderType | 'all';
  onlySale: boolean;
  searchQuery: string;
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

export const Navbar: React.FC<NavbarProps> = ({
  currentRoute,
  activeCategory,
  activeGender,
  onlySale,
  searchQuery,
  onNavigate,
}) => {
  const { cartCount, setIsCartOpen, user, isAdminOrStaff, settings } = useApp();
  const [promoDismissed, setPromoDismissed] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [localSearch, setLocalSearch] = useState(searchQuery);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onNavigate('products', { gender: 'all', category: 'all', onlySale: false, search: localSearch.trim() });
    setSearchOpen(false);
    setMobileMenuOpen(false);
  };

  const navItems: Array<{
    label: string;
    isActive: boolean;
    onClick: () => void;
  }> = [
    {
      label: 'Trang chủ',
      isActive: currentRoute === 'home',
      onClick: () => onNavigate('home'),
    },
    {
      label: 'Sản phẩm',
      isActive:
        currentRoute === 'products' &&
        activeGender === 'all' &&
        activeCategory === 'all' &&
        !onlySale,
      onClick: () => onNavigate('products', { gender: 'all', category: 'all', onlySale: false, search: '' }),
    },
    {
      label: 'Nước hoa nữ',
      isActive: currentRoute === 'products' && activeGender === 'nu',
      onClick: () => onNavigate('products', { gender: 'nu', category: 'all', onlySale: false, search: '' }),
    },
    {
      label: 'Nước hoa nam',
      isActive: currentRoute === 'products' && activeGender === 'nam',
      onClick: () => onNavigate('products', { gender: 'nam', category: 'all', onlySale: false, search: '' }),
    },
    {
      label: 'Unisex',
      isActive: currentRoute === 'products' && activeGender === 'unisex',
      onClick: () => onNavigate('products', { gender: 'unisex', category: 'all', onlySale: false, search: '' }),
    },
    {
      label: 'Ưu đãi',
      isActive: currentRoute === 'products' && onlySale,
      onClick: () => onNavigate('products', { gender: 'all', category: 'all', onlySale: true, search: '' }),
    },
    {
      label: 'Giới thiệu',
      isActive: currentRoute === 'about',
      onClick: () => onNavigate('about'),
    },
    {
      label: 'Liên hệ',
      isActive: currentRoute === 'contact',
      onClick: () => onNavigate('contact'),
    },
  ];

  return (
    <header className="sticky top-0 z-40 bg-[#FAF8F3]/95 backdrop-blur-md border-b border-[#E8E1D3]">
      {settings.promoActive && !promoDismissed && (
        <div className="bg-[#3D4A35] text-[#FAF8F3] text-xs py-1.5 px-4 flex items-center justify-center relative">
          <p className="truncate pr-6 text-center">{settings.promoBannerText}</p>
          <button
            type="button"
            onClick={() => setPromoDismissed(true)}
            aria-label="Đóng thông báo ưu đãi"
            className="absolute right-3 p-1 text-[#FAF8F3]/80 hover:text-[#FAF8F3]"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4 lg:gap-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-2 -ml-2 text-[#1F241D] hover:text-[#3D4A35]"
            aria-label="Mở menu điều hướng"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="font-display text-2xl font-semibold tracking-tight text-[#1F241D] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3D4A35] rounded"
          >
            MQ Perfume
          </button>
        </div>

        {/* Zone 2: Clean single-line typography navigation */}
        <nav className="hidden lg:flex items-center gap-5 xl:gap-6 text-[13px] font-medium text-[#555D51] overflow-x-auto">
          {navItems.map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={item.onClick}
              className={`whitespace-nowrap shrink-0 py-1 border-b transition-colors cursor-pointer ${
                item.isActive
                  ? 'text-[#1F241D] border-[#3D4A35] font-semibold'
                  : 'border-transparent hover:text-[#1F241D] hover:border-[#C5A46D]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>

        {/* Zone 3: Primary storefront actions */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setSearchOpen(!searchOpen)}
            aria-label="Tìm kiếm nước hoa"
            className="p-2.5 text-[#1F241D] hover:text-[#3D4A35] hover:bg-[#F3EFE6] rounded-lg transition-colors cursor-pointer"
          >
            <Search className="w-4 h-4" />
          </button>

          {isAdminOrStaff && (
            <button
              type="button"
              onClick={() => onNavigate('admin')}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#3D4A35] border border-[#C5A46D]/60 bg-[#F3EFE6] hover:bg-[#E8E1D3] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              Quản trị
            </button>
          )}

          <button
            type="button"
            onClick={() => onNavigate('account')}
            aria-label="Tài khoản khách hàng"
            className="p-2.5 text-[#1F241D] hover:text-[#3D4A35] hover:bg-[#F3EFE6] rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer"
          >
            <UserIcon className="w-4 h-4" />
            <span className="hidden xl:inline text-xs font-medium whitespace-nowrap">
              {user ? user.displayName?.split(' ')[0] || 'Tài khoản' : 'Tài khoản'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setIsCartOpen(true)}
            aria-label="Mở giỏ hàng"
            className="inline-flex items-center gap-2 px-3.5 py-2 bg-[#3D4A35] text-[#FAF8F3] text-xs font-medium rounded-lg hover:bg-[#303B2A] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ShoppingBag className="w-4 h-4" />
            <span>Giỏ hàng</span>
            <span className="tabular-nums font-mono text-[11px] bg-[#C5A46D] text-[#1F241D] px-1.5 py-0.5 rounded">
              {cartCount}
            </span>
          </button>
        </div>
      </div>

      {/* Expandable Search Bar */}
      {searchOpen && (
        <div className="border-t border-[#E8E1D3] bg-[#F3EFE6] px-4 py-3">
          <form onSubmit={handleSearchSubmit} className="max-w-3xl mx-auto flex items-center gap-2">
            <input
              type="search"
              value={localSearch}
              onChange={(e) => setLocalSearch(e.target.value)}
              placeholder="Tìm tên nước hoa, thương hiệu (Dior, Chanel, Santal 33...)"
              autoFocus
              className="flex-1 bg-[#FAF8F3] border border-[#D8CEBC] rounded-lg px-4 py-2 text-sm text-[#1F241D] placeholder:text-[#7B8376] focus:outline-none focus:border-[#3D4A35]"
            />
            <button
              type="submit"
              className="px-5 py-2 bg-[#3D4A35] text-[#FAF8F3] text-sm font-medium rounded-lg hover:bg-[#303B2A] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Tìm kiếm
            </button>
          </form>
        </div>
      )}

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-[#E8E1D3] bg-[#FAF8F3] px-4 py-4 space-y-1">
          {navItems.map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={() => {
                item.onClick();
                setMobileMenuOpen(false);
              }}
              className={`w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                item.isActive
                  ? 'bg-[#EAECE6] text-[#3D4A35] font-semibold'
                  : 'text-[#1F241D] hover:bg-[#F3EFE6]'
              }`}
            >
              {item.label}
            </button>
          ))}
          <div className="pt-2 border-t border-[#E8E1D3] flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                onNavigate('order-tracking');
                setMobileMenuOpen(false);
              }}
              className="px-3 py-2 text-xs font-medium text-[#3D4A35] bg-[#F3EFE6] rounded-lg"
            >
              Tra cứu đơn hàng
            </button>
            <button
              type="button"
              onClick={() => {
                onNavigate('admin');
                setMobileMenuOpen(false);
              }}
              className="px-3 py-2 text-xs font-medium text-[#3D4A35] bg-[#F3EFE6] rounded-lg"
            >
              Trang quản trị
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
