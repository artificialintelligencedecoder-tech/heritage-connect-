import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { KeyRound, Landmark, LogIn, ShieldCheck, UserPlus } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { ErrorBanner } from '../components/Feedback';

export function LoginPage() {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { login, register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const user =
        mode === 'login'
          ? await login(email.trim(), password)
          : await register(fullName.trim(), email.trim(), password);

      if (user.role === 'admin') {
        navigate('/admin');
      } else {
        navigate('/archives');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemoAccount = (demoEmail: string, demoPassword: string) => {
    setMode('login');
    setEmail(demoEmail);
    setPassword(demoPassword);
    setError(null);
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="grid gap-8 lg:grid-cols-5 items-start">
        {/* Form Card */}
        <div className="lg:col-span-3 rounded-3xl border border-ivory-300 bg-white p-6 sm:p-8 shadow-heritage">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-espresso-900 text-gold-300">
              <Landmark className="h-5 w-5" />
            </div>
            <div>
              <h1 className="font-display text-3xl font-bold text-espresso-950">
                {mode === 'login' ? 'Portal Sign In' : 'Create Contributor Account'}
              </h1>
              <p className="text-xs text-espresso-600">
                {mode === 'login'
                  ? 'Sign in to upload archive materials or access the Admin Dashboard.'
                  : 'Register as an authorized contributor to upload archival records.'}
              </p>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-2 rounded-xl bg-ivory-100 p-1">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError(null);
              }}
              className={`rounded-lg py-2 text-xs font-semibold transition ${
                mode === 'login' ? 'bg-white text-espresso-950 shadow-sm' : 'text-espresso-600'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('register');
                setError(null);
              }}
              className={`rounded-lg py-2 text-xs font-semibold transition ${
                mode === 'register' ? 'bg-white text-espresso-950 shadow-sm' : 'text-espresso-600'
              }`}
            >
              Register Contributor
            </button>
          </div>

          {error && (
            <div className="mt-5">
              <ErrorBanner message={error} />
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            {mode === 'register' && (
              <div>
                <label htmlFor="auth-name" className="block text-xs font-semibold text-espresso-800 mb-1.5">
                  Full Name
                </label>
                <input
                  id="auth-name"
                  required
                  minLength={2}
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Dr. Kavitha Rao"
                  className="w-full rounded-xl border border-ivory-300 bg-ivory-50/40 px-3.5 py-2.5 text-sm focus:border-terracotta-500 focus:bg-white focus:outline-none"
                />
              </div>
            )}

            <div>
              <label htmlFor="auth-email" className="block text-xs font-semibold text-espresso-800 mb-1.5">
                Email Address
              </label>
              <input
                id="auth-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@heritageconnect.org"
                className="w-full rounded-xl border border-ivory-300 bg-ivory-50/40 px-3.5 py-2.5 text-sm focus:border-terracotta-500 focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="auth-password" className="block text-xs font-semibold text-espresso-800 mb-1.5">
                Password
              </label>
              <input
                id="auth-password"
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 6 characters"
                className="w-full rounded-xl border border-ivory-300 bg-ivory-50/40 px-3.5 py-2.5 text-sm focus:border-terracotta-500 focus:bg-white focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-espresso-900 px-5 py-3 text-sm font-semibold text-ivory-50 transition hover:bg-terracotta-700 disabled:opacity-60"
            >
              {mode === 'login' ? <LogIn className="h-4 w-4" /> : <UserPlus className="h-4 w-4" />}
              {submitting
                ? 'Authenticating...'
                : mode === 'login'
                ? 'Sign In to HERITAGE CONNECT'
                : 'Create Contributor Account'}
            </button>
          </form>
        </div>

        {/* Demonstration Accounts Box */}
        <aside className="lg:col-span-2 space-y-4 rounded-3xl border border-gold-300 bg-gold-50/80 p-6">
          <div className="flex items-center gap-2 text-espresso-950">
            <KeyRound className="h-5 w-5 text-terracotta-700" />
            <h2 className="font-display text-xl font-bold">Demonstration Accounts</h2>
          </div>
          <p className="text-xs leading-relaxed text-espresso-700">
            Use these pre-seeded local accounts to demonstrate role-based access control (RBAC),
            digital archive uploads, and the Administrator Dashboard.
          </p>

          <div className="space-y-3">
            <div className="rounded-2xl border border-gold-300 bg-white p-4">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-terracotta-700">
                  <ShieldCheck className="h-4 w-4" /> Administrator
                </span>
                <button
                  type="button"
                  onClick={() => fillDemoAccount('admin@heritageconnect.org', 'Admin@123')}
                  className="rounded-lg bg-espresso-900 px-2.5 py-1 text-[11px] font-semibold text-ivory-50 hover:bg-terracotta-700"
                >
                  Use Credentials
                </button>
              </div>
              <p className="mt-2 font-mono text-xs text-espresso-800">
                admin@heritageconnect.org
                <br />
                Admin@123
              </p>
            </div>

            <div className="rounded-2xl border border-ivory-300 bg-white p-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-espresso-800">Archive Curator</span>
                <button
                  type="button"
                  onClick={() => fillDemoAccount('curator@heritageconnect.org', 'Curator@123')}
                  className="rounded-lg border border-espresso-300 px-2.5 py-1 text-[11px] font-semibold text-espresso-800 hover:bg-ivory-100"
                >
                  Use Credentials
                </button>
              </div>
              <p className="mt-2 font-mono text-xs text-espresso-800">
                curator@heritageconnect.org
                <br />
                Curator@123
              </p>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
