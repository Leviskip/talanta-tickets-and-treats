import { createFileRoute, Link } from '@tanstack/react-router';
import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

export const Route = createFileRoute('/auth')({
  head: () => ({ meta: [ { title: 'Administrator sign in | Talanta Sports City' }, { name: 'description', content: 'Sign in to manage Talanta Sports City tickets.' }, { property: 'og:title', content: 'Administrator sign in | Talanta Sports City' }, { property: 'og:description', content: 'Sign in to ticket management.' }, { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary_large_image' }, { name: 'robots', content: 'noindex' } ] }),
  component: SignIn,
});
function SignIn() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const queryClient = useQueryClient();
  const navigate = Route.useNavigate();
  const mutation = useMutation({ mutationFn: async () => { const { error } = await supabase.auth.signInWithPassword({ email, password }); if (error) throw new Error('Sign in failed. Check your email and password.'); }, onSuccess: async () => { queryClient.clear(); await navigate({ to: '/admin' }); } });
  return <main className="mx-auto max-w-md px-6 py-20"><Link to="/" className="text-sm underline">← Back to tickets</Link><h1 className="mt-8 text-3xl font-bold">Administrator sign in</h1><p className="my-5 text-sm text-muted-foreground">Only accounts assigned by the site owner can change inventory and fees.</p><form onSubmit={e => { e.preventDefault(); mutation.mutate(); }} className="space-y-4"><label className="block text-sm font-medium">Email<input type="email" autoComplete="username" required value={email} onChange={e => setEmail(e.target.value)} className="ticket-input mt-2 w-full"/></label><label className="block text-sm font-medium">Password<input type="password" autoComplete="current-password" required value={password} onChange={e => setPassword(e.target.value)} className="ticket-input mt-2 w-full"/></label><button disabled={mutation.isPending} className="ticket-button w-full">{mutation.isPending ? 'Signing in…' : 'Sign in'}</button>{mutation.error && <p role="alert" className="text-sm text-destructive">{mutation.error.message}</p>}</form></main>;
}
