# V0.0.2 completion report

Date: 2026-11-29. Detailed environmental rendering and asset foundation, for owner
review. Authorization and exclusions are preserved in
[V0.0.2-REQUEST.md](specifications/V0.0.2-REQUEST.md). Review baseline 9e14685 is
preserved, including Supplement 002 and its earlier local documentation checkpoint.
Stop before V0.0.3; progression is not final visual/camera/hardware/asset acceptance.

## Implemented behavior

The website's graphical preview now opens /environment. It reuses the established
single-instance iframe/WASM lifecycle, focus, loading/ready/error/retry/exit and
bounded independent-server communication. The same Godot Standard 4.7.2
Compatibility export contains a scene selector; /preview preserves the original
V0.0.1 art/catalog/study. Players install no Godot editor/plugin.

The new scene renders asset/instance data rather than hardcoded ground/tree IDs.
Thirteen coordinated original illustrations supply grass, dirt, stone, sand,
oak/bush/fern, boulder/log, cottage/workshop, flowers and lantern. Flower detail
uses a flat transparent overlay; other scenery uses camera-facing cutouts. Small
declarative 3D marker/plinth/steps demonstrate supporting geometry in the same
metre-based coordinate space. No character, gameplay collision or editor is added.

Terrain uses four registered texture references, continuous world-space sampling,
manual mirrored/clamped repeats, subtle offset/rotated variation and smooth
noise-varied material transitions. Source edges do not match perfectly; the
sampler addresses edge discontinuities without rewriting source artwork.
Transitions stay aligned between independently loaded chunk planes. Raw source
tiling, mirrored composition and blend softness remain distinct from artistic
acceptance and should be judged at the demonstrated zooms.

Camera: orthographic, approximately 35° elevated, fixed azimuth 0, 8–18 m zoom,
initial 18 m and data-defined home X=0/Z=−1. Website controls, wheel, keyboard and
middle-mouse drag support inspection inside the study's ±32 m camera bounds. First
framing clipped roofs; the home target and nearby tree layout were adjusted after
actual browser inspection. Cutouts use fixed pitch −35°/yaw 0 facing that camera;
their dimensions are visual-plane extents, not 3D building/collision volumes.
Final perspective, contact anchors and natural light/depth remain owner decisions.

## Versioned resources and runtime updates

The [schema review](V0.0.2-SCHEMA-REVIEW.md) preceded executable contract changes.
Legacy GLB1 and preview PNG2/catalog1 remain. Environmental asset3/catalog1,
world-index1, chunk1 and matching provenance add category/name, source/runtime
dimensions, physical extents/anchors/offsets, footprint, quality, alpha policy,
hash/bytes, compatibility and rights. App/bridge advance to 0.0.2; probe wire 0.0.0
still grants no gameplay capabilities. Strict schemas reject extra fields,
duplicate identities/files, invalid references/types/bounds and authority claims.

The independent server rereads metadata/provenance and exposes only registered
safe files whose real paths stay inside this repo's assets. Byte limits precede
JSON parsing and PNG/header/hash checks; Godot verifies received chunks/images and
decoder results again. Cached textures must still match the current byte count,
dimensions and transparency policy. No arbitrary paths, executable asset formats,
unrestricted uploads, HTTP writes or database connection is added.

Trusted prepare/register/scene commands demonstrate adding a new permanent asset
identity and scene instance, then revising image content with unchanged physical
placement. A changed chunk is replaced while other unchanged nodes remain.
Application JS/WASM/PCK/config/bridge, website BUILD_ID and compiled server hashes
are compared before/after data-only changes. The test revisions reuse documented
original test images resampled to previously unregistered pixel hashes under new
immutable filenames, exercising actual new downloads/decodes; they are registration tests,
not extra final artwork. Metadata/source files are restored after the suite.

Failed registered resources or invalid metadata retain the complete last valid
environment and camera; an initial failure removes the runtime and permits retry.
A missing central chunk reports that its registration is unavailable. Missing
neighbors are explicit unavailable space, not fabricated terrain. The bounded
bridge validates origin/source/version/instance and only presentation commands.

## World coordinates, chunks and ownership

