# V0.0.5 actual browser measurements

The [measurement receipts](evidence/v0.0.5/measurements.json) preserve actual check
names, browser versions, renderer, cold/warm starts, rolling frame samples,
collision/path timers, physical counts, resource totals and separate artifact
identities. [Source fingerprints](evidence/v0.0.5/source-followup.json) distinguish
the reviewed physical follow-up from the preceding full legacy cohort.

Host: Microsoft Windows11 Home10.0.26300, Ryzen5 5600G (6 cores/12 threads),
32,898,056KiB visible RAM. Chrome/Edge report RX6600 D3D11; enumerated integrated
Radeon was not demonstrated. Firefox/WebKit expose generic/anonymized renderer
strings; WebKit's reported Apple GPU string is not evidence of Apple hardware.
Exact driver/tool versions are in the report. Actual browser targets were Google
Chrome134.0.6998.166, Edge158.0.4370.45, Firefox159.0 and Windows WebKit27.2.

## Results and build cohorts

Final physical build B passed25 groups per browser,100 total, with no healthy-run
console errors. Full earlier-route regressions on compiled A passed27 appearance,
22 character,22 environment and15 original-preview groups per browser,344 total.
Final build B additionally passed16 actual old-route launch/complete-validation/
Escape-focus/teardown checks. These phases have separate artifact fingerprints:
the physical follow-up intentionally changed the PCK, bridge, PCK-bound config,
Next build identity and physical server module. Seven paths changed within the
fingerprinted source set; a later clean-install correction aligned two internal
package references and the lockfile to0.0.5 without changing runtime logic.
Existing legacy scene/server logic remained identical. Earlier physical A
measurements are superseded, not included in the final100. No claim that444
feature groups used one unchanged build.

The full cohort retains rejected-source/version/authority messages, invalid and
missing resources, explicit recovery, immutable no-rebuild physical revision,
chunk/world limits and repeated lifecycle/appearance/quality cases. Final physical
faults include wrong-world data, corrupt chunk bytes and cached bytes registered
to a different owner; the last case rejects without fetching the wrong owner
again. Three failures inside the workshop preserve position/floor/cutaway and
remain paused across unrelated graphical refresh. Initial absence tears down the
incomplete runtime and retry reconstructs one scene. Expected injected404/422
responses are recorded separately from healthy errors.

## Startup, query and resource samples

| Browser | Standard cold s | Three warm s | Reduced cold s | Standard / low FPS | Cold p50/p95 ms | Standard / low scene draws |
| --- | --- | --- | --- | --- | --- | --- |
| chrome 134.0.6998.166 | 30.49 | 15.59, 15.10, 14.23 | 9.48 | 57 / 56 | 17.86/18.06 | 103/47 |
| msedge 158.0.4370.45 | 30.83 | 15.14, 15.40, 15.09 | 9.48 | 56 / 55 | 18.18/18.18 | 103/47 |
| firefox 159.0 | 39.11 | 37.48, 36.54, 37.23 | 29.14 | 38 / 34 | 29.33/32.00 | 103/47 |
| webkit 27.2 | 30.76 | 31.47, 32.48, 32.09 | 24.81 | 60 / 60 | 16.67/20.83 | 103/47 |

| Browser | Stored collision last range μs / peak μs | Largest stored path ms | Scene nodes base / equipped | Support triangles / native bodies | Terrace draws std / low |
| --- | --- | --- | --- | --- | --- |
| chrome | 100–300 / 900 | 407.10 | 216 / 225 | 366 / 0 | 115/45 |
| msedge | 100–500 / 5400 | 412.60 | 216 / 225 | 366 / 0 | 115/45 |
| firefox | 0–1000 / 2000 | 393.00 | 216 / 225 | 366 / 0 | 115/45 |
| webkit | 0–1000 / 1000 | 363.00 | 216 / 225 | 366 / 0 | 115/45 |

