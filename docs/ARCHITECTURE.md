# Architecture

Current extension: V007 consolidates the existing hybrid foundation under its
explicit request. It adds bounded loading/profile/resource refinements and a
separate expanded local graphical lab. See [the design](V0.0.7-DESIGN.md),
[quality profiles](QUALITY-PROFILES-V0.0.7.md) and
[canonical dependency proposal](CANONICAL-DEPENDENCIES-V0.0.7.md). Stop after
V007 and its plans, before V008/canon/production multiplayer/deployment. The V006
and V005 discussions below describe preserved foundations, not later authority.

The website launches `/village`, sends strict versioned local presentation
intents and retains the previous five routes. The independent server validates
registered file paths, real paths, byte limits, SHA256, schemas, provenance and
exact rig rests before serving read-only village/animation resources. Godot
validates returned bytes and requested chunk ownership again, including cache
hits. These interfaces grant no future campaign/gameplay permission.

Village graphical and physical worlds have separate revisions and hashes.
Physical schema2 adds per-ID doors, structures/floors, furniture descriptors,
bounded background routes and data-defined demonstration edges. The example's
64 signed16m chunks and 95m square do not limit future worlds. Supports and
barriers are independent of PNGs/GLBs. Four-request physical batches stage a
complete stable generation before replacing adapters; failure latches travel
and preserves the last validated actor floor/cutaway until explicit recovery.

Three furnished structures use matching facade cutaways and lightweight lit
geometry. Artwork is reused from the approved hybrid pipeline plus three bounded
new cutouts. Deterministic background travelers clone compatible visual state,
share immutable resources and own separate rigs/playback/controllers; 0/1/3 are
selectable. They mirror the selected wardrobe and have no persistent identity,
personality, dialogue or AI. Actor-actor collision is not implemented.

The CC0 animation-only package retargets authored Idle/Walk/Jog and two carry
references onto the unchanged53-bone profile. Actual local controller speed
drives cadence; root motion is stripped. Bounded pose transitions, lean and
whole-pelvis blend clearance support starts/stops/turns. No per-foot terrain IK,
attacks or canonical speeds are introduced. Invalid initial motion data prevents
launch; failed later motion refresh retains the validated last-good library and
reports the error. See ANIMATION-PIPELINE.md and ANIMATION-V0.0.6.md.

The canonical dependency review recommends a separately authorized independent
TypeScript rules foundation before mechanically dependent multiplayer. It does
not resolve CAN-001–012 or implement extracted rules. The optional AI roadmap
and campaign-scoped authoritative permission/knowledge boundaries below remain
unchanged; detailed AI subversions remain provisional.

Current extension: V005 adds the bounded presentation geometry described in
[PHYSICAL-WORLD.md](PHYSICAL-WORLD.md). Its independent registered physical world
has no artwork dependency. The independent server serves validated read-only
definitions; the local controller, door and navigation confer no RPG authority.
The [canonical audit](CANONICAL-MECHANICS-AUDIT.md) and
[rules proposal](RULES-INTEGRATION-PLAN.md) are planning only. No original-app
runtime/DB connection or competing canonical rules engine was introduced.

Preserved earlier queue: Supplement 003 delegated reversible technical decisions
through V0.0.4 without intermediate approval, preserving all protected architecture
and canon boundaries. V0.0.3 checkpoint735a841 remains reproducible. V0.0.4 adds a
bounded nonpersistent appearance catalog/selection and separate visual resources;
it does not introduce canonical equipment/inventory, eligibility, protection,
reach, progression, AI or database state. Future authoritative character/equipment
definitions will reference visual IDs and separately supplied reviewed mechanics.
The explicit V005 request supersedes that earlier stop. Stop after V005 and its
provisional V006 plan, before canonical implementation. Owner artistic acceptance remains
separate from technical validation.

V0.0.3 extends the existing environment with one actual rigged runtime GLB actor.
See [CHARACTER-PIPELINE.md](CHARACTER-PIPELINE.md) for schema4/profile, preparation,
export/import, bounded delivery and failure policies. Input intentions, local
movement state, native skeletal animation and chunk-independent rendering are
separate. The preview is explicitly local presentation only; the game server
does not accept canonical movement, authenticate a player or persist a campaign.

The primary /physical route extends /appearance and shares the website/iframe
lifecycle. /appearance, /character, /environment and /preview retain earlier studies.
Models are independently served through
registered read-only routes and validated in server/bridge before native Godot
GLTFDocument import. One live model/two templates are bounded; quality/revision
updates preserve coordinates. Follow/inspect remain candidate orthographic~35°.

Future human, deterministic NPC, intelligent NPC and GOD controllers must request
actions through the authoritative server. Accepted state then drives the common
movement/animation presentation interface. Current0.0.1 intentions and0.0.5 bridge
messages confer no such authority. Supplement 002 campaign isolation, knowledge/
epistemic filtering, optional inference/providers and human continuity requirements
remain in force; no AI system is implemented during this milestone.

