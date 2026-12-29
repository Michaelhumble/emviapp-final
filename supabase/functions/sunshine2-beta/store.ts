import type { SupabaseClient } from "npm:@supabase/supabase-js@2";
import { decodeEntry, encodeEntry, LEDGER_MARKER, LEDGER_NOTE, type LedgerEntry, type LedgerRow, type LedgerStore } from "./ledger.ts";

const PAGE = 1000;

/**
 * Keeps Sunshine 2.0 budget entries in the existing ai_usage_logs table without changing its structure:
 * - prompt_hash carries a fixed marker, so these entries are separate from every other AI service;
 * - prompt carries a fixed note, never message text; response carries the cost figures as JSON;
 * - user_id, ip_address and user_agent are left empty, so the entries identify nobody and do not count
 *   toward any user's existing rate limits.
 */
export function createUsageLogStore(admin: SupabaseClient): LedgerStore {
  return {
    async insert(entry: LedgerEntry): Promise<string> {
      const { data, error } = await admin.from("ai_usage_logs")
        .insert({ prompt: LEDGER_NOTE, prompt_hash: LEDGER_MARKER, response: encodeEntry(entry) })
        .select("id").single();
      if (error || !data?.id) throw new Error("budget entry could not be saved");
      return data.id as string;
    },

    async list(): Promise<LedgerRow[]> {
      const rows: LedgerRow[] = [];
      let expected: number | null = null;
      for (let from = 0; ; from += PAGE) {
        const { data, error, count } = await admin.from("ai_usage_logs")
          .select("id,response", { count: "exact" })
          .eq("prompt_hash", LEDGER_MARKER)
          .order("created_at", { ascending: true }).order("id", { ascending: true })
          .range(from, from + PAGE - 1);
        if (error || !data || typeof count !== "number") throw new Error("budget entries could not be read");
        expected = count;
        for (const row of data) rows.push({ id: row.id as string, entry: decodeEntry(row.response) });
        if (data.length < PAGE) break;
      }
      const unique = new Set(rows.map((row) => row.id));
      // New entries may arrive between pages (that only raises the total); fewer than counted means an incomplete read.
      if (expected === null || unique.size !== rows.length || rows.length < expected) throw new Error("budget entries incomplete");
      return rows;
    },

    async update(id: string, entry: LedgerEntry): Promise<void> {
      const { data, error } = await admin.from("ai_usage_logs")
        .update({ response: encodeEntry(entry) })
        .eq("id", id).eq("prompt_hash", LEDGER_MARKER)
        .select("id");
      if (error || !data || data.length !== 1) throw new Error("budget entry could not be updated");
    },
  };
}
