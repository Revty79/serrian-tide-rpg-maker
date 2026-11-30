# Serrian Tide RPG Maker contributor instructions

## Authorized boundary

- The later docs/specifications/V0.0.7-REQUEST.md authorizes unattended V007
  from completed/pushed V006 e6aa8c3 / v0.0.6-review. Reproduce its baseline,
  optimize startup/rendering/streaming and refine existing graphics/animation,
  controlled 1/2/4/8/12/13/24 graphical actors, quality profiles, browser and
  bounded extended-session evidence. Preserve old assets and preview coverage.
  Deliver canonical dependency, V008, multiplayer and home-server plans only.
  Stop after validated/documented/committed/pushed V007. No V008, actual canon,
  production multiplayer, persistence, AI inference, mass assets/full Creator,
  Atlas, original-app changes, home-server access or deployment. All ten owner
  gates remain Pending unless the owner explicitly accepts them.

- The later docs/specifications/V0.0.6-REQUEST.md authorizes unattended V006
  after the completed/pushed V005 checkpoint895e963. It supersedes the earlier
  stop only for a bounded explorable village, substantially improved natural
  animation/equipment presentation, browser evidence and integration planning.
  Preserve earlier previews/assets; use only clear free rights without purchases.
  Stop after V006 and its recommended V007 plan. No V007, canonical mechanics,
  full Creator/mass assets, persistent NPC/AI, original-app/DB changes or deployment.
  Owner rejected the earlier procedural gait as production animation; technical
  passes do not grant artistic/gameplay/camera/hardware acceptance.

- The later docs/specifications/V0.0.5-REQUEST.md explicitly authorizes V0.0.5
  from baseline55d224c: physical graphical interaction and a read-only canonical
  mechanics audit, rules integration proposal and proposed dependency roadmap.
  Independently implement, validate, document and commit/push this milestone.
  Stop after V0.0.5 and its recommended V0.0.6 plan. No V0.0.6 or canonical rules
  implementation/migration is authorized. Presentation collision/navigation,
  door state and demonstration dimensions/speeds confer no gameplay permission.
- Supplement 003 (docs/specifications/ARCHITECTURAL-SUPPLEMENT-003.md) authorized
  unattended progression through V0.0.3 and queued V0.0.4 without intermediate
  owner approval. V0.0.3 is completed/tagged at735a841; preserve that checkpoint.
  Reproduce applicable regressions, implement the bounded modular appearance and
  equipment foundation in docs/V0.0.4-PLAN.md, validate, document and commit/push.
  The later docs/specifications/V0.0.4-REQUEST.md is included: demonstrate adult
  male/female fits, body replacement, strict JSON reconstruction and main/off-hand,
  head/back/waist/shoulder attachment standards before the V0.0.4 checkpoint.
  Make reversible technical/asset decisions independently and record rationale,
  alternatives and implications. Owner art/gameplay acceptance remains pending.
  That earlier V0.0.4 stop is superseded only by the later V0.0.5 request above.
  No deployment, mass assets/full creator, canonical equipment/inventory/stats,
  progression, persistence, production multiplayer, AI inference or foreign app/DB.
  Dimensions/coverage/visual compatibility never establish reach/protection/eligibility.
- Architectural Supplement 002 authorizes AI roadmap/architecture planning only:
  V0.11.0 intelligent NPCs, V0.12.0 AI/hybrid GOD and V0.13.0 persistent living
  worlds. Introduce prerequisites in earlier reviewed milestones; detailed AI
  subversions stay provisional. Do not implement AI during graphical milestones.
- Architectural Supplement 001 is the current owner-approved visual direction:
  fully animated customizable 3D characters in predominantly 2D illustrated
  environments with lightweight 3D support, within a 3D coordinate space. It
  supersedes fully modeled environment requirements and the prior 32×32 pixel-art
  standard. Preserve compatible foundation work; do not restart components.
- Work only in this independent repository. V0.0.5 permits read-only inspection
  of Revty79/serrian-tide-website through separate remote/reference Git access
  for the audit only. Pin the source revision. Do not execute that application,
  read its local credentials/configuration, modify its files/branches/database/
  deployments or create a runtime dependency on it. Do not invent absent canon.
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
  asset3, character4 and appearance5 are implemented bounded subsets, not the final unified production catalog;
  only the recorded 53-bone humanoid profile is supported. Hash-referenced JSON
  must retain LF bytes across checkouts; preserve the existing .gitattributes.
- Appearance is independent of mechanical progression. Support rigged base bodies
  and removable/layered equipment without invented character-class restrictions.
- A fixed/restricted elevated camera with zoom is a recommendation, not a final
  specification. Do not assume free rotation or finalize projection/occlusion.
- Only database operator scripts may use PostgreSQL through V0.0.7. The server and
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
  node_modules or .godot caches. The graphical deliveries request browser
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
