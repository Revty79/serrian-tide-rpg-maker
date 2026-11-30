# ENVIRONMENT-001 — bounded V0.0.2 AI test artwork

Date: 2026-11-29. Tool/method: built-in image_gen.imagegen in default mode; exactly
thirteen selected original PNG outputs. Prompts and actual generated source paths
are preserved in [environment-art-prompts.md](../source/environment-art-prompts.md).
The existing V0.0.1 preview artwork was neither modified nor replaced.

Rights status: original AI-generated project test outputs; project remains
UNLICENSED pending the owner's licensing/distribution decision. No public-domain,
stock-pack or third-party artwork license is asserted. This provenance record is
not a completed distribution/legal review or an exclusive copyright assertion.

## Saved original inventory

| Artifact under assets/runtime/environment | Dimensions | Bytes | Alpha range | SHA-256 |
| --- | --- | --- | --- | --- |
| grass-r1.png | 1254×1254 | 3544975 | 255–255 | 41244e29c716bb03f1df2c6c4491c9403b24f9d91c7a869e2b7facd5d8f5a6fb |
| dirt-r1.png | 1254×1254 | 3036329 | 255–255 | 898dc1e1ef94d9f51a81cca303a113a1c2a80221917d06951f16e0e0fd1ce259 |
| stone-r1.png | 1254×1254 | 3718623 | 255–255 | 396d61fbe5e9db6bd1a2acbec4340cb3a36b70abe5cf86e16587222f614d0d28 |
| sand-r1.png | 1254×1254 | 3154606 | 255–255 | 8c978c771d3e5db3bc147b8a33e60ca98f9be99e923a32a13b017584b2db174e |
| oak-r1.png | 1254×1254 | 2537827 | 0–255 | 77e28a57ec78e237e8d96193cb22b2d33ceee6c3695ca58c2679bb27d22e2e41 |
| bush-r1.png | 1254×1254 | 1857468 | 0–255 | 46dc316db46cac5ffa5bfc07a9a0f54cbc6d919436374047437ad77c7ce1c4b9 |
| fern-r1.png | 1254×1254 | 2344308 | 0–255 | 8e1a9cb0db7f5deb449c84e9871347a03fc128bd2795559c99a03a90f44db790 |
| boulder-r1.png | 1254×1254 | 1878721 | 0–255 | adb06ac939ea479dde7e1330159c325606efc0d75f37368b74d15df4db74e702 |
| fallen-log-r1.png | 1774×887 | 1894105 | 0–255 | 8df9332481e588368abda60834f308aaa5e727d92a1546b52fa4924b0681f34f |
| cottage-r1.png | 1254×1254 | 2460426 | 0–255 | 3c598afecd7ea5b876013d2cb8afea40fc0efc29d430c06f015e3fbcac82b429 |
| workshop-r1.png | 1254×1254 | 2534274 | 0–255 | ef2d1f20b5bc003ac0dcee5d706f3be73acffb9e8ea980b1fe1d50a2806bb3a7 |
| flowers-r1.png | 1254×1254 | 1917817 | 0–255 | 9f7491a6c399e27aa52d59383e70613a4fc162ceb32db0268ebb6814a913a5d3 |
| lantern-r1.png | 1254×1254 | 813654 | 0–255 | 1d94ad74233516a1a31ccf4121e77f93c97cb5b3fd6c141e739e00c4d622e9f9 |

All four terrain files are opaque RGB PNGs. All nine cutouts decode as RGBA and
contain genuinely transparent alpha 0 as well as opaque alpha 255; their interiors
and edges may be partially transparent. No checkerboard is used as a fake alpha
background. Pixel dimensions/bytes/hash were measured from saved files, not inferred
from prompts. Total original transfer bytes: 31693133.

The implementation prepared 26 separate technical PNG derivatives with
Sharp 0.35.6, Lanczos3 downsampling, fit-inside bounds and PNG compression level 9.
Standard files have a maximum dimension of 1024 pixels; reduced files use 384.
Aspect ratio, alpha and the original source bytes are retained. The 13 standard
files total 23,955,809 bytes; the 13 reduced files total 3,347,978 bytes, 86.0% less.
Actual dimensions, byte counts and SHA-256 values for all 39 files are recorded in
[environment.json](../manifests/environment.json) and the machine-readable
[provenance record](environment-provenance.json). Physical dimensions and anchors
do not depend on resolution. See the reproducible operator workflow in
[WINDOWS-V0.0.2.md](../../docs/WINDOWS-V0.0.2.md).

