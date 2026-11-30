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

## 2026-11-29 — V0.0.1 browser hybrid environment

Authorization: the owner approved V0.0.0/Supplement 001 and explicitly requested
the bounded V0.0.1 implementation and checkpoint push to the established origin.
The verbatim request is preserved in specifications/V0.0.1-REQUEST.md. Subsequent
steering explicitly requires Google Chrome and broad browser compatibility.
Actual browser versions and unavailable platforms are recorded separately.

Implementation:

1. Preserved the foundation and original Godot scene; added a dedicated website
   /preview with one real Standard 4.7.2 Compatibility single-thread Web iframe,
   launch/loading/ready/error/retry/exit, responsive controls, focus and navigation
   teardown. Matching official SDK/templates are SHA-256 verified; each export
   verifies the actual selected per-user release-template ZIP.
2. Added original illustrated ground/green/autumn tree test PNGs, 3D marker,
   plinth/steps/partial overlap block, basic lighting and candidate orthographic
   elevated camera (~35°, azimuth 0, zoom 8–18m). Built-in imagegen creation/edit
   prompts, final paths/hashes and provenance are recorded; no mass art pipeline.
3. Extended the retained GLB contract with bounded PNG/catalog/provenance schemas,
   validated read-only server resources, same-origin website proxies and Godot
   hash/header/dimension/decode checks. Runtime art swaps are atomic; failed reload
   retains validated art. Physical metadata/anchors remain independent of pixels.
4. Added strict versioned origin/source/instance bridge messages, actual Godot
   WebSocketPeer-to-Node correlation, at most two attempts and readable failures.
   Scoped CSP permits WASM compilation without generic JavaScript eval; validators
   use Zod jitless mode. Existing empty gameplay capabilities/wire version remain.
5. Added verified Windows bootstrap/export tooling, runtime revision CLI, six
   behavioral tests, real-browser/fault/performance harness, exact owner commands,
   architecture/decision/risk/acceptance/roadmap updates and completion report.
   Workspace packages are 0.0.1; exact added tooling pins are Playwright 1.65.1
   and esbuild 0.28.2. No migration, persistence or external deployment was added.

Executed evidence:

| Check | Result |
| --- | --- |
| Reproduced foundation before extension | Original lint/types/10 tests/schema/build and headless Godot import/run passed |
| Current source validation | Fresh isolated publication checkout: npm ci, full npm run validate (ESLint, strict app/shared/tool/test types, 16/16 behavioral tests, schema drift, compiled server and production Next builds) passed; tracked tree remained clean |
| Engine/tooling | Official editor/template archive SHA-256 verified, selected Web release ZIP guarded, Windows bootstrap exercised, headless import/run and actual Web export passed |
| Reproducible engine/security checks | Clean isolated checkout reused the verified editor/per-user templates through GODOT_BIN; Godot import/run and actual Web export passed; npm audit --omit=dev --audit-level=high found zero vulnerabilities |
| Live production transport | Listener command lines verified actual Next standalone and compiled Node; smoke passed website/proxy/liveness/correlated WS with no gameplay capabilities |
| Google Chrome 134.0.6998.166 | 15/15 checkpoint groups; zero healthy errors; cold 12.02s, four warm entries 3.76–3.95s, sampled 56 FPS |
| Edge 158.0.4370.45 | 15/15; zero healthy errors; cold 12.31s, warm 3.76–3.95s, sampled 56 FPS |
| Firefox 159.0 | 15/15; zero healthy errors; cold 13.07s, warm 10.77–11.78s, sampled 34–56 FPS; slower result retained |
| Windows Playwright WebKit 27.2 | 15/15; zero healthy errors; cold 11.69s, warm 11.48–12.37s, sampled 60 FPS; supporting engine coverage, not actual Safari |
| Independent runtime updates | All four loaded r1→r2 and a newly registered post-build r3 at a unique filename with identical WASM/PCK/JS/config/bridge, website BUILD_ID and compiled server hashes; source catalog/provenance restored and temporary copy removed |
| Quality/placement | 1254→512px textures preserve actual 14m ground and 3.6m tree mesh widths |
| Rejection/recovery/lifecycle | Invalid catalog, corrupt/missing PNG, initial failure/retry, bad bridge version/action/source, unsupported server replies with exactly two attempts, focus, repeated entry/exit/navigation and unavailable WebGL2 passed |
| Screenshots/measurements | Three final Chrome screenshots visually inspected; exact four-browser samples/bytes/frame percentiles/partial memory/hashes in docs/evidence/v0.0.1/measurements.json and PERFORMANCE-V0.0.1.md |
| Database/container | Docker/psql unavailable; guarded dedicated db:check failed to connect; no migration or foreign database access. Docker recipes updated but container execution remains unverified |

