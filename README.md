# Serrian Tide RPG Maker

**V0.0.7 — graphical polish, performance and technical consolidation.**

Open [the village](http://127.0.0.1:3100/village) after following the
[Windows build and launch guide](docs/WINDOWS-V0.0.7.md). Explore three furnished
buildings, surrounding paths and a raised terrace; change bodies, clothing and
equipment, and compare the original gait with the licensed retargeted animation.
The earlier five previews remain available. The separate
[graphical lab](http://127.0.0.1:3100/consolidation) evaluates expanded streaming
and1/2/4/8/12/13/24 local graphical actors. These are not connected players.
See [the completion report](docs/COMPLETION-V0.0.7.md),
[measured performance](docs/PERFORMANCE-V0.0.7.md),
[the consolidation design](docs/V0.0.7-DESIGN.md),
[provisional quality profiles](docs/QUALITY-PROFILES-V0.0.7.md) and
[graphical review matrix](docs/GRAPHICAL-REVIEW-V0.0.7.md).

The [V007 request](docs/specifications/V0.0.7-REQUEST.md) supersedes the earlier
V006 stop for this milestone only. Stop after this checkpoint and its
[V008 recommendation](docs/V0.0.8-PLAN.md). Owner artistic acceptance remains
pending; V008, canonical mechanics, production multiplayer and deployment are
excluded. [Canonical dependencies](docs/CANONICAL-DEPENDENCIES-V0.0.7.md) and
[home-server preparation](docs/HOME-SERVER-PREPARATION-V0.0.7.md) are plans only.

A browser-first interactive virtual tabletop and RPG creation platform with
fully animated, customizable **3D characters in predominantly 2D illustrated
environments**, supported by lightweight 3D geometry in a 3D coordinate space.
The website is the main application; Godot renders the world. The independent
server validates registered resources and will own authoritative gameplay; this
preview's movement and interactions are local presentation. This repository implements foundation
infrastructure, data-driven embedded environments and reusable rigged characters
with two selectable bodies, removable clothes, armor, hair and visible props.
The physical study adds collision/sliding, ramps/stairs, an interactable doorway,
interior cutaway, spatial foliage depth, lighting and deterministic destination
travel. Canonical play, authentication and campaign persistence remain future work.
The V005 physical/audit checkpoint is preserved at895e963/tagv0.0.5-review.
Artistic, camera, gameplay and hardware acceptance remain pending.

[Architectural Supplement 001](docs/specifications/ARCHITECTURAL-SUPPLEMENT-001.md)
is the approved rendering direction. It supersedes fully modeled environmental
requirements and the prior 32×32 pixel-art standard. Final camera/perspective and
the combined visual pipeline still require a demonstration and owner approval.

[Architectural Supplement 002](docs/specifications/ARCHITECTURAL-SUPPLEMENT-002.md)
adds required future intelligent NPCs (V0.11.0), AI/hybrid GOD (V0.12.0) and
persistent living worlds (V0.13.0). AI use remains optional, campaign-isolated
and subject to authoritative server permissions/mechanics. Earlier prerequisites
are mapped in [the roadmap](docs/MASTER-ROADMAP.md); this is planning only and
adds no AI system to the graphical preview. Both supplements remain in force.

[Architectural Supplement 003](docs/specifications/ARCHITECTURAL-SUPPLEMENT-003.md)
authorizes the V0.0.3/V0.0.4 technical checkpoints and reversible implementation
decisions. It preserves the combined owner graphical approval gate, canon and
standalone application boundaries. The later [V005 request](docs/specifications/V0.0.5-REQUEST.md)
authorizes this physical/audit milestone, with no deployment or canonical mechanics
implementation. Its narrow remote read-only audit permission creates no runtime
dependency on the original Serrian Tide application or database.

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
Village: http://127.0.0.1:3100/village. Launch it from the website.
Try Traveler, Base layers, Armor study and Staff study, then individual colors, slots
and hand/back carry. Export/reconstruct a bounded appearance JSON definition.
These choices create no inventory or stats.
Click Control traveler, use WASD/arrows and Shift or Run mode; Escape releases
keyboard control. Inspect environment pans separately; Follow traveler returns.
The village uses noncanonical1.4/3.2m/s presentation speeds, with ramps/stairs and
furnished interiors. Earlier character/physical previews retain1.8/3.6m/s.
The V0.0.3 movement reference remains at /character; the environment at /environment.
The original V0.0.1 reference study remains at /preview.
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

Generated `apps/web/next-env.d.ts` is intentionally ignored: Next generates
different development/production type references. `npm run typecheck` still runs
`next typegen && tsc --noEmit`, with both route-type directories included; builds
retain strict TypeScript validation. No manual editing of generated references.

## Environmental study

Thirteen original test assets supply grass/dirt/stone/sand, vegetation, natural
objects, two buildings and decorations. Generic definitions and chunk placement
data drive rendering; asset IDs are not compiled into the renderer. World-space
mirrored/offset sampling avoids raw opposite-edge jumps and blends terrain across
chunk boundaries. Fixed elevated camera, panning, zoom and prepared 1024/384px
quality files demonstrate the current direction, pending owner visual approval.

The default 16m experiment indexes 64 chunks over a 128×128m study area. Only the
nearby 25 are initially active; unchanged chunk nodes and decoded textures are
reused. Scene changes commit only after their candidate resources validate; failed
reloads retain the previous view. The data model supports signed coordinates and
expanded indexes/bounds, not an implemented production world database/editor.

```powershell
npm.cmd run environment:check
npm.cmd run environment:prepare -- .local/new-asset-definition.json
npm.cmd run environment:register -- .local/packages/your-prepared-package.json
npm.cmd run environment:scene -- .local/new-chunk-revision.json
```

The last three commands are the trusted development-side workflow, after creating
the described inputs/provenance. They are not website upload endpoints. Click
**Reload environment**; no application/export/server rebuild. Use the
[Windows testing and registration guide](docs/WINDOWS-V0.0.2.md),
[completion report](docs/COMPLETION-V0.0.2.md) and
[browser measurements](docs/PERFORMANCE-V0.0.2.md).

## Modular appearance study

Separate body, clothing, armor, hair and props use one live skeleton/player.
Declared coverage restores the inner layers when items are removed. Invalid later
loads retain the last complete look; initial failures offer explicit retry.
Models and palettes update independently of app/export code through registered
read-only content. Only one compatible body/rest profile is implemented.

```powershell
npm.cmd run appearance:check
# Optional pinned Blender/MPFB authoring; writes ignored review output only:
npm.cmd run character:tools
npm.cmd run appearance:build
```

The [appearance pipeline](docs/APPEARANCE-PIPELINE.md) records source licensing,
immutable registration, coverage/sockets, cache limits and current fit/grip limits.
The [Windows guide](docs/WINDOWS-V0.0.4.md) includes the safe revision demonstration,
exact owner tests and sequential four-browser commands. Both base and modular
model transport contain compatible rig/clips; live garments share the base rig.
No canonical equipment rules or saved character record is created.

## Components

| Path | Responsibility |
| --- | --- |
| `apps/web` | Next.js / React / TypeScript primary application shell |
| `apps/server` | Independent Node/TypeScript service; liveness, validated read-only artwork/world/chunks and bounded WS probe |
| `apps/godot` | Godot Standard / GDScript / Compatibility hybrid scenes, terrain/instances/chunks, camera/input, resource ownership and bridge/WS proof |
| `packages/contracts` | Strict schemas/types/JSON Schema/fixtures; GLB1/preview PNG2, environment3, character4 and appearance5, provenance, world/chunk and bridge contracts |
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

The preserved /preview Green/Autumn controls choose a test revision locally; its Texture quality reduces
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

Review [V0.0.6 completion evidence](docs/COMPLETION-V0.0.6.md),
[Windows launch and owner tests](docs/WINDOWS-V0.0.6.md),
[physical world architecture](docs/PHYSICAL-WORLD.md),
[modular appearance pipeline](docs/APPEARANCE-PIPELINE.md),
[browser performance](docs/PERFORMANCE-V0.0.6.md),
[canonical source audit](docs/CANONICAL-MECHANICS-AUDIT.md),
[rules integration proposal](docs/RULES-INTEGRATION-PLAN.md),
[proposed dependency roadmap](docs/PROPOSED-DEPENDENCY-ROADMAP.md),
[acceptance criteria](docs/ACCEPTANCE-CRITERIA.md), the
[decision register](docs/DECISION-REGISTER.md), and the
[provisional V0.0.7 plan](docs/V0.0.7-PLAN.md).
V0.0.6 extends the preserved browser hybrid foundation. The complete
graphical demonstration spans later milestones and must be approved
before mass asset production or full Creator Studio development.

Before committing, run the relevant checks, update the ledger, inspect
`git status --short`, `git diff --check` and the staged diff, then commit only
the reviewed scope. Keep secrets/exports/downloads ignored. Configure a remote
only when authorized. Supplement 003 explicitly authorizes these checkpoint pushes
to the established repository; public deployment remains excluded. See
[development procedures](docs/DEVELOPMENT.md).

This project has no public redistribution license yet (`UNLICENSED`); asset and
third-party notices have separate provenance requirements.
