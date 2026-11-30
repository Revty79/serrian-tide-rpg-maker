# V0.0.7 animation refinement candidate

Owner artistic, grip and gameplay acceptance remains **Pending**. This bounded
candidate adjusts the shield carry frame within the existing authored animation
adapter. It introduces no new motion clips, mechanical behavior or asset source.

## Observed problem and selected scope

The V0.0.6 close side views show a shield that reads as an edge near the shoulder
and face contour. Their recorded telemetry is idle, with speed zero; these are
not walking measurements. The staff visibly meets the right hand. The saved gait
frames show the authored movement candidate, but isolated frames cannot establish
foot sliding, contact quality or a synchronized stride improvement.

The shield uses the left portion of `Sword_Idle` at 25 percent of its duration.
The rigid prop's immutable hand socket was calibrated for the earlier procedural
Idle. Combining those independently prepared frames leaves the shield plane
tilted about 45 degrees away from vertical. The selected refinement changes only
the occupied left wrist's carry orientation. A new gait or contact correction is
not justified by these observations. No mass animation work is introduced.

## Derivation from the registered prop

The registered shield mesh bounds are 0.470 by 0.600 by 0.035 metres in glTF
X/Y/Z. Its thinnest axis, Z, is the plane normal; its long axis is Y. The mesh
node has an identity local transform. Both quality variants retain that geometry.
Let `S` be the registered hand-socket rotation, `H` the skeleton's global hand
rest rotation and `M` the mesh-node rotation. Its model-to-hand frame is:

```text
F = S * inverse(H) * M
D = F * rotation_about_model_X(+45 degrees) * inverse(F)
D.xyzw = [-0.1370503478, -0.0520833405, -0.3534842814, 0.9238795325]
refined_hand = existing_carry_hand * slerp(identity, D, 0.95 * carry_blend)
```

The existing hand weight bounds the additive wrist rotation to 42.75 degrees.
It is blended with the existing carry amount. The hand origin, forearm, upperarm,
right-hand pose, legs, actor coordinates, physical dimensions and clip cadence
remain unchanged. Attached left fingers follow the wrist. The rigid shield's
centre and vertices rotate about that unchanged hand origin; they are not fixed
in world space. This is a profile/prop-specific provisional carry calibration,
not a general retargeter, hand IK solver or canonical shield rule.

Published animation JSON, source subsets, licenses, manifests, rests, inverse
binds, body/garment/prop GLBs and sockets remain unchanged. A new asset revision
is unnecessary for this runtime overlay. Future changes to a published asset
must still use a new immutable revision and reviewed provenance.

## Predicted and actual evidence

An independent Python standard-library quaternion/FK calculation read the
registered JSON and actual GLB geometry without running Godot or Blender. Across
all 143 nonduplicate movement samples, at full carry blend, it predicted:

| Gait | Samples | V006 plane tilt mean / maximum | Refined plane tilt mean / maximum |
| --- | ---: | ---: | ---: |
| Idle | 75 | 46.772 / 48.165 degrees | 4.516 / 6.104 degrees |
| Walk | 40 | 44.935 / 55.163 degrees | 5.699 / 13.993 degrees |
| Run | 28 | 44.338 / 53.161 degrees | 7.386 / 11.684 degrees |

These are orientation predictions, not browser observations or acceptance.
Local hand rotation relative to its rest becomes about 44 degrees, versus about
10 degrees before; that numerical change is not anatomical or grip validation.

The expanded native checker derives the normal from the actual imported shield
mesh and combines its registered socket, actual skeleton rest and mesh transform.
It independently conjugates the model-axis rotation rather than reading the
adapter's correction quaternion. It compared the prediction with actual native
poses at every movement sample, checked partial carry blends, preserved
unoccupied/other-side/leg poses and retained all prior V006 validation coverage.
Separate counters distinguish the existing 480 matched carry samples from the
new refinement samples and the 6,480 stepped poses.

