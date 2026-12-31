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
  const [creating, setCreating] = useState(false);
  const queryClient = useQueryClient();
  const navigate = Route.useNavigate();
  const mutation = useMutation({ mutationFn: async () => {
    if (creating) {
      const { data, error } = await supabase.auth.signUp({ email, password, options: { emailRedirectTo: `${window.location.origin}/auth` } });
      if (error) throw new Error('Account creation failed. Check your details and try again.');
      return { signedIn: Boolean(data.session) };
    }
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw new Error('Sign in failed. Check your email and password.');
    return { signedIn: true };
  }, onSuccess: async (result) => { if (result.signedIn) { queryClient.clear(); await navigate({ to: '/admin' }); } } });
  return <main className="mx-auto max-w-md px-6 py-20"><Link to="/" className="text-sm underline">← Back to tickets</Link><h1 className="display-heading mt-8 text-4xl uppercase">Administrator sign in</h1><p className="my-5 text-sm text-muted-foreground">Only accounts assigned by the site owner can change inventory and fees.</p><form onSubmit={e => { e.preventDefault(); mutation.mutate(); }} className="space-y-4"><label className="block text-sm font-medium">Email<input type="email" autoComplete="username" required value={email} onChange={e => setEmail(e.target.value)} className="ticket-input mt-2 w-full"/></label><label className="block text-sm font-medium">Password<input type="password" autoComplete={creating ? "new-password" : "current-password"} minLength={creating ? 8 : undefined} required value={password} onChange={e => setPassword(e.target.value)} className="ticket-input mt-2 w-full"/></label><button disabled={mutation.isPending} className="ticket-button w-full">{mutation.isPending ? 'Please wait…' : creating ? 'Create account' : 'Sign in'}</button>{mutation.error && <p role="alert" className="text-sm text-destructive">{mutation.error.message}</p>}{mutation.isSuccess && creating && <p role="status" className="text-sm text-primary">Check your email and confirm your address, then sign in. Administrator access is assigned only to the verified talantasporthub@gmail.com account.</p>}</form><p className="mt-5 text-xs leading-6 text-muted-foreground">Read our <Link to="/privacy" className="underline">privacy policy</Link> and <Link to="/terms" className="underline">terms of use</Link> before creating an account.</p><button className="mt-6 text-sm underline" onClick={() => { setCreating(c => !c); mutation.reset(); }}>{creating ? 'Already have an account? Sign in' : 'Create an account'}</button></main>;
}