Testing used Windows 11 Home 10.0.26300, Ryzen 5 5600G, 32,898,056 KiB visible
RAM. Chrome/Edge reported the RX 6600 D3D11 path. Firefox's adjusted R9 label and
Windows WebKit's Apple GPU label are reported verbatim, not physical-hardware
claims. Initial game transfer was approximately 14.84 MiB; detailed encoded/
decoded bytes, frame-time percentiles and partial memory methods are in the
performance report. No Safari/macOS/iOS, physical mobile, 4GB/integrated-GPU,
complete memory-reclamation or multiplayer capability is inferred.

Corrected failures and excluded receipts:

- HTTPRequest initially attempted gzip decompression after the browser had already
  decoded the response. Disabling that extra step fixed loading; corrupt bytes
  still fail actual SHA/PNG validation.
- The one-shot WS server can close before the next browser frame. Consuming its
  queued packet before testing CLOSED fixed a valid-reply/close race.
- Firefox exposed a caught Zod JIT evaluation attempt under the strict CSP.
  Explicit jitless configuration removed it without weakening script policy.
- WebKit paused rendering when the narrow-layout controls scrolled the iframe
  fully offscreen. A sticky scene viewport keeps it visible during control use;
  final narrow/retry assertions pass. Background simulation remains unproven.
- Early production attempts still had owned development watchers on the ports
  after pipe Ctrl+C. Their measurements and interrupted runs were excluded.
  Final service identities were checked. A Windows EBUSY rebuild was resolved by
  stopping the owned standalone server before a successful Next rebuild; the
  owner instructions document this constraint.
- Interrupted harness registration data was restored and unused test copies
  retained only in ignored local storage. The final four-browser suite completed
  normally, restored the canonical three-asset catalog/provenance and removed its
  temporary copies. Bulk/failure evidence stays ignored.

Final document integrity: all 26 local Markdown links resolve; ADR-001–046 and
R-01–29 are unique/in order; the saved implementation request is byte-identical
to the owner's attachment. All nine measured application/server artifact hashes
still match the production browser evidence. Staging asserted the exact 80 task
paths and excluded private/generated files; comparison against the local secret
and credential-pattern checks passed without printing credentials. The final
documentation receipt changes only the README and this ledger. Owned test
services were stopped and reserved preview ports released.

Delivery: [COMPLETION-V0.0.1.md](COMPLETION-V0.0.1.md),
[WINDOWS-V0.0.1.md](WINDOWS-V0.0.1.md) and
[PERFORMANCE-V0.0.1.md](PERFORMANCE-V0.0.1.md). The checkpoint is tagged
v0.0.1-review; its resolved SHA and remote/CI verification are reported in final
delivery after publication. This authorizes source push only. No application
deployment, existing Serrian Tide application/database access, V0.0.2, character
system or gameplay work. Stop for owner review; all ten combined graphical
approval criteria and final camera remain pending.

## 2026-11-29 — Architectural Supplement 002

Authorization: roadmap and architectural planning for intelligent NPCs,
autonomous AI GOD, hybrid human/AI GOD and persistent living world simulation.
The supplied requirements are preserved in
[specifications/ARCHITECTURAL-SUPPLEMENT-002.md](specifications/ARCHITECTURAL-SUPPLEMENT-002.md).
This pass does not authorize AI implementation, V0.0.2 or deployment.

Planning changes:

1. Added V0.11.0 intelligent NPCs, V0.12.0 AI GOD and hybrid GOD operation, and
   V0.13.0 persistent living world simulation without renumbering the approved
   graphical/session sequence. Detailed AI subversions remain provisional until
   their builds are reviewed; intervening unassigned versions remain unassigned.
2. Mapped all eight requested prerequisites to earlier reviewed feature homes:
   authoritative action contracts, navigation/character controls, campaign
   permissions/event history, structured knowledge, machine-readable canon,
   NPC personality/relationships/schedules/memory, human GOD interventions and
   structured quest/adventure/consequence tracking. Added the independent
   local/cloud provider boundary before first AI integration.
