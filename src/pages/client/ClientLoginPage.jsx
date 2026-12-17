import React, { useState, useEffect } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { Lock, Mail, Eye, EyeOff, ArrowLeft, Globe, Sparkles } from 'lucide-react';
import { BrandLogo } from '../../components/common/BrandLogo';
import { useAuth } from '../../context/AuthContext';
import { useSiteData } from '../../context/SiteDataContext';
import { useToast } from '../../components/common/ToastProvider';
import { SeoHead } from '../../components/common/SeoHead';

export function ClientLoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { authenticated, role, login } = useAuth();
  const { siteData } = useSiteData();
  const toast = useToast();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const branding = siteData.settings?.branding || {};

  useEffect(() => {
    if (authenticated && role === 'client_owner') {
      navigate(location.state?.from || '/client', { replace: true });
    } else if (authenticated && role === 'super_admin') {
      navigate('/admin/builder', { replace: true });
    }
  }, [authenticated, role, navigate, location.state]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSubmitting(true);
    try {
      const res = await login(email.trim(), password);
      const userRole = res?.roleData?.role;
      if (userRole === 'super_admin') {
        toast.success('Signed in as Super Admin.');
        navigate('/admin/builder', { replace: true });
      } else if (userRole === 'client_owner') {
        toast.success('Welcome to your Website Builder Studio!');
        navigate(location.state?.from || '/client', { replace: true });
      } else {
        setErrorMsg(
          res?.roleData?.roleError ||
            'Account signed in, but no active customer tenant was found. Contact VarAm WebTech support.'
        );
      }
    } catch (err) {
      setErrorMsg(err.message || 'Invalid email or password.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#080D1C] text-white flex items-center justify-center p-4 relative overflow-hidden">
      <SeoHead
        title="Website Owner Login — VarAm WebTech Studio"
        description="Sign in to customise your website pages, sections, colours, products, and publish your dedicated lifetime URL."
        path="/client/login"
      />
      <div className="absolute -top-36 -left-36 w-96 h-96 rounded-full bg-cyan-600/15 blur-3xl pointer-events-none" />
      <div className="absolute -bottom-36 -right-36 w-96 h-96 rounded-full bg-violet-600/15 blur-3xl pointer-events-none" />

      <div className="relative z-10 w-full max-w-md space-y-6">
        <div className="flex items-center justify-between">
          <Link to="/" className="inline-flex items-center gap-2 text-xs text-slate-400 hover:text-white transition">
            <ArrowLeft className="w-4 h-4" /> Back to VarAm WebTech
          </Link>
          <Link to="/templates" className="inline-flex items-center gap-1 text-xs text-cyan-300 hover:underline">
            <Sparkles className="w-3.5 h-3.5" /> Browse Templates
          </Link>
        </div>

        <div className="p-7 sm:p-8 rounded-3xl bg-[#0B1224]/90 backdrop-blur-xl border border-white/15 shadow-2xl space-y-6">
          <div className="text-center space-y-2">
            <div className="flex justify-center">
              <BrandLogo
                companyName={branding.companyName}
                tagline="Website Owner Studio"
                logoUrl={branding.logoUrl}
                variant="dark"
                size="md"
              />
            </div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-400/25 text-cyan-300 text-[11px] font-semibold mt-1">
              Website Owner Access
            </div>
            <h1 className="text-xl font-bold pt-1">Website Owner Login</h1>
            <p className="text-xs text-slate-400 leading-relaxed">
              Sign in with your business or portfolio email to customise templates, edit pages & offerings, view visitor enquiries, and publish your live site.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">Business Email</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="owner@yourbusiness.com"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#080D1C] border border-white/15 text-sm text-white outline-none focus:border-cyan-400"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">Password</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type={showPass ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-[#080D1C] border border-white/15 text-sm text-white outline-none focus:border-cyan-400"
                />
                <button
                  type="button"
                  onClick={() => setShowPass((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
                  aria-label="Toggle password visibility"
                >
                  {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {errorMsg && (
              <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-500/30 text-xs text-rose-300">
                {errorMsg}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-cyan-500 via-blue-600 to-violet-600 hover:opacity-95 text-sm font-semibold text-white shadow-lg shadow-blue-600/25 transition disabled:opacity-60"
            >
              {submitting ? 'Signing In...' : 'Sign In to Website Studio'}
            </button>
          </form>

          <div className="pt-4 border-t border-white/10 space-y-2.5 text-xs text-slate-400">
            <div className="flex items-center justify-between">
              <span>New business or student?</span>
              <Link to="/client/register" className="text-cyan-300 hover:underline inline-flex items-center gap-1 font-semibold">
                <Globe className="w-3.5 h-3.5" /> Create Your Website
              </Link>
            </div>
            <div className="flex items-center justify-between text-[11px] text-slate-500">
              <span>Platform Administrator?</span>
              <Link to="/admin/login" className="hover:text-slate-300 underline">
                Super Admin Login
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
