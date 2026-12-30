# Founder channel

The preview-only /marketing-lab.html runs a tab-local rehearsal. It cannot authorize the worker. The separate /founder.html signs in to Prelaunch only. It uses fictional jobs, private tab edits and database-backed test decisions. Never use production credentials. Do not treat the preview as a production stop control.

The SQL file is for a dedicated Prelaunch migration only. It must never run in the website migrations directory. Leave the founder and worker key unset until verified. Only a database owner can assign the founder UUID after an independently confirmed Supabase Auth account has been verified. No first-user enrollment. When changing identity or worker keys, pause, clear the lease, rotate the epoch and remove outstanding approvals in one transaction.

Before enabling anything, test the founder and a separate unprivileged account. Confirm that pause invalidates an outstanding approval and a stale resume fails on another device. Stop confirmation requires a successful second status read with the same epoch and no active approvals. If unavailable, cancel running GitHub Actions directly and keep EMVI_DAILY_DRAFTS disabled. Acknowledgment cannot retract an already delivered artifact. No social providers are controlled by this channel.

Founder login requires a verified pre-enrolled account with a password and an authenticator app. Provision the verified factor before assigning the UUID. The prelaunch SQL also requires an aal2 session. Never assign a founder role to a shared test phone number or use a fixed practice code for a founder. The separate /phone-test.html demonstration has no database or SMS integration and resets on refresh.
