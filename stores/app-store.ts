import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { CartItem, Expense, Order, Product } from '../types/store';

const KEYS = {
  products: '@axis/products',
  cart: '@axis/cart',
  orders: '@axis/orders',
  expenses: '@axis/expenses',
};

type Store = {
  products: Product[];
  cart: CartItem[];
  orders: Order[];
  expenses: Expense[];
  hydrated: boolean;
  hydrate: () => Promise<void>;
  persistCart: (cart: CartItem[]) => Promise<void>;
  upsertProduct: (product: Product) => Promise<void>;
  addOrder: (order: Order) => Promise<void>;
  updateOrderStatus: (id: string, status: Order['orderStatus']) => Promise<void>;
  addExpense: (expense: Expense) => Promise<void>;
};

async function read<T>(key: string, fallback: T): Promise<T> {
  const value = await AsyncStorage.getItem(key);
  return value ? JSON.parse(value) as T : fallback;
}

async function write<T>(key: string, value: T) {
  await AsyncStorage.setItem(key, JSON.stringify(value));
}

export const useAppStore = create<Store>((set, get) => ({
  products: [],
  cart: [],
  orders: [],
  expenses: [],
  hydrated: false,
  hydrate: async () => {
    const [products, cart, orders, expenses] = await Promise.all([
      read<Product[]>(KEYS.products, []),
      read<CartItem[]>(KEYS.cart, []),
      read<Order[]>(KEYS.orders, []),
      read<Expense[]>(KEYS.expenses, []),
    ]);
    set({ products, cart, orders, expenses, hydrated: true });
  },
  persistCart: async (cart) => {
    await write(KEYS.cart, cart);
    set({ cart });
  },
  upsertProduct: async (product) => {
    const products = [...get().products.filter((item) => item.id !== product.id), product];
    await write(KEYS.products, products);
    set({ products });
  },
  addOrder: async (order) => {
    if (get().orders.some((existing) => existing.id === order.id)) return;
    const products = get().products.map((product) => {
      const soldItems = order.items.filter((item) => item.productId === product.id);
      if (soldItems.length === 0) return product;
      return {
        ...product,
        variants: product.variants.map((variant) => {
          const sold = soldItems.find((item) => item.variantId === variant.id);
          return sold ? { ...variant, stock: Math.max(0, variant.stock - sold.quantity) } : variant;
        }),
        updatedAt: new Date().toISOString(),
      };
    });
    const orders = [order, ...get().orders];
    await Promise.all([write(KEYS.orders, orders), write(KEYS.products, products)]);
    set({ orders, products });
  },
  updateOrderStatus: async (id, status) => {
    const at = new Date().toISOString();
    const target = get().orders.find((order) => order.id === id);
    if (!target) return;
    const shouldRestore =
      target.orderStatus !== 'cancelled' &&
      target.orderStatus !== 'returned' &&
      target.orderStatus !== 'refunded' &&
      ['cancelled', 'returned', 'refunded'].includes(status);
    const products = shouldRestore
      ? get().products.map((product) => {
          const returnedItems = target.items.filter((item) => item.productId === product.id);
          if (returnedItems.length === 0) return product;
          return {
            ...product,
            variants: product.variants.map((variant) => {
              const returned = returnedItems.find((item) => item.variantId === variant.id);
              return returned ? { ...variant, stock: variant.stock + returned.quantity } : variant;
            }),
            updatedAt: at,
          };
        })
      : get().products;
    const orders = get().orders.map((order) =>
      order.id === id
        ? { ...order, orderStatus: status, statusHistory: [...order.statusHistory, { status, at }] }
        : order,
    );
    await Promise.all([write(KEYS.orders, orders), write(KEYS.products, products)]);
    set({ orders, products });
  },
  addExpense: async (expense) => {
    const expenses = [expense, ...get().expenses];
    await write(KEYS.expenses, expenses);
    set({ expenses });
  },
}));
