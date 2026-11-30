# Hybrid asset standards

## V0.0.7 consolidation

Preserve every published V006 illustration/model/animation/source/license byte.
The expanded example has a separate reproducible directory and registries;
original64 graphical/physical owner pairs are reused byte-for-byte. New outer
owners repeat existing compatible art with independently authored trunk support.
The initial recipe refuses tracked destinations even with an explicit initial
unpublished-revision flag. No mass content or inferred image collision is added.

Parallel texture staging reserves in-flight count/estimated bytes and coordinates
same-hash work before committing a complete validated batch. Cache hits retain
registration/dimension/alpha checks. Quality profiles change presentation
resources/budgets, never physical placement, dimensions or future gameplay state.
The shield refinement is a bounded reversible runtime overlay, not a rewritten
animation asset or a new attachment/socket registration. Source and rig rights
remain those of the existing inventory. Review limits remain explicit.

## V0.0.6 village and animation subsets

Village catalog/profile remains separate from preserved environment catalog3.
It registers13 exact reused definitions and3 new original test cutouts with
immutable source/standard/low PNGs, hashes, dimensions, contact anchors and
VILLAGE-001 provenance. Floor/door/collision/furniture records remain independent
of artwork. See VILLAGE-INVENTORY.md; no mass production or permanent canon.

Animation manifest/package1 is an external, immutable, hash/byte referenced
animation-only resource. It must match every named rest/parent in the existing
53-bone rig and reject foreign profiles/authority. CC0 source, six retained source
clips, three runtime loops, two upper-body references and the exact preparation
report are inventoried in ANIMATION-001.md and ANIMATION-PIPELINE.md. Keep source
motion, adapted motion and residual foot/grip limitations distinct. Never replace
earlier GLBs to update movement. The original technical gait remains available.

## V0.0.5 physical presentation profile

The explicit V005 request supersedes the earlier implementation stop for this
bounded study. Separate physical schema1 defines surfaces/footprints/elevations/
doors/floors independently of illustrations and GLBs; [PHYSICAL-WORLD.md](PHYSICAL-WORLD.md)
records ownership, authoring and immutable revision rules. Three spatial alpha
bands retain depth-buffer occlusion for the fixed camera; future art needs clean
alpha, ground anchors and deliberately prepared depth/roof/interior layers.
Support geometry is data derived. Existing V004 artwork/models remain unchanged;
no new external assets or mass production. All owner graphical gates remain pending.

## V0.0.4 bounded modular profile

Catalog5 adds separate compatible body, garments, hair and rigid props while
preserving prior1/2/3/4. APPEARANCE-PIPELINE.md defines the implemented subset:
exact named rest/inverse binds/clips; immutable standard/reduced GLBs; palettes,
named regions/layers/coverage; visual sockets; provenance and bounded ownership.
One live skeleton/player drives compatible garments. Props use actual bone
attachments. Physical dimensions and visual compatibility confer no mechanical
reach, protection, inventory ownership or eligibility. No alternate anatomy,
retargeting, automatic fitting, cloth simulation or general importer is claimed.

The12-resource/30-file collection is provisional test art, including mandatory
base underwear and the female chest wrap. Two adult body fit IDs share the exact
53-bone profile/revision, with fitted linen/trousers/chest variants and declared
shared extremities. Seven bone-local anchors include waist and shoulders. Future
head/facial hair, glove/leg/shoulder armor, cloak, morph/marking and alternate
anatomy extensions are provisional in APPEARANCE-PIPELINE.md. Current JSON
definitions pin registered revisions/hashes and reject unavailable reconstruction.
Future canon definitions reference visual IDs separately. Source
preparation is reproducible with optional pinned Blender/MPFB tools; runtime
clients install neither. Existing V003 files remain immutable. Supplement003
authorizes this slice and stops before V005 implementation; mass assets/full
Creator Studio still require the full combined owner graphical approval gate.

## V0.0.3 bounded character profile

Character schema4 adds independently delivered GLB2 standard/reduced files,
immutable ID/revision/hash/bytes, measured physical envelope, ground/orientation,
exact skeleton/rest profile, semantic clips, materials/textures, attachments and
license provenance. Earlier GLB1/PNG2/environment3 are preserved. Only
`serrian.humanoid.mh-game.v1` with53 named bones and Idle/Walk/Run is currently
supported. No unrestricted glTF URI, custom extension, arbitrary importer or
retargeting is allowed. Limits and actual binary validation live in shared
contracts/character.ts, not filename trust alone.

