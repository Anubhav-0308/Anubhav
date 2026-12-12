import {
  BrainCircuit,
  Code2,
  Database,
  FileCode2,
  GitBranch,
  Globe,
  Laptop,
  Server,
  Smartphone,
  Terminal,
} from 'lucide-react';

interface TechIconProps {
  iconKey: string;
  className?: string;
}

export function TechIcon({ iconKey, className = 'h-5 w-5' }: TechIconProps) {
  switch (iconKey) {
    case 'python':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
          <path
            d="M11.9 2C7.8 2 8.1 3.8 8.1 3.8v1.9h4v.6H6.3S3 6 3 10.2s2.9 4 2.9 4h1.7v-2s-.1-2.9 2.8-2.9h4.8s2.7 0 2.7-2.6V4.5S18.3 2 11.9 2Zm-2.1 1.5a.75.75 0 1 1 0 1.5.75.75 0 0 1 0-1.5Z"
            fill="#3776AB"
          />
          <path
            d="M12.1 22c4.1 0 3.8-1.8 3.8-1.8v-1.9h-4v-.6h5.8s3.3.3 3.3-3.9-2.9-4-2.9-4h-1.7v2s.1 2.9-2.8 2.9H8.8s-2.7 0-2.7 2.6v2.2S5.7 22 12.1 22Zm2.1-1.5a.75.75 0 1 1 0-1.5.75.75 0 0 1 0 1.5Z"
            fill="#FFD43B"
          />
        </svg>
      );
    case 'react':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
          <circle cx="12" cy="12" r="2.1" fill="#61DAFB" />
          <ellipse cx="12" cy="12" rx="9.5" ry="3.8" stroke="#61DAFB" strokeWidth="1.4" />
          <ellipse
            cx="12"
            cy="12"
            rx="9.5"
            ry="3.8"
            transform="rotate(60 12 12)"
            stroke="#61DAFB"
            strokeWidth="1.4"
          />
          <ellipse
            cx="12"
            cy="12"
            rx="9.5"
            ry="3.8"
            transform="rotate(120 12 12)"
            stroke="#61DAFB"
            strokeWidth="1.4"
          />
        </svg>
      );
    case 'javascript':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <rect x="2" y="2" width="20" height="20" rx="4" fill="#F7DF1E" />
          <path
            d="M10.5 16.7c0 1.3-.8 2.1-2.2 2.1-1 0-1.7-.4-2.1-1.1l1.2-.8c.2.4.5.6.9.6.5 0 .7-.2.7-.9V11h1.5v5.7Zm7.1-.2c0 1.4-1 2.3-2.6 2.3-1.3 0-2.2-.6-2.7-1.5l1.2-.7c.3.5.7.9 1.4.9.6 0 1.1-.3 1.1-.8 0-.6-.4-.8-1.3-1.2l-.4-.2c-1.2-.5-1.9-1.1-1.9-2.4 0-1.2.9-2.1 2.4-2.1 1.1 0 1.9.4 2.4 1.3l-1.2.8c-.3-.5-.6-.7-1.1-.7-.5 0-.8.3-.8.7 0 .5.3.7 1.1 1.1l.4.2c1.4.6 2 1.2 2 2.3Z"
            fill="#111827"
          />
        </svg>
      );
    case 'html':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <path d="M4 3h16l-1.5 16.2L12 21l-6.5-1.8L4 3Z" fill="#E34F26" />
          <path d="M12 4.5v15l5.2-1.4L18.4 4.5H12Z" fill="#EF652A" />
          <path
            d="M7.5 7.5h9l-.2 2h-6.6l.2 2h6.2l-.5 5.2L12 17.7l-3.6-1-.2-2.4h2l.1 1.1 1.7.5 1.7-.5.2-2.1H7.9l-.4-5.8Z"
            fill="#FFFFFF"
          />
        </svg>
      );
    case 'css':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <path d="M4 3h16l-1.5 16.2L12 21l-6.5-1.8L4 3Z" fill="#1572B6" />
          <path d="M12 4.5v15l5.2-1.4L18.4 4.5H12Z" fill="#33A9DC" />
          <path
            d="M7.6 7.5h8.8l-.2 2H12l-.1.9h4.1l-.4 4.7L12 16.2l-3.6-1-.2-2.3h2l.1 1 1.7.5 1.7-.5.2-1.8H8l-.4-4.6Z"
            fill="#FFFFFF"
          />
        </svg>
      );
    case 'java':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
          <path
            d="M9.5 16.8c-2.6.7 1.6 2.1 5 1.1m-4.2-3.1c-2.9.8 1.8 2.2 5.4 1.2M13.5 5.5c1.1 1.4-.9 2.7-1.1 4-.1.9.7 1.7.7 1.7s-1.9-.6-1.9-2.2c0-1.5 1.6-2.4 2.3-3.5Zm2.5 2c1 1.2-.8 2.2-1 3.3-.1.7.6 1.4.6 1.4s-1.5-.5-1.5-1.8c0-1.2 1.3-2 1.9-2.9Z"
            stroke="#EA580C"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <path d="M17.2 12.6c1.4-.3 2.3.5 1.8 1.5-.4.8-1.4 1.1-2.3 1.1" stroke="#3B82F6" strokeWidth="1.5" strokeLinecap="round" />
          <path d="M6.5 19.6c3.5.7 7.6.6 11-.2" stroke="#3B82F6" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );
    case 'nodejs':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <path
            d="M12 2.2 20.5 7v10L12 21.8 3.5 17V7L12 2.2Z"
            fill="none"
            stroke="#5FA04E"
            strokeWidth="1.8"
          />
          <path
            d="M9.2 14.8c0 .8.6 1.2 1.7 1.2 1 0 1.6-.4 1.6-1.1 0-.6-.4-.9-1.4-1.1l-.9-.2c-1.5-.3-2.2-.9-2.2-2.1 0-1.3 1.1-2.2 2.8-2.2 1.6 0 2.7.7 2.8 2h-1.6c-.1-.5-.5-.8-1.2-.8-.8 0-1.2.3-1.2.8 0 .5.3.7 1.2.9l.9.2c1.6.3 2.4 1 2.4 2.2 0 1.4-1.1 2.3-3 2.3-1.9 0-3-.8-3.1-2.1h1.2Z"
            fill="#5FA04E"
          />
        </svg>
      );
    case 'supabase':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <path
            d="M13.5 21.2c-.5.7-1.6.3-1.6-.5v-7.5h7.4c1.3 0 2 1.5 1.2 2.5l-7 5.5Z"
            fill="#3ECF8E"
          />
          <path
            d="M10.5 2.8c.5-.7 1.6-.3 1.6.5v7.5H4.7c-1.3 0-2-1.5-1.2-2.5l7-5.5Z"
            fill="#24B47E"
          />
        </svg>
      );
    case 'mysql':
      return <Database className={`${className} text-sky-400`} aria-hidden="true" />;
    case 'mongodb':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <path
            d="M12 2.5c2.8 3.2 4.5 6.4 4.5 9.8 0 3.3-1.6 6-4.1 7.7L12 21.5l-.4-1.5C9.1 18.3 7.5 15.6 7.5 12.3c0-3.4 1.7-6.6 4.5-9.8Z"
            fill="#47A248"
          />
          <path d="M12 10.5v11" stroke="#C8E6C9" strokeWidth="1.2" strokeLinecap="round" />
        </svg>
      );
    case 'kotlin':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <polygon points="3,3 21,3 12,12 21,21 3,21" fill="#7F52FF" />
          <polygon points="3,3 12,3 3,12" fill="#E44857" />
        </svg>
      );
    case 'android':
      return <Smartphone className={`${className} text-emerald-400`} aria-hidden="true" />;
    case 'android-studio':
      return <Laptop className={`${className} text-emerald-400`} aria-hidden="true" />;
    case 'git':
      return <GitBranch className={`${className} text-orange-400`} aria-hidden="true" />;
    case 'github':
      return (
        <svg viewBox="0 0 24 24" className={`${className} fill-current`} aria-hidden="true">
          <path d="M12 2C6.48 2 2 6.58 2 12.23c0 4.52 2.87 8.35 6.84 9.7.5.1.68-.22.68-.49 0-.24-.01-1.04-.01-1.88-2.78.62-3.37-1.21-3.37-1.21-.45-1.18-1.11-1.49-1.11-1.49-.91-.64.07-.62.07-.62 1 .07 1.53 1.05 1.53 1.05.89 1.56 2.34 1.11 2.91.85.09-.66.35-1.11.63-1.36-2.22-.26-4.56-1.14-4.56-5.06 0-1.12.39-2.03 1.03-2.75-.1-.26-.45-1.3.1-2.71 0 0 .84-.27 2.75 1.05A9.3 9.3 0 0 1 12 6.84c.85 0 1.71.12 2.51.35 1.91-1.32 2.75-1.05 2.75-1.05.55 1.41.2 2.45.1 2.71.64.72 1.03 1.63 1.03 2.75 0 3.93-2.34 4.8-4.57 5.05.36.32.68.94.68 1.9 0 1.37-.01 2.47-.01 2.81 0 .27.18.6.69.49A10.25 10.25 0 0 0 22 12.23C22 6.58 17.52 2 12 2Z" />
        </svg>
      );
    case 'vscode':
      return <FileCode2 className={`${className} text-blue-400`} aria-hidden="true" />;
    case 'brain':
      return <BrainCircuit className={`${className} text-accent`} aria-hidden="true" />;
    case 'api':
      return <Server className={`${className} text-accent`} aria-hidden="true" />;
    case 'globe':
      return <Globe className={`${className} text-accent`} aria-hidden="true" />;
    case 'terminal':
      return <Terminal className={`${className} text-accent`} aria-hidden="true" />;
    default:
      return <Code2 className={`${className} text-accent`} aria-hidden="true" />;
  }
}
