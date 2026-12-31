# Marketplace launch gate — inventory and public claims

The main jobs route temporarily omits unreviewed artist/salon recommendations, keeps the existing job cards, and keeps the navigation links to the other categories. The footer preserves navigation, legal links, brand, social links, and popular cities/roles but no longer displays unsupported adoption and rating figures.

The SQL in this directory is intentionally a draft rather than an executable migration. Test against a schema with existing permissive SELECT and ownership policies before applying. Verify signed-out, unrelated authenticated, owner and administrator/service role access; test private salons, expired salons, nulls, QA marker variations, and owner edits. Verify all direct and alternate listing routes and any views/RPCs that may bypass RLS. No record deletion is involved. Passing a marker filter is not proof of owner confirmation.

Before launch: resolve owner provenance for every public listing, confirm actual auth/post/apply paths with private test accounts, inspect directory and direct detail pages, and check public privacy and checkout end to end. Do not report preview status as production status.
