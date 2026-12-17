import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Lock, Mail, Eye, EyeOff, ShieldCheck, AlertTriangle, ArrowLeft, UserPlus } from 'lucide-react';
import { BrandLogo } from '../../components/common/BrandLogo';
import { useAuth } from '../../context/AuthContext';
import { useSiteData } from '../../context/SiteDataContext';
import { useToast } from '../../components/common/ToastProvider';

export function AdminLoginPage() {
  const { authenticated, authInfo, login } = useAuth();
  const { siteData } = useSiteData();
  const { addToast } = useToast();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [needsLocalBootstrap, setNeedsLocalBootstrap] = useState(false);

  const branding = siteData.settings?.branding || {};

  useEffect(() => {
    if (authenticated) {
      navigate('/admin', { replace: true });
    }
  }, [authenticated, navigate]);

  useEffect(() => {
    if (authInfo.isLocalApi) {
      fetch('/api/local/auth/status')
        .then((r) => r.json())
        .then((d) => {
          if (d.ok && d.needsSetup) setNeedsLocalBootstrap(true);
        })
        .catch(() => {});
    }
  }, [authInfo.isLocalApi]);

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await login(email.trim(), password);
      addToast('Welcome back to VarAm WebTech Admin!', 'success');
      navigate('/admin', { replace: true });
    } catch (err) {
      setError(err.message || 'Invalid credentials or authentication error.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleLocalBootstrap = async (e) => {
    e.preventDefault();
    setError('');
    if (password.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch('/api/local/auth/setup-first-admin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: name.trim(), email: email.trim(), password }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.error || 'Setup failed');
      addToast('First administrator account created! Signing in...', 'success');
      setNeedsLocalBootstrap(false);
      await login(email.trim(), password);
      navigate('/admin', { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#080D1C] grid-mesh-dark text-white flex flex-col justify-center items-center p-4 relative overflow-hidden">
      <div className="absolute -top-32 -left-32 w-96 h-96 bg-blue-600/25 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-0 right-0 w-96 h-96 bg-violet-600/20 rounded-full blur-[120px] pointer-events-none" />

      <div className="relative w-full max-w-md space-y-6">
        <div className="text-center space-y-4">
          <Link to="/" className="inline-flex justify-center">
            <BrandLogo
              companyName={branding.companyName}
              tagline="Secure Admin Portal"
              logoUrl={branding.logoUrl}
              variant="dark"
              size="lg"
            />
          </Link>
        </div>

        <div className="p-7 sm:p-8 rounded-3xl bg-[#0F172A]/90 border border-white/15 backdrop-blur-xl shadow-2xl space-y-6">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h1 className="font-display text-2xl font-bold">
                {needsLocalBootstrap ? 'Create First Admin Account' : 'Administrator Sign In'}
              </h1>
              <p className="text-xs text-slate-400 mt-1">
                {needsLocalBootstrap
                  ? 'Initialize your local administrator account (hashed with scrypt).'
                  : 'Authorized VarAm WebTech administrators only.'}
              </p>
            </div>
            <div className="w-10 h-10 rounded-xl bg-blue-600/20 border border-blue-500/30 text-cyan-300 flex items-center justify-center shrink-0">
              {needsLocalBootstrap ? <UserPlus className="w-5 h-5" /> : <Lock className="w-5 h-5" />}
            </div>
          </div>

          {authInfo.provider === 'unconfigured' && (
            <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-400/30 text-xs text-amber-200 space-y-1.5">
              <div className="flex items-center gap-2 font-semibold text-amber-300">
                <AlertTriangle className="w-4 h-4" />
                <span>Authentication Provider Not Configured</span>
              </div>
              <p>
                Configure <code>VITE_FIREBASE_*</code> or <code>VITE_SUPABASE_*</code> environment variables for production, or run the local dev API with <code>VITE_BACKEND_MODE=local_api</code>. See <code>docs/DEPLOYMENT_AND_SEO_GUIDE.md</code>.
              </p>
            </div>
          )}

          {error && (
            <div className="p-3.5 rounded-xl bg-rose-500/15 border border-rose-500/40 text-xs text-rose-200">
              {error}
            </div>
          )}

          <form
            onSubmit={needsLocalBootstrap ? handleLocalBootstrap : handleLoginSubmit}
            className="space-y-4"
          >
            {needsLocalBootstrap && (
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5">
                  Administrator Name
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="VarAm Admin"
                  className="w-full px-4 py-3 rounded-xl bg-[#080D1C] border border-white/15 focus:border-blue-500 focus:outline-none text-sm text-white"
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5">
                Admin Email
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@varamwebtech.in"
                  className="w-full pl-10 pr-4 py-3 rounded-xl bg-[#080D1C] border border-white/15 focus:border-blue-500 focus:outline-none text-sm text-white"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete={needsLocalBootstrap ? 'new-password' : 'current-password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full pl-10 pr-11 py-3 rounded-xl bg-[#080D1C] border border-white/15 focus:border-blue-500 focus:outline-none text-sm text-white"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting || authInfo.provider === 'unconfigured'}
              className="w-full py-3.5 rounded-xl font-semibold text-sm text-white bg-gradient-to-r from-blue-600 via-violet-600 to-cyan-500 shadow-lg shadow-blue-600/25 hover:opacity-95 transition disabled:opacity-50"
            >
              {submitting
                ? 'Authenticating...'
                : needsLocalBootstrap
                ? 'Create Admin & Sign In'
                : 'Sign In to Dashboard'}
            </button>
          </form>

          <div className="pt-4 border-t border-white/10 space-y-2.5 text-xs text-slate-400">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                Provider: <strong className="text-slate-200 uppercase">{authInfo.provider}</strong>
              </span>
              <Link to="/" className="inline-flex items-center gap-1 text-cyan-300 hover:text-white">
                <ArrowLeft className="w-3.5 h-3.5" />
                Back to Site
              </Link>
            </div>
            <div className="flex items-center justify-between text-[11px] text-slate-500">
              <span>Managing your own business site?</span>
              <Link to="/client/login" className="text-cyan-300 hover:underline font-medium">
                Website Owner Login →
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
