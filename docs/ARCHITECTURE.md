# Architecture

Status: V0.0.1 technical preview, for owner review. V0.0.0 and Supplement 001 are
approved; decisions are numbered in DECISION-REGISTER.md. Stop before V0.0.2.
Architectural Supplement 001 governs the visual direction and early milestone
sequence. Compatible component, authority and isolation decisions remain in force.

```mermaid
flowchart LR
  User[Browser user] --> Website[Next.js website]
  Website -->|same-origin iframe and strict lifecycle bridge| Godot[Godot Web client]
  Website -->|HTTP health and read-only artwork proxy| Server[Independent Node game server]
  Godot -->|bounded local WS compatibility probe| Server
  Server -. future authorized persistence .-> DB[(Dedicated PostgreSQL)]
  Operator[Local migration operator] -->|guarded infrastructure SQL now| DB
  Contracts[Versioned contracts] --> Website
  Contracts --> Server
  Contracts -->|bundled browser schema adapter| Godot
```

Solid runtime connections exist in V0.0.0; dashed connections are future work.
The operator is tooling, not a public endpoint. No website or Godot process
receives database credentials. The game server currently has no DB connection.

## Components and dependency direction

- `apps/web`: main navigation plus /preview lifecycle, focus, controls and partial
  diagnostics. Proxies server liveness and validated read-only preview assets.
- `apps/godot`: actual exported hybrid scene: illustrated ground/tree cutouts,
  original 3D support objects, restricted camera/zoom, runtime PNG loading and
  one-shot server probe. Original foundation scene remains available in source.
  Animated/customizable characters, intents and game rules are future work.
- `apps/server`: HTTP + WS service independent of the Next.js lifecycle. Future
  modules separate transport, identity, authorization, session orchestration,
  authoritative domain logic, persistence and AI adapters. Only the protocol
  probe and nonpersistent read-only artwork delivery exist now; no domain
  simulation or rules engine is implemented.
- `packages/contracts`: source of message/manifest types and strict schemas.
  JSON Schema remains portable; the Web adapter bundles the same strict runtime
  validators for bridge/catalog/replies, with Zod JIT disabled for CSP. GDScript
  separately verifies downloaded PNG bytes/hash/dimensions before ImageTexture.
  TS types do not execute in GDScript. Native-client parity remains future work.
- `packages/database`: target isolation guard. `scripts/database.ts` alone runs
  numbered, checksum-verified, transactional SQL migrations.

npm workspaces provide a single lockfile without combining deployment lifecycles.
Shared packages compile to ESM with declarations. Website/server builds are
separate. Godot and asset tooling do not depend on the JavaScript build system.

## Authority and future runtime model

Clients send intentions; the server validates identity, permissions, version,
sequence, rate, and applicable canon before accepting a state change. Presentation
prediction may be proposed later but never grants authority. Shared types are not
a substitute for validation at the server boundary. AI GOD uses the same authorized
command pipeline as human GOD; no privileged direct database or mechanics bypass.

Future command/snapshot envelopes require session identity, monotonic server
sequence, command identity/idempotency, explicit rejection, resync and reconnect
semantics. Their schemas require review before the first feature that uses them;
V0.0.1 retains only the nonprivileged probe. V0.0.0 defines
only a one-message `client.hello` / `server.hello` probe and HTTP health response.
See PROTOCOL.md. No fake sessions, movement, or RPG rules are implemented.

Security boundaries, networking contracts and persistence separation begin in
the foundation and evolve before their dependent features. The V0.0.8 multiplayer
and V0.1.0 production-session milestones do not defer those design obligations.
Visual previews grant no account/session/gameplay capabilities. No public service
or persistent campaign is introduced by adopting this supplement.

## Hybrid scene and camera direction

The owner-approved world has 3D coordinates and supports mixed visual assets.
Do not model every environmental detail in 3D or constrain an environment to one
asset type. Logical positions, physical dimensions, elevation, collision and
navigation remain independent of artwork pixels and texture quality.

| Predominant representation | Content |
| --- | --- |
| 3D | Player characters, NPCs, creatures, rigged bodies, clothing/armor, weapons/shields, accessories and skeletal animation; collision/navigation geometry |
| 2D illustration | Detailed terrain, buildings/architecture, trees/vegetation, furniture, decorations, dungeon artwork and backgrounds; inventory icons/portraits |
| Lightweight 3D support / selective full 3D | Elevation, ground, walls, stairs, water, collision, navigation, light/depth support; any environmental asset for which full 3D provides a meaningful advantage |

