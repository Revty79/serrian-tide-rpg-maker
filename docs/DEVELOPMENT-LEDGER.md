# Development ledger

## 2026-11-29 — V0.0.0 foundation

Authorization: the owner's pasted V0.0.0 request, preserved verbatim in
specifications/V0.0.0-REQUEST.md. Empty workspace; independent Git `main` initialized.
No existing Serrian Tide repository, credentials, database or prototype was used.

Significant work:

1. Verified official Godot stable/archive metadata, Web limitations, Node LTS,
   Next requirements, npm engine/peer ranges and PostgreSQL image metadata.
   Pinned 4.7.2 Standard/templates, Node 24.18.0/npm 12.2.1, Next 16.4.6,
   React 19.3.1, TS 6.0.3 and supported dependencies. SHA-256 verified the local
   Windows Godot archive before extraction.
2. Created npm workspace separation for website, Node server, shared schemas and
   local DB guard. Added explicit independent dev/build commands, lockfile,
   scoped env templates, idempotent setup, lint/types/tests and CI definition.
3. Added a minimal readable responsive website shell and server-only liveness
   proxy. Added an independent loopback Node service with honest DB status and
   bounded exact-version hello probe, without game/session/authentication state.
4. Added strict schemas, fixtures, generated portable JSON Schema/drift checks,
   and behavior tests for contracts, target rejection and real HTTP/WS transport.
5. Added isolated PostgreSQL Compose configuration, operator guard, numbered
   infrastructure-only SQL and checksum/transaction/identity conventions. Root
   DB credentials never enter app environments. No DB mutation performed.
6. Added a minimal original 3D plane/cube Godot scene, Compatibility project,
   single-thread Web preset, exact-version checker and optional export command.
7. Added architecture/vision/roadmap/decisions, asset organization/provenance,
   browser/deployment risks, operator/development instructions and detailed
   V0.0.1 plan. No next-slice implementation or mass assets.

Corrections and limitations discovered during implementation:

- First typecheck caught missing explicit Node types under TS 6; base config now
  names them, including tooling/tests in strict checks.
- Next lint identified the root anchor; changed it to supported `next/link` and
  configured the monorepo Next root. Next's generated per-app AGENTS.md was read
  and retained; local package docs were consulted for metadata/output conventions.
- ESLint 10 selection exposed current React/JSX/import plugin peer incompatibility;
  reverted to a clean compatible 9.39.5 set. Its upstream deprecation warning is
  documented; no force/legacy peer override. Initial generated dependency sets
  are retained only under ignored `.local` after automatic approval review denied
  their deletion. No project source or user data was deleted.
- npm 12 initially blocked esbuild's install helper. Reviewed/approved only the
  exact `esbuild@0.28.2` lifecycle entry; reproducible approval is in package.json.
- Browser review found an absent favicon; added an original small SVG under
  the documented Next metadata convention and provenance registry.
- Production startup warned that `next start` is incompatible with standalone
  output. Replaced it with a local assembly/launcher for the actual generated
  standalone server, copying its static/public outputs as documented by Next.
- Final source audit found Next's generated next-env imports depend on route
  declarations absent from a new checkout. Website typecheck now runs the
  documented `next typegen` before tsc, so it does not depend on a prior dev/build.

Validation receipts:

| Check | Result |
| --- | --- |
| Dependency installation / npm ls | Exact compatible workspace versions installed; no invalid peers |
| Fresh npm ci | Reproduced the pinned dependency set with the approved esbuild helper; audit returned 0; full validation passed again |
| Pristine staged-source export | git checkout-index into ignored .local/repro-source, initially no dependencies/builds/env; npm ci and full validate passed, including route type generation before any Next build |
| npm audit (including install audit) | 0 vulnerabilities returned at verification time |
| npm run validate | Passed lint, strict shared/app/tooling/test types, **10/10** behavioral tests, schema drift, server compile, Next production build |
| npm run dev | Website and independent server started on their reserved loopback ports |
| npm run smoke | Website 200, website upstream proxy 200, server liveness 200, correlated versioned WS reply |
| Production startup / smoke | Standalone website and compiled server started; full smoke passed; proxy returned 503 with upstream absent |
| Website browser checks | Windows Chromium 134 at 1440×1000 and 390×844; desktop screenshot inspected, 390px DOM had no overflow and all cards; browser WS correlation passed; final production console had 0 errors |
| Screenshot limitations | Mobile captures timed out or repeated the viewport; invalid full-page/scroll evidence retained only in ignored .local, no device/visual acceptance inferred |
| npm run godot:check | Godot 4.7.2.stable.official.ed1daf0bf; headless editor import and scene execution passed, no script/engine errors |
| npm run doctor | Correct installed Node/npm; Git available; Docker unavailable; ignored local env files present |
| npm run db:check | Dedicated nonsecret target printed; connection failed as expected with no local engine; details withheld; no writes |

Final browser, reproducible-install and checkpoint receipts are summarized in
COMPLETION-V0.0.0.md. Do not reinterpret missing Docker/templates/hardware as
successful validation. The scope stops for owner review before V0.0.1.

The workspace configured an origin during the pass. Read-only GitHub metadata
and `git ls-remote` verified `Revty79/serrian-tide-rpg-maker` is public and initially
empty. No remote writes/push/CI/deployment were performed. The local foundation
checkpoint is identified by `foundation-v0.0.0-review`; resolve that tag's commit
for the final SHA. CI action releases/tags and Node image metadata were verified;
actions and container images are immutable commit/digest pins.
