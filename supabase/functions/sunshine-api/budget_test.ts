import { assert, assertEquals, assertThrows } from "jsr:@std/assert@1";
import {
  actualCostMicro, decodeEntry, encodeEntry, type Entry, LIMITS, maxRequestCostMicro, reserve, type Row, settle, type Store, totals,
} from "./budget.ts";

const MODEL = "openai/gpt-6.1-terra";
const NOW = new Date("2027-01-15T12:00:00Z");

function memoryStore(seed: Row[] = [], opts: { failList?: boolean; failInsert?: boolean; clock?: () => Date } = {}) {
  const rows: Row[] = [...seed];
  let n = 0;
  const tick = () => new Promise((r) => setTimeout(r, Math.random() * 3));
  const store: Store = {
    async insert(entry) { await tick(); if (opts.failInsert) throw new Error("x"); const id = `r${++n}`; rows.push({ id, createdAt: (opts.clock?.() ?? NOW).toISOString(), entry }); return id; },
    async list(since) { await tick(); if (opts.failList) throw new Error("x"); return rows.filter((r) => r.createdAt >= since).map((r) => ({ ...r })); },
    async update(id, entry) { await tick(); const row = rows.find((r) => r.id === id); if (!row) throw new Error("x"); row.entry = entry; },
  };
  return { store, rows };
}
const settled = (id: string, at: string, micro: number): Row => ({ id, createdAt: at, entry: { v: 1, state: "settled", reservedMicro: micro, actualMicro: micro, model: MODEL, inputTokens: 1, outputTokens: 1 } });

Deno.test("limits are US$10 a month and US$1 a day", () => {
  assertEquals(LIMITS.monthMicro, 40_000_000);
  assertEquals(LIMITS.dayMicro, 4_000_000);
});

Deno.test("a request within both limits is reserved", async () => {
  const { store, rows } = memoryStore();
  const r = await reserve(store, 30_000, LIMITS, MODEL, NOW);
  assert(r.ok);
  assertEquals(rows.length, 1);
});

Deno.test("the monthly limit refuses without saving anything", async () => {
  const { store, rows } = memoryStore([settled("a", "2027-01-03T00:00:00Z", 39_990_000)]);
  const r = await reserve(store, 30_000, LIMITS, MODEL, NOW);
  assertEquals(r, { ok: false, reason: "month_limit" });
  assertEquals(rows.length, 1);
});

Deno.test("the daily limit refuses even when the month has room", async () => {
  const { store } = memoryStore([settled("a", "2027-01-15T01:00:00Z", 3_990_000)]);
  assertEquals(await reserve(store, 30_000, LIMITS, MODEL, NOW), { ok: false, reason: "day_limit" });
});

Deno.test("last month's and yesterday's spending do not count against the new period", async () => {
  const { store } = memoryStore([settled("a", "2026-12-31T23:59:59Z", 40_000_000), settled("b", "2027-01-14T23:59:59Z", 4_000_000)]);
  assert((await reserve(store, 30_000, LIMITS, MODEL, NOW)).ok);
  assertEquals(totals([settled("a", "2026-12-31T23:59:59Z", 5)], NOW), { monthMicro: 0, dayMicro: 0 });
});

Deno.test("300 simultaneous requests cannot pass either limit", async () => {
  const { store, rows } = memoryStore();
  const results = await Promise.all(Array.from({ length: 300 }, () => reserve(store, 29_500, LIMITS, MODEL, NOW)));
  const passed = results.filter((r) => r.ok).length;
  const counted = totals(rows, NOW);
  // Simultaneous requests may all refuse each other (the safe direction); they may never all pass.
  assert(passed < 300);
  assert(counted.dayMicro <= LIMITS.dayMicro, `day ${counted.dayMicro}`);
  assertEquals(counted.dayMicro, passed * 29_500);
  // Requests arriving afterwards fill what is left, then are refused; the total never passes the limit.
  let last = await reserve(store, 29_500, LIMITS, MODEL, NOW);
  for (let i = 0; i < 300 && last.ok; i++) last = await reserve(store, 29_500, LIMITS, MODEL, NOW);
  assertEquals(last, { ok: false, reason: "day_limit" });
  const end = totals(rows, NOW).dayMicro;
  assert(end <= LIMITS.dayMicro && end + 29_500 > LIMITS.dayMicro);
});

Deno.test("tracking problems refuse the request (fail closed)", async () => {
  assertEquals(await reserve(memoryStore([], { failList: true }).store, 1000, LIMITS, MODEL, NOW), { ok: false, reason: "tracking_failed" });
  assertEquals(await reserve(memoryStore([], { failInsert: true }).store, 1000, LIMITS, MODEL, NOW), { ok: false, reason: "tracking_failed" });
  const bad: Row = { id: "z", createdAt: "2027-01-02T00:00:00Z", entry: decodeEntry(encodeEntry(settled("z", "", 1).entry)) };
  (bad.entry as unknown as Record<string, unknown>).state = "weird";
  assertThrows(() => encodeEntry(bad.entry));
});

Deno.test("settling replaces the reservation with the real cost", async () => {
  const { store, rows } = memoryStore();
  const r = await reserve(store, 29_500, LIMITS, MODEL, NOW);
  assert(r.ok);
  assert(await settle(store, r.id, r.entry, 2_484, 51, 118));
  assertEquals(totals(rows, NOW).monthMicro, 2_484);
});

Deno.test("costs: worst case bounds the real cost; entries carry no free text", () => {
  assertEquals(actualCostMicro({ input_tokens: 51, output_tokens: 118 }), 51 * 4 + 118 * 20);
  assertEquals(actualCostMicro(null), null);
  assert(maxRequestCostMicro(4500) >= 4500 * 5 + 300 * 20);
  const e: Entry = { v: 1, state: "reserved", reservedMicro: 1, actualMicro: null, model: "hello there 555-0100", inputTokens: null, outputTokens: null };
  assertThrows(() => encodeEntry(e));
  assertThrows(() => encodeEntry({ ...e, model: MODEL, note: "hi" } as unknown as Entry));
});
