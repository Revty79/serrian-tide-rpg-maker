# Serrian Tide RPG Maker contributor instructions

## Authorized boundary

- V0.0.0 foundation only. Stop for owner review before implementing V0.0.1.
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
- Only database operator scripts may use PostgreSQL in V0.0.0. The server and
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
- Do not commit secrets, generated exports, downloads, DB volumes, screenshots,
  node_modules or .godot caches. Track Godot .gd.uid files.
- Keep commits scoped, inspect staged files and diff, and record limitations.
- No mass asset generation. Record provenance before adding external content.

## Commands

See README.md for setup, separate dev processes, validation, database operations,
Godot tooling and the checkpoint procedure. Additional workflow specifics live in
docs/DEVELOPMENT.md, docs/DATABASE.md and docs/BROWSER-EXPORT.md.
