# Physical world presentation study

V0.0.5 extends the existing hybrid character/appearance runtime at `/physical`.
The earlier `/appearance`, `/character`, `/environment` and `/preview` studies
remain separate regression references. One live rig/player supports both body
fits, existing layers/props, gait, camera and the new local physical controller.

## Data and boundary

The [preimplementation schema review](V0.0.5-SCHEMA-REVIEW.md) selects physical
schema1, presentation intention0.0.1 and bridge0.0.5. Definitions live under
`assets/scenes/physical`: one world index and64 hash-pinned16m signed chunk JSONs.
The independent server serves `/physical/world` and registered `/physical/chunks/…`;
the website proxies same-origin validated bounded bytes. Initial failure tears
down; invalid reload pauses travel and requires explicit valid reload. No write
endpoint, account, campaign persistence or original-app dependency exists.

Rectangular supports have floor IDs and independent start/end y, with flat, ramp
and stair kinds. Barriers have planar bounds and vertical extent; nonwalkable
rectangles and floor/interior boundaries are distinct. A door contains closed
and open leaf footprints plus a nearby interaction point. The supplied study has
one initially closed workshop door. State is ephemeral and resets on relaunch.
Its schema1 clearing profile rejects extra door owners and other initial states.
The exact supported interaction owner is chunk0,-1; more doors need a reviewed
profile/state extension. Rendered ramp bounds/axis/heights and both door-leaf
positions/extents come from the physical definitions. E ignores held-key repeat.
Opening/closing refuses occupied target footprints. A future accepted server
action can drive the same visual/physical state adapter; current controls establish
no locks, costs, skill checks, inventory requirements or permission.

Physical JSON never references PNGs, GLBs, graphical dimensions or anchors. Legacy
environment-catalog fields named `physical` describe image display dimensions;
they are **not** the new collision definition. Offline deliberate authoring aligns
the study's solids with recognizable scenery. Art replacement does not regenerate
physics. Visual adapters may consume physical IDs; no reverse dependency exists.

Collision coverage is deliberately authored for the central cottage/workshop,
marker, nearby rocks/log, lantern and two nearby oak trunks. Outer repeated tree
illustrations and soft vegetation remain decorative; this is not a complete
physical prefab library for every rendered instance. Publishing more usable
places requires deliberate physical placement and visual alignment review.

## Collision, elevation and navigation

`physical-motion.gd` resolves a planar .26m presentation circle against authored
rectangles, in displacement substeps no longer than.08m. Separate axis resolution
allows sliding. Support y is evaluated independently; the .27m demonstration
step tolerance accepts the authored treads and rejects abrupt platform sides.
These sizes,1.7m height and1.8/3.6m/s speeds are not canonical racial size, reach,
movement allowance or encumbrance. There are zero native collision bodies: this
is a measured kinematic query/controller, not Godot rigid-body simulation.

The .96m terrace has a four-metre west ramp and six .16m south stair treads. The
workshop uses a separately identified floor at.04m. Foot support, worn equipment
and smoothed camera y follow elevation. Gold lines identify the ±32m demonstration
limits. Required physical support across the circle and currently loaded graphical
chunks must be available; missing data never permits unrestricted travel.
Circle-to-chunk intersection checks every owning chunk touched by the footprint,
including asymmetric diagonal overlaps; it does not depend on cardinal samples.

Grounding is root/support positioning with the existing gait clips. Stair heights
change in authored tread increments; there is no per-foot IK, slope foot rotation,
cloth simulation or separate collision for swinging hands/shields/weapons. These
remain visual review limitations, not canonical reach or protection calculations.

`physical-navigation.gd` separates selected destination, computed path, local
execution and visible animation. It uses .5m cardinal A* within40 cells per axis
of the destination, at most6561 expanded nodes and256 waypoints, testing each
short segment through the same support/barrier queries. It searches outward from
the destination so an enclosed closed interior exhausts its small component.
No AI inference or gameplay approval occurs. Keyboard input takes over, Stop
travel cancels, data/door changes invalidate the route and unavailable paths reject.
Long-distance travel uses keyboard streaming; it is not a whole-world path service.

