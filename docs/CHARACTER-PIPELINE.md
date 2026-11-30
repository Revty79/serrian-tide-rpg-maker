# V0.0.3 character, rig and runtime content

One 1.82 m adult male test traveler uses the MPFB core CC0 body and game-engine
rig, with original separate test clothing/hair/eyes and original procedural
in-place Idle, Walk and Run clips. This is a natural-proportion technical study;
the owner has not approved production art, final gait, camera or character scale.
No paid asset or external animation pack is required. Quaternius Universal Base
Characters was evaluated as a publisher-CC0 alternative and was not imported.

## Preparation and ownership

Run `npm.cmd run character:tools`, then `npm.cmd run character:build -- --preview`.
Pinned Blender 4.5.17 LTS and MPFB 2.0.18 commit
`d0a32e57a7f915cb2f2b95410e2117648c7bbb7e` are build tools only. The portable
Blender archive is checksum-verified. `scripts/prepare-character.py` calls MPFB
services with factory startup/offline mode and workspace-local preferences.
It generates the model, weights, clothes and analytical gait; the owner need not
manually sculpt, rig or animate. Outputs/source blend go into ignored `.local`;
registered assets are preserved. See assets/source/character/README.md and its
preparation-report.json for the recorded recipe, hierarchy, parts and exports.

