// Supabase Edge Function: send-contact-email
// Validates contact form input, stores it in contact_messages, and sends email via Resend if configured.

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.49.1';

interface ContactPayload {
  fullName?: string;
  email?: string;
  subject?: string;
  message?: string;
  honeypot?: string;
}

function getCorsHeaders(origin: string | null): Record<string, string> {
  const allowedOrigin = Deno.env.get('ALLOWED_ORIGIN')?.trim();
  const allowOriginHeader =
    allowedOrigin && origin && allowedOrigin.split(',').map((o) => o.trim()).includes(origin)
      ? origin
      : allowedOrigin || '*';

  return {
    'Access-Control-Allow-Origin': allowOriginHeader,
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Content-Type': 'application/json',
  };
}

function stripControlChars(value: string): string {
  return value.replace(/[\u0000-\u001F\u007F]/g, '').trim();
}

function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

const EMAIL_REGEX = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;

Deno.serve(async (req: Request) => {
  const origin = req.headers.get('origin');
  const corsHeaders = getCorsHeaders(origin);

  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  if (req.method !== 'POST') {
    return new Response(
      JSON.stringify({ error: 'Method not allowed' }),
      { status: 405, headers: corsHeaders }
    );
  }

  try {
    const body = (await req.json()) as ContactPayload;

    // Basic honeypot anti-spam check
    if (body.honeypot && body.honeypot.trim().length > 0) {
      return new Response(
        JSON.stringify({ saved: true, emailSent: false, message: 'Message received.' }),
        { status: 200, headers: corsHeaders }
      );
    }

    const fullName = stripControlChars(body.fullName ?? '');
    const email = stripControlChars(body.email ?? '').toLowerCase();
    const subject = stripControlChars(body.subject ?? '');
    const message = (body.message ?? '').trim();

    if (fullName.length < 2 || fullName.length > 120) {
      return new Response(
        JSON.stringify({ error: 'Full name must be between 2 and 120 characters.' }),
        { status: 400, headers: corsHeaders }
      );
    }

    if (!EMAIL_REGEX.test(email) || email.length > 254) {
      return new Response(
        JSON.stringify({ error: 'Please provide a valid email address.' }),
        { status: 400, headers: corsHeaders }
      );
    }

    if (subject.length < 2 || subject.length > 200) {
      return new Response(
        JSON.stringify({ error: 'Subject must be between 2 and 200 characters.' }),
        { status: 400, headers: corsHeaders }
      );
    }

    if (message.length < 10 || message.length > 3000) {
      return new Response(
        JSON.stringify({ error: 'Message must be between 10 and 3000 characters.' }),
        { status: 400, headers: corsHeaders }
      );
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL');
    const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');

    if (!supabaseUrl || !serviceRoleKey) {
      return new Response(
        JSON.stringify({ error: 'Server database configuration is missing.' }),
        { status: 500, headers: corsHeaders }
      );
    }

    const supabase = createClient(supabaseUrl, serviceRoleKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });

    // Save contact message via the validated, rate-limited SQL RPC
    const { data: rpcData, error: rpcError } = await supabase.rpc('submit_contact_message', {
      p_full_name: fullName,
      p_email: email,
      p_subject: subject,
      p_message: message,
    });

    if (rpcError) {
      const isValidationOrRateLimit =
        rpcError.message.includes('Duplicate') ||
        rpcError.message.includes('Rate limit') ||
        rpcError.message.includes('must be between') ||
        rpcError.message.includes('valid email');

      return new Response(
        JSON.stringify({ error: rpcError.message }),
        { status: isValidationOrRateLimit ? 429 : 500, headers: corsHeaders }
      );
    }

    const messageId = (rpcData as { id?: string } | null)?.id;
    const resendApiKey = Deno.env.get('RESEND_API_KEY')?.trim();
    const contactEmail = Deno.env.get('CONTACT_EMAIL')?.trim();
    const fromEmail = Deno.env.get('RESEND_FROM_EMAIL')?.trim() || 'Portfolio Contact <onboarding@resend.dev>';

    if (!resendApiKey || !contactEmail) {
      return new Response(
        JSON.stringify({
          saved: true,
          emailSent: false,
          confirmationSent: false,
          message:
            'Your message was received and saved, but email notification is currently unavailable.',
        }),
        { status: 200, headers: corsHeaders }
      );
    }

    // Send notification email to portfolio owner via Resend
    const emailResponse = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${resendApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: fromEmail,
        to: [contactEmail],
        reply_to: email,
        subject: `[Portfolio Contact] ${subject}`,
        html: `
          <div style="font-family: system-ui, -apple-system, sans-serif; max-width: 600px; margin: 0 auto; color: #111827;">
            <h2 style="margin-bottom: 16px;">New Portfolio Contact Message</h2>
            <p><strong>From:</strong> ${escapeHtml(fullName)} (${escapeHtml(email)})</p>
            <p><strong>Subject:</strong> ${escapeHtml(subject)}</p>
            <hr style="border: 0; border-top: 1px solid #e5e7eb; margin: 16px 0;" />
            <p style="white-space: pre-wrap; line-height: 1.6;">${escapeHtml(message)}</p>
          </div>
        `,
      }),
    });

    if (!emailResponse.ok) {
      return new Response(
        JSON.stringify({
          saved: true,
          emailSent: false,
          confirmationSent: false,
          message:
            'Your message was received and saved, but the email notification service could not deliver the alert.',
        }),
        { status: 200, headers: corsHeaders }
      );
    }

    if (messageId) {
      await supabase
        .from('contact_messages')
        .update({ email_sent: true })
        .eq('id', messageId);
    }

    // Optional visitor confirmation email if a verified custom sender is configured
    let confirmationSent = false;
    if (Deno.env.get('RESEND_FROM_EMAIL')?.trim()) {
      const confirmRes = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${resendApiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: fromEmail,
          to: [email],
          subject: `Thanks for reaching out, ${fullName}`,
          html: `
            <div style="font-family: system-ui, -apple-system, sans-serif; max-width: 600px; margin: 0 auto; color: #111827;">
              <h2 style="margin-bottom: 12px;">Message Received</h2>
              <p>Hi ${escapeHtml(fullName)},</p>
              <p>Thank you for contacting Anubhav Kanthariya regarding "<strong>${escapeHtml(subject)}</strong>". Your message has been received and I will get back to you soon.</p>
              <p style="color: #6b7280; font-size: 13px; margin-top: 24px;">Sent from Anubhav Kanthariya's Portfolio</p>
            </div>
          `,
        }),
      });
      confirmationSent = confirmRes.ok;
    }

    return new Response(
      JSON.stringify({
        saved: true,
        emailSent: true,
        confirmationSent,
        message: 'Thank you! Your message has been received and an email notification was sent.',
      }),
      { status: 200, headers: corsHeaders }
    );
  } catch {
    return new Response(
      JSON.stringify({ error: 'Invalid request payload.' }),
      { status: 400, headers: corsHeaders }
    );
  }
});
