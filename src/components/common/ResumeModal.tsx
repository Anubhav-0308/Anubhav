import { FileText, X } from 'lucide-react';
import { useEffect } from 'react';
import { PROFILE_CONFIG } from '../../config/profile';

interface ResumeModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function ResumeModal({ isOpen, onClose }: ResumeModalProps) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="resume-fallback-title"
      onClick={onClose}
    >
      <div
        className="surface-card relative w-full max-w-md rounded-2xl p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close resume notice"
          className="absolute right-4 top-4 rounded-lg p-1.5 text-text-secondary transition-colors hover:bg-bg-secondary hover:text-text-primary"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-accent-soft text-accent">
          <FileText className="h-5 w-5" />
        </div>

        <h3 id="resume-fallback-title" className="mt-4 text-lg font-semibold text-text-primary">
          Resume PDF Not Uploaded Yet
        </h3>
        <p className="mt-2 text-sm leading-relaxed text-text-secondary">
          The resume PDF is currently unavailable for direct download. You can request Anubhav&apos;s
          latest resume via email or the contact form below.
        </p>

        <div className="mt-4 rounded-xl border border-border-subtle bg-bg-secondary p-3 text-xs text-text-secondary">
          <p className="font-medium text-text-primary">Owner Setup Note:</p>
          <p className="mt-1">
            Upload your PDF as <code className="font-mono text-accent">{PROFILE_CONFIG.resumeStoragePath}</code>{' '}
            to the Supabase <code className="font-mono text-accent">resumes</code> bucket, or set{' '}
            <code className="font-mono text-accent">resumeLocalPath</code> in{' '}
            <code className="font-mono">src/config/profile.ts</code>.
          </p>
        </div>

        <div className="mt-5 flex flex-wrap gap-3">
          <a
            href="#contact"
            onClick={onClose}
            className="inline-flex flex-1 items-center justify-center rounded-full bg-accent px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-accent-hover"
          >
            Request via Contact
          </a>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center justify-center rounded-xl border border-border-subtle px-4 py-2.5 text-sm font-medium text-text-primary transition-colors hover:border-border-strong"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
