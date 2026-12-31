import { createFileRoute, Link, useRouter, type ErrorComponentProps } from '@tanstack/react-router';
import { useSuspenseQuery } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { ArrowRight, CalendarDays, MapPin, Minus, Plus, Ticket, ShieldCheck } from 'lucide-react';
import kenyanFlag from '@/assets/kenyan-flag.png.asset.json';
import { catalogOptions, kes, ticketQuote } from '@/lib/ticketing';

export const Route = createFileRoute('/')({
  head: () => ({ meta: [
    { title: 'Bayern Munich vs Ajax tickets | Talanta Sports City' },
    { name: 'description', content: 'Explore ticket zones and availability for Bayern Munich vs Ajax at Raila Odinga International Stadium, Nairobi.' },
    { property: 'og:title', content: 'Bayern Munich vs Ajax | Talanta Sports City' },
    { property: 'og:description', content: 'Ticket zones, availability and pricing for 5 January 2027.' },
    { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary_large_image' },
  ] }),
  loader: ({ context }) => context.queryClient.ensureQueryData(catalogOptions()),
  pendingComponent: () => <main className="p-12">Loading ticket availability…</main>,
  errorComponent: TicketError,
  notFoundComponent: () => <main className="p-12">Event not found.</main>,
  component: Index,
});
function TicketError({ error, reset }: ErrorComponentProps) {
  const router = useRouter();
  return <main className="mx-auto max-w-xl p-12"><h1 className="text-2xl font-bold">Ticket information is unavailable</h1><p className="my-4">{error instanceof Error ? error.message : 'Please try again.'}</p><button className="ticket-button" onClick={() => { void router.invalidate(); reset(); }}>Try again</button></main>;
}
function Index() {
  const { data } = useSuspenseQuery(catalogOptions());
  const [quantity, setQuantity] = useState(2);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  const selected = data.zones.find(z => z.id === selectedId);
  const quote = selected ? ticketQuote(selected, quantity, data.settings.processing_fee_kes) : null;
  const available = data.zones.filter(z => z.availability === 'available' && z.seats_remaining > 0);
  const sold = data.zones.filter(z => z.availability !== 'available' || z.seats_remaining === 0);
  return <div className="min-h-screen bg-background">
    <header className="border-b border-border bg-card"><div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-6 sm:px-8"><Link to="/" className="text-lg font-black tracking-tight">TALANTA <span className="font-normal text-muted-foreground">SPORTS CITY</span></Link><Link to="/admin" className="text-sm text-muted-foreground underline-offset-4 hover:underline">Manage tickets</Link></div></header>
    <main className="mx-auto max-w-6xl px-5 pb-16 sm:px-8">
      <section className="event-heading mt-8 rounded-2xl px-6 py-9 sm:px-10 sm:py-12">
        <p className="mb-5 text-xs font-bold uppercase tracking-[0.24em]">Nairobi · 05 January 2027</p>
        <h1 className="max-w-3xl text-4xl font-black tracking-tight sm:text-6xl">Bayern Munich <span className="font-light opacity-60">vs</span> Ajax</h1>
        <div className="mt-8 flex flex-col gap-3 text-sm sm:flex-row sm:gap-8"><p className="flex items-center gap-2"><CalendarDays size={17}/> Tue 5 Jan 2027 · 11:00 EAT</p><p className="flex items-center gap-2"><MapPin size={17}/> {data.settings.venue}</p></div>
      </section>
      <div className="mt-10 grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_340px]">
        <section aria-labelledby="zones-heading">
          <div className="mb-6 flex items-center justify-between gap-4"><div><p className="text-xs font-bold uppercase tracking-widest text-primary">Tickets</p><h2 id="zones-heading" className="mt-1 text-2xl font-bold">Choose your zone</h2></div><span className="rounded-full bg-secondary px-3 py-1 text-xs font-medium">Phase 2</span></div>
          <div className="space-y-3">{available.map(zone => <button key={zone.id} disabled={!ready || quantity > zone.seats_remaining || quantity > zone.max_per_order} aria-pressed={selectedId === zone.id} onClick={() => setSelectedId(zone.id)} className={`zone-card ${selectedId === zone.id ? 'selected' : ''}`} aria-label={`Select ${zone.name}`}>
            <span><span className="block text-base font-bold">{zone.name}</span><span className="mt-2 block text-sm text-muted-foreground">{zone.seats_remaining.toLocaleString()} seats left</span></span><span className="text-right"><span className="block text-xl font-bold">{kes(zone.price_kes)}</span><span className="mt-1 block text-xs text-muted-foreground">per ticket</span></span><ArrowRight size={18} className="shrink-0 text-primary"/>
          </button>)}</div>
          <h3 className="mb-3 mt-8 text-sm font-semibold text-muted-foreground">Sold-out zones</h3><div className="grid gap-2 sm:grid-cols-2">{sold.map(zone => <div key={zone.id} className="flex items-center justify-between gap-3 rounded-lg border border-border px-4 py-3 text-sm"><span>{zone.name}</span><span className="shrink-0 text-xs text-muted-foreground">Sold out</span></div>)}</div>
          <section className="mt-10" aria-labelledby="sections-heading"><h2 id="sections-heading" className="text-xl font-bold">Explore the levels</h2><p className="mb-5 mt-2 text-sm text-muted-foreground">Section counts describe the same seats as zones, not extra inventory.</p><div className="grid gap-3 sm:grid-cols-2">{data.sections.map(section => <article key={section.id} className="rounded-xl border border-border bg-card p-5"><h3 className="font-bold">{section.name}</h3><p className="mt-1 text-xs leading-5 text-muted-foreground">{section.description}</p><p className="mt-4 text-sm font-medium">{section.availability === 'available' ? `${section.seats_remaining.toLocaleString()} seats left · from ${kes(section.from_price_kes ?? 0)}` : section.availability === 'email_only' ? `${section.seats_remaining} boxes available · email reservation only` : section.availability === 'not_on_sale' ? 'Not yet on sale' : 'Sold out'}</p></article>)}</div></section>
        </section>
        <aside className="rounded-xl border border-border bg-card p-6 lg:sticky lg:top-6" aria-label="Ticket summary">
          <div className="flex items-center gap-2"><Ticket className="text-primary" size={20}/><h2 className="text-lg font-bold">Your tickets</h2></div>
          <div className="my-6 border-y border-border py-5"><div className="flex items-center justify-between"><span className="text-sm font-medium">Quantity</span><div className="flex items-center gap-4"><button className="quantity-button" aria-label="Decrease quantity" disabled={!ready || quantity === 1} onClick={() => setQuantity(q => q - 1)}><Minus size={15}/></button><output aria-label="Ticket quantity" className="font-semibold">{quantity}</output><button className="quantity-button" aria-label="Increase quantity" disabled={!ready || quantity === 4} onClick={() => setQuantity(q => q + 1)}><Plus size={15}/></button></div></div><p className="mt-3 text-xs leading-5 text-muted-foreground">Groups of up to 4. Adjacent seats are not assigned or reserved here.</p></div>
          <p className="text-sm font-semibold">{selected?.name ?? 'Select a ticket zone'}</p><dl className="mt-5 space-y-3 text-sm"><div className="flex justify-between"><dt>Tickets ({quantity})</dt><dd>{quote?.subtotal != null ? kes(quote.subtotal) : '—'}</dd></div><div className="flex justify-between gap-3"><dt>Processing fee</dt><dd>{data.settings.processing_fee_kes === null ? 'Not configured' : kes(data.settings.processing_fee_kes)}</dd></div><div className="flex justify-between border-t border-border pt-4 text-lg font-bold"><dt>Total</dt><dd>{quote?.total != null ? kes(quote.total) : 'Awaiting confirmation'}</dd></div></dl>
          {quote?.error && <p className="mt-4 text-sm text-destructive" role="status">{quote.error}</p>}
          <div className="mt-6 rounded-lg bg-secondary p-4 text-xs leading-5"><ShieldCheck size={17} className="mb-2 text-primary"/>Payment checkout is not connected yet. No charge or seat reservation is made on this page.</div>
          <p className="mt-5 text-xs leading-5 text-muted-foreground">Availability supplied from talantasportscity.com on 31 Dec 2026; maintained by the event administrator.</p>
        </aside>
      </div>
    </main><footer className="border-t border-border bg-card px-6 py-5"><div className="mx-auto flex max-w-6xl items-center justify-between gap-4"><p className="text-xs text-muted-foreground">Talanta Sports City · Nairobi, Kenya</p><img src={kenyanFlag.url} alt="Kenyan flag" width={204} height={250} className="h-12 w-auto object-contain"/></div></footer>
  </div>;
}
