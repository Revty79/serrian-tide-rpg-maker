# Portable asset standards

V0.0.0 establishes conventions. Do not mass-produce assets. The only current
visuals are original Godot primitive meshes/materials in the foundation scene;
they are infrastructure placeholders, not art direction or skeletal acceptance.

## Organization, identity and provenance

- `assets/source`: editable source (.blend and supporting files when approved).
- `assets/runtime`: portable approved GLB/glTF artifacts, grouped by kind.
- `assets/manifests`: runtime metadata referring to immutable artifacts.
- `assets/licenses`: provenance, attribution and permission evidence.
- `assets/previews`: small approved reference previews only, not QA dumps.

Use logical IDs `serrian.<kind>.<descriptive-name>` and positive immutable integer
revisions. Never reuse an ID for a different concept; never silently replace
revision bytes. Store SHA-256, schema version, license-record ID and repo-relative
runtime path in an asset manifest. The shared strict manifest schema is a
foundation minimum, not a complete skeleton/animation format. Do not instantiate
a live manifest until its referenced artifact/hash/provenance exists.

GLB is the default portable runtime artifact (glTF 2.0); .blend files are source,
not runtime content. Avoid external texture paths when GLB can embed them.
Distribution licensing must cover both source and runtime use. Record author,
source URL or original creation evidence, exact license/version, acquisition date,
allowed uses, modifications, attribution and content hash. Unknown provenance
blocks import. No public license is granted to Serrian Tide assets by this pass.

## Adopted interchange conventions

| Area | Foundation convention | Approval still needed |
| --- | --- | --- |
| Scale | 1 Godot/glTF unit = 1 metre; apply Blender object scale before export | Race/body heights and proportions are canon/visual inputs |
| Coordinates | Right-handed runtime, +Y up; documented root orientation; engine camera forward −Z | Character visual front (glTF convention differs); prove importer/attachments with an orientation test asset |
| Placement | Ground-contact pivot for static props; root origin/identity transform unless documented | Modular snap grid, terrain elevations, tile/chunk size |
| Skeleton | Name/version a skeleton profile; no assumed cross-race compatibility | Hierarchy, rest pose, bone axes, deformation/retarget rules, body variation |
| Equipment | Stable named attachment sockets in the approved skeleton profile | Hand, back, hair, garment layering and hide-mask behavior |
| Materials | Small shared PBR set; opaque first; no custom executable shaders in uploaded content | Stylized palette, skin/hair system, alpha policy and shader features |
| Textures | Embedded portable textures; explicit color-space and dimension metadata | Per-class texture, draw-call and VRAM budgets after device measurement |
| Animation | Lowercase semantic clip names; record loop/root-motion flags | Final clip vocabulary, timing, blending and combat requirements |
| Collision | Separate simplified collision metadata; no automatic visual-mesh authority | Server collision representation, navigation and physics rules |
| LOD | Explicit named revision/profile per level; visual mesh separate from collision | LOD ratios, switch distances and browser quality profiles |

Suggested animation labels such as `idle` and `walk` are asset vocabulary only;
they define no movement/combat mechanics. No skeleton, animation pack, race body,
weapon dimensions or camera-relative facing is silently finalized. Blender is
Z-up; use the glTF exporter's conversion, then verify with an axis/scale fixture
rather than applying multiple manual rotations. An approved front-axis test is a
gate before modular-character asset production.

## Import/revision procedure

1. Review license and canonical applicability; record provenance.
2. Prepare source non-destructively; apply scale, simplify materials, name clips
   and attachment profile, and export GLB using a later pinned Blender version.
3. Check units/axes, pivots, texture references, animations, skeleton profile,
   collision and expected LODs in Godot Compatibility and in a Web export.
4. Measure bytes, surfaces/draw calls, texture memory, visible quality and runtime
   loading on the agreed target. Reject oversized/unbounded content.
5. Hash and publish a new immutable revision with its manifest/license entry.
   Existing campaigns keep their pinned versions until explicit upgrade.

Blender/Python pipeline code is intentionally absent until a minimal reviewed
asset is chosen. Python is reserved for deterministic export/validation helpers;
Godot resources/scripts are not accepted as untrusted runtime content.
