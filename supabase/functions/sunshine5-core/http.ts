import { MAX_BODY_BYTES, parseInput, runBrain, type JobReader } from './brain.ts';
export const headers = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Content-Type': 'application/json',
  'Cache-Control': 'no-store',
};
const json = (status: number, data: unknown) => new Response(JSON.stringify(data), { status, headers });
export function handler(options: { enabled: () => boolean; model?: (policy: string, context: string) => Promise<string|null>; readJobs?: JobReader; modelFor?: (request: Request) => Promise<((policy: string,context: string)=>Promise<string|null>)|undefined> }) {
  return async (req: Request) => {
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers });
    if (req.method !== 'POST') return json(405, { error: 'method_not_allowed' });
    if (!options.enabled()) return json(503, { error: 'candidate_disabled' });
    if (Number(req.headers.get('content-length')) > MAX_BODY_BYTES) return json(413, { error: 'request_too_large' });
    if (!req.body) return json(400, { error: 'invalid_request' });
    try {
      const reader = req.body.getReader(); const decoder = new TextDecoder('utf-8', { fatal: true });
      let buffer = '', total = 0;
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        total += value.byteLength;
        if (total > MAX_BODY_BYTES) { await reader.cancel(); return json(413, { error: 'request_too_large' }); }
        buffer += decoder.decode(value, { stream: true });
      }
      buffer += decoder.decode();
      const data = parseInput(JSON.parse(buffer));
      return json(200, await runBrain(data, options.modelFor ? await options.modelFor(req) : options.model, options.readJobs));
    } catch { return json(400, { error: 'invalid_request' }); }
  };
}
