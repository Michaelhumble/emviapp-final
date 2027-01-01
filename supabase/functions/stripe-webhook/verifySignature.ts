// Verify exactly the raw request payload; reject missing secrets and malformed timestamps.
export async function verifyStripeSignature(payload: string, signature: string, secret: string, now = Date.now()) {
  if (!secret.trim() || !signature) return false;
  const fields = signature.split(',').map(value => value.trim());
  const times = fields.filter(value => value.startsWith('t='));
  if (times.length !== 1 || !/^t=\d{1,16}$/.test(times[0])) return false;
  const timestamp = times[0].slice(2);
  if (Math.abs(Math.floor(now / 1000) - Number(timestamp)) > 300) return false;
  const candidates = fields.filter(value => /^v1=[a-f0-9]{64}$/i.test(value));
  if (!candidates.length) return false;
  try {
    const encoder = new TextEncoder();
    const key = await crypto.subtle.importKey('raw', encoder.encode(secret), {name:'HMAC',hash:'SHA-256'}, false, ['verify']);
    for (const candidate of candidates) {
      const bytes = Uint8Array.from(candidate.slice(3).match(/.{2}/g) || [], hex => parseInt(hex,16));
      if (await crypto.subtle.verify('HMAC', key, bytes, encoder.encode(timestamp + '.' + payload))) return true;
    }
    return false;
  } catch { return false; }
}
