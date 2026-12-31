import { Link } from '@tanstack/react-router';
import type { ReactNode } from 'react';
export function publicPageHead(title: string, description: string) {
  return { meta: [{ title: `${title} | Talanta Sports City` }, { name: 'description', content: description }, { property: 'og:title', content: `${title} | Talanta Sports City` }, { property: 'og:description', content: description }, { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary_large_image' }] };
}
export function PublicPage({ title, intro, children }: { title: string; intro: string; children: ReactNode }) {
  return <main className="mx-auto w-full max-w-5xl px-5 pb-16 pt-12 sm:px-8 sm:pt-16"><Link to="/" className="text-xs font-semibold uppercase tracking-widest text-primary">Talanta Sports City</Link><h1 className="display-heading mt-5 text-5xl uppercase leading-tight sm:text-6xl">{title}</h1><p className="mt-5 max-w-2xl text-base leading-7 text-muted-foreground">{intro}</p><div className="mt-10 border-t border-border pt-10">{children}</div></main>;
}
export function HospitalityLinks() {
  return <nav aria-label="Hospitality packages" className="mt-10 flex flex-wrap gap-3 border-t border-border pt-6"><Link to="/hospitality/gold" className="public-outline-button">Gold</Link><Link to="/hospitality/vip" className="public-outline-button">Platinum</Link><Link to="/hospitality/skybox" className="public-outline-button">Skybox</Link></nav>;
}
