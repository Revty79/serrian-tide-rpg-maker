# V0.0.2 browser and chunk measurements

Measured against the corrected production build. All four engines completed
**22 environmental checkpoint groups plus 15 original-study regression groups**,
with zero healthy errors. Exact samples, hashes, byte values and baseline receipts
are in [measurements.json](evidence/v0.0.2/measurements.json). Owner camera/artistic
acceptance, physical-device support and the 4 GB target remain separate.

## Startup and frames

| Actual browser | Standard cold(s) | Four standard warm entries(s) | Reduced cold(s) | Standard sampled FPS | Frame p50 / p95 ranges(ms) | Environment / legacy checks |
| --- | --- | --- | --- | --- | --- | --- |
| Google Chrome 134.0.6998.166 | 21.22 | 13.61, 13.45, 13.56, 13.58 | 8.01 | 55.0–57.0 | 17.9–18.0 / 18.1–18.1 |22/15|
| Microsoft Edge 158.0.4370.45 | 22.09 | 13.62, 13.43, 13.54, 13.47 | 7.97 | 56.0–56.0 | 17.9–18.0 / 18.1–18.1 |22/15|
| Firefox 159.0 | 23.57 | 22.03, 21.94, 22.02, 21.77 | 15.79 | 50.0–51.0 | 18.7–19.7 / 26.8–31.0 |22/15|
| Windows Playwright WebKit 27.2 | 21.58 | 21.20, 20.72, 20.84, 20.93 | 15.39 | 60.0–61.0 | 16.7–17.5 / 17.2–19.7 |22/15|

Cold means a new browser context/profile cache, not a cold OS, driver, compiled
code or Internet cache. Four warm entries share the first context. Warm entries
precede fault routing, which disables HTTP cache. Reduced-cold is a separate new
context later in the same browser process, so order/cache effects prevent assigning
all startup differences to art resolution. Timings include ready, server correlation
and positive FPS; metrics follow 4 seconds settling. Frame percentiles use up to 600
rolling process-frame deltas, not GPU timings or long-session stress distributions.

## Initial game-resource bytes and partial memory

MiB=1,048,576 bytes. Resource Timing totals cover iframe engine/bridge/config/PCK/
WASM/catalog/chunk/PNG entries; they exclude parent-page resources and HTML
navigation documents. They are observed transport, not a complete network trace.

| Browser | Standard transfer / encoded / decoded(MiB) | Reduced transfer / encoded / decoded(MiB) | Engine texture standard / reduced(MiB) | Used JS heap standard / reduced(MiB) |
| --- | --- | --- | --- | --- |
| Google Chrome | 32.79 / 32.77 / 61.33 | 13.13 / 13.12 / 41.68 | 66.85 / 14.14 | 76.07 / 62.07 |
| Microsoft Edge | 32.79 / 32.77 / 61.33 | 13.13 / 13.12 / 41.68 | 66.85 / 14.14 | 21.97 / 36.94 |
| Firefox | 32.79 / 32.78 / 61.34 | 13.14 / 13.12 / 41.69 | 66.85 / 14.14 | Unavailable / Unavailable |
| Windows Playwright WebKit | 32.79 / 32.77 / 61.33 | 13.13 / 13.12 / 41.68 | 66.85 / 14.14 | Unavailable / Unavailable |

The 13 standard image bodies total 23,955,809 bytes;
the 13 reduced bodies total 3,347,978 bytes (86.0% less).
The fresh reduced entry requested only prepared 384 px files and retained the same
actual transform/mesh signature as standard 1024 px. Source originals total
31,693,133 bytes and are not initial rendering downloads.
The engine request counter counts validated response bodies even when HTTP cache
serves them; returning to resident textures does not request/decode them again.

Static memory reports 0/unavailable. Texture counters, estimated cache bytes and
Chromium performance.memory are partial and cannot establish total browser/WASM/
GPU residency or post-exit OS/driver reclamation. Firefox/WebKit expose no JS heap
estimate here. No 4GB/integrated-GPU support is inferred.

## Chunk experiment and default

The separate [Chrome input receipt](evidence/v0.0.2/input-check.json) records
wheel zoom, middle-button drag, Home and signed Z crossings after the measurement
cohort. It adds functional evidence, not another startup benchmark or physical
device claim.

| Browser | Chunk size(m) | Active chunks / instances | Observed reload(ms) | Sampled FPS | Frame p95(ms) |
| --- | --- | --- | --- | --- | --- |
| Google Chrome | 8 | 49 / 30 | 6246 | 55 | 19.0 |
| Google Chrome | 16 | 25 / 59 | 3178 | 55 | 18.8 |
| Google Chrome | 32 | 9 / 81 | 1307 | 56 | 18.5 |
| Microsoft Edge | 8 | 49 / 30 | 6159 | 55 | 18.5 |
| Microsoft Edge | 16 | 25 / 59 | 3227 | 56 | 18.5 |
| Microsoft Edge | 32 | 9 / 81 | 1350 | 56 | 18.8 |
| Firefox | 8 | 49 / 30 | 6742 | 51 | 29.7 |
| Firefox | 16 | 25 / 59 | 3471 | 48 | 30.0 |
| Firefox | 32 | 9 / 81 | 1411 | 51 | 28.7 |
| Windows Playwright WebKit | 8 | 49 / 30 | 5916 | 60 | 18.3 |
| Windows Playwright WebKit | 16 | 25 / 59 | 3108 | 61 | 16.7 |
| Windows Playwright WebKit | 32 | 9 / 81 | 1330 | 60 | 16.7 |

