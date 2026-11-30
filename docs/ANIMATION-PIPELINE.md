# V0.0.6 animation preparation and runtime contract

The village uses one separately registered animation-only package. Existing
character/model/wardrobe GLBs and their embedded V004 `Idle`, `Walk`, `Run` clips
remain unchanged. The same live skeleton and AnimationPlayer can run either the
retargeted candidate or the exact legacy reference for matched browser evidence.

## Reproduce the bounded source

Optional authoring tooling is the existing pinned Blender 4.5.17 LTS. Runtime
players install no Blender/MPFB/retarget addon. Build the shared contracts before
the trusted preparation tool uses their validation schemas:

```powershell
Set-Location D:\serrian-tide-rpg-maker
npm.cmd ci
npm.cmd run build:shared
node scripts/village-animation.mjs prepare
```

The script obtains the official free Standard archive if its reviewed local copy
is absent. It navigates the ordinary public free-download flow, without payment,
account or owner credentials, and verifies the exact pinned SHA-256 before
extracting only known bounded entries. Changed upstream bytes fail closed for
review. Alternatively supply the already downloaded reviewed archive:

```powershell
node scripts/village-animation.mjs prepare --archive D:\reviewed-assets\Universal-Animation-Library-Standard.zip
```

The explicit archive option does not silently download if the supplied file is
missing. Blender runs factory/background/offline with isolated preferences. It
uses `scripts/prepare-village-animation.py`; no manual owner keyframing or paid
retarget addon is required. `BLENDER_BIN` may select the same pinned binary.

Output stays under ignored `.local/animation-v006/output`. Preparation does not
overwrite registered assets. The source subset is extracted from the original
GLB's selected animation channels with exact float input bytes; mannequin
geometry/materials and unrelated clips are omitted. The Python stage samples
three loops at 30 Hz, with 76/41/29 endpoint-inclusive samples. Constant rotation
tracks have a single key. The package contains all 53 named rotation tracks and
one pelvis-position track per loop, plus two upper-body carry poses.

Initial publication is a trusted local operator action:

```powershell
node scripts/village-animation.mjs register
node scripts/village-animation.mjs check
```

`register` refuses existing destinations by default and every Git-tracked
destination unconditionally. During initial review only, explicit
`--replace-unpublished` can replace those known destinations if Git proves they
are still untracked. It cannot overwrite a committed/staged artifact. The tool
validates package and manifest and publishes source/license/provenance before the manifest. This
is a bounded initial r1 recipe, not an upload endpoint/general animation editor.
After publication, prepare into ignored output to reproduce/review; do not
overwrite released files. Later accepted changes need new immutable package
filenames/revisions, provenance and the manifest published last. The schemas and
server validate those registrations; the r1 authoring recipe deliberately does
not provide a force-overwrite shortcut.

A repeated pinned preparation reproduced both runtime JSON and preparation
report byte-for-byte in this environment. JSON/hash-critical files use LF across
checkouts. This is a recorded reproduction result, not a promise that another
tool version or altered upstream asset will produce identical floating point.

## Retargeting and cadence

The source has 65 joints including 12 leaf helpers; target remains the existing
53 named rest bones. `root` maps to `Root`, `Head` to `head`; leaf helpers are not
target joints. Source T-rest and target bent A-rest differ substantially. Direct
local-quaternion copying was rejected. Physical bone directions are aligned
before authored world rotations are transferred into unchanged target local
offsets. The exact target rest array and its digest are included in the package.
The server compares both with the registered appearance rig; native installation
also checks every actual Skeleton3D parent and rest transform.

The first diagnostic retarget aligned limb axes but amplified forward torso lean
because chest/neck offsets differ between the rigs. Static source-vs-target
measurements confirmed about 10–12 extra degrees at representative phases. An
initial neutral-rest-only correction left too much of this bias; that diagnostic
attempt was not published. The final preparation derives one constant 12.260°
backward pitch as median compensation over 24 source/target poses (eight phases
of each movement loop), with a 15° safety bound. Applying it at `spine_01` is
equivalent to rotating the upper body as a unit: relative authored motion below
that joint and all pelvis/leg motion remain unchanged. No rest, inverse bind or
skin is edited. This is a profile-specific retarget offset, not per-frame pose
replacement or a universal retargeter.

| Phase-zero hip-to-head forward lean | Source | Diagnostic before correction | Corrected candidate |
| --- | --- | --- | --- |
| Idle | 8.45° | 18.99° | 8.44° |
| Walk | 11.93° | 21.74° | 11.18° |
| Jog | 27.51° | 39.83° | 29.31° |

Native Skeleton3D positions match the independently prepared phase-zero values.
Across 15 separately reported phases the remaining source-relative difference
reaches 4.30°. The source itself leans forward; this correction is not an owner
decision that posture is natural enough. Earlier snapshots/candidate logs remain
ignored diagnostic evidence, not final proof. The preparation report retains
before/source/after observations and the correction calibration details.

Source root translation is stripped; accepted local actor motion still comes
from the village movement controller. Pelvis sway/bob and foot landmarks are
calibrated on the demonstration body's flat plane. The fast source jog has 5 m
root displacement per 0.933 s loop. To avoid slow-motion giant strides at village
speeds, ankle fore/aft excursion is reduced to 0.58 with unchanged-length two-bone
leg solves. This is a disclosed artistic adaptation, not a Serrian Tide formula.