The targeted native check passed **23,533 assertions**: the prior 17,353 checks
plus 6,180 new refinement assertions. Across four body/quality fits it exercised
6,480 stepped poses, the existing 480 matched carry samples and 2,080 additional
matched refinement samples. Each fit contributes 1,545 new assertions and 520
refinement samples: 286 full-blend samples, 180 partial-blend samples and 54
unoccupied-side samples. Original embedded Walk pose parity at phase 0.35 remains
checked against an independently imported original animator in all four fits.

Actual native plane angles were identical across those four compatible fits:

| Gait | Actual V006 tilt mean / maximum | Actual refined tilt mean / maximum |
| --- | ---: | ---: |
| Idle | 46.772 / 48.165 degrees | 4.516 / 6.104 degrees |
| Walk | 44.934 / 55.163 degrees | 5.699 / 13.993 degrees |
| Run | 44.338 / 53.161 degrees | 7.386 / 11.684 degrees |

Every native value differs from the independent prediction table by less than
0.001 degree. Native tests also confirm the additive rotation bound, unchanged
hand origin and other local joints, unchanged unaffected global transforms,
distinct right-hand carry poses and exact unoccupied-side poses. Estimated sole
landmarks retain the prior range of approximately -0.0000005 to 0.288174 metres;
these tolerances and flight heights are not new foot-contact improvements.

Reproduce the native check after the normal project import:

```powershell
& .tools\godot\Godot_v4.7.2-stable_win64_console.exe --headless --path apps/godot --script res://scripts/village-animation-check.gd -- D:/serrian-tide-rpg-maker/assets
```

Receipts are retained in ignored `.local/v007-animation-diagnostic-003.log` and
the animation section of `.local/v007-candidate-native-003.log`. The earlier
`.local/v007-candidate-native-002.log` failed the new aggregate joint-invariance
comparison. That comparison used a raw quaternion dot product; the corrected
comparison normalizes both quaternions before measuring rotation agreement,
matching the established comparison helper. The runtime adapter was unchanged
between those runs, and position/global-transform tolerances were not relaxed.
The earlier aggregate failure did not record individual raw components, so it
does not establish the exact offending bone or floating-point length error.
It is retained as failed validation, rather than counted as a passing run.

The earlier D browser stills were reviewed directly:
`.local/evidence/v0.0.7/media-D/carry-before-idle.png`,
`carry-refined-idle.png`, `female-before-side.png`, `female-refined-side.png`
and `female-sword-shield.png`. Their paired JSON receipts record standard
quality, camera zoom 8, zero speed and the same authored `v006_r1/Idle` clip.
The comparison changes the narrow carry-refinement toggle; it does not substitute
the older procedural gait.

These are matched settings, not identical frames. The male captures record Idle
times 1.40 and 1.55 seconds and slightly different positions, about 0.107 metres
apart, with the same yaw. The female staff/shield captures retain position and
yaw but record times 1.216667 and 0.20 seconds. The female sword/shield view is
another pose, at 2.233333 seconds. Asynchronous phase differences remain part of
the evidence; screenshot pixels are not used to infer the numerical angle change.

The refined shield reads as a more vertical guard in these views. Its outline
and orientation change visibly while it remains on the left-arm attachment.
No detached prop, wrong-hand attachment, exploded skin or gross wrist break is
apparent in the five saved frames. The right-hand staff and sword meet the hand
region, but finger contact is too small to establish a correct or natural grip.
In the female refined views, the shield rim remains near the face contour.
Screen proximity cannot establish physical head clearance or rule out an
intersection; the adapted guard and wrist pose remain visual concerns.

The two saved motion comparisons, `carry-before.webm` and `carry-refined.webm`,
are available in that evidence directory for full-motion owner review. This
bounded review inspected the PNGs and their recorded telemetry only; it does
not claim to have reviewed those recordings or to have accepted motion quality.
Native geometry agreement and these stills establish neither natural grips nor
artistic acceptance. **All ten owner graphical acceptance gates remain Pending.**

