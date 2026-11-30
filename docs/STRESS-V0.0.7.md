# V0.0.7 multiple-character graphical stress

The separate /consolidation lab renders one foreground character and up to 23
local deterministic graphical actors. There are no connected players or network
capacity claims. Each owns an actual skeleton/player/controller. Captures and
root-center frustum checks accompany allocated counts; a center check is not
GPU pixel/occlusion proof. All owner scalability/visual gates remain Pending.

## Standard: FPS snapshot / native P95 milliseconds

| Browser | 1 | 2 | 4 | 8 | 12 | 13 | 24 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| chrome | 56 / 18.06 | 56 / 17.86 | 56 / 18.52 | 29 / 40.00 | 16 / 66.67 | 19 / 58.33 | 8 / 131.50 |
| msedge | 56 / 18.06 | 56 / 17.86 | 56 / 17.86 | 31 / 33.33 | 20 / 50.90 | 19 / 62.10 | 10 / 108.82 |
| firefox | 37 / 31.00 | 36 / 31.00 | 32 / 33.33 | 35 / 32.00 | 24 / 46.00 | 22 / 67.00 | 10 / 104.17 |
| webkit | 60 / 18.06 | 39 / 31.00 | 31 / 33.33 | 20 / 57.88 | 14 / 77.00 | 13 / 83.33 | 7 / 135.33 |

## Low: FPS snapshot / native P95 milliseconds

| Browser | 1 | 2 | 4 | 8 | 12 | 13 | 24 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| chrome | 56 / 18.06 | 56 / 17.86 | 57 / 17.86 | 42 / 35.00 | 23 / 47.77 | 21 / 50.00 | 11 / 93.40 |
| msedge | 56 / 18.06 | 55 / 17.86 | 56 / 17.86 | 41 / 30.00 | 23 / 45.83 | 21 / 50.00 | 10 / 111.70 |
| firefox | 42 / 31.00 | 46 / 31.00 | 56 / 28.67 | 60 / 16.67 | 49 / 26.94 | 59 / 18.06 | 18 / 77.00 |
| webkit | 50 / 25.50 | 36 / 31.00 | 32 / 43.00 | 20 / 50.00 | 16 / 68.33 | 14 / 79.00 | 9 / 117.33 |

Each lab case resets the native 600-frame history, waits at least five seconds
and 30 actual frames, and records N. Values are process-delta percentiles and
instantaneous FPS, not isolated GPU time. Profiles, actor movement and body/gear
change scene costs. These stress cases establish measured limits, not a promise
of smooth thirteen- or twenty-four-actor play. Reduced quality is provisional.

## Low after a Standard/Low round trip

| Browser | Fresh Low → post-swap FPS / P95 ms | Actual model quality before/after | Allocated actor triangles before/after | Scene nodes before/after | Retained image estimate MiB before → after |
| --- | --- | --- | --- | --- | --- |
| chrome | 11 / 93.40 → 11 / 105.70 | low / low | 469368 / 469368 | 917 / 917 | 11.6 → 31.9 |
| msedge | 10 / 111.70 → 11 / 91.67 | low / low | 469368 / 469368 | 917 / 917 | 11.6 → 31.9 |
| firefox | 18 / 77.00 → 10 / 118.67 | low / low | 469368 / 469368 | 917 / 917 | 11.6 → 31.9 |
| webkit | 9 / 117.33 → 9 / 119.00 | low / low | 469368 / 469368 | 917 / 917 | 11.6 → 31.9 |

Firefox's post-swap result is materially slower than fresh Low despite matching
completed model quality,selected geometry, node/material/Skin counts and valid
ownership. It was not labeled from environment quality alone. The retained cache
and loading history differ. The exact performance cause remains unresolved;
bounded ownership does not prove identical performance or complete reclamation.
The main matrices verify animation enabled and actual background pose steps.

| Browser/profile/count | Centers/allocated | Scene draws | Visible selected triangles | Unique mesh/material/library refs | Actor-Skin refs | Last construction/disposal scheduling ms | Window physics ticks/pose batches/frames |
| --- | --- | --- | --- | --- | --- | --- | --- |
| chrome standard 13 | 13/13 | 469 | 369902 | 17/24/2 | 17 | 15/0 | 305/92/92 |
| chrome standard 24 | 24/24 | 832 | 682896 | 17/24/2 | 28 | 181/0 | 299/45/45 |
| chrome low 13 | 13/13 | 238 | 254241 | 17/24/2 | 17 | 15/0 | 269/94/94 |
| chrome low 24 | 24/24 | 425 | 469368 | 17/24/2 | 28 | 173/0 | 291/54/54 |
| msedge standard 13 | 13/13 | 469 | 369902 | 17/24/2 | 17 | 13/0 | 302/93/94 |
| msedge standard 24 | 24/24 | 832 | 682896 | 17/24/2 | 28 | 150/0 | 312/50/56 |
| msedge low 13 | 13/13 | 238 | 254241 | 17/24/2 | 17 | 13/0 | 272/97/97 |
| msedge low 24 | 24/24 | 425 | 469368 | 17/24/2 | 28 | 150/0 | 312/57/61 |
| firefox standard 13 | 13/13 | 469 | 369902 | 17/24/2 | 17 | 15/0 | 275/88/88 |
| firefox standard 24 | 24/24 | 832 | 682896 | 17/24/2 | 28 | 158/0 | 285/47/47 |
| firefox low 13 | 13/13 | 238 | 254241 | 17/24/2 | 17 | 16/0 | 281/139/278 |
| firefox low 24 | 24/24 | 425 | 469368 | 17/24/2 | 28 | 187/0 | 308/88/88 |
| webkit standard 13 | 13/13 | 469 | 369902 | 17/24/2 | 17 | 15/0 | 281/59/59 |
| webkit standard 24 | 24/24 | 832 | 682896 | 17/24/2 | 28 | 150/0 | 297/38/38 |
| webkit low 13 | 13/13 | 238 | 254241 | 17/24/2 | 17 | 14/0 | 265/64/64 |
| webkit low 24 | 24/24 | 425 | 469368 | 17/24/2 | 28 | 149/0 | 285/42/42 |

