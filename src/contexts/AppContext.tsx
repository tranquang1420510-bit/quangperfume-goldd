import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { OFFICIAL_CATALOG, seedCatalogToFirestore } from '../data/catalogSeed';
import { initGA4, recordAnalyticsEvent } from '../lib/analytics';
import { auth, db, googleProvider, handleFirestoreError, OperationType, timestampToMs } from '../lib/firebase';
import {
  AnalyticsEvent,
  CartItem,
  Order,
  Product,
  ProductReview,
  StaffInvite,
  StaffRoleDoc,
  StaffRoleType,
  StoreSettings,
  UserProfile,
  VolumeMl,
} from '../types';
import { getProductPrice } from '../utils/format';

const LOCAL_CART_KEY = 'mq_perfume_guest_cart';
const ROOT_OWNER_EMAIL = 'tranquang1420510@gmail.com';

const DEFAULT_SETTINGS: StoreSettings = {
  gaMeasurementId: '',
  promoBannerText: 'Ưu đãi đặc quyền: Miễn phí giao hàng toàn quốc cho đơn từ 2.000.000₫ · Tặng kèm mẫu thử 2ml',
  promoActive: true,
  freeShippingThreshold: 2000000,
};

interface AppContextValue {
  user: User | null;
  authReady: boolean;
  userProfile: UserProfile | null;
  staffRole: StaffRoleType | null;
  isAdminOrStaff: boolean;
  isOwner: boolean;
  products: Product[];
  productsLoading: boolean;
  reviews: ProductReview[];
  cart: CartItem[];
  cartCount: number;
  cartSubtotal: number;
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
  orders: Order[];
  analyticsEvents: AnalyticsEvent[];
  staffRoles: StaffRoleDoc[];
  staffInvites: StaffInvite[];
  settings: StoreSettings;
  toastMessage: string | null;
  showToast: (msg: string) => void;
  signInWithGoogle: () => Promise<void>;
  signOutUser: () => Promise<void>;
  addToCart: (product: Product, volumeMl: VolumeMl, quantity?: number) => Promise<void>;
  updateCartQuantity: (itemId: string, quantity: number) => Promise<void>;
  removeFromCart: (itemId: string) => Promise<void>;
  clearCart: () => Promise<void>;
  updateUserProfile: (data: { displayName: string; phone: string; address: string }) => Promise<void>;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

function loadGuestCart(): CartItem[] {
  try {
    const raw = localStorage.getItem(LOCAL_CART_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveGuestCart(items: CartItem[]): void {
  try {
    localStorage.setItem(LOCAL_CART_KEY, JSON.stringify(items));
  } catch {
    // ignore storage quota
  }
}

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [staffRole, setStaffRole] = useState<StaffRoleType | null>(null);

  const [firestoreProducts, setFirestoreProducts] = useState<Product[]>([]);
  const [productsLoading, setProductsLoading] = useState(true);
  const [reviews, setReviews] = useState<ProductReview[]>([]);
  const [cart, setCart] = useState<CartItem[]>(loadGuestCart);
  const [isCartOpen, setIsCartOpen] = useState(false);

  const [orders, setOrders] = useState<Order[]>([]);
  const [analyticsEvents, setAnalyticsEvents] = useState<AnalyticsEvent[]>([]);
  const [staffRoles, setStaffRoles] = useState<StaffRoleDoc[]>([]);
  const [staffInvites, setStaffInvites] = useState<StaffInvite[]>([]);
  const [settings, setSettings] = useState<StoreSettings>(DEFAULT_SETTINGS);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 3200);
  }, []);

  // Derived active catalog: live Firestore products if present (upgrading legacy/pre-PDF default visuals), otherwise official catalog
  const products = useMemo(() => {
    if (firestoreProducts.length === 0) return OFFICIAL_CATALOG;
    return firestoreProducts.map((p) => {
      const official = OFFICIAL_CATALOG.find((o) => o.id === p.id);
      if (!official) return p;
      const isStaleDefault =
        !p.imageUrl ||
        p.imageUrl.includes('perfume_mens_noir') ||
        p.imageUrl.includes('perfume_womens_lumiere') ||
        p.imageUrl.includes('perfume_unisex_apothecary') ||
        (p.imageUrl.startsWith('bottle://') && official.imageUrl.includes('/perfumes/'));
      if (isStaleDefault) {
        return { ...p, imageUrl: official.imageUrl };
      }
      return p;
    });
  }, [firestoreProducts]);

