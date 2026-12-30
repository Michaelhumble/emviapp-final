/**
 * Public Little Sunshine chatbot — spending limits (pure code; storage is injected).
 *
 * Separate from the Sunshine 2.0 private beta budget: different marker, different limits.
 * Before every AI call the worst-case cost is reserved: 1. check this month's and today's totals,
 * 2. save the reservation, 3. re-read and proceed only if both totals, including this reservation
 * and everyone else's, are within the limits; otherwise cancel it. Simultaneous requests can at
 * worst both be refused; they can never both pass and overspend. Any storage problem refuses the
 * request (fail closed). Entries hold cost figures only: no message text, no identity, no device details.
 * Months and days are UTC and use the database's own clock for each entry.
 */
import { MAX_OUTPUT_TOKENS, PRICE_MICRO, type ReportedUsage } from "./provider.ts";

export const LEDGER_MARKER = "ls-public-budget-v1";
export const LEDGER_NOTE = "[Little Sunshine public chatbot budget entry: cost figures only, no conversation text]";

/** Documented Pro plan value of one credit. */
export const USD_PER_CREDIT = 0.25;
/** Founder-set limits. Raising either needs the founder's explicit approval. */
export const MONTH_LIMIT_USD = 10;
export const DAY_LIMIT_USD = 1;
const toMicro = (usd: number) => Math.round((usd / USD_PER_CREDIT) * 1_000_000);
export const LIMITS = { monthMicro: toMicro(MONTH_LIMIT_USD), dayMicro: toMicro(DAY_LIMIT_USD) } as const;

/** Longest visitor message accepted, in characters. */
export const MAX_MESSAGE_CHARS = 1000;
const FRAMING_TOKENS = 200;

export const utf8Bytes = (text: string): number => new TextEncoder().encode(text).length;
export const microToUsd = (micro: number): number => Math.round((micro / 1_000_000) * USD_PER_CREDIT * 10_000) / 10_000;

/** A token is never shorter than one byte, so bytes bound input tokens; priced at the dearest input rate. */
export function maxRequestCostMicro(inputBytes: number): number {
  if (!Number.isInteger(inputBytes) || inputBytes < 0) throw new Error("invalid input size");
  return (inputBytes + FRAMING_TOKENS) * PRICE_MICRO.cacheWritePerToken + MAX_OUTPUT_TOKENS * PRICE_MICRO.outputPerToken;
}

const whole = (n: unknown): number => (typeof n === "number" && Number.isFinite(n) && n > 0 ? Math.ceil(n) : 0);

/** Actual cost from the usage the provider reported; null when the report is unusable. */
export function actualCostMicro(usage: ReportedUsage | null | undefined): number | null {
  if (!usage || typeof usage.input_tokens !== "number" || typeof usage.output_tokens !== "number") return null;
  if (!Number.isFinite(usage.input_tokens) || !Number.isFinite(usage.output_tokens)) return null;
  if (usage.input_tokens < 0 || usage.output_tokens < 0) return null;
  const input = whole(usage.input_tokens);
  const cached = Math.min(whole(usage.input_tokens_details?.cached_tokens), input);
  const written = Math.min(whole(usage.input_tokens_details?.cache_write_tokens), input - cached);
  return (input - cached - written) * PRICE_MICRO.inputPerToken + cached * PRICE_MICRO.cachedInputPerToken +
    written * PRICE_MICRO.cacheWritePerToken + whole(usage.output_tokens) * PRICE_MICRO.outputPerToken;
}

export interface Entry {
  v: 1;
  state: "reserved" | "settled" | "void";
  reservedMicro: number;
  actualMicro: number | null;
  model: string;
  inputTokens: number | null;
  outputTokens: number | null;
}
export interface Row { id: string; createdAt: string; entry: Entry }
export interface Store {
  insert(entry: Entry): Promise<string>;
  /** Every public-chatbot entry created at or after `sinceIso`, or throw; a partial list is never acceptable. */
  list(sinceIso: string): Promise<Row[]>;
  update(id: string, entry: Entry): Promise<void>;
}

const KEYS = ["actualMicro", "inputTokens", "model", "outputTokens", "reservedMicro", "state", "v"].join(",");
const amount = (n: unknown): n is number => typeof n === "number" && Number.isInteger(n) && n >= 0 && n <= 1e12;
const MODEL_ID = /^[a-z0-9]+\/[a-z0-9.\-]{1,60}$/;

