import { createFileRoute, Link, useRouter, type ErrorComponentProps } from '@tanstack/react-router';
import { useSuspenseQuery } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { ArrowRight, MapPin, Minus, Plus, Ticket, ShieldCheck } from 'lucide-react';
import stadiumNight from '@/assets/stadium-night.webp.asset.json';
import stadiumExterior from '@/assets/stadium-exterior.webp.asset.json';
import bayernCrest from '@/assets/bayern.webp.asset.json';
import ajaxCrest from '@/assets/ajax.webp.asset.json';
import headingFont from '@/assets/anton.woff2.asset.json';
import kenyanFlag from '@/assets/kenyan-flag.png.asset.json';
import { catalogOptions, kes, ticketQuote } from '@/lib/ticketing';

export const Route = createFileRoute('/')({
  head: () => ({ links: [{ rel: 'preload', href: headingFont.url, as: 'font', type: 'font/woff2', crossOrigin: 'anonymous' }], meta: [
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
    <section className="homepage-opening">
      <img src={stadiumNight.url} alt="Raila Odinga International Stadium illuminated at night" width={1440} height={1728} fetchPriority="high" className="homepage-photo"/>
      <div className="homepage-shade"/>
      <header className="relative z-10"><div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-5 py-5 sm:px-8"><Link to="/" className="display-heading text-lg tracking-wide">TALANTA SPORTS CITY</Link><nav aria-label="Main navigation" className="flex items-center gap-5 text-sm"><a href="#match-info" className="hidden opacity-80 hover:opacity-100 sm:block">Match info</a><a href="#stadium" className="hidden opacity-80 hover:opacity-100 sm:block">About</a><a href="#tickets" className="ticket-button rounded-sm">Tickets</a></nav></div></header>
      <div id="match-info" className="relative z-10 mx-auto max-w-5xl px-5 pb-16 pt-12 sm:px-8 sm:pb-20 sm:pt-20">
        <div className="mb-7 flex items-center gap-5"><img src={bayernCrest.url} alt="Bayern Munich crest" width={84} height={84} className="size-16 object-contain sm:size-20"/><span className="h-14 border-l border-current opacity-40"/><img src={ajaxCrest.url} alt="Ajax crest" width={84} height={84} className="size-16 object-contain sm:size-20"/></div>
        <h1 className="display-heading max-w-2xl text-5xl uppercase leading-[1.05] tracking-tight sm:text-7xl lg:text-8xl">Bayern Munich<br/>vs Ajax</h1>
        <p className="mt-6 text-sm font-semibold">Tue 5 Jan 2027 · Gates open at 11:00</p>
        <p className="mt-1 text-sm opacity-80">{data.settings.venue}</p>
        <a href="#tickets" className="homepage-buy mt-7 inline-flex items-center gap-4 px-7 py-4 text-sm font-bold">Buy tickets <ArrowRight size={16}/></a>
        <p className="mt-3 text-xs opacity-80">Available tickets from <strong>KSh 15,000</strong> per seat · <a href="#tickets" className="underline underline-offset-2">All prices</a></p>
      </div>
    </section>
    <main>
      <section id="stadium" className="mx-auto grid max-w-5xl items-center gap-10 px-5 py-16 sm:px-8 lg:grid-cols-[1.2fr_1fr]">
        <div><p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">The Stadium</p><h2 className="display-heading mt-3 text-4xl uppercase leading-tight sm:text-5xl">Raila Odinga<br/>International Stadium</h2><p className="mt-5 max-w-xl leading-7 text-muted-foreground">Welcome to the Raila Odinga International Stadium, a 60,000-seat venue built for the passion of sports and the energy of live entertainment. This is where Kenya’s sporting ambition meets the world.</p><dl className="mt-7 flex flex-wrap gap-8"><div><dt className="display-heading text-3xl">60,000</dt><dd className="mt-1 text-xs text-muted-foreground">seats</dd></div><div><dt className="display-heading text-3xl">Ngong Rd</dt><dd className="mt-1 text-xs text-muted-foreground">Nairobi</dd></div><div><dt className="display-heading text-3xl">AFCON</dt><dd className="mt-1 text-xs text-muted-foreground">2027 co-host</dd></div></dl></div>
        <img src={stadiumExterior.url} alt="The stadium’s white latticed facade with Kenyan shields on a sunny day" width={1200} height={800} loading="lazy" className="aspect-[3/2] w-full object-cover"/>
      </section>
      <section className="homepage-section border-y border-border"><div className="mx-auto max-w-5xl px-5 py-14 sm:px-8"><h2 className="display-heading text-4xl uppercase">Hospitality</h2><div className="mt-7 grid gap-4 md:grid-cols-3">
        <article className="hospitality-card"><p className="text-xs font-semibold uppercase tracking-widest text-primary">Gold F01 to Gold F05</p><h3 className="display-heading mt-4 text-3xl uppercase">Gold</h3><p className="mt-2 text-sm font-semibold">Elevated Match-Day Hospitality</p><p className="mt-4 text-sm leading-6 text-muted-foreground">Access to the Gold Hospitality Suite and an official match ticket with seating in a premium stadium location.</p><a href="#tickets" className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-primary">Explore levels <ArrowRight size={15}/></a></article>
        <article className="hospitality-card"><p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">Level 2 · main stand</p><h3 className="display-heading mt-4 text-3xl uppercase">Platinum</h3><p className="mt-2 text-sm font-semibold">Premium Match-Day Hospitality</p><p className="mt-4 text-sm leading-6 text-muted-foreground">Exclusive VIP entrance and access to the Platinum Hospitality Lounge within the stadium.</p><p className="mt-6 text-xs font-semibold text-muted-foreground">Sold out</p></article>
        <article className="hospitality-card"><p className="text-xs font-semibold uppercase tracking-widest text-primary">Level 3 · whole box</p><h3 className="display-heading mt-4 text-3xl uppercase">Skybox</h3><p className="mt-2 text-sm font-semibold">Your own match-day space</p><p className="mt-4 text-sm leading-6 text-muted-foreground">Your own box, sold whole. Every seat in it is yours. Boxes 301–350 surround the stadium.</p><p className="mt-6 text-xs font-semibold text-primary">Reserve by e-mail · no published price</p></article>
      </div></div></section>
      <section className="mx-auto max-w-5xl px-5 py-14 sm:px-8"><h2 className="display-heading text-4xl uppercase">Getting there</h2><div className="mt-7 grid gap-8 sm:grid-cols-2"><div className="border-l-2 border-primary pl-5"><h3 className="font-semibold">Address</h3><p className="mt-3 text-sm leading-6 text-muted-foreground">Raila Odinga International Stadium, Talanta Sports City, Ngong Rd, Nairobi. Your gate and entrance are printed on your ticket.</p><a href="https://www.google.com/maps/dir/?api=1&destination=-1.30611,36.75028" target="_blank" rel="noopener noreferrer" className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-primary">Get directions <MapPin size={15}/></a></div><div className="border-l-2 border-border pl-5"><h3 className="font-semibold">Flying in</h3><p className="mt-3 text-sm leading-6 text-muted-foreground">Fly to Jomo Kenyatta International Airport (NBO), then drive about 25 km to the stadium.</p></div></div></section>
      <section id="tickets" className="mx-auto max-w-5xl scroll-mt-6 border-t border-border px-5 pb-16 pt-5 sm:px-8">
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
      </section>
      <section className="homepage-section border-t border-border"><div className="mx-auto max-w-5xl px-5 py-14 sm:px-8"><h2 className="display-heading mb-7 text-4xl uppercase">Questions</h2><div className="grid gap-x-10 md:grid-cols-2">{[
        ['How do I get my tickets?', 'The reference site delivers tickets by SMS and e-mail after payment. Payment and ticket delivery are not yet connected on this app.'],
        ['Can I sit next to my friends?', 'Choose up to 4 tickets in this app. Seat allocation is not connected yet, so adjacent seats are not guaranteed or reserved here.'],
        ['What does No Re-entry mean?', 'Once you enter the stadium and your ticket is scanned, you cannot leave and return using the same ticket. Bring everything you need before entering.'],
        ['How can I pay?', 'M-Pesa checkout is planned, with card processing awaiting a separate provider. The full total, including the configured processing fee, will be shown before payment.'],
      ].map(([question, answer]) => <details key={question} className="border-b border-border py-5"><summary className="cursor-pointer text-sm font-semibold">{question}</summary><p className="mt-3 text-sm leading-6 text-muted-foreground">{answer}</p></details>)}</div></div></section>
    </main><footer className="border-t border-border bg-card px-6 py-5"><div className="mx-auto flex max-w-6xl items-center justify-between gap-4"><div><p className="display-heading text-lg uppercase">Talanta Sports City</p><p className="mt-2 text-xs text-muted-foreground">Nairobi, Kenya · <Link to="/admin" className="underline underline-offset-2">Manage tickets</Link></p></div><img src={kenyanFlag.url} alt="Kenyan flag" width={204} height={250} className="h-12 w-auto object-contain"/></div></footer>
  </div>;
}
