# V0.0.6 actual browser performance

The [measurement receipt](evidence/v0.0.6/measurements.json) records named browser
versions/renderers, passed check names, startup times, frame/resource/scene
samples, partial memory and immutable application fingerprints. Preliminary
probes are diagnostic. Full earlier-route regressions use frozen A; the final
village suite and20 additional older-route launches use corrected B. Separate
fingerprints distinguish them. A one-expression Village-only carry fix and its
native regression precede B's re-export; earlier-route code/assets are unchanged.
No claim that all full feature groups ran on one unchanged build. External authoring builds/editor imports, video encoding and competing browser
suites are stopped during timed windows. Controlled fixture revisions and injected
faults belong to separate functional phases, rather than the startup benchmarks.
Legacy fixture-mutating suites run sequentially and restore exact bytes.

Hardware is Windows 11 Home 10.0.26300, Ryzen 5 5600G, 6 cores / 12 threads,
32,898,056KiB visible RAM. Chrome/Edge renderer evidence must identify the actual
RX6600 D3D11 path; enumeration of integrated Radeon does not demonstrate it was
used. Exact drivers and browser versions are in the receipt. Generic Firefox or
WebKit renderer strings do not prove another physical GPU; an Apple GPU label
from Windows WebKit is not Apple hardware or actual Safari evidence.

| Browser | Cold standard s | Three warm s | Cold low s | Sample FPS range | Village groups |
| --- | --- | --- | --- | --- | --- |
| chrome 134.0.6998.166 | 26.648 | 14.154 / 13.146 / 13.312 | 7.404 | 56–60 | 18 |
| msedge 158.0.4370.45 | 29.937 | 13.555 / 13.985 / 13.160 | 7.044 | 59–60 | 18 |
| firefox 159.0 | 28.227 | 25.883 / 25.795 / 25.826 | 24.273 | 35–60 | 18 |
| webkit 27.2 | 31.258 | 31.250 / 30.654 / 30.115 | 22.581 | 30–60 | 18 |

The recorded feature suites passed 516 groups: village 72, physical 100, appearance 108, character 88, environment 88, preview 60 across four engines. Final Village B passed 18 per engine; the full earlier-route A suites passed 25 physical / 27 appearance / 22 character / 22 environment / 15 original-preview groups per engine. Final B also passed 20 older-route complete-launch/focus/teardown groups. Separate fingerprints distinguish A/B; the Village carry adapter, native checker and native lifecycle validation changed before re-export, with no claim that all 516 feature groups used one unchanged build. Healthy-run errors were zero; injected faults are separate. Counts are feature groups, not every internal assertion.

## Measurement limits

Cold means a new browser context on these already running compiled loopback
services, not a reset OS, empty driver/shader cache, clean machine or Internet
connection. Three actual warm exits/reentries precede fault interception; routing
disables HTTP caching afterward. Low starts use another new context later in
the same browser process, so differences are not attributable solely to image
resolution. Ready requires complete environment/physical/appearance/character/
motion/server validation and a positive FPS sample. The original 60 second launch
watchdog is retained. A timed-out/failed run is not a successful startup sample.

Frame values are rolling Godot process-delta P50/P95 and FPS snapshots, not an
end-to-end input-latency benchmark or isolated GPU timing. CPU collision/path
timers measure native queries; animationCpuUs sums only the custom adapter's
step work for foreground and active background actors, excluding all engine
animation/skinning/rendering work. Timer granularity can report 0 microseconds;
that does not mean free animation. Background actors move while samples are
taken, changing frustum visibility, occlusion and draw calls. Allocation counts
1/2/4 and actual live skeleton/player traversal are recorded; do not describe
every four-actor sample as four simultaneously visible characters or infer an
isolated per-actor GPU cost from one draw snapshot.

Appearance mesh/triangle/resource counts remain foreground-scoped for backward
compatibility; its drawCalls counter is the engine's whole-scene frame counter.
Village supportTriangles counts allocated support/furniture geometry, including
hidden cutaway groups, rather than only currently rasterized primitives.

Resource Timing is measured inside the Godot iframe; encoded/transfer totals
exclude website-shell/navigation overhead and are browser observations, not
manifest-source totals. Metadata, cache responses and redirects can report
differently across engines. Initial motion is 215,276 bytes. Three new original
cutouts total 6,984,250 bytes but are not the initial payload: runtime standard/low
derivatives are selected, and only needed artwork/models are requested. Shared
background resources do not imply zero skinning/draw/rig cost.

The environmental cache retains the existing 32 texture / 96 MiB estimated
RGBA+mipmap budget. All registered standard plus low art estimates peak at about
93.58 MiB; this is not a total browser/GPU-memory ceiling. Engine static/texture
and available JS heap counters are partial observations; unavailable/zero
counters are not total residency or proof of reclamation. No 4 GB hardware or
inexpensive integrated-GPU compatibility claim follows from these samples.