3. Required AI proposals to use authoritative server validation and campaign
   delegation, with no direct DB mutation, mechanics bypass or unrestricted
   knowledge. Campaign/viewpoint isolation covers memories and derived retrieval
   stores/provider sessions. Facts, beliefs and rumors retain attribution;
   secret disclosure is independent of truth status.
4. Planned local/cloud adapters, configurable usage/privacy limits, scoped audit,
   cancellation and graceful failure; deterministic ordinary NPC/simulation work
   and selective inference; optional AI with human-led continuity, explicit
   autonomous delegation and hybrid intervention/handoff/arbitration.
5. Added ADR-047–055 and clarified ADR-018's now-required design status. Updated
   future acceptance gates, R-30–35, protocol design notes and contributor/product
   summaries to agree. All new runtime claims remain explicitly unimplemented.

Preserved: V0.0.1 implementation, hybrid rendering/camera direction and pending
visual gate, all source assets/provenance, executable contracts/fixtures,
dependency pins/lockfile, database SQL/config, tooling and CI. No AI SDK/provider
connection, inference, data migration, browser/export/runtime change or service
restart. Original source specifications and V0.0.1 tags/history remain unchanged.

| Supplement verification | Result |
| --- | --- |
| Documentation scope | Exactly 11 Markdown paths changed/added; no executable source/schema/fixture, asset, dependency, migration, tooling or CI changes |
| Documentation integrity | All 36 local Markdown links resolve; ADR-001–055 and R-01–35 unique/in order; all three AI milestones present; original early milestone sequence preserved |
| Hybrid/review preservation | Existing hybrid/character/content architecture, concrete V0.0.1 choices and complete ten-item graphical acceptance gate match the prior checkpoint |
| npm run validate | Passed in the existing isolated checkout of 4a07a62, whose executable tree is identical to this documentation pass: lint/types, 16/16 tests, schema drift, server compile and Next production build |
| AI/browser/device/persistence proof | No AI systems, providers or simulation implemented/tested; no new browser, Godot, hardware or database acceptance claimed |
| Operational scope | No service restart, inference, provider connection, database operation, push or deployment in this pass |

Local documentation checkpoint: `docs: adopt AI integration roadmap supplement
002`. Prior V0.0.1 source publication and CI receipts retain their original
meaning; this local supplement makes no new remote-CI claim. Stop for owner
review at V0.0.1. Future AI builds and V0.0.2 require their own reviewed scope.

## 2026-11-29 — V0.0.2 environmental rendering and asset foundation

Authorization: [V0.0.2-REQUEST.md](specifications/V0.0.2-REQUEST.md), from the
specified clean review baseline `9e14685a6d006f0356ff6a43a9513675418094d5`.
Preserve the existing implementation and Supplements 001/002. The request
authorizes a completed source checkpoint commit/push; it excludes public
deployment and requires stopping before V0.0.3 pending owner review/approval.

Implemented:

1. Extended the existing website/embedded Godot lifecycle with `/environment`,
   generic environmental definitions/instances and a scene selector. The original
   `/preview`, PNG2/GLB1 contracts and artwork remain. App/bridge version is 0.0.2;
   the nonprivileged probe wire remains 0.0.0. No gameplay authority is added.
2. Added strict environmental asset3/catalog1, world-index1, chunk1 and provenance
   contracts after the recorded schema review. Registered real-path, size, type,
   hash, dimensions, references, ownership and quality checks are shared by the
   read-only server/proxy, trusted operator tools and browser loader.
3. Generated 13 original environmental illustrations and retained exact prompts,
   sources, alpha/edge measurements and rights status. Prepared 26 independent
   1024/384px variants with Sharp 0.35.6/Lanczos3, without changing originals.
   Standard bodies total 23,955,809 bytes; reduced bodies total 3,347,978 bytes.
4. Implemented continuous world-space four-material terrain, mirrored/clamped
   sampling, subtle variation, smooth transitions, mipmaps/filtering, cutout/detail
   rendering and basic 3D support. Orthographic ~35°/yaw 0 remains a candidate;
   bounded pan/zoom/home and scene-defined framing support inspection.
