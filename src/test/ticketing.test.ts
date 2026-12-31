import { describe, expect, it } from 'vitest';
import { ticketQuote, feeInput, inventoryInput } from '@/lib/ticketing-rules';
const standard = { price_kes: 15000, seats_remaining: 2146, max_per_order: 4, availability: 'available' };
describe('Reference ticket pricing and order rules', () => {
  it('quotes the supplied KSh 15,000 price for the default two tickets', () => {
    expect(ticketQuote(standard, 2, null).subtotal).toBe(30000);
  });
  it('quotes the supplied KSh 20,000 zone for two tickets', () => {
    expect(ticketQuote({ ...standard, price_kes: 20000, seats_remaining: 830 }, 2, null).subtotal).toBe(40000);
  });
  it('does not invent a total when the fee has not been configured', () => {
    expect(ticketQuote(standard, 2, null).total).toBeNull();
  });
  it('includes the configured fixed processing fee once per order', () => {
    expect(ticketQuote(standard, 2, 500).total).toBe(30500);
  });
  it('accepts a deliberately configured zero fee', () => {
    expect(ticketQuote(standard, 2, 0).total).toBe(30000);
  });
  it('limits a group to four tickets', () => {
    expect(ticketQuote(standard, 4, 0).total).toBe(60000);
    expect(ticketQuote(standard, 5, 0).subtotal).toBeNull();
  });
  it('blocks sold-out tickets even if a count is changed', () => {
    expect(ticketQuote({ ...standard, availability: 'sold_out' }, 2, 0).total).toBeNull();
  });
  it('blocks a quantity beyond available inventory', () => {
    expect(ticketQuote({ ...standard, seats_remaining: 1 }, 2, 0).total).toBeNull();
  });
  it('rejects fractional and zero ticket quantities', () => {
    expect(ticketQuote(standard, 1.5, 0).total).toBeNull();
    expect(ticketQuote(standard, 0, 0).total).toBeNull();
  });
  it('allows unconfigured fees but rejects negative or fractional charges', () => {
    expect(feeInput.safeParse({ processing_fee_kes: null }).success).toBe(true);
    expect(feeInput.safeParse({ processing_fee_kes: -1 }).success).toBe(false);
    expect(feeInput.safeParse({ processing_fee_kes: 1.2 }).success).toBe(false);
  });
  it('requires whole nonnegative inventory', () => {
    const input = { id: '00000000-0000-4000-8000-000000000001', kind: 'zone', seats_remaining: 2146 };
    expect(inventoryInput.safeParse(input).success).toBe(true);
    expect(inventoryInput.safeParse({ ...input, seats_remaining: -1 }).success).toBe(false);
    expect(inventoryInput.safeParse({ ...input, seats_remaining: 2.1 }).success).toBe(false);
  });
});
