import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  CheckCircle2,
  Code2,
  ExternalLink,
  Github,
  Layers,
  Tag,
  X,
} from 'lucide-react';
import { useEffect } from 'react';
import type { Project } from '../../types/portfolio';

interface ProjectModalProps {
  project: Project | null;
  onClose: () => void;
}

export function ProjectModal({ project, onClose }: ProjectModalProps) {
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    if (!project) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [project, onClose]);

  return (
    <AnimatePresence>
      {project && (
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={prefersReducedMotion ? undefined : { opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="project-modal-title"
          onClick={onClose}
        >
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.22 }}
            onClick={(e) => e.stopPropagation()}
            className="surface-card relative max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl p-6 sm:p-8"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close project details"
              className="sticky float-right top-0 z-10 rounded-lg border border-border-subtle bg-bg-secondary p-2 text-text-secondary transition-colors hover:border-border-strong hover:text-text-primary"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="flex flex-wrap items-center gap-2 pr-12">
              {project.tags.map((tag) => (
                <span
                  key={tag}
                  className="inline-flex items-center gap-1 rounded-md bg-accent-soft px-2.5 py-1 font-mono text-xs font-medium text-accent"
                >
                  <Tag className="h-3 w-3" />
                  {tag}
                </span>
              ))}
              {project.featured && (
                <span className="rounded-md border border-border-subtle bg-bg-secondary px-2.5 py-1 text-xs font-medium text-text-secondary">
                  Featured Project
                </span>
              )}
            </div>

            <h3
              id="project-modal-title"
              className="mt-3 pr-8 text-2xl font-bold tracking-tight text-text-primary sm:text-3xl"
            >
              {project.title}
            </h3>

            {/* Thumbnail */}
            {project.thumbnail_url && (
              <div className="mt-5 overflow-hidden rounded-xl border border-border-subtle bg-bg-secondary">
                <img
                  src={project.thumbnail_url}
                  alt={`${project.title} preview`}
                  className="max-h-72 w-full object-cover"
                />
              </div>
            )}

            {/* Action Links */}
            <div className="mt-5 flex flex-wrap gap-3">
              {project.live_url && (
                <a
                  href={project.live_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-accent-hover"
                >
                  <ExternalLink className="h-4 w-4" />
                  <span>Live Demo</span>
                </a>
              )}
              {project.github_url && (
                <a
                  href={project.github_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl border border-border-strong bg-bg-secondary px-4 py-2.5 text-sm font-semibold text-text-primary transition-colors hover:border-accent/60"
                >
                  <Github className="h-4 w-4" />
                  <span>Source Repository</span>
                </a>
              )}
            </div>

            {/* Project Overview */}
            <div className="mt-7 space-y-6">
              <div>
                <h4 className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-text-primary">
                  <Layers className="h-4 w-4 text-accent" />
                  Project Overview
                </h4>
                <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-text-secondary sm:text-base">
                  {project.long_description || project.description}
                </p>
              </div>

              {project.problem_statement && (
                <div className="rounded-xl border border-border-subtle bg-bg-secondary p-4">
                  <h4 className="text-sm font-semibold text-text-primary">Problem Statement</h4>
                  <p className="mt-1.5 whitespace-pre-line text-sm leading-relaxed text-text-secondary">
                    {project.problem_statement}
                  </p>
                </div>
              )}

              {project.solution && (
                <div className="rounded-xl border border-border-subtle bg-bg-secondary p-4">
                  <h4 className="text-sm font-semibold text-text-primary">Solution</h4>
                  <p className="mt-1.5 whitespace-pre-line text-sm leading-relaxed text-text-secondary">
                    {project.solution}
                  </p>
                </div>
              )}

              {project.key_features.length > 0 && (
                <div>
                  <h4 className="text-sm font-semibold uppercase tracking-wider text-text-primary">
                    Key Features
                  </h4>
                  <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                    {project.key_features.map((feature, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-2 rounded-xl border border-border-subtle bg-bg-secondary px-3.5 py-2.5 text-sm text-text-secondary"
                      >
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Technologies Used */}
              {project.technologies.length > 0 && (
                <div>
                  <h4 className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-text-primary">
                    <Code2 className="h-4 w-4 text-accent" />
                    Technologies Used
                  </h4>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {project.technologies.map((tech) => (
                      <span
                        key={tech}
                        className="rounded-lg border border-border-subtle bg-bg-secondary px-3 py-1 font-mono text-xs text-text-primary"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Screenshots Gallery */}
              {project.screenshots.length > 0 && (
                <div>
                  <h4 className="text-sm font-semibold uppercase tracking-wider text-text-primary">
                    Screenshots
                  </h4>
                  <div className="mt-3 grid gap-3 sm:grid-cols-2">
                    {project.screenshots.map((shotUrl, idx) => (
                      <a
                        key={`${shotUrl}-${idx}`}
                        href={shotUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group overflow-hidden rounded-xl border border-border-subtle bg-bg-secondary"
                      >
                        <img
                          src={shotUrl}
                          alt={`${project.title} screenshot ${idx + 1}`}
                          loading="lazy"
                          className="h-44 w-full object-cover transition-transform duration-300 group-hover:scale-105"
                        />
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
