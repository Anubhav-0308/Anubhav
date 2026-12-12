import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Award, Calendar, ExternalLink, FileText, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { DataSourceStatus } from '../../services/portfolioService';
import type { Certification } from '../../types/portfolio';
import { SectionHeader } from '../common/SectionHeader';

interface CertificationsProps {
  certifications: Certification[];
  loading: boolean;
  source: DataSourceStatus;
}

function formatIssueDate(dateStr: string | null): string | null {
  if (!dateStr) return null;
  const parsed = new Date(dateStr);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return parsed.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
}

function isPdfUrl(url: string | null): boolean {
  if (!url) return false;
  return url.toLowerCase().split('?')[0].endsWith('.pdf');
}

export function Certifications({
  certifications,
  loading,
  source,
}: CertificationsProps) {
  const prefersReducedMotion = useReducedMotion();
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [previewCert, setPreviewCert] = useState<Certification | null>(null);

  const categories = useMemo(() => {
    const unique = new Set<string>(['All']);
    certifications.forEach((cert) => {
      if (cert.category) unique.add(cert.category);
    });
    return Array.from(unique);
  }, [certifications]);

  const filteredCerts = useMemo(() => {
    if (selectedCategory === 'All') return certifications;
    return certifications.filter((c) => c.category === selectedCategory);
  }, [certifications, selectedCategory]);

  return (
    <section
      id="certifications"
      className="border-b border-border-subtle bg-bg-primary py-20 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <SectionHeader
          eyebrow="Certifications & Achievements"
          title="Verified Credentials & Learning"
          description="Certifications are loaded dynamically from Supabase and can be updated directly in the database."
        />

        {categories.length > 2 && (
          <div className="mt-8 flex flex-wrap gap-2">
            {categories.map((category) => (
              <button
                key={category}
                type="button"
                onClick={() => setSelectedCategory(category)}
                className={`rounded-full px-4 py-2 text-xs font-medium transition-colors sm:text-sm ${
                  selectedCategory === category
                    ? 'bg-accent text-white'
                    : 'border border-border-subtle bg-bg-card text-text-secondary hover:border-border-strong hover:text-text-primary'
                }`}
              >
                {category}
              </button>
            ))}
          </div>
        )}

        {loading ? (
          <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2].map((item) => (
              <div key={item} className="surface-card h-64 animate-pulse rounded-2xl p-6" />
            ))}
          </div>
        ) : filteredCerts.length === 0 ? (
          <div className="surface-card mt-10 flex flex-col items-center justify-center rounded-2xl px-6 py-14 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-accent-soft text-accent">
              <Award className="h-6 w-6" />
            </div>
            <h3 className="mt-4 text-lg font-semibold text-text-primary">
              No certifications published yet
            </h3>
            <p className="mt-2 max-w-lg text-sm leading-relaxed text-text-secondary">
              {source === 'unconfigured'
                ? 'Connect Supabase and insert your verified certificates into the certifications table (and upload PDF/image files to the certificates storage bucket) to showcase them here.'
                : 'Add verified certificate records to the Supabase certifications table to display them dynamically here.'}
            </p>
          </div>
        ) : (
          <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredCerts.map((cert, idx) => {
              const formattedDate = formatIssueDate(cert.issue_date);
              const isPdf = isPdfUrl(cert.image_url);

              return (
                <motion.article
                  key={cert.id}
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.4, delay: Math.min(idx * 0.06, 0.24) }}
                  className="surface-card surface-card-hover flex flex-col overflow-hidden rounded-2xl"
                >
                  {cert.image_url && !isPdf && (
                    <button
                      type="button"
                      onClick={() => setPreviewCert(cert)}
                      className="group relative aspect-[16/10] w-full overflow-hidden border-b border-border-subtle bg-bg-secondary text-left"
                    >
                      <img
                        src={cert.image_url}
                        alt={`${cert.title} certificate`}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    </button>
                  )}

                  <div className="flex flex-1 flex-col p-6">
                    <div className="flex items-start justify-between gap-3">
                      <span className="rounded-md bg-accent-soft px-2.5 py-0.5 font-mono text-xs font-medium text-accent">
                        {cert.issuer}
                      </span>
                      {formattedDate && (
                        <span className="inline-flex items-center gap-1 text-xs text-text-secondary">
                          <Calendar className="h-3.5 w-3.5" />
                          {formattedDate}
                        </span>
                      )}
                    </div>

                    <h3 className="mt-3 text-lg font-bold text-text-primary">{cert.title}</h3>

                    {cert.description && (
                      <p className="mt-2 flex-1 text-sm leading-relaxed text-text-secondary">
                        {cert.description}
                      </p>
                    )}

                    {cert.skills.length > 0 && (
                      <div className="mt-4 flex flex-wrap gap-1.5">
                        {cert.skills.map((skill) => (
                          <span
                            key={skill}
                            className="rounded-md border border-border-subtle bg-bg-secondary px-2 py-0.5 font-mono text-[11px] text-text-secondary"
                          >
                            {skill}
                          </span>
                        ))}
                      </div>
                    )}

                    <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-border-subtle pt-4">
                      {cert.credential_url && (
                        <a
                          href={cert.credential_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-accent transition-colors hover:text-accent-hover"
                        >
                          <span>Verify Credential</span>
                          <ExternalLink className="h-3.5 w-3.5" />
                        </a>
                      )}
                      {cert.image_url && isPdf && (
                        <a
                          href={cert.image_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-text-primary transition-colors hover:text-accent"
                        >
                          <FileText className="h-3.5 w-3.5" />
                          <span>View Certificate PDF</span>
                        </a>
                      )}
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </div>
        )}
      </div>

      {/* Image Preview Modal */}
      <AnimatePresence>
        {previewCert && previewCert.image_url && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
            role="dialog"
            aria-modal="true"
            aria-label={`${previewCert.title} certificate preview`}
            onClick={() => setPreviewCert(null)}
          >
            <div
              className="surface-card relative max-w-3xl overflow-hidden rounded-2xl p-4"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={() => setPreviewCert(null)}
                aria-label="Close certificate preview"
                className="absolute right-4 top-4 rounded-lg bg-bg-primary/80 p-2 text-text-primary hover:bg-bg-primary"
              >
                <X className="h-4 w-4" />
              </button>
              <img
                src={previewCert.image_url}
                alt={`${previewCert.title} certificate`}
                className="max-h-[80vh] w-full rounded-xl object-contain"
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