Status: V005 physical presentation and read-only canonical planning, for owner review.
See APPEARANCE-PIPELINE.md for catalog5, shared-rig extraction, coverage, socket,
cache and atomic failure details. Decisions are numbered in DECISION-REGISTER.md.
Stop before V006/canonical implementation. Camera/visual/hardware and production-asset
acceptance remain separate.
Architectural Supplement 001 governs the visual direction and early milestone
sequence. Compatible component, authority and isolation decisions remain in force.
Supplement 002 adds required future AI capabilities and the planning boundaries
below. Those AI requirements remain planning only; no AI runtime, provider
connection, authoritative gameplay command or database change is implemented.

```mermaid
flowchart LR
  User[Browser user] --> Website[Next.js website]
  Website -->|same-origin iframe and strict lifecycle bridge| Godot[Godot Web client]
  Website -->|HTTP health and read-only artwork/world/chunk proxy| Server[Independent Node game server]
  Godot -->|bounded local WS compatibility probe| Server
  Server -. future authorized persistence .-> DB[(Dedicated PostgreSQL)]
  Operator[Local migration operator] -->|guarded infrastructure SQL now| DB
  Contracts[Versioned contracts] --> Website
  Contracts --> Server
  Contracts -->|bundled browser schema adapter| Godot
```

Solid runtime connections cover the current nonpersistent preview; dashed
connections are future work.
The operator is tooling, not a public endpoint. No website or Godot process
receives database credentials. The game server currently has no DB connection.

## Components and dependency direction

- `apps/web`: main navigation, shared /character, /environment and /preview lifecycle,
  focus, controls and partial diagnostics. Proxies server liveness and validated
  read-only catalog, world/chunk data and artwork.
- `apps/godot`: actual exported hybrid scene: illustrated ground/tree cutouts,
  original 3D support objects, restricted camera/zoom, runtime PNG loading and
  one-shot server probe. A launcher selects the original study or generic
  environmental scene from a bounded mode; all share one export/runtime per frame.
  Original foundation scene remains available in source.
  One rigged actor/local intentions now extend this scene. Full customization and
  authoritative game rules remain future work.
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
or persistent campaign is introduced by adopting either supplement.

## AI integration architecture — required future design

Intelligent NPCs (V0.11.0), autonomous AI GOD and hybrid human/AI GOD operation
(V0.12.0), and persistent living world simulation (V0.13.0) are core requirements.
Campaign AI remains optional. Human-led campaigns and human GOD tools must work
without an AI account, provider connection or inference service. Detailed AI
implementation subversions are provisional pending each build's review; the
[roadmap](MASTER-ROADMAP.md) assigns incremental prerequisites to earlier work.

The following is a future dependency flow, not an implemented service diagram:

```mermaid
flowchart LR
  Human[Human player or GOD] --> Gate[Authoritative server command and permission gate]
  Behavior[Deterministic NPC or world controller] --> Gate
  Context[Server-filtered campaign and actor knowledge] --> AI[Server AI orchestration]
  AI --> Adapter[Independent provider interface]
  Adapter --> Local[Local AI provider]
  Adapter --> Cloud[Cloud AI provider]
  Local --> Proposal[Untrusted structured proposal]
  Cloud --> Proposal
  Proposal --> Gate
  Gate --> Rules[Reviewed mechanics and state validation]
  Rules --> State[Accepted campaign state and event history]
  State --> Context
```

### Actions, authority and human control

AI proposes intentions through the authoritative game server's validated,
versioned action interfaces. It cannot directly mutate a database, run arbitrary
code/SQL, bypass Serrian Tide mechanics or treat generated narrative as an
accepted state change. The server owns execution, persistence and rejection.
Provider output and instructions embedded in player dialogue, memories or world
content are untrusted; none can grant a capability or broaden knowledge access.

Before the first feature accepts gameplay actions, review command identity,
actor and delegation, campaign-instance scope, action/version, target, state
preconditions, permission checks, rules-package revision and accepted/rejected
outcomes. Include bounded retries, idempotency and ordering/conflict handling.
These are design obligations, not new executable fields in the current hello
protocol. NPC movement/interaction uses the same permitted action controls and
server validation as other controllers; rendering/animation does not decide rules.

Autonomous AI GOD operation requires explicit campaign-scoped delegation with
bounded capabilities and revocable authority. Hybrid operation requires clear
human/AI ownership of pending work, human intervention/override and handoff,
approval policies for delegated actions, and server arbitration of conflicting
commands. Human GOD world-intervention tools use reviewed permissions and
applicable mechanics too. No AI or human presentation tool gains a direct-write
exception. Exact orchestration and approval policies await the V0.12.0 review.

