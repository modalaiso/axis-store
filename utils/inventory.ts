import { Order, OrderItem, Product } from '../types/store';

const variantKey = (productId: string, id: string) => JSON.stringify([productId, id]);

export function reserveItems(products: Product[], items: OrderItem[]): Product[] {
  const requested = new Map<string, number>();
  for (const item of items) {
    if (!Number.isInteger(item.quantity) || item.quantity <= 0) {
      throw new Error('La quantité commandée est invalide.');
    }
    const key = variantKey(item.productId, item.variantId);
    requested.set(key, (requested.get(key) ?? 0) + item.quantity);
  }

  for (const [key, quantity] of requested) {
    const [productId, variantId] = JSON.parse(key) as [string, string];
    const product = products.find((candidate) => candidate.id === productId && candidate.active);
    const variant = product?.variants.find((candidate) => candidate.id === variantId);
    if (!variant || variant.stock < quantity) {
      throw new Error('Le stock a changé. Vérifiez le panier avant de recommander.');
    }
  }

  return products.map((product) => ({
    ...product,
    variants: product.variants.map((variant) => {
      const quantity = requested.get(variantKey(product.id, variant.id));
      return quantity ? { ...variant, stock: variant.stock - quantity } : variant;
    }),
    updatedAt: product.variants.some((variant) => requested.has(variantKey(product.id, variant.id)))
      ? new Date().toISOString()
      : product.updatedAt,
  }));
}

export function transitionInventory(
  products: Product[],
  order: Order,
  nextStatus: Order['orderStatus'],
): { products: Product[]; stockReserved: boolean } {
  const stockReserved = order.stockReserved ?? order.orderStatus !== 'cancelled';
  const shouldRelease = nextStatus === 'cancelled' && stockReserved;
  const shouldReReserve =
    order.orderStatus === 'cancelled' &&
    nextStatus !== 'cancelled' &&
    nextStatus !== 'returned' &&
    nextStatus !== 'refunded' &&
    !stockReserved;
  if (!shouldRelease && !shouldReReserve) return { products, stockReserved };

  if (shouldRelease) {
    const restored = products.map((product) => ({
      ...product,
      variants: product.variants.map((variant) => {
        const quantity = order.items
          .filter((item) => item.productId === product.id && item.variantId === variant.id)
          .reduce((sum, item) => sum + item.quantity, 0);
        return quantity ? { ...variant, stock: variant.stock + quantity } : variant;
      }),
      updatedAt: new Date().toISOString(),
    }));
    return { products: restored, stockReserved: false };
  }

  return { products: reserveItems(products, order.items), stockReserved: true };
}
