import React, {createContext, useCallback, useContext, useEffect, useMemo, useState} from 'react';
import {
  DEMO_USERS,
  INITIAL_AI_FORECASTS,
  INITIAL_CONVERSATIONS,
  INITIAL_DISPUTES,
  INITIAL_FARMS,
  INITIAL_MESSAGES,
  INITIAL_NOTIFICATIONS,
  INITIAL_ORDERS,
  INITIAL_PRODUCTS,
  INITIAL_REVIEWS,
} from '../data/mockData';
import type {
  AiForecastResult,
  CartItem,
  Conversation,
  Dispute,
  Farm,
  Message,
  NotificationItem,
  Order,
  OrderStatus,
  ProTier,
  Product,
  ProductReview,
  ScreenId,
  ToastMessage,
  User,
} from '../types';

const STORAGE_KEY = 'harvestlink_ai_state_v1';

export function formatCents(cents: number): string {
  return `$${(cents / 100).toFixed(2)}`;
}

export function getEffectivePriceCents(product: Product): number {
  if (product.rescueDiscountPct <= 0) return product.basePriceCents;
  return Math.round(product.basePriceCents * (1 - product.rescueDiscountPct / 100));
}

interface PersistedState {
  users: User[];
  currentUserId: string | null;
  farms: Farm[];
  products: Product[];
  reviews: ProductReview[];
  cart: CartItem[];
  orders: Order[];
  conversations: Conversation[];
  messages: Message[];
  notifications: NotificationItem[];
  aiForecasts: AiForecastResult[];
  disputes: Dispute[];
  darkMode: boolean;
}

interface AppContextValue {
  screen: ScreenId;
  selectedProductId: string | null;
  selectedConversationId: string | null;
  prefilledOrderIdForSupport: string | null;
  navigate: (screen: ScreenId, opts?: {productId?: string; conversationId?: string; orderId?: string}) => void;
  currentUser: User | null;
  users: User[];
  farms: Farm[];
  products: Product[];
  reviews: ProductReview[];
  cart: CartItem[];
  orders: Order[];
  conversations: Conversation[];
  messages: Message[];
  notifications: NotificationItem[];
  aiForecasts: AiForecastResult[];
  disputes: Dispute[];
  darkMode: boolean;
  toggleDarkMode: () => void;
  toasts: ToastMessage[];
  pushToast: (type: ToastMessage['type'], text: string) => void;
  dismissToast: (id: string) => void;
  // Auth
  loginWithEmail: (email: string, password: string) => Promise<{ok: boolean; error?: string}>;
  loginDemoUser: (userId: string) => void;
  registerAccount: (payload: {
    fullName: string;
    email: string;
    password: string;
    role: 'buyer' | 'farmer';
    farmName?: string;
    city?: string;
    postalCode?: string;
  }) => Promise<{ok: boolean; error?: string}>;
  logout: () => void;
  // Marketplace & Cart
  toggleSaveFarm: (farmId: string) => void;
  addToCart: (productId: string, qty?: number) => void;
  updateCartQty: (productId: string, qty: number) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  submitReview: (productId: string, orderId: string, rating: number, comment: string) => void;
  // Checkout
  processCheckout: (payload: {
    fulfillmentByFarm: Record<string, {type: 'pickup' | 'delivery'; slot: string; address?: string}>;
    simulateDecline?: boolean;
  }) => Promise<{ok: boolean; orderIds?: string[]; error?: string}>;
  // Farmer Operations
  upsertFarmerProduct: (
    payload: Omit<Product, 'id' | 'farmId' | 'co2SavedGramsPerUnit' | 'foodMilesSavedPerUnit'> & {id?: string}
  ) => {ok: boolean; error?: string};
  archiveFarmerProduct: (productId: string) => void;
  advanceOrderStatus: (orderId: string, nextStatus: OrderStatus, enteredCode?: string) => {ok: boolean; error?: string};
  connectStripeMock: (farmId: string) => void;
  // AI Studio (Simulated Gemini 2.5 Flash)
  runAiSurplusAnalysis: (productId: string, floorPriceCents: number) => Promise<{ok: boolean; result?: AiForecastResult; error?: string}>;
  applyAiSurplusDiscount: (forecastId: string) => void;
  generateAiListingCopy: (title: string, category: string, practice: string) => Promise<string>;
  // Real-time Messaging & Notifications
  openConversationWithFarm: (farmId: string, orderId?: string) => void;
  sendMessage: (conversationId: string, body: string) => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  // Settings, Pro Billing, Support & Admin
  updateUserProfile: (updates: Partial<Pick<User, 'fullName' | 'phone' | 'city' | 'postalCode' | 'notificationsEnabled' | 'surplusAlertsEnabled'>>) => void;
  addSavedAddress: (address: string) => void;
  updateProTier: (tier: ProTier) => Promise<void>;
  submitDispute: (payload: {
    orderId: string;
    category: Dispute['category'];
    reason: string;
    evidenceSummary: string;
  }) => {ok: boolean; error?: string};
  verifyFarmKyc: (farmId: string, decision: 'verified' | 'rejected', reason?: string) => void;
  resolveDisputeAdmin: (disputeId: string, decision: 'resolved_refund' | 'dismissed', refundCents: number, note: string) => void;
  toggleListingModeration: (productId: string) => void;
  deleteAccountMock: () => void;
  resetDemoData: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

function getDefaultPersistedState(): PersistedState {
  return {
    users: DEMO_USERS,
    currentUserId: null,
    farms: INITIAL_FARMS,
    products: INITIAL_PRODUCTS,
    reviews: INITIAL_REVIEWS,
    cart: [
      {productId: 'p_heirloom_tomatoes', qty: 2},
      {productId: 'p_raw_honey', qty: 1},
    ],
    orders: INITIAL_ORDERS,
    conversations: INITIAL_CONVERSATIONS,
    messages: INITIAL_MESSAGES,
    notifications: INITIAL_NOTIFICATIONS,
    aiForecasts: INITIAL_AI_FORECASTS,
    disputes: INITIAL_DISPUTES,
    darkMode: false,
  };
}

function loadInitialState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return getDefaultPersistedState();
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    const defaults = getDefaultPersistedState();
    return {
      ...defaults,
      ...parsed,
      users: parsed.users?.length ? parsed.users : defaults.users,
      farms: parsed.farms?.length ? parsed.farms : defaults.farms,
      products: parsed.products?.length ? parsed.products : defaults.products,
    };
  } catch {
    return getDefaultPersistedState();
  }
}

