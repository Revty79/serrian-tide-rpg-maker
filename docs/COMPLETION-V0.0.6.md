# V0.0.6 completion and owner review

V006 assembles a bounded explorable village and replaces the village's temporary
procedural gait with a reproducible licensed authored-animation retarget.
The [explicit request](specifications/V0.0.6-REQUEST.md) authorizes this checkpoint
from V005 checkpoint 895e963 / tag v0.0.5-review. It supersedes the earlier stop only for V006.
All ten graphical owner gates remain **Pending**; the owner decides whether the
new motion, art, camera, equipment and experience are acceptable.

## Implemented result

The website now opens `/village`, with the prior five previews retained. The
noncanonical village includes a well/plaza, three distinct enterable furnished
structures, four solid cottages, woodland, 18 illustrated road segments, fences,
vegetation and a 0.96 m terrace with a ramp/six stairs. Independent world registries
and 64 graphical/64 physical signed 16 m chunks preserve bounded streaming. Example
dimensions are data, not limits on future worlds. Routes, collision, doors,
cutaways and furniture use the established physical foundation; an actor stopped
against a solid can resume destination routing from its actual safe position.

Two existing fitted bodies, modular clothes/armor/hair/colors and sword/staff/
shield remain available, including strict JSON look reconstruction. Six carry
modes use actual right/left sockets; a back-carried right prop frees that hand.
Selectable 0/1/3 deterministic background travelers mirror the validated wardrobe
and have separate real rigs/players/controllers with shared immutable resources.
They walk designated paths or pause, and freeze when support is unavailable.
They have no persistent identity, AI, dialogue or actor-actor collision.

The free Quaternius Standard CC0 animation source provides authored Idle/Walk/Jog
and two adapted upper-body carry references, retargeted onto the unchanged 53-bone
profile. Root motion is stripped. Actual local presentation speed drives cadence;
bounded pose blending, lean and pelvis clearance support starting, stopping and
turning. A measured 12.260 degree upper-body rest-offset correction removes excess
retarget hunch while preserving exact root/pelvis/leg tracks. It is a candidate
visual improvement, not owner production acceptance. There are no separately
authored start/stop/turn clips or individual slope/stair foot IK.

The [animation report](ANIMATION-V0.0.6.md),
[pipeline](ANIMATION-PIPELINE.md),
[license/source inventory](../assets/licenses/ANIMATION-001.md) and
[village inventory](VILLAGE-INVENTORY.md) record preparation, rights, immutable
identities, limits and reproduction. Only three additional original test cutouts
were created. The [preservation receipt](evidence/v0.0.6/preservation.json) checks
all 229 baseline assets: 226 working files are byte-exact and three pre-existing
text copies differ only by CRLF; canonical Git bytes and all earlier PNGs/GLBs
remain unchanged. The request was copied byte-for-byte.

## Validation and evidence

Source validation covers lint, strict types, 49 JS tests, portable-schema drift
and the production Next/server/shared builds. Native validation covers preserved
37 physical checks and modular model imports, 68 village assertions and 17,353
animation assertions over 6,480 actual posed samples plus 480 matched carry-pose samples across both bodies/qualities,
six carry modes and three gaits. Native evidence includes real serialized
furniture, world-scoped queries, independent doors/floors, contact-route recovery,
grounding, actual skeleton posture and unchanged rest bindings. Legacy pose
parity is specifically Walk phase 0.35 across 53 bones/four body-quality variants;
it is not an exhaustive claim about every original clip/time.

The recorded feature suites passed 516 groups: village 72, physical 100, appearance 108, character 88, environment 88, preview 60 across four engines. Final Village B passed 18 per engine; the full earlier-route A suites passed 25 physical / 27 appearance / 22 character / 22 environment / 15 original-preview groups per engine. Final B also passed 20 older-route complete-launch/focus/teardown groups. Separate fingerprints distinguish A/B; the Village carry adapter, native checker and native lifecycle validation changed before re-export, with no claim that all 516 feature groups used one unchanged build. Healthy-run errors were zero; injected faults are separate. Counts are feature groups, not every internal assertion.

The [performance report](PERFORMANCE-V0.0.6.md) and
[measurement receipt](evidence/v0.0.6/measurements.json) identify browser versions,
artifact fingerprints, startup/frame/resource/partial-memory observations,
actor allocations and healthy versus intentionally injected errors. The
[fresh-checkout receipt](evidence/v0.0.6/fresh-checkout.json) records independent
installation/build/native/export/asset validation from tracked files; no private
configuration or project cache is copied. CI also verifies village reproduction
and animation source/rig/provenance alongside normal validation/audit.

Actual screenshots are indexed with dimensions, hashes and captions in
[captures.json](evidence/v0.0.6/captures.json). Review the
[original gait](evidence/v0.0.6/gait-original.webm),
[improved gait](evidence/v0.0.6/gait-improved.webm) and
[village exploration](evidence/v0.0.6/village-exploration.webm), with
[recording and playback details](evidence/v0.0.6/recordings.json).
The matched original/improved gait clips
use the same village, rig, wardrobe changes, input sequence, speed, camera and
quality. Pose phases, frame scheduling and asynchronous swaps remain actual
observations. The exploration recording demonstrates equipped movement,
background travelers, the three interiors, elevation and quality changes.
Saved WebM bytes are reloaded, played, sought and decoded for inspection. These
are actual Godot Web canvas captures, with no fabricated or speed-edited frames.
Allocated four-traveler measurements do not assert that every traveler is visible
in every crop; camera culling and hidden off-support actors are distinguished.