## Investigation and comparisons

Chrome and Edge stayed at about 60 FPS in the final actor/interior/travel samples;
Chrome's initial snapshot was 56 FPS. Their one/two/four-actor natural snapshots
reported 82/115/181 scene draw calls. WebKit's corresponding snapshots were
48/32/30 FPS, with four-actor natural P95 41.33 ms; original-gait four-actor was
32 FPS and paused skeletal animation reached 60 FPS. Actor positions, visibility
and draw counts also changed, so these are not isolated animation or GPU costs.
WebKit's tavern/workshop/store snapshots were 32/60/43 FPS. Firefox's final
standard start was 60 FPS, four-actor natural/original 58/55 FPS, later low-terrace
47 FPS and fresh-low 35 FPS. Earlier A routes also showed Firefox variability
around 35–50 FPS and repeated standard warm startup up to about 36.7 s. The
carry-side predicate change does not explain these different scene/cohort results.
Reduced quality therefore does not guarantee a higher frame rate in every sample.

Cold standard iframe encoded resources were about 39.95 MB (39.97–39.98 MB
reported transfer); fresh-low about 15.43 MB encoded (15.45–15.46 MB transfer).
Initial engine texture counters were 82,978,079 bytes standard and 17,223,595
bytes fresh-low; after retaining both qualities the observed counter reached
94,381,223 bytes. Those counters have the partial-memory limits below. Interior
snapshots recorded last physical-refresh work from 0 to 1,024 ms, not total
door-to-interior latency; the retained counter may describe a preceding chunk
refresh. The longest sampled local route search was 282 ms in Firefox (about
205–233 ms in the other engines). Bounded search can still cause a visible hitch.

The startup timeline and environment loadPhases distinguish bridge/engine boot,
resource metadata/request/decode/staging and complete-scene readiness. Parent
message arrival includes scheduling delay. Actual local resource durations and
phase counters help separate payload from native/browser pacing; they are not
instrumentation inside a driver compiler. Standard startup remains a target for
V007 profiling, with validation/hash/ownership boundaries preserved. Low removes
dynamic shadows/local light and uses prepared low scenery/models; it changes
more than texture size, so it is not an isolated GPU-resolution experiment.

The [earlier A startup trace](evidence/v0.0.6/startup-investigation-A.json) gives
a concrete Chrome example: imageWait13.792s, validation/decode/upload0.394s,
metadata0.247s and graphical chunks0.906s. Environment load was15.355s; the first
resource-status messages arrived around4.378s, artwork verification23.157s and
physical verification26.496s after launch. Individual observed PNG transfers
were under0.078s and WASM transfer about0.862s. Source inspection confirms that
required textures are awaited serially, while chunk requests use batches of4.
These observations suggest native image handoff/request completion/polling or
scheduling costs beyond wire time; they do not isolate an engine/driver cause.
The counters have different scopes and cannot be summed as complete wall-clock
accounting. Preserve integrity and memory bounds when profiling this in V007.

The immediately reproduced V005 Chrome physical baseline used an isolated
runtime-equivalent checkout: 33.051 s cold,15.523 / 15.331 / 15.337 s warm,9.648 s low and
about 55–56 FPS. Its 25 physical groups passed with zero healthy errors. The receipt
includes this baseline and links the committed V004/V005 comparison receipts; the scenes,
actors, camera, assets and cohorts differ, so observed changes are descriptive,
not a controlled attribution to one optimization. V006 does not solve all
previous Firefox or shader-startup limitations merely by adopting a new village.

For the earlier V004 modular scene, Chrome measured 26.06 s standard / 6.80 s low and
about 55–56 FPS; Firefox measured 25.79 s standard / 18.76 s low with snapshots around
36–51 FPS. The historical receipts retain complete warm/start/frame data. These
are different scene/cohort observations, not an unchanged-scene benchmark.

Physical metadata is batched four requests at a time, immutable textures/meshes
are shared, support is world-scoped and furniture is one merged surface per
item. Navigation uses a deterministic binary heap, bounded 6,561 expansions and
256 waypoints. Collinear stops are merged only after segment validation. The
contact-origin fix prevents a real false exhaustion case while retaining safety
and bounds; complex routes may still reject or spike CPU. Ten extra doorway
crossings, signed-chunk travel/edge/return, quality changes, explicit recovery and
live adapter creation-minus-disposal checks evaluate bounded ownership rather
than demanding zero legitimate preload-strip work.

The [matched gait recordings and exploration video](evidence/v0.0.6/recordings.json)
are captured separately, outside timing windows. Capture/encoding overhead is excluded from
the tables. Before/after phases and asynchronous appearance transitions are real
and are not fabricated frame matches. Actual Safari, physical mobile/native
touch, low-end integrated GPU/4GB devices, total memory and owner artistic/gameplay
acceptance remain unavailable or Pending. V007 is a recommendation, not permission
to begin the next performance or graphical pass.
