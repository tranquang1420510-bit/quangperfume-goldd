import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { AnalyticsEventType, DeviceType, Product, TrafficSource, VolumeMl } from '../types';
import { generateSafeId } from '../utils/format';
import { db } from './firebase';

const SESSION_KEY = 'mq_perfume_session_id';
const TRACKED_TX_KEY = 'mq_perfume_tracked_tx';
const SOURCE_KEY = 'mq_perfume_traffic_source';

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

let initializedGaId = '';

export function initGA4(measurementId?: string): void {
  const id = (measurementId || import.meta.env.VITE_GA_MEASUREMENT_ID || '').trim();
  if (!id || !/^G-[A-Z0-9]+$/i.test(id) || initializedGaId === id) {
    return;
  }
  initializedGaId = id;
  if (typeof document === 'undefined') return;

  const existing = document.querySelector(`script[data-ga-id="${id}"]`);
  if (!existing) {
    const script = document.createElement('script');
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`;
    script.dataset.gaId = id;
    document.head.appendChild(script);
  }

  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag(...args: unknown[]) {
    window.dataLayer?.push(args);
  };
  window.gtag('js', new Date());
  window.gtag('config', id, { send_page_view: false });
}

export function getOrCreateSessionId(): string {
  try {
    const existing = localStorage.getItem(SESSION_KEY);
    if (existing && /^[a-zA-Z0-9_-]{4,128}$/.test(existing)) {
      return existing;
    }
    const created = generateSafeId('sess');
    localStorage.setItem(SESSION_KEY, created);
    return created;
  } catch {
    return generateSafeId('sess');
  }
}

export function detectTrafficSource(): TrafficSource {
  try {
    const params = new URLSearchParams(window.location.search);
    const utm = (params.get('utm_source') || '').toLowerCase();
    const ref = (document.referrer || '').toLowerCase();
    const combined = `${utm} ${ref}`;

    let detected: TrafficSource = 'direct';
    if (combined.includes('google')) detected = 'google';
    else if (combined.includes('facebook') || combined.includes('fb.com') || combined.includes('fbclid')) detected = 'facebook';
    else if (combined.includes('tiktok')) detected = 'tiktok';
    else if (combined.includes('instagram')) detected = 'instagram';

    if (detected !== 'direct') {
      sessionStorage.setItem(SOURCE_KEY, detected);
      return detected;
    }
    const cached = sessionStorage.getItem(SOURCE_KEY) as TrafficSource | null;
    if (cached && ['google', 'facebook', 'tiktok', 'instagram', 'direct'].includes(cached)) {
      return cached;
    }
    return 'direct';
  } catch {
    return 'direct';
  }
}

export function detectDeviceType(): DeviceType {
  if (typeof window === 'undefined') return 'desktop';
  const width = window.innerWidth;
  if (width < 768) return 'mobile';
  if (width < 1024) return 'tablet';
  return 'desktop';
}

function getTrackedTransactions(): string[] {
  try {
    const raw = localStorage.getItem(TRACKED_TX_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function markTransactionTracked(orderCode: string): void {
  try {
    const list = getTrackedTransactions();
    if (!list.includes(orderCode)) {
      const next = [...list.slice(-49), orderCode];
      localStorage.setItem(TRACKED_TX_KEY, JSON.stringify(next));
    }
  } catch {
    // ignore storage limits
  }
}

export async function recordAnalyticsEvent(params: {
  eventType: AnalyticsEventType;
  productId?: string;
  productName?: string;
  orderCode?: string;
  amount?: number;
}): Promise<void> {
  // Prevent duplicate purchase tracking on confirmation reload
  if (params.eventType === 'purchase' && params.orderCode) {
    if (getTrackedTransactions().includes(params.orderCode)) {
      return;
    }
    markTransactionTracked(params.orderCode);
  }

  const sessionId = getOrCreateSessionId();
  const source = detectTrafficSource();
  const device = detectDeviceType();

  // Send to GA4 if configured
  if (typeof window !== 'undefined' && typeof window.gtag === 'function') {
    if (params.eventType === 'page_view') {
      window.gtag('event', 'page_view', { page_location: window.location.href });
    } else if (params.eventType === 'view_item') {
      window.gtag('event', 'view_item', {
        currency: 'VND',
        value: params.amount || 0,
        items: [{ item_id: params.productId, item_name: params.productName }],
      });
    } else if (params.eventType === 'add_to_cart') {
      window.gtag('event', 'add_to_cart', {
        currency: 'VND',
        value: params.amount || 0,
        items: [{ item_id: params.productId, item_name: params.productName }],
      });
    } else if (params.eventType === 'begin_checkout') {
      window.gtag('event', 'begin_checkout', { currency: 'VND', value: params.amount || 0 });
    } else if (params.eventType === 'purchase' && params.orderCode) {
      window.gtag('event', 'purchase', {
        transaction_id: params.orderCode,
        currency: 'VND',
        value: params.amount || 0,
      });
    }
  }

  // Record real first-party event in Firestore (no PII)
  const eventId =
    params.eventType === 'purchase' && params.orderCode
      ? `purchase_${params.orderCode}`.replace(/[^a-zA-Z0-9_-]/g, '')
      : generateSafeId('evt');

  const payload: Record<string, unknown> = {
    sessionId,
    eventType: params.eventType,
    source,
    device,
    isSampleData: false,
    createdAt: serverTimestamp(),
  };

  if (params.productId) payload.productId = params.productId.slice(0, 128);
  if (params.productName) payload.productName = params.productName.slice(0, 160);
  if (params.orderCode) payload.orderCode = params.orderCode.slice(0, 40);
  if (typeof params.amount === 'number' && Number.isFinite(params.amount) && params.amount >= 0) {
    payload.amount = Math.round(params.amount);
  }

  try {
    await setDoc(doc(db, 'analytics_events', eventId), payload);
  } catch (err) {
    // Non-blocking for storefront visitors; log quietly without crashing shopping UX
    console.warn('Analytics event skipped:', err);
  }
}

export function trackProductView(product: Product): void {
  void recordAnalyticsEvent({
    eventType: 'view_item',
    productId: product.id,
    productName: product.name,
    amount: product.price100ml,
  });
}

export function trackAddToCart(product: Product, volumeMl: VolumeMl, price: number): void {
  void recordAnalyticsEvent({
    eventType: 'add_to_cart',
    productId: product.id,
    productName: `${product.name} (${volumeMl}ml)`,
    amount: price,
  });
}
