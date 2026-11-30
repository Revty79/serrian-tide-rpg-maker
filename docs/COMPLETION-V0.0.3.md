# V0.0.3 — animated character review checkpoint

Built from owner-reviewed `29254789726c77f14be964b1f0557e849b6ce069` under the
preserved [request](specifications/V0.0.3-REQUEST.md), existing plan and both
architectural supplements. One actual rigged 3D traveler now moves inside the
existing illustrated Godot Web environment. Technical evidence is readiness for
owner review; art, gait, camera, scale, hardware and production acceptance remain
pending. Stop before V0.0.4 without explicit authorization. No deployment.

## Implemented behavior

- /character is the website's primary graphical entry. Existing /environment and
  /preview remain available and share the established lifecycle/export.
- Runtime GLB import creates a native 53-bone Skeleton3D with Idle/Walk/Run and 17
  separate skinned meshes. AnimationPlayer blends semantic states over 0.18 s.
- Focused WASD/arrows normalize diagonals and turn smoothly. Shift/UI run mode
  selects noncanonical 1.8/3.6 m/s demonstration speeds. Escape/blur/mode change
  release held input. No canonical movement rules or persistent consequences.
- Input intentions, movement state, skeletal controller and visual ownership are
  separate. Future human/NPC/GOD/AI actions must be validated by the authoritative
  server; preview/hello grants no authentication, rules or campaign permission.
- Actor coordinates survive signed X/Z chunk changes, quality swaps, runtime model
  revision and repeated model recreation. Nearby preload is bounded; unavailable
  required terrain stops travel with an understandable recovery status.
- Candidate~35° orthographic follow camera, yaw 0, 8–18 m zoom starts at 12 m; inspect
  pans independently and return-to-follow is explicit. Actor y=0/contact shadow
  supplies a flat-ground reference. Partial cutout depth is inherited from V0.0.2.
- Character schema4 preserves previous assets. Registered safe read routes,
  bytes/hash/provenance and strict JSON/binary/skin/animation validation precede
  native import. One live model/two PackedScene templates, old-body retention on
  failed reload and initial-failure teardown/retry are explicit.
- A new immutable material/model revision loads with identical selected app,
  server and Web-export hashes. Models are external to PCK; no permanent compiled
  model fallback, arbitrary upload or external glTF URI loading was introduced.

Implementation spans contracts/schemas/tests; server character registration and
read routes; website proxy/bridge/controls; Godot actor/movement/animation/shadow;
preparation/install/manifest/revision/browser scripts; two models and provenance;
and the requested documentation/register/roadmap updates. The exact path inventory
is [changed-files.txt](evidence/v0.0.3/changed-files.txt).

## Model, animations and licensing

| Inventory | Standard | Reduced |
| --- | --- | --- |
| GLB bytes |1,526,656|1,009,500|
| Vertices / triangles |22,194 /40,386|13,853 /24,562|
| Skinned meshes / bones |17 /53|17 /53|
| PBR materials / image texture bytes |8 /0|8 /0|
| Animation channels / keys |477 /3,218|477 /3,218|

Both GLBs contain 45,688 bytes of unique animation buffer views, within the total
download; this excludes JSON track metadata/alignment and is not a separate
animation request. No model texture download is required.

One 1.82 m adult male test base, source A-rest, metre +Y up/+Z forward, at most four
normalized weights. Separate body, tunic, trousers, boots/shoes, belt, bracers,
hair and facial parts. Original in-place Idle 4 s, Walk 29/30 s, Run 19/30 s, sampled
at 30 fps. Hand/back/head bone descriptors are metadata, not equipment-swapping
implementation. Exact rig names/parents/rest TRS and artifact hashes are in
[character.json](../assets/manifests/character.json).

Pinned Blender 4.5.17 LTS/MPFB 2.0.18 generate the test asset offline by script;
owner manual sculpting/rigging/animation is unnecessary. Two fresh runs matched
expanded geometry/material/skin data, bone rest/hierarchy and animation tracks.
Container ordering/accessor deduplication varies, so outputs are semantically
reproducible rather than byte-identical. Registered hashes pin the released files.
The editable blend and portable SDK remain ignored; the recipe, preparation
report and registered GLBs are delivered. See [pipeline](CHARACTER-PIPELINE.md).

MPFB core body/targets/rig/weights/output use recorded CC0 source terms. GPL
program tooling is installed separately, not shipped as runtime model/code.
Original project scripts/derived test meshes/clips remain UNLICENSED pending the
owner's distribution decision. No paid/community asset pack or animation library
was imported. Quaternius publisher-CC0 base characters were evaluated, not used.
See [CHARACTER-001](../assets/licenses/CHARACTER-001.md), full CC0 and provenance.
This establishes neither production art approval nor a project redistribution
license.

## Validation and browser evidence

Fresh preimplementation baseline reproduced npm validation: 22 tests, original and
environment native scenes/Web export, actual Chrome: 22 environmental plus 15
original-study groups, transport smoke and previous performance review. The
earlier published four-browser V0.0.2 evidence is preserved separately.

Final runtime and regression counts, hashes, named browser versions, expected
fault errors, samples and methods are in [measurements.json](evidence/v0.0.3/measurements.json).
All 236 final checkpoint groups passed with zero healthy errors (22 character,
22 environment and 15 original-preview groups on each of four engines).
Lint/types/schema drift, 29 behavioral tests, production build, Godot scene/rig
checks and matching-template Web export passed again in a fresh detached checkout
of source commit `9f632ced19aeaabde4528a08ac426402cda234e9`; source stayed clean and
the production audit found 0 vulnerabilities. See DEVELOPMENT-LEDGER.md for receipts.
Smoke verifies website, proxy, server liveness and direct correlated WS probe;
it does not prove playable multiplayer or database readiness.

