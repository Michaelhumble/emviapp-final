/**
 * Little Sunshine 2.0 private beta — spending rules (pure code, no network).
 *
 * All amounts are whole micro-credits (1 credit = 1,000,000) so sums never drift.
 * Prices were read from the AI Gateway model catalog on 2026-12-29 for openai/gpt-6-astra
 * (requests under 272,000 input tokens). The dollar rate is the documented Pro plan value of a credit.
 * If either changes, update the numbers here before any further testing.
 */
export const BETA_MODEL = "openai/gpt-6-astra" as const;

export const USD_PER_CREDIT = 0.25;
/** Founder-approved cumulative beta budget. Raising it needs the founder's explicit approval. */
export const BUDGET_LIMIT_USD = 10;
export const BUDGET_LIMIT_MICRO = Math.round((BUDGET_LIMIT_USD / USD_PER_CREDIT) * 1_000_000);

export const PRICE_MICRO = {
  inputPerToken: 40,
  cachedInputPerToken: 4,
  cacheWritePerToken: 50,
  outputPerToken: 200,
} as const;

/** Hard cap sent to the model; reasoning tokens count inside it. */
export const MAX_OUTPUT_TOKENS = 1200;
/** Largest request text (instructions + history + job data) accepted, in UTF-8 bytes. */
export const MAX_INPUT_BYTES = 12_000;
/** Allowance for message framing the provider adds around the text. */
const FRAMING_TOKENS = 200;

export const utf8Bytes = (text: string): number => new TextEncoder().encode(text).length;

/**
 * Worst-case cost of one request. A token is never shorter than one byte, so the byte count is an
 * upper bound on input tokens; every input token is priced at the most expensive input rate.
 */
export function maxRequestCostMicro(inputBytes: number): number {
  if (!Number.isInteger(inputBytes) || inputBytes < 0) throw new Error("invalid input size");
  return (inputBytes + FRAMING_TOKENS) * PRICE_MICRO.cacheWritePerToken + MAX_OUTPUT_TOKENS * PRICE_MICRO.outputPerToken;
}

export interface ReportedUsage {
  input_tokens: number;
  output_tokens: number;
  input_tokens_details?: { cached_tokens?: number; cache_write_tokens?: number } | null;
}

const whole = (n: unknown): number => (typeof n === "number" && Number.isFinite(n) && n > 0 ? Math.ceil(n) : 0);

/** Actual cost from the usage the provider reported. Returns null when the report is unusable. */
export function actualCostMicro(usage: ReportedUsage | null | undefined): number | null {
  if (!usage || typeof usage.input_tokens !== "number" || typeof usage.output_tokens !== "number") return null;
  if (!Number.isFinite(usage.input_tokens) || !Number.isFinite(usage.output_tokens)) return null;
  if (usage.input_tokens < 0 || usage.output_tokens < 0) return null;
  const input = whole(usage.input_tokens);
  const cached = Math.min(whole(usage.input_tokens_details?.cached_tokens), input);
  const written = Math.min(whole(usage.input_tokens_details?.cache_write_tokens), input - cached);
  const plain = input - cached - written;
  return plain * PRICE_MICRO.inputPerToken + cached * PRICE_MICRO.cachedInputPerToken +
    written * PRICE_MICRO.cacheWritePerToken + whole(usage.output_tokens) * PRICE_MICRO.outputPerToken;
}

export const microToUsd = (micro: number): number => Math.round((micro / 1_000_000) * USD_PER_CREDIT * 10_000) / 10_000;
