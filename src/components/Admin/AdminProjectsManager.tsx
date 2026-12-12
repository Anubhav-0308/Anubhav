import {
  AlertTriangle,
  Edit3,
  ExternalLink,
  Eye,
  EyeOff,
  Github,
  Loader2,
  Plus,
  Star,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { useState, type ChangeEvent, type FormEvent } from 'react';
import {
  adminCreateProject,
  adminDeleteProject,
  adminUpdateProject,
  deletePortfolioFile,
  generateSlug,
  uploadPortfolioFile,
  type ProjectInput,
} from '../../services/adminService';
import type { Project } from '../../types/portfolio';
import { TagInput } from './TagInput';

interface AdminProjectsManagerProps {
  projects: Project[];
  onRefresh: () => Promise<void>;
}

const EMPTY_FORM: ProjectInput = {
  title: '',
  slug: '',
  description: '',
  long_description: '',
  problem_statement: '',
  solution: '',
  key_features: [],
  category: null,
  technologies: [],
  tags: [],
  thumbnail_url: null,
  screenshots: [],
  github_url: '',
  live_url: '',
  featured: false,
  published: true,
  display_order: 0,
};

export function AdminProjectsManager({ projects, onRefresh }: AdminProjectsManagerProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState<ProjectInput>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [uploadingThumb, setUploadingThumb] = useState(false);
  const [uploadingShots, setUploadingShots] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const openCreateForm = () => {
    setEditingId(null);
    setForm({
      ...EMPTY_FORM,
      display_order: projects.length + 1,
    });
    setError(null);
    setFormOpen(true);
  };

  const openEditForm = (project: Project) => {
    setEditingId(project.id);
    setForm({
      title: project.title,
      slug: project.slug,
      description: project.description,
      long_description: project.long_description ?? '',
      problem_statement: project.problem_statement ?? '',
      solution: project.solution ?? '',
      key_features: [...project.key_features],
      category: project.category,
      technologies: [...project.technologies],
      tags: [...project.tags],
      thumbnail_url: project.thumbnail_url,
      screenshots: [...project.screenshots],
      github_url: project.github_url ?? '',
      live_url: project.live_url ?? '',
      featured: project.featured,
      published: project.published,
      display_order: project.display_order,
    });
    setError(null);
    setFormOpen(true);
  };

  const handleTitleChange = (title: string) => {
    setForm((prev) => ({
      ...prev,
      title,
      slug: editingId ? prev.slug : generateSlug(title),
    }));
  };

  const handleThumbnailUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingThumb(true);
    setError(null);
    try {
      const { publicUrl } = await uploadPortfolioFile('project-images', file, 'thumbnails');
      setForm((prev) => ({ ...prev, thumbnail_url: publicUrl }));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to upload thumbnail.');
    } finally {
      setUploadingThumb(false);
      e.target.value = '';
    }
  };

  const handleScreenshotsUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;
    setUploadingShots(true);
    setError(null);
    try {
      const uploadedUrls: string[] = [];
      for (const file of files) {
        const { publicUrl } = await uploadPortfolioFile('project-images', file, 'screenshots');
        uploadedUrls.push(publicUrl);
      }
      setForm((prev) => ({
        ...prev,
        screenshots: [...prev.screenshots, ...uploadedUrls],
      }));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to upload screenshots.');
    } finally {
      setUploadingShots(false);
      e.target.value = '';
    }
  };

  const handleRemoveThumbnail = async () => {
    const current = form.thumbnail_url;
    setForm((prev) => ({ ...prev, thumbnail_url: null }));
    if (current) {
      await deletePortfolioFile('project-images', current);
    }
  };

  const handleRemoveScreenshot = async (urlToRemove: string) => {
    setForm((prev) => ({
      ...prev,
      screenshots: prev.screenshots.filter((u) => u !== urlToRemove),
    }));
    await deletePortfolioFile('project-images', urlToRemove);
  };

  const copyTechnologiesToTags = () => {
    const merged = [...form.tags];
    form.technologies.forEach((tech) => {
      if (!merged.some((t) => t.toLowerCase() === tech.toLowerCase())) {
        merged.push(tech);
      }
    });
    setForm((prev) => ({ ...prev, tags: merged }));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (saving) return;
    setError(null);

    if (form.title.trim().length < 2) {
      setError('Project title must be at least 2 characters.');
      return;
    }
    if (form.description.trim().length < 10) {
      setError('Short description must be at least 10 characters.');
      return;
    }

    setSaving(true);
    try {
      if (editingId) {
        await adminUpdateProject(editingId, form);
      } else {
        await adminCreateProject(form);
      }
      await onRefresh();
      setFormOpen(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save project.');
    } finally {
      setSaving(false);
    }
  };

  const handleTogglePublished = async (project: Project) => {
    setBusyId(project.id);
    try {
      await adminUpdateProject(project.id, { published: !project.published });
      await onRefresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update publish status.');
    } finally {
      setBusyId(null);
    }
  };

  const handleToggleFeatured = async (project: Project) => {
    setBusyId(project.id);
    try {
      await adminUpdateProject(project.id, { featured: !project.featured });
      await onRefresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update featured status.');
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (project: Project) => {
    if (!window.confirm(`Delete "${project.title}"? This will also remove its uploaded images.`)) {
      return;
    }
    setBusyId(project.id);
    try {
      await adminDeleteProject(project);
      await onRefresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete project.');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-text-primary">Projects ({projects.length})</h2>
          <p className="text-xs text-text-secondary">
            Manage projects, dynamic filter tags, thumbnails, screenshots, and publish visibility.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateForm}
          className="inline-flex items-center gap-2 rounded-xl bg-accent px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-accent-hover"
        >
          <Plus className="h-4 w-4" />
          <span>Add Project</span>
        </button>
      </div>

      {error && !formOpen && (
        <div className="flex items-start gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-xs text-rose-900 dark:text-rose-200">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
          <span>{error}</span>
        </div>
      )}

      {/* Projects List */}
      {projects.length === 0 ? (
        <div className="surface-card rounded-2xl p-10 text-center">
          <p className="text-sm text-text-secondary">
            No projects found in Supabase. Click &ldquo;Add Project&rdquo; to create one.
          </p>
        </div>
      ) : (
        <div className="grid gap-4">
          {projects.map((project) => {
            const isBusy = busyId === project.id;
            return (
              <div
                key={project.id}
                className="surface-card flex flex-col gap-4 rounded-2xl p-5 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex min-w-0 items-start gap-4">
                  {project.thumbnail_url ? (
                    <img
                      src={project.thumbnail_url}
                      alt={project.title}
                      className="h-16 w-24 shrink-0 rounded-xl border border-border-subtle object-cover"
                    />
                  ) : (
                    <div className="flex h-16 w-24 shrink-0 items-center justify-center rounded-xl border border-border-subtle bg-bg-secondary text-xs text-text-secondary">
                      No Image
                    </div>
                  )}

                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded bg-bg-secondary px-2 py-0.5 font-mono text-[11px] text-text-secondary">
                        #{project.display_order}
                      </span>
                      <h3 className="truncate text-base font-bold text-text-primary">
                        {project.title}
                      </h3>
                      {project.featured && (
                        <span className="rounded-md bg-amber-500/15 px-2 py-0.5 text-[11px] font-medium text-amber-400">
                          Featured
                        </span>
                      )}
                      <span
                        className={`rounded-md px-2 py-0.5 text-[11px] font-medium ${
                          project.published
                            ? 'bg-emerald-500/10 text-emerald-400'
                            : 'bg-bg-secondary text-text-secondary'
                        }`}
                      >
                        {project.published ? 'Published' : 'Unpublished'}
                      </span>
                    </div>

                    <p className="mt-1 line-clamp-1 text-xs text-text-secondary">
                      {project.description}
                    </p>

                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {project.tags.map((tag) => (
                        <span
                          key={tag}
                          className="rounded bg-accent-soft px-2 py-0.5 font-mono text-[11px] text-accent"
                        >
                          {tag}
                        </span>
                      ))}
                      {project.technologies.map((tech) => (
                        <span
                          key={tech}
                          className="rounded border border-border-subtle bg-bg-secondary px-2 py-0.5 font-mono text-[11px] text-text-secondary"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex flex-wrap items-center gap-2">
                  {project.github_url && (
                    <a
                      href={project.github_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="GitHub repository"
                      className="rounded-lg border border-border-subtle bg-bg-secondary p-2 text-text-secondary hover:text-text-primary"
                    >
                      <Github className="h-4 w-4" />
                    </a>
                  )}
                  {project.live_url && (
                    <a
                      href={project.live_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="Live demo"
                      className="rounded-lg border border-border-subtle bg-bg-secondary p-2 text-text-secondary hover:text-text-primary"
                    >
                      <ExternalLink className="h-4 w-4" />
                    </a>
                  )}
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => handleToggleFeatured(project)}
                    title={project.featured ? 'Unmark featured' : 'Mark featured'}
                    className={`rounded-lg border border-border-subtle p-2 transition-colors ${
                      project.featured
                        ? 'bg-amber-500/15 text-amber-400'
                        : 'bg-bg-secondary text-text-secondary hover:text-text-primary'
                    }`}
                  >
                    <Star className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => handleTogglePublished(project)}
                    title={project.published ? 'Unpublish project' : 'Publish project'}
                    className="rounded-lg border border-border-subtle bg-bg-secondary p-2 text-text-secondary hover:text-text-primary"
                  >
                    {project.published ? (
                      <Eye className="h-4 w-4 text-emerald-400" />
                    ) : (
                      <EyeOff className="h-4 w-4" />
                    )}
                  </button>
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => openEditForm(project)}
                    className="inline-flex items-center gap-1 rounded-lg border border-border-subtle bg-bg-secondary px-3 py-2 text-xs font-medium text-text-primary hover:border-accent"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => handleDelete(project)}
                    aria-label={`Delete ${project.title}`}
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

      {/* Create / Edit Project Modal */}
      {formOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label={editingId ? 'Edit Project' : 'Add Project'}
        >
          <div className="surface-card relative max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-2xl p-6 sm:p-8">
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              aria-label="Close project form"
              className="absolute right-5 top-5 rounded-lg border border-border-subtle bg-bg-secondary p-2 text-text-secondary hover:text-text-primary"
            >
              <X className="h-4 w-4" />
            </button>

            <h3 className="text-xl font-bold text-text-primary">
              {editingId ? 'Edit Project' : 'Add New Project'}
            </h3>

            <form onSubmit={handleSubmit} className="mt-6 space-y-5">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="proj-title"
                    className="block text-xs font-semibold uppercase tracking-wider text-text-secondary"
                  >
                    Project Title *
                  </label>
                  <input
                    id="proj-title"
                    type="text"
                    required
                    value={form.title}
                    onChange={(e) => handleTitleChange(e.target.value)}
                    placeholder="e.g. Smart Crop Disease Detector"
                    className="mt-2 w-full rounded-xl border border-border-subtle bg-bg-secondary px-3.5 py-2.5 text-sm text-text-primary focus:border-accent focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="proj-slug"
                    className="block text-xs font-semibold uppercase tracking-wider text-text-secondary"
                  >
                    Slug *
                  </label>
                  <input
                    id="proj-slug"
                    type="text"
                    required
                    value={form.slug}
                    onChange={(e) => setForm((p) => ({ ...p, slug: e.target.value }))}
                    placeholder="smart-crop-disease-detector"
                    className="mt-2 w-full rounded-xl border border-border-subtle bg-bg-secondary px-3.5 py-2.5 font-mono text-sm text-text-primary focus:border-accent focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="proj-desc"
                  className="block text-xs font-semibold uppercase tracking-wider text-text-secondary"
                >
                  Short Description * (10–500 chars)
                </label>
                <textarea
                  id="proj-desc"
                  rows={2}
                  required
                  value={form.description}
                  onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
                  placeholder="Concise summary displayed on the project card."
                  className="mt-2 w-full rounded-xl border border-border-subtle bg-bg-secondary px-3.5 py-2.5 text-sm text-text-primary focus:border-accent focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="proj-long"
                  className="block text-xs font-semibold uppercase tracking-wider text-text-secondary"
                >
                  Detailed Overview
                </label>
                <textarea
                  id="proj-long"
                  rows={3}
                  value={form.long_description ?? ''}
                  onChange={(e) => setForm((p) => ({ ...p, long_description: e.target.value }))}
                  placeholder="Full overview displayed inside the View Details modal."
                  className="mt-2 w-full rounded-xl border border-border-subtle bg-bg-secondary px-3.5 py-2.5 text-sm text-text-primary focus:border-accent focus:outline-none"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="proj-problem"
                    className="block text-xs font-semibold uppercase tracking-wider text-text-secondary"
                  >
                    Problem Statement (Optional)
                  </label>
                  <textarea
                    id="proj-problem"
                    rows={2}
                    value={form.problem_statement ?? ''}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, problem_statement: e.target.value }))
                    }
                    className="mt-2 w-full rounded-xl border border-border-subtle bg-bg-secondary px-3.5 py-2.5 text-sm text-text-primary focus:border-accent focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="proj-solution"
                    className="block text-xs font-semibold uppercase tracking-wider text-text-secondary"
                  >
                    Solution (Optional)
                  </label>
                  <textarea
                    id="proj-solution"
                    rows={2}
                    value={form.solution ?? ''}
                    onChange={(e) => setForm((p) => ({ ...p, solution: e.target.value }))}
                    className="mt-2 w-full rounded-xl border border-border-subtle bg-bg-secondary px-3.5 py-2.5 text-sm text-text-primary focus:border-accent focus:outline-none"
                  />
                </div>
              </div>

              <TagInput
                id="proj-features"
                label="Key Features"
                values={form.key_features}
                onChange={(next) => setForm((p) => ({ ...p, key_features: next }))}
                placeholder="Add a key feature and press Enter..."
              />

              <TagInput
                id="proj-tech"
                label="Technologies Used"
                values={form.technologies}
                onChange={(next) => setForm((p) => ({ ...p, technologies: next }))}
                placeholder="e.g. React, TypeScript, Supabase..."
              />

              <div>
                <TagInput
                  id="proj-tags"
                  label="Dynamic Filter Tags (Controls Public Filter Buttons)"
                  values={form.tags}
                  onChange={(next) => setForm((p) => ({ ...p, tags: next }))}
                  placeholder="e.g. React, Python, AI/ML, Full-Stack..."
                  helperText="Filter buttons on the public portfolio are generated automatically from these tags."
                />
                {form.technologies.length > 0 && (
                  <button
                    type="button"
                    onClick={copyTechnologiesToTags}
                    className="mt-2 text-xs font-medium text-accent hover:underline"
                  >
                    + Copy Technologies into Filter Tags
                  </button>
                )}
              </div>

              {/* Thumbnail Upload */}
              <div className="rounded-xl border border-border-subtle bg-bg-secondary p-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-text-secondary">
                  Project Thumbnail
                </p>
                <div className="mt-3 flex flex-wrap items-center gap-4">
                  {form.thumbnail_url && (
                    <div className="relative">
                      <img
                        src={form.thumbnail_url}
                        alt="Thumbnail preview"
                        className="h-20 w-32 rounded-lg border border-border-subtle object-cover"
                      />
                      <button
                        type="button"
                        onClick={handleRemoveThumbnail}
                        aria-label="Remove thumbnail"
                        className="absolute -right-2 -top-2 rounded-full bg-rose-500 p-1 text-white"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </div>
                  )}

                  <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-border-strong bg-bg-card px-4 py-2 text-xs font-semibold text-text-primary hover:border-accent">
                    {uploadingThumb ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Upload className="h-4 w-4 text-accent" />
                    )}
                    <span>{uploadingThumb ? 'Uploading...' : 'Upload Thumbnail'}</span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/avif"
                      onChange={handleThumbnailUpload}
                      disabled={uploadingThumb}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              {/* Screenshots Upload */}
              <div className="rounded-xl border border-border-subtle bg-bg-secondary p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-xs font-semibold uppercase tracking-wider text-text-secondary">
                    Project Screenshots ({form.screenshots.length})
                  </p>
                  <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-border-strong bg-bg-card px-3.5 py-2 text-xs font-semibold text-text-primary hover:border-accent">
                    {uploadingShots ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Upload className="h-4 w-4 text-accent" />
                    )}
                    <span>{uploadingShots ? 'Uploading...' : 'Upload Screenshots'}</span>
                    <input
                      type="file"
                      multiple
                      accept="image/jpeg,image/png,image/webp,image/avif"
                      onChange={handleScreenshotsUpload}
                      disabled={uploadingShots}
                      className="hidden"
                    />
                  </label>
                </div>

                {form.screenshots.length > 0 && (
                  <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
                    {form.screenshots.map((shotUrl, idx) => (
                      <div key={`${shotUrl}-${idx}`} className="relative">
                        <img
                          src={shotUrl}
                          alt={`Screenshot ${idx + 1}`}
                          className="h-24 w-full rounded-lg border border-border-subtle object-cover"
                        />
                        <button
                          type="button"
                          onClick={() => handleRemoveScreenshot(shotUrl)}
                          aria-label={`Remove screenshot ${idx + 1}`}
                          className="absolute right-1.5 top-1.5 rounded-full bg-rose-500 p-1 text-white"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label
                    htmlFor="proj-github"
                    className="block text-xs font-semibold uppercase tracking-wider text-text-secondary"
                  >
                    GitHub URL
                  </label>
                  <input
                    id="proj-github"
                    type="url"
                    value={form.github_url ?? ''}
                    onChange={(e) => setForm((p) => ({ ...p, github_url: e.target.value }))}
                    placeholder="https://github.com/..."
                    className="mt-2 w-full rounded-xl border border-border-subtle bg-bg-secondary px-3.5 py-2 text-sm text-text-primary focus:border-accent focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="proj-live"
                    className="block text-xs font-semibold uppercase tracking-wider text-text-secondary"
                  >
                    Live Demo URL
                  </label>
                  <input
                    id="proj-live"
                    type="url"
                    value={form.live_url ?? ''}
                    onChange={(e) => setForm((p) => ({ ...p, live_url: e.target.value }))}
                    placeholder="https://..."
                    className="mt-2 w-full rounded-xl border border-border-subtle bg-bg-secondary px-3.5 py-2 text-sm text-text-primary focus:border-accent focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="proj-order"
                    className="block text-xs font-semibold uppercase tracking-wider text-text-secondary"
                  >
                    Display Order
                  </label>
                  <input
                    id="proj-order"
                    type="number"
                    value={form.display_order}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, display_order: Number(e.target.value) || 0 }))
                    }
                    className="mt-2 w-full rounded-xl border border-border-subtle bg-bg-secondary px-3.5 py-2 text-sm text-text-primary focus:border-accent focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex flex-wrap gap-6 pt-1">
                <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-text-primary">
                  <input
                    type="checkbox"
                    checked={form.featured}
                    onChange={(e) => setForm((p) => ({ ...p, featured: e.target.checked }))}
                    className="h-4 w-4 rounded accent-accent"
                  />
                  <span>Featured Project</span>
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
                  <span>{editingId ? 'Save Changes' : 'Create Project'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
