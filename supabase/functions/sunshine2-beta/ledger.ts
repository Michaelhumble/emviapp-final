/**
 * Little Sunshine 2.0 private beta — cumulative budget ledger (pure code; storage is injected).
 *
 * Every AI call must hold a reservation for its worst-case cost before it starts:
 *   1. write the reservation, 2. re-read ALL entries, 3. proceed only if the total, including this
 *   reservation and everyone else's, is within the limit; otherwise cancel it.
 * Because each request checks only after its own reservation is saved, two simultaneous requests
 * can at worst both be refused; they can never both pass and overspend.
 * Any storage or parsing problem refuses the request (fail closed).
 * Entries hold cost figures only: no message text, no user identity, no device details.
 */
export const LEDGER_MARKER = "ls2-budget-v1";
export const LEDGER_NOTE = "[Little Sunshine 2.0 budget entry: cost figures only, no conversation text]";

export type EntryState = "reserved" | "settled" | "void";

export interface LedgerEntry {
  v: 1;
  state: EntryState;
  reservedMicro: number;
  actualMicro: number | null;
  model: string;
  inputTokens: number | null;
  outputTokens: number | null;
}

export interface LedgerRow { id: string; entry: LedgerEntry }

export interface LedgerStore {
  insert(entry: LedgerEntry): Promise<string>;
  /** Must return every Sunshine 2.0 entry or throw; a partial list is never acceptable. */
  list(): Promise<LedgerRow[]>;
  update(id: string, entry: LedgerEntry): Promise<void>;
}

const KEYS = ["v", "state", "reservedMicro", "actualMicro", "model", "inputTokens", "outputTokens"] as const;
const amount = (n: unknown): n is number => typeof n === "number" && Number.isInteger(n) && n >= 0 && n <= 1e12;
const MODEL_ID = /^[a-z0-9]+\/[a-z0-9.\-]{1,60}$/;

function assertEntry(e: LedgerEntry): void {
  const keys = Object.keys(e).sort().join(",");
  if (keys !== [...KEYS].sort().join(",")) throw new Error("ledger entry has unexpected fields");
  if (e.v !== 1) throw new Error("ledger entry version");
  if (e.state !== "reserved" && e.state !== "settled" && e.state !== "void") throw new Error("ledger entry state");
  if (!amount(e.reservedMicro)) throw new Error("ledger entry reserved amount");
  if (e.actualMicro !== null && !amount(e.actualMicro)) throw new Error("ledger entry actual amount");
  if (e.state === "settled" && e.actualMicro === null) throw new Error("settled entry without actual amount");
  if (typeof e.model !== "string" || !MODEL_ID.test(e.model)) throw new Error("ledger entry model");
  if (e.inputTokens !== null && !amount(e.inputTokens)) throw new Error("ledger entry input tokens");
  if (e.outputTokens !== null && !amount(e.outputTokens)) throw new Error("ledger entry output tokens");
}

export function encodeEntry(entry: LedgerEntry): string {
  assertEntry(entry);
  return JSON.stringify(entry);
}

export function decodeEntry(text: unknown): LedgerEntry {
  if (typeof text !== "string") throw new Error("ledger entry missing");
  const parsed = JSON.parse(text) as LedgerEntry;
  if (parsed === null || typeof parsed !== "object" || Array.isArray(parsed)) throw new Error("ledger entry shape");
  assertEntry(parsed);
  return parsed;
}

/** What an entry counts against the budget: an open reservation counts in full until it is settled. */
export function chargeOf(entry: LedgerEntry): number {
  if (entry.state === "void") return 0;
  if (entry.state === "settled") return entry.actualMicro as number;
  return entry.reservedMicro;
}

export const totalCharged = (rows: LedgerRow[]): number => rows.reduce((sum, row) => sum + chargeOf(row.entry), 0);

export type ReserveResult =
  | { ok: true; id: string; entry: LedgerEntry; chargedMicro: number }
  | { ok: false; reason: "budget_exhausted" | "tracking_failed"; chargedMicro: number | null };

export async function reserve(store: LedgerStore, amountMicro: number, limitMicro: number, model: string): Promise<ReserveResult> {
  let id: string | null = null;
  let entry: LedgerEntry | null = null;
  try {
    if (!amount(amountMicro) || amountMicro === 0 || !amount(limitMicro)) throw new Error("invalid amounts");
    const before = totalCharged(await store.list());
    if (before + amountMicro > limitMicro) return { ok: false, reason: "budget_exhausted", chargedMicro: before };

    entry = { v: 1, state: "reserved", reservedMicro: amountMicro, actualMicro: null, model, inputTokens: null, outputTokens: null };
    id = await store.insert(entry);
    const rows = await store.list();
    if (!rows.some((row) => row.id === id)) throw new Error("reservation not visible after saving");
    const after = totalCharged(rows);
    if (after <= limitMicro) return { ok: true, id, entry, chargedMicro: after };

    await cancel(store, id, entry);
    return { ok: false, reason: "budget_exhausted", chargedMicro: after - amountMicro };
  } catch {
    // If the reservation was saved it stays counted in full unless it can be cancelled: the safe direction.
    if (id && entry) await cancel(store, id, entry);
    return { ok: false, reason: "tracking_failed", chargedMicro: null };
  }
}

/** Replace a reservation with what the call actually cost. On failure the full reservation stays counted. */
export async function settle(
  store: LedgerStore, id: string, entry: LedgerEntry, actualMicro: number, inputTokens: number, outputTokens: number,
): Promise<boolean> {
  try {
    await store.update(id, { ...entry, state: "settled", actualMicro, inputTokens, outputTokens });
    return true;
  } catch {
    return false;
  }
}

/** Release a reservation for a call that certainly never ran. On failure the reservation stays counted. */
export async function cancel(store: LedgerStore, id: string, entry: LedgerEntry): Promise<boolean> {
  try {
    await store.update(id, { ...entry, state: "void", actualMicro: 0 });
    return true;
  } catch {
    return false;
  }
}
