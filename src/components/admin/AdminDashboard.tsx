import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  BarChart3,
  Box,
  Database,
  LayoutDashboard,
  LogOut,
  PackageCheck,
  Settings,
  ShoppingBag,
  Trash2,
  TrendingUp,
  Users,
} from 'lucide-react';
import { useApp } from '../../contexts/AppContext';
import { clearSampleTestDataset, generateSampleTestDataset } from '../../data/catalogSeed';
import { DeviceType, Order, TrafficSource } from '../../types';
import {
  formatDateTimeVN,
  formatVND,
  ORDER_STATUS_LABELS,
  TRAFFIC_SOURCE_LABELS,
} from '../../utils/format';
import { AreaTrendChart, HorizontalBreakdown, SeriesPoint, VerticalBarChart } from './AdminCharts';
import { AdminOrdersPanel } from './AdminOrdersPanel';
import { AdminProductsPanel } from './AdminProductsPanel';
import { AdminSettingsPanel } from './AdminSettingsPanel';

type AdminTab =
  | 'overview'
  | 'traffic'
  | 'orders'
  | 'product-analytics'
  | 'revenue'
  | 'customers'
  | 'products'
  | 'settings';

type TimeRange = 'today' | '7d' | '30d' | 'month' | 'custom';

interface AdminDashboardProps {
  onBackToStore: () => void;
}

function getDayKey(ms: number): string {
  const d = new Date(ms);
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  return `${dd}/${mm}`;
}

