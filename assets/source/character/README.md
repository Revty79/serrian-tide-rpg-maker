# Reproducible humanoid preparation

The original project procedure is [prepare-character.py](../../../scripts/prepare-character.py).
It calls pinned MPFB build-tool services on core CC0 data; it does not require the
owner to sculpt, paint weights or manually create animation keyframes. Model,
material and animation data remain separate from gameplay mechanics.

On Windows, prepare the optional build tools with `npm.cmd run character:tools`,
then run `npm.cmd run character:build -- --preview`. Exact pins are in
toolchain.json: Blender 4.5.17 LTS and MPFB 2.0.18 at the recorded Git commit.
This uses factory startup, offline mode and workspace-local Blender config and
extension directories. No preferences/network MakeHuman connection is required.
The normal application and players do not need these authoring tools.

The command writes review GLBs and an editable source blend into ignored
`.local/character`, preserving the registered runtime files and manifest. The
registered artifacts are under assets/runtime/character and checked by
`npm.cmd run character:check`. Do not overwrite a released revision in place.
Publish a newly prepared immutable revision through the reviewed operator
workflow; the runtime loader must reject mismatched metadata or hashes.

The report records the actual source macro settings, bone names/hierarchy,
heads/tails, part inventory and export settings. The source uses MPFB's adult
base/game-engine rig, normalizes its height to 1.82 m, removes helper geometry,
keeps the body and test clothing as distinct mesh nodes, limits weights to four
normalized influences and exports in-place Idle/Walk/Run clips. GLB conversion
uses +Y up/+Z character forward; the application turns that model in world space.
Bone calculations use armature-space head/tail vectors; mixing these with the
parent-relative DataBone.vector caused a rejected early preparation result.

Explicit fixed triangulation and canonical oriented-triangle order preserve
winding/geometry; the runner fixes Python's hash seed. Blender still varies
container ordering/accessor deduplication: repeated outputs are semantically
equivalent, not byte-identical. Registration pins each actual file hash.
Standard/reduced files are separately exported, with reduced geometry
at a 0.52 collapse ratio for larger body/clothing parts, preserving small rounded
parts. Materials are core glTF PBR colors/roughness; this first character
has no image textures. This is a bounded compatible rig study, not a finished
character creator, production outfit library, calibrated mocap library or final
art/camera approval. Full coverage, equipment binding, alternate anatomies,
retargeting and reviewed animation expansion remain later work.

See [CHARACTER-001](../../licenses/CHARACTER-001.md) for source/output licensing
and [character.json](../../manifests/character.json) for actual artifact statistics.
