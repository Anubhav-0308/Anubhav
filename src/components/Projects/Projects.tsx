import { motion, useReducedMotion } from 'framer-motion';
import {
  AlertCircle,
  ArrowUpRight,
  ExternalLink,
  FolderGit2,
  Github,
  Search,
  X,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import type { DataSourceStatus } from '../../services/portfolioService';
import type { Project } from '../../types/portfolio';
import { SectionHeader } from '../common/SectionHeader';
import { ProjectModal } from './ProjectModal';

const ALL_FILTER = 'All Projects';

interface ProjectsProps {
  projects: Project[];
  loading: boolean;
  source: DataSourceStatus;
  error: string | null;
  onViewProjectDetails: (project: Project) => void;
}

export function Projects({
  projects,
  loading,
  source,
  error,
  onViewProjectDetails,
}: ProjectsProps) {
  const prefersReducedMotion = useReducedMotion();
  const [selectedTag, setSelectedTag] = useState<string>(ALL_FILTER);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeProject, setActiveProject] = useState<Project | null>(null);

  // Dynamically generate non-empty filter options from project tags stored in Supabase.
  // If no custom tags exist across projects, only "All Projects" is displayed.
  const dynamicTags = useMemo(() => {
    const seen = new Map<string, string>();
    projects.forEach((project) => {
      project.tags.forEach((rawTag) => {
        const clean = rawTag.trim();
        if (!clean) return;
        const lower = clean.toLowerCase();
        if (!seen.has(lower)) {
          seen.set(lower, clean);
        }
      });
    });
    return Array.from(seen.values());
  }, [projects]);

  const filterButtons = useMemo(() => [ALL_FILTER, ...dynamicTags], [dynamicTags]);

  // If the currently selected tag is removed after an edit/delete, snap back to All Projects
  const activeFilter = useMemo(() => {
    if (selectedTag === ALL_FILTER) return ALL_FILTER;
    const stillExists = dynamicTags.some(
      (tag) => tag.toLowerCase() === selectedTag.toLowerCase()
    );
    return stillExists ? selectedTag : ALL_FILTER;
  }, [selectedTag, dynamicTags]);

  const filteredProjects = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return projects.filter((project) => {
      const matchesTag =
        activeFilter === ALL_FILTER ||
        project.tags.some((t) => t.trim().toLowerCase() === activeFilter.toLowerCase());

      if (!matchesTag) return false;
      if (!query) return true;

      const haystack = [
        project.title,
        project.description,
        project.category ?? '',
        ...project.tags,
        ...project.technologies,
      ]
        .join(' ')
        .toLowerCase();

      return haystack.includes(query);
    });
  }, [projects, activeFilter, searchQuery]);

  const handleOpenProject = (project: Project) => {
    setActiveProject(project);
    onViewProjectDetails(project);
  };

  const resetFilters = () => {
    setSelectedTag(ALL_FILTER);
    setSearchQuery('');
  };

  return (
    <section
      id="projects"
      className="border-b border-border-subtle bg-bg-secondary/40 py-20 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <SectionHeader
          eyebrow="Projects"
          title="Selected engineering work"
          description="Projects and filter tags are loaded dynamically from Supabase. Search by keyword or filter by tag."
        />

        {source === 'unconfigured' && (
          <div className="mt-6 flex items-start gap-3 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-xs text-amber-900 dark:text-amber-200">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
            <p>
              Supabase environment variables are not configured in this environment. Displaying
              verified local fallback data. Configure <code className="font-mono">VITE_SUPABASE_URL</code>{' '}
              and <code className="font-mono">VITE_SUPABASE_ANON_KEY</code> to load live database records.
            </p>
          </div>
        )}

        {error && (
          <div className="mt-6 flex items-start gap-3 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-xs text-rose-900 dark:text-rose-200">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
            <p>Unable to load live projects from Supabase ({error}). Showing fallback project data.</p>
          </div>
        )}

        {/* Dynamic Filter & Search Bar */}
        <div className="mt-10 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div
            role="tablist"
            aria-label="Filter projects by tag"
            className="flex flex-wrap gap-2"
          >
            {filterButtons.map((tagLabel) => {
              const isSelected = activeFilter.toLowerCase() === tagLabel.toLowerCase();
              return (
                <button
                  key={tagLabel}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setSelectedTag(tagLabel)}
                  className={`rounded-full px-4 py-2 text-xs font-medium transition-colors sm:text-sm ${
                    isSelected
                      ? 'bg-accent text-white'
                      : 'border border-border-subtle bg-bg-card text-text-secondary hover:border-border-strong hover:text-text-primary'
                  }`}
                >
                  {tagLabel}
                </button>
              );
            })}
          </div>

          <div className="relative w-full lg:w-72">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-text-secondary" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search projects or tech..."
              aria-label="Search projects"
              className="w-full rounded-xl border border-border-subtle bg-bg-card py-2.5 pl-10 pr-9 text-sm text-text-primary placeholder:text-text-secondary focus:border-accent focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-text-secondary hover:text-text-primary"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Projects Grid */}
        {loading ? (
          <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="surface-card h-80 animate-pulse rounded-2xl p-6"
              >
                <div className="h-36 rounded-xl bg-bg-secondary" />
                <div className="mt-4 h-5 w-2/3 rounded bg-bg-secondary" />
                <div className="mt-2 h-4 w-full rounded bg-bg-secondary" />
                <div className="mt-2 h-4 w-4/5 rounded bg-bg-secondary" />
              </div>
            ))}
          </div>
        ) : filteredProjects.length === 0 ? (
          <div className="surface-card mt-10 flex flex-col items-center justify-center rounded-2xl px-6 py-16 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-accent-soft text-accent">
              <FolderGit2 className="h-6 w-6" />
            </div>
            <h3 className="mt-4 text-lg font-semibold text-text-primary">
              No matching projects found
            </h3>
            <p className="mt-1.5 max-w-md text-sm text-text-secondary">
              {projects.length === 0
                ? 'No published projects are available yet.'
                : `No projects match the current filter (${activeFilter})${searchQuery ? ` and search "${searchQuery}"` : ''}.`}
            </p>
            {(activeFilter !== ALL_FILTER || searchQuery) && (
              <button
                type="button"
                onClick={resetFilters}
                className="mt-5 rounded-xl border border-border-strong bg-bg-secondary px-4 py-2 text-sm font-medium text-text-primary transition-colors hover:border-accent"
              >
                Reset Filters
              </button>
            )}
          </div>
        ) : (
          <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredProjects.map((project, idx) => (
              <motion.article
                key={project.id}
                initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.4, delay: Math.min(idx * 0.06, 0.24) }}
                className="surface-card surface-card-hover group flex flex-col overflow-hidden rounded-2xl"
              >
                {/* Thumbnail or Clean Editorial Card Banner */}
                <div className="relative aspect-[16/9] w-full overflow-hidden border-b border-border-subtle bg-bg-secondary">
                  {project.thumbnail_url ? (
                    <img
                      src={project.thumbnail_url}
                      alt={`${project.title} thumbnail`}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full w-full flex-col justify-between bg-gradient-to-br from-bg-secondary via-bg-card to-accent-soft p-5">
                      <div className="flex items-center justify-between gap-2">
                        {project.tags[0] ? (
                          <span className="rounded-md bg-accent-soft px-2.5 py-1 font-mono text-[11px] font-medium text-accent">
                            {project.tags[0]}
                          </span>
                        ) : (
                          <span className="rounded-md bg-accent-soft px-2.5 py-1 font-mono text-[11px] font-medium text-accent">
                            Project
                          </span>
                        )}
                        {project.featured && (
                          <span className="rounded-md border border-border-subtle bg-bg-card px-2 py-0.5 text-[11px] font-medium text-text-secondary">
                            Featured
                          </span>
                        )}
                      </div>
                      <div>
                        <p className="font-mono text-xs text-text-secondary">Project Preview</p>
                        <p className="mt-0.5 line-clamp-1 text-base font-semibold text-text-primary">
                          {project.title}
                        </p>
                      </div>
                    </div>
                  )}
                </div>

                {/* Card Body */}
                <div className="flex flex-1 flex-col p-6">
                  {(project.tags.length > 0 || project.featured) && (
                    <div className="flex flex-wrap items-center gap-1.5">
                      {project.tags.slice(0, 3).map((tag) => (
                        <span
                          key={tag}
                          className="rounded-md bg-accent-soft px-2.5 py-0.5 font-mono text-xs font-medium text-accent"
                        >
                          {tag}
                        </span>
                      ))}
                      {project.featured && (
                        <span className="rounded-md border border-border-subtle bg-bg-secondary px-2 py-0.5 text-[11px] font-medium text-text-secondary">
                          Featured
                        </span>
                      )}
                    </div>
                  )}

                  <h3 className="mt-3 text-lg font-bold tracking-tight text-text-primary">
                    {project.title}
                  </h3>

                  <p className="mt-2 line-clamp-3 flex-1 text-sm leading-relaxed text-text-secondary">
                    {project.description}
                  </p>

                  {project.technologies.length > 0 && (
                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {project.technologies.slice(0, 5).map((tech) => (
                        <span
                          key={tech}
                          className="rounded-md border border-border-subtle bg-bg-secondary px-2 py-0.5 font-mono text-[11px] text-text-secondary"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  )}

                  {/* Card Footer Actions */}
                  <div className="mt-6 flex items-center justify-between gap-2 border-t border-border-subtle pt-4">
                    <div className="flex items-center gap-2">
                      {project.github_url && (
                        <a
                          href={project.github_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`${project.title} GitHub repository`}
                          className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border-subtle bg-bg-secondary text-text-secondary transition-colors hover:border-border-strong hover:text-text-primary"
                        >
                          <Github className="h-4 w-4" />
                        </a>
                      )}
                      {project.live_url && (
                        <a
                          href={project.live_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`${project.title} live demo`}
                          className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border-subtle bg-bg-secondary text-text-secondary transition-colors hover:border-border-strong hover:text-text-primary"
                        >
                          <ExternalLink className="h-4 w-4" />
                        </a>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => handleOpenProject(project)}
                      className="inline-flex items-center gap-1.5 rounded-full bg-accent-soft px-3.5 py-2 text-xs font-semibold text-accent transition-colors hover:bg-accent hover:text-white"
                    >
                      <span>View Details</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </motion.article>
            ))}
          </div>
        )}
      </div>

      <ProjectModal
        project={activeProject}
        onClose={() => setActiveProject(null)}
      />
    </section>
  );
}
