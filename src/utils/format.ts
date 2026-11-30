import { OrderStatus, PaymentMethod, Product, TrafficSource, VolumeMl } from '../types';

export function formatVND(amount: number): string {
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
    maximumFractionDigits: 0,
  }).format(Math.round(amount || 0));
}

export function formatDateTimeVN(ms: number): string {
  if (!ms) return '—';
  return new Intl.DateTimeFormat('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(ms));
}

export function formatDateVN(ms: number): string {
  if (!ms) return '—';
  return new Intl.DateTimeFormat('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(new Date(ms));
}

export function getProductPrice(product: Product, volume: VolumeMl): number {
  if (volume === 10) return product.price10ml;
  if (volume === 50) return product.price50ml;
  return product.price100ml;
}

export function getProductStock(product: Product, volume: VolumeMl): number {
  if (volume === 10) return product.stock10ml;
  if (volume === 50) return product.stock50ml;
  return product.stock100ml;
}

export function getTotalStock(product: Product): number {
  return (product.stock10ml || 0) + (product.stock50ml || 0) + (product.stock100ml || 0);
}

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  cho_xac_nhan: 'Chờ xác nhận',
  da_xac_nhan: 'Đã xác nhận',
  dang_giao: 'Đang giao hàng',
  da_giao: 'Đã giao thành công',
  da_huy: 'Đã hủy',
};

export const ORDER_STATUS_STYLES: Record<OrderStatus, string> = {
  cho_xac_nhan: 'text-amber-800 bg-amber-50 border-amber-200',
  da_xac_nhan: 'text-[#3D4A35] bg-[#EAECE6] border-[#C9D0C0]',
  dang_giao: 'text-sky-800 bg-sky-50 border-sky-200',
  da_giao: 'text-emerald-800 bg-emerald-50 border-emerald-200',
  da_huy: 'text-rose-800 bg-rose-50 border-rose-200',
};

export const PAYMENT_METHOD_LABELS: Record<PaymentMethod, string> = {
  cod: 'Thanh toán khi nhận hàng (COD)',
  bank_transfer: 'Chuyển khoản ngân hàng',
  momo: 'Ví điện tử MoMo',
};

export const TRAFFIC_SOURCE_LABELS: Record<TrafficSource, string> = {
  google: 'Google',
  facebook: 'Facebook',
  tiktok: 'TikTok',
  instagram: 'Instagram',
  direct: 'Truy cập trực tiếp',
};

export const GENDER_LABELS = {
  nam: 'Nước hoa nam',
  nu: 'Nước hoa nữ',
  unisex: 'Unisex',
} as const;

export const CATEGORY_LABELS = {
  'nuoc-hoa-nam': 'Nước hoa nam',
  'nuoc-hoa-nu': 'Nước hoa nữ',
  'nuoc-hoa-unisex': 'Unisex',
  'nuoc-hoa-cao-cap': 'Nước hoa cao cấp',
  'set-qua-tang': 'Set quà tặng',
} as const;

export function sanitizeImageUrl(url: string | undefined): string {
  if (!url) return '';
  const trimmed = url.trim();
  if (trimmed.startsWith('/src/assets/')) return trimmed;
  if (/^bottle:\/\/[a-z0-9-]+$/i.test(trimmed)) return trimmed;
  if (trimmed.startsWith('data:image/jpeg;base64,') || trimmed.startsWith('data:image/png;base64,') || trimmed.startsWith('data:image/webp;base64,')) {
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
  } catch {
    return '';
  }
  return '';
}

export async function compressImageToDataUrl(file: File, maxDim = 640): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Không thể đọc tệp hình ảnh.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Tệp hình ảnh không hợp lệ.'));
      img.onload = () => {
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Trình duyệt không hỗ trợ xử lý ảnh.'));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.8);
        if (dataUrl.length > 220000) {
          resolve(canvas.toDataURL('image/jpeg', 0.6));
        } else {
          resolve(dataUrl);
        }
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export function generateOrderCode(): string {
  const now = new Date();
  const yy = String(now.getFullYear()).slice(-2);
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  const rand = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `MQ${yy}${mm}${dd}-${rand}`;
}

export function generateSafeId(prefix: string): string {
  const rand = Math.random().toString(36).substring(2, 10);
  return `${prefix}_${Date.now()}_${rand}`.replace(/[^a-zA-Z0-9_-]/g, '');
}
