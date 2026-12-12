// Supabase Edge Function: track-visitor
// Privacy-conscious visitor event endpoint. Avoids IP/device fingerprinting and validates fields.

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.49.1';

interface TrackPayload {
  eventType?: string;
  pagePath?: string;
  sessionId?: string;
  referrer?: string | null;
}

const ALLOWED_EVENTS = new Set([
  'page_view',
  'section_view',
  'project_view',
  'resume_download',
  'contact_submit',
]);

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
    const body = (await req.json()) as TrackPayload;
    const eventType = (body.eventType ?? '').trim();
    const pagePath = (body.pagePath ?? '/').trim().slice(0, 255);
    const sessionId = (body.sessionId ?? '').trim();
    const rawReferrer = body.referrer ? body.referrer.trim().split('?')[0].slice(0, 512) : null;

    if (!ALLOWED_EVENTS.has(eventType)) {
      return new Response(
        JSON.stringify({ error: 'Invalid event type.' }),
        { status: 400, headers: corsHeaders }
      );
    }

    if (!/^[A-Za-z0-9_-]{8,128}$/.test(sessionId)) {
      return new Response(
        JSON.stringify({ error: 'Invalid session ID.' }),
        { status: 400, headers: corsHeaders }
      );
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL');
    const anonKey = Deno.env.get('SUPABASE_ANON_KEY');
    const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
    const key = serviceRoleKey || anonKey;

    if (!supabaseUrl || !key) {
      return new Response(
        JSON.stringify({ error: 'Supabase environment not configured.' }),
        { status: 500, headers: corsHeaders }
      );
    }

    const supabase = createClient(supabaseUrl, key, {
      auth: { persistSession: false, autoRefreshToken: false },
    });

    const { data, error } = await supabase.rpc('record_visitor_event', {
      p_event_type: eventType,
      p_page_path: pagePath || '/',
      p_session_id: sessionId,
      p_referrer: rawReferrer,
    });

    if (error) {
      return new Response(
        JSON.stringify({ error: error.message }),
        { status: 400, headers: corsHeaders }
      );
    }

    return new Response(JSON.stringify(data), { status: 200, headers: corsHeaders });
  } catch {
    return new Response(
      JSON.stringify({ error: 'Invalid request body.' }),
      { status: 400, headers: corsHeaders }
    );
  }
});
