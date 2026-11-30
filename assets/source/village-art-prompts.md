# V0.0.6 village artwork prompts

Date: 2026-11-30. Built-in image_gen.imagegen default mode was used for three new
original transparent test assets, with one targeted store-framing correction.
No paid service, CLI/API fallback, downloaded external art or named artist style
was used. Existing cottage/workshop PNGs were viewed before generation and passed
as style, material, lighting and elevated-view references, not edit targets.

Reference files (unchanged by this task):
- assets/runtime/environment/cottage-r1.png
- assets/runtime/environment/workshop-r1.png

These generic illustration studies introduce no canonical Serrian Tide location,
mechanics, permanent settlement, public asset license or final artistic approval.
Selected PNG bytes live in assets/runtime/village. Tool source paths and ignored
raw QA copies below are provenance only, never application runtime references.

## tavern-r1.png

Selected file: `assets/runtime/village/tavern-r1.png`.

Selected generated source:
```text
C:\Users\birev\.codex\generated_images\01a228de-1dd8-7793-a5f4-86eab05e6124\exec-b006aefd-35de-4314-8881-497e3601492f.png
```

Original generation prompt:
```text
Use case: stylized-concept. Asset type: ONE new transparent illustrated tavern exterior cutout for a bounded fantasy village game demonstration. Reference images: cottage-r1.png and workshop-r1.png are STYLE, MATERIAL, LIGHTING and ELEVATED-VIEW REFERENCES ONLY; preserve those files unchanged and create a distinct new tavern. Match their detailed modern hand-painted fantasy style, warm cream plaster, dark weathered timber frame, low limestone foundation, restrained moss, and neutral warm sunlight from upper left. Fixed candidate orthographic elevated front/right three-quarter view near35 degrees above ground, showing roof and front plus modest right side, front intended to face+Z; no dramatic perspective/lens. A welcoming two-storey tavern slightly broader/larger than the reference cottage, coherent simple massing, reddish weathered clay-tile gabled roof, one compact stone chimney, a visible wooden entrance near front center with a low threshold/step, a few modest shuttered windows, small attached porch detail. No lettering, signs, logos or emblems. Entire building complete and isolated, centered, foundation/contact base near bottom center; generous enough alpha clearance to avoid clipped roof/chimney but no excessive empty margin. Square about1024 pixels, max2048. Genuinely transparent background, clean alpha edges. No terrain rectangle, ground scenery, cast ground shadow outside building, trees, people, characters, UI, border, watermark or pixel art. This is a generic demonstration tavern, not a canonical Serrian Tide location.
```

## store-r1.png

Selected file: `assets/runtime/village/store-r1.png`.

Selected generated source:
```text
C:\Users\birev\.codex\generated_images\01a228de-1dd8-7793-a5f4-86eab05e6124\exec-35c9d43d-1941-491a-b746-4a9e44a32ecc.png
```

Original generation prompt:
```text
Use case: stylized-concept. Asset type: ONE new transparent illustrated general-store exterior cutout for a bounded fantasy village game demonstration. Reference images cottage-r1.png and workshop-r1.png are style/material/light/perspective REFERENCES ONLY, not edit targets; create a distinct new merchant building. Match detailed modern hand-painted fantasy art, cream plaster infill, weathered warm dark timber, low limestone foundation, restrained moss and neutral warm sunlight from upper left. Candidate fixed orthographic elevated front/right view near35 degrees above ground, roof and front plus modest right side visible, front intended+Z, no dramatic vanishing point. A modest village general store, broader lower facade than the cottage, weathered grey-blue slate gabled roof, one compact chimney, a clearly visible wooden entrance near front center, a wide attractive front display window with ordinary pottery/sacks visible, two small wooden crates integrated beside the facade, restrained attached awning above the shop window. Distinct merchant silhouette but coherent with the reference buildings. No signs, lettering, logos or emblems. Entire building complete isolated and centered, ground-contact foundation near bottom center, clean small transparent margin around full roof/chimney. Square about1024px maximum2048. Genuinely transparent background with clean alpha. No terrain/ground rectangle or landscape, no cast ground shadow outside structure, no characters/people, no UI, border, watermark or pixel art. Generic test-store artwork, no canonical Serrian Tide location.
```

Initial generated source (not selected for runtime):
```text
C:\Users\birev\.codex\generated_images\01a228de-1dd8-7793-a5f4-86eab05e6124\exec-430b3dc2-150b-4442-b7f6-dce7f219ce20.png
```

The initial store eave reached the right image border. One imagegen edit corrected
framing while preserving design, view and materials. The final selected bytes
replaced only this new, unregistered task output; the original generated copy
remains ignored at .local/village-art/store-generated.png. No existing published
asset revision was overwritten.

Targeted correction prompt:
```text
Use case: precise-object-edit. Edit target: the provided transparent general-store building cutout. Make only a careful framing correction: keep the same store design, material details, doorway/window/crates, proportions, elevated front/right perspective, upper-left lighting and painted style, but reframe the complete building slightly smaller within the square canvas so every roof eave and all facade/crate edges have clean genuine transparent clearance of roughly4 percent on all sides. Restore any tiny eave edge currently touching/cut by the right border. Preserve the full building structure and appearance otherwise; no new objects, no redesign, no colors changed, no extra scenery. Keep square approximately1254px, clean alpha background and gaps, no ground rectangle/shadow, no text/logo/border/watermark. The whole store must be completely inside the image, not touching or clipped by any edge.
```

## well-r1.png

Selected file: `assets/runtime/village/well-r1.png`.

Selected generated source:
```text
C:\Users\birev\.codex\generated_images\01a228de-1dd8-7793-a5f4-86eab05e6124\exec-4944130b-9cb3-483b-9591-70771d89eb76.png
```

Original generation prompt:
```text
Use case: stylized-concept. Asset type: ONE new transparent illustrated central village stone well cutout for a bounded fantasy game demonstration. Reference images cottage-r1.png and workshop-r1.png are STYLE/MATERIAL/LIGHTING/ELEVATED-VIEW references only, not edit targets. Match their detailed modern painted fantasy illustration, believable natural proportions, warm worn limestone and weathered dark timber, restrained moss, neutral warm upper-left sunlight. Fixed orthographic elevated front/right view near35 degrees above ground, front intended+Z, no dramatic perspective. Primary object: a compact circular low stone well ring built from pale weathered limestone blocks, open dark center, two sturdy timber uprights supporting a small simple gabled canopy of warm brown/red wooden shingles, horizontal wooden winding spindle, coiled rope and one small wooden bucket attached within the structure. Cohesive simple silhouette suitable as a small village-square landmark that a character can walk around. Entire well and canopy complete isolated centered, near-bottom-center ground contact, small clean transparent margin around all parts. Square about1024px maximum2048. Genuine transparent background, clean alpha gaps between posts and canopy. No surrounding terrain, paving circle, ground rectangle, cast ground shadow outside object, landscape, people, lettering, logos, signs, UI, border, watermark or pixel art. Generic original test prop, not a canonical location.
```

## Local raw QA copies and preparation

- .local/village-art/tavern-generated.png
- .local/village-art/store-generated.png (unselected border-contact output)
- .local/village-art/store-selected.png (selected correction)
- .local/village-art/well-generated.png

The selected originals were copied without external raster editing, cropping,
resampling or alpha manipulation. Read-only Sharp decoding inspected dimensions,
channel/alpha values and visible bounds; SHA-256 was measured from saved bytes.
No local project/native build or GPU/native preview was run by the artwork task.
The owning build may separately prepare standard/reduced runtime derivatives
through the established pipeline, with independent hashes/bytes/dimensions.
