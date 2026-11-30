# VILLAGE-001 — V0.0.6 bounded AI test artwork

Date: 2026-11-30. Three original village-study cutouts were created with the built-in
image_gen.imagegen tool: tavern, general store and roofed stone well. Existing
cottage/workshop images were used only as viewed style/material/light/perspective
references. Exact prompts, generated source paths and the one store-framing edit
are preserved in [village-art-prompts.md](../source/village-art-prompts.md).

Rights status: original AI-generated project test outputs; project remains
UNLICENSED pending the owner's licensing/distribution decisions. No public-domain,
third-party asset-pack license, exclusive copyright or completed legal/distribution
audit is asserted. No paid services or uncertain external animation/art downloads
were used. These are generic demonstration buildings/landmark, not approved
permanent Serrian Tide canon or a mass-production collection.

## Selected originals

| Artifact under assets/runtime/village | Dimensions/type | Bytes | SHA-256 |
| --- | --- | --- | --- |
| tavern-r1.png | 1254×1254 RGBA PNG | 2616669 | 5602bb1e8259b7da88ef0b1a6eb3f17d05d2e4b07515c1d6a7407a7272caa096 |
| store-r1.png | 1254×1254 RGBA PNG | 2330320 | 91f33af726e4272be75e0c2909af8c2bc60968f972d8b691879c2ef026401ed5 |
| well-r1.png | 1254×1254 RGBA PNG | 2037261 | fff66c06e3f15b527976e45bd858f322de53aa99fb185304c687bd7d578b1de7 |

Total original bytes: 6984250. Each image contains
genuine transparent alpha 0 and opaque alpha 255. No checkerboard or solid-color
background substitutes for transparency.

| Asset | Alpha≥17 inclusive bounds [left,top,right,bottom] | Fully transparent pixels | Partially transparent pixels | Median nonzero alpha |
| --- | --- | --- | --- | --- |
| tavern | [26, 66, 1249, 1205] | 542742 | 1029167 | 253 |
| store | [42, 104, 1221, 1141] | 628754 | 942994 | 253 |
| well | [115, 11, 1139, 1233] | 787845 | 784057 | 252 |

Painted interiors are mostly near-opaque rather than uniformly alpha255; clean
edge/depth/shadow appearance must be verified in the actual engine material.
The selected store has clear borders after the targeted imagegen reframe.
Tavern/well and all earlier artwork remain byte-unchanged by that correction.

## Candidate display placement (not collision)

These are hand-reviewed starting values for the source-image display plane, not
approved building measurements or gameplay footprints. A normalized anchor uses
x from left and y from top. Display canvas dimensions preserve the square source
aspect ratio. The owning scene author must compare with character/doorway scale
and may adjust without changing image resolution. Collision, navigation, entry
triggers and roof/interior geometry must be authored and validated independently.

| Asset | Candidate contact anchor (x,y) | Suggested display canvas W×H, metres | Entry alignment note |
| --- | --- | --- | --- |
| tavern | [0.5, 0.962] | 9×9 | Entrance center approximately source x=0.44; doorway/step transform needs scene validation |
| store | [0.5, 0.911] | 7.8×7.8 | Entrance center approximately source x=0.58; doorway/step transform needs scene validation |
| well | [0.5, 0.984] | 3.4×3.4 | Low ring is the contact region; canopy width is not the collision diameter |

No collision shape, passage width, canonical movement allowance or mechanical
building dimension is inferred from the pixels or these display proposals.
The well illustration can serve a landmark walked around only when its separate
physical support/obstacle is correctly placed by the implementation.

## Style/light analysis and preparation recommendations

The new assets retain the reference collection's cream plaster, warm weathered
timber, worn limestone, moss accents and red/clay or grey/slate roofing. Light is
baked mainly from the upper left; cast darkness is mostly on right-facing/beneath-
eave surfaces. Tavern is a slightly larger two-storey mass with a clear front
entrance/porch; the store is a distinct broad merchant facade with a display window
and attached crates; the well reuses the stone/timber/roof palette.

The pictured roof/front/right depth is baked illustration. Prompted candidate
view is fixed/restricted orthographic near35° elevation, front toward+Z, matching
the current collection by visual reference. It is not a calibrated 3D projection.
Keep permitted rotation restricted; arbitrary yaw or moving to the back cannot
reveal new surfaces. Actual perspective, scale, foot contact, 3D support, doorway
alignment and camera/zoom consistency need browser scene review.

Recommended owning preparation:
- Reuse the established deterministic standard/reduced derivative pipeline and
  record derivative hashes/dimensions/bytes; preserve original PNG bytes above.
- Derive display offsets from explicit source anchors, not image pixel density.
  Use the same physical/display placement across texture-quality variants.
- Inspect alpha filtering, fringe color, depth writing and cutout shadows using
  the existing material policy before adding any new alpha-conditioning method.
- Keep collision/door/interior/roof-hiding definitions separate from illustrated
  bounds; transparent gaps and implied window/roof depth are not navigable space.
- Compare all buildings together at the actual candidate camera and with the
  modular character; these images alone are not final artistic/camera acceptance.

Validation by this task was limited to direct image inspection, read-only PNG
decoding, bounds/alpha metrics and saved-byte hashes. No browser/Godot, performance,
low-memory hardware or final graphical acceptance is claimed. No existing asset,
code, catalog, mechanics or production deployment was changed by this asset task.

## Additional original procedural furniture and fence geometry

Date: 2026-11-30. The separately delegated V0.0.6 furniture/support task adds
original code-native geometry in `apps/godot/scripts/village-furniture.gd`, its
tracked `.gd.uid`, and the shared `village-furniture.gdshader` plus shader UID.
No external model, furniture pack, image, texture or animation library was used.
These new sources remain project UNLICENSED; no new public/third-party license
or final visual acceptance is asserted. This section is distinct from the three
imagegen cutouts above.

