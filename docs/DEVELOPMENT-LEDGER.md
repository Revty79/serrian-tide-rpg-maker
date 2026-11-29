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

## 2026-11-29 — Architectural Supplement 001

Authorization: continue V0.0.0 and incorporate the owner's hybrid direction into
the architecture, roadmap, decisions, asset standards, ledger and completion
report. The verbatim supplement is preserved in
specifications/ARCHITECTURAL-SUPPLEMENT-001.md. The original request remains
historical source; the supplement overrides conflicting visual requirements and
early milestone numbering while preserving compatible requirements.

Significant documentation changes:

1. Adopt animated/customizable 3D characters in predominantly 2D illustrated
   environments with lightweight 3D support and mixed assets in 3D coordinates.
   Supersede fully modeled surroundings and the prior 32×32 pixel-art standard;
   keep physical measurements/grids independent of art resolution.
2. Expand asset design to PNG/WebP, GLB/glTF, skeletal resources, materials/textures
   and physical support in one versioned/licensed catalog. Specify dimensions,
   anchors, footprints, offsets, rendering/orientation, quality and compatibility;
   art-only updates require no application recompilation. Explicitly retain the
   actual GLB-only executable schema as a subset requiring a future reviewed
   contract/loader extension, not an already working hybrid catalog.
3. Record rigged adult base bodies, races/proportions, appearance customization,
   removable/layered equipment, reusable animation, fit/coverage/mesh visibility
   and live swaps. Separate visual presentation from mechanical progression and
   classless canon; do not invent class filters or gameplay effects.
4. Keep a restricted/fixed elevated camera with zoom as a recommendation; final
   projection/angle/orientation/limits require owner approval after demonstration.
   Record open perspective, alpha/depth, ground contact/light/shadow, stairs and
   interior decisions and their browser/memory risks.
5. Replace early roadmap numbering with the supplied V0.0.1–V0.0.8 and V0.1.0
   sequence; retain all later major objectives and early security/network/persistence
   architecture. Revise the V0.0.1 plan to minimal hybrid environment/runtime-art
   proof with the compatible embed and nonprivileged transport work.
6. Add all ten graphical demonstration criteria and the owner's approval gate
   before mass asset production or full Creator Studio. Direction approval,
   foundation acceptance, final camera and full graphical acceptance are distinct.
7. Update related README/contributor/product/browser/protocol/risk/acceptance docs,
   add ADR-025–ADR-035 and mark ADR-015/019's retained/clarified roles. Preserve
   prior source/checkpoint evidence without claiming fresh hybrid runtime proof.

Preserved implementation: all apps, Godot scene/preset, packages/executable
schemas/fixtures, database migrations/config, scripts, dependency pins/lockfile
and CI remain outside this documentation patch. No components restarted, runtime
features built, new assets made, databases touched, public pushes or deployments.
V0.0.1 remains unimplemented until explicit foundation approval.

Validation/results and final documentation checkpoint are recorded below. Prior
foundation receipts above retain their original meaning; no graphical/camera or
hardware acceptance is implied by this supplement.

| Supplement verification | Result |
| --- | --- |
| Preserved owner source | SHA-256 comparison confirmed the saved supplement is byte-identical to the attachment; original V0.0.0 request unchanged |
| Scope assertion | Exactly 16 Markdown paths changed/added; no app code, executable schema, asset artifact, dependency, migration or runtime configuration changes |
| Documentation integrity | ADR-001–035 and R-01–28 unique/in order; roadmap versions exactly match the supplied sequence; all ten visual criteria remain Pending; seven local Markdown links resolve |
| git diff --check | Passed; staged scope/diff inspected before checkpoint |
| npm run validate | Passed ESLint, strict shared/app/tool/test types, Next route type generation, 10/10 tests, schema drift checks, server compilation and Next production build |
| Hybrid runtime / graphical acceptance | Not implemented or tested; no new browser export, camera, image/model integration, rig/equipment, performance or hardware proof claimed |
| Operational changes | No database operations, service restarts, public pushes or deployments; prior unavailable Docker/templates/hardware limits remain |

Local documentation checkpoint: commit `docs: adopt hybrid rendering supplement
001`, tagged `foundation-v0.0.0-supplement-001-review`. The original
`foundation-v0.0.0-review` tag and implementation history are preserved. This
checkpoint records documentation adoption only; stop for V0.0.0 owner review.
