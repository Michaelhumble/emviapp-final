import { assert, assertEquals, assertThrows } from "https://deno.land/std@0.224.0/assert/mod.ts";
import { cancel, chargeOf, decodeEntry, encodeEntry, type LedgerEntry, type LedgerRow, type LedgerStore, reserve, settle, totalCharged } from "./ledger.ts";
import { actualCostMicro, BUDGET_LIMIT_MICRO, maxRequestCostMicro, MAX_INPUT_BYTES, microToUsd, utf8Bytes } from "./pricing.ts";

import { isBetaEnabled } from "./gate.ts";

const MODEL = "openai/gpt-6-astra";
const pause = () => new Promise<void>((r) => setTimeout(r, Math.floor(Math.random() * 4)));

function memoryStore(options: { failList?: () => boolean; failInsert?: boolean; failUpdate?: boolean; jitter?: boolean } = {}) {
  const rows = new Map<string, string>();
  let next = 0;
  const store: LedgerStore = {
    async insert(entry) {
      if (options.jitter) await pause();
      if (options.failInsert) throw new Error("insert down");
      const id = `row-${++next}`;
      rows.set(id, encodeEntry(entry));
      return id;
    },
    async list() {
      if (options.jitter) await pause();
      if (options.failList?.()) throw new Error("list down");
      const snapshot: LedgerRow[] = [...rows].map(([id, text]) => ({ id, entry: decodeEntry(text) }));
      if (options.jitter) await pause();
      return snapshot;
    },
    async update(id, entry) {
      if (options.jitter) await pause();
      if (options.failUpdate) throw new Error("update down");
      rows.set(id, encodeEntry(entry));
    },
  };
  const total = () => totalCharged([...rows].map(([id, text]) => ({ id, entry: decodeEntry(text) })));
  return { store, rows, total };
}

Deno.test("the approved budget is US$10, which is 40 credits", () => {
  assertEquals(BUDGET_LIMIT_MICRO, 40_000_000);
  assertEquals(microToUsd(BUDGET_LIMIT_MICRO), 10);
});

Deno.test("a reservation within the budget is granted and counted in full", async () => {
  const { store, total } = memoryStore();
  const result = await reserve(store, 600_000, BUDGET_LIMIT_MICRO, MODEL);
  assert(result.ok);
  assertEquals(total(), 600_000);
});

Deno.test("a request that would pass the limit is refused and leaves nothing counted", async () => {
  const { store, total } = memoryStore();
  assert((await reserve(store, 700, 1000, MODEL)).ok);
  const refused = await reserve(store, 400, 1000, MODEL);
  assertEquals(refused.ok, false);
  if (!refused.ok) assertEquals(refused.reason, "budget_exhausted");
  assertEquals(total(), 700);
  assert((await reserve(store, 300, 1000, MODEL)).ok, "spending exactly up to the limit is allowed");
  assertEquals((await reserve(store, 1, 1000, MODEL)).ok, false);
});

Deno.test("simultaneous requests can never reserve more than the limit", async () => {
  for (let round = 0; round < 40; round++) {
    const { store, total } = memoryStore({ jitter: true });
    const results = await Promise.all(Array.from({ length: 25 }, () => reserve(store, 300, 1000, MODEL)));
    const granted = results.filter((r) => r.ok).length;
    assert(granted * 300 <= 1000, `round ${round}: ${granted} requests were granted`);
    assert(total() <= 1000, `round ${round}: counted ${total()}`);
  }
});

Deno.test("settling replaces the reservation with the actual cost and frees the difference", async () => {
  const { store, total } = memoryStore();
  const first = await reserve(store, 900, 1000, MODEL);
  assert(first.ok);
  assertEquals((await reserve(store, 200, 1000, MODEL)).ok, false);
  if (first.ok) assert(await settle(store, first.id, first.entry, 120, 80, 4));
  assertEquals(total(), 120);
  assert((await reserve(store, 200, 1000, MODEL)).ok);
});

Deno.test("an actual cost above the reservation is still recorded in full", async () => {
  const { store, total } = memoryStore();
  const r = await reserve(store, 100, 1000, MODEL);
  if (r.ok) await settle(store, r.id, r.entry, 950, 1, 1);
  assertEquals(total(), 950);
  assertEquals((await reserve(store, 100, 1000, MODEL)).ok, false);
});

