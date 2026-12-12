import {
  AlertTriangle,
  Edit3,
  Eye,
  EyeOff,
  GraduationCap,
  Loader2,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import { useState, type FormEvent } from 'react';
import {
  adminCreateEducation,
  adminDeleteEducation,
  adminUpdateEducation,
  type EducationInput,
} from '../../services/adminService';
import type { EducationRecord } from '../../types/portfolio';
import { TagInput } from './TagInput';

interface AdminEducationManagerProps {
  education: EducationRecord[];
  onRefresh: () => Promise<void>;
}

const EMPTY_FORM: EducationInput = {
  degree_name: '',
  university: '',
  college_name: '',
  academic_duration: '',
  current_semester: '',
  expected_graduation: '',
  coursework: [],
  achievements: [],
  cgpa: '',
  show_cgpa: false,
  published: true,
  display_order: 1,
};

export function AdminEducationManager({ education, onRefresh }: AdminEducationManagerProps) {
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<EducationInput>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const openCreate = () => {
    setEditingId(null);
    setForm({ ...EMPTY_FORM, display_order: education.length + 1 });
    setError(null);
    setFormOpen(true);
  };

  const openEdit = (edu: EducationRecord) => {
    setEditingId(edu.id);
    setForm({
      degree_name: edu.degree_name,
      university: edu.university,
      college_name: edu.college_name,
      academic_duration: edu.academic_duration,
      current_semester: edu.current_semester ?? '',
      expected_graduation: edu.expected_graduation ?? '',
      coursework: [...edu.coursework],
      achievements: [...edu.achievements],
      cgpa: edu.cgpa ?? '',
      show_cgpa: edu.show_cgpa,
      published: edu.published,
      display_order: edu.display_order,
    });
    setError(null);
    setFormOpen(true);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (saving) return;
    setError(null);

    if (
      form.degree_name.trim().length < 2 ||
      form.university.trim().length < 2 ||
      form.college_name.trim().length < 2 ||
      form.academic_duration.trim().length < 2
    ) {
      setError('Degree, university, college name, and academic duration are required.');
      return;
    }

    setSaving(true);
    try {
      if (editingId) {
        await adminUpdateEducation(editingId, form);
      } else {
        await adminCreateEducation(form);
      }
      await onRefresh();
      setFormOpen(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save education record.');
    } finally {
      setSaving(false);
    }
  };

  const handleTogglePublish = async (edu: EducationRecord) => {
    setBusyId(edu.id);
    try {
      await adminUpdateEducation(edu.id, { published: !edu.published });
      await onRefresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update visibility.');
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (edu: EducationRecord) => {
    if (!window.confirm(`Delete education record "${edu.degree_name}"?`)) return;
    setBusyId(edu.id);
    try {
      await adminDeleteEducation(edu.id);
      await onRefresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete education record.');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-text-primary">
            Academic Foundation ({education.length})
          </h2>
          <p className="text-xs text-text-secondary">
            Manage your verified degree, university, college, duration, semester, coursework, and
            optional CGPA.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 rounded-xl bg-accent px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-accent-hover"
        >
          <Plus className="h-4 w-4" />
          <span>Add Education</span>
        </button>
      </div>

      {error && !formOpen && (
        <div className="flex items-start gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-xs text-rose-900 dark:text-rose-200">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
          <span>{error}</span>
        </div>
      )}

      {education.length === 0 ? (
        <div className="surface-card rounded-2xl p-10 text-center">
          <p className="text-sm text-text-secondary">
            No education records in Supabase yet. Click &ldquo;Add Education&rdquo; to add your
            verified academic foundation.
          </p>
        </div>
      ) : (
        <div className="grid gap-4">
          {education.map((edu) => {
            const isBusy = busyId === edu.id;
            return (
              <div
                key={edu.id}
                className="surface-card flex flex-col gap-4 rounded-2xl p-5 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex min-w-0 items-start gap-4">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-accent-soft text-accent">
                    <GraduationCap className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-base font-bold text-text-primary">{edu.degree_name}</h3>
                      <span
                        className={`rounded-md px-2 py-0.5 text-[11px] font-medium ${
                          edu.published
                            ? 'bg-emerald-500/10 text-emerald-400'
                            : 'bg-bg-secondary text-text-secondary'
                        }`}
                      >
                        {edu.published ? 'Published' : 'Hidden'}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-text-secondary">
                      {edu.university} &bull; {edu.college_name}
                    </p>
                    <p className="mt-1 font-mono text-xs text-text-secondary">
                      {edu.academic_duration}
                      {edu.current_semester ? ` • ${edu.current_semester}` : ''}
                      {edu.expected_graduation ? ` • Grad: ${edu.expected_graduation}` : ''}
                      {edu.show_cgpa && edu.cgpa ? ` • CGPA: ${edu.cgpa}` : ''}
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => handleTogglePublish(edu)}
                    className="rounded-lg border border-border-subtle bg-bg-secondary p-2 text-text-secondary hover:text-text-primary"
                  >
                    {edu.published ? (
                      <Eye className="h-4 w-4 text-emerald-400" />
                    ) : (
                      <EyeOff className="h-4 w-4" />
                    )}
                  </button>
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => openEdit(edu)}
                    className="inline-flex items-center gap-1 rounded-lg border border-border-subtle bg-bg-secondary px-3 py-2 text-xs font-medium text-text-primary hover:border-accent"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => handleDelete(edu)}
                    aria-label={`Delete ${edu.degree_name}`}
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

      {formOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label={editingId ? 'Edit Education' : 'Add Education'}
        >
          <div className="surface-card relative max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl p-6 sm:p-8">
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              aria-label="Close education form"
              className="absolute right-5 top-5 rounded-lg border border-border-subtle bg-bg-secondary p-2 text-text-secondary hover:text-text-primary"
            >
              <X className="h-4 w-4" />
            </button>

            <h3 className="text-xl font-bold text-text-primary">
              {editingId ? 'Edit Education Record' : 'Add Education Record'}
            </h3>

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div>
                <label
                  htmlFor="edu-degree"
                  className="block text-xs font-semibold uppercase tracking-wider text-text-secondary"
                >
                  Degree Name *
                </label>
                <input
                  id="edu-degree"
                  type="text"
                  required
                  value={form.degree_name}
                  onChange={(e) => setForm((p) => ({ ...p, degree_name: e.target.value }))}
                  placeholder="e.g. Bachelor of Technology in Computer Engineering"
                  className="mt-2 w-full rounded-xl border border-border-subtle bg-bg-secondary px-3.5 py-2.5 text-sm text-text-primary focus:border-accent focus:outline-none"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="edu-university"
                    className="block text-xs font-semibold uppercase tracking-wider text-text-secondary"
                  >
                    University *
                  </label>
                  <input
                    id="edu-university"
                    type="text"
                    required
                    value={form.university}
                    onChange={(e) => setForm((p) => ({ ...p, university: e.target.value }))}
                    placeholder="Verified university name"
                    className="mt-2 w-full rounded-xl border border-border-subtle bg-bg-secondary px-3.5 py-2.5 text-sm text-text-primary focus:border-accent focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="edu-college"
                    className="block text-xs font-semibold uppercase tracking-wider text-text-secondary"
                  >
                    College Name *
                  </label>
                  <input
                    id="edu-college"
                    type="text"
                    required
                    value={form.college_name}
                    onChange={(e) => setForm((p) => ({ ...p, college_name: e.target.value }))}
                    placeholder="Verified college / institute name"
                    className="mt-2 w-full rounded-xl border border-border-subtle bg-bg-secondary px-3.5 py-2.5 text-sm text-text-primary focus:border-accent focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label
                    htmlFor="edu-duration"
                    className="block text-xs font-semibold uppercase tracking-wider text-text-secondary"
                  >
                    Academic Duration *
                  </label>
                  <input
                    id="edu-duration"
                    type="text"
                    required
                    value={form.academic_duration}
                    onChange={(e) => setForm((p) => ({ ...p, academic_duration: e.target.value }))}
                    placeholder="e.g. 2023 – 2027"
                    className="mt-2 w-full rounded-xl border border-border-subtle bg-bg-secondary px-3.5 py-2.5 text-sm text-text-primary focus:border-accent focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="edu-semester"
                    className="block text-xs font-semibold uppercase tracking-wider text-text-secondary"
                  >
                    Current Semester
                  </label>
                  <input
                    id="edu-semester"
                    type="text"
                    value={form.current_semester ?? ''}
                    onChange={(e) => setForm((p) => ({ ...p, current_semester: e.target.value }))}
                    placeholder="e.g. 6th Semester"
                    className="mt-2 w-full rounded-xl border border-border-subtle bg-bg-secondary px-3.5 py-2.5 text-sm text-text-primary focus:border-accent focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="edu-grad"
                    className="block text-xs font-semibold uppercase tracking-wider text-text-secondary"
                  >
                    Expected Graduation
                  </label>
                  <input
                    id="edu-grad"
                    type="text"
                    value={form.expected_graduation ?? ''}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, expected_graduation: e.target.value }))
                    }
                    placeholder="e.g. May 2027"
                    className="mt-2 w-full rounded-xl border border-border-subtle bg-bg-secondary px-3.5 py-2.5 text-sm text-text-primary focus:border-accent focus:outline-none"
                  />
                </div>
              </div>

              <TagInput
                id="edu-coursework"
                label="Relevant Coursework"
                values={form.coursework}
                onChange={(next) => setForm((p) => ({ ...p, coursework: next }))}
                placeholder="e.g. Data Structures & Algorithms"
              />

              <TagInput
                id="edu-achievements"
                label="Academic Achievements (Only verified)"
                values={form.achievements}
                onChange={(next) => setForm((p) => ({ ...p, achievements: next }))}
                placeholder="Add verified academic achievement..."
              />

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="edu-cgpa"
                    className="block text-xs font-semibold uppercase tracking-wider text-text-secondary"
                  >
                    CGPA (Optional)
                  </label>
                  <input
                    id="edu-cgpa"
                    type="text"
                    value={form.cgpa ?? ''}
                    onChange={(e) => setForm((p) => ({ ...p, cgpa: e.target.value }))}
                    placeholder="Leave blank if not displaying"
                    className="mt-2 w-full rounded-xl border border-border-subtle bg-bg-secondary px-3.5 py-2.5 text-sm text-text-primary focus:border-accent focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="edu-order"
                    className="block text-xs font-semibold uppercase tracking-wider text-text-secondary"
                  >
                    Display Order
                  </label>
                  <input
                    id="edu-order"
                    type="number"
                    value={form.display_order}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, display_order: Number(e.target.value) || 0 }))
                    }
                    className="mt-2 w-full rounded-xl border border-border-subtle bg-bg-secondary px-3.5 py-2.5 text-sm text-text-primary focus:border-accent focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex flex-wrap gap-6 pt-1">
                <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-text-primary">
                  <input
                    type="checkbox"
                    checked={form.show_cgpa}
                    onChange={(e) => setForm((p) => ({ ...p, show_cgpa: e.target.checked }))}
                    className="h-4 w-4 rounded accent-accent"
                  />
                  <span>Approve &amp; Show CGPA Publicly</span>
                </label>

                <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-text-primary">
                  <input
                    type="checkbox"
                    checked={form.published}
                    onChange={(e) => setForm((p) => ({ ...p, published: e.target.checked }))}
                    className="h-4 w-4 rounded accent-accent"
                  />
                  <span>Published on Portfolio</span>
                </label>
              </div>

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
                  <span>{editingId ? 'Save Changes' : 'Save Education'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