Measured planted-foot travel sets reference cadence: approximately 1.000 m/s for
walk and 3.265 m/s for the adapted jog. Their stride references are 1.333 m and
3.047 m per full loop. Actual visual playback follows local speed/reference
speed. Village demonstration speeds are separate, noncanonical values; root
motion cannot bypass collision or grant gameplay movement.

The broad ankle stance metric includes natural heel/toe roll and is not a
zero-slide guarantee. An optional Walk correction increased that metric and was
rejected. The bounded Run correction reduced reference-speed ankle RMS from
0.148 to 0.118 m/s, with maximum 2.2 mm ankle-Z correction. Source flight and
recovery are preserved. There is no individual runtime stair/slope IK.

## Runtime API and ownership

`village-animation.gd` extends the preserved technical animator interface:

```text
bind(player, originalDefinitions, phase, wantedState)
configure(validatedPackage, actualSkeleton) -> bool
step(delta, wantedState, actualLocalSpeed)
phase() -> normalized phase
set_reference_legacy(bool)
set_equipment(unarmed | sword | shield | sword-shield | staff | staff-shield)
set_turn_rate(radiansPerSecond)
summary() / metrics() -> observed state, phase, carry, transition and CPU counters
last_step_us -> manual animation advance plus overlays for the latest call
```

Configure may precede or follow bind. Repeated configure replaces its library
registration rather than adding players/rigs. A bounded shared AnimationLibrary
cache reuses immutable tracks across compatible actors; player state remains
per actor. Both standard/reduced and male/female use the same rest/profile.
Only dedicated rotation and pelvis-position tracks are constructed; packages
cannot introduce method/event tracks or execute scripts.

Moving gait changes preserve normalized phase. Start/stop blend over 0.22 s;
small acceleration/turn lean and partial neck counter-roll support posture.
Upper-body carry samples stabilize only occupied hands, close fingers and retain
some authored arm swing. Shield handling uses a bounded adaptation of the free
sword-idle reference, not a dedicated shield animation clip. Visual pose blend
weights are not equipment rules. Upperarm weight is 0.8 only for an occupied
right staff arm, and 0.45 otherwise. A one-expression side check corrected an
earlier coupling that also gave the left shield arm weight 0.8 whenever a staff
was present. No source/retarget/package/socket adjustment was part of that fix.

Crossfades can transiently extend both legs through the prepared plane. A bounded
whole-visual-pelvis lift, at most 6 cm, clears negative sole landmarks while
preserving airborne motion and actor coordinates. It is not foot/terrain IK,
physical actor elevation or collision-size mutation. Telemetry records actual
correction and native CPU spans. Disabling/reference mode restores the original
pose path; the legacy reference resets prior carry/lean before playing the
unchanged embedded clips.

Registered reads are `/animation/manifest` and
`/animation/packages/{registered-file}.json`, proxied under `/api/animation`.
Manifest is capped at 16 KiB; package at 2 MiB, three loops, 53 rest bones and at
most 241 samples per clip. Strict schemas reject malformed timing, non-unit
quaternions, inconsistent tracks, unknown fields and invalid carry targets.
Server hash/byte/revision/rest checks precede native use. Loading/recovery in
the village retains the last validated presentation; source packages confer no
mechanical, campaign, AI or server-command authority.

## Native validation

```powershell
& .tools\godot\Godot_v4.7.2-stable_win64_console.exe --headless --path apps/godot --script res://scripts/village-animation-check.gd -- D:/serrian-tide-rpg-maker/assets
```

The recorded check passed four body/quality variants, six carry configurations,
three gaits, 6,480 actual stepped poses, 480 matched carry-pose samples and 17,353
assertions. It checks finite unscaled poses, rig mismatch refusal, repeated
library ownership, shoulder/hip motion, source-relative torso correction in
actual native positions and grounding landmarks. Exact legacy pose parity is
checked at Walk phase 0.35 against a separately imported original animator in
all four body/quality variants. Estimated lowest sole landmark was about
-0.0000005 m (floating-point tolerance), with up to 0.288 m flight/recovery.
Five pure schema rejection cases and actual server reads also passed.

The carry regression resets the authored pose and animation cache before each
sample, then fixes source phase and carry blend while applying the real carry
function. Across each fit, three gaits, five phases and two blend values, it
compares shield with sword-shield and staff-shield for every non-right bone;
it also compares staff with staff-shield for every right bone. Local rotations,
local positions and global transforms must agree within floating-point
thresholds. A separate assertion retains distinct right sword/staff poses.
This isolates cross-hand influence without conflating elapsed animation time or
smoothing. The pre-correction adapter reproduced an expected exit-1 failure at
male/standard idle phase 0, carry blend 0.25, `upperarm_l`; the corrected adapter
passed exit 0. Ignored raw logs and hash receipts are retained under
`.local/animation-v006/carry-side-regression-002/`. The initial diagnostic run's
continuing assertion output is superseded by this fail-fast reproduction;
neither failed receipt is counted as passing verification.

Headless import/pose validation proves neither browser GPU rendering, total
memory reclamation, owner aesthetic acceptance nor physical-device support.
Actual final before/after recordings and village performance belong to the
V006 browser evidence/completion report.
