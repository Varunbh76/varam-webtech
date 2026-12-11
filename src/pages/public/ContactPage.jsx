import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import {
  Send,
  CheckCircle2,
  Mail,
  Phone,
  MapPin,
  Clock,
  MessageCircle,
  Copy,
  ShieldCheck,
  AlertCircle,
} from 'lucide-react';
import { useSiteData } from '../../context/SiteDataContext';
import { apiClient } from '../../services/apiClient';
import { SeoHead } from '../../components/common/SeoHead';
import { useToast } from '../../components/common/ToastProvider';

const BUSINESS_TYPES = [
  'E-commerce',
  'Gym / Fitness',
  'Corporate',
  'Personal Business',
  'Education',
  'Restaurant',
  'Real Estate',
  'Startup',
  'Other',
];

const WEBSITE_TYPES = [
  'Basic Website',
  'Business Website',
  'E-commerce Website',
  'Custom Website',
  'Portfolio Website',
  'Landing Page',
  'Website Redesign',
];

const BUDGET_OPTIONS = [
  'Under $500',
  '$500 – $1,000',
  '$1,000 – $2,500',
  '$2,500 – $5,000',
  '$5,000+',
  'Need Consultation',
];

const SERVICE_INTEREST_OPTIONS = [
  'E-commerce Website Development',
  'Gym & Fitness Website Development',
  'Business Website Development',
  'Personal Portfolio Website',
  'Custom Website Development',
  'Website Redesign',
  'Landing Page Development',
  'SEO Setup & Google Indexing',
  'Website Maintenance & Support',
  'Domain & Hosting Assistance',
];

const RECENT_SUBMIT_KEY = 'varam_recent_enquiry_sig';