  const isAdminOrStaff = staffRole === 'owner' || staffRole === 'staff';
  const isOwner = staffRole === 'owner';

  // Load Store Settings & initialize GA4
  useEffect(() => {
    let active = true;
    getDoc(doc(db, 'settings', 'store'))
      .then((snap) => {
        if (!active) return;
        if (snap.exists()) {
          const data = snap.data();
          const loaded: StoreSettings = {
            gaMeasurementId: String(data.gaMeasurementId || ''),
            promoBannerText: String(data.promoBannerText || DEFAULT_SETTINGS.promoBannerText),
            promoActive: Boolean(data.promoActive ?? true),
            freeShippingThreshold: Number(data.freeShippingThreshold ?? DEFAULT_SETTINGS.freeShippingThreshold),
          };
          setSettings(loaded);
          initGA4(loaded.gaMeasurementId);
        } else {
          initGA4();
        }
      })
      .catch(() => {
        initGA4();
      });
    return () => {
      active = false;
    };
  }, []);

  // Auth listener + automatic profile & staff role resolution
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (!currentUser) {
        setUserProfile(null);
        setStaffRole(null);
        setCart(loadGuestCart());
        setOrders([]);
        setAnalyticsEvents([]);
        setStaffRoles([]);
        setStaffInvites([]);
        setAuthReady(true);
        return;
      }

      const email = (currentUser.email || '').toLowerCase();
      const verified = currentUser.emailVerified;

      // Resolve RBAC role
      let resolvedRole: StaffRoleType | null = null;
      if (verified && email === ROOT_OWNER_EMAIL) {
        resolvedRole = 'owner';
      } else if (verified && email) {
        try {
          const roleSnap = await getDoc(doc(db, 'staff_roles', currentUser.uid));
          if (roleSnap.exists()) {
            const r = roleSnap.data().role;
            if (r === 'owner' || r === 'staff') resolvedRole = r;
          } else {
            // Check if owner invited this verified email
            const inviteSnap = await getDoc(doc(db, 'staff_invites', email));
            if (inviteSnap.exists()) {
              const invitedRole = inviteSnap.data().role as StaffRoleType;
              if (invitedRole === 'owner' || invitedRole === 'staff') {
                await setDoc(doc(db, 'staff_roles', currentUser.uid), {
                  uid: currentUser.uid,
                  email,
                  displayName: currentUser.displayName || email,
                  role: invitedRole,
                  grantedBy: String(inviteSnap.data().invitedBy || ROOT_OWNER_EMAIL),
                  createdAt: serverTimestamp(),
                  updatedAt: serverTimestamp(),
                });
                resolvedRole = invitedRole;
              }
            }
          }
        } catch {
          resolvedRole = null;
        }
      }
      setStaffRole(resolvedRole);

      // Ensure user profile exists
      if (verified) {
        try {
          const userRef = doc(db, 'users', currentUser.uid);
          const profileSnap = await getDoc(userRef);
          if (!profileSnap.exists()) {
            const initialProfile = {
              uid: currentUser.uid,
              email,
              displayName: currentUser.displayName || 'Khách hàng MQ',
              phone: '',
              address: '',
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            };
            await setDoc(userRef, initialProfile);
            setUserProfile({
              uid: currentUser.uid,
              email,
              displayName: currentUser.displayName || 'Khách hàng MQ',
              phone: '',
              address: '',
            });
          } else {
            const p = profileSnap.data();
            setUserProfile({
              uid: currentUser.uid,
              email: String(p.email || email),
              displayName: String(p.displayName || currentUser.displayName || 'Khách hàng'),
              phone: String(p.phone || ''),
              address: String(p.address || ''),
            });
          }

          // Merge any guest cart items into Firestore cart
          const guestItems = loadGuestCart();
          if (guestItems.length > 0) {
            const batch = writeBatch(db);
            for (const item of guestItems) {
              batch.set(doc(db, 'users', currentUser.uid, 'cart', item.id), {
                productId: item.productId,
                productName: item.productName,
                brand: item.brand,
                volumeMl: item.volumeMl,
                price: item.price,
                quantity: item.quantity,
                imageUrl: item.imageUrl,
                updatedAt: serverTimestamp(),
              });
            }
            await batch.commit();
            saveGuestCart([]);
          }
        } catch {
          // ignore non-fatal profile merge error
        }
      }

      // If staff/admin signed in and Firestore products empty, auto-seed official catalog
      if (resolvedRole) {
        seedCatalogToFirestore(false).catch(() => {});
      }

