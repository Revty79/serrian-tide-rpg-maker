# PREVIEW-001 — V0.0.1 original AI test artwork

Date: 2026-11-29. Provenance: created for this project with the built-in
image_gen.imagegen tool; prompts and edit relationship are preserved in
assets/source/preview-art-prompts.md. No third-party source artwork, asset pack,
stock image, trademark, character or canonical Serrian Tide race/location was used.

Rights status: these are original AI-generated project test outputs. The project
remains UNLICENSED pending the owner's licensing/distribution decision. No
public-domain or third-party license is asserted. This record is provenance,
not a completed legal/distribution review or an assertion of exclusive copyright.

| Artifact | Revision/purpose | Dimensions/type | Bytes | SHA-256 |
| --- | --- | --- | --- | --- |
| assets/runtime/preview/ground-r1.png | Ground test revision 1; detailed top-down mossy stone path/grass texture | 1254×1254 RGB PNG, opaque | 3322874 | f0724c640e0a28d56133bc6ace86a0c91904610300754b7ee4e9a64b8c0d9e4a |
| assets/runtime/preview/tree-r1.png | Tree test revision 1; summer green cutout | 1254×1254 RGBA PNG | 1864590 | 4b4273168e28af2e555b074bc6b19a043990cf466b0e6160dfedb92cc114e86f |
| assets/runtime/preview/tree-r2.png | Tree test revision 2; autumn foliage edit of revision 1 | 1254×1254 RGBA PNG | 1876297 | dcf43874b7dd29073547c6d4a45b283b9f331a0915b20ef469ef79479ce8669a |

The r2 prompt preserves the tree silhouette, trunk, branching, canvas, base anchor,
lighting and transparency while changing foliage to gold/copper/amber. Generation
does not prove pixel-perfect geometric identity; scene placement uses unchanged
physical metadata and a stable bottom-center anchor rather than image pixels.

Validation performed: generated-image visual inspection; PNG decoding and actual
width/height/pixel-format inspection via Windows System.Drawing; SHA-256 of saved
bytes. Both trees have alpha 0 at the corner and semitransparent foliage (sample
center alpha 250), so actual transparent-edge/depth behavior needs browser testing.
The ground is opaque. No raster resampling, alpha cleanup or color manipulation
was performed outside imagegen. The assets were copied from the tool's generated
outputs into this repository; temporary tool files are not referenced by runtime.

This small test set is not final demonstration-village artwork, a mass-production
pipeline, a character rig, a gameplay rule or owner visual approval. Runtime
renderer/loader metadata and browser acceptance remain the owning implementation's
responsibility. Keep physical dimensions, permitted orientation and anchors
explicit and independent of the 1254-pixel image size.
