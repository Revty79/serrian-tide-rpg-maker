# V0.0.3 actual browser measurements

[Exact receipts](evidence/v0.0.3/measurements.json) include hashes, checks, model
metrics, frame/counter samples, resource totals, controlled stream observations,
metadata experiment and semantic preparation comparison. Measured 2026-11-29
America/Denver, Windows 11 Home 10.0.26300, Ryzen 5 5600G, 32,898,056 KiB visible RAM.
Chrome/Edge report RX 6600 D3D11. Enumerated integrated Radeon was not exercised.
Firefox/WebKit renderer strings are compatibility labels, not separate hardware.

## Startup and frames

| Browser | Standard cold(s) | Three warm entries(s) | Reduced cold(s) | Std/lowFPS | Std p50/p95(ms) | Std/low model init(ms) | Character/environment/original checks |
| --- | --- | --- | --- | --- | --- | --- | --- |
| chrome 134.0.6998.166 | 21.84 | 11.74, 11.88, 11.81 | 6.17 | 56/56 | 18.00/18.06 | 817/566 | 22/22/15 |
| msedge 158.0.4370.45 | 23.25 | 12.10, 11.78, 12.12 | 6.37 | 55/56 | 17.86/18.06 | 757/554 | 22/22/15 |
| firefox 159.0 | 28.98 | 27.39, 27.28, 27.21 | 19.21 | 37/36 | 29.17/33.06 | 1106/847 | 22/22/15 |
| webkit 27.2 | 22.07 | 21.66, 21.82, 22.35 | 16.78 | 60/61 | 16.67/18.06 | 806/595 | 22/22/15 |

Cold means new context/profile, not cold OS/code/driver. Sequential compiled
services; no authoring builds/video encoding during final timings. Warm samples
precede fault routing, which disables HTTP cache. Reduced-cold runs later in a
new context of the same process. Startup includes both resources, server probe
and positive FPS, followed by 4 seconds settling. Frames use short rolling process
deltas, not GPU timings or sustained load distributions. All healthy error lists
are empty; intentional 404/422 failures are separately identified. Windows WebKit
is supporting evidence, not actual Safari/macOS/iOS.

## Download, geometry and partial memory

Standard GLB: 1,526,656 bytes, 22,194 vertices/40,386 triangles.
Reduced GLB: 1,009,500 bytes, 13,853 vertices/24,562 triangles.
Both have 53 bones, 17 skinned meshes, 8 PBR materials, 477 animation channels/3,218 keys,
zero embedded image bytes. Animation/geometry share the GLB binary; no separate
animation download or model textures. 13 scenery images remain 23,955,809 standard
bytes / 3,347,978 reduced bytes. Reduced uses only its GLB and 384 px PNGs.

MiB=1,048,576 bytes. Values below are standard/reduced. ResourceTiming covers
iframe entries only, excludes parent page/HTML navigation, and is not a packet
trace. Later sample totals are cumulative. Logical requests may use HTTP cache.

| Browser | Transfer(MiB) | Encoded(MiB) | Decoded(MiB) | Engine texture(MiB) | Used JS heap(MiB) |
| --- | --- | --- | --- | --- | --- |
| chrome | 33.61/13.65 | 33.60/13.63 | 62.84/42.70 | 66.85/14.14 | 76.38/68.87 |
| msedge | 33.61/13.65 | 33.60/13.63 | 62.84/42.70 | 66.85/14.14 | 19.66/25.08 |
| firefox | 33.61/13.65 | 33.60/13.64 | 62.85/42.71 | 66.85/14.14 | unavailable/unavailable |
| webkit | 33.61/13.65 | 33.60/13.63 | 62.84/42.70 | 66.85/14.14 | unavailable/unavailable |

Static memory 0 is unavailable. These counters cannot establish total browser,
WASM/native skin, CPU or driver/GPU residency/reclamation. One live character,
two-template cache, old-model disposal and repeated iframe teardown are observable
ownership evidence only. Approximately 4 GB/inexpensive integrated graphics and
physical phone/tablet/touch remain unverified.