Source is1.82m adult male, A-rest, +Y up/+Z forward at export, max4 normalized
influences,17 separate skinned meshes,8 core PBR materials and no image textures.
Body/clothing independence and hand/back/head descriptors establish future swap
boundaries without implementing coverage, equipment or body libraries. Details
and runtime ownership are in [CHARACTER-PIPELINE.md](CHARACTER-PIPELINE.md).
Manifest/preparation/provenance carry actual counts/hashes. Released content is
immutable; unsupported profiles fail closed.

Architectural Supplement 001 governs this design. V0.0.0 established conventions;
V0.0.1 adds a bounded runtime PNG preview and three original AI-generated test
artifacts. V0.0.2 adds a reusable bounded environmental catalog and thirteen
coordinated original test assets. The original primitive scene/favicon remain. No complete production
catalog, character system or visual-pipeline approval is implied.

## Organization and supported catalog scope

One unified catalog must describe the following, without rigidly separating asset
types that belong in the same 3D environment:

| Resource family | Intended artifacts and role |
| --- | --- |
| Environmental illustration | PNG/WebP terrain, buildings/architecture, trees/vegetation, furniture, decorations, dungeon art and scenery; icons and portraits |
| 3D models | GLB/glTF characters, creatures, rigged base bodies, clothing/armor, weapons/shields, hair/accessories; selected environmental models |
| Skeletal animation | Reusable clips/resources with skeleton/profile compatibility, semantic clip names and loop/root-motion metadata; exact package format pending |
| Materials/textures | Model materials and textures, illustrated surfaces and quality variants with explicit color/alpha policy |
| Physical support | Lightweight terrain/elevation/walls/stairs/water/depth support and collision/navigation geometry or data, separate from visible artwork |

GLB/glTF remains the portable 3D interchange direction; it is no longer the
exclusive asset-catalog file family. The legacy GLB schema v1 remains supported;
assetManifestSchema also accepts artwork v2, environmental asset v3 for bounded
PNG cases, and character v4 for the documented standalone rigged GLB profile.
Catalog v1, strict provenance registration and runtime PNG validation are
implemented for the preview. Bounded GLB/native embedded animation loading now
works for one character profile. WebP, general glTF packages/retargeting and the
complete production catalog remain future work.

V0.0.2 asset3 records category/display name, original source image metadata,
prepared quality variants with independent filenames/hash/byte count/dimensions,
physical visual extents/anchor/offset, rendering/transparency, yaw0 orientation,
descriptive footprint, fixed Compatibility/elevated-camera profile and matching
ENVIRONMENT-001 provenance. Catalog1 enforces unique identities/revisions/files
and stable physical placement across art-only revisions. PNG remains the only
implemented illustration format;8MiB/2048px bounds are enforced.

Generated originals and technical1024px/384px PNG variants coexist under
assets/runtime/environment; source/generation/preparation records are in
assets/source/environment-art-prompts.md and assets/licenses/ENVIRONMENT-001.md.
Sharp0.35.6/Lanczos3 preparation preserves originals and creates immutable
versioned files. Source resolution and prepared dimensions are not world units.
Hash-referenced chunk JSON retains LF bytes through the existing .gitattributes;
checkout newline conversion must not invalidate its recorded SHA-256.
The low-quality scene downloads smaller files directly, shares resident textures
and preserves the same physical mesh/anchor transforms.

Raw terrain edges are not pixel-perfect matches. The world-space mirrored/clamped
and offset sampler handles edge discontinuities; repeating composition, blend
softness and perceived seams remain browser/owner review concerns. Camera-facing
cutout extents do not define full 3D building volumes or gameplay collisions.
The registry is a bounded original-test-art package, not an unrestricted importer.
New license/provenance families need review before third-party packages are used.
See [the schema review](V0.0.2-SCHEMA-REVIEW.md) and
[registration guide](WINDOWS-V0.0.2.md).

Keep assets/source for editable illustration/model sources; assets/runtime for
approved portable artifacts; assets/manifests for metadata/package references;
assets/licenses for provenance; and assets/previews for approved small references.
Do not add empty production packs or fabricate hashes/licenses for missing assets.

## Identity, packages, provenance and independent updates

Use permanent logical IDs of the form `serrian.<kind>.<descriptive-name>` and
positive immutable revisions. Retain artifact SHA-256 and license-record identity.
A versioned package groups catalog entries, artifact hashes, dependencies and
compatible profiles; exact package format/schema is unresolved. Logical identity,
package/artifact revision, content schema and application/protocol version are
separate. Never silently replace revision bytes or reuse an ID for another concept.

