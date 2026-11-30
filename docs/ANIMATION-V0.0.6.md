# V0.0.6 animation quality candidate

The village replaces the temporary procedural gait presentation with a bounded
authored CC0 animation subset, retargeted to the existing body and wardrobe.
The earlier previews and their original animations are preserved. Owner feedback
that the old movement was unsatisfactory remains recorded; this delivery does
not convert technical validation into owner artistic acceptance.

| Concern | Earlier technical proof | New candidate and review limit |
| --- | --- | --- |
| Idle/weight transfer | Original small procedural bob and limited joint motion | Authored idle pelvis/spine/head/arm motion, with target-rest alignment and unchanged body dimensions. Naturalness remains a visual judgment. |
| Walking | Formula-driven symmetric foot/arm trajectory | Authored walk with hip/shoulder counter-motion, elbow/wrist movement and cadence from stance travel. Residual heel/toe/ankle sliding is not declared eliminated. |
| Running | Procedural fast gait | Authored jog, disclosed fore/aft leg-excursion adaptation to moderate speed, preserved flight/recovery and reference cadence near the village demonstration setting. |
| Starts/stops | Original 0.18 s crossfade | 0.22 s pose blend plus bounded acceleration lean and negative-clearance correction. These are runtime transitions, not separately authored start/stop clips. |
| Direction changes | Actor yaw smoothing alone | Retained movement orientation with small smoothed torso lean and partial neck counter-roll. No full turn-in-place motion library. |
| Equipment | Original hand attachments with mostly technical arm motion | Authored carry/grip reference poses stabilize occupied hands and curl fingers for sword/shield/staff while preserving modular bindings. Shield is adapted from a sword-idle reference. |
| Grounding | Actor root/support and procedural gait | Flat-plane retarget calibration plus at most 6 cm visual pelvis correction during blends. No individual slope/stair foot IK, climbing, collision or canonical reach change. |
| Reuse | Original clips duplicated within independent GLBs | One 215,276-byte external animation-only package, shared native AnimationLibrary resources and per-actor playback state; old embedded clips remain for exact comparison. |

The source is Quaternius' free Standard Universal Animation Library. It is authored
animation, not claimed as mocap. The actual reviewed archive has 43 clips; six are
retained as source and only three movement loops are runtime clips. No attack,
spell or complete combat-animation library is introduced. See the
[asset/license inventory](../assets/licenses/ANIMATION-001.md) and
[reproducible preparation procedure](ANIMATION-PIPELINE.md).

Source motion was selected rather than purchasing a pack, requiring owner manual
keyframing, copying a paid retarget addon or accepting unclear redistribution
terms. Motion-capture libraries remain a future option after individual rights
and compatibility review. A small custom Blender/mathutils retarget keeps all
existing named rests/inverse binds/skins stable; direct T-rest/A-rest quaternion
copying was unsuitable. Runtime full-body/terrain IK was not justified for this
bounded improvement; an offline unchanged-length leg fit and small presentation
overlays provide a narrower foundation.

The 5 m source-jog root displacement is not blindly used as movement authority.
Root motion is stripped and long-stride excursion is adapted. Walk reference is
about 1.000 m/s and jog 3.265 m/s; playback follows actual local presentation speed.
None is a canonical racial speed, movement allowance, initiative or equipment rule.

The first actual browser probe also exposed excess forward hunch in the
retargeted torso. The source rig's chest/neck offsets differ from this body's;
axis alignment alone added about 10–12° at representative phases. A disclosed
constant 12.260° upper-body offset (maximum allowed 15°), calibrated from 24
source/target references, removes most of that bias without replacing relative
authored motion, changing leg/pelvis motion or editing any rest/skin. At phase
zero, idle lean changes from 18.99° to 8.44° (source 8.45°), walk from 21.74° to
11.18° (source 11.93°), and jog from 39.83° to 29.31° (source 27.51°). Remaining
source-relative difference reaches 4.30° across 15 reported phases. The prior
probe and discarded narrower correction are diagnostic/superseded evidence.
This numerical improvement does not establish naturalness or owner acceptance.

Native validation passed 17,353 assertions across four body/quality combinations,
6,480 actual stepped poses covering all six equipment combinations and three
gaits, plus 480 matched carry-pose samples. It verified finite 53-bone poses,
unchanged rest bindings, grounding landmarks, shared-library ownership,
hip/shoulder motion and refusal of a changed rest rig. Exact legacy pose parity
was checked at Walk phase 0.35 against an independently imported original
animator in all four body/quality combinations. These checks do not establish
artistic quality. The prepared package and preparation report were reproduced
byte-for-byte with the pinned tools; schemas/server/provenance checks passed.

A later carry comparison identified a concrete coupling: equipping a right-hand
staff increased the left shield upperarm's pose weight from 0.45 to 0.8. One
expression now applies 0.8 only to the right staff upperarm; the left shield
upperarm remains at 0.45. The new native regression first failed against the
unchanged adapter at idle phase 0, carry blend 0.25, left upperarm, then passed
with the correction. It compares local and global poses with source phase and
carry blend held equal across three gaits, five phases, two blend values, four
equipment modes and all four fits. Sword/staff right-arm poses remain distinct.
No clip, package, manifest, source motion, GLB, rest, skin or prop socket changed
for this correction. It resolves the cross-hand weight defect, without claiming
head clearance or a natural prop grip.

The final matched browser before/after recordings use the same village,
body, equipment, path, camera, local speed and quality with the explicit
legacy/natural reference changed. Differing pose phases and asynchronous timing
are preserved as observations. The completion report indexes
actual captures, measured browser costs and remaining clipping/grip/foot issues.
Close-view review must also evaluate the adapted guard poses against prop frames
prepared for the earlier procedural idle. Screen overlap alone does not establish
hand/head penetration, and an edge-on shield is not proof of a natural grip.
No per-prop hand IK or complete carry-locomotion clip library is claimed.
The owner still decides whether the candidate is acceptable; missing Safari,
physical-device and low-end hardware proof remains explicit.
