export type UserRole = 'guest' | 'buyer' | 'farmer' | 'admin';

export type ProTier = 'none' | 'buyer_pro' | 'farmer_pro';

export type ScreenId =
  | 'S01'
  | 'S02'
  | 'S03'
  | 'S04'
  | 'S05'
  | 'S06'
  | 'S07'
  | 'S08'
  | 'S09'
  | 'S10'
  | 'S11'
  | 'S12';

export type ProductCategory =
  | 'Vegetables'
  | 'Fruits & Berries'
  | 'Honey & Pantry'
  | 'Eggs & Dairy'
  | 'Artisan Bakery'
  | 'Herbs & Greens';

export type OrderStatus = 'confirmed' | 'harvested' | 'ready' | 'completed' | 'disputed';

export type KycStatus = 'pending' | 'verified' | 'rejected';

export interface User {
  id: string;
  email: string;
  fullName: string;
  phone: string;
  role: Exclude<UserRole, 'guest'>;
  proTier: ProTier;
  city: string;
  postalCode: string;
  savedFarmIds: string[];
  savedAddresses: string[];
  notificationsEnabled: boolean;
  surplusAlertsEnabled: boolean;
  createdAt: string;
}

export interface Farm {
  id: string;
  ownerId: string;
  name: string;
  ownerName: string;
  city: string;
  distanceKm: number;
  kycStatus: KycStatus;
  rejectionReason?: string;
  certifications: string[];
  story: string;
  pickupWindow: string;
  pickupAddress: string;
  deliveryAvailable: boolean;
  stripeConnected: boolean;
  rating: number;
  reviewCount: number;
}

export interface ProductReview {
  id: string;
  productId: string;
  authorName: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface Product {
  id: string;
  farmId: string;
  title: string;
  category: ProductCategory;
  unit: string;
  basePriceCents: number;
  rescueDiscountPct: number;
  stockQty: number;
  harvestDate: string;
  bestByHours: number;
  practiceTag: string;
  description: string;
  imageUrl?: string;
  svgVariant?: 'eggs' | 'sourdough' | 'oliveoil' | 'basil';
  status: 'active' | 'sold_out' | 'archived';
  co2SavedGramsPerUnit: number;
  foodMilesSavedPerUnit: number;
}

export interface CartItem {
  productId: string;
  qty: number;
}

export interface OrderItemSnapshot {
  productId: string;
  title: string;
  unit: string;
  qty: number;
  unitPriceCents: number;
  co2SavedGrams: number;
  foodMilesSaved: number;
}

export interface Order {
  id: string;
  buyerId: string;
  buyerName: string;
  farmId: string;
  farmName: string;
  items: OrderItemSnapshot[];
  subtotalCents: number;
  platformFeeCents: number;
  deliveryFeeCents: number;
  totalCents: number;
  fulfillmentType: 'pickup' | 'delivery';
  fulfillmentSlot: string;
  deliveryAddress?: string;
  status: OrderStatus;
  pickupCode: string;
  createdAt: string;
  hasReview?: boolean;
}

export interface Message {
  id: string;
  conversationId: string;
  senderId: string;
  senderName: string;
  senderRole: Exclude<UserRole, 'guest'>;
  body: string;
  createdAt: string;
}

export interface Conversation {
  id: string;
  buyerId: string;
  buyerName: string;
  farmerId: string;
  farmId: string;
  farmName: string;
  orderId?: string;
  lastMessageAt: string;
}

export interface NotificationItem {
  id: string;
  userId: string;
  type: 'order_update' | 'surplus_drop' | 'message' | 'kyc';
  title: string;
  body: string;
  targetScreen: ScreenId;
  targetId?: string;
  isRead: boolean;
  createdAt: string;
}

export interface AiForecastResult {
  id: string;
  productId: string;
  suggestedDiscountPct: number;
  clampedDiscountPct: number;
  finalPriceCents: number;
  predictedSellThrough: number;
  rationale: string;
  applied: boolean;
  createdAt: string;
}

export interface Dispute {
  id: string;
  orderId: string;
  buyerId: string;
  buyerName: string;
  farmId: string;
  farmName: string;
  category: 'Damaged Produce' | 'Missing Item' | 'No-Show Pickup' | 'Payout Question';
  reason: string;
  evidenceSummary: string;
  status: 'open' | 'resolved_refund' | 'dismissed';
  refundCents: number;
  adminNote?: string;
  createdAt: string;
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info';
  text: string;
}