Meshes/libraries are immutable shared resources; each actor keeps its own rig,
playback and removable appearance. Background Skin reuse requires exact imported
ordered binds, indices and poses. Foreground bindings are retained. Fifteen empty
inspection nodes per clone are removed, while real equipment sockets remain.
Construction/disposal counters measure scheduling, not eventual GPU reclamation.
Repeated count growth/reduction balances actual live creations minus disposals;
surviving rig/player identities and phase remain stable. Body/quality/equipment
reconstruction transfers existing motion/route/phase rather than resetting spawn.

## Animation comparison

| Browser | Female armor/staff/shield 13: FPS / P95 ms | Same equipped setup paused: FPS / P95 ms | Scene draws active / paused |
| --- | --- | --- | --- |
| chrome | 17 / 64.33 | 56 / 18.52 | 547 / 547 |
| msedge | 19 / 58.33 | 55 / 18.85 | 547 / 547 |
| firefox | 16 / 66.67 | 37 / 32.00 | 547 / 547 |
| webkit | 12 / 83.33 | 34 / 31.75 | 547 / 547 |

The actual native timer includes synchronous playback advance and custom pose
work, excluding deferred skinning/render/GPU. The paused scene comparison and
coalesced pose counters identify animation-associated costs but do not isolate
every engine/driver cause. Background poses consume accumulated physics time
once per render within an up-to-60/30Hz budget. Fixed-step movement/collision and
foreground animation retain their original rate. Exact source asset bytes/rests
and native grounding tolerances remain intact. A faster ground-query shortcut
was rejected after 4.315mm foot penetration; all four correction queries remain.
The microsecond value is an instantaneous published batch, not average CPU use;
on a Low frame without a due background batch it can contain foreground work
alone. Its scheduling scope differs from V006's physics-step sum.

The [receipt](evidence/v0.0.7/measurements.json) retains P50/P95, native window N,
adapter timers, draw/geometry counts, resource sharing, allocation balance,
texture/JS counters and available own-browser Windows process observations.
Private commit is not physical/GPU residency; working-set sums can double-count
shared pages. No memory ceiling or 4 GB compatibility claim follows.

The 256-pair expanded fixture reuses all 64 original owner pairs byte-for-byte
and existing art, with explicitly authored outer supports and four extended road
placements. Signed west/return travel exceeds the original village bounds while
active graphical/physical owners stay at most 49, transient graphical owners at
most 98 and metadata cache at most 64. The complete world is not instantiated.
These are example/resource bounds, not a permanent world-size maximum. No AI,
NPC persistence, actor collision, mass asset library or permanent model merging.

## Separate integrated-adapter investigation

The separate completed chrome 134.0.6998.166 run reports actual renderer
{"vendor":"Google Inc. (AMD)","renderer":"ANGLE (AMD, AMD Radeon(TM) Graphics (0x00001638) Direct3D11 vs_5_0 ps_5_0, D3D11)"} and passes 8 complete lab groups.
This includes the full Standard/Low actor matrices, repeated interiors, expanded
travel, quality retention, resource-failure recovery, unsupported environments and
explicit teardown. It uses the same frozen F application, with no additional soak.
Cold Standard is 20.024 seconds; three warm
launches are 5.511 / 5.472 / 5.473seconds.

| Integrated profile | 1 | 2 | 4 | 8 | 12 | 13 | 24 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| standard | 56 / 18.06 | 56 / 17.86 | 56 / 17.86 | 43 / 25.62 | 29 / 41.67 | 28 / 40.28 | 15 / 75.00 |
| low | 56 / 18.06 | 56 / 17.86 | 56 / 17.86 | 56 / 19.05 | 33 / 34.72 | 29 / 37.05 | 15 / 80.13 |

Cells are FPS snapshot / native P95milli seconds; window N and detailed resources
remain in the receipt. Functional completion does not mean every count is smooth.
This later process-local adapter run is a separate configuration observation,
not a controlled ranking of integrated versus discrete GPU capability. Browser,
driver, process history and other scheduling effects have not been isolated.

| Preflight engine | Actual WebGL vendor/renderer | Expected integrated substring matched |
| --- | --- | --- |
| chrome 134.0.6998.166 | {"vendor":"Google Inc. (AMD)","renderer":"ANGLE (AMD, AMD Radeon(TM) Graphics (0x00001638) Direct3D11 vs_5_0 ps_5_0, D3D11)"} | true |

The requested DXGI LUID is boot-local 0,58448 from the recorded read-only
enumeration. Disposable Chromium processes receive the ANGLE D3D11 adapter
argument; no persistent Windows graphics preference changes. The complete scene
also requires the actual expected renderer. The workstation still has 32 GB RAM;
this establishes no approximately4GB target, inexpensive-machine acceptance or
Apple/mobile support. Follow the [physical-device procedure](WINDOWS-V0.0.7.md)
before claiming those targets.
