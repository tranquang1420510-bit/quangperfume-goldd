import React, { useEffect, useState } from 'react';
import { AppProvider, useApp } from './contexts/AppContext';
import { AccountView } from './components/AccountView';
import { AdminDashboard } from './components/admin/AdminDashboard';
import { AdminLoginGate } from './components/admin/AdminLoginGate';
import { CartDrawer } from './components/CartDrawer';
import { CatalogView } from './components/CatalogView';
import { CheckoutView } from './components/CheckoutView';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Footer } from './components/Footer';
import { HomeView } from './components/HomeView';
import { InfoPagesView } from './components/InfoPagesView';
import { Navbar } from './components/Navbar';
import { OrderTrackingView } from './components/OrderTrackingView';
import { ProductDetailView } from './components/ProductDetailView';
import { recordAnalyticsEvent, trackProductView } from './lib/analytics';
import { CategoryType, GenderType, Product, RouteView } from './types';

function MainStoreApp() {
  const { products, isAdminOrStaff, toastMessage } = useApp();

  const [route, setRoute] = useState<RouteView>(() => {
    if (typeof window !== 'undefined' && window.location.hash === '#/admin') {
      return 'admin';
    }
    return 'home';
  });
  const [selectedProductId, setSelectedProductId] = useState<string>('');
  const [genderFilter, setGenderFilter] = useState<GenderType | 'all'>('all');
  const [categoryFilter, setCategoryFilter] = useState<CategoryType | 'all'>('all');
  const [onlySale, setOnlySale] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [trackingCode, setTrackingCode] = useState('');

  // Record initial page_view for real traffic analytics
  useEffect(() => {
    if (route !== 'admin') {
      void recordAnalyticsEvent({ eventType: 'page_view' });
    }
  }, [route]);

  useEffect(() => {
    const onHashChange = () => {
      const h = window.location.hash.replace(/^#\//, '') as RouteView;
      const valid: RouteView[] = [
        'home', 'products', 'product-detail', 'checkout', 'order-tracking',
        'account', 'about', 'contact', 'policy-purchase', 'policy-shipping',
        'policy-return', 'policy-privacy', 'admin',
      ];
      if (valid.includes(h)) setRoute(h);
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigate = (
    nextRoute: RouteView,
    opts?: {
      gender?: GenderType | 'all';
      category?: CategoryType | 'all';
      onlySale?: boolean;
      search?: string;
      orderCode?: string;
    }
  ) => {
    if (opts?.gender !== undefined) setGenderFilter(opts.gender);
    if (opts?.category !== undefined) setCategoryFilter(opts.category);
    if (opts?.onlySale !== undefined) setOnlySale(opts.onlySale);
    if (opts?.search !== undefined) setSearchQuery(opts.search);
    if (opts?.orderCode !== undefined) setTrackingCode(opts.orderCode);

    setRoute(nextRoute);
    if (typeof window !== 'undefined') {
      window.location.hash = nextRoute === 'admin' ? '#/admin' : `#/${nextRoute}`;
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleSelectProduct = (product: Product) => {
    setSelectedProductId(product.id);
    trackProductView(product);
    navigate('product-detail');
  };

  const selectedProduct =
    products.find((p) => p.id === selectedProductId) || products[0];

  if (route === 'admin') {
    return (
      <>
        {isAdminOrStaff ? (
          <AdminDashboard onBackToStore={() => navigate('home')} />
        ) : (
          <AdminLoginGate onBackToStore={() => navigate('home')} />
        )}
        {toastMessage && (
          <div className="fixed bottom-5 right-5 z-50 bg-[#242C1F] text-[#FAF8F3] px-4 py-3 rounded-xl text-xs font-medium shadow-xl border border-[#C5A46D]/40">
            {toastMessage}
          </div>
        )}
      </>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F3] text-[#1F241D]">
      <Navbar
        currentRoute={route}
        activeCategory={categoryFilter}
        activeGender={genderFilter}
        onlySale={onlySale}
        searchQuery={searchQuery}
        onNavigate={navigate}
      />

      <main className="flex-1">
        {route === 'home' && (
          <HomeView onSelectProduct={handleSelectProduct} onNavigate={navigate} />
        )}

        {route === 'products' && (
          <CatalogView
            genderFilter={genderFilter}
            categoryFilter={categoryFilter}
            onlySale={onlySale}
            searchQuery={searchQuery}
            onChangeFilters={(next) => {
              setGenderFilter(next.gender);
              setCategoryFilter(next.category);
              setOnlySale(next.onlySale);
              setSearchQuery(next.search);
            }}
            onSelectProduct={handleSelectProduct}
          />
        )}

        {route === 'product-detail' && selectedProduct && (
          <ProductDetailView
            product={selectedProduct}
            onBack={() => navigate('products')}
            onSelectProduct={handleSelectProduct}
            onBuyNow={() => navigate('checkout')}
          />
        )}

        {route === 'checkout' && (
          <CheckoutView
            onBackToShop={() => navigate('products')}
            onTrackOrder={(code) => navigate('order-tracking', { orderCode: code })}
          />
        )}

        {route === 'order-tracking' && (
          <OrderTrackingView initialOrderCode={trackingCode} />
        )}

        {route === 'account' && (
          <AccountView
            onNavigate={(r) => navigate(r)}
            onTrackOrder={(code) => navigate('order-tracking', { orderCode: code })}
          />
        )}

        {(route === 'about' ||
          route === 'contact' ||
          route === 'policy-purchase' ||
          route === 'policy-shipping' ||
          route === 'policy-return' ||
          route === 'policy-privacy') && (
          <InfoPagesView page={route} onNavigate={(r) => navigate(r)} />
        )}
      </main>

      <Footer onNavigate={(r) => navigate(r)} />

      <CartDrawer
        onCheckout={() => navigate('checkout')}
        onBrowse={() => navigate('products', { gender: 'all', category: 'all', onlySale: false })}
      />

      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 bg-[#242C1F] text-[#FAF8F3] px-4 py-3 rounded-xl text-xs font-medium shadow-xl border border-[#C5A46D]/40"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AppProvider>
        <MainStoreApp />
      </AppProvider>
    </ErrorBoundary>
  );
}
