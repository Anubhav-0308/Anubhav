import { Plus, X } from 'lucide-react';
import { useState, type KeyboardEvent } from 'react';

interface TagInputProps {
  id: string;
  label: string;
  values: string[];
  onChange: (next: string[]) => void;
  placeholder?: string;
  helperText?: string;
}

export function TagInput({
  id,
  label,
  values,
  onChange,
  placeholder = 'Type and press Enter...',
  helperText,
}: TagInputProps) {
  const [draft, setDraft] = useState('');

  const addValue = (raw: string) => {
    const clean = raw.trim();
    if (!clean) return;
    if (values.some((item) => item.toLowerCase() === clean.toLowerCase())) {
      setDraft('');
      return;
    }
    onChange([...values, clean]);
    setDraft('');
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      addValue(draft);
    }
  };

  const removeValue = (index: number) => {
    onChange(values.filter((_, idx) => idx !== index));
  };

  return (
    <div>
      <label
        htmlFor={id}
        className="block text-xs font-semibold uppercase tracking-wider text-text-secondary"
      >
        {label}
      </label>

      <div className="mt-2 flex gap-2">
        <input
          id={id}
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          className="w-full rounded-xl border border-border-subtle bg-bg-secondary px-3.5 py-2 text-sm text-text-primary placeholder:text-text-secondary focus:border-accent focus:outline-none"
        />
        <button
          type="button"
          onClick={() => addValue(draft)}
          className="inline-flex shrink-0 items-center gap-1 rounded-xl border border-border-subtle bg-bg-secondary px-3 py-2 text-xs font-semibold text-text-primary transition-colors hover:border-accent"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>Add</span>
        </button>
      </div>

      {helperText && <p className="mt-1 text-[11px] text-text-secondary">{helperText}</p>}

      {values.length > 0 && (
        <div className="mt-2.5 flex flex-wrap gap-1.5">
          {values.map((val, idx) => (
            <span
              key={`${val}-${idx}`}
              className="inline-flex items-center gap-1.5 rounded-lg border border-border-subtle bg-bg-secondary px-2.5 py-1 text-xs text-text-primary"
            >
              <span>{val}</span>
              <button
                type="button"
                onClick={() => removeValue(idx)}
                aria-label={`Remove ${val}`}
                className="text-text-secondary hover:text-rose-400"
              >
                <X className="h-3 w-3" />
              </button>
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