## Animation and chunk lifecycle

| Browser | Animation off/resumedFPS | Off p50/p95(ms) | Resumed p50/p95(ms) |
| --- | --- | --- | --- |
| chrome | 56/56 | 17.86/18.52 | 17.86/18.52 |
| msedge | 56/56 | 17.86/18.75 | 17.86/19.05 |
| firefox | 34/35 | 30.56/32.00 | 30.56/31.42 |
| webkit | 60/60 | 16.67/16.67 | 16.67/16.67 |

Pause freezes actual native pose hashes; resume advances them. Off/resume clear
frame samples and settle 4 seconds; first on window can include preceding actions.
These short, capped-FPS samples do not isolate a stable per-character CPU/GPU
cost or establish a multiple-character budget. Full raw values remain in receipts.

Actual keys cross both signs in X and Z. The continuity test delays only valid
previously uncached Z0 chunk responses 1800 ms so 1 Hz native bone samples can observe
preload. Moving positions and differing poses before/during/after loading are
asserted. Other timings are unthrottled. Actor remains y=0 and independent of chunk
replacement; anchor is unchanged. Existing texture 32/96 MiB estimate/JSON 64 and
49 active/98 transient chunk caps remain, default nearby 25. Missing required terrain
stops at the last loaded owner with recovery status, then explicit reload resumes.
Three real model recreations increment creation/disposal with stable coordinates;
standard/reduced/template reuse, new runtime revision with unchanged application
hashes and repeated exit/reentry are checked. No full driver-reclamation claim.

## V0.0.2 comparison and startup investigation

Fresh pre-change Chrome environment baseline: 22.187 s standard cold, 13.25–13.71s
warm, 8.031 s reduced cold, 55–56 FPS. Published prior four-engine values are retained
in PERFORMANCE-V0.0.2.md. New character startup includes model import and a 12 m
camera instead of 18 m; code, context order and OS/code caches differ. Total changes
cannot be attributed exclusively to character animation or one optimization.

One exact catalog/world pair is now schema-validated once per iframe (1 parse,
49 hits on initial 25 chunks); each chunk/ref/hash remains validated. No quality or
validation gate was removed. Same-build Chrome metadata experiment uses 4 then 1
workers, one new context+two warm entries each. Four-worker warm chunk phases
872/871 ms versus one-worker 2,892/3,000 ms. Warm launch 11.424/11.341 s versus
13.428/13.503 s. Therefore bounded 4 remains default. Cold wall 18.956 s versus 13.829 s
is confounded by experiment order/code caches and is not evidence that 1 is faster.
All placements/image counts match and errors are empty. Standard image wait stays
about 7.5–7.8 s, decode/validation/upload about 0.34 s; this is still a material startup
cost. Prepared reduced art avoids most bytes; no fidelity was lowered to improve
standard figures. Further texture delivery/decoding optimization needs its own
review and measurement.

Semantic repeat builds match geometry/material/skin/rest/animation data but
container ordering differs; released hashes pin the actual files. Owner gait,
scale/perspective, shadows/overlap and artistic acceptance remain pending. No DB,
Safari/physical-device, low-end hardware, deployment or production-readiness pass
is inferred from this cohort.

## Recorded Firefox limitation

Firefox's character samples were 37 FPS standard / 36 FPS reduced on fresh entry;
paused/resumed animation was 34/35 FPS. Its current environment-only cold
sample was 48 FPS (prior published baseline 50–51). Reduced
geometry/images improve bytes/startup but did not restore the prior frame rate.
Pausing animation alone did not remove this cost. These observations do not
identify a sole cause or establish a stable animation overhead; profiling draw,
skin, bridge/diagnostic and browser paths remains future optimization work.
Narrow-layout/capture counters are separate from the desktop timing cohort and
are not sustained mobile-performance measurements.