function assertEntry(e: Entry): void {
  if (e === null || typeof e !== "object" || Array.isArray(e)) throw new Error("entry shape");
  if (Object.keys(e).sort().join(",") !== KEYS) throw new Error("entry fields");
  if (e.v !== 1 || !["reserved", "settled", "void"].includes(e.state)) throw new Error("entry state");
  if (!amount(e.reservedMicro) || (e.actualMicro !== null && !amount(e.actualMicro))) throw new Error("entry amounts");
  if (e.state === "settled" && e.actualMicro === null) throw new Error("settled entry without amount");
  if (typeof e.model !== "string" || !MODEL_ID.test(e.model)) throw new Error("entry model");
  if ((e.inputTokens !== null && !amount(e.inputTokens)) || (e.outputTokens !== null && !amount(e.outputTokens))) throw new Error("entry tokens");
}
export function encodeEntry(entry: Entry): string { assertEntry(entry); return JSON.stringify(entry); }
export function decodeEntry(text: unknown): Entry {
  if (typeof text !== "string") throw new Error("entry missing");
  const parsed = JSON.parse(text) as Entry;
  assertEntry(parsed);
  return parsed;
}

/** An open reservation counts in full until it is settled. */
const chargeOf = (e: Entry): number => (e.state === "void" ? 0 : e.state === "settled" ? (e.actualMicro as number) : e.reservedMicro);

export const monthStart = (now: Date): string => new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1)).toISOString();
export const dayStart = (now: Date): string => new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate())).toISOString();

export function totals(rows: Row[], now: Date): { monthMicro: number; dayMicro: number } {
  const month = Date.parse(monthStart(now));
  const day = Date.parse(dayStart(now));
  let monthMicro = 0, dayMicro = 0;
  for (const row of rows) {
    const at = Date.parse(row.createdAt);
    if (!Number.isFinite(at)) throw new Error("entry date");
    if (at < month) continue;
    const charge = chargeOf(row.entry);
    monthMicro += charge;
    if (at >= day) dayMicro += charge;
  }
  return { monthMicro, dayMicro };
}

export type Limits = { monthMicro: number; dayMicro: number };
export type ReserveResult =
  | { ok: true; id: string; entry: Entry }
  | { ok: false; reason: "month_limit" | "day_limit" | "tracking_failed" };

const over = (t: Limits, limits: Limits): "month_limit" | "day_limit" | null =>
  t.monthMicro > limits.monthMicro ? "month_limit" : t.dayMicro > limits.dayMicro ? "day_limit" : null;

export async function reserve(store: Store, amountMicro: number, limits: Limits, model: string, now: Date): Promise<ReserveResult> {
  let id: string | null = null;
  let entry: Entry | null = null;
  try {
    if (!amount(amountMicro) || amountMicro === 0 || !amount(limits.monthMicro) || !amount(limits.dayMicro)) throw new Error("invalid amounts");
    const since = monthStart(now);
    const before = totals(await store.list(since), now);
    const early = over({ monthMicro: before.monthMicro + amountMicro, dayMicro: before.dayMicro + amountMicro }, limits);
    if (early) return { ok: false, reason: early };

    entry = { v: 1, state: "reserved", reservedMicro: amountMicro, actualMicro: null, model, inputTokens: null, outputTokens: null };
    id = await store.insert(entry);
    const rows = await store.list(since);
    if (!rows.some((row) => row.id === id)) throw new Error("reservation not visible after saving");
    const late = over(totals(rows, now), limits);
    if (!late) return { ok: true, id, entry };
    await cancel(store, id, entry);
    return { ok: false, reason: late };
  } catch {
    // A saved reservation stays counted in full unless it can be cancelled: the safe direction.
    if (id && entry) await cancel(store, id, entry);
    return { ok: false, reason: "tracking_failed" };
  }
}

/** Replace a reservation with the real cost. On failure the full reservation stays counted. */
export async function settle(store: Store, id: string, entry: Entry, actualMicro: number, inputTokens: number, outputTokens: number): Promise<boolean> {
  try { await store.update(id, { ...entry, state: "settled", actualMicro, inputTokens, outputTokens }); return true; } catch { return false; }
}

/** Release a reservation for a call that certainly never ran. On failure it stays counted. */
export async function cancel(store: Store, id: string, entry: Entry): Promise<boolean> {
  try { await store.update(id, { ...entry, state: "void", actualMicro: 0 }); return true; } catch { return false; }
}