The character suite covers actual native pose advancement; real WASD/arrows,
diagonal/run/focus; follow/inspect/zoom; signed travel and bounded residency;
quality/cache/recreation; animation pause/resume; post-build GLB revision; invalid
manifest/cached statistics/corrupt or missing model; missing required terrain and
recovery; rejected version/source/GOD fields; initial failure/retry; repeated
entry/exit; 390 px layout and reduced-only fresh requests. The continuity exercise
adds 1800 ms to valid uncached Z0 chunk responses so 1 Hz pose samples can observe
loading; initial/warm/quality timings are unthrottled. All test metadata is restored.

Actual Web captures:

- [Standard traveler](evidence/v0.0.3/traveler-standard.png)
- [Running traveler](evidence/v0.0.3/traveler-running.png)
- [Signed chunk travel](evidence/v0.0.3/chunk-travel.png)
- [Reduced quality](evidence/v0.0.3/traveler-low.png)
- [Narrow browser layout](evidence/v0.0.3/narrow.png)
- [Closer character](evidence/v0.0.3/closer-character.png)
- [Short actual gameplay recording](evidence/v0.0.3/movement.webm)

The recording uses real keyboard input and the Godot canvas, after timed tests;
it is illustrative, not a benchmark or substituted video preview. Screenshots
and native checks do not grant owner artistic acceptance.

## Performance and remaining limits

[PERFORMANCE-V0.0.3.md](PERFORMANCE-V0.0.3.md) compares the fresh and published
V0.0.2 baselines, startup/model init/bytes/frames, animation off/resume, partial
memory, signed travel and creation/disposal. One exact metadata pair per iframe
avoids repeated whole-catalog/world schema construction; individual chunks/refs/
hashes still validate. Same-build 1 vs 4 experiment retains bounded four-worker
loading, reducing warm chunk phase from about 2.9–3.0 s to 0.87 s. Standard image wait
still takes about 7.5 s. Camera/code/cache/order differences prevent attributing
whole-scene timing changes solely to animation or one optimization. No quality or
validation was removed for a benchmark.

Known limitations and unverified requirements:

- Firefox standard-quality samples are slower than the prior environmental-only
  baseline (initial final-cohort samples 35–37 FPS versus prior 50–51). Exact cold,
  warm, reduced and animation-toggle values are in the performance report. This
  character/scene cost remains a performance limitation, not low-end acceptance.

- Gait is procedural, with possible foot sliding and garment intersections;
  flat-ground alignment/contact shadow is not planted-foot IK or physical contact.
  Ankle telemetry is not a foot sole measurement. Owner visual review is pending.
- No obstacle collision, authoritative navigation, terrain elevation, stairs,
  interiors, full lighting/shadows or natural volumetric occlusion. Illustrated
  trees/buildings can hide the character with fixed-view cutout depth. These
  limits are recorded for V0.0.5; no environment physics completion claim.
- One exact humanoid profile only. Separate meshes/attachment metadata do not
  establish alternate bodies/anatomies, retargeting, fit/coverage or live equipment
  swaps. No full creator, combat, canon, progression, persistent sessions or AI.
- Short desktop samples and partial engine/JS counters cannot establish total
  CPU/WASM/GPU residency, long-session reclamation or simultaneous-character cost.
  Approximately 4 GB/cheap integrated graphics remains aspirational/unverified.
- Actual Safari/macOS/iOS and physical phone/tablet/touch are unverified. Windows
  Playwright WebKit is supporting engine evidence. Docker/PostgreSQL/container
  execution remains unavailable; no new migration/DB access was attempted.
- Full ten-item combined graphical owner gate, final camera and production-asset
  acceptance remain pending. No mass production/full Creator Studio approval.

Corrected/excluded development evidence: an early armature-space vector mistake
produced a rejected preparation render; corrected head/tail math is used. Early
Blender byte-repeat checks exposed container ordering, not a guarantee of identical
files. Initial continuity assertions missed sub-second loads at1Hz; controlled
valid-response latency now makes the observation reproducible. Failed/interrupted
and pre-final-model receipts remain ignored and are excluded from curated results.

## Owner handoff and next boundary

Use [exact Windows launch/testing instructions](WINDOWS-V0.0.3.md). Existing
provisioned workspace: `npm.cmd run dev`, then open
**http://127.0.0.1:3100/character**. Fresh clone needs npm ci/setup/Godot bootstrap
and export first; Blender is optional authoring tooling only. Review movement,
gait, body/clothes, scale, camera and overlap at both qualities and record a decision.

[V0.0.4-PLAN.md](V0.0.4-PLAN.md) is provisional: reviewed appearance/profile/
coverage contracts, a bounded pair of equipment swaps and named attachments,
then compatibility/recovery/performance evidence. No V0.0.4 code is included.
Supplement 002 remains planning only: V0.11.0 intelligent NPCs, V0.12.0 AI/hybrid
GOD and V0.13.0 persistent living worlds, with campaign/viewpoint-isolated facts,
beliefs/rumors/secrets, server-validated actions, independent local/cloud providers,
limits/privacy/audit/failure and human-led operation without AI.

Publication is to the established repository as `v0.0.3-review`, with exact remote
SHA/CI reported at delivery. Source publication authorizes no public deployment,
foreign website/database or Atlas integration, later milestone, or production use.