### Campaign knowledge, NPC memory and epistemic status

Structured world/character knowledge, personality, relationships, schedules,
memories and quest/adventure/consequence records belong to an authorized campaign
instance and its entities. Separate immutable shared content/rules revisions from
instance history and learned knowledge. Campaigns cloned from one template must
not share mutable NPC memories, AI GOD knowledge or derived retrieval stores.

Filter retrieval and generated context by campaign instance, actor/viewpoint and
current grants before contacting a provider. Recheck permissions and relevant
state when executing a proposed command. AI GOD receives only the knowledge
explicitly authorized by its delegation; it is not an unrestricted world reader.
NPCs receive their permitted observations and memories, not another NPC's private
thoughts, player secrets or GOD-only records. Apply the same partitioning to
summaries, embeddings, retrieval caches, provider conversation state and audit
access. No cross-campaign recall or provider session reuse may leak instance data.

| Knowledge distinction | Required interpretation |
| --- | --- |
| Established fact | Supported by authoritative campaign events or approved content, with source/revision and relevant observation history; AI assertions alone cannot establish facts |
| Belief | Attributed to a character or other viewpoint; may be mistaken and must not overwrite authoritative truth |
| Rumor | Attributed report with source and uncertainty; not silently promoted to fact or universally known information |
| Secret | Explicit disclosure/permission restriction, independent of truth status: a fact, belief or rumor can also be secret; only authorized observers receive it |

Future records must preserve source/provenance, observer/owner, when something
happened and when it was learned, scope and disclosure rules. Exact schemas,
confidence/forgetting/retention policies and memory summarization are provisional.
Provider-generated recollections require validation; summaries cannot erase
attribution or turn uncertainty into canon. Persistent accepted event history
records actual actions/consequences; an AI memory or story draft is not that ledger.

Reviewed machine-readable Serrian Tide mechanics supply server validation and
versioned references for AI planning. They come from separately approved canon,
not model improvisation, and must not create a second authoritative rules engine.
Quest/adventure definitions and instance progress track prerequisites, accepted
outcomes and consequences so generated storytelling stays grounded in authorized
events. Human GOD tools expose the same structured records under their grants.

### Provider independence, privacy and bounded operation

Keep local/cloud provider adapters behind an independent server-owned interface.
Godot, browser presentation, mechanics and persisted campaign records must not
depend on a provider SDK, vendor conversation format or provider-specific tool
authority. The boundary will accept a scoped task/context and allowed action
descriptions and return a bounded structured proposal or normalized failure,
usage and cancellation outcome. Exact interfaces, models and SDKs are deferred;
no provider is selected or connected in the graphical milestones.

Campaign configuration must control enablement, allowed providers/models, data
eligible for transmission and retention, and usage limits. Budget controls must
cover applicable token/cost limits, request frequency, concurrency and task time;
local inference also needs compute/resource limits. Enforce limits before and
during work as applicable, with bounded retries and cancellation. No fixed prices,
token allowances or inference frequency are adopted by this supplement.

Minimize provider context and keep credentials server-side. Cloud transmission,
provider retention/deletion capabilities and any logging of sensitive content
require explicit policy review; local providers obey the same knowledge and
permission boundaries. Scope audit records to authorized campaign viewers and
record initiator/delegation, task and provider/model/config versions, permitted
context references, usage, errors and proposed/accepted/rejected commands linked
to event/consequence IDs. Audit must remain useful without indiscriminately
copying private prompts, memories or secrets into unrestricted logs.

Timeouts, invalid output, exhausted budgets, cancellation and provider outages
must fail without unauthorized changes or duplicate accepted actions. Preserve
human controls and explain unavailable AI. A campaign may disable AI entirely;
pending AI work must stop or wait safely under reviewed policy while human-led
play remains usable. No inference dependency may be required for ordinary core
play, loading a campaign or saving accepted state.

### Deterministic behavior and persistent living worlds

Use traditional deterministic behavior for ordinary NPC navigation, schedules,
routine interactions and simulation updates wherever practical. Invoke inference
selectively for meaningful dialogue, decisions, storytelling and proposed
authorized actions. Do not continuously ask a model to process every NPC or
replace deterministic mechanics with generated outcomes.

Persistent living world simulation is server-owned, campaign-isolated work driven
by durable state, schedules and accepted events/consequences. Plan bounded jobs,
pause/resume, recovery and resource accounting; simulation must not depend on a
browser tab remaining open or loading the entire rendered world. Offline
progression/catch-up, tick rates, activation budgets and conflict policies remain
provisional until review. Where practical deterministic simulation continues
without inference; AI-dependent work pauses or falls back to human control under
explicit policy rather than inventing results. No campaign instance may mutate
another instance or its shared template through simulation.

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
V0.0.1. The subsequent V0.0.2 request authorizes its environmental slice only;
the subsequent V0.0.3 request authorizes its bounded character slice; the current
stop, superseded by Supplement 003, is now before V0.0.5 implementation. Full
graphical owner acceptance remains separate.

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

