# Serrian Tide RPG Maker

**V0.0.1 — browser-based hybrid rendering environment, ready for owner review.**

A browser-first interactive virtual tabletop and RPG creation platform with
fully animated, customizable **3D characters in predominantly 2D illustrated
environments**, supported by lightweight 3D geometry in a 3D coordinate space.
The website is the main application; Godot presents the world controlled by an
independent authoritative game server. This repository implements foundation
infrastructure and a working embedded hybrid preview. Play, character systems,
authentication and campaign persistence are future work. V0.0.0 and Supplement
001 are approved; stop after V0.0.1 until the owner approves V0.0.2.

[Architectural Supplement 001](docs/specifications/ARCHITECTURAL-SUPPLEMENT-001.md)
is the approved rendering direction. It supersedes fully modeled environmental
requirements and the prior 32×32 pixel-art standard. Final camera/perspective and
the combined visual pipeline still require a demonstration and owner approval.

[Architectural Supplement 002](docs/specifications/ARCHITECTURAL-SUPPLEMENT-002.md)
adds required future intelligent NPCs (V0.11.0), AI/hybrid GOD (V0.12.0) and
persistent living worlds (V0.13.0). AI use remains optional, campaign-isolated
and subject to authoritative server permissions/mechanics. Earlier prerequisites
are mapped in [the roadmap](docs/MASTER-ROADMAP.md); this is planning only and
adds no AI system to the graphical preview.

## Start locally

Use **Node 24.18.0** and **npm 12.2.1** (pinned in `.nvmrc`, `.node-version`,
`toolchain.json` and package metadata). Development tooling needs more memory
than the aspirational 4 GB player-device target.

```powershell
npm ci
npm run setup
npm run godot:bootstrap
npm run godot:export
npm run dev
```

Website: http://127.0.0.1:3100. Server: http://127.0.0.1:4100/healthz.
Graphical preview: http://127.0.0.1:3100/preview. Launch it from the website.
The Windows bootstrap verifies and installs the pinned build editor and matching
Web templates (initial template archive approximately 1.3 GB). Browser visitors
download the Web export and do **not** install Godot. The build tools/exports are
ignored; after a fresh clone, export once before launching the preview. On other
development systems install the same Standard editor/templates and set GODOT_BIN.
Setup creates missing ignored `.env.local` files and a unique local database
password without overwriting existing configuration. No database is required to
start the website or server. `npm run dev` builds shared packages once and starts
both processes; restart after changing shared contracts. For separate terminals,
first run `npm run build:shared`, then `npm run dev:web` / `npm run dev:server`.

## Components

| Path | Responsibility |
| --- | --- |
| `apps/web` | Next.js / React / TypeScript primary application shell |
| `apps/server` | Independent Node/TypeScript service; HTTP liveness, validated read-only preview artwork and bounded WS probe |
| `apps/godot` | Godot Standard / GDScript / Compatibility hybrid scene, fixed camera/zoom, runtime PNG loading and bridge/WS proof |
| `packages/contracts` | Strict schemas/types/JSON Schema/fixtures; retained GLB v1 plus bounded PNG artwork v2, catalog/provenance and bridge contracts |
| `packages/database` | Local target guard; PostgreSQL is server-side infrastructure only |
| `database/migrations` | Numbered immutable SQL; foundation metadata only |
| `assets` | Source/runtime/export organization, provenance and revision conventions |
| `scripts`, `infra`, `docs` | Reproducible tooling, container builds, decisions and evidence |

The existing Serrian Tide website, its production/development databases, Atlas,
and the 2D prototype are not dependencies. No canonical RPG mechanics are supplied
or reconstructed here.

## Validate

```powershell
npm run doctor
npm run validate
# With npm run dev running in another terminal:
npm run smoke
# With Godot Standard 4.7.2 installed (or GODOT_BIN pointing to its executable):
npm run godot:check
```

`validate` runs ESLint, strict TypeScript, behavioral Node tests, generated schema
drift checks, and production builds. `smoke` exercises the actual website, its
server health proxy, the standalone service and the versioned WS handshake.
Production startup after building: `npm run start -w @serrian/server` and
`npm run start -w @serrian/web` in separate terminals.

`godot:check` verifies the engine pin, imports the project in the headless editor
and runs the scene. `godot:open` opens the editor. `godot:export` requires matching
Standard export templates and writes ignored artifacts into
`apps/web/public/game`. Export builds the narrow shared-schema browser bridge too.
The iframe hosts the actual engine and is removed on exit/retry/navigation. One
engine is allowed per preview. The source PNG catalog loads independently through
the server and website proxy; a failed reload retains the last validated artwork.

To prove an artwork-only update while both services are running:

```powershell
npm run artwork:revision -- 2
# Click Reload active artwork in the preview. No export/build/restart.
npm run artwork:revision -- 1
# Click Reload active artwork again to restore the default.
```

Green/Autumn controls choose a test revision locally; Texture quality reduces
texture resolution without changing physical dimensions. Escape returns focus to
the website controls. See [exact Windows acceptance instructions](docs/WINDOWS-V0.0.1.md)
and [the completion report](docs/COMPLETION-V0.0.1.md).

For repeatable browser checks, install managed engines if absent with
`npx playwright install chromium firefox webkit`, then run both production services.
Set `$env:PREVIEW_BROWSER = 'chrome'` in PowerShell and run `npm run preview:test`
for installed Google Chrome. Repeat with msedge, firefox and webkit; the default
is managed Chromium. The final four-browser results are in
[the performance report](docs/PERFORMANCE-V0.0.1.md). Windows WebKit does not prove
actual Safari/macOS/iOS compatibility. Bulk reports/screenshots are ignored under
`.local/evidence/v0.0.1`.

## Isolated development database

Install Docker with Compose v2, then:

```powershell
npm run setup
npm run db:up
npm run db:check
npm run db:migrate
npm run db:migrate
npm run db:down
```

The dedicated PostgreSQL 18.7 container binds **127.0.0.1:55439**, uses database
`serrian_rpg_maker_dev`, role `serrian_rpg_maker` and a project-specific named
volume. The operator refuses every other URL/role/port/database and requires a
scope marker. `db:down` preserves data. See [database procedures](docs/DATABASE.md).
Docker and PostgreSQL were unavailable on the foundation workstation; local live
migration/container checks are recorded as unverified, not passed.

## Review and checkpoints

Review [V0.0.1 completion evidence](docs/COMPLETION-V0.0.1.md),
[acceptance criteria](docs/ACCEPTANCE-CRITERIA.md), the
[decision register](docs/DECISION-REGISTER.md), and the
[V0.0.1 implementation plan](docs/V0.0.1-PLAN.md).
V0.0.1 implements the browser-based hybrid rendering environment. The complete
graphical demonstration spans later milestones and must be approved
before mass asset production or full Creator Studio development.

Before committing, run the relevant checks, update the ledger, inspect
`git status --short`, `git diff --check` and the staged diff, then commit only
the reviewed scope. Keep secrets/exports/downloads ignored. Configure a remote
only when authorized. The V0.0.1 request explicitly authorizes its checkpoint push
to the established repository; public deployment remains excluded. See
[development procedures](docs/DEVELOPMENT.md).

This project has no public redistribution license yet (`UNLICENSED`); asset and
third-party notices have separate provenance requirements.
