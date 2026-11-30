# V0.0.5 review checkpoint

V0.0.5 adds a bounded physical interaction study at `/physical` and delivers the
read-only canonical mechanics audit and early rules integration proposals. It
extends the V004 checkpoint `55d224c079d9d05c1592750978d3f0107d6e6cb4`.
Technical delivery is separate from owner graphical, artistic, gameplay and
hardware acceptance. The ten combined graphical review gates remain pending.

Use [WINDOWS-V0.0.5.md](WINDOWS-V0.0.5.md) for exact build, launch, demonstration,
testing and recovery commands. No database or AI service is needed. This remains
a nonpersistent local demonstration, not actual Serrian Tide gameplay.

## Delivered behavior

- Separate versioned physical definitions: 64 signed 16m chunks and a world
  index, with walkable/excluded areas, surfaces, heights, barriers, footprints,
  ramps, stair treads, floor identities, interior and interaction metadata.
  Replacing artwork does not change these definitions. The schema review is
  recorded in [V0.0.5-SCHEMA-REVIEW.md](V0.0.5-SCHEMA-REVIEW.md).
- Lightweight circle/height movement with bounded substeps, obstacle sliding,
  support elevation, explicit gold demonstration limits and fail-closed missing
  data. Adjacent/corner chunk ownership is checked across the actor's footprint.
- A .96m terrace with a ramp and six stair treads; the actor has an independent
  vertical coordinate and the candidate camera follows its support elevation.
- A local workshop door, blocked/open footprints and occupied-door refusal;
  illustrated interior, cutaway facade, low wall supports and a distinct floor.
  Camera inspection preserves the character's floor and position when its area
  streams out, then restores validated geometry on returning to follow mode.
- Deterministic bounded destination routing through the same physical queries,
  with requested destination, planned path, execution and visible gait separate.
  Keyboard input takes over; empty/negative/decimal coordinate entry is usable.
- Spatial depth bands and alpha-scissor foliage; lit supporting terrain/geometry,
  directional/ambient lighting, contact shadows and one modest unshadowed lantern.
  Reduced quality uses prepared low assets and contact-only shadows.
- Existing male/female bodies, fitted clothing/armor, props, JSON appearance,
  animations, graphical replacement, streaming, recovery and lifecycle retained.
  `/appearance`, `/character`, `/environment` and `/preview` remain available.

[PHYSICAL-WORLD.md](PHYSICAL-WORLD.md) explains algorithms, data ownership,
rendering decisions, immutable revision procedures and extension limits.
The server verifies and serves resources; current local movement and door state
are presentation only. Future gameplay permission and mechanics belong to the
independent authoritative server, including actions proposed by NPCs/GOD/AI.

## Canonical preparation

The [audit](CANONICAL-MECHANICS-AUDIT.md) inspects a separate reference checkout of
the original repository at `d6b0721df0bfa29cd3e91cced1a621f29fc2ef76`. The
[inventory](evidence/v0.0.5/canonical-source-inventory.json) records actual paths,
symbols, source/blob identities and dependencies for 78 source/specification/
schema files and six canonical JSON files. It covers all requested mechanics
areas and distinguishes calculations, database definitions, candidate content,
schemas, UI, services and incomplete/manual behavior.

No original local configuration, credentials or database were accessed, and the
original application/tests were not executed. Nothing was imported or migrated into this application;
the reference is not a runtime dependency. Static source presence does not prove
canon, correctness, deployment or complete playable behavior.

[RULES-INTEGRATION-PLAN.md](RULES-INTEGRATION-PLAN.md) proposes extraction of one
independent TypeScript domain with canonical decisions and parity evidence before
dependent systems. [PROPOSED-DEPENDENCY-ROADMAP.md](PROPOSED-DEPENDENCY-ROADMAP.md)
recommends introducing that work before or alongside authoritative multiplayer,
then delivering complete playable slices. It preserves approved numbering and
V011 intelligent NPCs, V012 AI/hybrid GOD and V013 persistent living worlds.
CAN-001 through CAN-012 remain review decisions; detailed AI subversions remain
provisional. AI stays optional, campaign/viewpoint scoped and server validated.

## Validation and evidence

- Root `npm run validate`:43/43 tests, lint, strict types, generated schema drift
  check and production build passed.
- `npm run godot:check`:37 physical assertions plus both original character
  variants,30 modular files,16 resolved fit plans and seven animated anchors on
  both bodies/qualities passed. Matching Godot4.7.2 Web export passed.
- Final physical suite:25 groups each in Google Chrome, Edge, Firefox and Windows
  Playwright WebKit,100 total. Full legacy cohort:344 groups on the preceding
  compiled build. Final-build old-route launch/focus/teardown:16 checks. No healthy
  console errors. Source/artifact phases are distinguished in the performance report.
- Live HTTP/proxy/server and correlated WebSocket smoke passed. `physical:check`
  reproduced65 JSON artifacts and64 hash-pinned chunks. Runtime dependency audit reported
  zero vulnerabilities at this checkpoint; this is not a future safety guarantee.