Final F was subsequently recaptured after the background scheduling/state fix.
Its final export fingerprints, saved-byte playback/seek verification and actual
14.730/14.717-second comparison clips are recorded in
[recordings.json](evidence/v0.0.7/recordings.json). The exploration clip is 156.567
seconds. The final male stills use normalized Idle phases 0.62 and 0.486667,
positions about 0.0446m apart and the same yaw; the female staff/shield comparison
retains position/yaw with phases 0.36 and 0.046667. They are matched settings with
real asynchronous phases, not identical frames. Final stills and the saved clips'
decoded three-second frames were inspected: attached props and intact skinning
remain visible, with a more vertical shield candidate. Full-motion artistic,
wrist/finger/grip and head-clearance acceptance remains Pending. The final capture
index links the curated images; earlier D raw evidence stays diagnostic/ignored.

Additional saved-byte review decoded both clips at 4.5 and 10.5 seconds and
the exploration at 60 and 154.6 seconds. The extracted native-resolution frames
show attached props during locomotion and ordinary environment occlusion near
the final tree. Shield placement remains high near the shoulder/head in some
moving views, and finger contact is too small to judge. Asynchronous phases
prevent a pixel-matched gait comparison. These observations do not establish
natural movement or resolve the existing grip/clearance concerns.

## Animation work and rejected shortcut

A later browser probe identified substantial animated-character work beyond
draw-call count, prompting a narrow adapter review. `_roll_bone` previously
queried a parent's global pose and rewrote the joint even for zero lean. It now
returns when `abs(angle) < 0.000001` radians, about 0.000057 degrees. Steady
zero-turn background actors therefore avoid three unnecessary global-pose
queries/writes. Nonzero acceleration/turn lean and neck compensation remain.
This source change alone is not a measured browser speed improvement.

An independent native comparison loaded both the frozen original adapter and the
optimized adapter on separate actual models. It passed 1,512 matched pose pairs
and 80,136 global-bone comparisons across four body/quality fits, three gaits,
three phases, two equipment modes, all three lean calls and seven angles:
zero, both signs immediately below/above the threshold, and nonzero controls.
Maximum global-position difference was 0.000000854370 metres and maximum
basis-axis difference 0.000001262296, both below the unchanged 0.00001 comparison
tolerance. The original 23,533 assertions also passed unchanged, with all pose
counts and the original sole range retained. Receipts and the matched comparison
driver are under ignored `.local/animation-v007/zero-angle-only-native.*` and
`.local/animation-v007/zero-angle-pose-parity.*`; the frozen reference is in
`.local/animation-v007/before-fast-path-001/`.

The proposed unconditional steady-state shortcut in `_clear_blend_penetration`
was **rejected**. Although prepared frame samples are calibrated, interpolation
between them produced a lowest sole landmark of -0.004315324128 metres in the
existing stepped test, exceeding the unchanged -0.0001 metre tolerance. The
four-foot check is therefore retained during both transitions and steady
playback; no interpolation cache or weaker contact gate was introduced.
The failed receipt is `.local/animation-v007/fast-path-initial.log`. Its process
exit was initially zero because a final `quit(0)` overwrote a scheduled failure
exit after the last assertion. That run remains classified as failed from its
error and measured sole value. The checker now records failures and preserves a
nonzero final exit; subsequent zero-angle-only validation had no errors.

## Accumulated physics-delta validation

The background-render scheduling candidate can consume multiple 60 Hz physics
ticks in one rendered pose update. A separate adapter regression therefore
exercises fixed deltas of 1/30, 1/15, 1/10 and 2/15 seconds, plus an alternating
schedule containing all four. These represent accumulated simulation time,
not raw elapsed wall time. The test introduces no clip, cache or contact change.

