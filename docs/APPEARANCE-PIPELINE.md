# Modular appearance foundation

V0.0.4 extends the existing character with independently updateable visual parts.
Supplement 003 authorizes this bounded technical demonstration; all art and fit
decisions are provisional. Nothing below creates inventory, equipment eligibility,
weapon reach, armor protection or other Serrian Tide mechanics.

```mermaid
flowchart LR
  Choices[Website visual choices] --> Snapshot[Strict full selection and sequence]
  Snapshot --> Candidate[Validate and stage candidate]
  Catalog[Registered appearance catalog5] --> Candidate
  Models[Separate immutable GLBs] --> Candidate
  Candidate --> Coverage[Region and material composition]
  Coverage --> Rig[One live skeleton and player]
  Rig --> Garments[Named Skin garment bindings]
  Rig --> Props[Hand back head BoneAttachment3D]
  Future[Future validated server appearance state] -. reviewed later .-> Snapshot
```

## Bounded source inventory

Two adult male/female bases use the reviewed MPFB core body/game-engine rig.
The body is split into exposed/head/hands, torso, upper arms, legs and feet, plus
mandatory base underwear and facial meshes. Pelvis anatomy is omitted from this
runtime base; removing trousers restores the base underwear. Full source ancestry
is retained in the optional editable blend/recipe, not a new canonical body/race.
The female core shape uses fitted trunk/upper-limb deltas blended by skin weights
onto the common rest frame. Head/hands/feet retain their compatible frames; a
neutral chest wrap accompanies the female base underwear. Both are approximately
1.82 m test studies, not canonical body/race sizes. Face/proportion editing and
different anatomies remain future work.

Twelve resource identities provide two bases, linen tunic (torso/sleeves), trousers,
boots, chest armor, short/tied hair and sword/staff/shield/cap studies. Each has a
separate standard/reduced GLB references. Linen, trousers and chest armor have
explicit files fitted to each body. Hair, boots and rigid props share their
declared frames. The bounded inventory is 30 files, not complete-outfit exports.
Small parts retain detail in both
qualities; geometry reduction targets larger body/clothing meshes. No image
textures, paid outfit packs or external animation library are required.

Source terms are in assets/licenses/APPEARANCE-001.md, the retained full core CC0
license, and appearance-provenance.json. The core data/output is CC0; Blender/MPFB
GPL program tooling stays separately installed. Original project additions,
scripts and derived test art remain UNLICENSED pending the owner's distribution
decision. No exclusive-rights or production-art acceptance claim is made.

## Reproduce and register

Use the optional pinned authoring tools already established in V0.0.3:

```powershell
npm.cmd run character:tools
npm.cmd run appearance:build
```

`prepare-character.py --modular` calls original `prepare-appearance.py` after
creating the compatible body, rig and original Idle/Walk/Run. Factory/offline
Blender4.5.17 LTS, MPFB2.0.18 fixed commit and workspace-local preferences remain.
It writes review models/report/blend under ignored `.local/appearance` and
preserves registered content. No owner sculpting, rigging or animation is needed.

The full body and every garment retain the exact53-bone source A-rest, +Y-up/+Z
forward metre convention, named skin bindings and sampled in-place clips. Repeated
exports can reorder containers/accessors; semantic comparison must use named
geometry, weights, materials, rest/inverse binds and animation time/value tracks,
not promise byte-identical GLBs. Canonical rigid topology precedes triangulation;
small rounded boots avoid symmetric decimation tie choices. Registered artifacts
are immutable and pin their actual hashes.

The initial authoring operator is `npm.cmd run appearance:manifest`; it refuses
existing destinations. `--replace-unpublished` is restricted to files Git proves
untracked, for initial authoring before release. Tracked/released assets may never
be replaced in place. `npm.cmd run appearance:check` verifies all registered
models, metadata and provenance. See assets/source/appearance/preparation-report.json
for unit recipes, mesh identifiers and socket transforms.

The trusted revision demonstration `npm.cmd run appearance:revision -- 2` creates
new immutable chest-armor GLBs with changed material data, provenance first and
catalog last via atomic rename. It rejects nonincreasing revisions and existing
filenames. This is a bounded operator demonstration, not a production importer,
upload service or permission to overwrite a released revision.

## Contract and delivery boundary

Catalog5 preserves previous1/2/3/4 and records exact shared profile/rest/clip/bind
data, resource identity/revision, both quality files/hash/bytes/stats, dimensions,
named mesh regions/layer/coverage, palette/material roles and rigid socket
position/quaternion. The server anchors the shared rest hierarchy to the reviewed
V0.0.3 profile and validates real paths, provenance, bytes/hash, binary data, exact
named meshes and inverse binds/clip duration before serving registered resources.
No URI, extension loader, executable asset or arbitrary filename is accepted.

GET /appearance/catalog and /appearance/models/<registered>.glb are read-only,
with strict bounded same-origin website proxies. Metadata is fresh; immutable
models permit private1h HTTP caching. The browser caches one exact validated
catalog text per iframe, still validating each resource/ref/hash. These public
test visuals are not a campaign knowledge cache or future private-data policy.