The baseline Chrome appearance reproduction passed27 groups before extension.
Reviewed follow-up checks include real blank/negative/decimal form input, WASD
takeover, repeated E handling, distant inspection/floor retention and three
latched data failures inside the workshop. The
[input reproduction](evidence/v0.0.5/input-reproduction.json) preserves the genuine
pre-fix minus/empty coercion defect. Earlier failed test expectations and the
auto-recovery bug are described in the development ledger; failed receipts remain
ignored and are not represented as passes.

[Independent checkout receipt](evidence/v0.0.5/fresh-checkout.json) validates source
commit `4b131fd0675dc59f60ac7306d8d2000d18fa1d90`: fresh `npm ci`,43/43 tests,
lint/types/schema/build, exact physical recipe, native checks, Web export and
zero-vulnerability production audit passed with a clean tracked working tree.
The first install attempt exposed stale0.0.4 internal package references; both
manifests and the lockfile were corrected to0.0.5 before this successful run.
External dependencies and runtime logic were unchanged. No private configuration
or project caches were copied. The pinned external SDK/matching templates were
reused. Fresh build/export is separate from actual browser/GPU and owner proof.

Final validation receipts and measured limitations are recorded in
[PERFORMANCE-V0.0.5.md](PERFORMANCE-V0.0.5.md) and its linked machine-readable
reports. Real screenshots and the short actual browser recording below are
technical demonstration evidence; they do not assert owner artistic acceptance.

| Actual Chrome capture | What is visible |
| --- | --- |
| [Clearing](evidence/v0.0.5/clearing.png) | Existing illustrated scenery, default male traveler and physical supports |
| [Interior](evidence/v0.0.5/interior.png) | Equipped female traveler, open leaf, cutaway and separate floor |
| [Terrace](evidence/v0.0.5/terrace.png) | Raised support, ramp, six stairs and equipped traveler |
| [Reduced quality](evidence/v0.0.5/terrace-low.png) | Same elevation study using low assets and contact-only shadow policy |
| [In front of oak](evidence/v0.0.5/oak-front.png) | Spatial foreground relationship |
| [Behind oak](evidence/v0.0.5/oak-behind.png) | Actual partial foliage occlusion |

These are six unretouched canvas screenshots from the final physical build.
The terrace standard/low pictures are different settled poses, not an isolated
lighting experiment or a matched artistic comparison.

[Actual movement recording](evidence/v0.0.5/physical-world.webm) shows15.2seconds
of real keyboard ramp ascent, stair descent/ascent and ramp return with the
equipped female actor. Recorded support reaches.96m and returns to0 at the same
starting x/z area. [Recording telemetry](evidence/v0.0.5/recording.json) retains
actual positions/gait and saved-file playback/seek checks. Requested24fps/1Mbps is
a recorder setting, not an exact encoded-rate claim. Chrome decoded, played and
sought the saved bytes; decoded frames at3/6/10seconds were visually inspected.
The WebM header has no finite duration. No cuts, speed changes or fabricated
frames were used. [Capture hashes](evidence/v0.0.5/captures.json) identify the set.

Compiled preview services were stopped after evidence capture using exact owned
process identities; ports3100/4100 were released. Start them using the Windows
guide for owner review. No public/home-server deployment occurred.

[Preservation review](evidence/v0.0.5/preservation.json) checked all164 earlier
tracked assets, including42 PNGs and32 GLBs. Content remains unchanged; three
pre-existing Windows text working copies differ only by CRLF and were not
modified/staged. The owner request is byte exact, all64 staged physical chunk
hashes match, and explicit path/secret/link/whitespace checks passed. Only the
bounded final evidence set is included; SDKs, private configuration, exports,
caches, reference checkout and bulk/failed receipts remain excluded.

## Boundaries and known limitations

This is one authored clearing with one initially closed door. It does not solve
overlapping floors, ceilings, arbitrary building interiors, falling, climbing,
foot IK, cloth/prop collision, multiple actors or whole-world navigation. Root
support follows the ramp and snaps over .16m stair treads; feet do not individually
conform to slopes. Outer repeated scenery includes decorative trees; it is not a
fully collidable natural-object library. Navigation can reject distant targets.
Click travel projects to y0; use named/coordinate targets for the terrace study.

The fixed elevated orthographic camera remains a candidate. Cutaways are
immediate, foliage masks are binary, thin edges may shimmer, illustrations retain
baked lighting and the scene has no complete volumetric foliage/lighting model.
See measured startup/frame costs before judging readiness. Windows desktop
Chrome, Edge, Firefox and Playwright WebKit do not establish actual Safari,
iOS/Android, physical touch, 4GB/integrated-GPU or owner hardware acceptance.
Partial memory/object counts do not prove full native/GPU memory reclamation.

No canonical combat/equipment/inventory/progression/movement, accounts/campaign
persistence, production multiplayer, full Creator, mass artwork, AI inference,
Atlas integration, original-application/DB change or deployment was implemented.

## Next reviewed boundary

[V0.0.6-PLAN.md](V0.0.6-PLAN.md) is a recommendation only. Development stops at
V005 and these planning deliverables. V006 and canonical rules implementation
require explicit owner authorization; roadmap adoption alone authorizes neither.
