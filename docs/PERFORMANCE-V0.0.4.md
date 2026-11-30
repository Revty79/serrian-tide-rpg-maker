# V0.0.4 actual browser measurements

[Exact receipts](evidence/v0.0.4/measurements.json) retain check names, versions,
renderer, startup/frame/ownership samples, resource totals, selected application
hashes, baseline reproduction and all 30 semantic preparation comparisons.
Measured 2026-11-29 America/Denver on Microsoft Windows 11 Home 10.0.26300, AMD Ryzen 5 5600G with Radeon Graphics,
32898056 KiB visible RAM. Chrome/Edge report RX 6600 D3D11.
Enumerated integrated Radeon was not exercised. Windows WebKit is supporting
evidence, not actual Safari/macOS/iOS. Owner artistic acceptance remains pending.

## Startup and actual scene frames

| Browser | Standard cold (s) | Three warm entries (s) | Reduced cold (s) | Cold / three warm / low FPS | Cold p50/p95 (ms) | Scene draws standard/low | Base init standard/low (ms) |
| --- | --- | --- | --- | --- | --- | --- | --- |
| chrome 134.0.6998.166 | 26.06 | 12.50, 12.41, 12.83 | 6.80 | 55 / 56, 56, 56 / 56 | 18.00/18.06 | 62/62 | 1481/1268 |
| msedge 158.0.4370.45 | 24.48 | 12.36, 12.08, 12.25 | 6.92 | 56 / 56, 56, 55 / 56 | 18.00/18.18 | 62/62 | 1378/1199 |
| firefox 159.0 | 25.79 | 23.46, 23.30, 26.76 | 18.76 | 46 / 47, 51, 38 / 36 | 20.00/31.00 | 62/62 | 1586/1670 |
| webkit 27.2 | 23.19 | 23.10, 23.22, 22.80 | 18.50 | 60 / 60, 59, 59 / 60 | 17.54/18.33 | 62/62 | 1543/1541 |

All four engines passed 27 appearance + 22 character + 22 environment + 15
original-preview groups each: **344 groups, zero healthy-console errors**.
Intentional 404/422 responses are separately recorded. The same 12 selected
app/server/export hashes match all appearance runs and overlapping earlier
regression hashes. Live content revisions preserve those hashes. Later clean
builds regenerate build identities and are separate from this measured cohort.

Cold means fresh context/profile, not cold OS/code/driver/Internet. Tests used
verified compiled services, sequentially, with no asset authoring/build/video
encoding during the cohort. Three warm entries precede fault routing, which
disables HTTP caching. Reduced-cold runs later in a new context of the same
process. Startup ends at complete appearance/character/environment plus correlated
server verification and positive FPS; samples settle another four seconds.
Short rolling process-frame deltas are not GPU timings or sustained stress data.

## Download, geometry and partial memory

The default five selected GLBs total 1,956,588 bytes standard and 1,586,776 bytes
low, versus V0.0.3's single 1,526,656/1,009,500-byte GLB. Modular transport repeats
compatible rig/clip metadata even though the live rig/player is shared. It trades
some download overhead for independently replaceable reusable parts. No character
image texture is downloaded. Existing 13 scenery images remain 23,955,809 standard
bytes / 3,347,978 low bytes. Low startup requests only low GLBs and 384 px PNGs.

Default rendered geometry is 28,452 triangles/16 meshes standard and
19,555 triangles/16 meshes low. Armor is 28,948/20,055 triangles
with 18 visible mesh instances. These exclude hidden regions; source-body
statistics remain distinct. Tiny props/rounded boots retain detail in both
qualities. Scene draw counts include scenery and shadows, not character-only
cost. Lower geometry/textures do not necessarily reduce draw calls or improve FPS.

| Browser | Transfer MiB std/low | Encoded MiB std/low | Decoded MiB std/low | Engine textures MiB std/low | Used JS heap MiB std/low |
| --- | --- | --- | --- | --- | --- |
| chrome | 33.62/13.75 | 33.60/13.73 | 63.32/43.32 | 66.86/14.16 | 75.44/66.87 |
| msedge | 33.62/13.75 | 33.60/13.73 | 63.32/43.32 | 66.86/14.16 | 20.69/27.55 |
| firefox | 33.62/13.75 | 33.61/13.73 | 63.33/43.33 | 66.86/14.16 | unavailable/unavailable |
| webkit | 33.62/13.75 | 33.60/13.73 | 63.32/43.32 | 66.86/14.16 | unavailable/unavailable |

MiB = 1,048,576 bytes. ResourceTiming covers iframe resource entries only,
excluding parent page and HTML navigation; it is not a packet trace. Logical
requests can use HTTP cache. Later sample totals are cumulative. Static memory 0
is unavailable. Engine texture and Chromium JS counters exclude parts of native,
WASM, browser, driver and GPU memory and cannot prove full reclamation.

## Swaps, latency and content ownership

| Browser | After 20 swaps: created/disposed | Last cached swap (ms) | Modular entries/source MiB | Standard return base imports |
| --- | --- | --- | --- | --- |
| chrome | 37/36 | 18 | 13/2.55 | 3 |
| msedge | 37/36 | 17 | 13/2.55 | 3 |
| firefox | 37/36 | 25 | 13/2.55 | 3 |
| webkit | 37/36 | 14 | 13/2.55 | 3 |

Every measured snapshot retains one live skeleton, one player and one component
group. Twenty actual component replacements retain the same body; prior groups
are disposed. The modular cache stays within 24 entries/32 MiB source-byte
estimate, plus the two-base-template cache. Source bytes are not total residency.
Quality changes preserve paused native phase/coordinates; standard return reuses
base and component templates without new imports. Full values remain in receipts.

