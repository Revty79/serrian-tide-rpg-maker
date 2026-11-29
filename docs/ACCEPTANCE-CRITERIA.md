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
| Architectural Supplement 001 incorporated | Current vision/architecture, exact early roadmap, asset/catalog standards, decisions, risks and next plan revised; original request and compatible runtime preserved | Documentation adopted; hybrid implementation and visual acceptance pending |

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

## First graphical acceptance demonstration — all pending

The owner approved the hybrid direction through Supplement 001. This is not
approval of a final camera, demonstrated visuals, V0.0.1 implementation, mass
asset production or full Creator Studio. The combined demonstration must satisfy
every item below and receive a recorded owner decision before mass production or
full Creator Studio development. Bounded licensed/original pipeline-test assets
remain the planned approach until then.

| # | Required demonstration | Evidence to present / planned dependency | Current status |
| --- | --- | --- | --- |
| 1 | Detailed illustrated environment inside the website | Real Godot Web embed with detailed environmental art; V0.0.1 integration, V0.0.2 detail and V0.0.6 assembly | Pending |
| 2 | Fully animated 3D character in that environment | Visible rigged character and reusable animation in the same hybrid scene; V0.0.3 | Pending |
| 3 | Natural character movement | Recorded/reproducible motion and ground contact in the illustrated world; no invented canonical movement rules; V0.0.3 | Pending |
| 4 | Clothing, armor and weapon swapping | Live independent swaps on a rigged base body with fit/coverage/attachment evidence; V0.0.4 | Pending |
| 5 | Consistent character/environmental perspective | Agreed image/model view through the allowed zoom/orientation range; owner approval of final camera specification after visual demonstration | Pending |
| 6 | Natural depth and occlusion behind environmental objects | Characters behind buildings/vegetation with coherent transparency/depth; V0.0.5 | Pending |
| 7 | Functional collision and navigation | Reviewed physical footprints/geometry plus usable routes, stairs/elevation and applicable transitions; V0.0.5 | Pending |
| 8 | Adjustable camera zoom | Visible working zoom without losing art/model alignment; candidate in V0.0.1, final owner-approved camera | Pending |
| 9 | Adjustable graphics quality | Demonstrated quality variants/settings preserving physical placement/state; V0.0.7 consolidation | Pending |
| 10 | Measured browser performance | Named hardware/OS/browser, scene/asset/quality identities, download/startup/frame-time/memory results and multiple simultaneous animated characters; incremental checks, V0.0.7 consolidation | Pending |

No successful headless import, website-only screenshot, primitive scene or partial
milestone passes this combined gate. Record actual browser/device limits, failed
evidence and owner decisions. Approximate 4 GB/integrated-GPU support remains an
aspirational measurement target; it has not been achieved by this supplement.
