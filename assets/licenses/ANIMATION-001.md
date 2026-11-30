# ANIMATION-001 — bounded authored movement source

The V0.0.6 village uses a reviewed subset of Quaternius' **Universal Animation
Library Standard**, obtained through its free download. The publisher labels
the pack CC0, and the archive's own `License.txt` says CC0 1.0 Universal. The
[publisher's pack page](https://quaternius.com/packs/universalanimationlibrary.html),
[official download page](https://quaternius.itch.io/universal-animation-library)
and [CC0 deed/legal-code link](https://creativecommons.org/publicdomain/zero/1.0/)
are the primary rights references. The publisher acknowledges Gonzalo Furnier's
animation contributions. Credits are retained; no endorsement is implied.

The exact upstream license wording is retained in
[ANIMATION-SOURCE-CC0.txt](ANIMATION-SOURCE-CC0.txt), with only CRLF converted to LF.
Project code/preparation additions retain the repository's license status; the
upstream CC0 terms do not relicense unrelated project content.

| Reviewed input | Exact identity |
| --- | --- |
| Archive | `Universal Animation Library[Standard].zip`, 15,904,933 bytes |
| Archive SHA-256 | `cc73fc4e495b82958207316596317a3f40b9fa38065bde1027937452da537724` |
| Root-motion GLB inside archive | `Unreal-Godot/UAL1_Standard_RM.glb`, 7,620,504 bytes |
| GLB SHA-256 | `be684571ed655a1b892c2c07e6e2aeca053b606c442d34004adaf1d944090d01` |
| Registered selected source | `assets/source/animation/ual-selected-r1.glb`, 956,004 bytes |
| Selected-source SHA-256 | `e38c880f740e7e415fdecaa9341c69b5bf48952e35341de57d9640a94d7fd433` |
| Runtime package | `assets/runtime/animation/village-motion-r1.json`, 215,276 bytes |
| Runtime SHA-256 | `109b4e6004137b2d3f7b4420a15b86b89eb3caa34c970a8dab9fd8c9df84dfb6` |

The downloaded revision contains **43 actual clips**. Marketing totals are not
used as an inventory. Six source clips are retained, without mannequin meshes,
textures, materials or unrelated clips: `Idle_Loop`, `Walk_Loop`, `Jog_Fwd_Loop`,
`Sprint_Loop`, `Sword_Idle`, `Idle_Torch_Loop`. Sprint is an investigation input;
runtime playback uses only idle, walk and an adapted jog. Sword/Torch idle provide
upper-body grip reference samples; no attack, spell, firearm or combat behavior
is implemented or shipped in this subset.

These are **authored animations**, not represented as motion-capture data. No
asset was bought, no paid Pro/source tier was accessed, no subscription/account
was needed and no retargeting service was used. The archive and complete raw GLBs
remain ignored local acquisition inputs; only the bounded six-clip source subset
is a repository asset. Anonymous public download cookies/CSRF/CDN links are kept
in memory by the acquisition script, not source credentials.

The retarget preserves the existing 53-bone A-rest, inverse binds, male/female
fits, models and wardrobe. It aligns source physical bone axes, transfers
authored rotations, removes world root motion, calibrates pelvis/foot landmarks,
and applies a constant 12.260-degree torso-rest offset compensation calibrated
from 24 source/target reference poses (15-degree bound). This corrects an excess
forward-hunch defect found in the first diagnostic retarget; it is not a rest,
skin or mesh edit and preserves relative authored motion below `spine_01`. It
reduces the fast jog's fore/aft ankle excursion to 0.58 using unchanged-length
leg solves, and derives presentation cadence from measured stance travel. A
bounded run contact correction is retained only where its measured ankle metric
improves. No canonical size, speed, movement allowance or equipment eligibility
follows from this preparation.

[Machine-readable provenance](animation-provenance.json) and
[preparation results](../source/animation/preparation-report.json) retain source
identities, exact clip list, modifications, tool version and limitations.
[ANIMATION-PIPELINE.md](../../docs/ANIMATION-PIPELINE.md) documents reproduction.
The candidate still requires owner animation/artistic review and actual browser
evidence; license verification is not graphical acceptance.
