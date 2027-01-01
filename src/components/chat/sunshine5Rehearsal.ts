// Private, zero-transport rehearsal: the exact shared conversation core, without
// model, listing reader, storage, messaging or payment. Never used in production.
import { parseInput, runBrain } from '../../../supabase/functions/sunshine5-core/brain.ts';

export async function rehearseSunshine(input: unknown) {
  return runBrain(parseInput(input));
}