5. Added signed metre-based chunk ownership/revisions, incremental load/unload,
   unchanged-node reuse, explicit missing space and retention of the last complete
   environment on failed reload. Compared bounded 8/16/32m data; 16m is the
   provisional default with 64 index records and 25 initially active chunks.
   Caps: 49 active/98 staged-plus-active chunks, 64 JSON cache records and
   32 textures/96MiB estimated RGBA+mips. These are study bounds, not final limits.
6. Added prepare/register/scene tools. Browser tests register a new identity and
   instance, then different image content at a new revision, after compilation.
   Actual new downloads/decodes occur while selected application/server hashes
   remain identical. Quality/art-only changes preserve actual mesh/anchor data.
7. Removed generated next-env.d.ts from Git and ignored it, as required by installed
   Next 16.4.6 documentation. Retained route typegen, both dev/production type
   includes and strict checking. Exercised dev→production→dev without changing
   tracked web configuration or weakening validation.
8. Updated architecture, roadmap, asset standards, ADR-056–065, R-36–41 and
   acceptance criteria; supplied completion/performance/Windows instructions and
   a provisional V0.0.3 recommendation. AI milestones/prerequisites remain planning
   only, with no AI provider, inference or simulation implementation.

### V0.0.2 verification receipts

| Check | Executed result |
| --- | --- |
| V0.0.1 reproduction before extension | Lint/types, 16 tests, schema/build, matching Godot import/run/export, HTTP/proxy/WS smoke and all four original 15-group browser suites passed |
| Implementation validation | Full npm validate passed during implementation: lint, strict shared/app/tool/test types, 22 tests, schema drift, compiled server and production Next build; fresh-checkout publication receipt follows |
| Engine | Exact Standard 4.7.2 import, original/environment headless scenes and matching-template Web export passed; browser rendering was checked separately |
| Google Chrome 134.0.6998.166 | 22 environmental + 15 original-preview groups passed; zero healthy errors |
| Microsoft Edge 158.0.4370.45 | 22 + 15 passed; zero healthy errors |
| Firefox 159.0 | 22 + 15 passed; zero healthy errors; lower original-study frame samples retained in the report |
| Windows Playwright WebKit 27.2 | 22 + 15 passed; zero healthy errors; supporting engine coverage, not actual Safari |
| Independent runtime changes | New identity, instance and different image revision caused new downloads/decodes while all 10 selected application/server artifact hashes remained identical on all four engines |
| Supplementary Chrome input | Actual browser wheel/middle-button drag, Home and signed Z crossings passed; anchors/image reuse and restored placement signature checked; zero errors |
| Restored source data and live transport | Final environment:check validated 13 assets/all 39 PNGs/provenance and 64 canonical chunks; production HTTP/proxy/liveness/correlated WS smoke passed |
| Evidence | Exact four-browser samples/hashes/methods, supplementary input receipt and five visually reviewed Edge/Chrome screenshots; bulk/failed/interrupted receipts excluded |
| Documentation preservation | Saved request matches attachment bytes; ADR-001–065/R-01–41 unique/in order; AI architecture, full visual approval gate, original artwork/specifications and protected tooling/config remain intact |
| Service teardown | Only verified owned compiled-server/Next-standalone processes stopped; reserved ports 3100/4100 released |

See [PERFORMANCE-V0.0.2.md](PERFORMANCE-V0.0.2.md) for actual startup, frames,
bytes, partial memory and 8/16/32m tradeoffs. Standard cold startup was about
21–24 seconds; reduced entries were about 8 seconds in Chrome/Edge and 15–16 in
Firefox/WebKit. The reduced entry runs later in a new context of the same browser
process; OS/driver/code caches are not reset. Neither all timing improvement nor
hardware readiness is attributed solely to image resolution. Current original
study frame samples were also lower than the initial reproduction, particularly
Firefox; no isolated cause is established by these short workstation runs.

Clean-checkout publication rehearsal: source candidate
`fd567e92630d341833c2fb7d23909a4e893ba581`, detached isolated worktree. `npm ci`
installed the locked dependencies; `npm run validate` passed lint, strict types,
22/22 behavioral tests, schema drift, server compile and production Next build.
With the verified pinned editor selected through GODOT_BIN, Godot import,
original/environment headless execution and matching-template Web export passed.
`npm audit --omit=dev --audit-level=high` found zero vulnerabilities. Tracked and
untracked source remained clean. Installation emitted the existing ESLint 9.39.5
support/deprecation notice; approved dependency pins were retained.