Default 16 m is a provisional study tradeoff: it keeps 25 nearby chunks and fewer
offscreen placements than 32 m, while 8 m requires more request/node work. 32 m can
reload fewer records, at coarser update granularity and larger resident area. All
three remain selectable data experiments; there is no final world/chunk limit.
The 128×128 m index contains 256/64/16 records for 8/16/32 m respectively. Neighborhoods
use radii 3/2/1 (49/25/9 caps), so resident areas differ. Order is 8→32→16 with retained
image/JSON caches; reload costs are not independent cold benchmarks.

Repeated positive/negative navigation retained actual boundary-object anchors,
reused the 13 image decodes and returned to the original transform signature.
Unchanged chunk nodes stayed; additions/removals were observable. Explicit missing
center/neighbor behavior and failed registered resources were tested. Active
chunks are capped 49, active-plus-staged 98, JSON cache 64, texture cache 32 entries/
96 MiB estimated RGBA+mips. Actual scene/texture counters and load metrics for every
phase remain in JSON. Large/elevated overhangs and huge-coordinate precision beyond
this bounded study are unverified.

## Comparison with reproduced V0.0.1

| Browser | Reproduced V0.0.1 cold(s) | V0.0.1 warm entries(s) | V0.0.1 FPS range | V0.0.2 standard cold(s) |
| --- | --- | --- | --- | --- |
| Google Chrome | 11.62 | 3.96, 3.97, 3.82, 3.76 | 59.0–60.0 | 21.22 |
| Microsoft Edge | 11.95 | 3.98, 3.81, 3.85, 3.82 | 59.0–60.0 | 22.09 |
| Firefox | 12.39 | 10.16, 10.24, 10.79, 10.05 | 60.0–60.0 | 23.57 |
| Windows Playwright WebKit | 12.18 | 11.71, 11.60, 11.45, 11.47 | 60.0–61.0 | 21.58 |

The unchanged original study was also rerun against the final build:

| Browser | Current original-study cold(s) | Current original-study warm entries(s) | Current original-study FPS |
| --- | --- | --- | --- |
| Google Chrome | 11.01 | 3.87, 3.72, 3.66, 3.75 | 56.0–57.0 |
| Microsoft Edge | 12.05 | 3.93, 3.67, 3.63, 3.65 | 56.0–56.0 |
| Firefox | 12.43 | 11.10, 11.68, 11.11, 10.99 | 37.0–48.0 |
| Windows Playwright WebKit | 10.82 | 10.65, 10.59, 10.67, 11.10 | 59.0–60.0 |

Functional regression completion does not establish equal performance. Final
original-study frame samples varied and were lower than the earlier reproduction,
particularly Firefox. No isolated cause is established by these short sequential
workstation runs; retain both sets rather than infer a hardware guarantee.

The original study loads two initial textures and one small scene; the new study
loads 13 images, chunk JSON and a richer shader/instance set. Standard startup and
texture residency increased. Reduced payload/residency, navigation cache reuse and
new-art loading are measured benefits, not proof that the richer scene is cheaper
overall. Same machine/versions, click-to-ready/server/FPS timing and 4 second samples
are used where possible. The older harness performs warm entries after fault
routing, unlike the new natural warm-cache sequence; OS/driver caches and test
order are uncontrolled. Original published values remain in PERFORMANCE-V0.0.1.md.

## Hardware, browsers and screenshots

Windows 11 Home 10.0.26300; Ryzen 5 5600G;32,898,056 KiB visible RAM (~31.4 GiB).
CIM enumerates RX 6600 and integrated Radeon graphics. Actual reported paths:

| Browser | Reported renderer |
| --- | --- |
| Google Chrome | ANGLE (AMD, AMD Radeon RX 6600 (0x000073FF) Direct3D11 vs_5_0 ps_5_0, D3D11) |
| Microsoft Edge | ANGLE (AMD, AMD Radeon RX 6600 (0x000073FF) Direct3D11 vs_5_0 ps_5_0, D3D11) |
| Firefox | ANGLE (AMD, Radeon R9 200 Series Direct3D11 vs_5_0 ps_5_0), or similar |
| Windows Playwright WebKit | Apple GPU |

Firefox’s adjusted R9 label does not establish a different physical GPU. Windows
Playwright WebKit’s Apple GPU label does not establish Apple hardware or Safari.
Actual Safari/macOS/iOS, physical mobile/touch and inexpensive4GB/integrated-GPU
reference hardware remain unverified. These headless short samples do not cover
every browser/version or sustained gameplay/multiplayer.

Four actual Edge full-page captures were visually reviewed: [standard](evidence/v0.0.2/clearing-standard.png),
[reduced](evidence/v0.0.2/clearing-low.png), [transition](evidence/v0.0.2/terrain-transition.png),
[narrow](evidence/v0.0.2/narrow.png). The final [Chrome clearing](evidence/v0.0.2/chrome-standard.png)
was also inspected and shows the complete page and rendered scene. Chrome134 omitted
static page layers in some earlier headless full-page captures; those invalid
screenshot receipts are excluded. Functional/rendering/performance results remain
independently recorded. Raw source edges have documented mismatches; rendered
mirrored repeats/transitions were inspected, without granting owner artistic approval.

Corrected Firefox schema-import/CSP initialization order, cache-hit metadata
checks and harness reload acknowledgement are recorded in the ledger. Strict CSP
was retained. Old/dev/failed/interrupted/pre-fix receipts are excluded from this
cohort. Reproduce with [WINDOWS-V0.0.2.md](WINDOWS-V0.0.2.md); bulk/failure/recovery
files stay ignored. Docker/database/containers, deployment, AI and character
systems are outside these results.
