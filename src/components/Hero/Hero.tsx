import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ChevronDown, Download, Mail } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { PROFILE_CONFIG } from '../../config/profile';
import { useProfileConfig } from '../../hooks/useProfileConfig';
import { getStoragePublicUrl } from '../../lib/supabase';
import { fetchActiveProfilePhotoUrl } from '../../services/portfolioService';
import {
  GitHubIcon,
  InstagramIcon,
  LinkedInIcon,
  SocialLogoBadge,
  XIcon,
} from '../common/SocialIcons';

interface HeroProps {
  projectsCount: number;
  skillsCount: number;
  certificationsCount: number;
  onDownloadResume: () => void;
  isCheckingResume: boolean;
}

export function Hero({
  projectsCount,
  skillsCount,
  certificationsCount,
  onDownloadResume,
  isCheckingResume,
}: HeroProps) {
  const prefersReducedMotion = useReducedMotion();
  const profile = useProfileConfig();
  const [titleIndex, setTitleIndex] = useState(0);
  const [activeBucketPhotoUrl, setActiveBucketPhotoUrl] = useState<string | null>(null);
  const [imageCandidateIndex, setImageCandidateIndex] = useState(0);
  const [imageUnavailable, setImageUnavailable] = useState(false);

  useEffect(() => {
    let mounted = true;
    void fetchActiveProfilePhotoUrl().then((url) => {
      if (mounted && url) {
        setActiveBucketPhotoUrl(url);
        setImageCandidateIndex(0);
        setImageUnavailable(false);
      }
    });
    return () => {
      mounted = false;
    };
  }, [profile.customPhotoUrl]);

  useEffect(() => {
    if (prefersReducedMotion || profile.rotatingTitles.length <= 1) return;
    const interval = window.setInterval(() => {
      setTitleIndex((prev) => (prev + 1) % profile.rotatingTitles.length);
    }, 3000);
    return () => window.clearInterval(interval);
  }, [prefersReducedMotion, profile.rotatingTitles.length]);

  const photoCandidates = useMemo(() => {
    const list: string[] = [];
    if (activeBucketPhotoUrl) list.push(activeBucketPhotoUrl);
    if (profile.customPhotoUrl && profile.customPhotoUrl !== activeBucketPhotoUrl) {
      list.push(profile.customPhotoUrl);
    }
    const storageUrl = getStoragePublicUrl(
      'profile-images',
      profile.profileImageStoragePath
    );
    if (storageUrl && !list.includes(storageUrl)) list.push(storageUrl);
    if (profile.profileImageLocalPath && !list.includes(profile.profileImageLocalPath)) {
      list.push(profile.profileImageLocalPath);
    }
    return list;
  }, [
    activeBucketPhotoUrl,
    profile.customPhotoUrl,
    profile.profileImageStoragePath,
    profile.profileImageLocalPath,
  ]);

  const currentPhotoSrc =
    !imageUnavailable && imageCandidateIndex < photoCandidates.length
      ? photoCandidates[imageCandidateIndex]
      : null;

  const handlePhotoError = () => {
    if (imageCandidateIndex + 1 < photoCandidates.length) {
      setImageCandidateIndex((prev) => prev + 1);
    } else {
      setImageUnavailable(true);
    }
  };

  const stats = useMemo(() => {
    const list: { label: string; value: string | number }[] = [
      { label: 'Published Projects', value: projectsCount },
      { label: 'Core Technologies', value: skillsCount },
      { label: 'Certifications', value: certificationsCount },
    ];
    if (PROFILE_CONFIG.verifiedYearsLearning !== null) {
      list.push({
        label: 'Years Building',
        value: `${PROFILE_CONFIG.verifiedYearsLearning}+`,
      });
    }
    return list;
  }, [projectsCount, skillsCount, certificationsCount]);

  return (
    <section
      id="home"
      className="font-modern relative overflow-hidden border-b border-border-subtle bg-bg-primary pb-16 pt-12 sm:pb-24 sm:pt-20"
    >
      {/* Subtle Warm Ambient Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 top-1/2 h-[480px] w-[480px] -translate-y-1/2 rounded-full blur-3xl"
        style={{
          background: 'radial-gradient(circle, var(--accent-glow) 0%, transparent 70%)',
        }}
      />

      <div className="relative mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-12">
          {/* Left Column */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
            className="lg:col-span-7"
          >
            {profile.availability.enabled && (
              <div className="mb-4 inline-flex max-w-full items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-accent">
                {profile.availability.tone === 'active' && (
                  <span className="h-2 w-2 shrink-0 rounded-full bg-emerald-400" />
                )}
                <span className="truncate">{profile.availability.badgeText}</span>
              </div>
            )}

            <h1 className="text-4xl font-extrabold tracking-tight text-text-primary sm:text-5xl lg:text-[3.5rem] lg:leading-[1.1]">
              Hello, I&apos;m <span className="text-accent">{profile.name}</span>
            </h1>

            {/* Animated Role Rotation */}
            <div className="mt-4 flex min-h-[2rem] items-center">
              <AnimatePresence mode="wait">
                {profile.rotatingTitles.length > 0 && (
                  <motion.p
                    key={profile.rotatingTitles[titleIndex % profile.rotatingTitles.length]}
                    initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={prefersReducedMotion ? undefined : { opacity: 0, y: -8 }}
                    transition={{ duration: 0.3 }}
                    className="text-lg font-semibold text-text-primary sm:text-xl"
                  >
                    {profile.rotatingTitles[titleIndex % profile.rotatingTitles.length]}
                  </motion.p>
                )}
              </AnimatePresence>
            </div>

            <p className="mt-3 max-w-xl text-base leading-relaxed text-text-secondary sm:text-lg">
              {profile.heroIntro}
            </p>

            {/* Primary Interests */}
            <div className="mt-5 flex flex-wrap gap-2">
              {profile.primaryInterests.map((interest) => (
                <span
                  key={interest}
                  className="rounded-full border border-border-subtle bg-bg-secondary px-3 py-1 text-xs font-medium text-text-secondary"
                >
                  {interest}
                </span>
              ))}
            </div>

            {/* Action Buttons */}
            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <a
                href="#projects"
                onClick={(e) => {
                  e.preventDefault();
                  document.getElementById('projects')?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="inline-flex items-center gap-2 rounded-full bg-text-primary px-6 py-3 text-sm font-semibold text-bg-primary shadow-sm transition-all hover:-translate-y-0.5 hover:opacity-90"
              >
                <span>View My Projects</span>
                <ChevronDown className="h-4 w-4" />
              </a>

              <button
                type="button"
                onClick={onDownloadResume}
                disabled={isCheckingResume}
                className="inline-flex items-center gap-2 rounded-full border border-border-strong bg-transparent px-6 py-3 text-sm font-semibold text-text-primary transition-all hover:-translate-y-0.5 hover:border-text-primary/40 hover:bg-bg-secondary disabled:opacity-60"
              >
                <Download className="h-4 w-4 text-accent" />
                <span>{isCheckingResume ? 'Checking...' : 'Download Resume'}</span>
              </button>
            </div>

            {/* Social Links */}
            <div className="mt-7 flex flex-wrap items-center gap-3">
              {[
                ...(profile.githubUrl
                  ? [
                      {
                        label: `${profile.name} GitHub profile`,
                        title: 'GitHub',
                        href: profile.githubUrl,
                        Icon: GitHubIcon,
                        external: true,
                      },
                    ]
                  : []),
                {
                  label: `Email ${profile.name}`,
                  title: 'Email',
                  href: `mailto:${profile.email}`,
                  Icon: Mail,
                  external: false,
                },
                ...(profile.linkedinUrl
                  ? [
                      {
                        label: `${profile.name} LinkedIn profile`,
                        title: 'LinkedIn',
                        href: profile.linkedinUrl,
                        Icon: LinkedInIcon,
                        external: true,
                      },
                    ]
                  : []),
                ...(profile.instagramUrl
                  ? [
                      {
                        label: `${profile.name} Instagram profile`,
                        title: 'Instagram',
                        href: profile.instagramUrl,
                        Icon: InstagramIcon,
                        external: true,
                      },
                    ]
                  : []),
                ...(profile.xUrl
                  ? [
                      {
                        label: `${profile.name} X profile`,
                        title: 'X',
                        href: profile.xUrl,
                        Icon: XIcon,
                        external: true,
                      },
                    ]
                  : []),
              ].map(({ label, title, href, Icon, external }) => (
                <a
                  key={title}
                  href={href}
                  target={external ? '_blank' : undefined}
                  rel={external ? 'noopener noreferrer' : undefined}
                  aria-label={label}
                  title={title}
                  className="group inline-flex rounded-full transition-transform duration-200 hover:-translate-y-0.5"
                >
                  <SocialLogoBadge size="sm">
                    <Icon className="h-4 w-4" />
                  </SocialLogoBadge>
                </a>
              ))}
            </div>

            {/* Dynamic Statistics Row */}
            <div className="mt-10 grid grid-cols-3 gap-6 border-t border-border-subtle pt-7 sm:max-w-lg">
              {stats.map((stat) => (
                <div key={stat.label}>
                  <p className="text-2xl font-extrabold tracking-tight text-text-primary sm:text-3xl">
                    {stat.value}
                  </p>
                  <p className="mt-1 text-xs font-medium text-text-secondary">{stat.label}</p>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Right Column: Personal Photograph Frame */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.55, delay: 0.1, ease: 'easeOut' }}
            className="flex justify-center lg:col-span-5 lg:justify-end"
          >
            <div className="relative w-full max-w-[310px] sm:max-w-[360px]">
              {/* Warm Ambient Glow behind photo */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -inset-4 rounded-[2.25rem] blur-2xl"
                style={{
                  background: 'radial-gradient(circle, var(--accent-glow) 0%, transparent 72%)',
                }}
              />

              <div className="relative aspect-[4/4.5] w-full overflow-hidden rounded-[1.75rem] border border-border-subtle bg-bg-secondary shadow-elevated">
                {currentPhotoSrc ? (
                  <img
                    src={currentPhotoSrc}
                    alt={`${profile.name} portrait photograph`}
                    onError={handlePhotoError}
                    loading="eager"
                    className="h-full w-full object-cover object-top"
                  />
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center p-6 text-center">
                    <div className="flex h-24 w-24 items-center justify-center rounded-full border-2 border-accent/40 bg-accent-soft text-3xl font-bold tracking-tight text-accent">
                      AK
                    </div>
                    <p className="mt-4 text-sm font-semibold text-text-primary">{profile.name}</p>
                    <p className="mt-2 max-w-[220px] text-xs leading-relaxed text-text-secondary">
                      Upload your photograph in <code className="font-mono text-accent">/admin</code>{' '}
                      → Profile, or at{' '}
                      <code className="font-mono text-accent">
                        public/images/anubhav-profile.jpg
                      </code>
                      .
                    </p>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
