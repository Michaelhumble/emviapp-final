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
