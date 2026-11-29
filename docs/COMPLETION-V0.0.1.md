# V0.0.1 completion report

Date: 2026-11-29. **Browser-based hybrid rendering environment implemented for
owner review.** V0.0.0/Supplement 001 approval and this build's bounded authorization
are preserved in specifications/V0.0.1-REQUEST.md. Stop before V0.0.2.

## Implementation

The main website links to /preview. Its explicit launch/loading/ready/error/retry/
exit lifecycle hosts one real Godot 4.7.2 Standard Compatibility Web export in a
same-origin iframe. Visitors install no editor/plugin. Exit, initial failure or
website navigation removes the iframe/runtime; Escape returns keyboard focus.
The scene remains visible while its controls are used, including narrow layouts,
because WebKit can pause fully offscreen iframe rendering.

The small scene contains a 14×12m illustrated ground, two transparent illustrated
tree objects and original 3D marker/plinth/steps/overlap geometry. A block partly
behind the right tree makes initial alpha/depth behavior observable. This is not
the final village, an animated character or a collision/navigation system.

Candidate camera: orthographic, elevation approximately 35°, azimuth 0°, target
origin, default size 12m and 8–18m bounds. Zoom works through website buttons and
the mouse wheel. Tree planes permit yaw 0 and face +Z; no orbit/free rotation.
Trees use unlit alpha-scissor at 0.18 and have no geometric canopy shadows; ground
and geometry receive basic ambient/directional light. Final camera, perspective,
lighting and visual execution still require owner approval.

Three intentional original built-in imagegen test PNGs (1254×1254) are saved at
assets/runtime/preview/ground-r1.png, tree-r1.png and tree-r2.png. The alternate
tree revises foliage from green to autumn. Full prompts/edit relationship are in
[preview-art-prompts.md](../assets/source/preview-art-prompts.md); dimensions,
hashes and rights status are in [PREVIEW-001.md](../assets/licenses/PREVIEW-001.md).
The project remains UNLICENSED; no external pack/public-domain or exclusive-rights
claim is made. These assets are not a mass-production or final visual pipeline.

## Runtime artwork and communication

- Legacy GLB manifest v1 remains; bounded PNG manifest v2, catalog v1 and strict
  provenance registration add only this preview's needs. Permanent identity,
  revision, filename/type, SHA-256, byte/image/physical bounds, anchor, offsets,
  rendering/orientation and licensing/provenance are validated.
- The independent Node service rereads registered data and validates the actual
  PNG header/dimensions/hash. The website's no-store proxies reject redirects.
  Godot validates/decode-checks downloaded bytes again before an atomic texture
  swap. Missing/invalid art produces a readable error; a failed reload retains
  the previous validated scene. Initial load failure removes the runtime.
- Active artwork revisions are data references, not a compiled two-variant switch.
  The test changes r1→r2 and registers/loads a new r3 at a unique filename **after
  build**, then verifies identical WASM/PCK/JS/config/bridge, website BUILD_ID and
  compiled server hashes. Operator/test files are restored afterward.
- Lower-memory mode resizes validated textures to 512px with mipmaps. Actual
  meshes remain 14m ground width and 3.6m tree width, with the same normalized
  trunk-base anchor. It reduces resident texture detail; it still downloads and
  decodes the original source, so download/peak-memory reductions are not claimed.
- Bridge v0.0.1 strictly validates origin, source window, instance UUID, type and
  payload both ways. Only enumerated presentation controls exist. The actual
  Godot WebSocketPeer talks to the independent Node server using wire 0.0.0,
  correlates UUIDs, rejects unsupported replies and stops after two attempts.
  No game capabilities, identity, campaign state or mechanics are exposed.
- The scoped iframe CSP allows WebAssembly compilation but no generic JavaScript
  eval. Engine config is external; shared Zod validators run jitless. The iframe
  contains trusted application code, not untrusted executable content.

## Files changed

