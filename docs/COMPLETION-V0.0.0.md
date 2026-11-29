# V0.0.0 completion report

Historical foundation receipt. The owner subsequently approved V0.0.0 and
Supplement 001 in specifications/V0.0.1-REQUEST.md. Current implementation,
browser evidence and checkpoint delivery are in COMPLETION-V0.0.1.md; this record
retains its original timing and unverified-outcome meanings.

Date: 2026-11-29. Status: **foundation implemented; ready for owner review**.
V0.0.1 has not begun. This is a local independent project checkpoint, not a
deployment, public release or owner acceptance receipt.

Architectural Supplement 001 is incorporated into the V0.0.0 review documents.
The owner-approved direction is customizable animated 3D characters in
predominantly 2D illustrated environments with lightweight 3D support. This is
direction approval; the final camera, full graphical demonstration and next
implementation build still require their stated reviews.

## Files created

The tracked inventory is reproducible with `git ls-files`. Principal groups:

| Files / directory | Deliverable |
| --- | --- |
| README.md, AGENTS.md, apps/web/AGENTS.md | Setup, boundaries, contributor/framework guidance |
| package.json, package-lock.json, tsconfig*.json, eslint.config.mjs, .npmrc, .nvmrc, .node-version, toolchain.json | Pinned reproducible JavaScript/toolchain foundation |
| .gitignore, .gitattributes, .editorconfig, .dockerignore | Cross-platform source/secret/artifact conventions |
| apps/web | Next/React shell, responsive CSS, original favicon, server-only health proxy, independent env/config/build |
| apps/server | Standalone HTTP/WS service, strict local configuration, lifecycle and bounded infrastructure probe |
| apps/godot | Compatibility/GDScript 3D project, original primitive scene, Web export preset and script UID |
| packages/contracts | Strict message/health/asset schemas, generated JSON Schema and handshake fixture |
| packages/database, database/migrations | Local target guard and infrastructure-only numbered migration |
| compose.yaml, infra/*.Dockerfile | Isolated PostgreSQL config and separate optional container build recipes |
| scripts, tests, .github/workflows | Setup/doctor/contracts/DB/Godot/live smoke commands, behavioral tests and CI checks |
| assets | Source/runtime/manifests/previews directories, asset instructions, original-placeholder provenance and notices |
| docs | Vision, architecture, roadmap, numbered decisions, asset standards, ledger, acceptance, protocol, browser/DB/development/toolchain/risk docs, revised V0.0.1 plan, preserved original request and Supplement 001, and this report |

Generated local env files, engine downloads, dependency backups, node_modules,
Godot caches, builds and screenshots are ignored and not part of the checkpoint.

## Validation and results

- Compatible pinned dependencies install; dependency audit returned zero known
  vulnerabilities at the time checked.
- `npm run validate` passed: ESLint, strict types including tools/tests, **10/10
  behavioral tests**, generated-schema drift check, server compilation and Next
  production build. The static home and dynamic foundation API are generated.
- `npm run dev` successfully started website and server as independent processes.
  `npm run smoke` passed all three HTTP checks and the correlated WS version probe.
- A fresh `npm ci` reproduced the dependency set and full validation passed again.
  A separate export of all staged source, with no node_modules, .next, dist or
  local env files, also passed `npm ci` and the entire `npm run validate` chain.
  Website typechecking generates its own Next route declarations first.
  The actual standalone production website/server also started and passed smoke.
  With the game server absent, the website health proxy correctly returned 503.
- Windows Chromium 134 reviewed the website shell at 1440×1000 and 390×844.
  At 390 px, the DOM had one main/heading, all four planned environment cards,
  an active stylesheet and no horizontal overflow. A real browser WS exchange
  matched its request ID with no capabilities. Final production navigation had
  zero console errors. Desktop screenshot inspection passed for this shell;
  mobile full-page/scroll captures timed out or repeated the top viewport, so
  those artifacts are invalid as full-page visual proof. No device/art acceptance
  is claimed from emulated widths or DOM checks.
- `npm run godot:check` passed exact engine verification, headless editor import
  and scene execution using 4.7.2 Standard. This proves project loading/script
  validity, not hardware rendering or the browser export.
- Dedicated database target/credential separation is configured and target
  rejection tests pass. `db:check` could not connect because no Docker/PostgreSQL
  engine is installed. No migration or foreign database operation occurred.

The development ledger records corrected initial failures rather than treating
them as successful receipts.

Original foundation checkpoint: commit `chore: establish V0.0.0 project foundation` on `main`,
with local annotated tag `foundation-v0.0.0-review`. Resolve its SHA with
`git rev-parse foundation-v0.0.0-review^{commit}`. This tag identifies the technical
review snapshot and does not grant owner release approval.

The supplement is a separate documentation checkpoint identified by local tag
`foundation-v0.0.0-supplement-001-review`; the original tag/history is preserved.
Neither checkpoint has been publicly pushed or deployed.

## Supplement 001 architectural changes

- Keep the repository, website/server split, Godot Standard/Compatibility pins,
  authoritative server, shared protocol and isolated database foundation. The
  existing Godot plane/cube remains an infrastructure placeholder. No components
  were restarted/replaced, executable schemas changed, or assets produced.
- Replace the fully modeled environmental requirement with illustrated PNG/WebP
  surroundings, animated/customizable 3D characters and lightweight 3D physical/
  depth support in one 3D coordinate space. Permit useful full 3D environmental
  objects. Supersede the prior 32×32 pixel-art standard; art resolution does not
  determine world measurements, logical grids or collision footprints.
- Specify unified catalog requirements for images/models/animations/materials/
  physical support, permanent IDs, versioned packages, licensing, dimensions,
  anchors, offsets, footprints, orientation, quality and compatibility. Art-only
  updates must load without rebuilding the application. The existing GLB-only
  manifest is explicitly an incomplete subset; no runtime loading support is claimed.
- Record rigged base bodies, adult body/race variation, removable/layered clothing/
  armor/weapons/accessories, fit/coverage/visibility, reusable animation and live
  appearance updates. Separate presentation from progression without invented
  class restrictions or mechanical effects from visual swaps.
- Recommend a fixed/restricted elevated camera with zoom while leaving projection,
  angle, rotation/zoom limits and final specification pending visual owner review.
  Perspective, lighting/shadows, transparent scenery, depth/occlusion, ground
  contact, stairs/elevation and interior visibility require browser experiments.
- Adopt the exact V0.0.1–V0.0.8 and V0.1.0 sequence from the supplement while
  retaining all later major objectives. Security, networking contracts and
  persistence architecture remain early cross-cutting work before dependent features.
- Add the ten-item combined graphical acceptance checklist. Owner approval is
  required before mass assets or full Creator Studio. V0.0.1 alone is an environment
  proof, not animated characters, equipment systems or the combined demonstration.

Updated files: README.md, AGENTS.md, assets/README.md, PROJECT-VISION,
ARCHITECTURE, MASTER-ROADMAP, V0.0.1-PLAN, DECISION-REGISTER, ASSET-STANDARDS,
BROWSER-EXPORT, PROTOCOL, RISKS, ACCEPTANCE-CRITERIA, DEVELOPMENT-LEDGER and this
report, plus the verbatim supplement in docs/specifications. New decisions
ADR-025–ADR-035 distinguish approved direction, requirements and unresolved methods.

Supplement verification is recorded separately in DEVELOPMENT-LEDGER.md. The
original runtime/browser receipts above are historical foundation evidence and
do not establish a working hybrid scene, catalog, character pipeline or camera.

For this supplement, `npm run validate` passed lint, strict types, all **10/10**
behavioral tests, generated-schema drift checks and production builds. A separate
documentation check confirmed exactly **16 Markdown-only paths**, sequential
decision/risk IDs, the owner's exact roadmap sequence, all ten visual criteria
pending and seven resolved local links. The saved supplement is byte-identical
to the source attachment; `git diff --check` passed. No new hybrid visual/device
or runtime-catalog acceptance is inferred from these checks.

## Unresolved issues and limits

1. Docker unavailable: local PostgreSQL/migration execution, repeat/no-op,
   rollback/restore and container builds remain unverified.
2. Matching export templates are pinned but absent. No Godot Web export/embed,
   bridge, GDScript transport, actual 3D browser/device test or performance claim.
3. ESLint 9 is the compatible current plugin set but has an upstream deprecation
   warning. Review plugin support before upgrading; do not force ESLint 10 peers.
4. No canonical mechanics package, skeleton/body/asset art approval, identity
   provider, public TLS/hosting, long-term backup or runtime content schema is
   finalized. Proposed/deferred decisions are explicit in the register.
5. The configured origin is the initially empty **public** GitHub repository
   `Revty79/serrian-tide-rpg-maker`. This foundation checkpoint remains local;
   no public push, remote CI or deployment occurred. Owner review,
   visual acceptance, low-end reference hardware and browser-game acceptance
   remain separate from these technical checks.
6. Hybrid-specific risks remain open: image/model perspective through zoom;
   transparency/depth and baked/runtime lighting/shadow consistency; stairs and
   interiors; texture/download/decoded memory and overlapping imagery; garment
   fit/coverage across bodies; and chunk/anchor stability during art updates.
   Camera/projection, compositing/depth method, skeleton/garment profiles,
   versioned hybrid catalog/loader/package format and performance budgets need
   demonstrated evidence. No 4 GB or simultaneous-character capability is claimed.

## Recommended next build

Review the supplemented foundation, then explicitly authorize **V0.0.1:
browser-based hybrid rendering environment** if acceptable. The revised plan
combines minimal 2D/3D environment proof, a candidate restricted camera/zoom and
independent runtime artwork with the preserved embed/transport/security proof.
It includes prerequisites, ordered steps, rejection tests, browser measurements
and explicit limits. Later milestones deliver detailed terrain, animation,
customization, occlusion/collision, a village, quality validation and multiplayer.
No canonical RPG mechanics or V0.0.1 implementation is authorized by this report.
