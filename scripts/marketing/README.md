# Daily campaign drafts

Run `node scripts/marketing/daily.mjs 2026-12-30 /tmp/emvi-review` with Node 24, FFmpeg with libass and libx264, ffprobe and DejaVu Sans. Omit the arguments to use today's Pacific date and marketing-output. Use a fresh output directory on retries. A completed day is never overwritten.

Each packet contains four silent portrait MP4 drafts, a brief with tracked links, and an import file for Marketing HQ. The two daily selections rotate through the repository originals. They do not incorporate browser edits, approvals, performance metrics or customer data. Importing keeps existing local versions. Review the file and video together before using any copy.

The GitHub Actions workflow requires the default branch and repository variable EMVI_DAILY_DRAFTS set to enabled. It runs at 14:17 UTC and retains review artifacts for seven days. Repository readers may see the drafts. Actions minutes and storage may count toward account usage. No credentials for social platforms or AI providers are required. No upload to social platforms is implemented.

Remove the variable to disable future jobs and cancel any running job in Actions. Pause this browser only affects that tab immediately. Stop marketing changes the server policy and invalidates worker leases. A render already in progress can finish its current file. A previously authorized artifact transfer may complete. Test with `node --test tests/marketing*.test.mjs`.

## Rollback test

Run `node tests/marketing-sandbox.mjs` and execute the entire generated SQL as one batch in a non-production Supabase SQL session. Expect sandbox_removed=true and no errors. On errors roll back the session. This uses unique schemas, synthetic user IDs and a substitute has_role, with the actual database roles and auth.uid(). It does not verify real sign-in, API configuration, role provisioning or a browser session.

## Stage 1 deployment order

1. In an isolated Supabase staging project apply the originals and marketing control migrations in order. Run the rollback-only SQL checks in tests/marketing-control.sql against a disposable test environment. Never use a production session for those checks.
2. Provision the one founder by verified auth user UUID through the database owner account. That user must already hold the admin role. No browser account can self-enroll. Leave the worker key null for browser-only review. Provision a random UUID worker key separately if daily rendering is needed. Set paused=true, rotate epoch with gen_random_uuid() and clear lease whenever replacing a founder or key. Never store actual values in source.
3. Deploy the disabled social-generate handler and preview frontend. The new controls stay locked if the founder or database is missing. Confirm an unrelated admin cannot read or change founder settings. Local copies from older builds cannot be recalled.
4. Enable only the desired capabilities. Every permission change invalidates prior copy approvals. Resume permitted work explicitly. Test a stop on a second device. Privileged decisions are recorded with timestamps and subjects, without raw copy, voice files or credentials. Local editing, private file playback and notes are not server events.
5. Optional daily rendering requires the dedicated EMVI_WORKER_TOKEN and the matching Supabase publishable key in EMVI_PUBLISHABLE_KEY as GitHub Actions secrets. Never supply a service role key. Set EMVI_SUPABASE_URL explicitly for the worker. This does not change the browser database. Verify both clients independently before testing. A Vercel preview can still point at production. Leave the repository variable off until the intended deployment is verified. Each claim consumes one Pacific day, including failed or cancelled runs. Enable both daily and render before testing. Check the action log after stopping. Direct offline CLI runs without GITHUB_ACTIONS are for local tests, outside the central service.

No social provider or paid generator is enabled by these controls. The legacy queue is separate. Do not use its status for publishing. The only approved export here is a local review copy. The server validates a fingerprint of both captions, platform, consent flag and listing version. Owner consent is an admin attestation, not independent evidence. A future publishing service must verify the final media and actual owner consent at send time.