      setAuthReady(true);
    });
    return () => unsub();
  }, []);

  // Public products & reviews listeners
  useEffect(() => {
    const unsubProducts = onSnapshot(
      collection(db, 'products'),
      (snap) => {
        const list: Product[] = snap.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            name: String(data.name || ''),
            brand: String(data.brand || ''),
            gender: (data.gender as Product['gender']) || 'unisex',
            category: (data.category as Product['category']) || 'nuoc-hoa-unisex',
            description: String(data.description || ''),
            scentFamily: String(data.scentFamily || ''),
            style: String(data.style || ''),
            usageGuide: String(data.usageGuide || ''),
            topNotes: String(data.topNotes || ''),
            middleNotes: String(data.middleNotes || ''),
            baseNotes: String(data.baseNotes || ''),
            imageUrl: String(data.imageUrl || ''),
            price10ml: Number(data.price10ml || 0),
            price50ml: Number(data.price50ml || 0),
            price100ml: Number(data.price100ml || 0),
            originalPrice100ml:
              typeof data.originalPrice100ml === 'number' ? data.originalPrice100ml : undefined,
            stock10ml: Number(data.stock10ml || 0),
            stock50ml: Number(data.stock50ml || 0),
            stock100ml: Number(data.stock100ml || 0),
            isBestSeller: Boolean(data.isBestSeller),
            isNew: Boolean(data.isNew),
            isLuxury: Boolean(data.isLuxury),
            isGiftSet: Boolean(data.isGiftSet),
            isOnSale: Boolean(data.isOnSale),
            createdAt: data.createdAt,
            updatedAt: data.updatedAt,
          };
        });
        setFirestoreProducts(list);
        setProductsLoading(false);
      },
      (err) => {
        console.warn('Products listener warning:', err);
        setProductsLoading(false);
      }
    );

    const unsubReviews = onSnapshot(
      query(collection(db, 'reviews'), orderBy('createdAt', 'desc')),
      (snap) => {
        const list: ProductReview[] = snap.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            productId: String(data.productId || ''),
            userId: String(data.userId || ''),
            userName: String(data.userName || 'Khách hàng'),
            rating: Number(data.rating || 5),
            comment: String(data.comment || ''),
            createdAtMs: timestampToMs(data.createdAt),
          };
        });
        setReviews(list);
      },
      () => {}
    );

    return () => {
      unsubProducts();
      unsubReviews();
    };
  }, []);

  // Signed-in user cart listener
  useEffect(() => {
    if (!authReady || !user || !user.emailVerified) return;
    const path = `users/${user.uid}/cart`;
    const unsub = onSnapshot(
      collection(db, 'users', user.uid, 'cart'),
      (snap) => {
        const items: CartItem[] = snap.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            productId: String(data.productId || ''),
            productName: String(data.productName || ''),
            brand: String(data.brand || ''),
            volumeMl: (Number(data.volumeMl) as VolumeMl) || 100,
            price: Number(data.price || 0),
            quantity: Number(data.quantity || 1),
            imageUrl: String(data.imageUrl || ''),
          };
        });
        setCart(items);
      },
      (error) => handleFirestoreError(error, OperationType.GET, path)
    );
    return () => unsub();
  }, [authReady, user]);

  // Orders listener (All orders for staff/admin, own orders for customer)
  useEffect(() => {
    if (!authReady || !user || !user.emailVerified) return;
    const q = isAdminOrStaff
      ? query(collection(db, 'orders'), orderBy('createdAt', 'desc'))
      : query(collection(db, 'orders'), where('customerUid', '==', user.uid));

    const unsub = onSnapshot(
      q,
      (snap) => {
        const list: Order[] = snap.docs
          .map((d) => {
            const data = d.data();
            return {
              id: d.id,
              orderCode: String(data.orderCode || ''),
              customerUid: String(data.customerUid || ''),
              customerName: String(data.customerName || ''),
              customerPhone: String(data.customerPhone || ''),
              customerEmail: data.customerEmail ? String(data.customerEmail) : undefined,
              shippingAddress: String(data.shippingAddress || ''),
              paymentMethod: (data.paymentMethod as Order['paymentMethod']) || 'cod',
              itemSummary: String(data.itemSummary || ''),
              items: Array.isArray(data.items) ? data.items : [],
              totalQuantity: Number(data.totalQuantity || 0),
              subtotal: Number(data.subtotal || 0),
              shippingFee: Number(data.shippingFee || 0),
              discount: Number(data.discount || 0),
              totalAmount: Number(data.totalAmount || 0),
              status: (data.status as Order['status']) || 'cho_xac_nhan',
              note: data.note ? String(data.note) : undefined,
              isSampleData: Boolean(data.isSampleData),
              createdAtMs: timestampToMs(data.createdAt),
              updatedAtMs: timestampToMs(data.updatedAt),
            };
          })
          .sort((a, b) => b.createdAtMs - a.createdAtMs);
        setOrders(list);
      },
      (error) => handleFirestoreError(error, OperationType.LIST, 'orders')
    );
    return () => unsub();
  }, [authReady, user, isAdminOrStaff]);

  // Admin Analytics & RBAC listeners
  useEffect(() => {
    if (!authReady || !isAdminOrStaff) return;
    const unsubEvents = onSnapshot(
      query(collection(db, 'analytics_events'), orderBy('createdAt', 'desc')),
      (snap) => {
        const list: AnalyticsEvent[] = snap.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            sessionId: String(data.sessionId || ''),
            eventType: (data.eventType as AnalyticsEvent['eventType']) || 'page_view',
            productId: data.productId ? String(data.productId) : undefined,
            productName: data.productName ? String(data.productName) : undefined,
            source: (data.source as AnalyticsEvent['source']) || 'direct',
            device: (data.device as AnalyticsEvent['device']) || 'desktop',
            orderCode: data.orderCode ? String(data.orderCode) : undefined,
            amount: typeof data.amount === 'number' ? data.amount : undefined,
            isSampleData: Boolean(data.isSampleData),
            createdAtMs: timestampToMs(data.createdAt),
          };
        });
        setAnalyticsEvents(list);
      },
      (error) => handleFirestoreError(error, OperationType.LIST, 'analytics_events')
    );

    let unsubRoles = () => {};
    let unsubInvites = () => {};
    if (isOwner) {
      unsubRoles = onSnapshot(
        collection(db, 'staff_roles'),
        (snap) => {
          setStaffRoles(
            snap.docs.map((d) => {
              const data = d.data();
              return {
                uid: d.id,
                email: String(data.email || ''),
                displayName: String(data.displayName || ''),
                role: (data.role as StaffRoleType) || 'staff',
                grantedBy: String(data.grantedBy || ''),
                createdAtMs: timestampToMs(data.createdAt),
                updatedAtMs: timestampToMs(data.updatedAt),
              };
            })
          );
        },
        (error) => handleFirestoreError(error, OperationType.LIST, 'staff_roles')
      );

      unsubInvites = onSnapshot(
        collection(db, 'staff_invites'),
        (snap) => {
          setStaffInvites(
            snap.docs.map((d) => {
              const data = d.data();
              return {
                email: String(data.email || d.id),
                displayName: String(data.displayName || ''),
                role: (data.role as StaffRoleType) || 'staff',
                invitedBy: String(data.invitedBy || ''),
                createdAtMs: timestampToMs(data.createdAt),
              };
            })
          );
        },
        (error) => handleFirestoreError(error, OperationType.LIST, 'staff_invites')
      );
    }

    return () => {
      unsubEvents();
      unsubRoles();
      unsubInvites();
    };
  }, [authReady, isAdminOrStaff, isOwner]);

  const signInWithGoogle = useCallback(async () => {
    try {
      await signInWithPopup(auth, googleProvider);
      showToast('Đăng nhập thành công.');
    } catch (err) {
      console.error('Google Sign-In error:', err);
      showToast('Không thể đăng nhập bằng Google. Vui lòng thử lại.');
    }
  }, [showToast]);

  const signOutUser = useCallback(async () => {
    await signOut(auth);
    showToast('Đã đăng xuất tài khoản.');
  }, [showToast]);

  const addToCart = useCallback(
    async (product: Product, volumeMl: VolumeMl, quantity = 1) => {
      const price = getProductPrice(product, volumeMl);
      const itemId = `${product.id}_${volumeMl}`;
      const existingItem = cart.find((c) => c.id === itemId);
      const nextQty = Math.min(99, (existingItem?.quantity || 0) + quantity);

      void recordAnalyticsEvent({
        eventType: 'add_to_cart',
        productId: product.id,
        productName: `${product.name} (${volumeMl}ml)`,
        amount: price * quantity,
      });

      if (user && user.emailVerified) {
        const path = `users/${user.uid}/cart/${itemId}`;
        try {
          await setDoc(doc(db, 'users', user.uid, 'cart', itemId), {
            productId: product.id,
            productName: product.name,
            brand: product.brand,
            volumeMl,
            price,
            quantity: nextQty,
            imageUrl: product.imageUrl.slice(0, 240000),
            updatedAt: serverTimestamp(),
          });
        } catch (error) {
          handleFirestoreError(error, OperationType.WRITE, path);
        }
      } else {
        const nextCart = existingItem
          ? cart.map((c) => (c.id === itemId ? { ...c, quantity: nextQty, price } : c))
          : [
              ...cart,
              {
                id: itemId,
                productId: product.id,
                productName: product.name,
                brand: product.brand,
                volumeMl,
                price,
                quantity: nextQty,
                imageUrl: product.imageUrl,
              },
            ];
        setCart(nextCart);
        saveGuestCart(nextCart);
      }
      showToast(`Đã thêm ${product.name} (${volumeMl}ml) vào giỏ hàng.`);
    },
    [cart, user, showToast]
  );

  const updateCartQuantity = useCallback(
    async (itemId: string, quantity: number) => {
      const safeQty = Math.max(0, Math.min(99, quantity));
      if (safeQty === 0) {
        if (user && user.emailVerified) {
          await deleteDoc(doc(db, 'users', user.uid, 'cart', itemId));
        } else {
          const next = cart.filter((c) => c.id !== itemId);
          setCart(next);
          saveGuestCart(next);
        }
        return;
      }

      const target = cart.find((c) => c.id === itemId);
      if (!target) return;

      if (user && user.emailVerified) {
        try {
          await setDoc(
            doc(db, 'users', user.uid, 'cart', itemId),
            {
              ...target,
              quantity: safeQty,
              updatedAt: serverTimestamp(),
            },
            { merge: true }
          );
        } catch (error) {
          handleFirestoreError(error, OperationType.UPDATE, `users/${user.uid}/cart/${itemId}`);
        }
      } else {
        const next = cart.map((c) => (c.id === itemId ? { ...c, quantity: safeQty } : c));
        setCart(next);
        saveGuestCart(next);
      }
    },
    [cart, user]
  );

  const removeFromCart = useCallback(
    async (itemId: string) => {
      if (user && user.emailVerified) {
        try {
          await deleteDoc(doc(db, 'users', user.uid, 'cart', itemId));
        } catch (error) {
          handleFirestoreError(error, OperationType.DELETE, `users/${user.uid}/cart/${itemId}`);
        }
      } else {
        const next = cart.filter((c) => c.id !== itemId);
        setCart(next);
        saveGuestCart(next);
      }
    },
    [cart, user]
  );

  const clearCart = useCallback(async () => {
    if (user && user.emailVerified) {
      const batch = writeBatch(db);
      for (const item of cart) {
        batch.delete(doc(db, 'users', user.uid, 'cart', item.id));
      }
      await batch.commit();
    } else {
      setCart([]);
      saveGuestCart([]);
    }
  }, [cart, user]);

  const updateUserProfile = useCallback(
    async (data: { displayName: string; phone: string; address: string }) => {
      if (!user || !user.emailVerified) return;
      const path = `users/${user.uid}`;
      try {
        await setDoc(
          doc(db, 'users', user.uid),
          {
            uid: user.uid,
            email: (user.email || '').toLowerCase(),
            displayName: data.displayName.trim().slice(0, 120),
            phone: data.phone.trim().slice(0, 20),
            address: data.address.trim().slice(0, 300),
            updatedAt: serverTimestamp(),
          },
          { merge: true }
        );
        setUserProfile((prev) =>
          prev
            ? {
                ...prev,
                displayName: data.displayName.trim(),
                phone: data.phone.trim(),
                address: data.address.trim(),
              }
            : null
        );
        showToast('Đã cập nhật thông tin tài khoản.');
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, path);
      }
    },
    [user, showToast]
  );

  const cartCount = useMemo(() => cart.reduce((sum, item) => sum + item.quantity, 0), [cart]);
  const cartSubtotal = useMemo(
    () => cart.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [cart]
  );

  const value: AppContextValue = {
    user,
    authReady,
    userProfile,
    staffRole,
    isAdminOrStaff,
    isOwner,
    products,
    productsLoading,
    reviews,
    cart,
    cartCount,
    cartSubtotal,
    isCartOpen,
    setIsCartOpen,
    orders,
    analyticsEvents,
    staffRoles,
    staffInvites,
    settings,
    toastMessage,
    showToast,
    signInWithGoogle,
    signOutUser,
    addToCart,
    updateCartQuantity,
    removeFromCart,
    clearCart,
    updateUserProfile,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