The canonical study covers 128×128 m with 64 independently identified/revised/hashed
16 m chunks. Camera inspection is narrower. Chunk identity includes world ID and
signed X/Z; an instance's anchor determines its owner using floor(x/size), including
negative coordinates. Visual overhang does not create duplicate instances.
Absolute node transforms stay fixed as neighborhoods change.

Only nearby data/nodes are loaded.8/16/32 m experiments use radii 3/2/1 and 49/25/9
maximum active chunks, respectively, covering different resident areas. Unchanged
nodes/resources remain; additions validate and stage before obsolete nodes are
released. The transient active-plus-staged ceiling is 98 chunks. A separate
64-entry JSON cache is bounded. No entire world scene/database is allocated.

The initial 16 m choice is a provisional tradeoff, evaluated in
[PERFORMANCE-V0.0.2.md](PERFORMANCE-V0.0.2.md): smaller chunks create more requests/
nodes, larger chunks include more offscreen placements and coarser update units.
This does not establish a permanent chunk/world limit, production streaming-index
design, giant-coordinate precision or visibility for unusually large/elevated
assets beyond the tested preload margin.

One runtime owns at most 32 cached textures and 96 MiB estimated RGBA+mipmap bytes.
Active and staging resources stay pinned until successful replacement; other
entries are evictable. Repeated instances share textures/materials/meshes. Browser
image responses permit private1h caching; catalog/world/chunk metadata stays
fresh/no-store. Engine image-request counts include HTTP-cache responses; actual
observed transfer is recorded separately. Exit releases the browsing context;
total browser/GPU/driver reclamation is not claimed from these partial counters.

## Artwork inventory and preparation

| Group | Originals | Runtime representation |
| --- | --- | --- |
| Terrain | grass, dirt, stone, sand | Repeating opaque texture inputs to the world-space blend |
| Vegetation | oak, bush, fern | Transparent illustrated cutouts |
| Natural objects | boulder, fallen log | Transparent cutouts with descriptive footprints |
| Buildings | cottage, workshop | Elevated front/right baked illustrations, not interiors/full models |
| Details/decorations | flowers, lantern | Ground detail overlay and illustrated lantern; no dynamic light claim |

Built-in imagegen generated exactly 13 originals,31,693,133 bytes total:1254²
except the 1774×887 log. Nine cutouts have real alpha. Source paths and exact
prompts are in [environment-art-prompts.md](../assets/source/environment-art-prompts.md);
original hashes, alpha bounds, candidate bases and measured edge discrepancies
are in [ENVIRONMENT-001.md](../assets/licenses/ENVIRONMENT-001.md).

Originals remain intact in assets/runtime/environment. Sharp 0.35.6/Lanczos3 makes
26 separate PNG runtime variants, at most 1024 px or 384 px, with their own exact
hash/byte/dimension records. Low quality can be chosen before launch and fetches
only its smaller variants. Physical dimensions/anchors remain outside image
resolution. This is technical resolution preparation, not replacement artwork.
The project remains UNLICENSED; no third-party/public-domain/exclusive-rights or
production-art approval is claimed. No mass collection was generated.

See [WINDOWS-V0.0.2.md](WINDOWS-V0.0.2.md) for exact preparation/registration/new
chunk-revision commands, immutable filenames, source-provenance requirements,
backups and interrupted-test recovery. The complete production importer/marketplace
and other license/format families remain future reviewed work.

## Validation and evidence

- Before extension, reproduced V0.0.1 lint/types/original 16 tests/schema/build,
  headless import/run and verified matching Web export. Smoke passed actual
  HTTP/proxy/WS. All four available baseline browsers completed15 checkpoint
  groups, with exact raw receipts retained under ignored baseline evidence.
- Investigated9e14685: it changed only Next-generated development type-reference
  paths. Installed Next 16.4.6 docs require ignoring/untracking next-env.d.ts.
  Development→production→development HTTP/typegen/strict tsc/build workflows were
  exercised; tracked web tsconfig/AGENTS remained unchanged. No validation bypass.
- Current full validation: lint, strict shared/app/tool/test types, 22 behavioral
  tests, portable schema drift, server compile and production Next build. Godot
  check now also executes the environmental scene headlessly; actual export and
  browser rendering remain separate evidence. Operator check validates all 39
  PNGs/provenance and 64 canonical chunk files.
