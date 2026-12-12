import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Copy,
  FileText,
  Loader2,
  RotateCcw,
  Save,
  Trash2,
  Upload,
} from 'lucide-react';
import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import { PROFILE_CONFIG } from '../../config/profile';
import {
  adminDeleteProfilePhoto,
  adminDeleteResumePdf,
  adminUploadProfilePhoto,
  adminUploadResumePdf,
} from '../../services/adminService';
import {
  checkResumeAvailability,
  fetchActiveProfilePhotoUrl,
} from '../../services/portfolioService';
import {
  getEffectiveProfileConfig,
  resetProfileOverrides,
  saveProfileOverrides,
  type EditableProfileData,
} from '../../services/profileStore';
import { TagInput } from './TagInput';

function toEditableData(): EditableProfileData {
  const effective = getEffectiveProfileConfig();
  return {
    name: effective.name,
    brandName: effective.brandName,
    tagline: effective.tagline,
    rotatingTitles: [...effective.rotatingTitles],
    heroIntro: effective.heroIntro,
    primaryInterests: [...effective.primaryInterests],
    email: effective.email,
    githubUrl: effective.githubUrl,
    linkedinUrl: effective.linkedinUrl,
    instagramUrl: effective.instagramUrl,
    xUrl: effective.xUrl,
    availability: { ...effective.availability },
    floatingTechLabels: [...effective.floatingTechLabels],
    about: {
      summary: effective.about.summary,
      paragraphs: [...effective.about.paragraphs],
      highlights: effective.about.highlights.map((h) => ({ ...h })),
    },
    customPhotoUrl: effective.customPhotoUrl ?? null,
  };
}