Across both bodies and both qualities, all six equipment modes exercise idle,
walk, run, gait changes and starts/stops. Each case also removes and reapplies
occupied-hand carry while playback continues. Native validation passed **33,720
additional assertions, 6,720 posed samples and 720 gait transitions**, counted
separately from the unchanged 23,533 existing assertions and their pose counts.
Every fit contributes 8,430 checks, 1,680 samples and 180 transitions.

The new checks retain finite/unscaled poses, immutable rest bindings, the exact
sole requirement `> -0.0001 m`, the existing 6 cm visual correction cap and
expected accumulated source-clip phase. The lowest sole landmark was
-0.000000946224 metres; maximum flight/recovery was 0.282947414 metres. The four
foot queries remain active; the earlier rejected 4.315 mm shortcut is not used.
The targeted run passed with exit zero and no errors; receipts are ignored
`.local/animation-v007/coarse-delta-native-001.log` and its JSON companion.

This verifies the existing animator under those coarse/variable input deltas.
It does not establish the browser's actual update frequency, rendered motion
quality or CPU savings from render-coalesced background playback. Those require
separate live scheduler/browser evidence. Foreground or authoritative movement
behavior is outside this bounded animation-asset test.

## Bounded modular bind audit

All 30 registered appearance GLBs were read and checked against their registered
hashes: four base variants, 18 skinned-component variants and eight rigid-prop
variants. Every file has one 53-joint Skin; all mesh nodes reference Skin 0.
Their ordered joint names and inverse-bind matrices are exactly identical, not
merely compatible after reordering. Maximum inverse-bind scalar difference from
the catalog is zero. Named local rest components and parent maps also match
exactly. The common ordered name/matrix JSON digest is
`bd96b39f45c30406ec249fa0a97f7850a90b04df9e2cd702ea563b0b6a91c558`.
Per-file findings are retained in ignored
`.local/animation-v007/modular-bind-audit.json`.

These source bind maps need no joint-index remapping for a candidate common Skin
within each actor. Actual imported Godot bind names, order, bone indices and poses
must still be validated before runtime reuse. This audit implements no Skin
sharing, changes no asset and establishes no measured speed or memory reduction.

The subsequent runtime consolidation implements background-only sharing after
checking the actual imported ordered binds and skeleton. Its independent native
suite passes 494 assertions over all 30 GLBs and 94 mesh bindings, including
altered-name/inverse-bind rejection, atomic preservation, removal of fifteen
empty inspection nodes per clone and retention of the actual equipment socket.
The foreground keeps its established five bindings. This proves the ownership
change; measured frame results belong to the performance/stress reports.

The final adapter also exposes a bounded carry-blend transfer for visual
reconstruction, accepting a finite clamped blend only when the equipped mode
matches. Existing stepping math is unchanged. Background rebuilds retain phase,
motion and route state. The separate browser state test uses the original long
Village route so a teleport back to its spawn is observable.

## Reversible comparison and review limits

`refinement_enabled` defaults to true. `set_refinement_enabled(bool)` switches
between the unchanged V006 authored carry and this narrow correction while
retaining the same source gait. It is independent of `set_reference_legacy`,
which retains the original embedded procedural animation path. Summary metrics
report the selected refinement and current bounded wrist-correction angle.

Final saved comparisons should use the same body, quality, equipment, source
phase, movement, camera and environment. Review side, front and oblique views,
including idle, walk, run and carry transitions. The geometric plane improvement
must be rejected or revised if actual images reveal an unacceptable wrist bend,
floating grip or clothing intersection. Keep both candidates' evidence.

The shield remains an adapted guard from a sword-idle reference. A more vertical
plane is not proof of natural wrist posture, correct finger contact, head/body
clearance, zero clipping, terrain IK or reduced foot sliding. Existing weapon
and staff grip limits remain. Owner acceptance is Pending, and actual Safari,
Apple devices and representative low-end hardware remain unverified.
