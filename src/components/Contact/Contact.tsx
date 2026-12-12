import { motion, useReducedMotion } from 'framer-motion';
import {
  Check,
  CheckCircle2,
  Copy,
  Loader2,
  Mail,
  Send,
  AlertTriangle,
} from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { useProfileConfig } from '../../hooks/useProfileConfig';
import {
  submitContactForm,
  validateContactForm,
  type ContactValidationErrors,
} from '../../services/contactService';
import type { ContactFormValues, ContactSubmitResult } from '../../types/portfolio';
import { SectionHeader } from '../common/SectionHeader';
import {
  GitHubIcon,
  InstagramIcon,
  LinkedInIcon,
  SocialLogoBadge,
  XIcon,
} from '../common/SocialIcons';
import { formatSocialDisplayUrl } from '../common/socialUrl';

interface ContactProps {
  onContactSuccess: () => void;
}

const INITIAL_VALUES: ContactFormValues = {
  fullName: '',
  email: '',
  subject: '',
  message: '',
  honeypot: '',
};

export function Contact({ onContactSuccess }: ContactProps) {
  const prefersReducedMotion = useReducedMotion();
  const profile = useProfileConfig();
  const [values, setValues] = useState<ContactFormValues>(INITIAL_VALUES);
  const [errors, setErrors] = useState<ContactValidationErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitResult, setSubmitResult] = useState<ContactSubmitResult | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [copiedEmail, setCopiedEmail] = useState(false);

  const handleChange = (field: keyof ContactFormValues, value: string) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    if (field in errors) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
    if (submitError) setSubmitError(null);
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 2000);
    } catch {
      // Fallback: mailto link remains available
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (submitting) return;

    setSubmitResult(null);
    setSubmitError(null);

    const validationErrors = validateContactForm(values);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setSubmitting(true);
    try {
      const result = await submitContactForm(values);
      setSubmitResult(result);
      setValues(INITIAL_VALUES);
      setErrors({});
      onContactSuccess();
    } catch (err) {
      setSubmitError(
        err instanceof Error
          ? err.message
          : 'Failed to send message. Please try again or email directly.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      id="contact"
      className="border-b border-border-subtle bg-bg-secondary/40 py-20 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <SectionHeader
          eyebrow="Contact"
          title="Let's connect and build something useful"
          description="Have a project idea, internship opportunity, or question? Send a message directly or reach out via email or GitHub."
        />

        <div className="mt-12 grid gap-8 lg:grid-cols-12">
          {/* Contact Details */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.45 }}
            className="space-y-4 lg:col-span-5"
          >
            <div className="surface-card rounded-2xl p-6">
              <h3 className="text-base font-semibold text-text-primary">Direct Channels</h3>
              <p className="mt-1.5 text-sm text-text-secondary">
                Messages submitted through the form are securely stored in Supabase with optional
                email notification.
              </p>

              <div className="mt-6 space-y-3">
                <div className="flex items-center justify-between gap-2 rounded-xl border border-border-subtle bg-bg-secondary p-3.5">
                  <a
                    href={`mailto:${profile.email}`}
                    className="group flex min-w-0 items-center gap-3 text-sm font-medium text-text-primary hover:text-accent"
                  >
                    <SocialLogoBadge size="sm">
                      <Mail className="h-4 w-4" />
                    </SocialLogoBadge>
                    <span className="truncate">{profile.email}</span>
                  </a>
                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    aria-label="Copy email address"
                    className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-border-subtle text-text-secondary transition-colors hover:border-border-strong hover:text-text-primary"
                  >
                    {copiedEmail ? (
                      <Check className="h-4 w-4 text-emerald-400" />
                    ) : (
                      <Copy className="h-4 w-4" />
                    )}
                  </button>
                </div>

                {[
                  ...(profile.githubUrl
                    ? [{ label: 'GitHub', url: profile.githubUrl, Icon: GitHubIcon }]
                    : []),
                  ...(profile.linkedinUrl
                    ? [{ label: 'LinkedIn', url: profile.linkedinUrl, Icon: LinkedInIcon }]
                    : []),
                  ...(profile.instagramUrl
                    ? [{ label: 'Instagram', url: profile.instagramUrl, Icon: InstagramIcon }]
                    : []),
                  ...(profile.xUrl
                    ? [{ label: 'X', url: profile.xUrl, Icon: XIcon }]
                    : []),
                ].map(({ label, url, Icon }) => (
                  <a
                    key={label}
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex items-center gap-3 rounded-xl border border-border-subtle bg-bg-secondary p-3.5 text-sm font-medium text-text-primary transition-colors hover:border-border-strong hover:text-accent"
                  >
                    <SocialLogoBadge size="sm">
                      <Icon className="h-4 w-4" />
                    </SocialLogoBadge>
                    <div className="min-w-0">
                      <p className="truncate">{label}</p>
                      <p className="truncate text-xs text-text-secondary">
                        {formatSocialDisplayUrl(url)}
                      </p>
                    </div>
                  </a>
                ))}
              </div>
            </div>
          </motion.div>

          {/* Contact Form */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.45, delay: 0.08 }}
            className="surface-card rounded-2xl p-6 sm:p-8 lg:col-span-7"
          >
            <form onSubmit={handleSubmit} noValidate className="space-y-5">
              {/* Honeypot anti-spam field */}
              <div className="hidden" aria-hidden="true">
                <label htmlFor="website-field">Website</label>
                <input
                  id="website-field"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={values.honeypot}
                  onChange={(e) => handleChange('honeypot', e.target.value)}
                />
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="contact-fullName"
                    className="block text-xs font-semibold uppercase tracking-wider text-text-secondary"
                  >
                    Full Name <span className="text-rose-400">*</span>
                  </label>
                  <input
                    id="contact-fullName"
                    name="fullName"
                    type="text"
                    required
                    maxLength={120}
                    value={values.fullName}
                    onChange={(e) => handleChange('fullName', e.target.value)}
                    placeholder="Your full name"
                    aria-invalid={Boolean(errors.fullName)}
                    className="mt-2 w-full rounded-xl border border-border-subtle bg-bg-secondary px-4 py-2.5 text-sm text-text-primary placeholder:text-text-secondary focus:border-accent focus:outline-none"
                  />
                  {errors.fullName && (
                    <p className="mt-1.5 text-xs text-rose-400">{errors.fullName}</p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="contact-email"
                    className="block text-xs font-semibold uppercase tracking-wider text-text-secondary"
                  >
                    Email Address <span className="text-rose-400">*</span>
                  </label>
                  <input
                    id="contact-email"
                    name="email"
                    type="email"
                    required
                    maxLength={254}
                    value={values.email}
                    onChange={(e) => handleChange('email', e.target.value)}
                    placeholder="you@example.com"
                    aria-invalid={Boolean(errors.email)}
                    className="mt-2 w-full rounded-xl border border-border-subtle bg-bg-secondary px-4 py-2.5 text-sm text-text-primary placeholder:text-text-secondary focus:border-accent focus:outline-none"
                  />
                  {errors.email && (
                    <p className="mt-1.5 text-xs text-rose-400">{errors.email}</p>
                  )}
                </div>
              </div>

              <div>
                <label
                  htmlFor="contact-subject"
                  className="block text-xs font-semibold uppercase tracking-wider text-text-secondary"
                >
                  Subject <span className="text-rose-400">*</span>
                </label>
                <input
                  id="contact-subject"
                  name="subject"
                  type="text"
                  required
                  maxLength={200}
                  value={values.subject}
                  onChange={(e) => handleChange('subject', e.target.value)}
                  placeholder="Project inquiry, collaboration, or opportunity"
                  aria-invalid={Boolean(errors.subject)}
                  className="mt-2 w-full rounded-xl border border-border-subtle bg-bg-secondary px-4 py-2.5 text-sm text-text-primary placeholder:text-text-secondary focus:border-accent focus:outline-none"
                />
                {errors.subject && (
                  <p className="mt-1.5 text-xs text-rose-400">{errors.subject}</p>
                )}
              </div>

              <div>
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="contact-message"
                    className="block text-xs font-semibold uppercase tracking-wider text-text-secondary"
                  >
                    Message <span className="text-rose-400">*</span>
                  </label>
                  <span className="font-mono text-[11px] text-text-secondary">
                    {values.message.length} / 3000
                  </span>
                </div>
                <textarea
                  id="contact-message"
                  name="message"
                  rows={5}
                  required
                  maxLength={3000}
                  value={values.message}
                  onChange={(e) => handleChange('message', e.target.value)}
                  placeholder="Write your message here (minimum 10 characters)..."
                  aria-invalid={Boolean(errors.message)}
                  className="mt-2 w-full resize-y rounded-xl border border-border-subtle bg-bg-secondary px-4 py-3 text-sm text-text-primary placeholder:text-text-secondary focus:border-accent focus:outline-none"
                />
                {errors.message && (
                  <p className="mt-1.5 text-xs text-rose-400">{errors.message}</p>
                )}
              </div>

              {submitResult && (
                <div
                  role="status"
                  className={`flex items-start gap-2.5 rounded-xl border px-4 py-3 text-sm ${
                    submitResult.emailSent
                      ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-900 dark:text-emerald-300'
                      : 'border-amber-500/30 bg-amber-500/10 text-amber-900 dark:text-amber-200'
                  }`}
                >
                  {submitResult.emailSent ? (
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                  ) : (
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                  )}
                  <span>{submitResult.message}</span>
                </div>
              )}

              {submitError && (
                <div
                  role="alert"
                  className="flex items-start gap-2.5 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-900 dark:text-rose-300"
                >
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
                  <span>{submitError}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-accent px-6 py-3 text-sm font-semibold text-white transition-all hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Sending Message...</span>
                  </>
                ) : (
                  <>
                    <Send className="h-4 w-4" />
                    <span>Send Message</span>
                  </>
                )}
              </button>
            </form>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