## Corrected failures and remaining limits

| Development finding | Correction and evidence |
| --- | --- |
| Actual JSON furniture yaw parsed as float, rejected by integer membership; null child caused a Web/WASM failure | Finite exact0/90 validation, actual JSON/round-trip checks and transactional node staging/null failure guard; actual final Web scenes rerun |
| Attached props displayed but carry overlay read absent mainHand/offHand fields | Shared adapter reads registered right/left and respects back carry; native serialized cases and actual six-mode browser checks |
| A right-hand staff unintentionally increased left shield-arm upperarm weighting | Side-specific carry weighting and matched-phase/blend regression on both bodies/qualities; final Village B plus older-route launches have separate fingerprints from full legacy A |
| Source/target torso rest transfer amplified forward lean | Bounded constant compensation; independent source/target math, actual skeleton posture and exact reproduction; residual up to 4.30 degrees remains |
| Safe cottage-contact origin rounded into blocked grid cell, causing route exhaustion | Final connection uses actual validated origin with segment checks and unchanged expansion/waypoint caps; native contact regression and browser return journey |
| Hidden measurements control and stale post-release metrics caused two test failures | Harness opens the panel and polls actual idle; failed receipts are diagnostic, not passes |
| Instantiating a full Web preview inside a native helper produced an intermittent shutdown access violation | Test the real shared pure carry adapter against serialized appearance instead; final complete native suite must exit successfully |
| Forced native engine exit with a live village scene intermittently returned0xC0000005 | Explicit native lifecycle loads/processes/disposes/verifies root balance before engine exit; six repeated checked runs passed. Direct early-exit behavior and exact engine-level cause remain a documented toolchain limitation |

Source/native/schema successes do not prove artistic quality. Remaining issues
include residual foot sliding/roll, slope/stair foot placement, coarse grip/carry
adaptation, immediate facade cutaway, binary-alpha foliage edges, repeated terrain
motifs, baked illustration lighting versus procedural furniture, outdoor-bright
interiors and unsettled relative scale. The final village terrace reuses the
illustrated stone instead of the conspicuous procedural hatch. Furniture remains
a bounded study rather than finished interior art. Route search is local/loaded,
can reject long/complex requests and can spike CPU; use staged routes/keyboard
travel. No overlapping-floor, falling/climbing or full building editor is claimed.

Windows desktop Chrome/Edge/Firefox/WebKit evidence does not establish actual
Safari/macOS/iOS, Android/physical native touch, approximately 4 GB/integrated-GPU
hardware or total native/GPU memory reclamation. Startup and frame limitations
remain in the performance report. The [graphical matrix](GRAPHICAL-REVIEW-V0.0.6.md)
keeps all ten owner gates Pending.

## Canonical and next-build boundary

[Canonical dependencies](CANONICAL-DEPENDENCIES-V0.0.6.md) review CAN-001–012 and
recommend a separately authorized independent TypeScript rules foundation before
dependent gameplay multiplayer/Creator work. Existing audited source revisions
remain pinned; no new original-application/local-config/database access or
runtime dependency was introduced. No contradictions or absent canon are
resolved by graphical dimensions, speeds, poses, slots or route availability.

No actual character creation, attributes, inventory/equipment eligibility,
damage/protection, initiative, skills, magic, progression, accounts, persistent
campaigns, production multiplayer, AI inference, Atlas, full Creator, mass assets
or deployment is implemented. AI V011/V012/V013 planning remains optional,
campaign-isolated and server-authoritative; detailed implementation subversions
remain provisional. Human-led campaigns must remain playable without AI.

Use [the exact Windows guide](WINDOWS-V0.0.6.md) for launch/review and explicit
failure recovery. [V0.0.7-PLAN.md](V0.0.7-PLAN.md) is a recommendation only.
Stop after V006 Git delivery, before V007 or canonical implementation.

## Independent checkout checkpoint

Source commit `79d42289c2df54900bb585eceb4fb2ab1509ccd2` passed the independent
detached-checkout installation, complete 49-test validation/build, native checks,
Web export, exact 130-artifact village reproduction, animation registration/rig
check and production audit with zero vulnerabilities. The worktree remained
clean. No private configuration, dependencies or project caches were copied;
only the pinned Godot SDK and matching global templates were reused. This proves
reproduction from tracked source, separately from the timed A/B browser builds.

The final receipt commit changes this report, the ledger and
`evidence/v0.0.6/fresh-checkout.json` only. The annotated `v0.0.6-review` tag
identifies that review checkpoint; the runtime and media remain those of the
validated source commit. Earlier review tags are preserved. Preview services are
stopped after evidence collection; use the Windows guide to start a local review.
