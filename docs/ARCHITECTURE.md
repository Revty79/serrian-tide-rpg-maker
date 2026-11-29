# Architecture

Status: V0.0.0 foundation. Decisions are numbered in DECISION-REGISTER.md.
Architectural Supplement 001 governs the visual direction and early milestone
sequence. Compatible component, authority and isolation decisions remain in force.

```mermaid
flowchart LR
  User[Browser user] --> Website[Next.js website]
  Website -. planned same-origin embed .-> Godot[Godot Web client]
  Website -->|HTTP health proxy now; authenticated API later| Server[Independent Node game server]
  Godot -. planned WSS commands and snapshots .-> Server
  Server -. future authorized persistence .-> DB[(Dedicated PostgreSQL)]
  Operator[Local migration operator] -->|guarded infrastructure SQL now| DB
  Contracts[Versioned contracts] --> Website
  Contracts --> Server
  Contracts -. JSON Schema and fixtures later .-> Godot
```

Solid runtime connections exist in V0.0.0; dashed connections are future work.
The operator is tooling, not a public endpoint. No website or Godot process
receives database credentials. The game server currently has no DB connection.

## Components and dependency direction

- `apps/web`: navigation/product shell, future accounts/session lifecycle and
  creator forms. Its only foundation upstream is the server's HTTP liveness.
- `apps/godot`: minimal static 3D scene; eventually reads approved content and
  server snapshots, presents animated/customizable 3D characters with illustrated
  environments and supporting 3D geometry, and emits intents. No client rules.
  The current plane/cube is retained as infrastructure, not a hybrid visual demo.
- `apps/server`: HTTP + WS service independent of the Next.js lifecycle. Future
  modules separate transport, identity, authorization, session orchestration,
  authoritative domain logic, persistence and AI adapters. Only the protocol
  probe exists now; no domain simulation or rules engine is implemented.
- `packages/contracts`: source of message/manifest types and strict schemas.
  JSON Schema is a portable artifact for future GDScript validation/codegen;
  TS types do not execute inside Godot. Schema drift is checked in validation.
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

The implemented `assetManifestSchema` accepts only `.glb` files and a small kind
enum. It is retained as a foundation subset, not represented as the unified
catalog. A reviewed versioned contract/loader extension, portable fixtures and
runtime browser proof are needed before claiming PNG/WebP, glTF or other resource
loading. This supplement changes documentation, not that executable schema.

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
full Creator Studio development. Current headless/project and website checks do
not satisfy it. See ACCEPTANCE-CRITERIA.md and MASTER-ROADMAP.md. V0.0.1 remains
unimplemented until the foundation is reviewed and explicitly approved.
