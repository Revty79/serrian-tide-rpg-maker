# Numbered decision register

All entries recorded 2026-11-29. “Adopted foundation” means an implementation
default under the owner's V0.0.0 authorization; it does not mean owner review has
occurred. “Owner-approved direction” records Architectural Supplement 001, not
approval of the final camera, visual demonstration, foundation or next build.
“Proposed” requires later review. The supplement supersedes conflicting visual
requirements and early numbering; all compatible original boundaries remain.
Subsequent foundation approval and V0.0.1 implementation authorization are
recorded in ADR-036; final camera/full graphical acceptance remain separate.

| ID | Status | Decision and rationale | Revisit trigger |
| --- | --- | --- | --- |
| ADR-001 | Required | Independent repo/app/data; no website dependency, Atlas or 2D prototype reuse | Explicit owner scope change |
| ADR-002 | Adopted foundation | npm-workspace monorepo with independent web, server and Godot components; one JS lockfile | Measured build/team friction |
| ADR-003 | Required | Website is primary; server owns rules/permissions/state; Godot owns presentation/input | No client-authority exception without review |
| ADR-004 | Adopted foundation | Godot **4.7.2 Standard stable**, GDScript, Compatibility; matching **4.7.2.stable** templates | Verified stable upgrade with browser regression proof |
| ADR-005 | Adopted foundation | Single-thread Web export baseline avoids cross-origin isolation overhead | Measured profiling proves threads necessary |
| ADR-006 | Adopted foundation | Next **16.4.6**, React/DOM **19.3.1**, Node **24.18.0 LTS**, npm **12.2.1** | Security patch or explicit toolchain review |
| ADR-007 | Adopted foundation | TS **6.0.3** selected within typescript-eslint **8.74.0** support range (<6.1); latest TS 7 excluded | Parser/Next support verified together |
| ADR-008 | Adopted foundation | Strict Zod **4.6.7** source schemas + generated JSON Schema and golden fixtures | GDScript parity experiment in V0.0.1 |
| ADR-009 | Adopted foundation | Minimal Node HTTP + ws **8.23.1**; liveness and compatibility probe only, no game/session state | Approved V0.0.1 transport scope |
| ADR-010 | Adopted foundation | Exact wire-version match; fail closed; semantic versioning and drift check | Reviewed negotiation/migration strategy |
| ADR-011 | Adopted foundation | PostgreSQL **18.7**, pg **8.23.1**; dedicated loopback port/role/db/volume; image digest pinned | Approved nonlocal environment or PG upgrade |
| ADR-012 | Adopted foundation | Append-only numbered SQL with hashes, transaction, advisory lock and identity/read probe | Domain migrations after reviewed data design |
| ADR-013 | Adopted foundation | No root/shared DB URL available to web/server. Missing DB does not block foundation launch | Approved persistent feature |
| ADR-014 | Required | No invented Serrian Tide mechanics/canon; specifications and imports separately reviewed | Reviewed canonical package supplied |
| ADR-015 | Retained subset; broadened by ADR-027 | GLB/glTF remains portable 3D interchange; original primitives/provenance/revision/hash remain valid. A GLB-only catalog is insufficient for the approved hybrid direction | Reviewed hybrid schema/loader extension |
| ADR-016 | Implemented V0.0.1 | Same-origin HTML iframe with strict origin/source/version/instance bridge; direct bounded Godot WS on trusted loopback. HTTPS/WSS and identity remain required before any external deployment | Browser evidence and owner review; no gameplay capabilities |
| ADR-017 | Proposed | Immutable template revisions, pinned campaign instances, bounded chunk streaming, declarative content vocabulary | Reviewed content model and measured prototype |
| ADR-018 | Proposed | Shared intent authorization pipeline for human, AI and hybrid GOD; AI never bypasses rules | Reviewed AI scope and privacy model |
| ADR-019 | Required; clarified by ADR-035 | Illustrated fantasy quality, detailed natural characters, browser support and ~4 GB integrated-GPU target require measurement | Reference hardware/scene selected; no achieved-target claim |
| ADR-020 | Deferred | Skeleton, body variation, retargeting, textures/LOD budgets, chunk dimensions, physics/tick/prediction rates | Measured technical/visual approvals; no guessed rules |
| ADR-021 | Deferred | Identity provider, invitations, campaign permissions, reconnect security and desktop credentials | Approved session/auth design |
| ADR-022 | Deferred | Hosting, public TLS topology, object storage, backup retention, public licensing | Deployment/legal scope authorized |
| ADR-023 | Satisfied/superseded by ADR-036 | V0.0.0 and Supplement 001 approved for the bounded V0.0.1 request; original stop gate was honored | V0.0.2 requires its own owner review/approval |
| ADR-024 | Adopted foundation | ESLint 9.39.5 retained for declared React/JSX/import plugin compatibility; ESLint 10 excluded despite latest status | Compatible plugin upgrade; upstream ESLint 9 deprecation tracked |
| ADR-025 | Owner-approved direction | Animated customizable 3D characters in predominantly 2D illustrated environments with lightweight 3D support. Supersedes fully modeled environmental requirements; preserves compatible foundation/components | Owner changes direction; no restart or implementation implied |
| ADR-026 | Owner-approved direction | Shared 3D coordinates support mixed assets; physical dimensions/placement grids are independent of image resolution; selective full 3D environments remain allowed | Reviewed coordinate/placement contracts; not a pixel grid |
| ADR-027 | Required design; implementation deferred | Unified catalog for PNG/WebP, GLB/glTF, animations, materials/textures and collision support; permanent IDs, versioned packages, licenses, dimensions/anchors/footprints/offsets/render type/orientation/quality/compatibility; art updates without application recompilation | Current GLB-only schema remains a subset; review versioned extension/loader and browser proof |
| ADR-028 | Owner-approved direction | Rigged customizable adult base bodies; removable/layered equipment, fit/coverage/mesh visibility, attachments and reusable animation. Appearance independent of progression; no invented class restrictions | Skeleton/body/garment compatibility and live-update demonstration |
| ADR-029 | Recommendation; final owner approval pending | Fixed/restricted elevated camera with adjustable zoom; free rotation not assumed. Projection, angle, bounds, orientations and interiors remain open | Owner approves camera after visual demonstration |
| ADR-030 | Deferred technical choice | Investigate image surfaces/cutouts and supporting geometry, perspective, lighting/shadows, transparency, occlusion, stairs/elevation and interior visibility in Compatibility Web | Valid visual/browser experiments; no method silently finalized |
| ADR-031 | Owner-approved roadmap | V0.0.1 hybrid browser environment → .2 detailed 2D environments → .3 animated movement → .4 customization → .5 collision/light/depth → .6 village → .7 graphics/performance → .8 multiplayer → V0.1.0 production accounts/campaigns/sessions | Each milestone needs bounded authorization; retain subsequent major objectives |
| ADR-032 | Required owner gate; pending | All ten graphical demonstration criteria need owner approval before mass asset production or full Creator Studio. Direction approval/V0.0.1 proof does not satisfy the gate | Recorded owner decision on combined demonstration |
| ADR-033 | Owner-approved direction; implementation deferred | Creator Studio assembles premade mixed assets, permitted transforms, footprints, doors/stairs/transitions/floors/NPCs without Godot; large maps require chunk storage/loading/rendering | Approved content/authoring schemas and graphical gate; no Atlas/prototype reuse |
| ADR-034 | Required from foundation | Introduce security boundaries, networking contracts and persistence architecture before dependent features rather than waiting for V0.0.8/V0.1.0 | Review actual new commands/state/identity before feature implementation |
| ADR-035 | Owner-approved quality direction | High-quality illustrated environments, detailed natural characters, smooth animation, seamless terrain, consistent perspective/light/depth and modern UI; prior 32×32 pixel-art standard superseded; avoid small repetitive tiles | Measured visual demonstration, texture/quality budgets and owner approval |
| ADR-036 | Owner-authorized V0.0.1 | Preserve foundation, implement hybrid preview/runtime artwork/communication, document evidence and exact Windows tests, commit and push the reviewed checkpoint. No public deployment or V0.0.2 | V0.0.1 owner review; source request retained |
| ADR-037 | Implemented | One iframe/engine per preview; explicit launch/loading/ready/error/retry/exit; 60s startup ceiling; cleanup on exit/error/navigation; focus returned with Escape | Actual browser lifecycle/re-entry and owner accessibility review |
| ADR-038 | Implemented bounded subset | Legacy GLB v1 retained; PNG artwork v2, catalog v1 and strict matching PREVIEW-001 provenance; no marketplace/importer/general format loader | Future reviewed package/WebP/glTF/animation scope |
| ADR-039 | Candidate implemented; owner approval pending | Orthographic camera, ~35° elevation, fixed yaw 0, 12m default size, 8–18m bounds. Art faces +Z; no free orbit | Owner judges perspective/zoom/ground contact before final camera specification |
| ADR-040 | Prototype implemented | 14×12m illustrated ground, two alpha-scissor (0.18) unlit tree planes, original 3D marker/steps/overlap block, basic directional/ambient lighting; no tree canopy shadows or functional navigation | V0.0.2 detail and V0.0.5 light/depth/physical-system review |
| ADR-041 | Implemented | Server rereads approved catalog/provenance/art bytes; website proxies without caching; Godot checks hash/header/size/dimensions and decodes before atomic visual replacement; failed reload retains validated art | Browser invalid/missing/corrupt resource and live no-rebuild hash proof |
| ADR-042 | Implemented | Bridge 0.0.1 with shared strict schemas and UUID/source/origin checks. Probe wire stays 0.0.0; two attempts, correlated reply, queued-packet handling across remote close | Malformed/unsupported requests and actual Godot negative reply tests |
| ADR-043 | Implemented | External engine config + scoped CSP permitting WASM compilation, no generic JS eval. Zod jitless prevents Firefox's CSP violation. Browser HTTPRequest disables second gzip decompression | Cross-browser healthy-console evidence; no relaxation for unsupported engines |
| ADR-044 | Implemented | Three original built-in imagegen PNG test assets; prompts/hashes/provenance retained; project UNLICENSED, no external pack or final visual approval | Owner visual decision before mass production/full Creator Studio |
| ADR-045 | Required evidence | Test actual Google Chrome, Edge, Firefox and supporting WebKit separately; record browser/renderer/hardware/timings/partial memory and invalid receipts. WebKit Windows is not actual Safari | macOS/iOS Safari, physical mobile and 4GB integrated-GPU validation remain unverified |
| ADR-046 | Implemented tooling | Verified Windows SDK/template bootstrap, optional Playwright 1.65.1 and esbuild 0.28.2; retained engine/framework pins. Database unavailability does not block nonpersistent preview | Dedicated DB rehearsal and container execution remain outstanding |

Version verification sources, metadata and constraints are recorded in
TOOLCHAIN.md and toolchain.json. A later patch may supersede a pin; no claim of
future latest/safe status is implied by this dated verification.
