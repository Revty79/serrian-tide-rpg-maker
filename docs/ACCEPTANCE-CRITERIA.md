# Acceptance criteria

V0.0.0 is implemented and ready for owner review. Evidence is dated 2026-11-29;
technical checks do not replace owner acceptance. See COMPLETION-V0.0.0.md and
DEVELOPMENT-LEDGER.md for actual results and limits.

| Owner criterion | Evidence / result | Status |
| --- | --- | --- |
| Independent project structure exists | New Git root at `D:\serrian-tide-rpg-maker`; separate app/package/asset/infra/docs trees | Passed |
| Website and server dev processes start | `npm run dev`; website 3100 and server 4100; live HTTP/proxy/WS smoke | Passed |
| Minimal Godot project opens | Exact Standard 4.7.2 engine; headless editor import and scene run print readiness | Passed headless; GPU/editor UI and browser rendering unverified |
| Development DB config isolated | Dedicated Compose project/volume/role/db/loopback port, generated local credentials; target rejection tests | Passed configuration and guard tests; no live DB available |
| Shared contracts and communication boundaries documented | Strict source schemas, generated JSON Schema, fixtures, protocol/architecture docs | Passed |
| Build/validation commands documented and exercised where supported | Lint, strict types, 10 behavioral tests, schema drift, JS production builds, dev smoke and Godot check | Passed supported checks |
| Existing Serrian Tide app unmodified | Only new repository paths used; no linked repo, foreign environment, DB target or copied implementation | Passed scope inspection; no foreign repo audit required |
| Architecture decisions and risks recorded | Numbered register and explicit technical/security/hardware/canon limits | Passed |
| Reproducible V0.0.1 plan ready for review | Prerequisites, ordered work packages, acceptance matrix, scope and stop condition | Passed document; implementation not started |

## Explicit unverified or pending outcomes

- Docker/Compose execution, PostgreSQL SQL/repeat migration/restore and container
  builds: unavailable on this workstation. `db:check` confirmed no running target;
  no migration was attempted or claimed.
- Matching Godot templates are pinned but not installed; browser export, JS bridge,
  Godot WebSocketPeer interoperability and actual browser 3D rendering are not
  implemented/proven in V0.0.0.
- Website browser review is separate from Godot browser proof. No Firefox/Safari,
  desktop GPU/hardware, 4 GB RAM, modular-character or 13-participant capacity pass.
  Mobile full-page screenshot artifacts were invalid; 390px DOM checks are
  recorded separately from complete mobile visual/device acceptance.
- Owner foundation/visual/canonical acceptance, remote repository/push/CI and
  deployment are pending or outside scope.

V0.0.1 acceptance criteria are proposed in V0.0.1-PLAN.md. Owner approval of the
foundation must be explicit; these tables do not authorize the next version.