Selection0.0.2 contains a body ID, palette IDs, eight visual slots and carry mode.
Body fit IDs are independent of the exact skeleton profile/revision. Every
resource/variant declares its supported bodies; missing fits are rejected.
Host messages require current bridge version, instance and monotonic sequence;
unknown inventory/mechanical/GOD/campaign fields are rejected. Choices are checked
against the current registered catalog. No save/persistence/game action is sent
to the server. Future validated character/equipment definitions can reference
these visual IDs and supply separate reviewed mechanics and permissions.

## Native assembly, coverage and recovery

One live Skeleton3D/AnimationPlayer owns the base. Body and garment meshes share it via
named Skin binds. Rigid transport meshes are transformed out of known rest space,
detached from Skin and rendered on actual BoneAttachment3D nodes. Imported
temporary skeletons/players are freed after extraction; they are not retained as
live controllers per garment. Hand/back/head socket dimensions are visual only.

Highest declared layer wins within each region. Chest armor covers linen torso
and the underlying body but retains linen sleeves. A cap covers hair; removing
either restores the retained inner selection. Removing trousers restores the
mandatory underwear. Only declared regions are hidden. This is bounded authored
coverage, not automatic body fitting, cloth physics or an arbitrary clothing solver.

Swaps validate/cache resources before building an invisible component group.
Commit replaces the old group, visibility and cloned tint materials, preserving
base skeleton, actor position/yaw, player phase, gait and camera. Rapid selections
use latest-request semantics; stale candidates cannot replace a newer request.
The UI distinguishes desired and accepted state and restores retained choices on
failure. Quality prepares the compatible base/parts and scenery before the new
complete view. Initial failure tears down/retries; later failure keeps the last
complete appearance. Explicit reload refreshes content without an app rebuild.

Bounds:12 catalog resources,10 selected resources,64 combined source meshes,
200k source triangles and32MiB selected source bytes. Parent base cache remains2;
modular cache24 entries/32MiB source estimate uses active/staging pins. One visible
component group, one live base skeleton/player, real create/dispose counters,
material signature, socket positions, rendered geometry and total scene draw
counter are observable. These bounds/counters do not measure total CPU/WASM/GPU
residency or prove driver reclamation; ownership and hardware acceptance differ.

Current limits: two fitted bodies on one exact rest profile, procedural gait/sliding,
simple props/open-hand grip, authored coverage and occasional intersections,
flat y0 ground/contact shadow, partial fixed-view scenery depth. Collision,
navigation, elevation/stairs/interiors, grip/cloth IK and full lighting/occlusion
remain later reviewed work. No V0.0.5 implementation is authorized by this build.


## Portable definitions and explicit attachment standards

Appearance definition 0.0.2 pins the catalog/profile versions, selected body and
slot IDs, resource revisions, both fitted quality hashes and selected palette
values. Export/restore uses bounded 64 KiB JSON controls and shared validators.
Unavailable or mismatched references fail closed; no arbitrary filename, URL,
executable override, account/campaign save or mechanical field is accepted. Exact
current registration is required; there is no historical-registry migration UI.

Main hand (hand_r), off hand (hand_l), head (head), back (spine_03), waist (pelvis)
and shoulders (clavicle_l/clavicle_r) have versioned bone-local standards and
actual empty native BoneAttachment3D anchors. Current standards use zero local
offset/identity rotation; individual visible props add their authored offsets.
Native tests check animated world position and orientation for all seven anchors
and selected props. These graphical anchors establish no equipment eligibility.

Body changes stage named Skin meshes alongside component candidates, then replace
the visible base group. The original skeleton/player, motion controller, actor
coordinates, gait, phase and camera remain. Quality changes use the same live rig.
Native instance identities, body create/dispose counts and visible body-group
count distinguish this from replacing the entire actor or retaining extra rigs.

## Future creator compatibility, provisional

| Component or parameter | Current foundation | Required before expansion |
| --- | --- | --- |
| Head, facial hair and facial features | Named body meshes, head frame, skin/hair material roles | Separate head/face regions, fitted facial components or reviewed morph targets; current shared face is not a facial editor |
| Underwear/inner/outer/chest/boots/headwear | Independent authored regions/layers, mandatory base clothes and registered fits | More fitted assets and combination/animation checks; no complete clipping prevention |
| Shoulder/leg armor, gloves, cloaks and back/waist accessories | Named Skin or rigid attachments, seven standards, explicit layer/region ownership | Reviewed extension slots/regions and cloth/animation/depth policies; no claim these assets already exist |
| Height, weight, muscle and body proportions | Separate body fit IDs and fixed dimensions on one rig | Validated ranges, rig/ground/socket adjustments, fitted garment variants or proven deformation rules |
| Skin texture, scars, tattoos and markings | Palette roles and bounded material/texture validation | Licensed layered materials, resolution/privacy/ownership rules and browser cost checks |
| Racial traits and alternate anatomies | Versioned skeleton and fit identities, incompatible-content rejection | Separately reviewed rigs, bind/clip libraries and fitting; never force every creature onto this humanoid rig |

The automated recipe creates the two neutral bodies, fitted garments, original
props, weights, exports and manifests. Artist review/refinement is still needed
for face variety, proportions, garment seams/intersections, grip, gait and final
style. No owner modeling/rigging is required to run this bounded demonstration.
