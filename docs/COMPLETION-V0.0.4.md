# V0.0.4 — modular appearance review checkpoint

Implemented from preserved V0.0.3 checkpoint `735a8416d7c1df038ff001f1e3f27a8efeb78ebe`
under [Architectural Supplement 003](specifications/ARCHITECTURAL-SUPPLEMENT-003.md)
and the subsequently supplied [formal request](specifications/V0.0.4-REQUEST.md).
The browser now assembles removable clothes, armor, hair and props onto one live
animated character in the existing illustrated environment. This is technical
evidence for owner review. Art, gait, fit, camera, gameplay and hardware acceptance
remain pending. Supplements 001/002 and authoritative server boundaries remain.
V0.0.5 is a provisional plan only; stop before implementation. No deployment.

## Resulting behavior

- /appearance is the primary website entry. /character, /environment and /preview
  preserve earlier studies. There is one embedded Godot Web runtime per session.
- Two registered adult male/female body fits and mandatory base clothes combine with separate
  linen torso/sleeves, trousers, boots, bronze chest armor and two hair studies.
  Highest declared layers hide covered regions. Removing armor restores linen;
  removing clothes restores the base; a cap hides/restores selected hair.
- Sword, staff, shield and cap use actual hand/back/head bone attachments. All
  compatible garment Skin binds share the base 53-bone skeleton and AnimationPlayer.
  Imported temporary garment skeletons/players are freed after extraction.
- Catalog-derived controls expose body selection, visual presets, palettes, eight slots and
  hand/back carry. Material clones keep cached templates immutable. No selection
  creates inventory, mechanical eligibility, armor protection or weapon reach.
- Invisible component candidates validate before atomic commit. Normal swaps keep
  base skeleton/player, actor coordinates, gait, phase and camera. Latest queued
  selection wins. Failed candidates preserve the old complete appearance and
  restore accepted controls; initial failure tears down and offers explicit retry.
- Quality changes stage compatible base/parts with scenery. Caches are bounded
  to two base templates plus 24 modular entries/32 MiB source-byte estimate. Native
  counts, actual visible meshes/material signature/socket positions and total
  scene draw calls are observable. Estimates are not total CPU/WASM/GPU residency.
- Body and quality changes retain the actual skeleton/player and motion controller;
  only fitted mesh groups are replaced. Seven native anchors cover main/off hand,
  head, back, waist and both shoulders. Body-group create/dispose and instance IDs
  provide observable continuity and ownership checks.
- A bounded portable JSON definition pins catalog/profile versions, body/slot IDs,
  resource revisions and quality hashes plus palette values. Export/reconstruct
  restores the same registered look; unavailable revisions fail closed. No account
  or campaign persistence is implemented.
- Catalog 5 and strict appearance selection 0.0.1 preserve prior contracts. Server
  read-only registration validates provenance, safe real paths, hashes, names,
  geometry, exact rest hierarchy, inverse binds and clips, anchored to V0.0.3.
  Cached registration is rechecked. Same-origin website proxy repeats bounds.
- New immutable GLB revisions change actual material content without rebuilding
  the application/export/server. No HTTP write/upload endpoint or DB dependency.

Architecture, preparation and tradeoffs are in [APPEARANCE-PIPELINE.md](APPEARANCE-PIPELINE.md).
The [schema review](V0.0.4-SCHEMA-REVIEW.md) preceded implementation. Exact launch,
review, recovery and repeat-test steps are in [WINDOWS-V0.0.4.md](WINDOWS-V0.0.4.md).
The [next plan](V0.0.5-PLAN.md) contains no implementation authorization.

## Assets and reproducibility

Twelve independent identities have 30 standard/reduced and body-fit GLB references.
Body source is 30,264 triangles/1,060,436 bytes standard, 19,562 triangles/760,636
bytes low. The default rendered selection is 28,452 triangles in 16 visible mesh
instances; hidden body geometry is excluded. Small props/rounded boots retain
detail in both qualities. Some small variants have identical bytes. No character
image textures or paid/community clothing/animation packs are required.

The female source is 31,504 triangles/1,099,328 bytes standard and 20,305 triangles/
785,544 bytes low, with 15 meshes including the mandatory chest wrap. Both fits
share the exact 53-bone rest frame and three clips; linen, trousers and chest armor
have explicit body-specific files. Shared head/hands/feet retain their frames.
This proves two deliberate fits, not unrestricted morphing or universal clothing.
There is one chest-armor style. Alternative configurations combine its inner
layer, bare arms, headwear, palettes and props; a second armor style, gloves,
cloaks and a wider clothing library remain future assets after review.

Pinned optional Blender 4.5.17 LTS and MPFB 2.0.18 automate body segmentation,
compatible garments, original props, weights and original Idle/Walk/Run. Players
use checked-in models and install neither tool. Core CC0 data/output, separately
installed GPL program tooling and original project UNLICENSED additions remain
distinct in assets/licenses/APPEARANCE-001.md and machine-readable provenance.
No general project redistribution license or production-art approval is implied.

A fresh complete offline preparation was compared with all 30 registered files.
Expanded oriented triangles, normals/UV/material/named weights, named hierarchy/
rest/inverse binds and animation time/value tracks match. Containers may reorder
or deduplicate differently; byte-identical exports are not promised. Initial
shoe-decimation and beveled n-gon instability was corrected, then the full build
was repeated. Released registered bytes are hash-pinned and remain immutable.

## Review limits

