import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '@/integrations/supabase/types';

async function catalog(client: SupabaseClient<Database>) {
  const [zones, sections, settings] = await Promise.all([
    client.from('ticket_types').select('id,name,description,price_kes,availability,seats_remaining,max_per_order,is_active,display_order').order('display_order').order('id').limit(100),
    client.from('ticket_sections').select('id,name,description,availability,seats_remaining,from_price_kes,display_order').order('display_order').order('id').limit(100),
    client.from('ticketing_settings').select('id,event_name,event_at,venue,processing_fee_kes,reference_checked_at,updated_at').eq('id', 1).single(),
  ]);
  if (zones.error || sections.error || settings.error) throw new Error('Ticket information could not be loaded. Please try again.');
  return { zones: zones.data, sections: sections.data, settings: settings.data };
}
export async function publicCatalog() {
  const url = process.env['SUPABASE_URL'];
  const key = process.env['SUPABASE_PUBLISHABLE_KEY'];
  if (!url || !key) throw new Error('Ticket information is temporarily unavailable.');
  const client = createClient<Database>(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { fetch: (input, init) => {
      const headers = new Headers(typeof Request !== 'undefined' && input instanceof Request ? input.headers : undefined);
      if (init?.headers) new Headers(init.headers).forEach((value, name) => headers.set(name, value));
      if ((key.startsWith('sb_publishable_') || key.startsWith('sb_secret_')) && headers.get('Authorization') === `Bearer ${key}`) headers.delete('Authorization');
      headers.set('apikey', key);
      return fetch(input, { ...init, headers });
    } },
  });
  return catalog(client);
}
export async function checkAdmin(client: SupabaseClient<Database>, userId: string) {
  const { data, error } = await client.rpc('has_role', { _user_id: userId, _role: 'admin' });
  if (error || !data) throw new Error('Administrator access is required. Ask the site owner to assign your account.');
}
export async function adminCatalog(client: SupabaseClient<Database>, userId: string) {
  await checkAdmin(client, userId);
  return catalog(client);
}
