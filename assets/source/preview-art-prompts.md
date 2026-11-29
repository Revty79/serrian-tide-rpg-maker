# Preview artwork prompts — V0.0.1

Created 2026-11-29 with the built-in `image_gen.imagegen` tool in default mode.
These three images are bounded original AI-generated pipeline-test assets, not
an approved production collection or Serrian Tide canonical content. No CLI/API
fallback, external artwork reference, image search, raster postprocessing or
third-party art pack was used. The second tree revision is an imagegen edit of
the first. Copies in this repository preserve the generated PNG bytes.

The requested approximate 1024 square size produced 1254×1254 outputs. Use the
actual dimensions in manifests; physical dimensions and anchors must remain
independent of these pixel dimensions. Runtime quality reduction may be measured
by the application; there are no pre-generated quality variants in this set.

## Ground revision 1

Saved artifact: `assets/runtime/preview/ground-r1.png`.

```text
Use case: stylized-concept. Asset type: high-quality illustrated terrain texture for a small browser hybrid 2D/3D fantasy garden demonstration. Primary request: create one square 1024x1024 painterly ground image viewed directly from overhead. Irregular worn sandstone and slate garden stepping stones form a gentle winding path through richly painted green grass, fine moss, tiny meadow plants and subtle exposed earth. All detail is ground-level only so it can map onto a flat 14 by 12 metre ground plane. Contemporary detailed fantasy game illustration, softly textured natural brushwork, attractive restrained colors, soft diffuse warm upper-left light, coherent surface scale. The whole image is ground material; no horizon, no perspective scene, no trees, buildings, furniture, characters, border, UI, text, logos or watermark. Avoid low-resolution pixel art, oversized obvious repeating tiles and photorealism. Render square, fully opaque.
```

## Tree revision 1

Saved artifact: `assets/runtime/preview/tree-r1.png`.

```text
Use case: stylized-concept. Asset type: one transparent illustrated environment cutout for a browser hybrid 2D/3D fantasy garden. Primary request: one whole mature garden tree, appealing rounded branching canopy of richly painted green leaves, visible textured warm-brown trunk, subtle twisting branches and a clear narrow trunk base. Detailed contemporary painterly fantasy game artwork, natural believable tree proportions, softly shaded foliage, gentle warm light from upper left. View from a restricted elevated three-quarter camera about 35 degrees above the horizon, no dramatic perspective. Complete tree isolated and centered with generous clear transparent padding; trunk base precisely near bottom center. Square image around 1024 pixels, maximum 2048. Genuinely transparent background with clean alpha edges and transparent spaces between foliage clusters. No backdrop, sky, ground rectangle, ground patch, cast shadow, horizon, text, UI, logos or watermark. No pixel art, cartoon face, character, architecture or extra objects. Maintain a coherent scale and light suitable for a hand-painted mossy garden path.
```

## Tree revision 2

Saved artifact: `assets/runtime/preview/tree-r2.png`.

```text
Use case: precise-object-edit. Asset type: alternate seasonal revision of the supplied transparent fantasy garden tree artwork for a runtime asset-replacement demonstration. Edit target: the provided tree image. Change only the green leaf colors to a coherent autumn palette of warm golden ochre, copper and amber with some muted russet accents. Preserve the exact tree silhouette, trunk and branches, proportions, placement, bottom-center trunk base, canvas dimensions, detailed painterly style, upper-left lighting, transparent background and clean alpha gaps. Do not add ground, shadow, scenery, extra leaves outside the existing silhouette, objects, text, logos or watermark. The result must have genuine alpha transparency, not a checkerboard or solid background. This is the same tree in a different foliage season; no other structural or stylistic changes.
```

The green and autumn trees were visually inspected after generation. The scene
must still verify alpha filtering, camera alignment, physical scale, ground contact
and preliminary depth behavior in the actual Godot browser export. Final camera,
artistic direction and production suitability remain owner decisions. Provenance,
hashes and basic file validation are recorded in `assets/licenses/PREVIEW-001.md`.
