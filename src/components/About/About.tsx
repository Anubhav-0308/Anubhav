import { motion, useReducedMotion } from 'framer-motion';
import { Compass, Cpu, Target } from 'lucide-react';
import { useProfileConfig } from '../../hooks/useProfileConfig';
import { SectionHeader } from '../common/SectionHeader';

const HIGHLIGHT_ICONS = [Cpu, Target, Compass];

export function About() {
  const prefersReducedMotion = useReducedMotion();
  const profile = useProfileConfig();

  return (
    <section id="about" className="border-b border-border-subtle bg-bg-secondary/40 py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <SectionHeader
          eyebrow="About Me"
          title="Engineering practical software with curiosity and precision"
          description={profile.about.summary}
        />

        <div className="mt-12 grid gap-8 lg:grid-cols-12">
          {/* Narrative */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.45 }}
            className="surface-card rounded-2xl p-6 sm:p-8 lg:col-span-7"
          >
            <h3 className="text-lg font-semibold text-text-primary">Background &amp; Direction</h3>
            <div className="mt-4 space-y-4 text-sm leading-relaxed text-text-secondary sm:text-base">
              {profile.about.paragraphs.map((paragraph, idx) => (
                <p key={idx}>{paragraph}</p>
              ))}
            </div>

            <div className="mt-6 border-t border-border-subtle pt-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-text-secondary">
                Core Areas of Interest
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {profile.primaryInterests.map((interest) => (
                  <span
                    key={interest}
                    className="rounded-lg bg-accent-soft px-3 py-1 text-xs font-medium text-accent"
                  >
                    {interest}
                  </span>
                ))}
              </div>
            </div>
          </motion.div>

          {/* Highlight Cards */}
          <div className="grid gap-4 lg:col-span-5">
            {profile.about.highlights.map((highlight, idx) => {
              const Icon = HIGHLIGHT_ICONS[idx % HIGHLIGHT_ICONS.length];
              return (
                <motion.div
                  key={highlight.title}
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{ duration: 0.4, delay: idx * 0.08 }}
                  className="surface-card surface-card-hover rounded-2xl p-5"
                >
                  <div className="flex items-start gap-4">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent-soft text-accent">
                      <Icon className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="text-base font-semibold text-text-primary">
                        {highlight.title}
                      </h3>
                      <p className="mt-1.5 text-sm leading-relaxed text-text-secondary">
                        {highlight.description}
                      </p>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
