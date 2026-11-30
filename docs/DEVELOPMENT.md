# Development and Git checkpoint procedures

Current authorization is the explicit V007 request from e6aa8c3: graphical
consolidation, measured optimization, polish, evidence, planning and Git delivery.
See WINDOWS-V0.0.7.md for exact commands. Prepare the V008, canonical dependency,
multiplayer and home-server plans, then stop before their implementation or any
deployment. Earlier dated stops below are historical for this authorized scope.
Owner art/gameplay acceptance and the mass-assets/full-creator gate remain pending.
WINDOWS-V0.0.7.md contains current launch, sequential browser and bounded soak commands.
APPEARANCE-PIPELINE.md defines the optional authoring/registration workflow.
`village:check`, `appearance:check` and `physical:check` are read-only; `village:test` injects response faults without fixture writes. `physical:test`, `appearance:test`, `character:test`,
`environment:test` and `preview:test` temporarily mutate local fixture data and
must run sequentially with exact registry recovery. `PREVIEW_EVIDENCE_ROOT` can
separate current regression receipts from earlier milestones; defaults preserve
each original evidence location. Do not build, author or record during timings.

## Prerequisites and environment

Install the pinned Node/npm and Godot Standard versions from TOOLCHAIN.md. Use
Docker/Compose v2 only for the dedicated local DB and optional container checks.
Blender/MPFB are optional pinned character authoring tools; players and ordinary
preview runs use the checked-in GLBs. See CHARACTER-PIPELINE.md.

Run `npm ci`, `npm run setup`, `npm run doctor`. Setup is idempotent and preserves
existing local files. It creates random local DB credentials; do not commit or
echo these files. Root `.env.local` is operator-only; per-app files are separate.
Restart services after changing an environment file. Prefer `127.0.0.1` consistently
because the probe's browser Origin is exact.

The npm 12 install-script allowlist approves only the pinned esbuild dependency's
installation helper. Do not approve arbitrary dependency lifecycle scripts.
Review the lockfile and package script before adding approvals.

`npm run dev` prebuilds shared packages and starts the website (3100) and game
server (4100), terminating the pair together when one exits. For independent
processes, prebuild shared packages, then use `dev:web` and `dev:server` separately.
Shared packages are not watched automatically; rebuild/restart after modifying
them. The server can launch without the website or DB, and vice versa; only the
optional website health-proxy endpoint returns 503 when the game server is absent.

## Validation commands

| Command | Evidence |
| --- | --- |
| `npm run lint` | ESLint/TypeScript/Next static lint |
| `npm run typecheck` | Strict shared/app/tooling/tests typechecks |
| `npm test` | Behavioral contracts, target guard and actual isolated HTTP/WS tests |
| `npm run contracts:generate` | Regenerate portable JSON Schema after intentional schema change |
| `npm run contracts:check` | Fail on generated schema drift |
| `npm run build` | Compile shared packages/server and build production Next website |
| `npm run validate` | All preceding read/check/build gates except regeneration |
| `npm run smoke` | Live dev website/proxy/server/WS exchange; requires both dev processes |
| `npm run godot:check` | Exact engine pin, headless editor import and scene execution |
| `npm run godot:export` | Web export using matching templates; not automatic in npm build |
| `npm run godot:bootstrap` | Windows editor/template download and matching SHA-256 verification; ignored tooling only |
| `npm run artwork:revision -- 1` / `-- 2` | Explicit local catalog pointer update, visible through Reload active artwork without app rebuild |
| `npm run preview:test` | Actual Playwright WebGL/Godot/lifecycle/bridge/resource/camera/runtime-art tests and scoped performance observations |
| `npm run environment:check` | Actual environmental catalog/provenance/source/quality PNG/world/chunk integrity, read-only and no DB |
| `npm run environment:prepare -- definition.json` | Prepare immutable standard/low PNG files and a bounded operator package from a registered-source definition |
| `npm run environment:register -- package.json` | Trusted local catalog/provenance publication; no HTTP upload/write endpoint |
| `npm run environment:scene -- chunk.json` | Validate/publish a new independent chunk revision and world index |
| `npm run environment:demo -- 8` / `16` / `32` | Explicitly select the bounded chunk experiment data; restore canonical16m before source checkpoint |
| `npm run environment:test` | Real browser scene/terrain/chunk/cache/quality/runtime registration/recovery/lifecycle measurements; temporarily mutates fixture data |
| `npm run db:check` / `db:migrate` | Dedicated DB identity/read check / explicit guarded SQL writes |
| `npm audit --omit=dev --audit-level=high` | Dated runtime advisory check, not a blanket security guarantee |

`npm run validate` does not pretend Docker/Godot/hardware are available on every
host. Perform their checks separately and record unavailable checks honestly.
CI runs JS gates; configured jobs are not remote execution evidence until run.