Publication scope asserted exactly 184 task paths. Staged bytes preserved all
39 PNG hashes, 64 chunk hashes, the exact owner attachment and five reviewed
captures. Credential-value/pattern checks passed without printing credentials;
private env, SDKs, exports, bulk receipts and caches were excluded. The final
receipt commit changes documentation only; no measured runtime/data artifact is
altered. Final resolved tag/remote SHA and GitHub CI are verified at delivery.
The checkpoint is v0.0.2-review; source publication grants no deployment or next
milestone permission.

Corrected failures and excluded development receipts:

- The first framing clipped roofs. Scene-defined home/zoom and nearby tree
  placement were adjusted after actual browser inspection; final camera/anchor
  approval remains the owner's decision.
- An early harness sent pan input while a reload was still busy because it read
  the previous ready status. A monotonic completion acknowledgement corrected the
  test sequence; no runtime input queue or weaker assertion was introduced.
- Development watchers survived terminal Ctrl+C during an early production attempt.
  Those measurements were excluded. Final jobs verify actual compiled Node and
  Next standalone listener command lines, with per-run ignored PID receipts.
- Firefox exposed schema construction before Zod's jitless configuration in a new
  dependency module. A shared configured-Zod import establishes policy before
  schema construction. Strict CSP remains; caught eval errors are not dismissed.
- Cached images now recheck dimensions, source byte count and alpha policy.
  The telemetry instance maximum was corrected to include 16 possible supporting
  geometry nodes alongside 64 art instances per active chunk (3,920 total).
- Interrupted runs left immutable r9001/r9002 test chunks. Subsequent suites correctly
  refused to overwrite them. Canonical metadata was restored and both unregistered
  files moved to ignored storage before restarting the final cohort. A harness
  preflight now reports such leftovers before browser allocation. Failed,
  interrupted and pre-fix receipts are excluded; tests retain recovery copies and
  normally restore metadata/remove their own temporary resources in `finally`.
- Some earlier Chrome 134 headless full-page captures omitted static page layers. Those
  invalid screenshots are excluded. Curated Edge captures provide the complete
  page evidence; the final Chrome clearing was also visually inspected and shows
  the complete page/scene. Chrome's functional results are separately tested.

Reports: [COMPLETION-V0.0.2.md](COMPLETION-V0.0.2.md),
[PERFORMANCE-V0.0.2.md](PERFORMANCE-V0.0.2.md) and
[WINDOWS-V0.0.2.md](WINDOWS-V0.0.2.md). Technical completion means readiness for
owner review, not final graphical/camera/production-asset or hardware acceptance.
Actual Safari/macOS/iOS, physical mobile/touch and the approximately 4GB integrated
GPU target remain unverified. Docker/PostgreSQL/container execution remains
unavailable; the guarded dedicated DB check failed without writes. No foreign
Serrian Tide app/database, Atlas, canonical rules, characters, full editor,
collision/navigation/light/occlusion, production sessions, AI or deployment work.

## 2026-11-29 — V0.0.3 character milestone

Authorization: specifications/V0.0.3-REQUEST.md, byte-preserved from the owner
attachment, baseline 29254789726c77f14be964b1f0557e849b6ce069. Initial working tree
was clean. Reviewed current source, earlier plan/performance and both supplements.
Reproduced applicable foundation checks before extension: npm validation: 22 tests,
Godot original/environment scenes and Web export, Chrome environment 22/original 15
browser groups and live HTTP/proxy/WS smoke. Earlier four-engine V0.0.2 evidence
remains historical and unchanged; the new baseline reproduction used Chrome.

Implemented one actual runtime GLB traveler: 53-bone MPFB core CC0 rig/body,
original separate clothing/hair/facial parts and procedural Idle/Walk/Run. Pinned
portable Blender 4.5.17/MPFB 2.0.18 recipe and exact source/tool/license records are
delivered; authoring SDK/blend/caches stay ignored. Two fresh runs matched expanded
geometry/material/skin/rest/animation data; container ordering varies. Never claim
byte-identical regeneration. Registered GLBs use actual immutable file hashes.

Character 4 contracts preserve previous assets and review strict size/JSON/binary/
skin/clip/provenance/safe-path validation. Server read-only delivery, website proxy,
bridge and native Web GLTFDocument create a real Skeleton3D/AnimationPlayer scene.
One live body/two cached templates, safe candidate replacement and previous-model
retention are explicit. Runtime material/model revision changes graphical content
without rebuilding selected application artifacts.

