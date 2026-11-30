# Communication contracts

V007 extends only presentation intents/metrics: bounded graphical counts to24,
reversible shield comparison, actual actor resource/identity/frustum observations
and strict provisional quality profiles. The expanded lab serves separate
registered world/chunk resources through the same read-only validators. No
gameplay command, campaign state, identity/session or multiplayer authority is
implemented. Strict source/origin/instance/version/sequence boundaries remain.

Current application: **0.0.7**; game probe protocol: **0.0.0**; website bridge:
**0.0.7**; appearance catalog:**5**/selection-intent-definition:**0.0.2**;
character asset:**4**/local presentation:**0.0.1**;
retained preview PNG schema:**2**/catalog:**1**; environmental asset:
**3**/catalog-world-chunk:**1**. Source:
`packages/contracts/src/index.ts`; generated portable schemas: `schema/`; golden
messages: `fixtures/handshake.json`. Both directions reject unknown properties.
Neither TS nor JSON Schema is an authoritative rules implementation.

V006 adds village catalog/environment-world1, preserved graphical chunk1,
physical world/chunk2 and strict local village intentions0.0.1. `host.village`
accepts exactly one action payload: destination, cancel, door, reload,
backgrounds0/1/3 or animation-reference. Source/origin/instance/version/sequence
checks and unknown-field rejection precede native dispatch; authority fields
are forbidden. Animation manifest/package1 is hash/byte/profile referenced and
requires exact named53-bone rests. Metrics identify local presentation only and
distinguish foreground appearance counts from whole-village actor allocations.
GET `/village/environment/{catalog,world,chunks/*,artwork/*}`,
`/village/physical/{world,chunks/*}` and `/animation/{manifest,packages/*}` use
bounded same-origin proxies and read-only registered server resources. There
is no upload, campaign write, DB access, AI capability or gameplay authority.

V005 adds physical world/chunk schema1 and local physical intentions0.0.1:
GET /physical/world and /physical/chunks/<registered>.json through bounded
same-origin /api/physical proxies. Exact hashes/ownership, no-store metadata and
strict schemas protect the independent definitions. host.physical requests a
destination, door interaction, cancellation or explicit reload with monotonic
sequence. client.physical-metrics reports actual support y/floor, door/interior,
computed path/execution state, query timings, retained adapter instance/counts,
zero native collision bodies and lighting policy. These are local presentation
messages, not authoritative gameplay actions. Invalid reload latches travel
paused across background graphical refreshes until explicit valid physical reload.
See PHYSICAL-WORLD.md; capabilities remain empty and no DB/state mutation exists.

V0.0.4 adds GET /appearance/catalog and /appearance/models/<registered>.glb
through bounded same-origin /api/appearance proxies. Catalog metadata is no-store;
registered immutable model responses allow private1h cache. Exact rig/rest/bind,
mesh/statistics/hash/provenance checks apply before native import and cached reuse.
host.appearance carries registered palette/slot IDs, carry mode and monotonic
sequence. client.appearance-metrics reports actual visible meshes, native shared
ownership, material signature, sockets, geometry, total scene draws and bounded
source-cache estimates. Appearance-scoped status distinguishes loading/retained
failure/success. Unknown inventory, authority and GOD fields fail strict parsing.
All operations are local unsaved presentation; the game probe retains empty
capabilities. Future AI/human equipment actions require separately reviewed server
permissions, mechanics and accepted campaign state. See APPEARANCE-PIPELINE.md.

V0.0.3 adds read-only /character/manifest and /character/models/<registered>.glb
through /api/character. Schemas/registration enforce bytes/hash, safe paths,
provenance and the supported native rig profile. host.character-intent has bounded
direction, gait, monotonic sequence and local lease; host.character-command controls
follow/inspect/reload/test gait/animation measurement. client.character-metrics
reports actual native pose, coordinates and bounded ownership. These are local
presentation messages, not accepted game actions. Unknown authority/campaign/GOD
fields are rejected. Future authoritative commands require separate reviewed
identity/permission/mechanics/state/idempotency contracts, including NPC/AI callers.

V0.0.2 adds read-only /environment/catalog, /environment/world,
/environment/chunks/<registered>.json and /environment/artwork/<registered>.png
behind matching same-origin /api/environment proxies. Registered real paths stay
inside this repo's assets. Source/variant PNGs and chunk JSON have verified hashes;
chunk bytes survive the proxy unchanged. Metadata is no-store, immutable version
images permit private1h caching. No server game capability or public write API.

Bridge0.0.2 retains the original lifecycle/controls/probe and adds strict
host.navigate (bounded X/Z), home and client.environment-metrics. Navigation is
presentation only. Environment metrics distinguish logical image requests/decodes,
cache estimates, chunk residency/transient additions/removals and a hash of actual
rendered instance transforms/mesh extents. Resource Timing separately records
observed transfer. A failed scene transaction retains the last validated view.
The original /preview still uses its preserved art/catalog/scene behavior with
the current shared bridge; old executable bridge versions are rejected explicitly.