## Git checkpoints

1. Inspect `git status --short` before changing anything. Preserve unrelated work.
2. Implement only the authorized version. Update decisions, risks, acceptance and
   development ledger with significant changes and actual check outcomes.
3. Run relevant gates. Inspect `git diff --check` and `git diff --stat`.
4. Stage explicit intended paths. Check `git diff --cached --name-only` and
   `git diff --cached`; verify `.env.local`, `.tools`, `.local`, generated Web
   exports, Godot caches and node_modules are absent.
5. Commit a clear scope such as `chore: establish V0.0.0 project foundation`.
6. Verify `git status --short` and record checkpoint identity. Do not claim a
   remote exists or a push occurred without verified evidence. A local annotated
   version tag may mark the review checkpoint; it does not imply release approval.

The workspace's established origin is public Revty79/serrian-tide-rpg-maker.
V0.0.1 explicitly authorizes its reviewed checkpoint commit/push to this repository.
Verify the target/ref and staged paths, preserve original tags/history and exclude
private env, SDK downloads, generated exports/caches and bulk diagnostics. The
request also asks for screenshots: only a small reviewed report set belongs in
docs/evidence/v0.0.1; bulk/failure evidence stays ignored. Never select another
Serrian Tide app repository. Remote CI, push and deployment are independent
outcomes; record actual receipts. Public application deployment is not authorized.
The later V0.0.2 request also explicitly authorizes its completed checkpoint push;
preserve the9e14685 review baseline and both supplements. V0.0.3 remains gated.

## Containers

The database Compose file uses a pinned official image and persistent dedicated
volume. Optional build definitions in `infra/` support a future container build:
`docker build -f infra/server.Dockerfile -t serrian-rpg-server:0.0.0 .` and
`docker build -f infra/web.Dockerfile -t serrian-rpg-web:0.0.0 .`.
These definitions require Docker validation on a supported host. The foundation
server deliberately binds loopback even inside a container; no public listener
or full multi-container runtime topology is claimed. Opening nonlocal service
bindings requires reviewed authentication/TLS/authorization scope.

The V0.0.1 web image expects the matching Web export to be built on the host
before docker build; .dockerignore now allows that intentional build input.
The server image copies the registered preview assets/provenance. Neither image
was executed here because Docker is unavailable; no container preview deployment
or topology acceptance is claimed.

## V0.0.1 review workflow

Follow WINDOWS-V0.0.1.md for exact commands. Build/export before production
review, run both services in owned terminals, and check that the listeners really
belong to the intended production processes. An interrupted tool-managed command
can leave its dev watcher alive: do not call timings production evidence until
the reserved ports are verified against the standalone/compiled server commands.
Stop only owned project processes; never indiscriminately kill Node or browsers.

Run browser jobs sequentially: PREVIEW_BROWSER accepts chrome, msedge, firefox,
webkit or chromium. Playwright WebKit on Windows is not Safari/macOS/iOS proof.
Use actual Google Chrome as a separate target, as requested by the owner. Resource
fault injection is expected to log failures; report healthy errors separately.
The browser suite restores its initial catalog bytes, and records exactly which
renderer/quality/device context produced each measurement.

## V0.0.2 review workflow

Use [WINDOWS-V0.0.2.md](WINDOWS-V0.0.2.md) for launch, type generation, preparation,
registration, independent chunk revisions and recovery. next-env.d.ts is generated
and ignored, not hand-maintained. Full typegen/strict type/build checks remain.
The new scene is /environment; /preview remains the original regression reference.

Environment browser jobs must be sequential and must not overlap source/export/
build edits, unit tests or another fixture-mutating suite. A new asset/instance/
revision proof writes local metadata, compares unchanged application/server hashes,
and restores exact original metadata in finally. Persistent recovery copies are
under each ignored evidence directory for an interrupted process. Source-data
checks operate only on this independent repository; no campaign DB is involved.

Measure standard/reduced quality and8/16/32m neighborhoods explicitly; their
resident areas differ. Warm performance entries precede Playwright fault routing,
which disables HTTP caching. The low-cold comparison uses a new context later in
the same browser process; OS/driver/compiled-code caches are not reset, so do not
attribute all startup differences solely to art resolution. Image-request counts
include HTTP-cache responses; Resource Timing gives observed wire transfer.

Before production measurements, verify actual listener commands rather than
terminal labels. Retain dev/interrupted/failed receipts as such, not final passes.
Keep the small reviewed V006 screenshots, recordings and measurement/recovery
summaries alongside preserved earlier evidence; keep bulk failure logs, temporary
fixtures and package caches ignored. Stop owned services after verification and
stop development after V006 delivery, before V007/canonical implementation.
