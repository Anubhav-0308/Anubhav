import { motion, useReducedMotion } from 'framer-motion';
import { Code2 } from 'lucide-react';
import { useMemo } from 'react';
import type { SkillRecord } from '../../types/portfolio';
import { SectionHeader } from '../common/SectionHeader';
import { TechIcon } from '../common/TechIcon';

interface SkillsProps {
  skills: SkillRecord[];
  loading: boolean;
}

export function Skills({ skills, loading }: SkillsProps) {
  const prefersReducedMotion = useReducedMotion();

  const groupedCategories = useMemo(() => {
    const map = new Map<string, SkillRecord[]>();
    skills.forEach((skill) => {
      const cat = skill.category.trim() || 'Other';
      const existing = map.get(cat);
      if (existing) {
        existing.push(skill);
      } else {
        map.set(cat, [skill]);
      }
    });
    return Array.from(map.entries()).map(([title, items]) => ({
      title,
      items,
    }));
  }, [skills]);

  return (
    <section id="skills" className="border-b border-border-subtle bg-bg-primary py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <SectionHeader
          eyebrow="Technical Skills"
          title="Technologies and tools I work with"
          description="Dynamically synchronized with Supabase across programming languages, web stacks, databases, AI/ML, mobile, and engineering tools."
        />

        {loading ? (
          <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((idx) => (
              <div key={idx} className="surface-card h-56 animate-pulse rounded-2xl p-6" />
            ))}
          </div>
        ) : groupedCategories.length === 0 ? (
          <div className="surface-card mt-12 flex flex-col items-center justify-center rounded-2xl px-6 py-14 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-accent-soft text-accent">
              <Code2 className="h-6 w-6" />
            </div>
            <h3 className="mt-4 text-lg font-semibold text-text-primary">
              No skills published yet
            </h3>
            <p className="mt-1.5 max-w-md text-sm text-text-secondary">
              Add and publish skills from the Admin Panel or Supabase skills table to display them here.
            </p>
          </div>
        ) : (
          <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {groupedCategories.map((category, idx) => (
              <motion.div
                key={category.title}
                initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.4, delay: Math.min(idx * 0.05, 0.25) }}
                className="surface-card surface-card-hover flex flex-col rounded-2xl p-6"
              >
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-lg font-semibold text-text-primary">{category.title}</h3>
                  <span className="rounded-md bg-bg-secondary px-2 py-0.5 font-mono text-[11px] text-text-secondary">
                    {category.items.length}
                  </span>
                </div>

                <div className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-2 md:grid-cols-1 xl:grid-cols-2">
                  {category.items.map((skill) => (
                    <div
                      key={skill.id}
                      className="group flex items-center gap-3 rounded-xl border border-border-subtle bg-bg-secondary px-3 py-2.5 transition-all hover:-translate-y-0.5 hover:border-accent/50"
                    >
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-bg-card">
                        <TechIcon iconKey={skill.icon_key} className="h-5 w-5" />
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-text-primary">
                          {skill.name}
                        </p>
                        {skill.proficiency_label && (
                          <p className="truncate text-[11px] text-accent">
                            {skill.proficiency_label}
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