The MakeHuman source data/output is CC0; MPFB program code is GPL and remains
separately installed tooling, outside runtime assets. See the full source license,
CHARACTER-001.md and character-provenance.json in assets/licenses. Project scripts,
derived artwork and original clips remain project UNLICENSED test content;
source CC0 does not grant a new license to the entire project. Primary sources:
[MPFB license](https://github.com/makehumancommunity/mpfb2/blob/v2.0.18/LICENSE.md),
[MakeHuman licensing](https://www.makehumancommunity.org/about/license.html),
[evaluated alternative](https://quaternius.com/packs/universalbasecharacters).

## Geometry and animation convention

The registered profile is `serrian.humanoid.mh-game.v1`, with exactly53 bones and
recorded names, parents and local rest TRS. Root/pelvis/spine_03/head and the paired
thigh/calf/foot/hand chains are required. Source A-rest, four normalized weights
maximum, metre units, glTF +Y up/+Z forward; Blender source faces -Y. Model-node
yaw is independent of actor world position. Root motion is in-place. No automatic
retargeting or compatibility with a differently proportioned rig is claimed.

Seventeen skinned meshes keep body, linen tunic, trousers, boot shafts, rounded
shoes, belt, bracers, hair and facial parts separate. Eight core PBR color/roughness
materials need no image textures. This permits later removal/replacement without
making combined outfits an architectural requirement; no swapping/coverage UI is
implemented. Default clothes can clip at extreme joint poses and have no cloth
physics. Hands/head/back attachment descriptors name existing bones and local
positions, not a completed attachment/equipment system.

The generator bakes Idle 4 s, Walk 29/30 s and Run 19/30 s at 30 fps. Godot's native
AnimationPlayer evaluates bones; a separate controller selects semantic clips,
adjusts playback to presentation speed and blends over 0.18 s. Compatible future
models must satisfy this exact profile/rest/clip contract or use a separately
reviewed conversion/profile. Future attacks, spells and reactions can extend
semantic actions without changing input ownership; none are implemented here.

Export uses applied transforms, skins and sampled actions, embedded GLB binary,
no cameras/lights/morphs/external textures/extensions. Fixed triangulation and
canonical oriented-triangle ordering stabilize geometry. Two fresh builds matched
expanded geometry/material/skin data by named mesh, rest/hierarchy and animation
tracks; Blender container ordering/accessor deduplication still varies, so this
is semantic reproducibility, not byte-identical GLBs. Register each actual hash.
Reduction uses 0.52
collapse on larger body/clothing parts; small rounded parts retain geometry.
Runtime `GLTFDocument.append_from_buffer` uses named skin binds, creates a native
scene and verifies the real skeleton, animation player, clips and skinned meshes.
Web PCK contains loader code, not the model. No editor import plugin is required.

## Delivery and failure boundary

Character asset schema4 preserves schemas1/2/3. It records permanent ID/revision,
measured envelope, ground reference, orientation, rig/rest, semantic clips,
materials/textures, attachments, provenance and separate standard/reduced GLBs.
`npm.cmd run character:check` verifies both registered artifacts. The server serves
only registered safe real paths with bytes/hash and deep JSON/binary validation;
the website proxies only those read routes. Manifest is fresh; immutable GLB HTTP
cache is private1h. No upload, arbitrary URL or remote code loading exists.

Bounds include 8 MiB/model, 64 KiB manifest, 1 MiB GLB JSON, 100k vertices/triangles,
24 meshes/192 nodes/1024 accessors and the exact 53-bone supported profile. Reject
URI buffers, external textures, executable extensions, malformed lengths, cycles,
invalid indices/nonfinite values, unnormalized weights, unsupported joints,
inconsistent rest envelope/material/stat/animation data and missing provenance.
Browser bridge validation repeats integrity checks before Godot import. A bounded
two-template LRU caches immutable hashes; one live model is owned by an actor
outside chunk nodes. Reload creates a candidate and preserves the previous body
and position on failure. Initial failure unmounts the incomplete engine; retry is
explicit. Quality prepares the model then commits successful scenery/model state.

The trusted local `npm.cmd run character:revision -- 2` demo changes material data,
writes new GLBs/provenance first and atomically publishes the manifest last; it
rejects nonincreasing revisions and existing filenames. It is not a general asset
importer. Never overwrite a released revision. Browser regression tests reserve
9001/9002, restore exact original metadata in finally and refuse stale test files.

## Presentation and future authority

Input creates versioned 0.0.1 local intentions. `presentation-movement.gd` owns
normalized axes, acceleration 8/deceleration 10 and smooth yaw at noncanonical
1.8/3.6m/s. `character-animation.gd` consumes movement state; renderer consumes
both. Local external intentions have monotonic sequence and 750 ms lease. Canvas
focus, Escape, blur and mode changes release held keys. All state is disposable,
nonpersistent and explicitly `local-presentation-only`.

The future server must validate identity, campaign, delegation, permissions,
mechanics, state preconditions and idempotent commands before producing accepted
action state. Human, deterministic NPC and AI NPC controllers will request the
same supported actions. Human/AI GOD intervention must use those permissioned
interfaces. Neither preview intent nor hello authenticates or authorizes play.
No AI provider, inference, persistent memory, gameplay database or canon is added.
Supplement 002's campaign/viewpoint facts/beliefs/rumors/secrets and independent
local/cloud provider boundaries remain unchanged.

## Camera, ground and streaming limitations

Candidate orthographic~35°, yaw0, zoom8–18m starts at 12 m for the character;
environment reference starts at its existing18m. Follow smoothly tracks actor;
inspect pans separately. No free rotation. Actor y=0 and a lightweight alpha
contact shadow give a flat-ground reference. Foot telemetry is ankle height,
not a foot-contact solver. Gait can slide; elevation, collision, obstacles,
stairs/interiors, navigation and full natural lighting/occlusion await V0.0.5.

Buildings/trees retain their metre extents and normalized anchors. The~1.82m
traveler is small against 4.5 m trees/4.8 m houses; illustrated planes can hide it
using existing depth/alpha-scissor treatment. That is partial fixed-view overlap,
not volumetric building collision or accepted natural occlusion. The real Web
captures/recording are offered for owner scale/perspective/gait review.

Sixteen-metre signed chunks retain ownership and immutable refs. Actor is outside
chunk replacement;8m lookahead preloads nearby 25 chunks with bounded 49 active/
98 transient upper caps. Missing required ownership stops at the last loaded
boundary with a recovery status; failed center does not continuously retry.
Returning to follow/reload permits retry. World boundary ±31 m is a test boundary.
Texture 32/96 MiB estimate and JSON 64 caches remain bounded. One exact serialized
catalog/world validation pair is memoized per iframe; every chunk, ref and hash
is still checked. Metadata worker concurrency is measured separately; this is
not permission to omit validation or reduce artwork fidelity for a benchmark.
