import { Mail } from 'lucide-react';
import { useProfileConfig } from '../../hooks/useProfileConfig';
import {
  GitHubIcon,
  InstagramIcon,
  LinkedInIcon,
  SocialLogoBadge,
  XIcon,
} from '../common/SocialIcons';

export function Footer() {
  const year = new Date().getFullYear();
  const profile = useProfileConfig();

  const socialLinks = [
    ...(profile.instagramUrl
      ? [{ label: 'Instagram', href: profile.instagramUrl, Icon: InstagramIcon, external: true }]
      : []),
    ...(profile.linkedinUrl
      ? [{ label: 'LinkedIn', href: profile.linkedinUrl, Icon: LinkedInIcon, external: true }]
      : []),
    ...(profile.xUrl
      ? [{ label: 'X', href: profile.xUrl, Icon: XIcon, external: true }]
      : []),
    ...(profile.githubUrl
      ? [{ label: 'GitHub', href: profile.githubUrl, Icon: GitHubIcon, external: true }]
      : []),
    { label: 'Email', href: `mailto:${profile.email}`, Icon: Mail, external: false },
  ];

  return (
    <footer className="bg-bg-primary py-10">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
        <div>
          <p className="text-base font-bold text-text-primary">{profile.name}</p>
          <p className="mt-1 text-xs text-text-secondary">
            &copy; {year} {profile.name}. Built with ❤️
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          {socialLinks.map(({ label, href, Icon, external }) => (
            <a
              key={label}
              href={href}
              target={external ? '_blank' : undefined}
              rel={external ? 'noopener noreferrer' : undefined}
              aria-label={label}
              title={label}
              className="group inline-flex rounded-full transition-transform duration-200 hover:-translate-y-0.5"
            >
              <SocialLogoBadge size="sm">
                <Icon className="h-4 w-4" />
              </SocialLogoBadge>
            </a>
          ))}
        </div>
      </div>
    </footer>
  );
}