Use `git show --stat v0.0.1-review` for the exact reviewed checkpoint inventory.

| Area | Principal changes |
| --- | --- |
| apps/web | /preview UI/lifecycle/focus/diagnostics, navigation entry, scoped CSP, read-only catalog/image proxy and shared-schema iframe adapter |
| apps/godot | Preserved original scene; new hybrid scene/GDScript, camera/zoom, PNG loading, SHA/size/decoder checks, network probe, metrics and custom Web shell |
| apps/server | Read-only registered artwork/catalog service alongside existing liveness and strict WS probe; no DB/auth/gameplay |
| packages/contracts | App v0.0.1; preserved wire 0.0.0/legacy GLB; new image/catalog/provenance/bridge/metric schemas, fixtures and generated JSON Schema |
| assets | Three final test PNGs, versioned preview manifest, machine-readable provenance, prompts and registry |
| scripts/tests | Verified Windows SDK bootstrap and export guard, bridge bundling, runtime revision command, browser lifecycle/fault/performance suite and six added behavioral tests |
| package metadata/infra | Coordinated v0.0.1 workspace metadata, exact Playwright 1.65.1/esbuild 0.28.2; Docker recipes accept the prebuilt Web export and copy preview assets, but remain unexecuted |
| docs/contributor guidance | Current architecture, decisions, risks, acceptance, roadmap, ledger, Windows instructions, bounded V0.0.2 recommendation and small reviewed evidence set |

Credentials, private env, editor/template/browser downloads, node_modules, .godot,
build outputs/Web exports and bulk/failure diagnostics are excluded from Git.

## Validation and actual results

Foundation validation was reproduced before feature work: original 10 tests,
lint/types/schema/build checks and headless Godot import/run passed. Docker and
psql were unavailable; the dedicated read check failed to connect and no migration
or other Serrian Tide database was accessed. That blocker did not prevent the
authorized nonpersistent graphical work.

Current validation covers:

- npm run validate: ESLint, strict types including tools/tests, Next route type
  generation, **16 behavioral tests**, JSON Schema drift, compiled server and
  production Next builds. Existing foundation cases remain included.
- Matching official Standard editor/template archives verified by SHA-256;
  Windows bootstrap exercised; headless project import/run and actual Web export.
  Each export checks the selected release ZIP's pinned bytes as well as engine
  version. The browser runtime identifies Godot 4.7.2.
- Live HTTP/proxy/WS smoke checks against the standalone website and compiled
  server, with listener command identities verified before final measurements.
- Per-browser real WebGL/Godot tests: launch/ready/direct server correlation,
  zoom, live old/new registered artwork without rebuild, 1254→512 texture/physical
  separation, bad catalog, corrupt/missing PNG, failed initial load/retry, wrong
  bridge version/action/source, unsupported server replies with exactly two
  attempts, focus, repeated teardown/re-entry, navigation, responsive layout and
  unavailable-WebGL2 handling. Expected injected errors are separate from healthy
  console errors. See the machine-readable [measurements](evidence/v0.0.1/measurements.json).

Corrected failures are retained in the ledger: browser HTTP double decompression,
queued WS reply/close timing, Firefox's Zod CSP evaluation attempt and WebKit's
offscreen-canvas pause during narrow-layout control use. Early development or
interrupted receipts are not represented as final production passes.

## Browser performance and screenshots

The measurement table and methodology are published in
[PERFORMANCE-V0.0.1.md](PERFORMANCE-V0.0.1.md). Tests use actual browser engines in
headless mode on Windows 11 Home, Ryzen 5 5600G, approximately 32GB system RAM;
the actual renderer string is recorded per browser. No low-end or Apple hardware
capability is inferred from that desktop or a browser-reported renderer label.