Movement and differing native poses continue through controlled 2200 ms valid
body latency and 2400 ms valid staff latency. A separate 1800 ms tied-hair delay
checks latest-request discard.
Only these stated cases are throttled, after startup measurements. Real signed
chunk travel preserves worn props and the inspected world anchor. Runtime armor
revision changes actual material signature without changing the 12 app hashes.
Invalid catalog, cached stats/binds/names, corrupt and missing lazy components
retain the complete old look; reload recovers. Initial failure tears down/retries.

V0.0.3 had 56/55/37/60 initial FPS (Chrome/Edge/Firefox/WebKit), with Firefox
already slower than the environmental-only study. Current figures above are
descriptive comparisons, not isolated per-component CPU/GPU cost: geometry,
imports, camera/order, caches and prior activity differ. Firefox's warm-startup and frame-rate variation remain explicit; no low-end/multiple-character claim follows.

## Reproducibility and evidence limits

All 30 complete fresh offline outputs match expanded oriented triangle geometry,
normal/UV/material/named-weight data, named rest/hierarchy/inverse binds and clip
time/value tracks. Byte containers may reorder/deduplicate differently. Registered
content keeps exact hashes. Initial nondeterminism, a stale telemetry assertion
and ambiguous labels were corrected and rerun; failed/development/interrupted
receipts remain ignored and excluded from this final cohort.

The actual Web screenshots and short canvas recording were produced separately
after timings. Headless native assembly checks are distinct from GPU evidence.
Actual Safari/macOS/iOS, physical phone/tablet/touch, approximately 4 GB/inexpensive
integrated GPU, Docker/PostgreSQL/container execution and owner art/gameplay
acceptance remain unverified. V0.0.5 is a provisional recommendation only.

## Fitted resource inventory

| Resource / fitted body | Quality | GLB bytes | Triangles / meshes | Animation buffer bytes | Inverse-bind bytes |
| --- | --- | --- | --- | --- | --- |
| Adult male body / male | standard | 1060436 | 30264 / 14 | 45688 | 3392 |
| Adult male body / male | low | 760636 | 19562 / 14 | 45688 | 3392 |
| Linen tunic / male | standard | 266388 | 3746 / 2 | 45688 | 3392 |
| Linen tunic / male | low | 224220 | 2247 / 2 | 45688 | 3392 |
| Linen tunic / female | standard | 266408 | 3746 / 2 | 45688 | 3392 |
| Linen tunic / female | low | 224188 | 2246 / 2 | 45688 | 3392 |
| Woven trousers / male | standard | 224812 | 2460 / 1 | 45688 | 3392 |
| Woven trousers / male | low | 196968 | 1476 / 1 | 45688 | 3392 |
| Woven trousers / female | standard | 224824 | 2460 / 1 | 45688 | 3392 |
| Woven trousers / female | low | 196884 | 1475 / 1 | 45688 | 3392 |
| Leather boots / male+female | standard | 240116 | 2352 / 3 | 45688 | 3392 |
| Leather boots / male+female | low | 240116 | 2352 / 3 | 45688 | 3392 |
| Bronze chest armor study / male | standard | 229620 | 2570 / 1 | 45688 | 3392 |
| Bronze chest armor study / male | low | 200492 | 1541 / 1 | 45688 | 3392 |
| Bronze chest armor study / female | standard | 229632 | 2570 / 1 | 45688 | 3392 |
| Bronze chest armor study / female | low | 200504 | 1542 / 1 | 45688 | 3392 |
| Short hair / male+female | standard | 164836 | 340 / 1 | 45688 | 3392 |
| Short hair / male+female | low | 164836 | 340 / 1 | 45688 | 3392 |
| Tied hair / male+female | standard | 177468 | 628 / 2 | 45688 | 3392 |
| Tied hair / male+female | low | 177468 | 628 / 2 | 45688 | 3392 |
| Visible sword study / male+female | standard | 168624 | 432 / 1 | 45688 | 3392 |
| Visible sword study / male+female | low | 168624 | 432 / 1 | 45688 | 3392 |
| Visible staff study / male+female | standard | 161300 | 216 / 1 | 45688 | 3392 |
| Visible staff study / male+female | low | 161300 | 216 / 1 | 45688 | 3392 |
| Visible wooden shield / male+female | standard | 156016 | 76 / 1 | 45688 | 3392 |
| Visible wooden shield / male+female | low | 156016 | 76 / 1 | 45688 | 3392 |
| Leather cap / male+female | standard | 164832 | 340 / 1 | 45688 | 3392 |
| Leather cap / male+female | low | 164832 | 340 / 1 | 45688 | 3392 |
| Adult female body / female | standard | 1099328 | 31504 / 15 | 45688 | 3392 |
| Adult female body / female | low | 785544 | 20305 / 15 | 45688 | 3392 |

Animation bytes sum unique sampler buffer views within each GLB. Inverse-bind bytes are 53 matrices of 16 float32 values. Both are included in the GLB total. JSON rig/track metadata, mesh skin weights and native object overhead are additional. No character image textures are embedded. Full PackedScene templates still retain unused rig/clip data; only live controllers are shared. A later reviewed mesh/clip package can reduce this transport/template duplication.

## Body replacement and reconstruction

Both fitted bodies and seven anchors are checked natively and in actual Web views at both qualities. Twelve alternating body replacements while walking keep the exact native skeleton/player identities, one visible body group and disposed prior meshes. The JSON round trip restores the same registered female armor/material/coverage; changed resource revisions are rejected. Controlled body latency is 2200 ms and is excluded from ordinary startup/swap comparisons. Actual body counters, last replacement time and both-body/quality source bytes are in the receipts.