Candidate scene assembly combines images on appropriately placed surfaces or
cutouts with lightweight geometry and animated 3D characters. These are options
to investigate, not an approved billboard/material/sorting implementation.
Visual anchors/offsets and artwork bounds are separate from physical placement
and collision footprints. Objects crossing a chunk boundary need consistent
placement and occlusion when adjacent chunks load or unload.

Initial recommendation: a fixed or restricted elevated perspective with
adjustable zoom. Free camera rotation is not assumed. Orthographic vs perspective,
angle, permitted rotation, zoom limits and interior cutaway behavior remain open
until a visual demonstration receives owner approval. Artwork must record its
supported perspective/orientations rather than be rotated arbitrarily.

The browser experiments must investigate perspective matching between art and
models, baked vs runtime lighting, ground contact/shadows, transparency and edge
quality, characters behind buildings/foliage, elevation/stairs and interior/multiple
floor visibility. A flat image's visible silhouette cannot be assumed to produce
correct depth, shadows or navigable structure. Select splitting, masks, depth or
geometry proxies only after the Compatibility Web prototype demonstrates them.

High-quality fantasy illustration, natural proportions, smooth animation,
seamless terrain, consistent perspective and modern UI are required. No 32×32
pixel-art rule or fixed pixels-per-world-unit is adopted. Small repeated tiles
are not the assumed authoring model; artwork resolution and physical grids remain
independent. Hybrid rendering itself proves neither lower memory use nor the
aspirational 4 GB/integrated-GPU target.

## Customizable character presentation

Use customizable rigged base bodies rather than permanently dressed characters.
Plan independently removable and layered clothing, armor, hair, weapons, shields
and accessories, reusable animation profiles and stable attachment points. Body
and race variation, natural adult proportions, skin/hair/facial customization and
live appearance updates require explicit skeleton/body/clothing compatibility,
coverage and mesh-visibility data to prevent clipping. Exact profiles remain open.

Keep appearance composition/version references separate from mechanical character
progression and canonical equipment effects. Compatibility metadata describes
technical fit and presentation; it must not impose invented character classes.
An appearance change must not grant statistics, permissions or mechanical items.
Any future canonical equipment eligibility/effects belong to the authoritative
server and separately reviewed mechanics, not to visual catalog restrictions.

## Content and large worlds (design accommodation, not a schema commitment)

Separate immutable world-template revisions from mutable campaign instances and
their overrides. A campaign must pin its content/rules revisions; publishing a
template must not silently mutate an active campaign. Chunk identity includes
world revision and coordinates. Loading/eviction must be bounded by measured
CPU/GPU memory budgets; never load an entire expandable world by default.

A unified catalog must identify PNG/WebP artwork, GLB/glTF models, skeletal
animations, materials/textures and collision geometry through permanent logical
IDs, immutable package/artifact revisions, hashes and license records. Metadata
must accommodate physical dimensions, anchors, footprints, visual offsets,
rendering type, permitted orientation, quality variants and compatibility. New
artwork packages must be loadable without rebuilding the website/server/Godot
application; rendering code changes remain an application version change.

V0.0.1 retains the GLB-only manifest as schema v1 and adds bounded PNG artwork
schema v2 to the discriminated asset union. Catalog schema v1 and a strict
PREVIEW-001 provenance record register three test artifacts. The independent
server rereads these files on request, validates provenance and image bytes, and
the website proxies them without caching. Godot fetches/validates/decodes images
at runtime. CLI revision changes require no app/export/server rebuild or restart.
This is not the full catalog: WebP/glTF/animation loading, package installation,
uploads, skeletons and production compatibility remain unimplemented.

Runtime creation edits validated data and references approved assets through a
reviewed component vocabulary rather than compiling arbitrary scripts or uploading
executable Godot resources. Creators must eventually place premade terrain,
buildings/modular architecture, vegetation, furnishings, dungeon pieces, NPCs and
creatures; adjust placement/scale/permitted rotation; and define footprints,
doors, stairs, transitions and floors without the Godot editor. Chunk-based
storage, loading and rendering are mandatory for large maps. Do not inherit the
experimental 2D maker's or Atlas's architecture/limitations. Exact world/chunk and
catalog schemas await review; no universal skeleton is selected in this pass.

These separations accommodate creation tools, world versions, session hosting,
human/AI GOD and desktop presentation without prematurely fixing gameplay rules,
terrain dimensions, world coordinate bounds or permanent database domain models.

