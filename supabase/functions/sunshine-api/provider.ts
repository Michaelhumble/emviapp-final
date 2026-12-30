/**
 * The one place that knows which AI provider and model the public chatbot uses.
 * To change provider or model later: edit MODEL, PRICE_MICRO and ask() here; the budget and the
 * request handler do not need to change. Prices are whole micro-credits per token (1 credit = 1,000,000),
 * read from the Lovable AI Gateway catalog on 2026-12-30 (requests under 272,000 input tokens).
 */
import {
  AuthenticationError, ConfigurationError, GatewayError, PaymentRequiredError, PermissionDeniedError,
  RateLimitError, RequestRejectedError, streamResponse,
} from "npm:@lovable.dev/ai-gateway@0.4.1";
import type {} from "./ai-gateway/models.d.ts";

export const MODEL = "openai/gpt-6.1-terra" as const;
export const PRICE_MICRO = { inputPerToken: 4, cachedInputPerToken: 1 /* catalog 0.2, rounded up */, cacheWritePerToken: 5, outputPerToken: 20 } as const;
/** Same reply-length cap the chatbot had before the move. */
export const MAX_OUTPUT_TOKENS = 300;

export interface ReportedUsage {
  input_tokens: number;
  output_tokens: number;
  input_tokens_details?: { cached_tokens?: number; cache_write_tokens?: number } | null;
}

export interface ModelAnswer {
  text: string;
  usage: ReportedUsage | null;
  finished: boolean;
  /** True only when the provider certainly did no work, so nothing can have been billed. */
  neverRan: boolean;
  errorCode: string | null;
}

export async function ask(instructions: string, message: string,
  history: Array<{ role: 'user' | 'assistant'; text: string }> = []): Promise<ModelAnswer> {
  let text = "";
  let usage: ReportedUsage | null = null;
  let finished = false;
  let failure: unknown = null;
  try {
    const stream = await streamResponse({
      model: MODEL, instructions, input: [
        ...history.map(turn => ({ role: turn.role, content: turn.text })),
        { role: "user" as const, content: message },
      ],
      max_output_tokens: MAX_OUTPUT_TOKENS, reasoning: { effort: "low" },
    });
    for await (const event of stream) {
      if (event.type === "response.output_text.delta") text += event.delta;
      else if (event.type === "response.completed") { usage = event.response.usage ?? null; finished = true; }
      else if (event.type === "response.incomplete") usage = event.response.usage ?? null;
    }
  } catch (error) {
    failure = error;
  }
  const neverRan = failure instanceof ConfigurationError || failure instanceof AuthenticationError ||
    failure instanceof RequestRejectedError || failure instanceof PaymentRequiredError ||
    failure instanceof PermissionDeniedError || failure instanceof RateLimitError;
  return {
    text: failure ? "" : text.trim(), usage, finished: finished && !failure, neverRan,
    errorCode: failure instanceof GatewayError ? failure.code : failure ? "unexpected" : null,
  };
}