Deno.test("if the actual cost cannot be saved, the full reservation stays counted", async () => {
  const state = { failUpdate: false };
  const { store, total } = memoryStore(state);
  const r = await reserve(store, 800, 1000, MODEL);
  state.failUpdate = true;
  if (r.ok) assertEquals(await settle(store, r.id, r.entry, 10, 1, 1), false);
  assertEquals(total(), 800);
});

Deno.test("tracking failures stop new requests", async () => {
  const down = await reserve(memoryStore({ failList: () => true }).store, 10, 1000, MODEL);
  assertEquals(down.ok, false);
  if (!down.ok) assertEquals(down.reason, "tracking_failed");

  const noInsert = await reserve(memoryStore({ failInsert: true }).store, 10, 1000, MODEL);
  if (!noInsert.ok) assertEquals(noInsert.reason, "tracking_failed");
  assertEquals(noInsert.ok, false);

  let calls = 0;
  const second = memoryStore({ failList: () => ++calls === 2 });
  const result = await reserve(second.store, 10, 1000, MODEL);
  assertEquals(result.ok, false);
  assertEquals(second.total(), 0, "the reservation is cancelled when the re-check fails");
});

Deno.test("an unreadable entry stops new requests instead of being skipped", async () => {
  const { store, rows } = memoryStore();
  rows.set("bad", '{"v":1,"state":"reserved"}');
  const result = await reserve(store, 10, 1000, MODEL);
  assertEquals(result.ok, false);
  if (!result.ok) assertEquals(result.reason, "tracking_failed");
});

Deno.test("invalid amounts are refused", async () => {
  const { store } = memoryStore();
  for (const bad of [0, -5, 1.5, Number.NaN]) assertEquals((await reserve(store, bad, 1000, MODEL)).ok, false);
});

Deno.test("a cancelled reservation counts nothing", async () => {
  const { store, total } = memoryStore();
  const r = await reserve(store, 500, 1000, MODEL);
  if (r.ok) assert(await cancel(store, r.id, r.entry));
  assertEquals(total(), 0);
});

Deno.test("entries can hold cost figures only, never text", () => {
  const entry: LedgerEntry = { v: 1, state: "settled", reservedMicro: 10, actualMicro: 4, model: MODEL, inputTokens: 3, outputTokens: 1 };
  assertEquals(Object.keys(JSON.parse(encodeEntry(entry))).sort(), ["actualMicro", "inputTokens", "model", "outputTokens", "reservedMicro", "state", "v"]);
  assertThrows(() => encodeEntry({ ...entry, message: "hello" } as unknown as LedgerEntry));
  assertThrows(() => encodeEntry({ ...entry, model: "tell me about Lan at 555-0100" }));
  assertThrows(() => decodeEntry(JSON.stringify({ ...entry, userId: "abc" })));
  assertEquals(chargeOf(entry), 4);
});

Deno.test("the reservation is never lower than the real cost of the same request", () => {
  const text = "Chị ơi, em muốn tìm việc làm nail ở Houston — có tiệm nào đang tuyển không ạ? ".repeat(40);
  const bytes = utf8Bytes(text);
  // Worst realistic report: one token per byte, all written to cache, and the full output allowance used.
  const worst = actualCostMicro({ input_tokens: bytes, output_tokens: 1200, input_tokens_details: { cache_write_tokens: bytes } });
  assert(worst !== null && worst <= maxRequestCostMicro(bytes));
  assert(maxRequestCostMicro(MAX_INPUT_BYTES) <= 1_000_000, "one request can never reserve more than one credit");
});

Deno.test("actual cost uses the reported usage, and an unusable report gives no figure", () => {
  assertEquals(actualCostMicro({ input_tokens: 1000, output_tokens: 100 }), 1000 * 40 + 100 * 200);
  assertEquals(actualCostMicro({ input_tokens: 1000, output_tokens: 100, input_tokens_details: { cached_tokens: 600 } }), 400 * 40 + 600 * 4 + 100 * 200);
  assertEquals(actualCostMicro(null), null);
  assertEquals(actualCostMicro({ input_tokens: Number.NaN, output_tokens: 1 }), null);
  assertEquals(actualCostMicro({ input_tokens: -1, output_tokens: 1 }), null);
});

Deno.test("the kill switch is off unless the setting is exactly true", () => {
  assert(isBetaEnabled("true"));
  for (const off of [undefined, null, "", "TRUE", "True", " true", "1", "yes", "false", "on"]) assertEquals(isBetaEnabled(off), false);
});
