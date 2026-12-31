/**
 * Public compatibility endpoint. Sends time-based refresh hints only.
 * No database client, credentials, row identifiers, or data-dependent messages.
 * Older consumers recognize postgres_changes and refresh their own RLS-protected query;
 * REFRESH is a timer signal, not a database event.
 */
const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'GET, OPTIONS',
};

export function handleRequest(req: Request, intervalMs = 30_000, lifetimeMs = 300_000): Response {
  if (req.method === 'OPTIONS') return new Response(null, { headers: corsHeaders });
  if (req.method !== 'GET') return new Response('Method not allowed', { status: 405, headers: corsHeaders });

  let stop = () => {};
  const stream = new ReadableStream<Uint8Array>({
    start(controller) {
      const encoder = new TextEncoder();
      let stopped = false;
      let interval: ReturnType<typeof setInterval> | undefined;
      let timeout: ReturnType<typeof setTimeout> | undefined;
      stop = () => {
        if (stopped) return;
        stopped = true;
        if (interval !== undefined) clearInterval(interval);
        if (timeout !== undefined) clearTimeout(timeout);
        req.signal.removeEventListener('abort', stop);
        try { controller.close(); } catch { /* already cancelled */ }
      };
      const emit = (data: Record<string, unknown>) => {
        if (stopped) return;
        try {
          controller.enqueue(encoder.encode(`data: ${JSON.stringify(data)}\n\n`));
        } catch { stop(); }
      };
      const hint = () => {
        for (const table of ['jobs', 'salon_sales']) {
          emit({ type: 'postgres_changes', table, event: 'REFRESH', timestamp: Date.now() });
        }
      };
      req.signal.addEventListener('abort', stop, { once: true });
      if (req.signal.aborted) { stop(); return; }
      emit({ type: 'connected', timestamp: Date.now() });
      hint();
      interval = setInterval(hint, intervalMs);
      timeout = setTimeout(stop, lifetimeMs);
    },
    cancel() { stop(); }
  });
  return new Response(stream, { headers: {
    ...corsHeaders,
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-store, no-cache',
    'X-Content-Type-Options': 'nosniff',
  } });
}

if (typeof Deno !== 'undefined') Deno.serve((request) => handleRequest(request));
