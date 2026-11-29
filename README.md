# Serrian Tide RPG Maker

**V0.0.0 — independent project foundation, ready for review.**

A browser-first interactive virtual tabletop and RPG creation platform with
fully animated, customizable **3D characters in predominantly 2D illustrated
environments**, supported by lightweight 3D geometry in a 3D coordinate space.
The website is the main application; Godot presents the world controlled by an
independent authoritative game server. This repository implements foundation
infrastructure only. Play, authentication, campaign persistence and the embedded
hybrid client are future work. V0.0.1 requires owner approval.

[Architectural Supplement 001](docs/specifications/ARCHITECTURAL-SUPPLEMENT-001.md)
is the approved rendering direction. It supersedes fully modeled environmental
requirements and the prior 32×32 pixel-art standard. Final camera/perspective and
the combined visual pipeline still require a demonstration and owner approval.

## Start locally

Use **Node 24.18.0** and **npm 12.2.1** (pinned in `.nvmrc`, `.node-version`,
`toolchain.json` and package metadata). Development tooling needs more memory
than the aspirational 4 GB player-device target.

```powershell
npm ci
npm run setup
npm run dev
```

Website: http://127.0.0.1:3100. Server: http://127.0.0.1:4100/healthz.
Setup creates missing ignored `.env.local` files and a unique local database
password without overwriting existing configuration. No database is required to
start the website or server. `npm run dev` builds shared packages once and starts
both processes; restart after changing shared contracts. For separate terminals,
first run `npm run build:shared`, then `npm run dev:web` / `npm run dev:server`.

## Components

| Path | Responsibility |
| --- | --- |
| `apps/web` | Next.js / React / TypeScript primary application shell |
| `apps/server` | Independent Node/TypeScript service; HTTP liveness and bounded WS probe |
| `apps/godot` | Minimal Godot Standard / GDScript / Compatibility 3D project |
| `packages/contracts` | Strict runtime schemas, TS types, JSON Schema and fixtures; current asset manifest is a GLB-only subset of the planned hybrid catalog |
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
`apps/web/public/game`. V0.0.0 documents the embed approach without implementing
the embed or JavaScript bridge.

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

Review [completion evidence](docs/COMPLETION-V0.0.0.md),
[acceptance criteria](docs/ACCEPTANCE-CRITERIA.md), the
[decision register](docs/DECISION-REGISTER.md), and the
[V0.0.1 implementation plan](docs/V0.0.1-PLAN.md).
The revised next build is a browser-based hybrid rendering environment. The
complete graphical demonstration spans later milestones and must be approved
before mass asset production or full Creator Studio development.

Before committing, run the relevant checks, update the ledger, inspect
`git status --short`, `git diff --check` and the staged diff, then commit only
the reviewed scope. Keep secrets/exports/downloads ignored. Configure a remote
only when authorized; no remote, push or deployment is assumed. See
[development procedures](docs/DEVELOPMENT.md).

This project has no public redistribution license yet (`UNLICENSED`); asset and
third-party notices have separate provenance requirements.
