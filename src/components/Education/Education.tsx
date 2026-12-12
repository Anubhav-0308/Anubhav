import { motion, useReducedMotion } from 'framer-motion';
import {
  Award,
  BookOpen,
  Building2,
  Calendar,
  GraduationCap,
  Landmark,
  Sparkles,
} from 'lucide-react';
import type { DataSourceStatus } from '../../services/portfolioService';
import type { EducationRecord } from '../../types/portfolio';
import { SectionHeader } from '../common/SectionHeader';

interface EducationProps {
  education: EducationRecord[];
  loading: boolean;
  source: DataSourceStatus;
}

export function Education({ education, loading, source }: EducationProps) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <section
      id="education"
      className="border-b border-border-subtle bg-bg-secondary/40 py-20 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <SectionHeader
          eyebrow="Education"
          title="Academic Foundation"
          description="Verified degree, university, college, and coursework supporting my software engineering and AI/ML journey."
        />

        {loading ? (
          <div className="mt-12 space-y-6">
            <div className="surface-card h-64 animate-pulse rounded-2xl p-6" />
          </div>
        ) : education.length === 0 ? (
          <div className="surface-card mt-12 flex flex-col items-center justify-center rounded-2xl px-6 py-14 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-accent-soft text-accent">
              <GraduationCap className="h-6 w-6" />
            </div>
            <h3 className="mt-4 text-lg font-semibold text-text-primary">
              Academic details not added yet
            </h3>
            <p className="mt-2 max-w-lg text-sm leading-relaxed text-text-secondary">
              {source === 'supabase'
                ? 'Add your verified degree, university, college, duration, and coursework in the Admin Panel under Manage Education.'
                : 'Configure Supabase or update your verified education details in src/config/profile.ts.'}
            </p>
          </div>
        ) : (
          <div className="relative mt-12 space-y-8 pl-6 before:absolute before:bottom-3 before:left-2 before:top-3 before:w-px before:bg-border-strong sm:pl-8">
            {education.map((edu, idx) => (
              <motion.article
                key={edu.id}
                initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.45, delay: idx * 0.08 }}
                className="relative"
              >
                {/* Timeline node */}
                <span
                  aria-hidden="true"
                  className="absolute -left-[1.65rem] top-7 flex h-4 w-4 items-center justify-center rounded-full border-2 border-accent bg-bg-primary sm:-left-[2.15rem]"
                />

                <div className="surface-card surface-card-hover rounded-2xl p-6 sm:p-8">
                  {/* Top Header */}
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="flex items-start gap-4">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-accent-soft text-accent">
                        <GraduationCap className="h-6 w-6" />
                      </div>
                      <div>
                        <h3 className="text-xl font-bold tracking-tight text-text-primary">
                          {edu.degree_name}
                        </h3>
                        <div className="mt-2 flex flex-col gap-1 text-sm text-text-secondary">
                          <p className="inline-flex items-center gap-2 font-medium text-text-primary">
                            <Landmark className="h-4 w-4 shrink-0 text-accent" />
                            <span>{edu.university}</span>
                          </p>
                          <p className="inline-flex items-center gap-2">
                            <Building2 className="h-4 w-4 shrink-0 text-text-secondary" />
                            <span>{edu.college_name}</span>
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 sm:flex-col sm:items-end">
                      <span className="inline-flex items-center gap-1.5 rounded-lg border border-border-subtle bg-bg-secondary px-3 py-1 font-mono text-xs text-text-primary">
                        <Calendar className="h-3.5 w-3.5 text-accent" />
                        {edu.academic_duration}
                      </span>
                      {edu.show_cgpa && edu.cgpa && (
                        <span className="inline-flex items-center gap-1.5 rounded-lg bg-accent-soft px-3 py-1 font-mono text-xs font-semibold text-accent">
                          <Sparkles className="h-3.5 w-3.5" />
                          CGPA: {edu.cgpa}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Metadata Badges Row */}
                  {(edu.current_semester || edu.expected_graduation) && (
                    <div className="mt-5 grid gap-3 border-t border-border-subtle pt-5 sm:grid-cols-2">
                      {edu.current_semester && (
                        <div className="rounded-xl border border-border-subtle bg-bg-secondary px-4 py-3">
                          <p className="text-[11px] font-semibold uppercase tracking-wider text-text-secondary">
                            Current Semester
                          </p>
                          <p className="mt-1 text-sm font-semibold text-text-primary">
                            {edu.current_semester}
                          </p>
                        </div>
                      )}
                      {edu.expected_graduation && (
                        <div className="rounded-xl border border-border-subtle bg-bg-secondary px-4 py-3">
                          <p className="text-[11px] font-semibold uppercase tracking-wider text-text-secondary">
                            Expected Graduation
                          </p>
                          <p className="mt-1 text-sm font-semibold text-text-primary">
                            {edu.expected_graduation}
                          </p>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Relevant Coursework */}
                  {edu.coursework.length > 0 && (
                    <div className="mt-6 border-t border-border-subtle pt-5">
                      <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-text-secondary">
                        <BookOpen className="h-3.5 w-3.5 text-accent" />
                        Relevant Coursework
                      </p>
                      <div className="mt-3 flex flex-wrap gap-2">
                        {edu.coursework.map((course) => (
                          <span
                            key={course}
                            className="rounded-lg border border-border-subtle bg-bg-secondary px-3 py-1 text-xs font-medium text-text-primary"
                          >
                            {course}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Academic Achievements (only if verified & provided) */}
                  {edu.achievements.length > 0 && (
                    <div className="mt-6 border-t border-border-subtle pt-5">
                      <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-text-secondary">
                        <Award className="h-3.5 w-3.5 text-accent" />
                        Academic Achievements
                      </p>
                      <ul className="mt-3 space-y-2 text-sm text-text-secondary">
                        {edu.achievements.map((achievement, aIdx) => (
                          <li key={aIdx} className="flex items-start gap-2">
                            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                            <span>{achievement}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {edu.isPlaceholder && (
                    <p className="mt-5 rounded-xl border border-border-subtle bg-bg-secondary px-3.5 py-2.5 text-xs text-text-secondary">
                      Update your verified degree, university, college, semester, and graduation
                      timeline in <code className="font-mono text-accent">/admin</code> or{' '}
                      <code className="font-mono text-accent">src/config/profile.ts</code>.
                    </p>
                  )}
                </div>
              </motion.article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