Future overlapping floors, bridges, underground spaces, explicit floor adjacency,
headroom, multiple doors/actors, dynamic obstacles, falling/jumping/climbing and
authoritative partial travel need reviewed extensions. This build's highest
support selection is appropriate only to its authored nonoverlapping elevation
study; independent y/floor IDs do not constitute a finished multi-floor solver.

## Rendering and lighting

Keep the restricted35degree orthographic elevated camera and8–18m zoom candidate.
The existing illustrated workshop facade hides when inside, or near its open
door, revealing an illustrated stone floor and lightweight cutaway wall supports.
The floor remains in the chunk; independently requested interiors are future
work. Cutaway visibility changes are intentionally immediate, pending owner review.

Oak images use three UV strips in one ArrayMesh surface. Small depths along the
fixed viewing ray preserve projected image alignment while giving canopy/lower
foliage/trunk different spatial depths. Alpha scissor writes normal depth instead
of relying on actor-distance sorting or arbitrary render priority. Real actor
motion, supporting geometry and depth-buffer comparisons determine occlusion.
The masks are binary; thin leaf edges can shimmer and the original painting has
no full volumetric depth. Free rotation would require differently prepared assets.
Future assets should supply clean alpha, ground anchors, separated facade/roof/
interior and optional authored depth bands/proxies, independently of collision.

Godot documents alpha scissor's performance/depth advantages and its lack of
semitransparent areas in its [3D rendering limitations](https://docs.godotengine.org/en/stable/tutorials/3d/3d_rendering_limitations.html).
This study uses Compatibility Web, without Forward+ transparency features.

The physical route uses its own lit terrain shader; earlier studies retain their
unlit terrain. Lit terrain/supports can receive directional/environment shadows;
illustrated cutouts retain their baked light rather than treating every painted
pixel as relightable solid geometry. The inherited warm directional/ambient pair,
local unshadowed lantern light and contact shadow form a bounded approximation.
Standard enables directional shadows within40m and one local light; low disables
both, retaining contact shadow and prepared low artwork/models. Procedural stone/
wood support shading is original project code; the interior floor reuses registered
stone art. No new external art, full3D building, GI, weather or day/night system.

## Ownership, failure and reproducibility

Active physical adapters match the graphical loaded set, at most49. Reuse retained
chunk adapters; dispose departed ones. Repeated doorway travel can shift distant
preload strips, so compare the actual interior adapter instance, live counts and
created/disposed balance rather than expecting no chunk work. The physical JSON
cache is bounded by the64 registered chunks and clears on explicit world reload;
quality replacement releases prior adapters/floor texture references. Exit destroys
the iframe and releases runtime caches. Partial counters do not prove driver/GPU
reclamation.

Both fresh responses and cached chunks must match the requested registered file,
coordinates, revision and hash. A valid hash alone does not establish ownership.
The asynchronous staging loop restarts if graphical commit generation changes
during fetches; only a stable complete candidate set is committed. Camera
inspection can unload the actor's area without creating an interior transition:
retain the last validated floor/cutaway state until its owner returns. Failure
pauses travel until explicit successful physical reload, including after unrelated
graphical refreshes; the existing scene remains visible during recovery.

`npm run physical:check` reproduces all65 exact JSON artifacts from the deliberate
`scripts/physical.ts` recipe and validates hashes/ownership. Initial authoring can
use `node --import tsx scripts/physical.ts --write`; replacement is refused for
tracked files even with `--replace-unpublished`. Publish new immutable files and
references for later revisions, index last. Never overwrite published content.
Native checks use `physical-check.gd` with the registered fixture directory; browser
checks use `npm run physical:test` and explicitly recover/restore temporary
revision9001 metadata in `finally`. Do not run mutating browser suites concurrently.

See [Windows launch/tests](WINDOWS-V0.0.5.md),
[performance receipts](PERFORMANCE-V0.0.5.md) and
[completion/limits](COMPLETION-V0.0.5.md). Owner artistic/gameplay and physical
hardware acceptance remain separate from these technical checks.
