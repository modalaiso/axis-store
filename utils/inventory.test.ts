import { describe, expect, it } from 'vitest';
import { Order, Product } from '../types/store';
import { reserveItems, transitionInventory } from './inventory';

const product: Product = {
  id: 'p1',
  name: 'T-shirt',
  description: '',
  category: 'Habits',
  images: [],
  purchasePrice: 5000,
  sourcingCost: 0,
  transportCost: 0,
  otherDirectCost: 0,
  salePrice: 10000,
  variants: [{ id: 'v1', label: 'M', size: 'M', stock: 3 }],
  active: true,
  createdAt: '',
  updatedAt: '',
};

const order: Order = {
  id: 'o1',
  reference: 'AX-1',
  customerName: 'Client',
  phone: '000',
  address: 'Adresse',
  commune: 'Commune',
  city: 'Ville',
  instructions: '',
  items: [{
    productId: 'p1',
    variantId: 'v1',
    name: 'T-shirt',
    variantLabel: 'M',
    quantity: 2,
    unitPriceSnapshot: 10000,
    unitCostSnapshot: 5000,
  }],
  subtotal: 20000,
  deliveryFee: 0,
  deliveryCostSupported: 0,
  discount: 0,
  paymentFee: 0,
  total: 20000,
  paymentMethod: 'cash',
  paymentStatus: 'pending',
  orderStatus: 'new',
  stockReserved: true,
  createdAt: '',
  statusHistory: [],
};

describe('inventory reservations', () => {
  it('reserves stock and rejects quantities that exceed availability', () => {
    expect(reserveItems([product], order.items)[0].variants[0].stock).toBe(1);
    expect(() => reserveItems([product], [{ ...order.items[0], quantity: 4 }])).toThrow(/stock/i);
    expect(() => reserveItems([product], [order.items[0], order.items[0]])).toThrow(/stock/i);
  });

  it('restores cancelled orders once and re-reserves on reactivation', () => {
    const released = transitionInventory([product], order, 'cancelled');
    expect(released.products[0].variants[0].stock).toBe(5);
    expect(released.stockReserved).toBe(false);

    const stillReleased = transitionInventory(released.products, {
      ...order,
      orderStatus: 'cancelled',
      stockReserved: false,
    }, 'cancelled');
    expect(stillReleased.products[0].variants[0].stock).toBe(5);

    const reservedAgain = transitionInventory(stillReleased.products, {
      ...order,
      orderStatus: 'cancelled',
      stockReserved: false,
    }, 'confirmed');
    expect(reservedAgain.products[0].variants[0].stock).toBe(3);
    expect(reservedAgain.stockReserved).toBe(true);
  });

  it('does not automatically return refunded stock to inventory', () => {
    const result = transitionInventory([product], order, 'refunded');
    expect(result.products[0].variants[0].stock).toBe(3);
  });
});
