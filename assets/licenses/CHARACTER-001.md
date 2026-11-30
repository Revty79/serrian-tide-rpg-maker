# CHARACTER-001 — bounded rigged humanoid study

Source: MakeHuman/MPFB **core** mesh, targets, rig and weight data from MPFB 2.0.18,
commit `d0a32e57a7f915cb2f2b95410e2117648c7bbb7e`. Pinned upstream
[license and output terms](https://github.com/makehumancommunity/mpfb2/blob/v2.0.18/LICENSE.md)
identify those assets as CC0 1.0. The full asset terms are retained in
[CHARACTER-SOURCE-CC0.txt](CHARACTER-SOURCE-CC0.txt). No community clothing pack,
paid model, commercial generator or external animation library is used.

Blender 4.5.17 LTS (official Windows archive SHA-256
`282b9bfc14065d6341c0d70d83992f80bde09d99e0099bff260c94bbec93803d`) and MPFB
2.0.18 are build tooling. Blender/MPFB program code is GPL tooling kept in ignored
SDK directories, not bundled in the game/server or model. The application's model
files contain exported graphical data. Core-source CC0 terms do not automatically
apply to arbitrary third-party community downloads.

`scripts/prepare-character.py` is the project's original preparation procedure:
one adult humanoid, metre scale, source A pose, game-engine skeleton/weights,
separate test clothing/hair/eye/shoe meshes and original procedural in-place
Idle/Walk/Run keyframes. It does not copy an animation pack. Derived test meshes,
animation authoring and project scripts remain project-UNLICENSED pending the
owner's distribution decision; no new general Serrian Tide redistribution license,
exclusive-rights claim or final artwork acceptance is granted here.

The source body is retained independently of clothing. Clothing is a bounded
preparation experiment, not a finished body-coverage/equipment system. The two
runtime GLBs share the rig, rest transforms, physical scale and semantic clips;
reduced geometry is separately exported. No textures are embedded in this first
model: core PBR base colors/roughness are used. There are no external resource
URIs, scripts, cameras, lights or glTF extensions in the registered package.

Actual artifact hashes, bytes and geometry/animation counts live in
[character.json](../manifests/character.json) and
[character-provenance.json](character-provenance.json). Preparation settings,
source macro values, bone heads/tails and part inventory are in
[preparation-report.json](../source/character/preparation-report.json). Source
generator ancestry labels are upstream authoring parameters, not Serrian Tide
race or gameplay definitions. Demo animation speeds confer no mechanics.

Evaluation also considered the [Quaternius Universal Base Characters kit](https://quaternius.com/packs/universalbasecharacters),
whose publisher marks the kit CC0. It was not imported. MPFB was selected for this
one scriptable base/rig experiment. Camera, ground contact, visual blend and
production quality remain owner review questions; full clothing/body authoring
and physical/light/occlusion behavior belong to later reviewed milestones.