export function AppProvider({children}: {children: React.ReactNode}) {
  const [state, setState] = useState<PersistedState>(loadInitialState);
  const [screen, setScreen] = useState<ScreenId>('S01');
  const [selectedProductId, setSelectedProductId] = useState<string | null>(INITIAL_PRODUCTS[0].id);
  const [selectedConversationId, setSelectedConversationId] = useState<string | null>(INITIAL_CONVERSATIONS[0].id);
  const [prefilledOrderIdForSupport, setPrefilledOrderIdForSupport] = useState<string | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota issues in restricted sandboxes
    }
  }, [state]);

  useEffect(() => {
    const root = document.documentElement;
    if (state.darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [state.darkMode]);

  const pushToast = useCallback((type: ToastMessage['type'], text: string) => {
    const id = `toast_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-3), {id, type, text}]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4200);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const currentUser = useMemo(
    () => state.users.find((u) => u.id === state.currentUserId) ?? null,
    [state.users, state.currentUserId]
  );

  const navigate = useCallback(
    (next: ScreenId, opts?: {productId?: string; conversationId?: string; orderId?: string}) => {
      if (opts?.productId) setSelectedProductId(opts.productId);
      if (opts?.conversationId) setSelectedConversationId(opts.conversationId);
      if (opts?.orderId) setPrefilledOrderIdForSupport(opts.orderId);
      setScreen(next);
      window.scrollTo({top: 0, behavior: 'smooth'});
    },
    []
  );

  const toggleDarkMode = useCallback(() => {
    setState((prev) => ({...prev, darkMode: !prev.darkMode}));
  }, []);

  const loginWithEmail = useCallback(
    async (email: string, password: string) => {
      await new Promise((r) => setTimeout(r, 450));
      if (!password || password.length < 6) {
        return {ok: false, error: 'Password must be at least 6 characters.'};
      }
      const found = state.users.find((u) => u.email.toLowerCase() === email.trim().toLowerCase());
      if (!found) {
        return {ok: false, error: 'No account found for that email. Try a demo account or sign up.'};
      }
      setState((prev) => ({...prev, currentUserId: found.id}));
      pushToast('success', `Signed in as ${found.fullName}`);
      return {ok: true};
    },
    [state.users, pushToast]
  );

  const loginDemoUser = useCallback(
    (userId: string) => {
      const found = state.users.find((u) => u.id === userId);
      if (!found) return;
      setState((prev) => ({...prev, currentUserId: found.id}));
      pushToast('success', `Signed in as ${found.fullName} (${found.role})`);
      if (found.role === 'farmer') setScreen('S06');
      else if (found.role === 'admin') setScreen('S12');
      else setScreen('S01');
    },
    [state.users, pushToast]
  );

  const registerAccount = useCallback(
    async (payload: {
      fullName: string;
      email: string;
      password: string;
      role: 'buyer' | 'farmer';
      farmName?: string;
      city?: string;
      postalCode?: string;
    }) => {
      await new Promise((r) => setTimeout(r, 500));
      const exists = state.users.some((u) => u.email.toLowerCase() === payload.email.trim().toLowerCase());
      if (exists) {
        return {ok: false, error: 'An account with this email already exists.'};
      }
      const userId = `u_${Date.now()}`;
      const newUser: User = {
        id: userId,
        email: payload.email.trim(),
        fullName: payload.fullName.trim(),
        phone: '+1 512 555 0199',
        role: payload.role,
        proTier: 'none',
        city: payload.city?.trim() || 'Austin, TX',
        postalCode: payload.postalCode?.trim() || '78704',
        savedFarmIds: [],
        savedAddresses: [],
        notificationsEnabled: true,
        surplusAlertsEnabled: true,
        createdAt: new Date().toISOString(),
      };

      let newFarm: Farm | null = null;
      if (payload.role === 'farmer') {
        newFarm = {
          id: `f_${Date.now()}`,
          ownerId: userId,
          name: payload.farmName?.trim() || `${payload.fullName.trim()}'s Family Farm`,
          ownerName: payload.fullName.trim(),
          city: payload.city?.trim() || 'Austin, TX',
          distanceKm: 16,
          kycStatus: 'pending',
          certifications: ['Locally Grown'],
          story: 'New regenerative partner grower undergoing initial HarvestLink verification.',
          pickupWindow: 'Sat–Sun, 9:00 AM – 3:00 PM',
          pickupAddress: `${payload.city?.trim() || 'Austin, TX'} (${payload.postalCode || '78704'})`,
          deliveryAvailable: false,
          stripeConnected: false,
          rating: 0,
          reviewCount: 0,
        };
      }

      setState((prev) => ({
        ...prev,
        users: [...prev.users, newUser],
        farms: newFarm ? [...prev.farms, newFarm] : prev.farms,
        currentUserId: userId,
        notifications: [
          {
            id: `notif_${Date.now()}`,
            userId,
            type: 'kyc',
            title: payload.role === 'farmer' ? 'Farm Application Submitted' : 'Welcome to HarvestLink AI',
            body:
              payload.role === 'farmer'
                ? 'Your farm profile is queued for Admin KYC review. You can preview your Farm Studio now.'
                : 'Your account is verified. Explore nearby harvests and surplus rescue drops.',
            targetScreen: payload.role === 'farmer' ? 'S06' : 'S01',
            isRead: false,
            createdAt: new Date().toISOString(),
          },
          ...prev.notifications,
        ],
      }));
      pushToast('success', 'Email verified! Welcome to HarvestLink AI.');
      return {ok: true};
    },
    [state.users, pushToast]
  );

  const logout = useCallback(() => {
    setState((prev) => ({...prev, currentUserId: null}));
    setScreen('S01');
    pushToast('info', 'Signed out. Continuing in Guest Browse mode.');
  }, [pushToast]);

  const toggleSaveFarm = useCallback(
    (farmId: string) => {
      if (!currentUser) {
        pushToast('info', 'Sign in to save favorite local farms.');
        setScreen('S02');
        return;
      }
      setState((prev) => {
        const users = prev.users.map((u) => {
          if (u.id !== currentUser.id) return u;
          const exists = u.savedFarmIds.includes(farmId);
          return {
            ...u,
            savedFarmIds: exists ? u.savedFarmIds.filter((id) => id !== farmId) : [...u.savedFarmIds, farmId],
          };
        });
        return {...prev, users};
      });
      const farmName = state.farms.find((f) => f.id === farmId)?.name ?? 'farm';
      const already = currentUser.savedFarmIds.includes(farmId);
      pushToast('success', already ? `Removed ${farmName} from saved farms.` : `Saved ${farmName} to favorites.`);
    },
    [currentUser, state.farms, pushToast]
  );

  const addToCart = useCallback(
    (productId: string, qty = 1) => {
      const product = state.products.find((p) => p.id === productId);
      if (!product || product.stockQty <= 0 || product.status !== 'active') {
        pushToast('error', 'This harvest batch is currently sold out.');
        return;
      }
      setState((prev) => {
        const existing = prev.cart.find((c) => c.productId === productId);
        const nextQty = Math.min(product.stockQty, (existing?.qty ?? 0) + qty);
        const cart = existing
          ? prev.cart.map((c) => (c.productId === productId ? {...c, qty: nextQty} : c))
          : [...prev.cart, {productId, qty: nextQty}];
        return {...prev, cart};
      });
      pushToast('success', `Added ${qty} ${product.unit} ${product.title} to basket.`);
    },
    [state.products, pushToast]
  );

  const updateCartQty = useCallback(
    (productId: string, qty: number) => {
      const product = state.products.find((p) => p.id === productId);
      if (!product) return;
      if (qty <= 0) {
        setState((prev) => ({...prev, cart: prev.cart.filter((c) => c.productId !== productId)}));
        return;
      }
      const clamped = Math.min(product.stockQty, qty);
      if (qty > product.stockQty) {
        pushToast('info', `Only ${product.stockQty} ${product.unit} available.`);
      }
      setState((prev) => ({
        ...prev,
        cart: prev.cart.map((c) => (c.productId === productId ? {...c, qty: clamped} : c)),
      }));
    },
    [state.products, pushToast]
  );

  const removeFromCart = useCallback((productId: string) => {
    setState((prev) => ({...prev, cart: prev.cart.filter((c) => c.productId !== productId)}));
  }, []);

  const clearCart = useCallback(() => {
    setState((prev) => ({...prev, cart: []}));
  }, []);

  const submitReview = useCallback(
    (productId: string, orderId: string, rating: number, comment: string) => {
      if (!currentUser) return;
      const review: ProductReview = {
        id: `rev_${Date.now()}`,
        productId,
        authorName: currentUser.fullName,
        rating,
        comment: comment.trim(),
        createdAt: new Date().toISOString().slice(0, 10),
      };
      setState((prev) => ({
        ...prev,
        reviews: [review, ...prev.reviews],
        orders: prev.orders.map((o) => (o.id === orderId ? {...o, hasReview: true} : o)),
      }));
      pushToast('success', 'Thank you! Your review helps local growers.');
    },
    [currentUser, pushToast]
  );

  const processCheckout = useCallback(
    async (payload: {
      fulfillmentByFarm: Record<string, {type: 'pickup' | 'delivery'; slot: string; address?: string}>;
      simulateDecline?: boolean;
    }) => {
      if (!currentUser) {
        return {ok: false, error: 'Please sign in to complete your order.'};
      }
      await new Promise((r) => setTimeout(r, 750));
      if (payload.simulateDecline) {
        return {ok: false, error: 'Simulated Stripe Error: Card declined (insufficient_funds). Try unchecking the test error toggle.'};
      }
      // Verify stock availability atomically
      for (const item of state.cart) {
        const prod = state.products.find((p) => p.id === item.productId);
        if (!prod || prod.stockQty < item.qty) {
          return {
            ok: false,
            error: `Stock changed: ${prod?.title ?? 'Item'} only has ${prod?.stockQty ?? 0} remaining.`,
          };
        }
      }

      // Group cart items by farm
      const byFarm = new Map<string, CartItem[]>();
      for (const item of state.cart) {
        const prod = state.products.find((p) => p.id === item.productId);
        if (!prod) continue;
        const list = byFarm.get(prod.farmId) ?? [];
        list.push(item);
        byFarm.set(prod.farmId, list);
      }

      const createdOrders: Order[] = [];
      const newNotifications: NotificationItem[] = [];
      const stockDeductions = new Map<string, number>();

      for (const [farmId, items] of byFarm.entries()) {
        const farm = state.farms.find((f) => f.id === farmId);
        if (!farm) continue;
        const farmerUser = state.users.find((u) => u.id === farm.ownerId);
        const feeRate = farmerUser?.proTier === 'farmer_pro' ? 0.04 : 0.08;
        const fulfillment = payload.fulfillmentByFarm[farmId] ?? {
          type: 'pickup' as const,
          slot: 'Tomorrow, 10:00 AM – 2:00 PM',
        };
        const orderSnapshots = items.map((ci) => {
          const prod = state.products.find((p) => p.id === ci.productId)!;
          stockDeductions.set(prod.id, (stockDeductions.get(prod.id) ?? 0) + ci.qty);
          const unitPriceCents = getEffectivePriceCents(prod);
          return {
            productId: prod.id,
            title: prod.title,
            unit: prod.unit,
            qty: ci.qty,
            unitPriceCents,
            co2SavedGrams: prod.co2SavedGramsPerUnit * ci.qty,
            foodMilesSaved: prod.foodMilesSavedPerUnit * ci.qty,
          };
        });
        const subtotalCents = orderSnapshots.reduce((s, it) => s + it.unitPriceCents * it.qty, 0);
        const platformFeeCents = Math.round(subtotalCents * feeRate);
        const deliveryFeeCents = fulfillment.type === 'delivery' ? (currentUser.proTier === 'buyer_pro' ? 0 : 450) : 0;
        const orderId = `HL-${Math.floor(4100 + Math.random() * 5800)}`;
        const pickupCode = `HL${Math.floor(1000 + Math.random() * 8999)}`;

        createdOrders.push({
          id: orderId,
          buyerId: currentUser.id,
          buyerName: currentUser.fullName,
          farmId,
          farmName: farm.name,
          items: orderSnapshots,
          subtotalCents,
          platformFeeCents,
          deliveryFeeCents,
          totalCents: subtotalCents + platformFeeCents + deliveryFeeCents,
          fulfillmentType: fulfillment.type,
          fulfillmentSlot: fulfillment.slot,
          deliveryAddress: fulfillment.address,
          status: 'confirmed',
          pickupCode,
          createdAt: new Date().toISOString(),
        });

        newNotifications.push({
          id: `notif_${Date.now()}_${farmId}`,
          userId: farm.ownerId,
          type: 'order_update',
          title: `New Order #${orderId} Confirmed`,
          body: `${currentUser.fullName} placed an order (${formatCents(subtotalCents)}).`,
          targetScreen: 'S06',
          targetId: orderId,
          isRead: false,
          createdAt: new Date().toISOString(),
        });
      }

      setState((prev) => ({
        ...prev,
        products: prev.products.map((p) => {
          const dec = stockDeductions.get(p.id) ?? 0;
          if (!dec) return p;
          const nextStock = Math.max(0, p.stockQty - dec);
          return {...p, stockQty: nextStock, status: nextStock === 0 ? 'sold_out' : p.status};
        }),
        orders: [...createdOrders, ...prev.orders],
        cart: [],
        notifications: [...newNotifications, ...prev.notifications],
      }));

      pushToast('success', `Confirmed ${createdOrders.length} farm order(s)! QR pickup pass ready.`);
      return {ok: true, orderIds: createdOrders.map((o) => o.id)};
    },
    [currentUser, state.cart, state.products, state.farms, state.users, pushToast]
  );

  const upsertFarmerProduct = useCallback(
    (payload: Omit<Product, 'id' | 'farmId' | 'co2SavedGramsPerUnit' | 'foodMilesSavedPerUnit'> & {id?: string}) => {
      if (!currentUser) return {ok: false, error: 'Authentication required.'};
      const farm = state.farms.find((f) => f.ownerId === currentUser.id);
      if (!farm) return {ok: false, error: 'No farm profile linked to your account.'};
      if (payload.basePriceCents < 50) return {ok: false, error: 'Unit price must be at least $0.50.'};
      if (payload.stockQty < 0) return {ok: false, error: 'Stock quantity cannot be negative.'};
      if (!payload.title.trim() || payload.title.trim().length < 3) {
        return {ok: false, error: 'Harvest title must be at least 3 characters.'};
      }

      setState((prev) => {
        if (payload.id) {
          return {
            ...prev,
            products: prev.products.map((p) =>
              p.id === payload.id
                ? {
                    ...p,
                    ...payload,
                    status: payload.stockQty === 0 ? 'sold_out' : payload.status,
                  }
                : p
            ),
          };
        }
        const newProduct: Product = {
          ...payload,
          id: `p_${Date.now()}`,
          farmId: farm.id,
          svgVariant: 'basil',
          co2SavedGramsPerUnit: 640,
          foodMilesSavedPerUnit: 1350,
        };
        return {...prev, products: [newProduct, ...prev.products]};
      });
      pushToast('success', payload.id ? 'Harvest listing updated.' : 'New harvest published to marketplace.');
      return {ok: true};
    },
    [currentUser, state.farms, pushToast]
  );

  const archiveFarmerProduct = useCallback(
    (productId: string) => {
      setState((prev) => ({
        ...prev,
        products: prev.products.map((p) => (p.id === productId ? {...p, status: 'archived'} : p)),
      }));
      pushToast('info', 'Harvest listing archived.');
    },
    [pushToast]
  );

  const advanceOrderStatus = useCallback(
    (orderId: string, nextStatus: OrderStatus, enteredCode?: string) => {
      const order = state.orders.find((o) => o.id === orderId);
      if (!order) return {ok: false, error: 'Order not found.'};
      if (nextStatus === 'completed' && order.fulfillmentType === 'pickup') {
        if (!enteredCode || enteredCode.trim().toUpperCase() !== order.pickupCode) {
          return {ok: false, error: `Invalid pickup code. Expected code ${order.pickupCode} from buyer.`};
        }
      }
      setState((prev) => ({
        ...prev,
        orders: prev.orders.map((o) => (o.id === orderId ? {...o, status: nextStatus} : o)),
        notifications: [
          {
            id: `notif_${Date.now()}`,
            userId: order.buyerId,
            type: 'order_update',
            title: `Order #${order.id} is ${nextStatus === 'ready' ? 'Ready for Pickup' : nextStatus}`,
            body: `${order.farmName} updated order #${order.id} status to ${nextStatus}.`,
            targetScreen: 'S05',
            targetId: order.id,
            isRead: false,
            createdAt: new Date().toISOString(),
          },
          ...prev.notifications,
        ],
      }));
      pushToast('success', `Order #${orderId} marked ${nextStatus}. Buyer notified.`);
      return {ok: true};
    },
    [state.orders, pushToast]
  );

  const connectStripeMock = useCallback(
    (farmId: string) => {
      setState((prev) => ({
        ...prev,
        farms: prev.farms.map((f) => (f.id === farmId ? {...f, stripeConnected: true} : f)),
      }));
      pushToast('success', 'Simulated Stripe Connect Express payout account linked.');
    },
    [pushToast]
  );

  const runAiSurplusAnalysis = useCallback(
    async (productId: string, floorPriceCents: number) => {
      const product = state.products.find((p) => p.id === productId);
      if (!product) return {ok: false, error: 'Product not found.'};
      if (floorPriceCents < 50 || floorPriceCents > product.basePriceCents) {
        return {ok: false, error: 'Floor price must be between $0.50 and regular price.'};
      }
      await new Promise((r) => setTimeout(r, 650));

      // Deterministic urgency model simulating Gemini 2.5 Flash structured output
      const urgencyPct = product.bestByHours <= 24 ? 32 : product.bestByHours <= 48 ? 24 : 15;
      const maxAllowedDiscountPct = Math.floor(((product.basePriceCents - floorPriceCents) / product.basePriceCents) * 100);
      const clampedDiscountPct = Math.max(0, Math.min(urgencyPct, maxAllowedDiscountPct));
      const finalPriceCents = Math.round(product.basePriceCents * (1 - clampedDiscountPct / 100));
      const predictedSellThrough = Math.min(0.97, 0.72 + clampedDiscountPct * 0.008);

      const rationale =
        clampedDiscountPct < urgencyPct
          ? `Suggested ${urgencyPct}% based on ${product.bestByHours}h shelf-life & ${product.stockQty} units left, clamped to ${clampedDiscountPct}% to strictly protect your ${formatCents(floorPriceCents)} floor price.`
          : `Optimal ${clampedDiscountPct}% rescue markdown given ${product.bestByHours}h peak-freshness window and strong regional demand for ${product.category}.`;

      const result: AiForecastResult = {
        id: `ai_${Date.now()}`,
        productId,
        suggestedDiscountPct: urgencyPct,
        clampedDiscountPct,
        finalPriceCents,
        predictedSellThrough: Number(predictedSellThrough.toFixed(2)),
        rationale,
        applied: false,
        createdAt: new Date().toISOString(),
      };

      setState((prev) => ({...prev, aiForecasts: [result, ...prev.aiForecasts]}));
      return {ok: true, result};
    },
    [state.products]
  );

  const applyAiSurplusDiscount = useCallback(
    (forecastId: string) => {
      const forecast = state.aiForecasts.find((f) => f.id === forecastId);
      if (!forecast) return;
      const product = state.products.find((p) => p.id === forecast.productId);
      if (!product) return;

      setState((prev) => ({
        ...prev,
        products: prev.products.map((p) =>
          p.id === forecast.productId ? {...p, rescueDiscountPct: forecast.clampedDiscountPct} : p
        ),
        aiForecasts: prev.aiForecasts.map((f) => (f.id === forecastId ? {...f, applied: true} : f)),
        notifications: [
          {
            id: `notif_${Date.now()}`,
            userId: 'u_buyer_1',
            type: 'surplus_drop',
            title: `Surplus Rescue: ${forecast.clampedDiscountPct}% Off ${product.title}`,
            body: `Now ${formatCents(forecast.finalPriceCents)}/${product.unit} while ${product.stockQty} units last.`,
            targetScreen: 'S03',
            targetId: product.id,
            isRead: false,
            createdAt: new Date().toISOString(),
          },
          ...prev.notifications,
        ],
      }));
      pushToast('success', `Applied ${forecast.clampedDiscountPct}% surplus rescue pricing & alerted nearby buyers.`);
    },
    [state.aiForecasts, state.products, pushToast]
  );

  const generateAiListingCopy = useCallback(async (title: string, category: string, practice: string) => {
    await new Promise((r) => setTimeout(r, 500));
    const cleanTitle = title.trim() || 'Seasonal Farm Harvest';
    return `Freshly harvested ${cleanTitle.toLowerCase()} (${category}) grown using ${practice || 'regenerative'} methods. Picked within 24 hours of pickup for peak nutrient density, zero cold-storage warehouse miles, and compostable farm-stand packaging.`;
  }, []);

  const openConversationWithFarm = useCallback(
    (farmId: string, orderId?: string) => {
      if (!currentUser) {
        pushToast('info', 'Please sign in to message farms directly.');
        setScreen('S02');
        return;
      }
      const farm = state.farms.find((f) => f.id === farmId);
      if (!farm) return;
      const existing = state.conversations.find(
        (c) => c.farmId === farmId && (c.buyerId === currentUser.id || c.farmerId === currentUser.id)
      );
      if (existing) {
        navigate('S08', {conversationId: existing.id});
        return;
      }
      const newConv: Conversation = {
        id: `conv_${Date.now()}`,
        buyerId: currentUser.id,
        buyerName: currentUser.fullName,
        farmerId: farm.ownerId,
        farmId: farm.id,
        farmName: farm.name,
        orderId,
        lastMessageAt: new Date().toISOString(),
      };
      setState((prev) => ({...prev, conversations: [newConv, ...prev.conversations]}));
      navigate('S08', {conversationId: newConv.id});
    },
    [currentUser, state.farms, state.conversations, navigate, pushToast]
  );

  const sendMessage = useCallback(
    (conversationId: string, body: string) => {
      if (!currentUser || !body.trim()) return;
      const msg: Message = {
        id: `msg_${Date.now()}`,
        conversationId,
        senderId: currentUser.id,
        senderName: currentUser.fullName,
        senderRole: currentUser.role,
        body: body.trim(),
        createdAt: new Date().toISOString(),
      };
      setState((prev) => ({
        ...prev,
        messages: [...prev.messages, msg],
        conversations: prev.conversations.map((c) =>
          c.id === conversationId ? {...c, lastMessageAt: msg.createdAt} : c
        ),
      }));
    },
    [currentUser]
  );

  const markNotificationRead = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => (n.id === id ? {...n, isRead: true} : n)),
    }));
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    if (!currentUser) return;
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => (n.userId === currentUser.id ? {...n, isRead: true} : n)),
    }));
    pushToast('info', 'All notifications marked as read.');
  }, [currentUser, pushToast]);

  const updateUserProfile = useCallback(
    (updates: Partial<Pick<User, 'fullName' | 'phone' | 'city' | 'postalCode' | 'notificationsEnabled' | 'surplusAlertsEnabled'>>) => {
      if (!currentUser) return;
      setState((prev) => ({
        ...prev,
        users: prev.users.map((u) => (u.id === currentUser.id ? {...u, ...updates} : u)),
      }));
      pushToast('success', 'Profile & preferences saved.');
    },
    [currentUser, pushToast]
  );

  const addSavedAddress = useCallback(
    (address: string) => {
      if (!currentUser || !address.trim()) return;
      setState((prev) => ({
        ...prev,
        users: prev.users.map((u) =>
          u.id === currentUser.id ? {...u, savedAddresses: [...u.savedAddresses, address.trim()]} : u
        ),
      }));
      pushToast('success', 'Delivery address saved.');
    },
    [currentUser, pushToast]
  );

  const updateProTier = useCallback(
    async (tier: ProTier) => {
      if (!currentUser) return;
      await new Promise((r) => setTimeout(r, 450));
      setState((prev) => ({
        ...prev,
        users: prev.users.map((u) => (u.id === currentUser.id ? {...u, proTier: tier} : u)),
      }));
      pushToast('success', tier === 'none' ? 'Subscription reverted to Free tier.' : `Upgraded to ${tier.replace('_', ' ')} (Simulated Stripe Billing).`);
    },
    [currentUser, pushToast]
  );

  const submitDispute = useCallback(
    (payload: {orderId: string; category: Dispute['category']; reason: string; evidenceSummary: string}) => {
      if (!currentUser) return {ok: false, error: 'Sign in required.'};
      const order = state.orders.find((o) => o.id === payload.orderId);
      if (!order) return {ok: false, error: 'Select a valid order.'};
      if (payload.reason.trim().length < 15) {
        return {ok: false, error: 'Please describe the issue in at least 15 characters.'};
      }
      const existing = state.disputes.find((d) => d.orderId === payload.orderId);
      if (existing) return {ok: false, error: `A dispute (${existing.id}) already exists for order #${payload.orderId}.`};

      const newDispute: Dispute = {
        id: `DSP-${Math.floor(200 + Math.random() * 799)}`,
        orderId: order.id,
        buyerId: currentUser.id,
        buyerName: currentUser.fullName,
        farmId: order.farmId,
        farmName: order.farmName,
        category: payload.category,
        reason: payload.reason.trim(),
        evidenceSummary: payload.evidenceSummary.trim() || 'evidence_photo.jpg',
        status: 'open',
        refundCents: 0,
        createdAt: new Date().toISOString(),
      };
      setState((prev) => ({
        ...prev,
        disputes: [newDispute, ...prev.disputes],
        orders: prev.orders.map((o) => (o.id === order.id ? {...o, status: 'disputed'} : o)),
      }));
      pushToast('success', `Claim ${newDispute.id} submitted. Ops team reviews within 4 business hours.`);
      return {ok: true};
    },
    [currentUser, state.orders, state.disputes, pushToast]
  );

  const verifyFarmKyc = useCallback(
    (farmId: string, decision: 'verified' | 'rejected', reason?: string) => {
      const farm = state.farms.find((f) => f.id === farmId);
      if (!farm) return;
      setState((prev) => ({
        ...prev,
        farms: prev.farms.map((f) =>
          f.id === farmId ? {...f, kycStatus: decision, rejectionReason: reason, stripeConnected: decision === 'verified'} : f
        ),
        notifications: [
          {
            id: `notif_${Date.now()}`,
            userId: farm.ownerId,
            type: 'kyc',
            title: decision === 'verified' ? 'Farm Verified!' : 'Farm Verification Update',
            body:
              decision === 'verified'
                ? `${farm.name} is now verified and eligible for payouts.`
                : `Verification requires revision: ${reason || 'Check documentation.'}`,
            targetScreen: 'S06',
            isRead: false,
            createdAt: new Date().toISOString(),
          },
          ...prev.notifications,
        ],
      }));
      pushToast('success', `${farm.name} marked ${decision}.`);
    },
    [state.farms, pushToast]
  );

  const resolveDisputeAdmin = useCallback(
    (disputeId: string, decision: 'resolved_refund' | 'dismissed', refundCents: number, note: string) => {
      const dispute = state.disputes.find((d) => d.id === disputeId);
      if (!dispute) return;
      setState((prev) => ({
        ...prev,
        disputes: prev.disputes.map((d) =>
          d.id === disputeId ? {...d, status: decision, refundCents, adminNote: note} : d
        ),
        orders: prev.orders.map((o) =>
          o.id === dispute.orderId ? {...o, status: 'completed'} : o
        ),
        notifications: [
          {
            id: `notif_${Date.now()}`,
            userId: dispute.buyerId,
            type: 'order_update',
            title: `Claim ${disputeId} Resolved`,
            body:
              decision === 'resolved_refund'
                ? `Simulated Stripe refund of ${formatCents(refundCents)} issued for order #${dispute.orderId}.`
                : `Claim ${disputeId} closed: ${note}`,
            targetScreen: 'S11',
            isRead: false,
            createdAt: new Date().toISOString(),
          },
          ...prev.notifications,
        ],
      }));
      pushToast(
        'success',
        decision === 'resolved_refund'
          ? `Issued simulated Stripe refund of ${formatCents(refundCents)}.`
          : `Dispute ${disputeId} closed.`
      );
    },
    [state.disputes, pushToast]
  );

  const toggleListingModeration = useCallback(
    (productId: string) => {
      setState((prev) => ({
        ...prev,
        products: prev.products.map((p) =>
          p.id === productId ? {...p, status: p.status === 'archived' ? 'active' : 'archived'} : p
        ),
      }));
      pushToast('info', 'Listing visibility updated.');
    },
    [pushToast]
  );

  const deleteAccountMock = useCallback(() => {
    if (!currentUser) return;
    setState((prev) => ({
      ...prev,
      users: prev.users.filter((u) => u.id !== currentUser.id),
      currentUserId: null,
    }));
    setScreen('S01');
    pushToast('info', 'Account PII removed (financial tax logs anonymized).');
  }, [currentUser, pushToast]);

  const resetDemoData = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setState(getDefaultPersistedState());
    setScreen('S01');
    pushToast('info', 'Demo workspace reset to initial seed state.');
  }, [pushToast]);

  return (
    <AppContext.Provider
      value={{
        screen,
        selectedProductId,
        selectedConversationId,
        prefilledOrderIdForSupport,
        navigate,
        currentUser,
        users: state.users,
        farms: state.farms,
        products: state.products,
        reviews: state.reviews,
        cart: state.cart,
        orders: state.orders,
        conversations: state.conversations,
        messages: state.messages,
        notifications: state.notifications,
        aiForecasts: state.aiForecasts,
        disputes: state.disputes,
        darkMode: state.darkMode,
        toggleDarkMode,
        toasts,
        pushToast,
        dismissToast,
        loginWithEmail,
        loginDemoUser,
        registerAccount,
        logout,
        toggleSaveFarm,
        addToCart,
        updateCartQty,
        removeFromCart,
        clearCart,
        submitReview,
        processCheckout,
        upsertFarmerProduct,
        archiveFarmerProduct,
        advanceOrderStatus,
        connectStripeMock,
        runAiSurplusAnalysis,
        applyAiSurplusDiscount,
        generateAiListingCopy,
        openConversationWithFarm,
        sendMessage,
        markNotificationRead,
        markAllNotificationsRead,
        updateUserProfile,
        addSavedAddress,
        updateProTier,
        submitDispute,
        verifyFarmKyc,
        resolveDisputeAdmin,
        toggleListingModeration,
        deleteAccountMock,
        resetDemoData,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