export function AdminProfileManager() {
  const [form, setForm] = useState<EditableProfileData>(toEditableData);
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const [resumeUrl, setResumeUrl] = useState<string | null>(null);

  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [uploadingResume, setUploadingResume] = useState(false);
  const [saving, setSaving] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copiedSnippet, setCopiedSnippet] = useState(false);

  useEffect(() => {
    let mounted = true;
    async function loadAssets() {
      const [activePhoto, resumeRes] = await Promise.all([
        fetchActiveProfilePhotoUrl(),
        checkResumeAvailability(),
      ]);
      if (!mounted) return;
      setPhotoUrl(activePhoto || form.customPhotoUrl || null);
      setResumeUrl(resumeRes.available ? resumeRes.url : null);
    }
    void loadAssets();
    return () => {
      mounted = false;
    };
  }, [form.customPhotoUrl]);

  const handlePhotoUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingPhoto(true);
    setError(null);
    setStatusMessage(null);
    try {
      const uploadedUrl = await adminUploadProfilePhoto(file);
      setPhotoUrl(uploadedUrl);
      const updated = { ...form, customPhotoUrl: uploadedUrl };
      setForm(updated);
      saveProfileOverrides(updated);
      setStatusMessage('Profile photo uploaded to Supabase Storage and applied.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to upload profile photo.');
    } finally {
      setUploadingPhoto(false);
      e.target.value = '';
    }
  };

  const handlePhotoRemove = async () => {
    setUploadingPhoto(true);
    setError(null);
    setStatusMessage(null);
    try {
      await adminDeleteProfilePhoto();
      setPhotoUrl(null);
      const updated = { ...form, customPhotoUrl: null };
      setForm(updated);
      saveProfileOverrides(updated);
      setStatusMessage('Profile photo removed from Supabase Storage.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to remove profile photo.');
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handleResumeUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingResume(true);
    setError(null);
    setStatusMessage(null);
    try {
      const uploadedUrl = await adminUploadResumePdf(file, PROFILE_CONFIG.resumeStoragePath);
      setResumeUrl(uploadedUrl);
      setStatusMessage('Resume PDF uploaded to Supabase Storage.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to upload resume PDF.');
    } finally {
      setUploadingResume(false);
      e.target.value = '';
    }
  };

  const handleResumeRemove = async () => {
    setUploadingResume(true);
    setError(null);
    setStatusMessage(null);
    try {
      await adminDeleteResumePdf(PROFILE_CONFIG.resumeStoragePath);
      setResumeUrl(null);
      setStatusMessage('Resume PDF removed from Supabase Storage.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to remove resume PDF.');
    } finally {
      setUploadingResume(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setStatusMessage(null);

    if (!form.name.trim() || !form.brandName.trim() || !form.email.trim()) {
      setError('Full name, navbar brand name, and email are required.');
      return;
    }

    setSaving(true);
    try {
      saveProfileOverrides({
        ...form,
        name: form.name.trim(),
        brandName: form.brandName.trim(),
        email: form.email.trim(),
        githubUrl: form.githubUrl.trim(),
        linkedinUrl: form.linkedinUrl.trim(),
        instagramUrl: form.instagramUrl.trim(),
        xUrl: form.xUrl.trim(),
        heroIntro: form.heroIntro.trim(),
        tagline: form.tagline.trim(),
      });
      setStatusMessage('Profile updated! Changes are now displayed on the portfolio.');
    } finally {
      setSaving(false);
    }
  };

  const handleReset = () => {
    if (!window.confirm('Reset profile text fields back to defaults in src/config/profile.ts?')) {
      return;
    }
    resetProfileOverrides();
    setForm(toEditableData());
    setStatusMessage('Profile text reset to defaults from src/config/profile.ts.');
  };

  const handleCopyConfigSnippet = async () => {
    const snippet = JSON.stringify(form, null, 2);
    try {
      await navigator.clipboard.writeText(snippet);
      setCopiedSnippet(true);
      window.setTimeout(() => setCopiedSnippet(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  const updateParagraph = (index: number, value: string) => {
    const next = [...form.about.paragraphs];
    next[index] = value;
    setForm((prev) => ({
      ...prev,
      about: { ...prev.about, paragraphs: next },
    }));
  };

  const updateHighlight = (index: number, field: 'title' | 'description', value: string) => {
    const next = form.about.highlights.map((item, idx) =>
      idx === index ? { ...item, [field]: value } : item
    );
    setForm((prev) => ({
      ...prev,
      about: { ...prev.about, highlights: next },
    }));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-text-primary">Profile Settings</h2>
          <p className="text-xs text-text-secondary">
            Manage your hero photograph, resume PDF, bio, availability badge, and social links.
            No database schema changes required.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleCopyConfigSnippet}
            className="inline-flex items-center gap-1.5 rounded-xl border border-border-subtle bg-bg-secondary px-3.5 py-2 text-xs font-medium text-text-primary hover:border-accent"
          >
            {copiedSnippet ? (
              <Check className="h-3.5 w-3.5 text-emerald-400" />
            ) : (
              <Copy className="h-3.5 w-3.5" />
            )}
            <span>{copiedSnippet ? 'Copied JSON' : 'Copy Profile JSON'}</span>
          </button>

          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 rounded-xl border border-border-subtle bg-bg-secondary px-3.5 py-2 text-xs font-medium text-text-secondary hover:border-border-strong hover:text-text-primary"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset Defaults</span>
          </button>
        </div>
      </div>

      {statusMessage && (
        <div
          role="status"
          className="flex items-start gap-2.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-xs text-emerald-900 dark:text-emerald-200"
        >
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
          <span>{statusMessage}</span>
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-xs text-rose-900 dark:text-rose-200"
        >
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
          <span>{error}</span>
        </div>
      )}

      {/* Profile Photo & Resume PDF (Stored in Supabase Storage) */}
      <div className="grid gap-6 md:grid-cols-2">
        <div className="surface-card rounded-2xl p-6">
          <h3 className="text-sm font-bold text-text-primary">Profile Photograph</h3>
          <p className="mt-1 text-xs text-text-secondary">
            Stored in Supabase Storage (<code className="font-mono text-accent">profile-images</code>)
            and displayed immediately in the Hero section.
          </p>

          <div className="mt-4 flex flex-wrap items-center gap-4">
            {photoUrl ? (
              <img
                src={photoUrl}
                alt="Profile preview"
                className="h-24 w-20 rounded-xl border border-border-subtle object-cover object-top"
              />
            ) : (
              <div className="flex h-24 w-20 items-center justify-center rounded-xl border border-border-subtle bg-bg-secondary text-lg font-bold text-accent">
                AK
              </div>
            )}

            <div className="flex flex-wrap gap-2">
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-accent px-4 py-2 text-xs font-semibold text-white hover:bg-accent-hover">
                {uploadingPhoto ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Upload className="h-4 w-4" />
                )}
                <span>{uploadingPhoto ? 'Uploading...' : photoUrl ? 'Replace Photo' : 'Upload Photo'}</span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/avif"
                  onChange={handlePhotoUpload}
                  disabled={uploadingPhoto}
                  className="hidden"
                />
              </label>

              {photoUrl && (
                <button
                  type="button"
                  disabled={uploadingPhoto}
                  onClick={handlePhotoRemove}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-border-subtle bg-bg-secondary px-3 py-2 text-xs font-medium text-rose-400 hover:border-rose-500/50"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Remove</span>
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="surface-card rounded-2xl p-6">
          <h3 className="text-sm font-bold text-text-primary">Resume PDF</h3>
          <p className="mt-1 text-xs text-text-secondary">
            Stored in Supabase Storage (<code className="font-mono text-accent">resumes</code>) for
            the public Download Resume buttons.
          </p>

          <div className="mt-4 flex flex-wrap items-center gap-4">
            <div className="flex h-24 w-20 flex-col items-center justify-center rounded-xl border border-border-subtle bg-bg-secondary text-center">
              <FileText
                className={`h-6 w-6 ${resumeUrl ? 'text-emerald-400' : 'text-text-secondary'}`}
              />
              <span className="mt-1 text-[10px] font-medium text-text-secondary">
                {resumeUrl ? 'Uploaded' : 'None'}
              </span>
            </div>

            <div className="flex flex-wrap gap-2">
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-border-strong bg-bg-secondary px-4 py-2 text-xs font-semibold text-text-primary hover:border-accent">
                {uploadingResume ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Upload className="h-4 w-4 text-accent" />
                )}
                <span>
                  {uploadingResume ? 'Uploading...' : resumeUrl ? 'Replace PDF' : 'Upload Resume PDF'}
                </span>
                <input
                  type="file"
                  accept="application/pdf"
                  onChange={handleResumeUpload}
                  disabled={uploadingResume}
                  className="hidden"
                />
              </label>

              {resumeUrl && (
                <>
                  <a
                    href={resumeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center rounded-xl border border-border-subtle bg-bg-secondary px-3 py-2 text-xs font-medium text-accent hover:border-accent"
                  >
                    View PDF
                  </a>
                  <button
                    type="button"
                    disabled={uploadingResume}
                    onClick={handleResumeRemove}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-border-subtle bg-bg-secondary px-3 py-2 text-xs font-medium text-rose-400 hover:border-rose-500/50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Remove</span>
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Editable Profile Form */}
      <form onSubmit={handleSubmit} className="surface-card space-y-6 rounded-2xl p-6 sm:p-8">
        <div>
          <h3 className="text-base font-bold text-text-primary">Identity &amp; Hero Section</h3>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="prof-name"
                className="block text-xs font-semibold uppercase tracking-wider text-text-secondary"
              >
                Full Name *
              </label>
              <input
                id="prof-name"
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                className="mt-2 w-full rounded-xl border border-border-subtle bg-bg-secondary px-3.5 py-2.5 text-sm text-text-primary focus:border-accent focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="prof-brand"
                className="block text-xs font-semibold uppercase tracking-wider text-text-secondary"
              >
                Navbar Brand Label *
              </label>
              <input
                id="prof-brand"
                type="text"
                required
                value={form.brandName}
                onChange={(e) => setForm((p) => ({ ...p, brandName: e.target.value }))}
                className="mt-2 w-full rounded-xl border border-border-subtle bg-bg-secondary px-3.5 py-2.5 text-sm text-text-primary focus:border-accent focus:outline-none"
              />
            </div>
          </div>

          <div className="mt-4">
            <label
              htmlFor="prof-intro"
              className="block text-xs font-semibold uppercase tracking-wider text-text-secondary"
            >
              Hero Introduction
            </label>
            <textarea
              id="prof-intro"
              rows={2}
              value={form.heroIntro}
              onChange={(e) => setForm((p) => ({ ...p, heroIntro: e.target.value }))}
              className="mt-2 w-full rounded-xl border border-border-subtle bg-bg-secondary px-3.5 py-2.5 text-sm text-text-primary focus:border-accent focus:outline-none"
            />
          </div>

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <TagInput
              id="prof-titles"
              label="Rotating Hero Titles"
              values={form.rotatingTitles}
              onChange={(next) => setForm((p) => ({ ...p, rotatingTitles: next }))}
              placeholder="e.g. Software Engineer"
            />

            <TagInput
              id="prof-interests"
              label="Primary Interests"
              values={form.primaryInterests}
              onChange={(next) => setForm((p) => ({ ...p, primaryInterests: next }))}
              placeholder="e.g. Artificial Intelligence"
            />
          </div>
        </div>

        {/* Availability Badge */}
        <div className="border-t border-border-subtle pt-5">
          <h3 className="text-base font-bold text-text-primary">Availability Badge</h3>
          <div className="mt-3 grid gap-4 sm:grid-cols-3">
            <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-text-primary">
              <input
                type="checkbox"
                checked={form.availability.enabled}
                onChange={(e) =>
                  setForm((p) => ({
                    ...p,
                    availability: { ...p.availability, enabled: e.target.checked },
                  }))
                }
                className="h-4 w-4 rounded accent-accent"
              />
              <span>Show Badge in Hero</span>
            </label>

            <div>
              <label
                htmlFor="prof-badge-text"
                className="block text-xs font-semibold uppercase tracking-wider text-text-secondary"
              >
                Badge Text
              </label>
              <input
                id="prof-badge-text"
                type="text"
                value={form.availability.badgeText}
                onChange={(e) =>
                  setForm((p) => ({
                    ...p,
                    availability: { ...p.availability, badgeText: e.target.value },
                  }))
                }
                className="mt-1.5 w-full rounded-xl border border-border-subtle bg-bg-secondary px-3 py-2 text-sm text-text-primary focus:border-accent focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="prof-badge-tone"
                className="block text-xs font-semibold uppercase tracking-wider text-text-secondary"
              >
                Badge Indicator Tone
              </label>
              <select
                id="prof-badge-tone"
                value={form.availability.tone}
                onChange={(e) =>
                  setForm((p) => ({
                    ...p,
                    availability: {
                      ...p.availability,
                      tone: e.target.value === 'active' ? 'active' : 'neutral',
                    },
                  }))
                }
                className="mt-1.5 w-full rounded-xl border border-border-subtle bg-bg-secondary px-3 py-2 text-sm text-text-primary focus:border-accent focus:outline-none"
              >
                <option value="neutral">Neutral (Accent Orange)</option>
                <option value="active">Active (Emerald Green)</option>
              </select>
            </div>
          </div>
        </div>

        {/* About Me */}
        <div className="border-t border-border-subtle pt-5">
          <h3 className="text-base font-bold text-text-primary">About Me Section</h3>
          <div className="mt-3 space-y-4">
            <div>
              <label
                htmlFor="prof-about-summary"
                className="block text-xs font-semibold uppercase tracking-wider text-text-secondary"
              >
                About Summary
              </label>
              <textarea
                id="prof-about-summary"
                rows={3}
                value={form.about.summary}
                onChange={(e) =>
                  setForm((p) => ({
                    ...p,
                    about: { ...p.about, summary: e.target.value },
                  }))
                }
                className="mt-2 w-full rounded-xl border border-border-subtle bg-bg-secondary px-3.5 py-2.5 text-sm text-text-primary focus:border-accent focus:outline-none"
              />
            </div>

            {form.about.paragraphs.map((para, idx) => (
              <div key={idx}>
                <label
                  htmlFor={`prof-about-para-${idx}`}
                  className="block text-xs font-semibold uppercase tracking-wider text-text-secondary"
                >
                  Paragraph {idx + 1}
                </label>
                <textarea
                  id={`prof-about-para-${idx}`}
                  rows={2}
                  value={para}
                  onChange={(e) => updateParagraph(idx, e.target.value)}
                  className="mt-2 w-full rounded-xl border border-border-subtle bg-bg-secondary px-3.5 py-2.5 text-sm text-text-primary focus:border-accent focus:outline-none"
                />
              </div>
            ))}

            <div className="grid gap-4 md:grid-cols-3">
              {form.about.highlights.map((hl, idx) => (
                <div
                  key={idx}
                  className="space-y-2 rounded-xl border border-border-subtle bg-bg-secondary p-3.5"
                >
                  <input
                    type="text"
                    value={hl.title}
                    onChange={(e) => updateHighlight(idx, 'title', e.target.value)}
                    aria-label={`Highlight ${idx + 1} title`}
                    className="w-full rounded-lg border border-border-subtle bg-bg-card px-2.5 py-1.5 text-xs font-semibold text-text-primary focus:border-accent focus:outline-none"
                  />
                  <textarea
                    rows={3}
                    value={hl.description}
                    onChange={(e) => updateHighlight(idx, 'description', e.target.value)}
                    aria-label={`Highlight ${idx + 1} description`}
                    className="w-full rounded-lg border border-border-subtle bg-bg-card px-2.5 py-1.5 text-xs text-text-secondary focus:border-accent focus:outline-none"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Contact & Social Links */}
        <div className="border-t border-border-subtle pt-5">
          <h3 className="text-base font-bold text-text-primary">Contact &amp; Social Links</h3>
          <div className="mt-4 grid gap-4 sm:grid-cols-3">
            <div>
              <label
                htmlFor="prof-email"
                className="block text-xs font-semibold uppercase tracking-wider text-text-secondary"
              >
                Contact Email *
              </label>
              <input
                id="prof-email"
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                className="mt-2 w-full rounded-xl border border-border-subtle bg-bg-secondary px-3.5 py-2.5 text-sm text-text-primary focus:border-accent focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="prof-github"
                className="block text-xs font-semibold uppercase tracking-wider text-text-secondary"
              >
                GitHub URL
              </label>
              <input
                id="prof-github"
                type="url"
                value={form.githubUrl}
                onChange={(e) => setForm((p) => ({ ...p, githubUrl: e.target.value }))}
                className="mt-2 w-full rounded-xl border border-border-subtle bg-bg-secondary px-3.5 py-2.5 text-sm text-text-primary focus:border-accent focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="prof-linkedin"
                className="block text-xs font-semibold uppercase tracking-wider text-text-secondary"
              >
                LinkedIn URL
              </label>
              <input
                id="prof-linkedin"
                type="url"
                value={form.linkedinUrl}
                onChange={(e) => setForm((p) => ({ ...p, linkedinUrl: e.target.value }))}
                className="mt-2 w-full rounded-xl border border-border-subtle bg-bg-secondary px-3.5 py-2.5 text-sm text-text-primary focus:border-accent focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="prof-instagram"
                className="block text-xs font-semibold uppercase tracking-wider text-text-secondary"
              >
                Instagram URL
              </label>
              <input
                id="prof-instagram"
                type="url"
                value={form.instagramUrl}
                onChange={(e) => setForm((p) => ({ ...p, instagramUrl: e.target.value }))}
                className="mt-2 w-full rounded-xl border border-border-subtle bg-bg-secondary px-3.5 py-2.5 text-sm text-text-primary focus:border-accent focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="prof-x"
                className="block text-xs font-semibold uppercase tracking-wider text-text-secondary"
              >
                X (Twitter) URL
              </label>
              <input
                id="prof-x"
                type="url"
                value={form.xUrl}
                onChange={(e) => setForm((p) => ({ ...p, xUrl: e.target.value }))}
                className="mt-2 w-full rounded-xl border border-border-subtle bg-bg-secondary px-3.5 py-2.5 text-sm text-text-primary focus:border-accent focus:outline-none"
              />
            </div>
          </div>
        </div>

        <div className="flex justify-end border-t border-border-subtle pt-4">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl bg-accent px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-accent-hover disabled:opacity-60"
          >
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            <span>Save Profile</span>
          </button>
        </div>
      </form>
    </div>
  );
}
