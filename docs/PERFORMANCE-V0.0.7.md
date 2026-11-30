# V0.0.7 comparative browser performance

The [measurement receipt](evidence/v0.0.7/measurements.json) retains browser versions,
actual renderers, every passed feature-group name, startup/frame/load counters,
partial memory and source/artifact identities. The [source freeze](evidence/v0.0.7/source-freeze.json)
records final F. Baseline is exact V006 final B at e6aa8c3 / v0.0.6-review.
These are local Windows headless measurements, with owner acceptance Pending.

## Equivalent Village startup

Seconds; warm is the median of three actual exit/relaunch observations. The receipt
retains all three values. Edge uses its separate uncontended baseline startup
repeat; its earlier contended functional receipt remains visible and discounted
for timing. Final cohorts run sequentially without builds/imports, video encoding,
competing browsers or bulk asset work.

| Browser | Cold Standard before → after s | Warm median before → after s | New-context Low before → after s | Cold reduction |
| --- | --- | --- | --- | --- |
| chrome 134.0.6998.166 | 28.378 → 20.967 | 14.268 → 5.515 | 7.567 → 5.070 | 26.1% |
| msedge 158.0.4370.45 | 27.764 → 21.250 | 13.849 → 5.515 | 7.896 → 5.032 | 23.5% |
| firefox 159.0 | 31.247 → 21.840 | 29.755 → 20.087 | 21.891 → 20.655 | 30.1% |
| webkit 27.2 | 29.821 → 23.653 | 29.374 → 22.166 | 21.576 → 20.180 | 20.7% |

| Browser | Initial Village before FPS / P95 ms | Initial Village after FPS / P95 ms | Final one/two/four-actor FPS snapshots |
| --- | --- | --- | --- |
| chrome | 57 / 18.06 | 56 / 18.06 | 56 / 56 / 56 |
| msedge | 56 / 18.06 | 56 / 18.06 | 56 / 56 / 56 |
| firefox | 48 / 31.00 | 34 / 32.00 | 35 / 39 / 36 |
| webkit | 32 / 32.33 | 32 / 41.67 | 40 / 32 / 27 |

Startup gains do not imply frame-rate gains. Firefox's final early Village
samples are below its reproduced baseline, including the paused-animation case.
The complete per-route/profile/frame samples remain in the receipt. No exact
shader, driver or scheduling cause is established, and the remaining Firefox
cost is not called resolved. Historical earlier-route results have their own
dated browser/cache/scene conditions. Physical-device performance needs review.

A separate unchanged-F Firefox diagnostic later measured 48–56 FPS (median 50)
with the control-selected state and 46–55 FPS (median 51) after explicitly focusing
the canvas at the top of the page. Both observed states already focused the
iframe, so this did not isolate a meaningful focus difference. The observer
forwarded every shader unchanged; no shader removal or causal shader comparison
occurred. Its 30 samples, actual viewport, renderer and artifact/source hashes
remain separately identified in the receipt. These later one-actor observations
do not replace the slower formal results or establish a regression fix.

Cold means a new context on warm OS/driver/compiled loopback services, not an empty
OS cache or Internet connection. Low starts later in the same browser process;
profile differences are not isolated texture-resolution experiments. Ready still
requires all resource/physical/appearance/animation/server checks plus positive
FPS, within the retained 60-second launch watchdog. No failed launch is counted
as a successful sample. Combined measured gains do not isolate one exact cause.

| Browser | Environment lastLoad before → after ms | Overlapping image-request wait sum before → after ms | Validation/decode/upload before → after ms | Initial iframe encoded resource bytes before → after |
| --- | --- | --- | --- | --- |
| chrome | 16241 → 8013 | 14558 → 3135 | 423 → 414 | 39947274 → 39973618 |
| msedge | 15752 → 7817 | 14167 → 2920 | 389 → 433 | Not recorded in repeat → 39973618 |
| firefox | 17883 → 7941 | 16027 → 3635 | 420 → 443 | 39950649 → 39976993 |
| webkit | 17478 → 8849 | 15784 → 4625 | 400 → 444 | 39947274 → 39973618 |

