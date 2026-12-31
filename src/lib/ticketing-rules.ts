import { z } from 'zod';
import type { Tables } from '@/integrations/supabase/types';
export const inventoryInput = z.object({ id: z.string().uuid(), kind: z.enum(['zone', 'section']), seats_remaining: z.number().int().min(0).max(1000000) });
export const feeInput = z.object({ processing_fee_kes: z.number().int().min(0).max(1000000).nullable() });
export function ticketQuote(ticket: Pick<Tables<'ticket_types'>, 'availability' | 'seats_remaining' | 'price_kes' | 'max_per_order'>, quantity: number, fee: number | null) {
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > 4 || quantity > ticket.max_per_order) return { error: 'Choose between 1 and 4 tickets.', subtotal: null, total: null };
  if (ticket.availability !== 'available' || ticket.price_kes <= 0 || quantity > ticket.seats_remaining) return { error: 'This ticket quantity is not available.', subtotal: null, total: null };
  const subtotal = ticket.price_kes * quantity;
  if (fee === null) return { error: 'Processing fee awaiting confirmation.', subtotal, total: null };
  if (!Number.isInteger(fee) || fee < 0) return { error: 'Processing fee awaiting confirmation.', subtotal, total: null };
  return { error: null, subtotal, total: subtotal + fee };
}
