import { isSupabaseConfigured, supabase } from '../lib/supabase';
import type { ContactFormValues, ContactSubmitResult } from '../types/portfolio';

export interface ContactValidationErrors {
  fullName?: string;
  email?: string;
  subject?: string;
  message?: string;
}

const EMAIL_REGEX = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;
const RECENT_SUBMISSION_KEY = 'portfolio_last_contact_sig';

export function sanitizeInput(value: string): string {
  let cleaned = '';
  for (let i = 0; i < value.length; i++) {
    const code = value.charCodeAt(i);
    // Keep printable characters, tab (9), LF (10), and CR (13); strip other ASCII control chars
    if (code === 9 || code === 10 || code === 13 || (code >= 32 && code !== 127)) {
      cleaned += value[i];
    }
  }
  return cleaned.trim();
}

export function validateContactForm(values: ContactFormValues): ContactValidationErrors {
  const errors: ContactValidationErrors = {};
  const fullName = sanitizeInput(values.fullName);
  const email = sanitizeInput(values.email).toLowerCase();
  const subject = sanitizeInput(values.subject);
  const message = values.message.trim();

  if (!fullName) {
    errors.fullName = 'Full name is required.';
  } else if (fullName.length < 2 || fullName.length > 120) {
    errors.fullName = 'Full name must be between 2 and 120 characters.';
  }

  if (!email) {
    errors.email = 'Email address is required.';
  } else if (!EMAIL_REGEX.test(email) || email.length > 254) {
    errors.email = 'Please enter a valid email address.';
  }

  if (!subject) {
    errors.subject = 'Subject is required.';
  } else if (subject.length < 2 || subject.length > 200) {
    errors.subject = 'Subject must be between 2 and 200 characters.';
  }

  if (!message) {
    errors.message = 'Message is required.';
  } else if (message.length < 10) {
    errors.message = 'Please write at least 10 characters so I have enough context.';
  } else if (message.length > 3000) {
    errors.message = 'Message cannot exceed 3000 characters.';
  }

  return errors;
}

function getSubmissionSignature(values: ContactFormValues): string {
  return `${sanitizeInput(values.email).toLowerCase()}::${sanitizeInput(values.subject)}::${values.message.trim()}`;
}

export async function submitContactForm(values: ContactFormValues): Promise<ContactSubmitResult> {
  if (values.honeypot && values.honeypot.trim().length > 0) {
    return {
      saved: true,
      emailSent: false,
      message: 'Thank you for your message.',
    };
  }

  const cleanPayload = {
    fullName: sanitizeInput(values.fullName),
    email: sanitizeInput(values.email).toLowerCase(),
    subject: sanitizeInput(values.subject),
    message: sanitizeInput(values.message),
  };

  // Prevent accidental duplicate submissions within the same browser session
  const signature = getSubmissionSignature(cleanPayload);
  try {
    const lastSig = sessionStorage.getItem(RECENT_SUBMISSION_KEY);
    if (lastSig === signature) {
      throw new Error('This message was already submitted. Please avoid duplicate submissions.');
    }
  } catch (err) {
    if (err instanceof Error && err.message.includes('already submitted')) {
      throw err;
    }
  }

  if (!isSupabaseConfigured || !supabase) {
    throw new Error(
      'Supabase backend is not configured yet. Please configure VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY or reach out directly via email.'
    );
  }

  // Primary path: invoke Supabase Edge Function (saves message + triggers Resend email)
  try {
    const { data, error } = await supabase.functions.invoke<ContactSubmitResult>('send-contact-email', {
      body: cleanPayload,
    });

    if (!error && data?.saved) {
      try {
        sessionStorage.setItem(RECENT_SUBMISSION_KEY, signature);
      } catch {
        // ignore storage errors
      }
      return data;
    }

    // If Edge Function returned a structured validation/rate-limit error, surface it
    if (error && 'context' in error && error.context instanceof Response) {
      try {
        const errBody = (await error.context.json()) as { error?: string };
        if (errBody?.error && error.context.status >= 400 && error.context.status < 500) {
          throw new Error(errBody.error);
        }
      } catch (inner) {
        if (inner instanceof Error && !inner.message.includes('JSON')) {
          throw inner;
        }
      }
    }
  } catch (edgeErr) {
    if (
      edgeErr instanceof Error &&
      (edgeErr.message.includes('Duplicate') ||
        edgeErr.message.includes('Rate limit') ||
        edgeErr.message.includes('must be between') ||
        edgeErr.message.includes('valid email'))
    ) {
      throw edgeErr;
    }
    // Otherwise fall back to direct validated RPC so message is still saved if Edge Function isn't deployed yet
  }

  const { error: rpcError } = await supabase.rpc('submit_contact_message', {
    p_full_name: cleanPayload.fullName,
    p_email: cleanPayload.email,
    p_subject: cleanPayload.subject,
    p_message: cleanPayload.message,
  });

  if (rpcError) {
    throw new Error(rpcError.message || 'Unable to submit contact message right now.');
  }

  try {
    sessionStorage.setItem(RECENT_SUBMISSION_KEY, signature);
  } catch {
    // ignore storage errors
  }

  return {
    saved: true,
    emailSent: false,
    message:
      'Your message was received and saved, but email notification is currently unavailable.',
  };
}
