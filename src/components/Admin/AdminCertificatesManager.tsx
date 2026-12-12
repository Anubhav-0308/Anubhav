import {
  AlertTriangle,
  Edit3,
  ExternalLink,
  Eye,
  EyeOff,
  FileText,
  Loader2,
  Plus,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { useState, type ChangeEvent, type FormEvent } from 'react';
import {
  adminCreateCertification,
  adminDeleteCertification,
  adminUpdateCertification,
  deletePortfolioFile,
  uploadPortfolioFile,
  type CertificationInput,
} from '../../services/adminService';
import type { Certification } from '../../types/portfolio';
import { TagInput } from './TagInput';

interface AdminCertificatesManagerProps {
  certifications: Certification[];
  onRefresh: () => Promise<void>;
}

const EMPTY_FORM: CertificationInput = {
  title: '',
  issuer: '',
  issue_date: null,
  category: 'General',
  description: '',
  image_url: null,
  credential_url: '',
  skills: [],
  published: true,
  display_order: 0,
};

function isPdf(url: string | null): boolean {
  if (!url) return false;
  return url.toLowerCase().split('?')[0].endsWith('.pdf');
}

export function AdminCertificatesManager({
  certifications,
  onRefresh,
}: AdminCertificatesManagerProps) {
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<CertificationInput>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const openCreate = () => {
    setEditingId(null);
    setForm({ ...EMPTY_FORM, display_order: certifications.length + 1 });
    setError(null);
    setFormOpen(true);
  };

  const openEdit = (cert: Certification) => {
    setEditingId(cert.id);
    setForm({
      title: cert.title,
      issuer: cert.issuer,
      issue_date: cert.issue_date,
      category: cert.category,
      description: cert.description ?? '',
      image_url: cert.image_url,
      credential_url: cert.credential_url ?? '',
      skills: [...cert.skills],
      published: cert.published,
      display_order: cert.display_order,
    });
    setError(null);
    setFormOpen(true);
  };

  const handleFileUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError(null);
    try {
      const { publicUrl } = await uploadPortfolioFile('certificates', file, 'records');
      setForm((prev) => ({ ...prev, image_url: publicUrl }));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to upload certificate file.');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleRemoveFile = async () => {
    const current = form.image_url;
    setForm((prev) => ({ ...prev, image_url: null }));
    if (current) {
      await deletePortfolioFile('certificates', current);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (saving) return;
    setError(null);

    if (form.title.trim().length < 2 || form.issuer.trim().length < 2) {
      setError('Certificate name and issuing organization are required.');
      return;
    }

    setSaving(true);
    try {
      if (editingId) {
        await adminUpdateCertification(editingId, form);
      } else {
        await adminCreateCertification(form);
      }
      await onRefresh();
      setFormOpen(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save certificate.');
    } finally {
      setSaving(false);
    }
  };

  const handleTogglePublish = async (cert: Certification) => {
    setBusyId(cert.id);
    try {
      await adminUpdateCertification(cert.id, { published: !cert.published });
      await onRefresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to toggle visibility.');
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (cert: Certification) => {
    if (!window.confirm(`Delete certificate "${cert.title}"?`)) return;
    setBusyId(cert.id);
    try {
      await adminDeleteCertification(cert);
      await onRefresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete certificate.');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-text-primary">
            Certificates ({certifications.length})
          </h2>
          <p className="text-xs text-text-secondary">
            Upload certificate images or PDFs to Supabase Storage and manage verified credentials.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 rounded-xl bg-accent px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-accent-hover"
        >
          <Plus className="h-4 w-4" />
          <span>Add Certificate</span>
        </button>
      </div>

      {error && !formOpen && (
        <div className="flex items-start gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-xs text-rose-900 dark:text-rose-200">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
          <span>{error}</span>
        </div>
      )}

      {certifications.length === 0 ? (
        <div className="surface-card rounded-2xl p-10 text-center">
          <p className="text-sm text-text-secondary">
            No certificates added yet. Click &ldquo;Add Certificate&rdquo; to publish one.
          </p>
        </div>
      ) : (
        <div className="grid gap-4">
          {certifications.map((cert) => {
            const isBusy = busyId === cert.id;
            return (
              <div
                key={cert.id}
                className="surface-card flex flex-col gap-4 rounded-2xl p-5 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex min-w-0 items-start gap-4">
                  {cert.image_url ? (
                    isPdf(cert.image_url) ? (
                      <div className="flex h-16 w-24 shrink-0 flex-col items-center justify-center rounded-xl border border-border-subtle bg-bg-secondary text-xs text-accent">
                        <FileText className="h-5 w-5" />
                        <span className="mt-1 font-mono text-[10px]">PDF</span>
                      </div>
                    ) : (
                      <img
                        src={cert.image_url}
                        alt={cert.title}
                        className="h-16 w-24 shrink-0 rounded-xl border border-border-subtle object-cover"
                      />
                    )
                  ) : (
                    <div className="flex h-16 w-24 shrink-0 items-center justify-center rounded-xl border border-border-subtle bg-bg-secondary text-xs text-text-secondary">
                      No File
                    </div>
                  )}

                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="truncate text-base font-bold text-text-primary">
                        {cert.title}
                      </h3>
                      <span
                        className={`rounded-md px-2 py-0.5 text-[11px] font-medium ${
                          cert.published
                            ? 'bg-emerald-500/10 text-emerald-400'
                            : 'bg-bg-secondary text-text-secondary'
                        }`}
                      >
                        {cert.published ? 'Published' : 'Unpublished'}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-text-secondary">
                      {cert.issuer}
                      {cert.issue_date ? ` • Issued ${cert.issue_date}` : ''}
                    </p>
                    {cert.skills.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {cert.skills.map((skill) => (
                          <span
                            key={skill}
                            className="rounded border border-border-subtle bg-bg-secondary px-2 py-0.5 font-mono text-[11px] text-text-secondary"
                          >
                            {skill}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {cert.credential_url && (
                    <a
                      href={cert.credential_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="Open credential URL"
                      className="rounded-lg border border-border-subtle bg-bg-secondary p-2 text-text-secondary hover:text-text-primary"
                    >
                      <ExternalLink className="h-4 w-4" />
                    </a>
                  )}
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => handleTogglePublish(cert)}
                    title={cert.published ? 'Unpublish certificate' : 'Publish certificate'}
                    className="rounded-lg border border-border-subtle bg-bg-secondary p-2 text-text-secondary hover:text-text-primary"
                  >
                    {cert.published ? (
                      <Eye className="h-4 w-4 text-emerald-400" />
                    ) : (
                      <EyeOff className="h-4 w-4" />
                    )}
                  </button>
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => openEdit(cert)}
                    className="inline-flex items-center gap-1 rounded-lg border border-border-subtle bg-bg-secondary px-3 py-2 text-xs font-medium text-text-primary hover:border-accent"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => handleDelete(cert)}
                    aria-label={`Delete ${cert.title}`}
                    className="rounded-lg border border-border-subtle bg-bg-secondary p-2 text-rose-400 hover:border-rose-500/50 hover:bg-rose-500/10"
                  >
                    {isBusy ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Trash2 className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Certificate Form Modal */}
      {formOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label={editingId ? 'Edit Certificate' : 'Add Certificate'}
        >
          <div className="surface-card relative max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl p-6 sm:p-8">
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              aria-label="Close certificate form"
              className="absolute right-5 top-5 rounded-lg border border-border-subtle bg-bg-secondary p-2 text-text-secondary hover:text-text-primary"
            >
              <X className="h-4 w-4" />
            </button>

            <h3 className="text-xl font-bold text-text-primary">
              {editingId ? 'Edit Certificate' : 'Add New Certificate'}
            </h3>

            <form onSubmit={handleSubmit} className="mt-6 space-y-5">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="cert-title"
                    className="block text-xs font-semibold uppercase tracking-wider text-text-secondary"
                  >
                    Certificate Name *
                  </label>
                  <input
                    id="cert-title"
                    type="text"
                    required
                    value={form.title}
                    onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
                    placeholder="e.g. Machine Learning Specialization"
                    className="mt-2 w-full rounded-xl border border-border-subtle bg-bg-secondary px-3.5 py-2.5 text-sm text-text-primary focus:border-accent focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="cert-issuer"
                    className="block text-xs font-semibold uppercase tracking-wider text-text-secondary"
                  >
                    Issuing Organization *
                  </label>
                  <input
                    id="cert-issuer"
                    type="text"
                    required
                    value={form.issuer}
                    onChange={(e) => setForm((p) => ({ ...p, issuer: e.target.value }))}
                    placeholder="e.g. Coursera / DeepLearning.AI"
                    className="mt-2 w-full rounded-xl border border-border-subtle bg-bg-secondary px-3.5 py-2.5 text-sm text-text-primary focus:border-accent focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label
                    htmlFor="cert-date"
                    className="block text-xs font-semibold uppercase tracking-wider text-text-secondary"
                  >
                    Issue Date
                  </label>
                  <input
                    id="cert-date"
                    type="date"
                    value={form.issue_date ?? ''}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, issue_date: e.target.value || null }))
                    }
                    className="mt-2 w-full rounded-xl border border-border-subtle bg-bg-secondary px-3.5 py-2 text-sm text-text-primary focus:border-accent focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="cert-category"
                    className="block text-xs font-semibold uppercase tracking-wider text-text-secondary"
                  >
                    Category
                  </label>
                  <input
                    id="cert-category"
                    type="text"
                    value={form.category}
                    onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}
                    placeholder="e.g. AI / ML, Full-Stack"
                    className="mt-2 w-full rounded-xl border border-border-subtle bg-bg-secondary px-3.5 py-2 text-sm text-text-primary focus:border-accent focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="cert-order"
                    className="block text-xs font-semibold uppercase tracking-wider text-text-secondary"
                  >
                    Display Order
                  </label>
                  <input
                    id="cert-order"
                    type="number"
                    value={form.display_order}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, display_order: Number(e.target.value) || 0 }))
                    }
                    className="mt-2 w-full rounded-xl border border-border-subtle bg-bg-secondary px-3.5 py-2 text-sm text-text-primary focus:border-accent focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="cert-url"
                  className="block text-xs font-semibold uppercase tracking-wider text-text-secondary"
                >
                  Credential Verification URL
                </label>
                <input
                  id="cert-url"
                  type="url"
                  value={form.credential_url ?? ''}
                  onChange={(e) => setForm((p) => ({ ...p, credential_url: e.target.value }))}
                  placeholder="https://..."
                  className="mt-2 w-full rounded-xl border border-border-subtle bg-bg-secondary px-3.5 py-2.5 text-sm text-text-primary focus:border-accent focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="cert-desc"
                  className="block text-xs font-semibold uppercase tracking-wider text-text-secondary"
                >
                  Description
                </label>
                <textarea
                  id="cert-desc"
                  rows={3}
                  value={form.description ?? ''}
                  onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
                  className="mt-2 w-full rounded-xl border border-border-subtle bg-bg-secondary px-3.5 py-2.5 text-sm text-text-primary focus:border-accent focus:outline-none"
                />
              </div>

              <TagInput
                id="cert-skills"
                label="Associated Skills"
                values={form.skills}
                onChange={(next) => setForm((p) => ({ ...p, skills: next }))}
                placeholder="e.g. Python, Supervised Learning..."
              />

              {/* Certificate Image / PDF Upload */}
              <div className="rounded-xl border border-border-subtle bg-bg-secondary p-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-text-secondary">
                  Certificate Image or PDF
                </p>
                <div className="mt-3 flex flex-wrap items-center gap-4">
                  {form.image_url && (
                    <div className="relative">
                      {isPdf(form.image_url) ? (
                        <div className="flex h-20 w-32 flex-col items-center justify-center rounded-lg border border-border-subtle bg-bg-card text-accent">
                          <FileText className="h-6 w-6" />
                          <span className="mt-1 text-xs">PDF Attached</span>
                        </div>
                      ) : (
                        <img
                          src={form.image_url}
                          alt="Certificate preview"
                          className="h-20 w-32 rounded-lg border border-border-subtle object-cover"
                        />
                      )}
                      <button
                        type="button"
                        onClick={handleRemoveFile}
                        aria-label="Remove certificate file"
                        className="absolute -right-2 -top-2 rounded-full bg-rose-500 p-1 text-white"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </div>
                  )}

                  <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-border-strong bg-bg-card px-4 py-2 text-xs font-semibold text-text-primary hover:border-accent">
                    {uploading ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Upload className="h-4 w-4 text-accent" />
                    )}
                    <span>{uploading ? 'Uploading...' : 'Upload Image / PDF'}</span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp,application/pdf"
                      onChange={handleFileUpload}
                      disabled={uploading}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-text-primary">
                <input
                  type="checkbox"
                  checked={form.published}
                  onChange={(e) => setForm((p) => ({ ...p, published: e.target.checked }))}
                  className="h-4 w-4 rounded accent-accent"
                />
                <span>Published on Portfolio</span>
              </label>

              {error && (
                <div className="flex items-start gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-xs text-rose-900 dark:text-rose-200">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
                  <span>{error}</span>
                </div>
              )}

              <div className="flex justify-end gap-3 border-t border-border-subtle pt-4">
                <button
                  type="button"
                  onClick={() => setFormOpen(false)}
                  className="rounded-xl border border-border-subtle px-4 py-2.5 text-sm font-medium text-text-primary hover:border-border-strong"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 rounded-xl bg-accent px-5 py-2.5 text-sm font-semibold text-white hover:bg-accent-hover disabled:opacity-60"
                >
                  {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                  <span>{editingId ? 'Save Changes' : 'Create Certificate'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
