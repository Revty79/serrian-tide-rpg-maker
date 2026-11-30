# Serrian Tide RPG Maker contributor instructions

## Authorized boundary

- V0.0.3 is authorized by docs/specifications/V0.0.3-REQUEST.md from reviewed
  baseline 29254789726c77f14be964b1f0557e849b6ce069. Reproduce applicable earlier
  checks first; preserve V0.0.1/V0.0.2 and Supplements 001/002. Deliver one rigged
  humanoid, reusable idle/walk/run, bounded local presentation movement, following
  camera and runtime character resources. Commit/push the completed checkpoint;
  stop before V0.0.4. No deployment, full customization/equipment/editor,
  canonical mechanics, persistent gameplay, production multiplayer or AI inference.
- Architectural Supplement 002 authorizes AI roadmap/architecture planning only:
  V0.11.0 intelligent NPCs, V0.12.0 AI/hybrid GOD and V0.13.0 persistent living
  worlds. Introduce prerequisites in earlier reviewed milestones; detailed AI
  subversions stay provisional. Do not implement AI during graphical milestones.
- Architectural Supplement 001 is the current owner-approved visual direction:
  fully animated customizable 3D characters in predominantly 2D illustrated
  environments with lightweight 3D support, within a 3D coordinate space. It
  supersedes fully modeled environment requirements and the prior 32×32 pixel-art
  standard. Preserve compatible foundation work; do not restart components.
- Work only in this independent repository. Never read credentials from, import,
  modify, link to, or use the database of the existing Serrian Tide website.
- No Atlas integration and no experimental 2D prototype as a foundation.
- Canon and mechanics require separately reviewed specifications/packages. Do not
  invent rules, classes, statistics, races, combat, movement rules or progression.
- No deployment, remote repository creation, production access or database reset
  is implied by a local development task.

## Architecture

- Website: primary user-facing application. Godot: rendering/input/animation/camera.
- Game server: future sole authority for rules, permissions and campaign state.
- Shared contracts define messages and portable content, never client authority.
- AI is optional for campaign play and uses the authoritative server's validated
  command/permission interfaces; no direct DB writes, mechanics bypass or
  unrestricted knowledge. Isolate NPC memory/AI GOD knowledge by campaign instance
  and viewpoint; preserve facts, beliefs, rumors and secret-disclosure distinctions.
  Plan independent local/cloud providers, deterministic routine behavior,
  configurable limits/privacy/audit/failure and usable human-led play without AI.
- Design one catalog for PNG/WebP artwork, GLB/glTF models, animations, materials,
  textures and collision/navigation support. GLB1, preview PNG2 and environmental
  asset3 and character4 are implemented bounded subsets, not the final unified production catalog;
  only the recorded 53-bone humanoid profile is supported. Hash-referenced JSON
  must retain LF bytes across checkouts; preserve the existing .gitattributes.
- Appearance is independent of mechanical progression. Support rigged base bodies
  and removable/layered equipment without invented character-class restrictions.
- A fixed/restricted elevated camera with zoom is a recommendation, not a final
  specification. Do not assume free rotation or finalize projection/occlusion.
- Only database operator scripts may use PostgreSQL through V0.0.3. The server and
  website have no database dependency or connection string.
- Godot Standard 4.7.2 stable and exactly matching 4.7.2.stable export templates.
  Compatibility renderer, GDScript, single-thread Web preset. No .NET builds.
- Pin direct dependencies exactly; commit package-lock.json; use npm ci.
- Use local framework documentation in node_modules/next/dist/docs when available
  before changing framework APIs; verify upstream compatibility when upgrading.

## Changes and evidence

- Keep the numbered decision register, development ledger, roadmap and acceptance
  criteria current. Distinguish a proposal from an accepted default and live proof
  from configuration, headless checks, or human acceptance.
- Run `npm run validate`. Run `npm run godot:check` for Godot changes. Use the
  smoke command while both dev processes are running for transport changes.
- Never claim headless import proves GPU rendering, browser export, performance,
  owner approval, remote CI, database migrations or physical-device support.
- Run database commands only against the guarded dedicated local target. Never
  weaken the target guard just to make a check pass. Applied SQL is immutable.
- Do not commit secrets, generated exports, downloads, DB volumes, bulk screenshots,
  node_modules or .godot caches. The V0.0.1/V0.0.2/V0.0.3 deliveries request browser
  screenshots/short gameplay recording: keep only small reviewed report sets in docs/evidence/v0.0.x;
  bulk/failure/temporary evidence stays ignored in .local. Track Godot .gd.uid files.
- Keep commits scoped, inspect staged files and diff, and record limitations.
- No mass asset generation. Record provenance before adding external content.
- Owner visual approval of the full graphical demonstration is required before
  mass asset production or full Creator Studio development. Roadmap numbering
  alone authorizes no implementation. See docs/ACCEPTANCE-CRITERIA.md.

## Commands

See README.md for setup, separate dev processes, validation, database operations,
Godot tooling and the checkpoint procedure. Additional workflow specifics live in
docs/DEVELOPMENT.md, docs/DATABASE.md and docs/BROWSER-EXPORT.md.
