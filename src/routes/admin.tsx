import { createFileRoute, Link, useRouter, type ErrorComponentProps } from '@tanstack/react-router';
import { useMutation, useQueryClient, useSuspenseQuery } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { adminOptions } from '@/lib/ticketing';
import { saveFee, saveInventory } from '@/lib/ticketing.functions';

export const Route = createFileRoute('/admin')({
  ssr: false,
  head: () => ({ meta: [ { title: 'Ticket management | Talanta Sports City' }, { name: 'description', content: 'Administrator ticket inventory and processing fee settings.' }, { property: 'og:title', content: 'Ticket management | Talanta Sports City' }, { property: 'og:description', content: 'Administrator ticket settings.' }, { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary_large_image' }, { name: 'robots', content: 'noindex' } ] }),
  beforeLoad: async () => { const { data } = await supabase.auth.getUser(); return { user: data.user }; },
  loader: ({ context }) => context.user ? context.queryClient.ensureQueryData(adminOptions()) : undefined,
  errorComponent: AdminError,
  notFoundComponent: () => <main className="p-10">Page not found.</main>,
  component: AdminPage,
});
function AdminError({ error, reset }: ErrorComponentProps) {
  const router = useRouter();
  return <main className="mx-auto max-w-xl p-10"><h1 className="text-2xl font-bold">Administrator access required</h1><p className="my-5">{error instanceof Error ? error.message : 'Please sign in with an assigned administrator account.'}</p><button className="ticket-button" onClick={() => { void router.invalidate(); reset(); }}>Try again</button><Link to="/" className="ml-5 underline">Back to tickets</Link></main>;
}
function AdminPage() {
  const { user } = Route.useRouteContext();
  if (!user) return <main className="mx-auto max-w-xl p-10"><h1 className="text-3xl font-bold">Ticket management</h1><p className="my-6 text-muted-foreground">Sign in with an assigned administrator account to edit inventory and the processing fee.</p><Link className="ticket-button" to="/auth">Administrator sign in</Link><Link className="ml-5 underline" to="/">Back to tickets</Link></main>;
  return <AdminEditor email={user.email ?? 'Administrator'}/>;
}
function AdminEditor({ email }: { email: string }) {
  const { data } = useSuspenseQuery(adminOptions());
  const queryClient = useQueryClient();
  const [fee, setFee] = useState(data.settings.processing_fee_kes?.toString() ?? '');
  const save = useServerFn(saveFee);
  const mutation = useMutation({ mutationFn: save, onSuccess: async () => { await queryClient.invalidateQueries({ queryKey: ['admin-catalog'] }); await queryClient.invalidateQueries({ queryKey: ['ticket-catalog'] }); } });
  const navigate = Route.useNavigate();
  async function signOut() { await queryClient.cancelQueries(); queryClient.clear(); await supabase.auth.signOut(); await navigate({ to: '/auth', replace: true }); }
  return <main className="mx-auto max-w-5xl px-5 py-10"><div className="flex flex-wrap items-center justify-between gap-4"><Link to="/" className="text-sm underline">← Back to tickets</Link><div className="text-sm">{email} <button className="ml-4 underline" onClick={() => void signOut()}>Sign out</button></div></div><h1 className="mt-8 text-3xl font-bold">Ticket management</h1><p className="mt-3 text-muted-foreground">{data.settings.event_name}. Changes are saved to the shared event inventory.</p>
    <form className="my-8 rounded-xl border border-border bg-card p-6" onSubmit={e => { e.preventDefault(); mutation.mutate({ data: { processing_fee_kes: fee.trim() === '' ? null : Number(fee) } }); }}>
      <h2 className="text-xl font-bold">Processing fee</h2><p className="my-3 text-sm text-muted-foreground">Fixed amount in KES per order. Leave blank until confirmed; enter 0 only if there is no fee. An unconfigured fee blocks new orders.</p><label htmlFor="processing-fee" className="block text-sm font-medium">Processing fee per order (KES)</label><div className="mt-2 flex flex-wrap gap-3"><input id="processing-fee" type="number" min="0" max="1000000" step="1" value={fee} onChange={e => { setFee(e.target.value); mutation.reset(); }} className="ticket-input"/><button className="ticket-button" disabled={mutation.isPending}>Save processing fee</button></div>{mutation.isSuccess && <p role="status" className="mt-3 text-sm text-primary">Processing fee saved.</p>}{mutation.error && <p role="alert" className="mt-3 text-sm text-destructive">{mutation.error.message}</p>}
    </form>
    <h2 className="mb-4 text-xl font-bold">Zone inventory</h2><p className="mb-4 text-sm text-muted-foreground">Changing counts does not reopen a sold-out zone or assign seats. Sold-out prices remain unpublished.</p><div className="space-y-3">{data.zones.map(zone => <InventoryRow key={zone.id} id={zone.id} kind="zone" name={zone.name} status={zone.availability} count={zone.seats_remaining}/>)}</div>
    <h2 className="mb-4 mt-10 text-xl font-bold">Section inventory</h2><p className="mb-4 text-sm text-muted-foreground">These are breakdowns of the same zone seats. Keep counts consistent; do not add them to zone totals. Skybox counts mean whole boxes.</p><div className="space-y-3">{data.sections.map(section => <InventoryRow key={section.id} id={section.id} kind="section" name={section.name} status={section.availability} count={section.seats_remaining}/>)}</div>
  </main>;
}
function InventoryRow({ id, kind, name, count, status }: { id: string; kind: 'zone' | 'section'; name: string; count: number; status: string }) {
  const [value, setValue] = useState(String(count));
  const queryClient = useQueryClient();
  const save = useServerFn(saveInventory);
  const mutation = useMutation({ mutationFn: save, onSuccess: async () => { await queryClient.invalidateQueries({ queryKey: ['admin-catalog'] }); await queryClient.invalidateQueries({ queryKey: ['ticket-catalog'] }); } });
  return <form aria-label={`${name} inventory ${id}`} className="rounded-xl border border-border bg-card p-4" onSubmit={e => { e.preventDefault(); mutation.mutate({ data: { id, kind, seats_remaining: Number(value) } }); }}><div className="flex flex-wrap items-center gap-4"><div className="min-w-0 flex-1"><h3 className="font-semibold">{name}</h3><p className="text-xs text-muted-foreground">{status.replaceAll('_', ' ')}</p></div><label className="text-xs">Remaining {name === 'Skyboxes' ? 'boxes' : 'seats'}<input type="number" required min="0" max="1000000" step="1" className="ticket-input ml-3 w-28" value={value} onChange={e => { setValue(e.target.value); mutation.reset(); }}/></label><button className="ticket-button" disabled={mutation.isPending}>Save inventory</button></div>{mutation.isSuccess && <p role="status" className="mt-2 text-xs text-primary">Inventory saved.</p>}{mutation.error && <p role="alert" className="mt-2 text-sm text-destructive">{mutation.error.message}</p>}</form>;
}
