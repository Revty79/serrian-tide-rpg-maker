# Communication contracts

Current application and protocol version: **0.0.0**. Source:
`packages/contracts/src/index.ts`; generated portable schemas: `schema/`; golden
messages: `fixtures/handshake.json`. Both directions reject unknown properties.
Neither TS nor JSON Schema is an authoritative rules implementation.

| Boundary | Current contract | Future boundary |
| --- | --- | --- |
| Website → server | GET `/healthz` via server-only `/api/foundation` proxy | Authenticated account/content/session HTTP API |
| Client probe → server | WS `/protocol`, text JSON `client.hello` | Authenticated WSS game transport, separately reviewed |
| Server → probe | `server.hello`, same requestId, empty capabilities, then close | Accepted commands, errors, snapshots and deltas |
| Website ↔ Godot | No runtime bridge yet | Versioned narrow `postMessage` bridge with origin/source/schema checks |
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

Supplement 001 does not change these executable messages or protocol 0.0.0.
Future catalog/appearance contracts must identify mixed rendering resources by
immutable ID/revision/hash and preserve world-space placement independently of
art resolution. Review and version a hybrid catalog extension before use: the
current asset manifest only supports GLB, not PNG/WebP or all compatibility data.
Asset/schema/package versions remain separate from the game-wire version.

Camera/quality/appearance presentation changes must not grant mechanical items,
statistics or server authority. Technical body/garment compatibility must not
invent character-class restrictions. Canonical equipment effects, navigation and
movement decisions remain future authoritative server work under reviewed specs.
Review security, networking and persistence contracts before dependent features;
do not wait for the V0.0.8 multiplayer or V0.1.0 production-session milestones.
