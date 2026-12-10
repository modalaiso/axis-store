export const costOfGoods = (purchasePrice: number, sourcingCost = 0, transportCost = 0, otherDirectCost = 0) =>
  purchasePrice + sourcingCost + transportCost + otherDirectCost;

export const grossMargin = (salePrice: number, cost: number) => salePrice - cost;

export const grossMarginRate = (salePrice: number, cost: number) =>
  salePrice > 0 ? ((salePrice - cost) / salePrice) * 100 : 0;

export const recommendedPrice = (cost: number, targetMarginRate: number) =>
  targetMarginRate >= 100 ? cost : cost / (1 - targetMarginRate / 100);

export const formatFCFA = (amount: number) =>
  new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency: 'XOF',
    maximumFractionDigits: 0,
  }).format(amount);