API: preload the RefCounted script, instantiate one helper and call
`build(definition: Dictionary) -> MeshInstance3D`. Supported fixed kinds are
`table`, `chair`, `counter`, `shelf`, `bed`, `crate`, `barrel`, and `fence`.
Definitions provide id, kind, position `{x,y,z}`, positive size `{x,y,z}`, yaw
0/90 degrees, HTML color (default `#775338`) and floorId. Invalid kind/vector,
nonfinite coordinates, nonpositive size, unsupported yaw or invalid color returns
null. The owning scene schema still validates definitions; this is not an upload
or authoring API, canonical size standard or gameplay permission system.

Each valid item is one MeshInstance3D containing one indexed ArrayMesh surface
and no child nodes, textures or generated collision objects. Geometry is centered
locally on X/Z and starts at local Y0, fitting the authored size before the allowed
returned-node yaw. Position and yaw are applied to the returned node. The helper
retains no list of created items; the owning parent controls lifetime. A helper
shares one opaque spatial material across its items. Metadata includes
definition_id, kind, floor_id, triangles and presentation_only. Builds are
synchronous and use fixed recipes; no per-item input can increase recipe counts.

| Kind | Compound features | Triangles per item |
| --- | --- | --- |
| table | Four legs, apron rails, separated plank top | 132 |
| chair | Four legs, plank seat, rear posts, top rail and back slats; front +Z | 156 |
| counter | Plinth, panel sides/front/back, trim and plank top | 144 |
| shelf | Sides/back, four shelf boards and bounded colored book-shaped contents | 228 |
| bed | Legs/frame, headboard/posts, footboard, cream mattress/pillow and muted blanket; head −Z | 144 |
| crate | Core, edge framing and diagonal front/back braces | 180 |
| barrel | Fixed 16-segment bulged cylinder, alternating staves, two colored hoops and caps | 224 |
| fence | Two posts/caps, horizontal rails, three pickets and diagonal brace; span X | 120 |

The single spatial shader uses vertex colors and UV2 markers for subtle
object-local procedural wood grain along each part's longest axis. Fabric/books
and hoop colors bypass the wood grain. It keeps ordinary opaque Lambert-style
lighting/shadows and roughness, with no unshaded output, alpha surface or texture
downloads. Hoops are metal-colored rough surfaces rather than a separate metallic
material. This preserves one surface/material per item. The recipes are bounded
stylized test furniture, without bevels, custom LODs, animation, interaction logic
or a full interior/room editor.

Validation used the pinned Godot Standard 4.7.2 headless runtime and an ignored
targeted check at `.local/village-art/furniture-check.gd`. It constructed 48 meshes
across all eight kinds, three nonuniform dimension sets and both permitted yaws;
verified one surface/no child nodes, local bounds/baseY0, transformed position/yaw,
floor metadata, finite vertices/unit normals, clockwise winding, opaque vertex
colors, triangle counts and five invalid input cases. The first run found a crate
brace's Z-bound overshoot; its inset was corrected and the complete check reran
without errors. Final recorded output: `VILLAGE_FURNITURE_CHECKS=63773`, with the
triangle totals above. That counter includes per-vertex/triangle assertions and
is not a claim of 63,773 independently designed tests.

The mesh winding/attribute setup follows the official
[ArrayMesh](https://docs.godotengine.org/en/stable/classes/class_arraymesh.html)
and [SurfaceTool](https://docs.godotengine.org/en/stable/classes/class_surfacetool.html)
contracts. Headless data validation does not prove actual Compatibility GPU/Web
rendering, visual coherence, shadow quality or performance; owning integration
must verify those in the browser. No collision, walkability, door state, navigation,
inventory capacity, use interaction or canonical rule is derived from these meshes.

### Serialized-descriptor yaw regression and correction

The first owning Web village boot failed with a required-null-child error during
add_child and a subsequent WASM function/signature error. The original 48-mesh
construction check used native integer yaw values, so it missed the serialized
descriptor boundary. A targeted check of all 64 actual village-physical JSON files
confirmed 16 furniture definitions were incorrectly rejected: JSON.parse_string
produced float 0.0, while the integer constant array test `[0,90].has(0.0)` returned
false. Each actual descriptor failed both direct parse and JSON roundtrip before
the correction. This was an implementation/test-coverage defect, not invalid art
or a reason to weaken the scene schema.

The helper now separately requires an integer/float type, normalizes it to a finite
float and compares exactly with 0.0 or 90.0. It does not truncate, round, accept
epsilon ranges or permit strings/bools/null. Returned rotation uses the normalized
value. The eight fixed geometry kinds and all size/bounds rules are unchanged.

Targeted pinned 4.7.2 headless results after correction:

- 64 village-physical files scanned; all 16 actual descriptors built successfully.
- All 16 descriptors also built after JSON serialization/parsing roundtrip.
- All 16 kind×float-yaw cases (eight kinds with 0.0/90.0) built successfully.
- Twelve invalid yaw cases stayed rejected, including fractional/other angles,
  numeric strings, bool, null, NaN and infinity.
- The earlier 48 geometry constructions and vertex/normal/winding/bounds/metadata
  checks reran without errors; per-kind triangle counts stayed unchanged.

Ignored reproducible evidence: `.local/village-art/furniture-json-check.gd`,
`furniture-json-before.json` and `furniture-json-after.json`. The before receipt
records rejected IDs/reasons and exits 1; the after receipt has an empty failure
list and exits 0. Native JSON reproduction closes the confirmed helper-rejection
defect only. Re-export and actual Web lifecycle/rendering must be rerun by the
owning implementation before declaring the browser/WASM failure resolved.
