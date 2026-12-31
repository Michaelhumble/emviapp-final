/** Public legacy polling endpoint: synthetic refresh hints only.
 * This handler does not connect to the database or receive row payloads.
 */
const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'GET, OPTIONS',
};
const headers = {
  ...corsHeaders,
  'Content-Type': 'application/json',
  'Cache-Control': 'no-store, no-cache, must-revalidate',
  'X-Content-Type-Options': 'nosniff',
};

export function handleRequest(req: Request): Response {
  if (req.method === 'OPTIONS') return new Response(null, { headers: corsHeaders });
  if (req.method !== 'GET') return new Response(JSON.stringify({ error: 'Method not allowed' }), { status: 405, headers });
  const timestamp = Date.now();
  const events = ['jobs', 'salon_sales'].map(table => ({
    type: 'postgres_changes',
    table,
    event: 'REFRESH',
    timestamp
  }));
  return new Response(JSON.stringify({ events, timestamp, hasMore: false, nextPoll: timestamp + 30_000 }), { headers });
}

if (typeof Deno !== 'undefined') Deno.serve(handleRequest);
