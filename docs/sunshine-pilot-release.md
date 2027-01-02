# Sunshine owner pilot — protected preview only

This integrates the owner workspace into the existing preview-only owner entry. Normal invitation and demo links continue to use the original Owner component. The workspace requires the exact `?workspace=pilot` opt-in, no fragment, and the system-generated origin of the intended Vercel preview build. Do not add a separate public route. Both staging branches disable automatic Git deployment so an explicit, coordinated preview build is necessary.

## Before any pilot

- Keep all production aliases and Founder access unchanged. Verify that the preview is protected and that the source and build match the exact candidate commit. If the required platform environment values are unavailable, the workspace is deliberately locked; do not bypass the gate.
- Run `node --test tests/owner-summary.test.mjs tests/owner-workspace.test.mjs tests/owner-entry-policy.test.mjs` and the existing Founder stage tests; complete the full application build. Verify owner invitation regression, mobile layout, and unauthenticated and unauthorized denial in the actual protected preview. Confirm server-side tenant isolation and MFA using the intended authorized pilot account; never use production owner credentials or an elevated browser key.
- Confirm the owner has agreed to participate before enrolling an account and verify the owner membership and consent server-side. No outreach, booking, billing, publishing, or customer actions are enabled in this workspace.
- The existing Prelaunch server read permissions are authoritative; the browser gate and route are defense in depth, not an authorization boundary. Do not enable the pilot on public production or promote this preview.