| Browser | Cold transfer MiB std / low | Encoded MiB std / low | Physical JSON requests std / low | Engine textures MiB std / low | Partial used JS MiB std / low |
| --- | --- | --- | --- | --- | --- |
| chrome | 33.67/13.80 | 33.65/13.78 | 31/31 | 66.86/14.16 | 87.78/70.44 |
| msedge | 33.67/13.80 | 33.65/13.78 | 31/31 | 66.86/14.16 | 22.75/23.67 |
| firefox | 33.68/13.80 | 33.65/13.78 | 31/31 | 66.86/14.16 | unavailable/unavailable |
| webkit | 33.67/13.80 | 33.65/13.78 | 31/31 | 66.86/14.16 | unavailable/unavailable |

Typical stored physics-frame observations were0.8–1.5ms in Chrome/Edge,2–3ms in Firefox and1–3ms in WebKit. Edge had a5.4ms peak collision timer despite mostly0.1–0.5ms stored last values; the cause is not isolated. Largest stored route searches were363–413ms, a visible main-thread hitch risk. Low terrace draws fell from115 to45 while several rendering settings/assets changed together. Firefox terrace FPS remained35 in both qualities.

The65 physical files total58,496 bytes (46,245 chunk bytes plus12,251 world-index bytes). Initial startup observed31 physical JSON requests,20,985 transfer bytes and11,685 encoded bytes through the serving/proxy representation. Stored file bytes, compressed transfer and logical request counts are different measures. Existing13 scenery images and30 modular GLBs remain unchanged; model/illustration geometry and source preparation remain documented in V004. Added support geometry is366 triangles at the initial/terrace samples.

## Method and limits

These are sequential compiled-service runs on the same Windows desktop, not
development-server timings. No builds, tests, authoring or video encoding ran
alongside the timed browser cohort. Cold means a new browser context, not a cold
OS/driver/compiler/Internet connection. Three warm reentries precede fault
routing, which disables HTTP caching. Reduced-cold runs later in a fresh context
of the same browser process. Startup includes complete graphical, physical and
correlated server validation plus positive FPS; samples settle four more seconds.

Frame deltas are short rolling scene-process observations, not isolated GPU
profiling or sustained stress. Collision/navigation use native CPU timers, which
are coarsely quantized in Firefox/WebKit: a reported zero does not mean free CPU.
Stored last-path timings are not a complete worst-case latency distribution.
Physics-frame time covers the engine callback period, not just this controller.
Scene draw calls include scenery, actor and shadow work.

## Ownership, streaming and memory

The physical study uses zero native collision bodies. Its custom query controller
tests a circle/height against small authored rectangles and supports; pathfinding
uses those same queries. At most49 physical adapters and64 cached physical JSON
chunks are allowed. Created minus disposed equals the active count. Graphical
active-plus-staged chunks remain at most98 and texture cache entries at most32.

Ten real doorway crossings preserve the exact retained interior adapter and one
live skeleton/player. Distant camera inspection deliberately unloads and restores
the actor area, preserving its position/floor/cutaway; it legitimately rebuilds
that departed adapter. Travel direction changes can replace distant preload
strips. Quality replacement intentionally recreates support adapters. These are
distinct from a leak or a promise of zero allocation during movement.

Exit removes the iframe/runtime; repeated launch reconstructs one scene. Engine
texture and available Chromium JS counters are partial. They exclude portions of
WASM/native/browser/driver/GPU storage, and neither object balance nor iframe
teardown proves full memory reclamation. Firefox/WebKit lack the Chromium heap
counter; static-memory zero is unavailable. ResourceTiming covers iframe entries,
excluding parent UI and HTML navigation; logical requests can hit HTTP cache.
Later samples are cumulative. MiB means1,048,576 bytes. The physical harness records
transfer and encoded bytes; it does not record decoded-resource bytes.

## Startup investigation

