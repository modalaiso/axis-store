export type OrderStatus =
  | 'new'
  | 'pending_confirmation'
  | 'confirmed'
  | 'preparing'
  | 'shipped'
  | 'delivered'
  | 'cancelled'
  | 'returned'
  | 'refunded';

export type PaymentStatus = 'pending' | 'verified' | 'refunded';
export type PaymentMethod = 'cash' | 'mobile_money';

export interface ProductVariant {
  id: string;
  label: string;
  size?: string;
  color?: string;
  stock: number;
  barcode?: string;
}

export interface Product {
  id: string;
  name: string;
  description: string;
  category: 'Habits' | 'Chaussures' | 'Lunettes' | 'Sacs' | 'Montres';
  images: string[];
  purchasePrice: number;
  sourcingCost: number;
  transportCost: number;
  otherDirectCost: number;
  salePrice: number;
  compareAtPrice?: number;
  variants: ProductVariant[];
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CartItem {
  productId: string;
  variantId: string;
  name: string;
  variantLabel: string;
  unitPrice: number;
  unitCost: number;
  quantity: number;
  image?: string;
}

export interface OrderItem {
  productId: string;
  variantId: string;
  name: string;
  variantLabel: string;
  quantity: number;
  unitPriceSnapshot: number;
  unitCostSnapshot: number;
}

export interface Order {
  id: string;
  reference: string;
  customerName: string;
  phone: string;
  address: string;
  commune: string;
  city: string;
  instructions: string;
  items: OrderItem[];
  subtotal: number;
  deliveryFee: number;
  deliveryCostSupported: number;
  discount: number;
  paymentFee: number;
  total: number;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  orderStatus: OrderStatus;
  stockReserved: boolean;
  createdAt: string;
  statusHistory: Array<{ status: OrderStatus; at: string }>;
}

export interface Expense {
  id: string;
  type: 'goods' | 'transport' | 'packaging' | 'advertising' | 'communication' | 'delivery' | 'refund' | 'other';
  amount: number;
  description: string;
  createdAt: string;
}
