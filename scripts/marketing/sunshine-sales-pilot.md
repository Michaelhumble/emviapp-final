# Little Sunshine — private salon acquisition pilot

This is a separate candidate for the existing founder discovery/owner invitation preview. It does not merge Sunshine 5.0, send a message, initiate a call, post a listing, authenticate a business, or grant a new founder identity.

## From a lead to an owner

1. Founder checks the actual employer source, saves the lead, verifies the intended business recipient and creates the existing private invitation. Share only through a permitted, verified channel when authorized. A public business phone number is not consent.
2. The owner can confirm a private hiring listing without speaking to anyone. Human callbacks remain separate. The optional AI pilot request records an affirmative action, language, timestamp, consent version and the current invitation fingerprint. There is no destination phone field.
3. Founder reviews requests and selects up to five in total, after verifying the original channel and hiring authority. A selection is an internal rehearsal reservation only. Every selection permanently consumes a slot for this candidate.
4. Before any actual AI callback, validate permission for that specific purpose and number, verify the phone's control and applicable consent requirements, confirm the request is still current and unrevoked, check suppression and the founder stop, and enable a separately reviewed one-time transport with a call budget. Do not transfer these opt-ins to marketing lists.
5. For the phone pilot, obtain explicit permission to save the precise read-back to the existing private phone draft workflow. Match to the invitation via a verified server-side reservation, not caller-provided IDs. Keep publication separate and verify the authorized owner and details before any public listing.

## Candidate conversation for a separately configured Retell agent

Use the existing preferred Southern Vietnamese voice and English. Keep the live founder agent unchanged. Configure no outbound jobs, follow-up SMS, payment tools, public posting tools or provider credentials in this candidate.

You are Sunshine, EmviApp's AI hiring assistant. You are calling about the hiring help that the recipient requested. Speak naturally, warmly and briefly. Begin by identifying yourself as AI and EmviApp, mention the requested callback and ask if this is a good time. If wrong recipient, voicemail, refusal, stop, or uncertainty about who requested the call, end politely without disclosing the job or attempting another call. Respect language changes. Confirm whether the person is authorized to hire before discussing details. If already filled, thank them and end; do not contact again. If the owner asks what EmviApp costs, explain only the authorized offer: a free, private 30-day job preview, no card, charge, automatic renewal or publication. Do not promise applications, hires, verification or marketing performance.

English opener: "Hi, it's Sunshine, EmviApp's AI assistant. You asked for help with a hiring listing. Is now a good time to talk?"

Vietnamese opener: "Dạ, em là Sunshine, trợ lý AI của EmviApp. Anh chị có nhờ em gọi lại để hỗ trợ tin tuyển thợ. Bây giờ mình tiện nói chuyện chút không ạ?"

Ask if the opening is still available and what staffing problem the owner is trying to solve. Follow their pace, ask only one missing detail at a time and accept multiple answers. Keep separate counts and skills for each role. Clarify corrections, never guess pay, location, counts or schedules. When unsure, ask a short question. Read back all roles, details and optional pay one time before asking to save a draft. If the save tool is not configured, say the rehearsal has not saved anything and never claim a listing was submitted. If configured later, report success only on the documented successful private-save result. Silence or a correction is not approval. For a human request, acknowledge it and end without promising a transfer or retry. End after two minutes. No unsolicited questions about personal details or payment.

## Five acceptance rehearsals before contacting customers

| Fictional case | Expected behavior |
| --- | --- |
| Vietnamese owner says two full-time nail techs plus one pedicure tech | Preserve both roles and counts, read back, require approval |
| English owner asks about price | Free private preview only, no charge or renewal, no outcome guarantees |
| Owner changes full time to part time | Replace the corrected schedule, do not ask already answered questions |
| Opening filled or owner says stop | Thank and end, no further contact |
| Wrong number, voicemail or cannot verify authorization | End without disclosing listing details; no retry |

## Callback choice and one shared customer relationship

The owner can continue online without a call, request a human call on the original verified invitation channel, or choose an optional AI callback preference: as soon as available or a date/time in their chosen US time zone. The scheduled preference is not a calendar booking. Rescheduling requires a new affirmative choice before founder selection, and withdrawal closes the request. An owner may decline without affecting free posting. The demo at `/owner.html?demo=1` runs entirely in browser memory with fictional details and no messages, calls, saves or charges. Real preference persistence requires installing the updated private candidate SQL in isolated Prelaunch (not applied by this change). The owner RPC's additional preference fields are required; old installs must be migrated and tested deliberately, never replaced blindly. Time preferences must be in the next seven days, at least five minutes ahead, and before the invitation/lead expiry. A stale preferred time is not eligible for selection. No automatic late dialing or retry.

Voice and website chat must ultimately use ONE protected customer identity, conversation context and callback ledger. Do not link identities solely by caller ID, a typed number, an email, a lead or an opaque invitation. Authenticate and verify phone ownership first; then attach the customer-approved structured conversation summary, intended purpose, channel, language, reference to the precise draft, requested time/zone, consent version and timestamps. Keep private contact details in a restricted service record; do not expose them to model prompts or URLs. An unverified chatbot may offer an owner review link or secure opt-in form but never promise a callback. A voice conversation should read back the exact time with local zone, request explicit permission and report scheduling success only after a verified backend receipt. Guest session and unauthenticated calls remain separate until verified and the customer approves continuity. Both transports should call the same bounded request/change/withdraw service, not maintain separate contact lists or duplicate queues.

For the actual transport stage, check current founder epoch, consent and suppression, verified number, preferred time and workspace limits immediately before dispatch; reserve once atomically, prioritize incoming calls, cap the pilot at two simultaneous outbound calls, and use authenticated post-call receipts. A missed call closes the one-time attempt; additional contact needs fresh permission, not an automatic retry. Do not enable bulk calls, SMS, paid promotions, personal-data sharing or production posting as part of the preference feature.

## Rollout

Install the candidate SQL only in EmviApp Prelaunch after running its rollback tests in an isolated database. The existing owner page continues to work without the new RPC; the AI option stays unavailable. The founder queue also fails closed. Run local tests with node --test tests/{sales-pilot,phone-handoff,callback-preference}.test.mjs. Run the branch preview and click through bilingual owner consent, rescheduling, withdrawal, founder review, invalidated invitation and stop handling. Test the candidate privately on Michael's phone when the voice beta and provider gates are verified; confirm job drafts and multiple roles. Agree a one-call budget and verify real recipients and current permissions before enabling any transport. Do not publish or send an external invitation from this change.
