# Future isolated home-server preparation

Planning only, 2026-11-30. The owner reports an Ubuntu home server with Docker
and sufficient available storage/memory for an initial deployment. Those are
**owner-reported, unverified capacity facts**. No home-server address, account,
capacity, running service, filesystem, Docker daemon or network was inspected or
modified. No SSH, deployment, port/firewall change or hosted-service operation is
authorized by V0.0.7. Actual deployment remains deferred until useful multiplayer
testing and separate explicit authorization.

This static review covers the local container recipes, export preparation and
configuration guards. It is not evidence that either image builds or runs on
Ubuntu. Existing local launch remains documented separately; the actions below
are future prerequisites, not instructions to deploy now.

## Concrete current findings

| Local evidence | Current behavior / future blocker | Required future reviewed change or proof |
| --- | --- | --- |
| [infra/web.Dockerfile](../infra/web.Dockerfile) | Requires apps/web/public/game/index.html before npm build; does not itself export Godot | Prepare a fresh matching pinned Web bundle first or add a verified build stage. Check HTML/JS/WASM/PCK plus generated config/bridge, not merely one HTML file |
| Web Dockerfile HOSTNAME | Standalone web server binds 127.0.0.1 inside its container | A future private container-network listener and deliberate proxy/port exposure are needed. Host port publishing alone does not make a loopback-only process reachable |
| [server config](../apps/server/src/config.ts) and [server Dockerfile](../infra/server.Dockerfile) | SERVER_HOST is typed/validated as exactly 127.0.0.1; no non-loopback process binding is supported | Review an explicit deployment profile before changing the guard. Setting SERVER_HOST to 0.0.0.0 currently fails; do not silently loosen local safety |
| Server WEB_ORIGIN validation | Requires an exact HTTP origin whose hostname is 127.0.0.1; /protocol compares it exactly | Define reviewed external browser origins, scheme and ports for the LAN endpoint. Origin remains a browser boundary, not authentication |
| [preview upstream](../apps/web/src/lib/preview-upstream.ts) | Requires http://127.0.0.1:4100, no credentials; used by resource proxies | Web container loopback points to itself, not the game-server container. Review a trusted internal service URL/allowlist, preserve registered resource paths, bounded response handling and no arbitrary user-selected upstream |
| [foundation proxy](../apps/web/src/app/api/foundation/route.ts) | Its own upstream check also requires HTTP loopback | Keep health and asset upstream configuration consistent in the future deployment profile; do not update one guard and leave the other broken |
| [hybrid-preview.gd](../apps/godot/scripts/hybrid-preview.gd) | Godot connects directly to ws://127.0.0.1:4100/protocol | A LAN browser would address its own loopback. Review a narrowly configured externally reachable WSS endpoint and matching server origin policy; preserve message validation and bounded retries |
| [Next headers](../apps/web/next.config.ts) | Game CSP permits self and the literal ws://127.0.0.1:4100 connect source | Coordinate endpoint/CSP changes with the approved LAN HTTPS/WSS origin. Do not use wildcard script/connect/origin policies to make the preview load |
| [game bridge](../apps/web/src/lib/game-bridge.ts) | Same-origin/source/instance validation and crypto.randomUUID are used | Preserve iframe source/origin checks; validate secure-context APIs on actual LAN clients. Trusted HTTPS with corresponding WSS is the proposed LAN baseline, not an already configured service |
| [.dockerignore](../.dockerignore) and COPY . . | Excludes .env.local, root .env, .tools/.local and caches, but does not cover every private .env variant, such as .env.production | Add a reviewed recursive private-configuration exclusion/allowlist before building real deployment contexts; retain safe example templates. Never bake credentials into layers or export files |
| Server runtime COPY assets | Copies the whole assets tree and read-only service expects registered repository-relative resources | Verify required manifests/definitions/models/art/animation paths in the image. Consider a bounded runtime artifact subset or versioned read-only volume; do not omit dependency/provenance files or weaken integrity checks |
| Both runtime recipes | Run as node with pinned Node image; no application-specific healthcheck/resource/rollback orchestration is defined | Future disposable image/startup/nonroot/path/health/signal tests and measured CPU/memory/log limits are still required; a recipe is not deployment acceptance |
| [compose.yaml](../compose.yaml) | Defines only the dedicated local foundation DB, with loopback host port and persistent volume | It is not a complete web/server deployment topology. Future environment/project/network/storage separation needs its own reviewed configuration |
| [database guard](../packages/database/src/index.ts) | Only the dedicated loopback port 55439 and exact local role/database/scope are allowed; app server currently has no DB connection | Preserve this local guard. Add separately reviewed deployment target identity, credentials, migrations and restore workflow before durable campaign state; do not bypass it by replacing the URL |

