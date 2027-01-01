# Little Sunshine 5.0 candidate
**Not a production cutover.** This branch introduces a shared channel-neutral conversation service. Both transports send the same bounded request, receive the same policy, intent, reply, and controlled navigation. The voice transport must consult this service for business answers; the conversational speech model remains a separate transport.

## Contract
POST JSON to the authenticated Edge Function. Fields: message (1–1000 chars), channel (chat or voice), language (en or vi), history (optional, last six user/assistant turns, each with role and text of no more than 500 chars). Omit caller metadata, contacts, credentials, audio and raw transcript. Replies include version, intent, language, reply, ctaButtons, mode, optional copy-only draft, saved=false and published=false. The voice channel speaks the reply in the requested language and offers relevant website navigation verbally; it must not claim it has written anything.

## Safety and release gates
- Both production opt-in settings default off: VITE_SUNSHINE5_ENABLED and SUNSHINE5_CORE_ENABLED. The existing provider switch and budget ledger remain authoritative. No additional model or payment subscription.
- Model answers cannot choose actions; job results come from an anonymous public reader, not a service role. Do not expose raw private listings, contacts or metadata.
- User conversation is ephemeral; no customer history persistence or cross-channel identity linking. Voice provider retention settings still require a separate review.
- Drafts are templates to review. Existing owner forms retain their authorization, data review and confirmation process. The candidate service has no mutation APIs. It must not turn a phone call into a verified ownership claim.
- Retain the existing voice configuration until an isolated new agent has passed web and phone tests. A voice integration requires a server-side authenticated custom function (args only), not a browser-exposed secret or unrestricted tool.
- Complete provider-backed and browser/phone integration tests, multilingual listening tests, public-data visibility, owner draft review, concurrency/cost limit checks, and explicit production release approval before enabling. No live customer or outreach test without consent.
- Local automated checks: node --test tests/sunshine5-core.test.mjs. Simulated job search tests use synthetic fixtures; no production customer data.

## Private beta update
- Shared guidance now preserves separate hire roles and counts, seller city/type/price, buyer location/budget and job seeker specialty/schedule. The guided beta remains usable with no provider.
- Staging-only integration entry is `supabase/functions/sunshine5-core/betaEntry.ts` (deployed as index.ts in the existing `sunshine5-core-beta` Edge Function). The OpenAI Responses adapter uses GPT-6.2 Sol, store=false, low reasoning, 300 output tokens, one bounded request and no tools. It never handles customer records or payment data.
- Activation is intentionally off absent ALL required server-only config: `SUNSHINE5_BETA_MODEL_ENABLED=true`, `SUNSHINE5_BETA_OPENAI_KEY` (an authorized project's own OpenAI credential), and `SUNSHINE5_BETA_MODEL_TOKEN` (random strong server-to-server token, at least 32 characters). The Retell custom function and Vercel branch-preview server also require the same token, passed as `x-sunshine5-beta-token`. Never expose it or the key in frontend code or messages. No credential was read or copied for this update.
- The existing staging-only `sunshine5-beta-budget.sql` creates an atomic hard limit of 6 paid attempts per UTC day and 20 lifetime. Failure/timeout counts; no retry. No messages or identities are recorded. Only the service role can reserve; public roles cannot read or execute. The existing production budget remains unchanged.
- Preview GET probes deliberately omit model tokens and do not consume budget. Actual model responses may vary in wording; same policy and input are passed to the same model. Voice speech may adapt wording; routes and listing receipts remain server-owned. A real OpenAI request, voice audio, and deployed website integration are release gates, not claimed by mocked tests.
- Staging and production are separate. Keep actual publishing, owner verification, cross-channel identity/history and customer transaction integrations for a separately verified workflow, not a blanket agent write permission.
- Test command: `node --test tests/sunshine5-{core,preview,model}.test.mjs`.
