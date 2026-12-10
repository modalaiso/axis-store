import { describe, expect, it } from 'vitest';
import { costOfGoods, grossMargin, grossMarginRate, recommendedPrice } from './finance';

describe('financial calculations', () => {
  it('calculates the landed cost', () => {
    expect(costOfGoods(10000, 500, 1000, 250)).toBe(11750);
  });

  it('calculates gross margin and rate', () => {
    expect(grossMargin(20000, 11750)).toBe(8250);
    expect(grossMarginRate(20000, 11750)).toBeCloseTo(41.25);
  });

  it('calculates a recommended selling price for a target margin', () => {
    expect(recommendedPrice(11750, 40)).toBeCloseTo(19583.333333);
  });

  it('does not calculate a margin for a zero selling price', () => {
    expect(grossMarginRate(0, 100)).toBe(0);
  });
});
