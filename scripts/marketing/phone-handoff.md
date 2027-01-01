# Sunshine: conversation to owner review

This is a separate Prelaunch candidate. The public marketplace, existing Retell agent, payment and auth stay unchanged. No call or SMS is sent by this code.

## What can be rehearsed now

Open /owner.html?demo=phone on the private preview. A fictional phone conversation with two nail roles is filled in. Correct a role or schedule, preview the listing and confirm it. The demo resaves nothing, uses no carrier and makes no charge.

For a later private database test, install phone-handoff.sql in an isolated Prelaunch test environment and validate with synthetic drafts only. It links a reviewed recent phone draft to a 24-hour opaque review token. Founder status, permissions, epoch and draft status are checked on issue and owner access. A confirmation consumes the token and stores the exact corrected details privately; the founder can check status from Phone job drafts. A new token invalidates the previous unconsumed token.

## Real SMS connection (not enabled)

Retell supports mid-call SMS with an SMS-enabled associated number. Its preapproved shared number option uses a fixed message, so verify custom link support with the existing number before paying for anything. Provider docs: https://retellai.mintlify.app/build/conversation-flow/sms-node

1. Finish the dedicated private voice beta and verify the existing phone draft save receipt. Do not enable a live agent prematurely.
2. Ask the caller "May I text one link to the hiring draft you just approved, at the number you are calling from?" or "Dạ, em nhắn anh chị một đường link để xem bản nháp mình vừa duyệt, vào số điện thoại mình đang gọi được không ạ?" Confirm that they control the destination number, allow refusal, and explain STOP. For the first founder test, restrict the destination to Michael's verified own number. Never infer permission from a conversation alone. Store the consent, purpose, destination verification, language, call reference and time in a separate protected send ledger with limited retention. Do not place phone numbers in draft text, URLs, logs or prompts passed to unrelated services.
3. Verify the messaging provider registration, privacy and opt-out handling for the specific message type. Use an SMS-enabled number configured for that purpose. Keep all automatic sends disabled until the provider and founder explicitly approve the one-test setup.
4. Bind the review-link generator to the authenticated call and the exact saved/reviewed draft. Do not give the model a general-purpose SMS endpoint nor let it invent a URL or recipient. Use an allowlisted origin, one short-lived token, one server-side reservation per call and immediate gate recheck. The present draft-to-token function is founder-mediated; a separately reviewed server route is needed for automatic issuance. Check consent and suppression at send time. If a send fails or times out, inspect provider receipt; do not automatically retry. Never claim delivery merely from submission.
5. Once the owner opens the link, let them correct the draft and confirm privately. Before public posting, verify phone ownership/business authority through the actual approved account flow. A bearer link alone does not establish ownership. Make free posting usable without a purchase. Show only confirmed available packages and prices, and use the existing authenticated secure checkout only after the owner chooses. Never collect payment details or charge from a phone conversation.

No campaign, additional outreach or paid service is enabled by this branch.