Separate presentation input/movement/animation, noncanonical 1.8/3.6 m/s, normalized
keys/focus/turning, follow/inspection/zoom and chunk-independent actor ownership.
Signed chunk travel/preload, bounded caches, unavailable-owner stop/retry and
quality coordinate preservation extend the environment. No canonical mechanics,
server game command, campaign persistence, AI provider/inference or DB dependency.

Startup investigation retains every chunk/ref/hash check while memoizing one
exact catalog/world pair per iframe. Six same-build Chrome samples compare 1/4
metadata workers; warm chunk phase about 2.9–3.0 s vs 0.87 s supports bounded 4 default.
Image wait still dominates standard quality. Controlled 1800 ms valid-chunk latency
makes 1 Hz pose continuity observable; startup/quality measurements are unthrottled.
Short frame/memory samples do not establish low-end support or total reclamation.

New reports update architecture, asset standards, protocol, roadmap, acceptance,
ADR 066–076 and risks 42–50. Full ten-item graphical owner gate and Supplement 002
remain in force. V0.0.4 plan is provisional and unimplemented. Exact browser/phase/
model/ownership/negative/recovery results are in evidence/v0.0.3/measurements.json;
completion, performance, pipeline and Windows owner instructions accompany it.

Development corrections excluded from final cohort: armature-space vector error
in an early generated pose; Blender container ordering assumption; 1 Hz samples
missing sub-second loads; fixed-duration Z travel assertion replaced by measured
coordinate targets. Recovery copies/reserved-file preflight/finally restoration
prevent test resources becoming registered project content.

Publication validation and exact source checkpoint receipts follow below. No final
art/camera/hardware acceptance, Safari/macOS/iOS, physical phone/tablet/touch,
approximately 4 GB/inexpensive integrated-GPU, Docker/PostgreSQL/container or public
deployment proof is inferred. Stop at V0.0.3, before owner-authorized V0.0.4.

Final local receipt: all four available engines completed22 character +22
environment +15 original-preview groups each (236 total), zero healthy errors.
The same11 selected app/server/export hashes match throughout the final cohort;
art/model revision tests preserve them. Firefox's slower character-scene frames
and startup are explicit in the performance report. Actual Edge/WebKit/Chrome
captures and an approximately11-second real Godot-canvas recording were inspected;
Chrome decoded/played the saved WebM and sought to5s successfully. MediaRecorder
omits a finite header duration; playback verification is recorded separately.

Final root `npm run validate` passed lint, strict types,29 behavioral tests,
schema drift and production builds. Pinned Godot import, all three native scenes,
both registered53-bone/three-clip GLBs with actual bone movement, and Web export
passed. Production dependency audit found0 vulnerabilities. Compiled-service smoke
passed earlier; no application runtime source changed during the final cohort.
Later fresh builds regenerate ignored build identities; they are separate from
the measured artifact cohort, not a claim of byte-identical build outputs.

Reviewed publication scope:89 paths, staged model hashes and exact owner-request
bytes checked, credential-pattern scan clear. All122 earlier asset files retained
their exact Git blob bytes, including42 PNGs and64 default signed chunks. Private
configuration, SDKs, generated exports/caches and bulk/failure receipts are excluded.
Only verified owned preview services were stopped; ports3100/4100 were released.

### Fresh checkout publication receipt

Validated source commit `9f632ced19aeaabde4528a08ac426402cda234e9` in a new detached
worktree under ignored `.local/validation-v003`. `npm ci`, `npm run validate`
(lint, strict types, 29/29 tests, schema drift and production builds), pinned Godot
scene/53-bone/clip checks and actual Web export passed. Production dependency
audit found 0 vulnerabilities. Tracked and untracked source remained clean.
The existing ESLint 9.39.5 support/deprecation notice remains; approved dependency
pins were retained. Build tools/templates were the verified pinned versions;
no character-authoring SDK or private configuration was needed by the fresh build.

The final receipt commit changes completion/ledger prose only. It alters no
measured runtime/data source or artifact reference. `v0.0.3-review` identifies the
published checkpoint; exact remote SHA and both branch/tag CI results are checked
at delivery. Source publication authorizes no deployment or next milestone.