function getMonthKey(ms: number): string {
  const d = new Date(ms);
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  return `${mm}/${d.getFullYear()}`;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ onBackToStore }) => {
  const {
    user,
    staffRole,
    isOwner,
    products,
    orders,
    analyticsEvents,
    signOutUser,
    showToast,
  } = useApp();

  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [timeRange, setTimeRange] = useState<TimeRange>('30d');
  const [customStart, setCustomStart] = useState('');
  const [customEnd, setCustomEnd] = useState('');
  const [dataMode, setDataMode] = useState<'real' | 'sample'>('real');
  const [sampleBusy, setSampleBusy] = useState(false);
  const [selectedCustomerKey, setSelectedCustomerKey] = useState<string | null>(null);

  // Separate real sales & traffic strictly from sample test dataset
  const modeOrders = useMemo(
    () => orders.filter((o) => (dataMode === 'sample' ? o.isSampleData : !o.isSampleData)),
    [orders, dataMode]
  );

  const modeEvents = useMemo(
    () => analyticsEvents.filter((e) => (dataMode === 'sample' ? e.isSampleData : !e.isSampleData)),
    [analyticsEvents, dataMode]
  );

  const sampleCount = useMemo(
    () => orders.filter((o) => o.isSampleData).length,
    [orders]
  );

  // Time window calculation
  const { startMs, endMs } = useMemo(() => {
    const now = new Date();
    const endOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999).getTime();

    if (timeRange === 'today') {
      const start = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0, 0).getTime();
      return { startMs: start, endMs: endOfToday };
    }
    if (timeRange === '7d') {
      return { startMs: endOfToday - 7 * 86400000 + 1, endMs: endOfToday };
    }
    if (timeRange === '30d') {
      return { startMs: endOfToday - 30 * 86400000 + 1, endMs: endOfToday };
    }
    if (timeRange === 'month') {
      const start = new Date(now.getFullYear(), now.getMonth(), 1, 0, 0, 0, 0).getTime();
      return { startMs: start, endMs: endOfToday };
    }
    const s = customStart ? new Date(customStart).getTime() : 0;
    const e = customEnd ? new Date(customEnd).getTime() + 86399999 : endOfToday;
    return { startMs: s, endMs: e };
  }, [timeRange, customStart, customEnd]);

  const rangedOrders = useMemo(
    () => modeOrders.filter((o) => o.createdAtMs >= startMs && o.createdAtMs <= endMs),
    [modeOrders, startMs, endMs]
  );

  const rangedEvents = useMemo(
    () => modeEvents.filter((e) => e.createdAtMs >= startMs && e.createdAtMs <= endMs),
    [modeEvents, startMs, endMs]
  );

  // Core Business Overview Metrics (excluding cancelled orders from revenue!)
  const metrics = useMemo(() => {
    const pageViews = rangedEvents.filter((e) => e.eventType === 'page_view');
    const uniqueSessions = new Set(rangedEvents.map((e) => e.sessionId));
    const totalVisits = pageViews.length;
    const uniqueVisitors = uniqueSessions.size;

    const totalOrders = rangedOrders.length;
    const successOrders = rangedOrders.filter((o) => o.status === 'da_giao').length;
    const processingOrders = rangedOrders.filter((o) =>
      ['cho_xac_nhan', 'da_xac_nhan', 'dang_giao'].includes(o.status)
    ).length;

    const validOrders = rangedOrders.filter((o) => o.status !== 'da_huy');
    const totalRevenue = validOrders.reduce((s, o) => s + o.totalAmount, 0);
    const avgOrderValue = validOrders.length > 0 ? totalRevenue / validOrders.length : 0;
    const conversionRate = totalVisits > 0 ? (validOrders.length / totalVisits) * 100 : 0;

    return {
      totalVisits,
      uniqueVisitors,
      totalOrders,
      successOrders,
      processingOrders,
      totalRevenue,
      avgOrderValue,
      conversionRate,
    };
  }, [rangedEvents, rangedOrders]);

  // Traffic Analysis
  const trafficStats = useMemo(() => {
    const pageViews = rangedEvents.filter((e) => e.eventType === 'page_view');
    const productViews = rangedEvents.filter((e) => e.eventType === 'view_item').length;
    const addToCarts = rangedEvents.filter((e) => e.eventType === 'add_to_cart').length;

    const sessionVisits: Record<string, number> = {};
    for (const ev of pageViews) {
      sessionVisits[ev.sessionId] = (sessionVisits[ev.sessionId] || 0) + 1;
    }
    const newVisitors = Object.values(sessionVisits).filter((c) => c === 1).length;
    const returningVisitors = Object.values(sessionVisits).filter((c) => c > 1).length;

    const nowMs = Date.now();
    const weekVisits = modeEvents.filter(
      (e) => e.eventType === 'page_view' && e.createdAtMs >= nowMs - 7 * 86400000
    ).length;
    const monthVisits = modeEvents.filter(
      (e) => e.eventType === 'page_view' && e.createdAtMs >= nowMs - 30 * 86400000
    ).length;

    const dailyMap: Record<string, number> = {};
    for (const ev of [...pageViews].sort((a, b) => a.createdAtMs - b.createdAtMs)) {
      const key = getDayKey(ev.createdAtMs);
      dailyMap[key] = (dailyMap[key] || 0) + 1;
    }
    const dailySeries: SeriesPoint[] = Object.entries(dailyMap).map(([label, value]) => ({
      label,
      value,
    }));

    const sourceCounts: Record<TrafficSource, number> = {
      google: 0,
      facebook: 0,
      tiktok: 0,
      instagram: 0,
      direct: 0,
    };
    const deviceCounts: Record<DeviceType, number> = {
      mobile: 0,
      desktop: 0,
      tablet: 0,
    };

    for (const ev of pageViews) {
      sourceCounts[ev.source] = (sourceCounts[ev.source] || 0) + 1;
      deviceCounts[ev.device] = (deviceCounts[ev.device] || 0) + 1;
    }

    return {
      productViews,
      addToCarts,
      newVisitors,
      returningVisitors,
      weekVisits,
      monthVisits,
      dailySeries,
      sourceCounts,
      deviceCounts,
    };
  }, [rangedEvents, modeEvents]);

  // Revenue Charts & Month-over-Month comparison
  const revenueCharts = useMemo(() => {
    const valid = rangedOrders.filter((o) => o.status !== 'da_huy');
    const dailyRevMap: Record<string, number> = {};
    const dailyOrdMap: Record<string, number> = {};

    for (const ord of [...valid].sort((a, b) => a.createdAtMs - b.createdAtMs)) {
      const key = getDayKey(ord.createdAtMs);
      dailyRevMap[key] = (dailyRevMap[key] || 0) + ord.totalAmount;
      dailyOrdMap[key] = (dailyOrdMap[key] || 0) + 1;
    }

    const dailyRevenue: SeriesPoint[] = Object.entries(dailyRevMap).map(([label, value]) => ({
      label,
      value,
    }));
    const dailyOrders: SeriesPoint[] = Object.entries(dailyOrdMap).map(([label, value]) => ({
      label,
      value,
    }));

    // Monthly revenue across all modeOrders (excluding cancelled)
    const allValid = modeOrders.filter((o) => o.status !== 'da_huy');
    const monthlyMap: Record<string, number> = {};
    for (const ord of [...allValid].sort((a, b) => a.createdAtMs - b.createdAtMs)) {
      const mk = getMonthKey(ord.createdAtMs);
      monthlyMap[mk] = (monthlyMap[mk] || 0) + ord.totalAmount;
    }
    const monthlyRevenue: SeriesPoint[] = Object.entries(monthlyMap).map(([label, value]) => ({
      label,
      value,
    }));

    const now = new Date();
    const curMonthKey = getMonthKey(now.getTime());
    const prevMonthDate = new Date(now.getFullYear(), now.getMonth() - 1, 15);
    const prevMonthKey = getMonthKey(prevMonthDate.getTime());
    const curMonthRev = monthlyMap[curMonthKey] || 0;
    const prevMonthRev = monthlyMap[prevMonthKey] || 0;
    const momDeltaPct =
      prevMonthRev > 0 ? ((curMonthRev - prevMonthRev) / prevMonthRev) * 100 : null;

    return {
      dailyRevenue,
      dailyOrders,
      monthlyRevenue,
      curMonthKey,
      prevMonthKey,
      curMonthRev,
      prevMonthRev,
      momDeltaPct,
    };
  }, [rangedOrders, modeOrders]);

  // Product Analytics
  const productAnalytics = useMemo(() => {
    const viewsMap: Record<string, number> = {};
    for (const ev of rangedEvents) {
      if (ev.eventType === 'view_item' && ev.productId) {
        viewsMap[ev.productId] = (viewsMap[ev.productId] || 0) + 1;
      }
    }

    const soldMap: Record<string, number> = {};
    const revMap: Record<string, number> = {};
    for (const ord of rangedOrders) {
      if (ord.status === 'da_huy') continue;
      for (const it of ord.items) {
        soldMap[it.productId] = (soldMap[it.productId] || 0) + it.quantity;
        revMap[it.productId] = (revMap[it.productId] || 0) + it.price * it.quantity;
      }
    }

    const enriched = products.map((p) => ({
      product: p,
      views: viewsMap[p.id] || 0,
      sold: soldMap[p.id] || 0,
      revenue: revMap[p.id] || 0,
      totalStock: p.stock10ml + p.stock50ml + p.stock100ml,
      lowStock: p.stock10ml < 5 || p.stock50ml < 5 || p.stock100ml < 5,
    }));

    const mostViewed = [...enriched].sort((a, b) => b.views - a.views).slice(0, 5);
    const mostPurchased = [...enriched].sort((a, b) => b.sold - a.sold).slice(0, 5);
    const highestRevenue = [...enriched].sort((a, b) => b.revenue - a.revenue).slice(0, 5);
    const leastEngaged = [...enriched]
      .sort((a, b) => a.views + a.sold - (b.views + b.sold))
      .slice(0, 5);
    const lowStockItems = enriched.filter((e) => e.lowStock);

    return { mostViewed, mostPurchased, highestRevenue, leastEngaged, lowStockItems, enriched };
  }, [products, rangedEvents, rangedOrders]);

  // Customer Management Aggregation
  const customers = useMemo(() => {
    const map: Record<
      string,
      {
        key: string;
        name: string;
        phone: string;
        email: string;
        orderCount: number;
        totalSpent: number;
        orders: Order[];
      }
    > = {};

    for (const ord of modeOrders) {
      const key = ord.customerPhone || ord.customerUid;
      if (!map[key]) {
        map[key] = {
          key,
          name: ord.customerName,
          phone: ord.customerPhone,
          email: ord.customerEmail || '—',
          orderCount: 0,
          totalSpent: 0,
          orders: [],
        };
      }
      map[key].orders.push(ord);
      if (ord.status !== 'da_huy') {
        map[key].orderCount += 1;
        map[key].totalSpent += ord.totalAmount;
      }
    }

    return Object.values(map).sort((a, b) => b.totalSpent - a.totalSpent);
  }, [modeOrders]);

  const selectedCustomer = useMemo(
    () => customers.find((c) => c.key === selectedCustomerKey) || null,
    [customers, selectedCustomerKey]
  );

  const handleGenerateSample = async () => {
    setSampleBusy(true);
    try {
      await generateSampleTestDataset(products);
      setDataMode('sample');
      showToast('Đã tạo bộ dữ liệu mẫu thử nghiệm (tách biệt hoàn toàn với doanh thu thật).');
    } finally {
      setSampleBusy(false);
    }
  };

  const handleClearSample = async () => {
    setSampleBusy(true);
    try {
      await clearSampleTestDataset();
      setDataMode('real');
      showToast('Đã xóa toàn bộ dữ liệu mẫu thử nghiệm.');
    } finally {
      setSampleBusy(false);
    }
  };

  const navItems: Array<{ id: AdminTab; label: string; icon: React.ReactNode }> = [
    { id: 'overview', label: 'Tổng quan kinh doanh', icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: 'traffic', label: 'Phân tích truy cập', icon: <TrendingUp className="w-4 h-4" /> },
    { id: 'orders', label: 'Quản lý đơn hàng', icon: <ShoppingBag className="w-4 h-4" /> },
    { id: 'product-analytics', label: 'Phân tích sản phẩm', icon: <PackageCheck className="w-4 h-4" /> },
    { id: 'revenue', label: 'Biểu đồ doanh thu', icon: <BarChart3 className="w-4 h-4" /> },
    { id: 'customers', label: 'Quản lý khách hàng', icon: <Users className="w-4 h-4" /> },
    { id: 'products', label: 'Quản lý sản phẩm', icon: <Box className="w-4 h-4" /> },
    { id: 'settings', label: 'Phân quyền & GA4', icon: <Settings className="w-4 h-4" /> },
  ];

  return (
    <div className="min-h-screen bg-[#FAF8F3] text-[#1F241D] flex flex-col lg:flex-row">
      {/* Sidebar */}
      <aside className="w-full lg:w-64 bg-[#242C1F] text-[#E8E1D3] border-b lg:border-b-0 lg:border-r border-[#3D4A35] flex flex-col shrink-0">
        <div className="p-6 border-b border-[#3D4A35]">
          <p className="font-display text-2xl font-semibold text-[#FAF8F3]">MQ Perfume</p>
          <p className="text-[11px] uppercase tracking-widest text-[#C5A46D] mt-0.5">
            Hệ thống quản trị · {staffRole === 'owner' ? 'Chủ cửa hàng' : 'Nhân viên'}
          </p>
        </div>

        <nav className="p-3 flex lg:flex-col gap-1 overflow-x-auto lg:flex-1">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id)}
              className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                activeTab === item.id
                  ? 'bg-[#3D4A35] text-[#FAF8F3]'
                  : 'text-[#D8CEBC] hover:bg-[#303B2A] hover:text-[#FAF8F3]'
              }`}
            >
              {item.icon}
              <span>{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-[#3D4A35] space-y-2 hidden lg:block">
          <p className="text-xs text-[#9BA394] truncate">{user?.email}</p>
          <button
            type="button"
            onClick={onBackToStore}
            className="w-full flex items-center gap-2 px-3 py-2 text-xs text-[#FAF8F3] bg-[#303B2A] hover:bg-[#3D4A35] rounded-lg cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Xem trang bán hàng
          </button>
          <button
            type="button"
            onClick={() => void signOutUser()}
            className="w-full flex items-center gap-2 px-3 py-2 text-xs text-[#D8CEBC] hover:text-[#FAF8F3] rounded-lg cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            Đăng xuất
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 min-w-0 flex flex-col">
        {/* Top Workspace Bar */}
        <header className="bg-[#F3EFE6] border-b border-[#E8E1D3] px-4 sm:px-8 py-4 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs text-[#555D51]">
              Admin / {navItems.find((n) => n.id === activeTab)?.label}
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#1F241D]">
              {navItems.find((n) => n.id === activeTab)?.label}
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Real vs Sample Mode Switcher */}
            <div className="inline-flex items-center p-1 bg-[#FAF8F3] border border-[#D8CEBC] rounded-lg">
              <button
                type="button"
                onClick={() => setDataMode('real')}
                className={`px-3 py-1.5 text-xs font-medium rounded-md cursor-pointer ${
                  dataMode === 'real' ? 'bg-[#3D4A35] text-[#FAF8F3]' : 'text-[#555D51]'
                }`}
              >
                Dữ liệu thực tế
              </button>
              <button
                type="button"
                onClick={() => setDataMode('sample')}
                className={`px-3 py-1.5 text-xs font-medium rounded-md cursor-pointer ${
                  dataMode === 'sample' ? 'bg-[#C5A46D] text-[#1F241D]' : 'text-[#555D51]'
                }`}
              >
                Dữ liệu mẫu ({sampleCount})
              </button>
            </div>

            {isOwner && (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={sampleBusy}
                  onClick={() => void handleGenerateSample()}
                  className="inline-flex items-center gap-1.5 px-3 py-2 bg-[#FAF8F3] border border-[#D8CEBC] text-xs font-medium rounded-lg hover:border-[#3D4A35] cursor-pointer"
                >
                  <Database className="w-3.5 h-3.5" />
                  Tạo mẫu thử
                </button>
                {sampleCount > 0 && (
                  <button
                    type="button"
                    disabled={sampleBusy}
                    onClick={() => void handleClearSample()}
                    className="inline-flex items-center gap-1.5 px-3 py-2 bg-rose-50 border border-rose-200 text-xs font-medium text-rose-800 rounded-lg hover:bg-rose-100 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Xóa mẫu
                  </button>
                )}
              </div>
            )}

            <button
              type="button"
              onClick={onBackToStore}
              className="lg:hidden px-3 py-2 bg-[#3D4A35] text-[#FAF8F3] text-xs font-medium rounded-lg"
            >
              Trang bán hàng
            </button>
          </div>
        </header>

        {dataMode === 'sample' && (
          <div className="bg-amber-50 border-b border-amber-200 px-4 sm:px-8 py-2.5 text-xs text-amber-900 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>
              Đang xem <strong>Dữ liệu mẫu thử nghiệm</strong> để kiểm tra chức năng biểu đồ & đơn
              hàng. Dữ liệu này tách biệt hoàn toàn và không tính vào doanh thu thực tế.
            </span>
          </div>
        )}

        <div className="p-4 sm:p-8 space-y-8 flex-1">
          {/* Time Filter Bar for Analytics Tabs */}
          {(['overview', 'traffic', 'product-analytics', 'revenue'] as AdminTab[]).includes(
            activeTab
          ) && (
            <div className="flex flex-wrap items-center justify-between gap-3 bg-[#F3EFE6] border border-[#E8E1D3] rounded-xl p-3.5">
              <div className="flex flex-wrap items-center gap-1.5">
                {(
                  [
                    ['today', 'Hôm nay'],
                    ['7d', '7 ngày'],
                    ['30d', '30 ngày'],
                    ['month', 'Tháng này'],
                    ['custom', 'Tùy chỉnh'],
                  ] as Array<[TimeRange, string]>
                ).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setTimeRange(key)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-lg cursor-pointer transition-colors ${
                      timeRange === key
                        ? 'bg-[#3D4A35] text-[#FAF8F3]'
                        : 'bg-[#FAF8F3] text-[#555D51] hover:text-[#1F241D]'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              {timeRange === 'custom' && (
                <div className="flex items-center gap-2 text-xs">
                  <input
                    type="date"
                    value={customStart}
                    onChange={(e) => setCustomStart(e.target.value)}
                    className="bg-[#FAF8F3] border border-[#D8CEBC] rounded px-2.5 py-1.5"
                  />
                  <span>đến</span>
                  <input
                    type="date"
                    value={customEnd}
                    onChange={(e) => setCustomEnd(e.target.value)}
                    className="bg-[#FAF8F3] border border-[#D8CEBC] rounded px-2.5 py-1.5"
                  />
                </div>
              )}
            </div>
          )}

          {/* TAB 1: OVERVIEW */}
          {activeTab === 'overview' && (
            <div className="space-y-8">
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                {[
                  {
                    label: 'Tổng lượt truy cập website',
                    value: metrics.totalVisits.toLocaleString('vi-VN'),
                    sub: 'Sự kiện page_view thực tế',
                  },
                  {
                    label: 'Khách truy cập duy nhất',
                    value: metrics.uniqueVisitors.toLocaleString('vi-VN'),
                    sub: 'Phiên truy cập phân biệt',
                  },
                  {
                    label: 'Tổng số đơn hàng',
                    value: metrics.totalOrders.toLocaleString('vi-VN'),
                    sub: `${metrics.processingOrders} đơn đang xử lý`,
                  },
                  {
                    label: 'Đơn hàng thành công',
                    value: metrics.successOrders.toLocaleString('vi-VN'),
                    sub: 'Trạng thái đã giao thành công',
                  },
                  {
                    label: 'Đơn hàng đang xử lý',
                    value: metrics.processingOrders.toLocaleString('vi-VN'),
                    sub: 'Chờ xác nhận / Đã xác nhận / Đang giao',
                  },
                  {
                    label: 'Tổng doanh thu thực tế',
                    value: formatVND(metrics.totalRevenue),
                    sub: 'Không tính đơn hàng đã hủy',
                  },
                  {
                    label: 'Giá trị đơn hàng trung bình',
                    value: formatVND(metrics.avgOrderValue),
                    sub: 'AOV trên đơn hợp lệ',
                  },
                  {
                    label: 'Tỷ lệ chuyển đổi',
                    value: `${metrics.conversionRate.toFixed(2)}%`,
                    sub: 'Đơn hợp lệ / Lượt truy cập',
                  },
                ].map((kpi) => (
                  <div
                    key={kpi.label}
                    className="bg-[#F3EFE6] border border-[#E8E1D3] rounded-xl p-5"
                  >
                    <p className="text-xs text-[#555D51]">{kpi.label}</p>
                    <p className="text-2xl font-semibold text-[#1F241D] font-mono tabular-nums mt-2">
                      {kpi.value}
                    </p>
                    <p className="text-[11px] text-[#7B8376] mt-1">{kpi.sub}</p>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-[#FAF8F3] border border-[#E8E1D3] rounded-xl p-6">
                  <h2 className="font-display text-2xl font-semibold text-[#1F241D] mb-4">
                    Doanh thu theo ngày
                  </h2>
                  <AreaTrendChart
                    data={revenueCharts.dailyRevenue}
                    valueFormatter={formatVND}
                    emptyText="Chưa có giao dịch hợp lệ trong khoảng thời gian này."
                  />
                </div>
                <div className="bg-[#FAF8F3] border border-[#E8E1D3] rounded-xl p-6">
                  <h2 className="font-display text-2xl font-semibold text-[#1F241D] mb-4">
                    Lượt truy cập theo ngày
                  </h2>
                  <AreaTrendChart
                    data={trafficStats.dailySeries}
                    valueFormatter={(v) => `${v} lượt`}
                    accentColor="#5E6E52"
                    emptyText="Chưa ghi nhận lượt truy cập trong khoảng thời gian này."
                  />
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: TRAFFIC ANALYTICS */}
          {activeTab === 'traffic' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                <div className="bg-[#F3EFE6] border border-[#E8E1D3] rounded-xl p-4">
                  <p className="text-xs text-[#555D51]">Lượt truy cập tuần (7 ngày)</p>
                  <p className="text-2xl font-mono font-semibold tabular-nums mt-1">
                    {trafficStats.weekVisits}
                  </p>
                </div>
                <div className="bg-[#F3EFE6] border border-[#E8E1D3] rounded-xl p-4">
                  <p className="text-xs text-[#555D51]">Lượt truy cập tháng (30 ngày)</p>
                  <p className="text-2xl font-mono font-semibold tabular-nums mt-1">
                    {trafficStats.monthVisits}
                  </p>
                </div>
                <div className="bg-[#F3EFE6] border border-[#E8E1D3] rounded-xl p-4">
                  <p className="text-xs text-[#555D51]">Khách mới / Quay lại</p>
                  <p className="text-2xl font-mono font-semibold tabular-nums mt-1">
                    {trafficStats.newVisitors} / {trafficStats.returningVisitors}
                  </p>
                </div>
                <div className="bg-[#F3EFE6] border border-[#E8E1D3] rounded-xl p-4">
                  <p className="text-xs text-[#555D51]">Lượt xem trang sản phẩm</p>
                  <p className="text-2xl font-mono font-semibold tabular-nums mt-1">
                    {trafficStats.productViews}
                  </p>
                </div>
                <div className="bg-[#F3EFE6] border border-[#E8E1D3] rounded-xl p-4">
                  <p className="text-xs text-[#555D51]">Lượt thêm vào giỏ hàng</p>
                  <p className="text-2xl font-mono font-semibold tabular-nums mt-1">
                    {trafficStats.addToCarts}
                  </p>
                </div>
              </div>

              <div className="bg-[#FAF8F3] border border-[#E8E1D3] rounded-xl p-6">
                <h2 className="font-display text-2xl font-semibold mb-4">
                  Biểu đồ lượt truy cập website theo ngày
                </h2>
                <AreaTrendChart
                  data={trafficStats.dailySeries}
                  valueFormatter={(v) => `${v} lượt truy cập`}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-[#FAF8F3] border border-[#E8E1D3] rounded-xl p-6">
                  <h3 className="font-display text-2xl font-semibold mb-4">Nguồn truy cập</h3>
                  <HorizontalBreakdown
                    rows={(Object.keys(trafficStats.sourceCounts) as TrafficSource[]).map((src) => ({
                      label: TRAFFIC_SOURCE_LABELS[src],
                      value: trafficStats.sourceCounts[src],
                      displayValue: `${trafficStats.sourceCounts[src]} lượt`,
                    }))}
                  />
                </div>
                <div className="bg-[#FAF8F3] border border-[#E8E1D3] rounded-xl p-6">
                  <h3 className="font-display text-2xl font-semibold mb-4">Thiết bị truy cập</h3>
                  <HorizontalBreakdown
                    rows={[
                      {
                        label: 'Điện thoại (Mobile)',
                        value: trafficStats.deviceCounts.mobile,
                        displayValue: `${trafficStats.deviceCounts.mobile} lượt`,
                      },
                      {
                        label: 'Máy tính (Desktop)',
                        value: trafficStats.deviceCounts.desktop,
                        displayValue: `${trafficStats.deviceCounts.desktop} lượt`,
                      },
                      {
                        label: 'Máy tính bảng (Tablet)',
                        value: trafficStats.deviceCounts.tablet,
                        displayValue: `${trafficStats.deviceCounts.tablet} lượt`,
                      },
                    ]}
                  />
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: ORDERS MANAGEMENT */}
          {activeTab === 'orders' && <AdminOrdersPanel orders={modeOrders} />}

          {/* TAB 4: PRODUCT ANALYTICS */}
          {activeTab === 'product-analytics' && (
            <div className="space-y-6">
              {productAnalytics.lowStockItems.length > 0 && (
                <div className="bg-amber-50 border border-amber-200 rounded-xl p-5 space-y-2">
                  <div className="flex items-center gap-2 text-amber-900 font-semibold text-sm">
                    <AlertTriangle className="w-4 h-4" />
                    Cảnh báo {productAnalytics.lowStockItems.length} sản phẩm sắp hết hàng (tồn &lt; 5)
                  </div>
                  <div className="flex flex-wrap gap-2 text-xs text-amber-800">
                    {productAnalytics.lowStockItems.map((item) => (
                      <span
                        key={item.product.id}
                        className="px-2.5 py-1 bg-white border border-amber-200 rounded-md tabular-nums"
                      >
                        {item.product.name} (10ml: {item.product.stock10ml} · 50ml:{' '}
                        {item.product.stock50ml} · 100ml: {item.product.stock100ml})
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-[#FAF8F3] border border-[#E8E1D3] rounded-xl p-6">
                  <h3 className="font-display text-2xl font-semibold mb-4">
                    Sản phẩm được xem nhiều nhất
                  </h3>
                  <HorizontalBreakdown
                    rows={productAnalytics.mostViewed.map((e) => ({
                      label: e.product.name,
                      value: e.views,
                      displayValue: `${e.views} lượt xem`,
                    }))}
                  />
                </div>
                <div className="bg-[#FAF8F3] border border-[#E8E1D3] rounded-xl p-6">
                  <h3 className="font-display text-2xl font-semibold mb-4">
                    Sản phẩm được mua nhiều nhất
                  </h3>
                  <HorizontalBreakdown
                    rows={productAnalytics.mostPurchased.map((e) => ({
                      label: e.product.name,
                      value: e.sold,
                      displayValue: `${e.sold} sản phẩm`,
                    }))}
                  />
                </div>
                <div className="bg-[#FAF8F3] border border-[#E8E1D3] rounded-xl p-6">
                  <h3 className="font-display text-2xl font-semibold mb-4">
                    Sản phẩm có doanh thu cao nhất
                  </h3>
                  <HorizontalBreakdown
                    rows={productAnalytics.highestRevenue.map((e) => ({
                      label: e.product.name,
                      value: e.revenue,
                      displayValue: formatVND(e.revenue),
                    }))}
                  />
                </div>
                <div className="bg-[#FAF8F3] border border-[#E8E1D3] rounded-xl p-6">
                  <h3 className="font-display text-2xl font-semibold mb-4">
                    Sản phẩm ít được quan tâm
                  </h3>
                  <HorizontalBreakdown
                    rows={productAnalytics.leastEngaged.map((e) => ({
                      label: e.product.name,
                      value: e.views + e.sold,
                      displayValue: `${e.views} xem · ${e.sold} bán`,
                    }))}
                  />
                </div>
              </div>

              <div className="bg-[#FAF8F3] border border-[#E8E1D3] rounded-xl overflow-hidden">
                <div className="px-6 py-4 border-b border-[#E8E1D3] bg-[#F3EFE6]">
                  <h3 className="font-display text-2xl font-semibold">Báo cáo tồn kho hiện tại</h3>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm border-collapse">
                    <thead>
                      <tr className="border-b border-[#E8E1D3] text-[11px] uppercase text-[#555D51]">
                        <th className="py-3 px-4">Sản phẩm</th>
                        <th className="py-3 px-4 text-right">Tồn 10ml</th>
                        <th className="py-3 px-4 text-right">Tồn 50ml</th>
                        <th className="py-3 px-4 text-right">Tồn 100ml</th>
                        <th className="py-3 px-4 text-right">Tổng tồn</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E8E1D3]">
                      {productAnalytics.enriched.map((row) => (
                        <tr key={row.product.id}>
                          <td className="py-2.5 px-4 font-medium">{row.product.name}</td>
                          <td className="py-2.5 px-4 text-right font-mono tabular-nums">
                            {row.product.stock10ml}
                          </td>
                          <td className="py-2.5 px-4 text-right font-mono tabular-nums">
                            {row.product.stock50ml}
                          </td>
                          <td className="py-2.5 px-4 text-right font-mono tabular-nums">
                            {row.product.stock100ml}
                          </td>
                          <td className="py-2.5 px-4 text-right font-mono font-semibold tabular-nums">
                            {row.totalStock}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* TAB 5: REVENUE CHARTS */}
          {activeTab === 'revenue' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-[#F3EFE6] border border-[#E8E1D3] rounded-xl p-5">
                  <p className="text-xs text-[#555D51]">Doanh thu tháng {revenueCharts.curMonthKey}</p>
                  <p className="text-2xl font-mono font-semibold tabular-nums mt-1">
                    {formatVND(revenueCharts.curMonthRev)}
                  </p>
                </div>
                <div className="bg-[#F3EFE6] border border-[#E8E1D3] rounded-xl p-5">
                  <p className="text-xs text-[#555D51]">Doanh thu tháng {revenueCharts.prevMonthKey}</p>
                  <p className="text-2xl font-mono font-semibold tabular-nums mt-1">
                    {formatVND(revenueCharts.prevMonthRev)}
                  </p>
                </div>
                <div className="bg-[#F3EFE6] border border-[#E8E1D3] rounded-xl p-5">
                  <p className="text-xs text-[#555D51]">So sánh tăng trưởng giữa các tháng</p>
                  <p className="text-2xl font-mono font-semibold tabular-nums mt-1">
                    {revenueCharts.momDeltaPct === null
                      ? 'Chưa có dữ liệu tháng trước'
                      : `${revenueCharts.momDeltaPct >= 0 ? '+' : ''}${revenueCharts.momDeltaPct.toFixed(1)}%`}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-[#FAF8F3] border border-[#E8E1D3] rounded-xl p-6">
                  <h3 className="font-display text-2xl font-semibold mb-4">Doanh thu theo ngày</h3>
                  <AreaTrendChart data={revenueCharts.dailyRevenue} valueFormatter={formatVND} />
                </div>
                <div className="bg-[#FAF8F3] border border-[#E8E1D3] rounded-xl p-6">
                  <h3 className="font-display text-2xl font-semibold mb-4">Doanh thu theo tháng</h3>
                  <VerticalBarChart data={revenueCharts.monthlyRevenue} valueFormatter={formatVND} />
                </div>
                <div className="bg-[#FAF8F3] border border-[#E8E1D3] rounded-xl p-6">
                  <h3 className="font-display text-2xl font-semibold mb-4">
                    Số lượng đơn hàng theo thời gian
                  </h3>
                  <VerticalBarChart
                    data={revenueCharts.dailyOrders}
                    valueFormatter={(v) => `${v} đơn`}
                    barColor="#5E6E52"
                  />
                </div>
                <div className="bg-[#FAF8F3] border border-[#E8E1D3] rounded-xl p-6">
                  <h3 className="font-display text-2xl font-semibold mb-4">
                    Top 5 sản phẩm bán chạy
                  </h3>
                  <HorizontalBreakdown
                    rows={productAnalytics.mostPurchased.map((e) => ({
                      label: e.product.name,
                      value: e.sold,
                      displayValue: `${e.sold} bán`,
                      subLabel: formatVND(e.revenue),
                    }))}
                  />
                </div>
              </div>
            </div>
          )}

          {/* TAB 6: CUSTOMER MANAGEMENT */}
          {activeTab === 'customers' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-7 bg-[#FAF8F3] border border-[#E8E1D3] rounded-xl overflow-hidden">
                <div className="px-6 py-4 bg-[#F3EFE6] border-b border-[#E8E1D3] flex items-center justify-between">
                  <h2 className="font-display text-2xl font-semibold">
                    Danh sách khách hàng ({customers.length})
                  </h2>
                  <span className="text-xs text-[#555D51] tabular-nums">
                    Mua nhiều lần: {customers.filter((c) => c.orderCount > 1).length} · Mới:{' '}
                    {customers.filter((c) => c.orderCount <= 1).length}
                  </span>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm border-collapse">
                    <thead>
                      <tr className="border-b border-[#E8E1D3] text-[11px] uppercase text-[#555D51]">
                        <th className="py-3 px-4">Khách hàng</th>
                        <th className="py-3 px-4">Phân loại</th>
                        <th className="py-3 px-4 text-right">Đơn hàng</th>
                        <th className="py-3 px-4 text-right">Tổng chi tiêu</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E8E1D3]">
                      {customers.length === 0 ? (
                        <tr>
                          <td colSpan={4} className="py-10 text-center text-[#7B8376]">
                            Chưa có dữ liệu khách hàng phát sinh đơn hàng.
                          </td>
                        </tr>
                      ) : (
                        customers.map((c) => (
                          <tr
                            key={c.key}
                            onClick={() => setSelectedCustomerKey(c.key)}
                            className={`cursor-pointer transition-colors ${
                              selectedCustomerKey === c.key ? 'bg-[#EAECE6]' : 'hover:bg-[#F3EFE6]/60'
                            }`}
                          >
                            <td className="py-3 px-4">
                              <p className="font-medium text-[#1F241D]">{c.name}</p>
                              <p className="text-xs font-mono text-[#555D51]">{c.phone}</p>
                            </td>
                            <td className="py-3 px-4 text-xs">
                              {c.orderCount > 1 ? 'Khách mua nhiều lần' : 'Khách mới'}
                            </td>
                            <td className="py-3 px-4 text-right font-mono tabular-nums">
                              {c.orderCount}
                            </td>
                            <td className="py-3 px-4 text-right font-semibold tabular-nums">
                              {formatVND(c.totalSpent)}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="lg:col-span-5 bg-[#FAF8F3] border border-[#E8E1D3] rounded-xl p-6 self-start">
                <h3 className="font-display text-2xl font-semibold mb-4">Lịch sử mua hàng</h3>
                {!selectedCustomer ? (
                  <p className="text-sm text-[#7B8376]">
                    Chọn một khách hàng trong danh sách bên trái để xem lịch sử đơn hàng chi tiết.
                  </p>
                ) : (
                  <div className="space-y-4">
                    <div className="pb-3 border-b border-[#E8E1D3]">
                      <p className="font-semibold text-[#1F241D]">{selectedCustomer.name}</p>
                      <p className="text-xs font-mono text-[#555D51]">
                        {selectedCustomer.phone} · {selectedCustomer.email}
                      </p>
                    </div>
                    {selectedCustomer.orders.map((ord) => (
                      <div
                        key={ord.id}
                        className="p-3.5 bg-[#F3EFE6] border border-[#E8E1D3] rounded-lg text-xs space-y-1.5"
                      >
                        <div className="flex justify-between font-mono font-semibold">
                          <span>{ord.orderCode}</span>
                          <span>{ORDER_STATUS_LABELS[ord.status]}</span>
                        </div>
                        <p className="text-[#555D51]">{ord.itemSummary}</p>
                        <div className="flex justify-between pt-1 text-[#1F241D]">
                          <span>{formatDateTimeVN(ord.createdAtMs)}</span>
                          <span className="font-semibold tabular-nums">
                            {formatVND(ord.totalAmount)}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 7: PRODUCTS MANAGEMENT */}
          {activeTab === 'products' && <AdminProductsPanel />}

          {/* TAB 8: RBAC, GA4 & DEPLOYMENT */}
          {activeTab === 'settings' && <AdminSettingsPanel />}
        </div>
      </main>
    </div>
  );
};