Record creator, source URL or original creation evidence, exact license/version,
acquisition date, permitted use/distribution, changes, attribution and hashes.
Verify rights for artwork, model, texture and animation dependencies. Unknown
provenance blocks import. This pass grants no public Serrian Tide asset license.

Art-only updates must publish new immutable artifact/package references and load
at runtime without recompiling Next, Node or the Godot client. Existing templates
and campaigns pin their revisions until explicit upgrade. Loading a newer
illustration must not alter physical placement, collision, canonical mechanics
or historical campaign state. Engine/renderer code changes remain application
changes. Version mismatch, failed fetch or unsupported resources must fail
explicitly rather than silently substituting incompatible art.

Future loaders must enforce approved origins/paths, resource type, dimensions,
download/decoded-size limits, dependency bounds and hashes before use. GLB/glTF
external dependencies must not escape approved package paths or fetch arbitrary
hosts. No user-supplied scripts, executable Godot resources or unrestricted
shaders. The bounded PNG loaders enforce their documented checks today; these
broader requirements do not claim that GLB/glTF dependencies or arbitrary
production packages can already be imported safely.

## Required metadata design

The following are semantic requirements, not a committed field-name or database
schema. Review versioned definitions and cross-language fixtures before coding.

| Metadata | Required meaning / separation |
| --- | --- |
| Identity/provenance | Permanent asset ID, immutable package/artifact revision, hash, schema version, license/attribution and dependencies |
| Physical dimensions | World-space width/depth/height in metres; distinct from pixel width/height and visible transparent margins |
| Placement anchors | Ground/contact or attachment reference; explicit units and coordinate convention for 3D anchors and normalized image anchors |
| Collision footprints | Physical footprint/volume or reference, elevation/floor relation and navigation support; never inferred solely from image bounds/alpha |
| Visual offsets | Rendering transform relative to physical anchor; distinguish world-space offsets from image crop/anchor data |
| Rendering type | Illustrated surface/cutout, model, support geometry or reviewed mixture; exact enum and compositing method pending |
| Orientation restrictions | Supported views/perspective, permitted rotations and mirror policy; no arbitrary camera-facing assumption |
| Quality variants | Per-variant artifact/hash/bytes/pixel dimensions/material or model detail; same identity, physical dimensions and anchor semantics |
| Compatibility | Skeleton/body/garment/attachment/animation and material/render-profile versions, dependencies and coverage/hide-region information |
| Animation | Semantic clip names, profile, loop/root-motion flags and supported transitions; no canonical movement speed/combat effect implied |

One Godot/glTF world unit remains one metre; the 3D runtime is right-handed with
+Y up and a documented root orientation. Verify Blender Z-up conversion and
character visual front through an axis/scale fixture before production. No race
heights, body dimensions, chunk sizes or final character-facing convention are
invented here.

Logical grids, snap spacing, world measurements and collision are independent
of art resolution. The prior 32×32 pixel-art standard is superseded. Do not choose
a replacement fixed pixel tile size or bind pixels-per-metre into world identity.
Terrain may use large illustrations, blended regions and modular components as
reviewed; avoid visibly repetitive small tiles and verify seamless chunk edges.

## Character composition

Build from customizable rigged adult base bodies, not permanently dressed models.
Accommodate multiple adult body types/proportions, races, skin/hair/facial choices,
independently removable clothing, interchangeable armor, visible weapons/shields,
layered accessories and real-time appearance updates. No particular race, anatomy,
skeleton hierarchy or canonical measurements are selected by this document.

Each approved body/skeleton profile must define rest pose/axes, bone hierarchy,
attachments and supported animation compatibility. Garments/equipment must declare
technical fit, body/skeleton dependencies, layering and coverage/mesh-visibility
rules to prevent clipping and maintain appropriate body coverage during swaps.
Do not assume one skeleton, retargeter or garment fits every body/race. Exact
profiles, fit strategies, visibility masks and animation vocabulary require proof.

Appearance is independent of mechanical progression. Catalog compatibility is
technical/visual, not a character-class filter. Do not invent class restrictions
or grant mechanical equipment/stats from a visual swap. Future canonical mechanical
eligibility/effects remain separately reviewed server authority.

## Illustration, camera and physical support

Aim for high-quality illustrated fantasy environments, detailed natural characters,
smooth animation, seamless terrain and a modern interface. A fixed/restricted
elevated view with adjustable zoom is the initial recommendation. Projection,
angle, zoom limits, permitted rotations, interior cutaways and final camera are
unresolved until owner approval following a visual demonstration.

