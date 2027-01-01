# Form and checkout release checklist

This branch is a review deployment. The live domain and live database/function deployments are unchanged.

## Verified
- Public preview loads the reviewed job cards and the photo carousel.
- Hire Talent opens the free posting form and prevents empty submissions.
- Sell a Salon renders the owner sign-in gate. The original eight-step wizard and pricing component remain.
- All eight industry landing routes use the reviewed job feed and honest photo invitations.
- Footer uses a single bilingual layout across routes, with full specialty and city links.
- Active checkout and webhook function deployments were found. No real payment was initiated.
- Unit and source checks exercise basic contact quality, review version matching, public field projection, form validation, and Stripe signature verification.

## Hold paid activation until these checks pass
1. Rehearse marketplace-reviewed-listings.draft.sql against a schema-matched staging database. Test denied client writes, modified and deleted rows, paid active salon listing projection and omitted private fields. Deploy the approved server-side listing review worker or founder approval operation. The current preview falls back to the two contact-screened jobs and no salon sale when the RPC is absent.
2. Use an isolated test-mode Stripe key and test webhook destination. The prelaunch database currently does not have the app's marketplace and payment tables; provision a schema-matched staging environment before writing fixtures. Do not use production customer data or real cards.
3. Reconcile checkout once per Stripe session using an atomic unique session-to-listing mapping, validate webhook owner/session/amount/currency, and retry safely on a transient database error. The current webhook changes cover missing secret, signature and paid-state checks. They have not been deployed. Its old salon creation logic and verification endpoint require additional reconciliation work before any charge.
4. Test paid, declined, canceled and delayed payments, duplicate delivery, concurrent retries, and signed-out/other-account return URLs. Check the receipt against the exact owner and the single saved listing. Never derive the receipt amount from the displayed plan price.
5. Confirm the full authenticated salon wizard on a phone, including a valid contact, photos, preview, back navigation and test-mode checkout. Confirm an authenticated free job submission and an authorized approval appear in Jobs and the specialty page. Preview currently shows honest submitted-for-review copy.
6. Only after the above passes, deploy migrations and Edge Function changes with the approved production release and set VITE_SALON_CHECKOUT_ENABLED=true for the intended environment; leave the live setting absent while these gates are unfinished. Rebuild and test public and signed-in routes again.

The approved public review table stores listing IDs and version timestamps only. An authorized reviewer checks identity/contact plausibility, freshness, consent, and private information in publicly displayed descriptions and photos before approval. A changed row requires re-review. Keep existing raw-table privacy holds in place.
