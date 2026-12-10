export type Language = 'en' | 'so';

export type ProductCategory =
  | 'espresso'
  | 'cappuccino'
  | 'latte'
  | 'mocha'
  | 'iced-coffee'
  | 'tea'
  | 'snacks-desserts';

export interface Product {
  id: string;
  name: string;
  nameSo: string;
  description: string;
  descriptionSo: string;
  category: ProductCategory;
  price: number;
  originalPrice?: number;
  imageUrl: string;
  featured: boolean;
  popular: boolean;
  isSpecialOffer: boolean;
  available: boolean;
  prepTimeMinutes: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export type DeliveryType = 'pickup' | 'delivery';
export type PaymentMethod = 'cash' | 'online_card' | 'evc_plus';
export type PaymentStatus = 'pending' | 'paid' | 'refunded';
export type OrderStatus =
  | 'placed'
  | 'preparing'
  | 'ready'
  | 'out_for_delivery'
  | 'completed'
  | 'cancelled';

export interface OrderItem {
  productId: string;
  name: string;
  nameSo: string;
  price: number;
  quantity: number;
  imageUrl: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  userId: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  deliveryType: DeliveryType;
  deliveryAddress: string;
  items: OrderItem[];
  subtotal: number;
  discount: number;
  deliveryFee: number;
  total: number;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  status: OrderStatus;
  notes: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface UserProfile {
  userId: string;
  displayName: string;
  email: string;
  phone: string;
  defaultAddress: string;
  preferredLanguage: Language;
  favoriteProductIds: string[];
  role: 'customer' | 'admin';
  createdAt?: unknown;
  updatedAt?: unknown;
}

export type AppView = 'home' | 'menu' | 'offers' | 'account' | 'track' | 'admin';