Two adult body fits on one exact rest profile are supported. Alternate anatomies,
proportion editing, retargeting and full character creation remain future work.
Procedural gait/sliding, simple props/open-hand grip and occasional intersections
remain provisional. No grip/cloth IK or arbitrary fitting solver is supplied.
Flat ground/contact shadow and partial illustrated depth remain from V0.0.3;
collision, elevation/stairs/interiors, navigation and full lighting/occlusion are
V0.0.5 recommendations. The later multi-character/low-end milestone is unproven.

No canonical mechanics, campaign persistence, authentication, production
multiplayer or AI inference was added. Future human/NPC/GOD/AI actions use the
authoritative server's validated permissions/mechanics. AI remains optional and
campaign-isolated; facts, beliefs, rumors and secrets retain their planned
distinctions. Human-led campaigns must work without a provider.

Actual Safari/macOS/iOS, physical mobile/touch, 4 GB/inexpensive integrated GPU,
Docker/PostgreSQL/live migrations and container execution remain unverified.
Technical tests, screenshots and publication do not grant owner artistic or
gameplay acceptance. All ten combined graphical owner gates remain Pending.

## Actual validation and review evidence

`npm run validate` passed lint, strict types, 38 behavioral tests, generated-schema
drift checks and production builds. Pinned Godot imported all four scenes, retained
V003 models, all 30 appearance files and 16 body/quality/preset plans. Animated
anchor/prop position and orientation checks and the actual Web export passed.
Compiled-service HTTP/proxy/liveness/WebSocket smoke passed. Production dependency
audit found zero vulnerabilities. These are technical receipts, not owner approval.

All four available engines passed 27 appearance + 22 character + 22 environment
+ 15 original-preview groups each: **344 groups, zero healthy-console errors**.
Intentional 404/422 cases are separately identified. Twelve selected application/
server/export hashes match across the appearance cohort and overlapping regression
hashes. Runtime content revisions preserve those hashes. The preparation comparison
matches all 30 complete fresh outputs semantically. Exact receipts and per-file
bytes/geometry/clip/bind inventory are in [measurements.json](evidence/v0.0.4/measurements.json)
and [PERFORMANCE-V0.0.4.md](PERFORMANCE-V0.0.4.md).

Firefox's observed warm appearance rates vary from 38 to 51 FPS, with a 37 FPS
movement-session sample and approximately 35 FPS environmental warm samples. This
remains a performance limitation. Short process-frame samples and partial memory
counters do not isolate its cause or establish low-end readiness.

The following unretouched Web captures share the same actor coordinates and 8 m
camera for the matched body comparisons. Shared face/hands/feet, simple props,
open-hand grip, provisional garment fit and approximate gait remain visible review
items. The small set was inspected; artistic acceptance remains pending.

| Neutral base | Chest armor and props |
| --- | --- |
| ![Male neutral base](evidence/v0.0.4/male-base.png) | ![Male armor](evidence/v0.0.4/male-armor.png) |
| ![Female neutral base](evidence/v0.0.4/female-base.png) | ![Female fitted armor](evidence/v0.0.4/female-armor.png) |

Additional captures show [the browser controls](evidence/v0.0.4/appearance-controls.png),
[Firefox female reduced quality](evidence/v0.0.4/firefox-female-low.png) and
[Windows WebKit at 390 px](evidence/v0.0.4/webkit-narrow.png). Narrow-layout
diagnostics follow resize/fault cases and are not the standard timed FPS window;
they prove layout/scene visibility, not sustained mobile performance.

[Actual Web gameplay recording](evidence/v0.0.4/appearance.webm) shows real keys,
both bodies, JSON reconstruction, armor/back carry and staff changes. It was
recorded after the timing cohort: approximately 9.8 s, requested 24 fps/1 Mbps,
1,415,576 bytes. The saved file decoded, played and sought successfully in Chrome,
with zero errors; the finite duration is absent from the MediaRecorder header.
[Recording verification](evidence/v0.0.4/recording.json) retains actual values.

The exact [changed-file inventory](evidence/v0.0.4/changed-files.txt) accompanies
the source checkpoint. Failed/development/interrupted receipts and bulk captures
remain ignored. The V005 plan is provisional, with no implementation authorized.

Publication scope review covers 117 intended paths. All 130 baseline asset Git
blobs remain unchanged, including 42 PNGs, 64 default chunks and both V003 GLBs.
The existing CC0 license and character preparation report have CRLF working-tree
text versus LF tracked text; their normalized contents match exactly and neither
was changed. Binary models and hash-referenced content pass exact-byte checks.
All 30 new model hashes and both supplied request files match the staged bytes.
Credential-pattern and ignored-artifact checks are clear; SDKs, private config,
exports/caches and bulk diagnostics are excluded. Independent-checkout validation
is recorded below after the source checkpoint.

## Independent checkout receipt

Validated source commit `40f120b51cba906159ead3fcead3ed1654c3c899` in the new detached
worktree `.local/validation-v004`. `npm ci`, full `npm run validate` (38/38 tests,
lint, strict types, schema drift and production builds), pinned Godot scene/model/
fit/anchor checks and actual Web export passed. Production dependency audit found
zero vulnerabilities. Tracked and untracked source remained clean. The verified
editor/templates were reused as build tools; no private configuration or Blender/
MPFB installation was needed by this checkout. The pre-existing ESLint support/
deprecation notice remains; dependency pins were retained.

The receipt commit changes completion/ledger prose only. Measured runtime/data
source, visual files and artifact references are unchanged. `v0.0.4-review` marks
the published technical checkpoint; remote identity and exact-head branch/tag CI
are verified at delivery. V003 remains at735a841. No deployment or V005 work.
