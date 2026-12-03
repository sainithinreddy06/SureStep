# Repository instructions

## Project references

- Project: SureStep (TerraGuard AI)
- Repository: https://github.com/sainithinreddy06/SureStep
- Live site: https://terra-guard-ai-five.vercel.app
- Public API catalog: https://github.com/public-apis/public-apis
- UI/UX Pro Max source: https://github.com/nextlevelbuilder/ui-ux-pro-max-skill
- Supported local environment: Windows and PowerShell.

## Mandatory skills

- Locate, read and apply the Ponytail skill throughout every engineering phase. Default to its smallest complete, production-quality change. If the skill is unavailable, record the blocker and pause source changes.
- For UI structure, styling, interaction, responsive behavior or accessibility work, locate, read and apply UI/UX Pro Max before implementation. Use focused searches that match the actual product and stack, and treat generated design guidance as recommendations that still require project-specific review and verification.
- When model selection is supported, use stronger reasoning for planning, architecture, security and complex debugging, and efficient models for routine, well-scoped implementation.

## Safety and data handling

- Read `AUDIT.md` and `ROADMAP.md` before implementation; update both when evidence or phase status changes.
- Keep live, cached, estimated, stale, demo, model-generated and unavailable data explicitly distinguishable in types, APIs, UI copy and tests. Do not present any of them as verified live data. If data is absent or an upstream fails, show an explicit unavailable state; never synthesize a live hazard or safety classification.
- Treat camera, terrain, risk and Ranger AI behavior as experimental and non-authoritative. Camera observations must never be represented as guaranteed-safe walking or foot-placement instructions, and no physical-safety guarantee may be made without independently validated evidence.
- Use synthetic data and isolated providers/Firebase Emulator for tests. Do not query or modify production Firestore records as part of routine testing. The deployed incident archive must be treated as potentially containing old sample data until an owner-approved review.
- Never print, commit or copy credentials. Keep AI/API credentials server-side; do not make billable model calls without explicit approval.
- Keep the community incident archive disabled until authentication, moderation, retention, abuse controls and privacy review are implemented. The repository Firestore rules must remain deny-all unless a tested replacement is approved.
- Do not add numeric “confidence”, “safety” or “tree agreement” percentages unless they are defined, calibrated and validated for the displayed claim.
- Ranger AI must not receive precise device location by default. Any future location sharing requires an explicit, informed user action and documented retention/provider behavior.
- Obtain explicit approval before destructive data migrations, paid services, production configuration changes or production deployments.
- Prefer free and open-source technologies where they satisfy the requirement. Verify a public API's current documentation, license, provenance, availability and failure semantics before adopting it; a catalog listing is not validation.

## Repository workflow

- Before starting, inspect the local worktree and remote relationship: run `git status --short --branch`, inspect remotes, fetch the relevant remote refs, and compare the working branch with its upstream. Preserve unrelated local changes and never overwrite them to obtain a clean tree.
- Inspect the existing implementation before editing. Trace affected callers, tests, fixtures, configuration and exports, and reuse established project patterns where they remain sound.
- Use the simplest maintainable production-quality architecture that fully solves the requested problem. Avoid unnecessary rewrites, speculative abstractions and new dependencies when the platform or existing code already provides a clear solution.
- Work on a dedicated feature branch; never push directly to `main` unless the owner explicitly requests that exact action.
- Create a meaningful pull request for completed branch work. Do not describe an unpushed branch, unreviewed change or failing check as merged or complete.
- Preserve unrelated changes. Run the narrowest relevant check first, then required tests/builds. Do not call the existing `lint` script a linter without verifying its behavior; the baseline scripts currently run TypeScript `--noEmit`.
- Verify deployment routing independently of the Vite development proxy. The current Vercel project is configured as a Vite frontend rooted at `frontend`; production API paths were observed returning 404.
- Keep claims in UI, README and model documentation aligned with tested behavior and clearly state limitations.
- Do not stop at recommendations when implementation is requested and supported: implement, test and document the change. If credentials, access, hardware or external services prevent completion, record the exact blocker instead of inventing a result.

## Verification and handoff

Test and verify every implementation in proportion to its risk. Use UI/UX Pro Max for design work and verify the result against the project palettes, keyboard interaction, accessibility requirements and responsive layouts. Never mark incomplete or unverified work complete.

After every phase, update `DEVELOPMENT_PROGRESS.md` with four explicit sections: completed, pending, blocked and verified. Include the revision, checks run, publication status and remaining gates. `PROGRESS.md` remains the historical record for earlier work and should be updated when an existing milestone narrative also changes. Compare local commits with GitHub before declaring a branch synchronized.
