# Repository instructions

## Mandatory Ponytail requirement

The project owner requires the Ponytail skill to be located, read and applied throughout every engineering phase. Locate and load the actual skill instructions before source-code implementation. If they are unavailable, record the blocker and pause source changes.

## Safety and data handling

- Read `AUDIT.md` and `ROADMAP.md` before implementation; update both when evidence or phase status changes.
- Do not present simulated, estimated, cached, stale or model-generated information as verified live data. If data is absent or an upstream fails, show an explicit unavailable state; never synthesize a live hazard or safety classification.
- Treat camera, terrain, risk and Ranger AI behavior as experimental and non-authoritative. Do not provide foot-placement instructions or physical-safety guarantees without independently validated evidence.
- Use synthetic data and isolated providers/Firebase Emulator for tests. Do not query or modify production Firestore records as part of routine testing. The deployed incident archive must be treated as potentially containing old sample data until an owner-approved review.
- Never print, commit or copy credentials. Keep AI/API credentials server-side; do not make billable model calls without explicit approval.
- Obtain explicit approval before destructive data migrations, paid services, production configuration changes or production deployments.

## Repository workflow

- Work on a dedicated feature branch; never push directly to `main` unless the owner explicitly requests that exact action.
- Preserve unrelated changes. Run the narrowest relevant check first, then required tests/builds. Do not call the existing `lint` script a linter without verifying its behavior; the baseline scripts currently run TypeScript `--noEmit`.
- Verify deployment routing independently of the Vite development proxy. The current Vercel project is configured as a Vite frontend rooted at `frontend`; production API paths were observed returning 404.
- Keep claims in UI, README and model documentation aligned with tested behavior and clearly state limitations.

## Verification and handoff

Use UI/UX Pro Max for design work and verify the result against the project palettes, keyboard interaction, and responsive layouts. After each meaningful batch, update PROGRESS.md with the revision, checks, publication status, and remaining gates. Compare local commits with GitHub before declaring a branch synchronized.
