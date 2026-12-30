# Daily campaign drafts

Run `node scripts/marketing/daily.mjs 2026-12-30 /tmp/emvi-review` with Node 24, FFmpeg with libass and libx264, ffprobe and DejaVu Sans. Omit the arguments to use today's Pacific date and marketing-output. Use a fresh output directory on retries. A completed day is never overwritten.

Each packet contains four silent portrait MP4 drafts, a brief with tracked links, and an import file for Marketing HQ. The two daily selections rotate through the repository originals. They do not incorporate browser edits, approvals, performance metrics or customer data. Importing keeps existing local versions. Review the file and video together before using any copy.

The GitHub Actions workflow requires the default branch and repository variable EMVI_DAILY_DRAFTS set to enabled. It runs at 14:17 UTC and retains review artifacts for seven days. Repository readers may see the drafts. Actions minutes and storage may count toward account usage. No credentials for social platforms or AI providers are required. No upload to social platforms is implemented.

Remove the variable to disable future jobs and cancel any running job in Actions. The browser pause button affects only the browser. Test with `node --test tests/marketing*.test.mjs`.
