# V0.0.6 village artwork and scene inventory

This noncanonical test village preserves the approved hybrid architecture:
illustrated terrain/cutouts, rigged 3D actors and lightweight 3D physical support.
It is not a permanent Serrian Tide location or a production asset library.

| Resource | Scope and preparation | Rights/provenance |
| --- | --- | --- |
| Existing environmental artwork | 13 registered definitions reused byte-for-byte, including terrain, cottages/workshop, oak, vegetation, rock and lantern | Preserved ENV records and immutable existing PNGs |
| Tavern | One original1254pxRGBA cutout; standard896px/low384px derivatives | VILLAGE-001; prompt record and registered hashes |
| Store | One original1254pxRGBA cutout, reframed through imagegen for transparent padding; same derivative sizes | VILLAGE-001; original generation/edit disclosed |
| Well | One original1254pxRGBA cutout; same derivative sizes | VILLAGE-001 |
| Furniture/support | Merged indexed lit vertex-color meshes for table, chair, counter, shelf, bed, crate, barrel and fence; no textures | Project-authored geometry/shader, no external furniture assets |
| Character bodies/clothes/props | Existing two fits and both quality GLBs, unchanged | Preserved CHARACTER/APPEARANCE CC0-source preparation |
| Improved motion | External 215,276-byte authored-animation retarget package, three movement loops and two carry references; six retained source clips | ANIMATION-001, Quaternius free Standard CC0; no mannequin geometry |

The three new source cutouts total 6,984,250 bytes. Nine new PNG artifacts include
their six derivatives; no earlier PNG/GLB is replaced. Exact dimensions, hashes,
anchors, footprints and file sizes are registered in `assets/manifests/village.json`
and `assets/licenses/village-provenance.json`. The source prompts live in
`assets/source/village-art-prompts.md`. Test-art provenance does not imply a
copyright/legal conclusion or owner artistic acceptance.

`assets/scenes/village` contains 130 independently served JSON definitions:
64 graphical chunks,64 physical chunks and the two world registries. The catalog
registers 16 artwork identities. The recipe in `scripts/village.ts` reproduces
them with `npm run village:check`. SHA-bound scene definitions retain LF bytes.
Coordinates are signed16m owners. The physical world defines its demonstration
edge separately; it is not a global future dimension constraint.

The square centers on a well. Stone/dirt paths connect three enterables (tavern,
workshop and store), four solid cottages, woodland and a raised0.96m terrace with
a ramp and six0.16m stair treads. Eighteen data road segments blend the reused terrain.
Sixteen furniture records include three outdoor fence sections. Interior floors,
short walls and roof/facade cutaways are data-derived; furniture uses separate
authored collision footprints. Art contact anchors do not derive gameplay sizes.

Three route definitions demonstrate walking and timed pauses. The UI allocates
0/1/3 background travelers plus the foreground traveler. They deliberately mirror
the current validated body, wardrobe, props and graphical quality rather than
pretending to be persistent distinct NPC identities. Hidden travelers freeze
when support is unloaded. There is no actor-actor collision, persistent memory,
AI provider, mechanics or authoritative world intervention.

Preparation checks remain bounded: `node scripts/village-assets.mjs` reproduces
prepared art, `npm run village:check` verifies scene registrations, and
`node scripts/village-animation.mjs check` verifies motion/rights/rig/server
resources. Published artifacts require a new revision if bytes change; source
authoring flags refuse replacement of tracked scene artifacts. Full motion
reproduction requires the separately documented pinned Blender toolchain.

Known visual limits include baked illustration lighting versus procedural
furniture, binary-alpha foliage, whole-facade cutaways, coarse rectangular
furniture barriers and no individual slope/stair foot IK. Final scale, detail,
camera, movement and grips remain owner decisions.
