export type GenderType = 'nam' | 'nu' | 'unisex';

export type CategoryType =
  | 'nuoc-hoa-nam'
  | 'nuoc-hoa-nu'
  | 'nuoc-hoa-unisex'
  | 'nuoc-hoa-cao-cap'
  | 'set-qua-tang';

export type VolumeMl = 10 | 50 | 100;

export type OrderStatus =
  | 'cho_xac_nhan'
  | 'da_xac_nhan'
  | 'dang_giao'
  | 'da_giao'
  | 'da_huy';

export type PaymentMethod = 'cod' | 'bank_transfer' | 'momo';

export type TrafficSource = 'google' | 'facebook' | 'tiktok' | 'instagram' | 'direct';

export type DeviceType = 'mobile' | 'desktop' | 'tablet';

export type AnalyticsEventType =
  | 'page_view'
  | 'view_item'
  | 'add_to_cart'
  | 'begin_checkout'
  | 'purchase';

export type StaffRoleType = 'owner' | 'staff';

export type RouteView =
  | 'home'
  | 'products'
  | 'product-detail'
  | 'checkout'
  | 'order-tracking'
  | 'account'
  | 'about'
  | 'contact'
  | 'policy-purchase'
  | 'policy-shipping'
  | 'policy-return'
  | 'policy-privacy'
  | 'admin';

export interface Product {
  id: string;
  name: string;
  brand: string;
  gender: GenderType;
  category: CategoryType;
  description: string;
  scentFamily: string;
  style: string;
  usageGuide: string;
  topNotes: string;
  middleNotes: string;
  baseNotes: string;
  imageUrl: string;
  price10ml: number;
  price50ml: number;
  price100ml: number;
  originalPrice100ml?: number;
  stock10ml: number;
  stock50ml: number;
  stock100ml: number;
  isBestSeller: boolean;
  isNew: boolean;
  isLuxury: boolean;
  isGiftSet: boolean;
  isOnSale: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface CartItem {
  id: string; // `${productId}_${volumeMl}`
  productId: string;
  productName: string;
  brand: string;
  volumeMl: VolumeMl;
  price: number;
  quantity: number;
  imageUrl: string;
}

export interface OrderItem {
  productId: string;
  productName: string;
  brand: string;
  volumeMl: VolumeMl;
  price: number;
  quantity: number;
}

export interface Order {
  id: string;
  orderCode: string;
  customerUid: string;
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  shippingAddress: string;
  paymentMethod: PaymentMethod;
  itemSummary: string;
  items: OrderItem[];
  totalQuantity: number;
  subtotal: number;
  shippingFee: number;
  discount: number;
  totalAmount: number;
  status: OrderStatus;
  note?: string;
  isSampleData: boolean;
  createdAtMs: number;
  updatedAtMs: number;
}

export interface OrderTrackingInfo {
  orderCode: string;
  status: OrderStatus;
  totalAmount: number;
  totalQuantity: number;
  paymentMethod: PaymentMethod;
  isSampleData: boolean;
  createdAtMs: number;
  updatedAtMs: number;
}

export interface ProductReview {
  id: string;
  productId: string;
  userId: string;
  userName: string;
  rating: number;
  comment: string;
  createdAtMs: number;
}

export interface AnalyticsEvent {
  id: string;
  sessionId: string;
  eventType: AnalyticsEventType;
  productId?: string;
  productName?: string;
  source: TrafficSource;
  device: DeviceType;
  orderCode?: string;
  amount?: number;
  isSampleData: boolean;
  createdAtMs: number;
}

export interface StaffRoleDoc {
  uid: string;
  email: string;
  displayName: string;
  role: StaffRoleType;
  grantedBy: string;
  createdAtMs: number;
  updatedAtMs: number;
}

export interface StaffInvite {
  email: string;
  displayName: string;
  role: StaffRoleType;
  invitedBy: string;
  createdAtMs: number;
}

export interface StoreSettings {
  gaMeasurementId: string;
  promoBannerText: string;
  promoActive: boolean;
  freeShippingThreshold: number;
}

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  phone?: string;
  address?: string;
}
