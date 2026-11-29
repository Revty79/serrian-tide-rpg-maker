# Architecture

Status: V0.0.0 foundation. Decisions are numbered in DECISION-REGISTER.md.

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
  server snapshots, presents characters, and emits intents. No client rules.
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
semantics. Their schemas remain undecided until the V0.0.1 review. V0.0.0 defines
only a one-message `client.hello` / `server.hello` probe and HTTP health response.
See PROTOCOL.md. No fake sessions, movement, or RPG rules are implemented.

## Content and large worlds (design accommodation, not a schema commitment)

Separate immutable world-template revisions from mutable campaign instances and
their overrides. A campaign must pin its content/rules revisions; publishing a
template must not silently mutate an active campaign. Chunk identity includes
world revision and coordinates. Loading/eviction must be bounded by measured
CPU/GPU memory budgets; never load an entire expandable world by default.

Portable GLB assets use stable logical IDs plus immutable revisions/hash and
license records. Content manifests resolve to approved artifacts; scene assembly
uses a reviewed component vocabulary. Runtime creation edits validated data and
references approved assets rather than compiling arbitrary scripts or uploading
executable Godot resources. Skeletal retargeting/body variation awaits visual and
technical approval. No universal skeleton is selected in this pass.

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