[Separate post-cohort traces](evidence/v0.0.5/startup-traces.json) preserve real parent-message arrival and iframe ResourceTiming, with the final B artifact hashes. They are fresh-context runs after the timed cohort; OS/driver/code caches were not reset. Trace completion waits for scene/graphical/server readiness, without the cohort's additional positive-FPS wait. These timings are diagnostic, not replacements for the table above.

| Browser / quality | Boot s | Appearance verified s | First environment verified s | First physical verified s | Physical loading-to-verified s |
| --- | --- | --- | --- | --- | --- |
| chrome / standard | 4.18 | 9.90 | 23.52 | 28.72 | 5.20 |
| chrome / low | 1.92 | 3.32 | 5.80 | 9.17 | 3.37 |
| firefox / standard | 4.71 | 11.16 | 27.02 | 33.20 | 6.18 |
| firefox / low | 4.28 | 11.29 | 20.67 | 28.03 | 7.36 |

Physical validation is intentionally sequential after the first graphical commit. Its initial verified interval takes3.37–7.36s in these traces. All31 physical resource entries, including later follow-camera work, sum only0.37–0.50s of HTTP resource duration for11,685 encoded bytes. The several seconds therefore cannot be explained by metadata byte transfer alone. Inter-request waits, engine work and scheduling are candidates; the trace does not isolate their individual cost. Likewise13 PNG HTTP durations sum0.20–0.46s while their request spans cover2.34–14.49s. Native validation/decode/upload/import, sequential orchestration and blocked parent delivery need deeper profiling. These are inferences from observed gaps, not isolated GPU/compiler measurements.

Standard first environment readiness at23.52s Chrome/27.02s Firefox precedes another5.20s/6.18s physical stage. Reduced Chrome reaches the environment at5.80s, while reduced Firefox takes20.67s and another7.36s physical stage. Earlier character-only Firefox samples reached51FPS; modular appearance in the full legacy cohort reached36FPS, with variation retained. Physical collision last timers alone do not explain the whole rendering difference. No integrity check was removed to improve these results. A future reviewed performance pass should instrument stage CPU/frame waits and evaluate bounded fetch scheduling while retaining exact ownership/hash validation and atomic commits.

## Comparison and remaining work

[V004 measurements](PERFORMANCE-V0.0.4.md) recorded standard/low cold starts of26.06/6.80s Chrome,24.48/6.92s Edge,25.79/18.76s Firefox and23.19/18.50s WebKit. A reproduced V004 Chrome appearance
baseline (25.91s standard,12.18/11.58/11.60s warm,6.13s low) is retained in the report. Current legacy appearance A cold starts were22.08s Chrome,22.38s Edge,28.33s Firefox and21.90s WebKit. They demonstrate run/build variation as well as the additional physical route cost. New physical rendering enables lit supports,
directional shadows and a local light, alongside physical JSON validation and
navigation. Comparing different routes/builds and settled poses is not an isolated
per-feature cost estimate. The standard/low terrace comparison changes prepared
assets, materials, shadows and lighting together; it cannot assign all savings to
one shadow switch. Lower geometry/textures do not guarantee higher FPS.

Functional browser passes are separate from performance and owner acceptance.
Standard startup remains long and bounded A* can visibly stall the main thread.
Firefox remains variable/slower on this desktop. Do not infer a single cause from
CPU timers, download totals or one frame sample. Continue profiling decode/import,
shader/material setup, transfer/validation and browser scheduling in a separately
authorized build, retaining all integrity checks and required behavior.

Actual macOS/iOS Safari, Android/iOS hardware, native touch,4GB devices, integrated
GPU execution, total-memory reclamation, multi-actor/long-session load and owner
artistic/gameplay/camera/hardware acceptance remain unavailable or pending.
Playwright WebKit on Windows and a390px layout check establish neither Safari nor
physical mobile acceptance. No database/container performance is claimed.
