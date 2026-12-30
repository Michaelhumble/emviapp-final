import type { SupabaseClient } from "npm:@supabase/supabase-js@2";
import { decodeEntry, encodeEntry, type Entry, LEDGER_MARKER, LEDGER_NOTE, type Row, type Store } from "./budget.ts";

const PAGE = 1000;

/**
 * Keeps public-chatbot budget entries in the existing ai_usage_logs table without changing it:
 * prompt_hash carries a fixed marker (separate from Sunshine 2.0 and every other AI service),
 * prompt carries a fixed note, response carries cost figures as JSON; user, IP and device stay empty.
 */
export function createUsageLogStore(admin: SupabaseClient): Store {
  return {
    async insert(entry: Entry): Promise<string> {
      const { data, error } = await admin.from("ai_usage_logs")
        .insert({ prompt: LEDGER_NOTE, prompt_hash: LEDGER_MARKER, response: encodeEntry(entry) })
        .select("id").single();
      if (error || !data?.id) throw new Error("budget entry could not be saved");
      return data.id as string;
    },
    async list(sinceIso: string): Promise<Row[]> {
      const rows: Row[] = [];
      let expected: number | null = null;
      for (let from = 0; ; from += PAGE) {
        const { data, error, count } = await admin.from("ai_usage_logs")
          .select("id,response,created_at", { count: "exact" })
          .eq("prompt_hash", LEDGER_MARKER).gte("created_at", sinceIso)
          .order("created_at", { ascending: true }).order("id", { ascending: true })
          .range(from, from + PAGE - 1);
        if (error || !data || typeof count !== "number") throw new Error("budget entries could not be read");
        expected = count;
        for (const row of data) rows.push({ id: row.id as string, createdAt: row.created_at as string, entry: decodeEntry(row.response) });
        if (data.length < PAGE) break;
      }
      const unique = new Set(rows.map((row) => row.id));
      // Entries arriving between pages only raise the total; fewer than counted means an incomplete read.
      if (expected === null || unique.size !== rows.length || rows.length < expected) throw new Error("budget entries incomplete");
      return rows;
    },
    async update(id: string, entry: Entry): Promise<void> {
      const { data, error } = await admin.from("ai_usage_logs")
        .update({ response: encodeEntry(entry) }).eq("id", id).eq("prompt_hash", LEDGER_MARKER).select("id");
      if (error || !data || data.length !== 1) throw new Error("budget entry could not be updated");
    },
  };
}
