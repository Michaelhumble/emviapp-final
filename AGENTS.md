# AGENTS.md

- Tailwind reads `tailwind.config.js`, not `tailwind.config.ts`; add theme tokens there. Why: PostCSS resolves the `.js` file first, so edits to the `.ts` file have no effect.
- Colors, gradients and shadows are HSL tokens in `src/index.css` (Futuristic Pearl identity) exposed through `tailwind.config.js`; new UI uses those tokens, not hard-coded color classes. Why: one place controls the approved palette.
- The four primary entrances (labels, paths, icons) live in `src/config/primaryJourneys.ts`; header, homepage and mobile menu read from it. Why: avoids three diverging copies.