Cold means a new isolated browser context/profile cache, not a cold OS/GPU-driver
or Internet cache. Four subsequent warm entries share that browser context.
Timings include click→ready/server correlation/first positive FPS; frame samples
are collected after a short settling interval. Resource Timing reports observed
encoded/decoded/transferred bytes, not a complete Internet bandwidth benchmark.
Engine static-memory reporting is unavailable when zero; texture and Chromium
heap estimates are partial, not total browser/GPU/OS residency. Exact collection
details and unavailable methods are recorded with the results.

Reviewed screenshots (actual page captures, not generated mockups):

- [Green artwork / 3D scene](evidence/v0.0.1/hybrid-green.png)
- [Runtime autumn revision](evidence/v0.0.1/hybrid-autumn.png)
- [Narrow browser layout](evidence/v0.0.1/hybrid-narrow.png)

## Known limitations, bugs and open decisions

- The executed cases are technical evidence, not owner camera/visual acceptance.
  The full ten-item graphical gate remains pending before mass assets or full
  Creator Studio. V0.0.2 is not started.
- Actual Safari on macOS/iOS, physical phones/tablets, low-end integrated GPUs and
  roughly 4GB RAM remain unverified. Windows WebKit is supporting engine coverage.
  Browser background/offscreen throttling is not proof of continuous background
  game simulation; current UI keeps the engine visible while controls are used.
- Only the bounded registered PNG case loads at runtime. WebP/glTF/animation and
  production packages/imports/rig/clothing systems remain future work. JSON Schema
  exports alone do not express every cross-record semantic refinement; current
  browser/server consumers run the shared Zod validators as well.
- Terrain is one small illustration with a rectangular boundary. More extensive
  seamless transitions, chunk loading, visual quality and orientation standards
  need the later reviewed asset-rendering slice. Tree alpha-scissor edges, unlit
  foliage and missing canopy shadows are provisional; perspective/lighting/depth,
  interiors, stairs and final physical/navigation behavior are unresolved.
- No animated/customizable character, canonical rules, multiplayer gameplay,
  accounts, campaign persistence, AI or Atlas. The 3D objects are original test
  geometry. The server is loopback-only with no authentication/game capabilities.
- Docker/database migration/repeat/restore and container execution remain
  unverified. The browser demo makes no persistence readiness claim. Current
  preview reserves website 3100/server 4100 and exact 127.0.0.1 origin.
- Total browser/WASM/GPU residency and memory after OS/driver reclamation are not
  fully observable through the chosen counters. Repeated frames are removed and
  re-entry is measured, without asserting complete memory reclamation or 4GB support.
- ESLint 9's existing compatibility/deprecation limit remains recorded. No forced
  incompatible dependency upgrade or weakened validation gate was used.

## Exact local startup and owner review

From PowerShell, fresh clone/build host:

```powershell
Set-Location -LiteralPath 'D:\serrian-tide-rpg-maker'
npm.cmd ci
npm.cmd run setup
npm.cmd run godot:bootstrap
npm.cmd run godot:export
npm.cmd run dev
```

Open **http://127.0.0.1:3100/preview** in Google Chrome, Edge or Firefox. The
already-provisioned workspace needs only npm.cmd run dev for ordinary review.
Detailed production-terminal commands, UI/CLI acceptance sequence, cleanup,
failure/retry tests and browser checks are in [WINDOWS-V0.0.1.md](WINDOWS-V0.0.1.md).

## Checkpoint and recommended next build

The request authorizes a reviewed commit/push to the established GitHub repository.
The technical checkpoint is identified by tag **v0.0.1-review**; resolve that tag's
commit for its exact SHA. Public source publication is separate from deployment
and owner visual approval. Final push/CI receipts are recorded in the ledger/final
delivery; no public application deployment is performed.

Recommended V0.0.2, **after owner approval only**: detailed 2D terrain/environment
rendering, bounded additional test art, seamless transitions, anchors/orientations,
chunk-edge experiments and measured quality/loading improvements using this hybrid
foundation. Keep character animation, full collision/light/depth, creators and
multiplayer in their assigned later scopes. Stop here for owner review.
