import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { CartItem, Expense, Order, Product } from '../types/store';
import { reserveItems, transitionInventory } from '../utils/inventory';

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
    const products = reserveItems(get().products, order.items);
    const savedOrder = { ...order, stockReserved: true };
    const orders = [savedOrder, ...get().orders];
    await Promise.all([write(KEYS.orders, orders), write(KEYS.products, products)]);
    set({ orders, products });
  },
  updateOrderStatus: async (id, status) => {
    const at = new Date().toISOString();
    const target = get().orders.find((order) => order.id === id);
    if (!target) return;
    const inventory = transitionInventory(get().products, target, status);
    const orders = get().orders.map((order) =>
      order.id === id
        ? {
            ...order,
            orderStatus: status,
            stockReserved: inventory.stockReserved,
            statusHistory: [...order.statusHistory, { status, at }],
          }
        : order,
    );
    await Promise.all([write(KEYS.orders, orders), write(KEYS.products, inventory.products)]);
    set({ orders, products: inventory.products });
  },
  addExpense: async (expense) => {
    const expenses = [expense, ...get().expenses];
    await write(KEYS.expenses, expenses);
    set({ expenses });
  },
}));
