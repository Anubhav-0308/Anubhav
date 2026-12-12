import { motion, useReducedMotion } from 'framer-motion';
import { Briefcase, Code2, Sparkles } from 'lucide-react';
import { PROFILE_CONFIG } from '../../config/profile';
import { SectionHeader } from '../common/SectionHeader';

export function Experience() {
  const prefersReducedMotion = useReducedMotion();
  const hasExperience = PROFILE_CONFIG.experience.length > 0;

  return (
    <section id="experience" className="border-b border-border-subtle bg-bg-primary py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <SectionHeader
          eyebrow="Experience"
          title="Journey & Engineering Growth"
          description="Practical experience, internships, and collaborative building."
        />

        {!hasExperience ? (
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.45 }}
            className="surface-card mt-10 rounded-2xl p-6 sm:p-8"
          >
            <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-accent-soft text-accent">
                  <Sparkles className="h-6 w-6" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-text-primary">
                    Currently building skills and projects.
                  </h3>
                  <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-text-secondary">
                    I am actively strengthening my foundations in Full-Stack Web Development,
                    Python for AI/ML, and Android Development by designing, building, and deploying
                    real-world software projects.
                  </p>
                </div>
              </div>

              <div className="flex shrink-0 flex-wrap gap-3">
                <a
                  href="#projects"
                  className="inline-flex items-center gap-2 rounded-full bg-accent px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-accent-hover"
                >
                  <Code2 className="h-4 w-4" />
                  <span>Explore Projects</span>
                </a>
              </div>
            </div>
          </motion.div>
        ) : (
          <div className="relative mt-12 space-y-8 pl-6 before:absolute before:bottom-2 before:left-2 before:top-2 before:w-px before:bg-border-strong sm:pl-8">
            {PROFILE_CONFIG.experience.map((item, idx) => (
              <motion.div
                key={item.id}
                initial={prefersReducedMotion ? false : { opacity: 0, x: -14 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.4, delay: idx * 0.08 }}
                className="relative"
              >
                <span
                  aria-hidden="true"
                  className="absolute -left-[1.65rem] top-6 flex h-4 w-4 items-center justify-center rounded-full border-2 border-accent bg-bg-primary sm:-left-[2.15rem]"
                />

                <div className="surface-card rounded-2xl p-6">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-accent">
                          <Briefcase className="h-4 w-4" />
                          {item.organization}
                        </span>
                        <span className="rounded-md border border-border-subtle bg-bg-secondary px-2 py-0.5 text-xs text-text-secondary">
                          {item.type}
                        </span>
                      </div>
                      <h3 className="mt-1.5 text-xl font-bold text-text-primary">{item.role}</h3>
                    </div>

                    <span className="rounded-lg border border-border-subtle bg-bg-secondary px-3 py-1 font-mono text-xs text-text-secondary">
                      {item.duration}
                    </span>
                  </div>

                  <p className="mt-3 text-sm leading-relaxed text-text-secondary">
                    {item.description}
                  </p>

                  {item.responsibilities.length > 0 && (
                    <ul className="mt-4 list-disc space-y-1.5 pl-5 text-sm text-text-secondary">
                      {item.responsibilities.map((resp, rIdx) => (
                        <li key={rIdx}>{resp}</li>
                      ))}
                    </ul>
                  )}

                  {item.technologies.length > 0 && (
                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {item.technologies.map((tech) => (
                        <span
                          key={tech}
                          className="rounded-md bg-accent-soft px-2.5 py-0.5 font-mono text-xs text-accent"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
