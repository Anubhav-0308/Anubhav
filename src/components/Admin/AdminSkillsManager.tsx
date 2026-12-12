import {
  AlertTriangle,
  Edit3,
  Eye,
  EyeOff,
  Loader2,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import { useMemo, useState, type FormEvent } from 'react';
import {
  adminCreateSkill,
  adminDeleteSkill,
  adminUpdateSkill,
  type SkillInput,
} from '../../services/adminService';
import type { SkillRecord } from '../../types/portfolio';
import { TechIcon } from '../common/TechIcon';
import { AVAILABLE_ICON_OPTIONS } from '../common/techIconOptions';

interface AdminSkillsManagerProps {
  skills: SkillRecord[];
  onRefresh: () => Promise<void>;
}

const DEFAULT_CATEGORIES = [
  'Programming Languages',
  'Frontend',
  'Backend',
  'Databases',
  'AI / Machine Learning',
  'Mobile Development',
  'Tools',
];

const EMPTY_FORM: SkillInput = {
  name: '',
  category: 'Programming Languages',
  icon_key: 'code',
  proficiency_label: null,
  display_order: 0,
  published: true,
};

export function AdminSkillsManager({ skills, onRefresh }: AdminSkillsManagerProps) {
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<SkillInput>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const categorySuggestions = useMemo(() => {
    const set = new Set<string>(DEFAULT_CATEGORIES);
    skills.forEach((s) => set.add(s.category));
    return Array.from(set);
  }, [skills]);

  const openCreate = () => {
    setEditingId(null);
    setForm({ ...EMPTY_FORM, display_order: skills.length + 1 });
    setError(null);
    setFormOpen(true);
  };

  const openEdit = (skill: SkillRecord) => {
    setEditingId(skill.id);
    setForm({
      name: skill.name,
      category: skill.category,
      icon_key: skill.icon_key,
      proficiency_label: skill.proficiency_label ?? '',
      display_order: skill.display_order,
      published: skill.published,
    });
    setError(null);
    setFormOpen(true);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (saving) return;
    setError(null);

    if (!form.name.trim() || form.category.trim().length < 2) {
      setError('Skill name and category are required.');
      return;
    }

    setSaving(true);
    try {
      if (editingId) {
        await adminUpdateSkill(editingId, form);
      } else {
        await adminCreateSkill(form);
      }
      await onRefresh();
      setFormOpen(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save skill.');
    } finally {
      setSaving(false);
    }
  };

  const handleTogglePublished = async (skill: SkillRecord) => {
    setBusyId(skill.id);
    try {
      await adminUpdateSkill(skill.id, { published: !skill.published });
      await onRefresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update visibility.');
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (skill: SkillRecord) => {
    if (!window.confirm(`Delete skill "${skill.name}"?`)) return;
    setBusyId(skill.id);
    try {
      await adminDeleteSkill(skill.id);
      await onRefresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete skill.');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-text-primary">Skills ({skills.length})</h2>
          <p className="text-xs text-text-secondary">
            Add, edit, reorder, categorize, and publish or hide technical skills in real time.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 rounded-xl bg-accent px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-accent-hover"
        >
          <Plus className="h-4 w-4" />
          <span>Add Skill</span>
        </button>
      </div>

      {error && !formOpen && (
        <div className="flex items-start gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-xs text-rose-900 dark:text-rose-200">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
          <span>{error}</span>
        </div>
      )}

      {skills.length === 0 ? (
        <div className="surface-card rounded-2xl p-10 text-center">
          <p className="text-sm text-text-secondary">
            No skills found in the Supabase <code className="font-mono">skills</code> table yet.
            Click &ldquo;Add Skill&rdquo; or run <code className="font-mono">supabase/seed.sql</code>.
          </p>
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {skills.map((skill) => {
            const isBusy = busyId === skill.id;
            return (
              <div
                key={skill.id}
                className="surface-card flex items-center justify-between gap-3 rounded-2xl p-4"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-bg-secondary">
                    <TechIcon iconKey={skill.icon_key} className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="font-mono text-[11px] text-text-secondary">
                        #{skill.display_order}
                      </span>
                      <p className="truncate text-sm font-bold text-text-primary">{skill.name}</p>
                    </div>
                    <p className="truncate text-xs text-text-secondary">{skill.category}</p>
                    {skill.proficiency_label && (
                      <p className="truncate text-[11px] text-accent">{skill.proficiency_label}</p>
                    )}
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-1.5">
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => handleTogglePublished(skill)}
                    title={skill.published ? 'Hide skill' : 'Publish skill'}
                    className="rounded-lg border border-border-subtle bg-bg-secondary p-1.5 text-text-secondary hover:text-text-primary"
                  >
                    {skill.published ? (
                      <Eye className="h-4 w-4 text-emerald-400" />
                    ) : (
                      <EyeOff className="h-4 w-4" />
                    )}
                  </button>
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => openEdit(skill)}
                    aria-label={`Edit ${skill.name}`}
                    className="rounded-lg border border-border-subtle bg-bg-secondary p-1.5 text-text-primary hover:border-accent"
                  >
                    <Edit3 className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => handleDelete(skill)}
                    aria-label={`Delete ${skill.name}`}
                    className="rounded-lg border border-border-subtle bg-bg-secondary p-1.5 text-rose-400 hover:border-rose-500/50 hover:bg-rose-500/10"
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

      {/* Add / Edit Skill Modal */}
      {formOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label={editingId ? 'Edit Skill' : 'Add Skill'}
        >
          <div className="surface-card relative w-full max-w-lg rounded-2xl p-6 sm:p-8">
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              aria-label="Close skill form"
              className="absolute right-5 top-5 rounded-lg border border-border-subtle bg-bg-secondary p-2 text-text-secondary hover:text-text-primary"
            >
              <X className="h-4 w-4" />
            </button>

            <h3 className="text-xl font-bold text-text-primary">
              {editingId ? 'Edit Skill' : 'Add New Skill'}
            </h3>

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div>
                <label
                  htmlFor="skill-name"
                  className="block text-xs font-semibold uppercase tracking-wider text-text-secondary"
                >
                  Skill Name *
                </label>
                <input
                  id="skill-name"
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                  placeholder="e.g. TypeScript"
                  className="mt-2 w-full rounded-xl border border-border-subtle bg-bg-secondary px-3.5 py-2.5 text-sm text-text-primary focus:border-accent focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="skill-category"
                  className="block text-xs font-semibold uppercase tracking-wider text-text-secondary"
                >
                  Category *
                </label>
                <input
                  id="skill-category"
                  list="skill-category-options"
                  type="text"
                  required
                  value={form.category}
                  onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}
                  placeholder="Select or enter a category"
                  className="mt-2 w-full rounded-xl border border-border-subtle bg-bg-secondary px-3.5 py-2.5 text-sm text-text-primary focus:border-accent focus:outline-none"
                />
                <datalist id="skill-category-options">
                  {categorySuggestions.map((cat) => (
                    <option key={cat} value={cat} />
                  ))}
                </datalist>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="skill-icon"
                    className="block text-xs font-semibold uppercase tracking-wider text-text-secondary"
                  >
                    Technology Icon
                  </label>
                  <div className="mt-2 flex items-center gap-2.5">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-border-subtle bg-bg-secondary">
                      <TechIcon iconKey={form.icon_key} className="h-5 w-5" />
                    </div>
                    <select
                      id="skill-icon"
                      value={form.icon_key}
                      onChange={(e) => setForm((p) => ({ ...p, icon_key: e.target.value }))}
                      className="w-full rounded-xl border border-border-subtle bg-bg-secondary px-3 py-2.5 text-sm text-text-primary focus:border-accent focus:outline-none"
                    >
                      {AVAILABLE_ICON_OPTIONS.map((opt) => (
                        <option key={opt.key} value={opt.key}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="skill-order"
                    className="block text-xs font-semibold uppercase tracking-wider text-text-secondary"
                  >
                    Display Order
                  </label>
                  <input
                    id="skill-order"
                    type="number"
                    value={form.display_order}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, display_order: Number(e.target.value) || 0 }))
                    }
                    className="mt-2 w-full rounded-xl border border-border-subtle bg-bg-secondary px-3.5 py-2.5 text-sm text-text-primary focus:border-accent focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="skill-label"
                  className="block text-xs font-semibold uppercase tracking-wider text-text-secondary"
                >
                  Proficiency Label (Optional)
                </label>
                <input
                  id="skill-label"
                  type="text"
                  value={form.proficiency_label ?? ''}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, proficiency_label: e.target.value || null }))
                  }
                  placeholder="e.g. Exploring, Primary for AI/ML"
                  className="mt-2 w-full rounded-xl border border-border-subtle bg-bg-secondary px-3.5 py-2.5 text-sm text-text-primary focus:border-accent focus:outline-none"
                />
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
                  <span>{editingId ? 'Save Changes' : 'Add Skill'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