Art must record its intended perspective/orientations. Test that character
proportions, ground contact, shadows and lighting agree with the illustration.
Determine baked-light vs runtime-light policy, alpha edge/filtering behavior,
layer splitting/depth/geometry proxies, behind-object occlusion, elevation/stairs
and interior/floor visibility in the actual browser pipeline. No alpha/sorting/
billboard/shadow method is finalized merely by naming these risks.

Lightweight geometry may support ground, terrain relief, walls, stairs, water,
collision, navigation, lighting and depth. Environmental full 3D is allowed when
it offers a meaningful advantage; record the rationale/quality cost rather than
enforcing an all-2D/all-3D environment. Keep visual and physical support revisions
explicit so an art update does not silently change navigability.

Texture dimensions/filtering/compression/alpha, illustration detail variants,
model LOD and animation quality must be measured on the named browser/device.
Quality changes must preserve physical placement, anchors and gameplay state.
Draw-call, texture/decoded memory, download, chunk-residency and animation budgets
remain unresolved until measurement; hybrid art is not proof of 4 GB support.

## Bounded import and approval procedure

1. Review license, intended camera/view and any canonical applicability. Record
   provenance before importing the minimum test assets.
2. Prepare editable source non-destructively. Export portable images/models and
   animation/profile references; do not pin a Blender/illustration pipeline without
   compatibility evidence.
3. Review the catalog contract and verify dimensions, anchors, offsets, permitted
   rotations, visual bounds, footprints and quality/rig dependencies.
4. Test runtime loading and independently revised art in Godot Compatibility Web;
   inspect perspective, alpha edges, terrain seams, depth, lighting, attachments,
   garment coverage and relevant physical support.
5. Measure source/transfer/decoded/texture bytes, visible quality, frame times,
   loading/eviction and multiple animated characters as they become available.
   Record unsupported browsers/hardware and failed evidence honestly.
6. Publish only a reviewed immutable revision with manifests/provenance; pin
   existing content and campaign references until an explicit upgrade.
7. Obtain owner approval of all ten combined graphical criteria in
   ACCEPTANCE-CRITERIA.md before mass asset production or full Creator Studio.
   Initial hybrid direction approval is already recorded; final visual/camera
   approval is not. Use bounded test assets until that gate passes.

## Implemented preview subset

PREVIEW-001 registers ground-r1.png and green/autumn tree-r1/tree-r2.png with
verbatim imagegen prompts and saved-byte hashes. The corresponding typed
preview-provenance.json must match every catalog file/hash; missing or mismatched
registration fails closed. These are project-UNLICENSED test outputs, not a
third-party/public-domain pack or an approved production collection.

scripts/artwork.mjs generates metadata from the actual files and changes only
the active tree revision through its explicit revision command. The running
server rereads the catalog; the preview's Reload active artwork applies it with
no application rebuild. Both tree revisions must share physical/anchor/offset/
orientation metadata. Current footprint: 3.6 m width, 4.4 m height, normalized
trunk-base anchor (u=0.5, v=1242/1254), zero visual offset and yaw 0. The ground is
14×12 m, center anchored. Original-detail and 512px quality textures share the
same world dimensions. Browser tests compare actual reported mesh widths.

No production asset authoring, Blender/Python export pipeline, character rigs,
marketplace, importer or Creator Studio is added. The original foundation scene
is preserved. V0.0.2 adds only its separately authorized environmental subset
described above. This is a historical V002 boundary: later V003 and Supplement003
authorization permit the bounded character/appearance slices. Current stop is
after the explicitly authorized V005 physical/audit milestone, with owner visual
acceptance still pending. See the current extension below.

## V005 independent physical support

Physical schema1 lives in its own hash-registered world/chunk JSON, without image/
model identifiers, pixel dimensions, visual anchors or graphical variants. Legacy
environment `physical` display dimensions never generate collision at runtime.
See [PHYSICAL-WORLD.md](PHYSICAL-WORLD.md) and its preimplementation schema review.
The original recipe explicitly authors supports, ramp, stair treads, barriers,
open/closed door footprints and floor IDs. No external art/license dependency was
added. New published revisions are immutable.

Enterable illustrations should separate facade/roof/cutaway and interior. Clean
binary alpha and deliberate depth bands/proxies support Compatibility Web depth.
The three-band oak reuses registered PNGs and spatial depth; it is not a free-
rotation/volumetric tree standard. Original procedural support shaders and reused
stone floor art are bounded demonstration adapters, pending owner review.
