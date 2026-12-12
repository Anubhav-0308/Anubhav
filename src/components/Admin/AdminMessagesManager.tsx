import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Inbox,
  Loader2,
  Mail,
  RefreshCw,
  Reply,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { adminDeleteMessage } from '../../services/adminService';
import type { ContactMessageRecord } from '../../types/portfolio';

interface AdminMessagesManagerProps {
  messages: ContactMessageRecord[];
  loadError?: string | null;
  onRefresh: () => Promise<void>;
}

function formatTimestamp(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleString('en-US', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
}

export function AdminMessagesManager({
  messages,
  loadError,
  onRefresh,
}: AdminMessagesManagerProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [busyId, setBusyId] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const filteredMessages = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return messages;
    return messages.filter((msg) =>
      [msg.full_name, msg.email, msg.subject, msg.message]
        .join(' ')
        .toLowerCase()
        .includes(q)
    );
  }, [messages, searchQuery]);

  const handleRefresh = async () => {
    setRefreshing(true);
    setError(null);
    try {
      await onRefresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to refresh messages.');
    } finally {
      setRefreshing(false);
    }
  };

  const handleCopyEmail = async (msg: ContactMessageRecord) => {
    try {
      await navigator.clipboard.writeText(msg.email);
      setCopiedId(msg.id);
      window.setTimeout(() => setCopiedId(null), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleDelete = async (msg: ContactMessageRecord) => {
    if (!window.confirm(`Delete message from "${msg.full_name}" (${msg.subject})?`)) return;
    setBusyId(msg.id);
    setError(null);
    try {
      await adminDeleteMessage(msg.id);
      await onRefresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete message.');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-text-primary">
            Contact Messages ({messages.length})
          </h2>
          <p className="text-xs text-text-secondary">
            Messages submitted from the portfolio Contact form and stored securely in Supabase.
          </p>
        </div>

        <button
          type="button"
          onClick={handleRefresh}
          disabled={refreshing}
          className="inline-flex items-center gap-2 rounded-xl border border-border-subtle bg-bg-secondary px-4 py-2 text-xs font-semibold text-text-primary transition-colors hover:border-accent disabled:opacity-60"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? 'animate-spin' : ''}`} />
          <span>{refreshing ? 'Refreshing...' : 'Refresh'}</span>
        </button>
      </div>

      {messages.length > 0 && (
        <div className="relative max-w-md">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-text-secondary" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by sender, email, subject, or message..."
            aria-label="Search contact messages"
            className="w-full rounded-xl border border-border-subtle bg-bg-card py-2.5 pl-10 pr-9 text-sm text-text-primary placeholder:text-text-secondary focus:border-accent focus:outline-none"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Clear message search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-text-secondary hover:text-text-primary"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      )}

      {loadError && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-xs text-amber-900 dark:text-amber-200"
        >
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
          <div className="space-y-1">
            <p className="font-semibold">Unable to read contact_messages from Supabase ({loadError}).</p>
            <p>
              Run <code className="font-mono">supabase/migrations/004_admin_contact_messages_rls.sql</code>{' '}
              in your Supabase SQL Editor so the authenticated administrator can view and delete visitor inquiries.
            </p>
          </div>
        </div>
      )}

      {error && (
        <div className="flex items-start gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-xs text-rose-900 dark:text-rose-200">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
          <span>{error}</span>
        </div>
      )}

      {!loadError && filteredMessages.length === 0 ? (
        <div className="surface-card flex flex-col items-center justify-center rounded-2xl p-12 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-accent-soft text-accent">
            <Inbox className="h-6 w-6" />
          </div>
          <h3 className="mt-4 text-base font-semibold text-text-primary">
            {messages.length === 0 ? 'No contact messages yet' : 'No matching messages found'}
          </h3>
          <p className="mt-1.5 max-w-md text-xs text-text-secondary">
            {messages.length === 0
              ? 'When visitors submit the Contact form on your portfolio, their inquiries will appear here.'
              : 'Try a different search keyword.'}
          </p>
        </div>
      ) : (
        <div className="grid gap-4">
          {filteredMessages.map((msg) => {
            const isBusy = busyId === msg.id;
            const replyHref = `mailto:${encodeURIComponent(msg.email)}?subject=${encodeURIComponent(
              `Re: ${msg.subject}`
            )}`;

            return (
              <article key={msg.id} className="surface-card rounded-2xl p-5 sm:p-6">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-base font-bold text-text-primary">{msg.subject}</h3>
                      <span
                        className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-medium ${
                          msg.email_sent
                            ? 'bg-emerald-500/10 text-emerald-400'
                            : 'bg-bg-secondary text-text-secondary'
                        }`}
                      >
                        <CheckCircle2 className="h-3 w-3" />
                        {msg.email_sent ? 'Email Alert Sent' : 'Saved in DB'}
                      </span>
                    </div>

                    <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-text-secondary">
                      <span className="font-semibold text-text-primary">{msg.full_name}</span>
                      <span className="inline-flex items-center gap-1">
                        <Mail className="h-3.5 w-3.5 text-accent" />
                        {msg.email}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5" />
                        {formatTimestamp(msg.created_at)}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleCopyEmail(msg)}
                      title="Copy sender email"
                      className="inline-flex items-center gap-1 rounded-lg border border-border-subtle bg-bg-secondary px-2.5 py-1.5 text-xs font-medium text-text-secondary hover:border-border-strong hover:text-text-primary"
                    >
                      {copiedId === msg.id ? (
                        <Check className="h-3.5 w-3.5 text-emerald-400" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                      <span>{copiedId === msg.id ? 'Copied' : 'Copy Email'}</span>
                    </button>

                    <a
                      href={replyHref}
                      className="inline-flex items-center gap-1 rounded-lg bg-accent-soft px-3 py-1.5 text-xs font-semibold text-accent transition-colors hover:bg-accent hover:text-white"
                    >
                      <Reply className="h-3.5 w-3.5" />
                      <span>Reply</span>
                    </a>

                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleDelete(msg)}
                      aria-label={`Delete message from ${msg.full_name}`}
                      className="rounded-lg border border-border-subtle bg-bg-secondary p-1.5 text-rose-400 hover:border-rose-500/50 hover:bg-rose-500/10"
                    >
                      {isBusy ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Trash2 className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </div>

                <div className="mt-4 rounded-xl border border-border-subtle bg-bg-secondary p-4">
                  <p className="whitespace-pre-wrap text-sm leading-relaxed text-text-primary">
                    {msg.message}
                  </p>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