The loader increases the per-iteration read buffer within the unchanged response
cap and schedules at most four texture jobs with in-flight byte/count reservations
and same-hash coordination. The engine documents its [64KiB default read size](https://docs.godotengine.org/en/stable/classes/class_httprequest.html#class-httprequest-property-download-chunk-size).
Hash, byte, dimension, PNG/alpha, provenance, requested-owner and transactional
failure checks remain. Image wait is now a sum of overlapping requests, so it
cannot be added to the other phase counters as complete startup wall time.
Not every subphase improves: Chrome's cold graphical-chunk counter rises even
while complete scene startup falls. Warm observations and full raw phase values
remain in the receipt; no isolated chunk-processing speedup or exact cause is
claimed. This cold scheduling/validation observation needs focused profiling
before a later optimization changes more code.
Pinned 4.7.2 [Web client source](https://raw.githubusercontent.com/godotengine/godot/4.7.2-stable/platform/web/http_client_web.cpp)
shows a read-limit-sized buffer and frame-polled request transitions; its
[header](https://raw.githubusercontent.com/godotengine/godot/4.7.2-stable/platform/web/http_client_web.h)
sets the default to 64 KiB. Registered graphical chunk calls retain their 32 KiB
response cap, which the new clamp still maps to 64 KiB. Their read size therefore
did not increase. This rules out a direct larger-chunk-read explanation, without
isolating indirect scheduling, validation or browser effects. No extra buffer or
profile change was made merely on that hypothesis.
GLB parsing, shader compilation and GPU upload are not independently instrumented.
Registered immutable models/clips are preserved; mesh/clip repackaging and new
transport compression were evaluated but deferred rather than rewriting assets.

## Historical retained appearance route

The same retained Chrome appearance route provides a useful historical series.
It is not the same scene as the Village or expanded lab. Earlier runs are dated
published observations with browser/build/cache differences, not a new controlled
four-version benchmark. Hardware/versions/procedures remain in their receipts.

| Milestone | Cold s | Three-warm median s | New-context Low s | Evidence |
| --- | --- | --- | --- | --- |
| V0.0.4 | 26.063 | 12.500 | 6.804 | [Published receipt](evidence/v0.0.4/measurements.json) |
| V0.0.5 | 22.078 | 11.837 | 6.274 | [Published receipt](evidence/v0.0.5/measurements.json) |
| V0.0.6 | 21.596 | 11.702 | 6.190 | [Published receipt](evidence/v0.0.6/measurements.json) |
| V0.0.7 | 14.824 | 4.510 | 4.830 | [Final frozen F](evidence/v0.0.7/measurements.json) |

## Website, payload and measurement scope

| Browser | Website wall observation before → after ms |
| --- | --- |
| chrome | 249 → 341 |
| msedge | 294 → 279 |
| firefox | 354 → 460 |
| webkit | 140 → 149 |

This observation ends at a DOM-enabled Launch control with Navigation/ResourceTiming;
it does not independently prove React hydration completion. The website shell
remains a small part of full scene startup. These single shell observations are
noisy; no website-shell speed gain is claimed. Godot iframe resource totals exclude it.

| Final exported file | Uncompressed disk bytes |
| --- | --- |
| index.pck | 216540 |
| index.wasm | 39514754 |
| index.js | 279815 |
| preview-bridge.js | 519113 |

Disk bytes are not compressed wire bytes. Initial needed art/models are selected
by registered quality and nearby owners. Warm caching, required downloads,
character swaps, three interiors, signed travel, lighting/shadows, cache reuse,
exit/relaunch and fault recovery remain separately sampled. Query/load counters
record the last native operation and may describe a preceding refresh; they are
not a complete door-to-interior or input-to-display latency measurement.
Published model/art sizes were preserved. Startup gains do not establish a new
payload-size reduction; existing Low derivatives already reduced selected payloads
in V006. The source freeze and ResourceTiming distinguish those quantities.

The [actor stress report](STRESS-V0.0.7.md) contains FPS/P95, draw/geometry/resource,
initialization/disposal and animation comparisons. The [stability report](STABILITY-V0.0.7.md)
contains the bounded exploration and partial-memory observations. Village uses
its historical rolling 600-frame window; lab cases reset that history, wait at
least five seconds and 30 frames, and retain actual N. These are native process-
delta percentiles and FPS snapshots, not isolated GPU timing or input latency.

Animation timers include synchronous AnimationPlayer.advance and adapter helpers,
excluding deferred skeleton/skinning/render/GPU work. Pose coalescing demonstrably
removes invisible repeated evaluations; it does not eliminate the remaining
skinning/render bottleneck. Resource sharing does not make independent rigs free.
The counter samples the current published batch, rather than cumulative or average
CPU usage. A Low frame whose background budget is not due can report foreground
work alone. V006 sampled a physics-step sum; compare these counters with their
different scheduling scopes, rather than treating them as matched total CPU time.
Low can trade image retention for re-downloads and need not improve every snapshot.

Hardware is Microsoft Windows 11 Home 10.0.26300,
AMD Ryzen 5 5600G with Radeon Graphics, 32898056KiB visible RAM.
Actual renderer strings decide adapter evidence; enumerated devices and Windows
WebKit's label do not prove another physical GPU or actual Safari. No representative
4 GB, Apple/mobile or native-touch acceptance follows. Future work should profile
deferred skinning/render cost, modular draw/clip transport overhead and physical
low-end hardware before promising larger actor capacity. No dependency upgrade,
permanently merged avatar, canonical mechanics or production multiplayer was added.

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