- Fresh isolated checkout of source candidate `fd567e9`: locked installation,
  full validation with 22/22 tests, Godot import/original/environment scene checks,
  matching Web export and production dependency audit passed. The checkout
  remained clean. The final receipt commit changes documentation only.
- Final named-browser tests cover real rendering/server probe, zoom, signed
  navigation, stable actual mesh/anchor transforms, shared resources/cache reuse,
  chunk candidates, independent quality and cold-low entry, new registration/
  instance/revision without app rebuild, invalid/catalog/cached-metadata/corrupt
  or missing resource recovery, focus, repeated exit/reentry, navigation and
  narrow layout. Current original-study regressions remain separate 15-case runs.
- A supplementary Chrome check exercised actual browser wheel/middle-button drag,
  Home and signed Z crossings, with restored actual placement and image reuse:
  [input-check.json](evidence/v0.0.2/input-check.json). These are automated browser
  inputs, not physical-device or touch acceptance.
- [PERFORMANCE-V0.0.2.md](PERFORMANCE-V0.0.2.md) and its
  [compact measurements](evidence/v0.0.2/measurements.json) contain actual versions,
  renderer strings, startup/frames/bytes/partial memory/cache/chunk samples and
  artifact hashes. Technical evidence is not artistic/device acceptance.

Reviewed screenshots: [standard clearing](evidence/v0.0.2/clearing-standard.png),
[reduced quality](evidence/v0.0.2/clearing-low.png),
[terrain transition](evidence/v0.0.2/terrain-transition.png), and
[narrow layout](evidence/v0.0.2/narrow.png), plus the final
[Chrome clearing](evidence/v0.0.2/chrome-standard.png). These are actual browser captures,
not generated mockups. Bulk/failure/recovery artifacts remain ignored.

Corrected/excluded development receipts are recorded in the ledger: roof clipping,
a harness pan sent before reload completion, port conflicts/development watchers,
Firefox schema/CSP initialization, cache-hit metadata checks, telemetry bounds
and interrupted-test fixtures. A superseded or failed run is not counted as a
final production pass.

## Files changed and boundaries

Resolve tag v0.0.2-review and use `git show --stat`/the baseline-to-tag diff for
the exact inventory. Principal changes: environment contracts/schemas; registered
server resources/proxy; shared preview UI/scene selector; generic GDScript loader
and terrain shader; operator/browser tools and six added tests; coordinated package
version 0.0.2/lockfile; original/prepared artwork and canonical scene data; generated
type-file tracking correction; architecture/roadmap/decisions/risks/acceptance,
ledger and owner/report documents. Existing preview artifacts and mechanics remain.

Known limits: actual Safari/macOS/iOS, physical phones/touch and 4 GB/integrated-GPU
reference hardware are unverified. Startup/image/mipmap cost is higher than the
two-image V0.0.1 study; low-quality payload/residency and cache effects are measured,
not a hardware guarantee. Counters do not expose complete WASM/browser/GPU memory.
Terrain variation and baked cutout perspective/contact/depth need owner judgment.
Prototype coordinate/index/cache caps and the four-material profile are not full
production world streaming/authoring. Docker/PostgreSQL/container execution remains
unavailable; guarded dedicated DB check failed without writes. No foreign Serrian
Tide application/database, Atlas, canonical rules, accounts, multiplayer, AI,
character systems, full collision/navigation/light/occlusion, editor or deployment.

## Launch, review and next build

Already-provisioned workspace:

```powershell
Set-Location -LiteralPath 'D:\serrian-tide-rpg-maker'
npm.cmd run dev
```

Open **http://127.0.0.1:3100/environment**. Fresh-clone/export/production commands
and the complete owner acceptance sequence are in
[WINDOWS-V0.0.2.md](WINDOWS-V0.0.2.md). Review camera/art/anchors, transitions,
quality, panning across boundaries, registration/revision/recovery and exit/relaunch.

The request authorizes the completed source checkpoint commit/push, identified by
v0.0.2-review; final remote SHA/CI receipts are reported at delivery. Source
publication does not deploy an application or grant visual approval. No V0.0.3
work is begun. [V0.0.3-PLAN.md](V0.0.3-PLAN.md) recommends the next bounded animated
3D character/action-interface experiment, subject to explicit owner authorization.