## Trust and deployment boundaries

Foundation network services bind loopback. WS requests require an exact configured
browser Origin, but Origin is not authentication and native clients can spoof it.
Only a nonprivileged compatibility probe is exposed. Payload size, connection
count, frame type, message shape and probe lifetime are bounded.

Future externally reachable deployments require TLS termination (HTTPS/WSS),
verified authentication and campaign authorization, ticket/origin policy, abuse
limits, audit policy, backups and validated deployment configuration. No Internet
exposure is authorized now. Browser JS/bridge messages and loaded content are
untrusted. Secrets never enter browser environment variables, client bundles,
Godot resources, logs or asset manifests.

Container build definitions demonstrate separation, not deployment acceptance.
PostgreSQL data lives in a dedicated volume; large immutable assets belong in
separate versioned storage later. Database rows reference hashes/IDs, not engine
editor paths. Hosting provider, asset storage, deployment topology and public
desktop authentication remain unresolved.

## Visual review and implementation boundary

The complete graphical demonstration must show an illustrated environment inside
the website, a fully animated 3D character with natural movement and clothing/
armor/weapon swaps, consistent perspective, natural occlusion/depth, functional
collision/navigation, camera zoom, graphics-quality adjustment and measured browser
performance. It spans the revised early milestones; V0.0.1 alone is the hybrid
environment foundation, not proof of this entire system.

Owner approval of that demonstration is required before mass asset production or
full Creator Studio development. V0.0.1 supplies an initial environment slice;
its primitive 3D marker is not an animated/customizable character. See
ACCEPTANCE-CRITERIA.md and MASTER-ROADMAP.md. Foundation approval authorized
V0.0.1; this pass stops before V0.0.2.

## V0.0.1 concrete implementation choices

- One same-origin iframe per preview. Explicit launch/progress/ready/error/retry/
  exit states; a 60-second startup ceiling; iframe removal on error, exit or
  navigation. Escape returns focus to the website controls. Browser visitors need
  WebAssembly and WebGL 2, not an editor installation. Unsupported graphics fail
  with a readable error before allocating an engine.
- Bridge v0.0.1 checks exact origin, source window, instance UUID, message type
  and strict payload shape in both directions. Only enumerated controls are
  exposed; no arbitrary GDScript/JavaScript methods. The direct game WS protocol
  remains 0.0.0 and exposes no game capabilities. Two attempts per explicit probe;
  process queued replies before reacting to a remote close between frames.
- Preview HTML has a scoped CSP with external configuration/script files and
  WebAssembly compilation permission; generic JavaScript eval is not enabled.
  Shared schema validators run with JIT disabled. Same-origin executable content
  is trusted application code; the iframe is not an untrusted-content sandbox.
  No global COOP/COEP is added for this single-thread export.
- Candidate orthographic camera: elevation about 35°, azimuth 0°, target origin,
  default size 12 m, bounds 8–18 m, no orbit/rotation control. Tree planes face +Z
  toward the candidate camera and permit yaw 0 only. This is a test specification,
  pending owner visual approval, not a permanent camera standard.
- A 14×12 m illustrated ground plane, two tree cutouts, a 3D marker/plinth/steps
  and an overlapping 3D block share metre-based coordinates. Trees use an unlit
  alpha-scissor material (0.18 threshold) for preliminary depth/edge behavior;
  they do not cast geometric canopy shadows. Ground/3D objects receive basic
  directional/ambient lighting. This does not implement V0.0.5's full solution.
- PNG source dimensions are 1254×1254. Lower-memory mode decodes validated source
  and resizes textures to at most 512 px with mipmaps, preserving physical mesh
  dimensions and normalized anchors. The trunk anchor uses the opaque base row;
  transparent margins do not define world height or placement-grid resolution.
- Both services are independent, loopback-only and nonpersistent. Catalog/art
  proxies reject redirects. Catalog metadata, provenance, hashes, PNG headers,
  byte limits (8 MiB/artifact), image bounds (2048²) and rendering/placement fields
  are checked; Godot verifies/decode-checks bytes again. Runtime reload swaps both
  validated textures together; a failed reload keeps the previous visual state.

Chrome, Edge, Firefox and WebKit-engine evidence is recorded individually in the
V0.0.1 report; a Chromium pass does not stand in for Google Chrome or Safari.
Actual Safari/macOS/iOS and low-end reference devices require separate validation.