The implemented world-space mirrored/offset terrain sampler is an application
rendering technique, not a change to the source image bytes or proof that the
original edges match. Browser inspection and owner artistic acceptance remain
separate. Flowers use a flat ground overlay with a centered anchor; the candidate
stem-base anchor below describes the original illustration rather than that
overlay's placement policy.

## Cutout bounds and candidate contact anchors

Bounds are inclusive pixel coordinates [left, top, right, bottom] measured at
alpha ≥17 to exclude almost invisible fringe pixels. Transparent margins vary.
Anchors below are hand-reviewed initial semantic ground-contact candidates in
normalized source-image coordinates (x from left, y from top); they are not final
production placement approval. Lowest-pixel centroid alone gives wrong results
for hanging fern fronds or an angled foundation, so use explicit scene inspection.
Physical size/footprint and per-asset anchor belong to the versioned definition,
not to image resolution. Contact/coverage may need a documented refinement.

| Cutout | Visible bounds at alpha≥17 | Candidate contact anchor (x,y) | Caveat |
| --- | --- | --- | --- |
| oak-r1.png | [9, 4, 1245, 1249] | [0.5, 0.985] | Root base; foliage nearly reaches canvas sides |
| bush-r1.png | [14, 227, 1247, 1081] | [0.5, 0.85] | Broad shrub base; substantial transparent top/bottom padding |
| fern-r1.png | [18, 65, 1241, 1220] | [0.48, 0.915] | Root crown rather than lowest hanging frond |
| boulder-r1.png | [23, 241, 1229, 1043] | [0.5, 0.83] | Broad low contact base; uneven lower facets |
| fallen-log-r1.png | [43, 117, 1729, 744] | [0.5, 0.825] | Landscape canvas and broad horizontal support |
| cottage-r1.png | [55, 16, 1185, 1247] | [0.5, 0.99] | Front foundation/step base; front/right roof perspective is baked |
| workshop-r1.png | [2, 70, 1237, 1165] | [0.5, 0.93] | Lowest foundation region; baked front/right depth is not navigable 3D |
| flowers-r1.png | [71, 22, 1152, 1216] | [0.5, 0.965] | Visible stem cluster base; thin alpha stems need filtering review |
| lantern-r1.png | [364, 4, 933, 1232] | [0.45, 0.98] | Post foot is left of canvas center; lamp protrudes to right |

## Terrain periodicity diagnostics

The requested seamless edges were checked numerically. The table gives mean
absolute RGB channel difference (0–255) between left/right edges (X), top/bottom
edges (Y), and the average adjacent-column/row difference immediately inside
those edges. Lower opposite-edge differences do not by themselves prove visual
seamlessness; these outputs have measurable discontinuity above local baseline.

| Terrain | Opposite X edge MAE | Opposite Y edge MAE | Adjacent-edge baseline |
| --- | --- | --- | --- |
| grass-r1.png | 12.946 | 10.691 | 6.983 |
| dirt-r1.png | 9.45 | 9.067 | 4.458 |
| stone-r1.png | 14.018 | 15.736 | 7.601 |
| sand-r1.png | 8.254 | 8.751 | 4.822 |

The raw originals must therefore not be advertised as proven seamless files.
Use a reviewed repeat/edge-conditioning technique and inspect the rendered
repeated surface, terrain blend and chunk boundary at the actual camera/zoom.
Repeated composition and larger-scale color patterns can remain visible even when
a sampler removes the edge jump. Do not call a numerical edge metric artistic
acceptance. Terrain size in metres and texture repetition are application metadata,
independent of the 1254-pixel source dimensions.

## Perspective, lighting and scope limits

The common prompt direction is a fixed/restricted orthographic elevated view near
35 degrees, warm upper-left illumination, painterly natural fantasy detail and
natural proportions. Buildings include front/right visible surfaces in one baked
illustration. Exact focal/projection alignment, ground contact, alpha filtering,
depth/occlusion and the interaction with 3D support require owner review of the
actual browser scene. Technical browser evidence is recorded separately in the
completion/performance reports. These cutouts are not full 3D models, interiors or collision.
Lantern brightness is illustration only; no dynamic lighting implementation is
implied. No people, characters, canonical races, RPG statistics or mechanics are
introduced by this artwork collection.

No final camera, visual, production collection, hardware or performance acceptance
is claimed. The set is bounded environmental study artwork, not the V0.0.6 village,
full Creator Studio or an approved mass-production pipeline. Compatibility with
future models/animations remains an implementation/design requirement.