| Boundary | Current contract | Future boundary |
| --- | --- | --- |
| Website → server | GET `/healthz` via server-only `/api/foundation` proxy | Authenticated account/content/session HTTP API |
| Client probe → server | WS `/protocol`, text JSON `client.hello` | Authenticated WSS game transport, separately reviewed |
| Server → probe | `server.hello`, same requestId, empty capabilities, then close | Accepted commands, errors, snapshots and deltas |
| Website ↔ Godot | Strict bridge v0.0.1: initialize, bounded controls, lifecycle/status/metrics; exact origin/source/instance | Future reviewed gameplay/session channels |
| Godot → website → server | GET `/api/preview/catalog` and `/api/preview/artwork/<registered-file>.png` → read-only `/preview/...` | Future versioned content/asset API |
| Server → PostgreSQL | No application runtime persistence yet | Server-owned repositories/transactions |
| Operator → PostgreSQL | Explicit guarded migration/check commands | Separately approved environment-specific operations |

`GET /healthz` reports `status: ok` for process liveness and
`database: not-connected`. It proves no persistence readiness. HTTP errors return
404 without content. The website returns 503 if its upstream health cannot be
validated; upstream exception details are not exposed.

The WS compatibility probe requires Origin `http://127.0.0.1:3100` by default,
the exact path `/protocol`, at most 16 concurrent connections, and a valid hello
within 3 seconds. Maximum frame/message payload is 4096 bytes; compression is off.
The server replies once and closes normally (1000). Invalid JSON/schema/version
or binary frames close with policy violation (1008), oversize with 1009. Missing
or unapproved Origin/path is rejected before upgrade (403). A socket error does
not crash the service. This is intentionally not a lobby/game/authentication API.

Use exact protocol equality for the foundation. A future incompatible wire change
must increment the protocol version, update schemas/fixtures, document migration
and rejection behavior, and add boundary tests. Content schema version, asset
revision, database migration number, game protocol and app release are separate
identities. Do not silently accept unsupported versions or reinterpret canon.

JSON Schema export alone does not establish GDScript validation parity. V0.0.1
must exercise fixtures and invalid messages on both clients. Do not implement an
ad hoc second authoritative rules layer in GDScript.

## Hybrid content boundary — design requirement

Supplement 001's design was implemented in the bounded V0.0.1 scope; the game
probe wire version remains 0.0.0. Catalog/appearance contracts identify resources by
immutable ID/revision/hash and preserve world-space placement independently of
art resolution. Asset manifest v1 retains GLB metadata; v2 validates the preview's
PNG metadata. Catalog v1 registers ground r1 and tree r1/r2 with matching strict
PREVIEW-001 provenance. WebP/glTF/animation loading and full compatibility/package
contracts are not implemented. Schema/package versions remain separate from the wire.

Camera/quality/appearance presentation changes must not grant mechanical items,
statistics or server authority. Technical body/garment compatibility must not
invent character-class restrictions. Canonical equipment effects, navigation and
movement decisions remain future authoritative server work under reviewed specs.
Review security, networking and persistence contracts before dependent features;
do not wait for the V0.0.8 multiplayer or V0.1.0 production-session milestones.

Bridge envelopes require bridgeVersion, UUID instanceId and an allowed type.
Host initialization occurs once; controls are an enumerated action set, never
arbitrary methods/eval. Client lifecycle/error/status and finite bounded metric
shapes reject unknown fields/types. Both sides check origin and source; stale
instances and forged/wrong-version messages are ignored. The shared validators
are bundled into the iframe adapter; GDScript calls that adapter for catalog and
server-reply validation and independently checks PNG bytes/hash/dimensions/decoding.

The actual Godot WebSocketPeer sends the strict hello, correlates the reply UUID
and rejects unsupported server replies. It consumes queued packets before a
remote-close condition, allowing a one-shot server to close between browser
frames. Each explicit check has at most two attempts, a 3.5-second deadline per
attempt and a bounded pause. A failed probe reports an error without granting
capabilities or discarding the rendered environment. No automatic infinite retry.

## Future AI action interfaces — planning only

Supplement 002 requires versioned authoritative action interfaces before the
first dependent gameplay/AI feature. Human, deterministic NPC and AI controllers
submit intentions through the same server validation boundary. Review actor and
delegation, campaign-instance scope, action/version, applicable mechanics and
state preconditions, command identity/idempotency, ordering and rejection semantics.
AI/provider output never directly mutates a database or grants itself permissions.

Server context retrieval must enforce campaign and viewpoint visibility before
provider use; proposed actions are revalidated against current permissions/state.
Facts, beliefs, rumors and secret disclosure remain distinct. Provider adapters
are independent of game wire schemas and accept no unrestricted world reader or
arbitrary execution authority. See [the AI architecture](ARCHITECTURE.md).

This is a future contract requirement, not an executable schema extension. The
probe stays wire0.0.0 with empty gameplay capabilities. Supplement002 itself
changes no executable contract; V0.0.2's separately authorized presentation/data
extensions above add no AI or gameplay authority.