export function ContactPage() {
  const { siteData } = useSiteData();
  const { addToast } = useToast();
  const [searchParams] = useSearchParams();

  const [submitting, setSubmitting] = useState(false);
  const [submitResult, setSubmitResult] = useState(null);
  const [submitError, setSubmitError] = useState('');
  const [selectedServices, setSelectedServices] = useState([]);

  const prefilledService = searchParams.get('service') || '';
  const prefilledWebsiteType = searchParams.get('websiteType') || '';

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    defaultValues: {
      fullName: '',
      businessName: '',
      email: '',
      mobile: '',
      businessType: '',
      websiteType: WEBSITE_TYPES.includes(prefilledWebsiteType) ? prefilledWebsiteType : '',
      budget: '',
      preferredContact: 'Email',
      projectDescription: '',
      referenceUrl: '',
      additionalRequirements: '',
      companyWebsiteTrap: '', // Honeypot anti-spam
    },
  });

  useEffect(() => {
    if (prefilledService && !selectedServices.includes(prefilledService)) {
      setSelectedServices([prefilledService]);
    }
  }, [prefilledService]);

  const toggleService = (srv) => {
    setSelectedServices((prev) =>
      prev.includes(srv) ? prev.filter((item) => item !== srv) : [...prev, srv]
    );
  };

  const onSubmit = async (values) => {
    setSubmitError('');

    // Anti-spam honeypot check
    if (values.companyWebsiteTrap) {
      return;
    }

    // Client-side duplicate submission guard (5-minute window for identical email + websiteType)
    const sig = `${values.email.trim().toLowerCase()}::${values.websiteType}`;
    try {
      const prevRaw = localStorage.getItem(RECENT_SUBMIT_KEY);
      if (prevRaw) {
        const prev = JSON.parse(prevRaw);
        if (prev.sig === sig && Date.now() - prev.ts < 5 * 60 * 1000) {
          setSubmitError(
            `An identical enquiry (${prev.enquiryId}) was recently submitted from this browser. Please wait a few minutes or contact us directly if you need to update it.`
          );
          return;
        }
      }
    } catch {
      // Ignore storage errors
    }

    setSubmitting(true);
    try {
      const rawRef = values.referenceUrl.trim();
      const normalizedRef =
        rawRef && !/^https?:\/\//i.test(rawRef) ? `https://${rawRef}` : rawRef;

      const payload = {
        fullName: values.fullName.trim(),
        businessName: values.businessName.trim(),
        email: values.email.trim(),
        mobile: values.mobile.trim(),
        businessType: values.businessType,
        websiteType: values.websiteType,
        servicesInterested: selectedServices,
        budget: values.budget,
        preferredContact: values.preferredContact,
        projectDescription: values.projectDescription.trim(),
        referenceUrl: normalizedRef,
        additionalRequirements: values.additionalRequirements.trim(),
      };

      const res = await apiClient.createEnquiry(payload);
      localStorage.setItem(
        RECENT_SUBMIT_KEY,
        JSON.stringify({ sig, ts: Date.now(), enquiryId: res.enquiryId })
      );
      setSubmitResult({
        enquiryId: res.enquiryId,
        emailAckSent: Boolean(res.emailAckSent),
        customerName: payload.fullName,
      });
      addToast(`Enquiry submitted! Reference: ${res.enquiryId}`, 'success');
      reset();
      setSelectedServices([]);
    } catch (err) {
      const message = err.message || 'Could not submit enquiry. Please verify backend setup.';
      setSubmitError(message);
      addToast(message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const contact = siteData.settings?.contact || {};
  const socials = contact.socials || {};

  return (
    <>
      <SeoHead pageKey="contact" canonicalPath="/contact" />

      <section className="pt-32 pb-14 bg-[#080D1C] grid-mesh-dark border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <span className="text-xs font-bold uppercase tracking-widest text-cyan-400">
            Get a Free Quote
          </span>
          <h1 className="font-display text-4xl sm:text-5xl font-bold text-white mt-3 max-w-3xl">
            Let’s Discuss Your Website & Digital Goals
          </h1>
          <p className="mt-4 text-lg text-slate-300 max-w-2xl">
            Complete the project brief below. You will receive an instant Enquiry Reference ID and a tailored consultation from VarAm WebTech.
          </p>
        </div>
      </section>

      <section className="bg-[#0B1224] py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Left Form Column */}
          <div className="lg:col-span-8">
            {submitResult ? (
              <div className="p-8 sm:p-10 rounded-3xl bg-[#0F172A] border border-emerald-500/40 shadow-2xl space-y-6">
                <div className="w-14 h-14 rounded-2xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <div>
                  <h2 className="font-display text-2xl sm:text-3xl font-bold text-white">
                    Thank You, {submitResult.customerName}!
                  </h2>
                  <p className="mt-2 text-slate-300">
                    Your website enquiry has been securely recorded in our system.
                    {submitResult.emailAckSent
                      ? ' An acknowledgement email has been sent to your inbox.'
                      : ' Our team will contact you via your preferred communication channel within 24 business hours.'}
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-black/30 border border-white/10 flex items-center justify-between gap-4">
                  <div>
                    <p className="text-xs text-slate-400 uppercase tracking-wider">
                      Unique Enquiry Reference Number
                    </p>
                    <p className="font-mono text-xl font-bold text-cyan-300 mt-1">
                      {submitResult.enquiryId}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard?.writeText(submitResult.enquiryId);
                      addToast('Reference ID copied!', 'info');
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white/5 hover:bg-white/10 text-xs font-semibold text-white"
                  >
                    <Copy className="w-4 h-4" />
                    Copy ID
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setSubmitResult(null)}
                  className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-sm font-semibold text-white transition"
                >
                  Submit Another Enquiry
                </button>
              </div>
            ) : (
              <form
                onSubmit={handleSubmit(onSubmit)}
                noValidate
                className="p-6 sm:p-9 rounded-3xl bg-[#0F172A] border border-white/10 shadow-2xl space-y-6"
              >
                <div className="flex items-center justify-between border-b border-white/10 pb-4">
                  <h2 className="font-display text-xl font-bold text-white">
                    Project Enquiry & Quote Form
                  </h2>
                  <span className="inline-flex items-center gap-1.5 text-xs text-slate-400">
                    <ShieldCheck className="w-4 h-4 text-emerald-400" />
                    Validated & Encrypted
                  </span>
                </div>

                {submitError && (
                  <div className="p-4 rounded-xl bg-red-500/15 border border-red-500/40 text-sm text-red-200 flex items-start gap-2.5">
                    <AlertCircle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
                    <span>{submitError}</span>
                  </div>
                )}

                {/* Honeypot anti-spam field */}
                <input
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  className="hidden"
                  aria-hidden="true"
                  {...register('companyWebsiteTrap')}
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-2">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Rohan Sharma"
                      className="w-full px-4 py-3 rounded-xl bg-[#080D1C] border border-white/15 focus:border-blue-500 focus:outline-none text-sm text-white"
                      {...register('fullName', {
                        required: 'Full Name is required',
                        validate: (v) => v.trim().length >= 2 || 'Enter at least 2 characters',
                      })}
                    />
                    {errors.fullName && (
                      <p className="mt-1 text-xs text-rose-400">{errors.fullName.message}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-2">
                      Business / Company Name *
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Apex Fitness Studio"
                      className="w-full px-4 py-3 rounded-xl bg-[#080D1C] border border-white/15 focus:border-blue-500 focus:outline-none text-sm text-white"
                      {...register('businessName', {
                        required: 'Business / Company Name is required',
                        validate: (v) => v.trim().length >= 2 || 'Enter a valid business name',
                      })}
                    />
                    {errors.businessName && (
                      <p className="mt-1 text-xs text-rose-400">{errors.businessName.message}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-2">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      placeholder="you@company.com"
                      className="w-full px-4 py-3 rounded-xl bg-[#080D1C] border border-white/15 focus:border-blue-500 focus:outline-none text-sm text-white"
                      {...register('email', {
                        required: 'Email Address is required',
                        pattern: {
                          value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                          message: 'Enter a valid email address',
                        },
                      })}
                    />
                    {errors.email && (
                      <p className="mt-1 text-xs text-rose-400">{errors.email.message}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-2">
                      Mobile Number *
                    </label>
                    <input
                      type="tel"
                      placeholder="+91 98765 43210"
                      className="w-full px-4 py-3 rounded-xl bg-[#080D1C] border border-white/15 focus:border-blue-500 focus:outline-none text-sm text-white"
                      {...register('mobile', {
                        required: 'Mobile Number is required',
                        pattern: {
                          value: /^[0-9+\-\s()]{7,20}$/,
                          message: 'Enter a valid phone/mobile number',
                        },
                      })}
                    />
                    {errors.mobile && (
                      <p className="mt-1 text-xs text-rose-400">{errors.mobile.message}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-2">
                      Business Type *
                    </label>
                    <select
                      className="w-full px-4 py-3 rounded-xl bg-[#080D1C] border border-white/15 focus:border-blue-500 focus:outline-none text-sm text-white"
                      {...register('businessType', { required: 'Please select a Business Type' })}
                    >
                      <option value="">Select Business Type</option>
                      {BUSINESS_TYPES.map((t) => (
                        <option key={t} value={t}>
                          {t}
                        </option>
                      ))}
                    </select>
                    {errors.businessType && (
                      <p className="mt-1 text-xs text-rose-400">{errors.businessType.message}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-2">
                      Website Type Required *
                    </label>
                    <select
                      className="w-full px-4 py-3 rounded-xl bg-[#080D1C] border border-white/15 focus:border-blue-500 focus:outline-none text-sm text-white"
                      {...register('websiteType', { required: 'Please select a Website Type' })}
                    >
                      <option value="">Select Website Type</option>
                      {WEBSITE_TYPES.map((w) => (
                        <option key={w} value={w}>
                          {w}
                        </option>
                      ))}
                    </select>
                    {errors.websiteType && (
                      <p className="mt-1 text-xs text-rose-400">{errors.websiteType.message}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-2">
                      Estimated Budget *
                    </label>
                    <select
                      className="w-full px-4 py-3 rounded-xl bg-[#080D1C] border border-white/15 focus:border-blue-500 focus:outline-none text-sm text-white"
                      {...register('budget', { required: 'Please select an Estimated Budget' })}
                    >
                      <option value="">Select Budget Range</option>
                      {BUDGET_OPTIONS.map((b) => (
                        <option key={b} value={b}>
                          {b}
                        </option>
                      ))}
                    </select>
                    {errors.budget && (
                      <p className="mt-1 text-xs text-rose-400">{errors.budget.message}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-2">
                      Preferred Contact Method *
                    </label>
                    <select
                      className="w-full px-4 py-3 rounded-xl bg-[#080D1C] border border-white/15 focus:border-blue-500 focus:outline-none text-sm text-white"
                      {...register('preferredContact', { required: 'Select preferred contact method' })}
                    >
                      <option value="Email">Email</option>
                      <option value="Phone Call">Phone Call</option>
                      <option value="WhatsApp">WhatsApp</option>
                    </select>
                  </div>
                </div>

                {/* Services Interested In */}
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-2.5">
                    Services Interested In
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {SERVICE_INTEREST_OPTIONS.map((srv) => {
                      const active = selectedServices.includes(srv);
                      return (
                        <button
                          key={srv}
                          type="button"
                          onClick={() => toggleService(srv)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition ${
                            active
                              ? 'bg-blue-600 border-blue-500 text-white'
                              : 'bg-[#080D1C] border-white/15 text-slate-300 hover:border-white/30'
                          }`}
                        >
                          {active ? '✓ ' : '+ '}
                          {srv}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-2">
                    Project Description *
                  </label>
                  <textarea
                    rows={4}
                    placeholder="Describe your business, target audience, pages/features needed, and timeline..."
                    className="w-full px-4 py-3 rounded-xl bg-[#080D1C] border border-white/15 focus:border-blue-500 focus:outline-none text-sm text-white"
                    {...register('projectDescription', {
                      required: 'Please describe your project requirements',
                      validate: (v) => v.trim().length >= 15 || 'Please provide at least 15 characters',
                    })}
                  />
                  {errors.projectDescription && (
                    <p className="mt-1 text-xs text-rose-400">{errors.projectDescription.message}</p>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-2">
                      Reference Website URL (Optional)
                    </label>
                    <input
                      type="text"
                      placeholder="https://example.com"
                      className="w-full px-4 py-3 rounded-xl bg-[#080D1C] border border-white/15 focus:border-blue-500 focus:outline-none text-sm text-white"
                      {...register('referenceUrl', {
                        validate: (v) => {
                          const t = (v || '').trim();
                          if (!t) return true;
                          return (
                            /^(https?:\/\/)?([\w-]+\.)+[\w-]+(\/[\w\-./?%&=]*)?$/i.test(t) ||
                            'Enter a valid URL (e.g. https://example.com)'
                          );
                        },
                      })}
                    />
                    {errors.referenceUrl && (
                      <p className="mt-1 text-xs text-rose-400">{errors.referenceUrl.message}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-2">
                      Additional Requirements
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Multi-language, domain transfer, logo design"
                      className="w-full px-4 py-3 rounded-xl bg-[#080D1C] border border-white/15 focus:border-blue-500 focus:outline-none text-sm text-white"
                      {...register('additionalRequirements')}
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-4 rounded-xl font-semibold text-white bg-gradient-to-r from-blue-600 via-violet-600 to-cyan-500 shadow-xl shadow-blue-600/25 hover:opacity-95 transition disabled:opacity-50"
                >
                  <Send className="w-4 h-4" />
                  <span>{submitting ? 'Submitting Enquiry...' : 'Submit Enquiry'}</span>
                </button>
              </form>
            )}
          </div>

          {/* Right Contact Info Column */}
          <aside className="lg:col-span-4 space-y-6">
            <div className="p-7 rounded-3xl bg-[#0F172A] border border-white/10 space-y-5">
              <h3 className="font-display text-xl font-bold text-white">Direct Contact Channels</h3>

              <div className="space-y-4 text-sm text-slate-300">
                <a
                  href={`mailto:${contact.email}`}
                  className="flex items-start gap-3 hover:text-white transition"
                >
                  <Mail className="w-5 h-5 text-cyan-400 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs text-slate-400">Email</p>
                    <p className="font-medium">{contact.email}</p>
                  </div>
                </a>

                <a
                  href={`tel:${(contact.phone || '').replace(/\s+/g, '')}`}
                  className="flex items-start gap-3 hover:text-white transition"
                >
                  <Phone className="w-5 h-5 text-blue-400 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs text-slate-400">Phone</p>
                    <p className="font-medium">{contact.phone}</p>
                  </div>
                </a>

                {contact.whatsapp && (
                  <a
                    href={`https://wa.me/${contact.whatsapp.replace(/\D/g, '')}`}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-start gap-3 hover:text-emerald-300 transition"
                  >
                    <MessageCircle className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                    <div>
                      <p className="text-xs text-slate-400">WhatsApp Instant Chat</p>
                      <p className="font-medium">Message on WhatsApp →</p>
                    </div>
                  </a>
                )}

                <div className="flex items-start gap-3">
                  <MapPin className="w-5 h-5 text-violet-400 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs text-slate-400">Studio Office</p>
                    <p className="font-medium">{contact.address}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Clock className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs text-slate-400">Business Hours</p>
                    <p className="font-medium">{contact.officeHours}</p>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-white/10">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3">
                  Follow Us
                </p>
                <div className="flex flex-wrap gap-2">
                  {Object.entries(socials)
                    .filter(([, url]) => Boolean(url))
                    .map(([name, url]) => (
                      <a
                        key={name}
                        href={url}
                        target="_blank"
                        rel="noreferrer"
                        className="px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 text-xs font-medium text-slate-300 hover:text-white capitalize"
                      >
                        {name}
                      </a>
                    ))}
                </div>
              </div>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
