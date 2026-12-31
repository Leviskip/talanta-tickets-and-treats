import { createServerFn } from '@tanstack/react-start';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import { inventoryInput, feeInput } from './ticketing-rules';

export const getCatalog = createServerFn({ method: 'GET' }).handler(async () => {
  const { publicCatalog } = await import('./ticketing.server');
  return publicCatalog();
});
export const getAdminCatalog = createServerFn({ method: 'GET' }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  const { adminCatalog } = await import('./ticketing.server');
  return adminCatalog(context.supabase, context.userId);
});
export const saveInventory = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth])
  .inputValidator(inventoryInput)
  .handler(async ({ context, data }) => {
    const { checkAdmin } = await import('./ticketing.server');
    await checkAdmin(context.supabase, context.userId);
    const table = data.kind === 'zone' ? 'ticket_types' : 'ticket_sections';
    const { data: saved, error } = await context.supabase.from(table).update({ seats_remaining: data.seats_remaining }).eq('id', data.id).select('id').single();
    if (error || !saved) throw new Error('Inventory could not be saved. Try again.');
    return { saved: true };
  });
export const saveFee = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth])
  .inputValidator(feeInput)
  .handler(async ({ context, data }) => {
    const { checkAdmin } = await import('./ticketing.server');
    await checkAdmin(context.supabase, context.userId);
    const { data: saved, error } = await context.supabase.from('ticketing_settings').update({ ...data, updated_at: new Date().toISOString() }).eq('id', 1).select('id').single();
    if (error || !saved) throw new Error('The processing fee could not be saved. Try again.');
    return { saved: true };
  });