## V0.0.2 environmental foundation

The [schema review](V0.0.2-SCHEMA-REVIEW.md) preceded implementation. Legacy GLB1
and preview PNG2/catalog1 remain, including the three original images and /preview
study. Environmental asset3/catalog1, world-index1, chunk1 and provenance records
add this bounded case. App/bridge are0.0.2; the empty-capability game probe remains
wire0.0.0. No gameplay, persistent campaign, AI, creator or public deployment.

Generic assets have category/name, original PNG metadata, independent standard/low
variant hashes/bytes/dimensions, metre-based visual dimensions, normalized anchor,
visual offset, descriptive footprint, rendering/transparency/orientation, test
provenance and compatibility. Declarative instances reference immutable asset
ID/revision and world-space anchor/scale; no per-image scripts or executable
resources. Four terrain references configure a shared, bounded blend profile.
Server paths are registered safe basenames whose real paths stay inside assets;
JSON/image limits precede parsing, and actual hashes/PNG dimensions are checked.

The original generated images are preserved. Sharp0.35.6 prepares separate PNGs
at at most1024px and384px using Lanczos3. The smaller files are fetched directly;
there is no full-resolution download-and-resize step in this scene. Rendering
uses mipmaps/linear filtering. Physical placement/mesh geometry live outside the
variants and survive quality or art-only revision changes.

Terrain uses continuous world X/Z coordinates, manual mirrored/clamped UVs and
subtle offset/rotated samples, then smooth noise-varied dirt/stone/sand weights
over grass. The raw generated opposite edges do not match exactly; the sampler
addresses that discontinuity without altering originals. Mirroring/repetition,
blend softness and quality still require visual judgment. This is a reusable
four-material demonstration profile, not authored terrain painting or a full editor.

The candidate camera retains orthographic projection, ~35° elevation, fixed yaw0
and8–18m zoom. Data chooses the home target and initial18m framing, adjusted after
the first view clipped roofs. Mouse wheel, website controls, WASD/arrows/Home and
middle-mouse drag inspect the study within explicit bounds. New cutout planes
are fixed facing the camera (pitch−35°, yaw0) to preserve baked image proportions;
they never rotate freely. Their physical width/height describe visual-plane
extents, not building wall/collision volumes; world-space footprint metadata is
descriptive. Baked front/right roofs, lighting and preliminary depth remain
limited illustrations. Full collision/navigation/light/occlusion is still V0.0.5.

The world index and independently revised/hashed chunks are separate records.
Chunk identity is world ID plus signed X/Z; logical instance identity is owner
chunk plus local ID. The anchor's floor(x/size), floor(z/size) determines ownership
even when artwork extends over an edge. Node transforms remain absolute world
metres when neighborhoods change. The initial index covers128×128m; camera
inspection bounds are narrower. Coordinate/schema/index caps are prototype
resource limits, not permanent world dimensions or a floating-origin solution.

Candidate8/16/32m chunks use nearby radii3/2/1, at most49/25/9 active chunks. They
cover different resident areas and must be compared with that limitation. Only
nearby chunk data is fetched; an additional64-entry JSON cache is bounded.
Unchanged nodes/resources remain, additions are staged, then obsolete nodes are
removed and the camera commits. At most98 active-plus-staged chunks can coexist.
Missing neighbors are explicitly unavailable space; a missing center or failed
registered load reports an error and retains the complete last validated view.
Visibility for unusually large/elevated assets beyond this study's preload margin
and huge-coordinate precision remain unverified.

One engine owns an immutable-hash texture cache capped at32 entries and96MiB
estimated RGBA+mipmap storage. Active/staging resources remain pinned until
replacement succeeds; unreferenced entries can be evicted. Repeated instances
share textures/materials/meshes. Immutable revision image responses permit a
private one-hour browser cache; catalog/world/chunk metadata remains no-store.
The engine's image-request counter includes browser-cache responses; Resource
Timing measures observed transfer separately. Exit destroys the iframe/runtime;
partial counters do not prove total browser/GPU/driver reclamation.

Trusted operator commands prepare/register assets and publish new chunk revisions
to the local data files, with provenance first and index/catalog publication last.
No HTTP write/upload endpoint is added. The website's Reload environment reads
updated validated data without rebuilding Godot/Next/server. See
[WINDOWS-V0.0.2.md](WINDOWS-V0.0.2.md) for preparation, registration, backup/recovery
and exact owner tests. Supplements 001/002 and the full graphical approval gate
remain in force.