These are verified static configuration observations, not changes performed in
V0.0.7. Loopback restrictions intentionally protect the current local-only preview.
They become integration work when a different deployment boundary is authorized.

## Proposed future topology and browser/export preparation

Use one deliberately configured LAN entry origin with a reverse proxy to the
website and independent game service on a private application network. Preserve
separate service lifecycles. A future WebSocket upgrade route must reach the game
service with the approved browser Origin; do not expose an unauthenticated game
listener merely because the static graphical resources are public test content.
No real hostname, certificate, IP, router rule or port mapping is selected here.

Build the Godot Standard **4.7.2** Compatibility single-thread Web export with
exact **4.7.2.stable** templates verified by the recorded toolchain hashes.
scripts/godot.mjs also produces the matching external config and bundled bridge;
all generated files must belong to the same reviewed release. The container
must serve correct MIME/encoding for WASM and immutable referenced resources,
and appropriate revalidation for executable/metadata files. Verify cold/warm
loading, failed/mismatched bundles and browser caches on the actual host.

The single-thread preset currently requires no global COOP/COEP change. A future
threaded export is a separately measured compatibility/security decision. Do not
add cross-origin isolation or relax CSP as an unrelated deployment shortcut.
Users' browsers run the Web client; they do not install the Godot editor.
Developer/CI export preparation still needs the pinned build tools.

## Storage, resources and future database

Keep this application in an independent Docker project/network and dedicated
versioned storage; do not reuse existing hosted-service volumes, original Serrian
Tide databases or private configuration. Mount executable releases and immutable
asset packages read-only where practical; put future writable game data in a
separate reviewed service-owned store. Content/art updates retain IDs/revisions,
hashes, permissions and dependency compatibility, independently of software updates.

The present /healthz is process liveness and explicitly reports database
not-connected. It is not readiness for assets, accounts, gameplay or persistence.
Future readiness should verify the intended service/content/protocol configuration
and required dependencies without leaking secret state. Distinguish a healthy
website from an available authorized game session and a recovered database.

Do not assign permanent capacity from reported free RAM/storage or V0.0.7 local
actor rendering. Measure server CPU/memory, network, content download/read load,
queues, event/state writes and restart recovery under actual connected clients.
Browser texture/WASM memory is a separate client constraint. Record exact Ubuntu,
Docker/Compose, CPU/RAM/storage/network facts only when independently verified.
AI inference resources remain optional downstream work, not an assumed home-server
requirement or an excuse to budget a continuous inference process per NPC.

Before future database use, approve a dedicated engine/version, application role,
operator/migration role, database identity, independent volume, secret delivery,
migration plan and backup retention/access policy. Use disposable rehearsal,
repeat/no-op checks and post-migration ledger/read probes. Pair database backup
with exact immutable asset/content references and a successful isolated restore.
The current foundation-only migration allowlist is not a gameplay schema or a
production recovery system. Never test an upgrade against another application's DB.

## Proposed update, rollback and future acceptance sequence

1. Obtain explicit isolated deployment scope and verify the target's reported
   identity/capacity, existing services and collision-free project/network/storage.
   This document performs none of that inspection.
2. Resolve the concrete configuration/build-context blockers above; retain local
   behavior/tests. Produce a release identified by Git SHA, image digests, toolchain,
   export bundle and content/rules/package revisions. Run disposable container and
   LAN browser checks before moving any useful state.
3. Validate the proxy/TLS/WSS/origin/CSP chain, unsupported-browser handling,
   independent clients, version mismatch, interrupted download, restart and
   service-unavailable recovery. Test session authorization before private content
   or gameplay is exposed; local preview resources contain no campaign secrets.
4. Back up any future writable state and rehearse restore before incompatible
   migrations. Retain the previous image/export/content set. Art updates never
   silently change existing campaign rules, physical layout or package revisions.
5. Apply the approved release, verify readiness and bounded smoke/gameplay results,
   then record actual metrics. On failure restore the last compatible image/export/
   content set; database rollback depends on an explicitly rehearsed migration/
   restore policy, not a blind reverse SQL command or deleted volume.
6. Preserve logs/audit evidence without credentials, keep provider/DB secrets out
   of clients and image layers, and record exact rollback/recovery outcome.

This sequence does not authorize execution. Docker builds, image runtime behavior,
LAN HTTPS/WSS, home-server capacity, dedicated production persistence and rollback
remain unverified until a later approved task supplies actual evidence.
