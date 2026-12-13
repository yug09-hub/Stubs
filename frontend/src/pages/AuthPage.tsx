import { FormEvent, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

/** A decorative ticket: the visual motif of the whole app. */
function SampleTicket() {
  return (
    <div className="relative mt-10 hidden w-80 -rotate-3 overflow-hidden rounded-2xl bg-gradient-to-br from-violet to-rose shadow-glow md:flex">
      <div className="flex-1 p-5">
        <p className="text-xs font-semibold text-white/70">Admit two</p>
        <p className="mt-2 font-display text-2xl font-extrabold leading-tight">Rock Night Live</p>
        <p className="mt-1 text-sm text-white/80">20 Dec · City Arena</p>
      </div>
      <div className="relative w-0 border-l-2 border-dashed border-night/60">
        <span className="absolute -left-2.5 -top-2.5 h-5 w-5 rounded-full bg-night" />
        <span className="absolute -bottom-2.5 -left-2.5 h-5 w-5 rounded-full bg-night" />
      </div>
      <div className="flex w-20 items-center justify-center">
        <span className="font-display text-4xl font-extrabold">2</span>
      </div>
    </div>
  );
}

export function AuthPage({ mode }: { mode: 'login' | 'register' }) {
  const { user, login, register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const isLogin = mode === 'login';

  if (user) return <Navigate to="/" replace />;

  const set = (key: keyof typeof form) => (e: { target: { value: string } }) =>
    setForm({ ...form, [key]: e.target.value });

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      if (isLogin) await login(form.email, form.password);
      else await register(form.name, form.email, form.password);
      navigate('/');
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  }

  return (
    <main className="mx-auto grid min-h-[calc(100vh-64px)] max-w-6xl items-center gap-10 px-4 py-10 md:grid-cols-2">
      <section>
        <h1 className="text-5xl font-extrabold leading-[1.05] tracking-tight sm:text-6xl">
          {isLogin ? 'Welcome back.' : 'Live nights worth showing up for.'}
        </h1>
        <p className="mt-4 max-w-md text-lg text-mute">
          {isLogin
            ? 'Log in to see your tickets and find what is on this week.'
            : 'Concerts, conferences, sports and theatre. Pick a night and book in seconds.'}
        </p>
        <SampleTicket />
      </section>

      <form onSubmit={submit} className="card space-y-4 p-7 shadow-lift">
        <h2 className="text-2xl font-extrabold">{isLogin ? 'Log in' : 'Create your account'}</h2>
        {!isLogin && (
          <div>
            <label className="label" htmlFor="name">Full name</label>
            <input id="name" required autoComplete="name" className="field" value={form.name} onChange={set('name')} />
          </div>
        )}
        <div>
          <label className="label" htmlFor="email">Email</label>
          <input id="email" type="email" required autoComplete="email" className="field" value={form.email} onChange={set('email')} />
        </div>
        <div>
          <label className="label" htmlFor="password">Password</label>
          <input
            id="password"
            type="password"
            required
            minLength={isLogin ? 1 : 6}
            autoComplete={isLogin ? 'current-password' : 'new-password'}
            className="field"
            value={form.password}
            onChange={set('password')}
          />
          {!isLogin && <p className="mt-1.5 text-xs text-mute">Use at least 6 characters.</p>}
        </div>
        {error && (
          <p role="alert" className="rounded-xl border border-rose/30 bg-rose/10 p-3 text-sm text-rose">
            {error}
          </p>
        )}
        <button className="btn-primary w-full" disabled={busy}>
          {busy ? 'Please wait…' : isLogin ? 'Log in' : 'Create account'}
        </button>
        <p className="text-center text-sm text-mute">
          {isLogin ? 'New to stubs? ' : 'Already have an account? '}
          <Link className="font-semibold text-violet-soft hover:underline" to={isLogin ? '/register' : '/login'}>
            {isLogin ? 'Create an account' : 'Log in'}
          </Link>
        </p>
      </form>
    </main>
  );
}