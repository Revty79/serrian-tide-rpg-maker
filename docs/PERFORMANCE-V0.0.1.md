# V0.0.1 browser measurements

Measured 2026-11-29 against the final production build. Google Chrome is an
explicit target alongside Edge and Firefox; Windows WebKit provides additional
engine coverage. Each completed the same 15 functional checkpoint groups with
zero healthy-run console/page errors. The machine-readable [measurements](evidence/v0.0.1/measurements.json)
include exact timestamps, bytes, samples, renderer strings and identical application hashes.

## Startup and frames

| Actual browser | Cold (s) | Four warm entries (s) | Sampled FPS range | Frame p50 range (ms) | Frame p95 range (ms) | Checks |
| --- | --- | --- | --- | --- | --- | --- |
| Google Chrome 134.0.6998.166 | 12.02 | 3.95, 3.81, 3.80, 3.76 | 56.0–56.0 | 17.9–18.0 | 18.1–18.1 | 15/15 |
| Microsoft Edge 158.0.4370.45 | 12.31 | 3.95, 3.81, 3.76, 3.78 | 56.0–56.0 | 17.9–18.0 | 18.1–18.3 | 15/15 |
| Firefox 159.0 | 13.07 | 10.77, 11.78, 11.16, 11.26 | 34.0–56.0 | 16.7–30.0 | 27.3–33.3 | 15/15 |
| Playwright WebKit (Windows) 27.2 | 11.69 | 11.56, 11.48, 11.51, 12.37 | 60.0–60.0 | 16.7–16.7 | 18.1–19.7 | 15/15 |

Cold is a new isolated browser context/profile cache. It does not clear the OS,
GPU driver or server cache. Startup wall time begins at the Launch click and
ends after ready, a correlated server success and an observed positive FPS.
Four warm entries include three repeated entry/exits and a responsive check.
Metrics are sampled after four seconds settling, using the engine rolling window
of up to 600 process-frame deltas. These are short scene samples, not GPU timings
or a long-session stress benchmark. Browser jobs ran sequentially.

Firefox varied down to 34 FPS in this final run despite completing all functional
checks. Warm startup was also slower in Firefox and WebKit. These results remain
visible for later optimization; no 60 FPS or low-end capability claim is made.
The engine target cap is 60 FPS; small reported deviations reflect sampling.

## Observed downloads and partial memory

MiB uses 1,048,576 bytes. First settled entry only; exact per-entry values are in JSON.

| Browser | Game transfer / encoded / decoded (MiB) | Website resource transfer (MiB) | Engine texture counter (MiB) | Chromium used JS heap (MiB) |
| --- | --- | --- | --- | --- |
| Google Chrome | 14.84 / 14.84 / 43.36 | 0.18 | 19.50 | 83.21 |
| Microsoft Edge | 14.84 / 14.84 / 43.36 | 0.18 | 19.50 | 44.31 |
| Firefox | 14.84 / 14.84 / 43.37 | 0.18 | 19.50 | Unavailable |
| Playwright WebKit (Windows) | 14.84 / 14.84 / 43.36 | 0.17 | 19.50 | Unavailable |

The game totals cover initial engine/bridge/config/PCK/WASM and catalog/artwork
resource entries. Website totals exclude the HTML document. Resource Timing does
not expose a complete network trace; caches, HTTP overhead and browser reporting
differ. The JSON includes initial game paths, encoded/decoded bytes and durations.
The uncompressed WASM is about 38 MiB; initial artwork is fetched separately from
the independent service through same-origin website proxies. Autumn art is loaded
on demand. PNG source sizes are 3,322,874 bytes (ground), 1,864,590 (green tree)
and 1,876,297 (autumn tree); both tree instances share one texture.

Godot static memory reports zero/unavailable in these exports. Engine texture
counters and Chromium heap estimates are partial and are not comparable total
residency measurements across browser brands. Firefox/WebKit expose no
performance.memory result here. The 512px mode preserves 14m/3.6m mesh widths,
but still downloads/decodes the 1254px originals; lower download/peak memory and
complete post-exit OS/GPU reclamation have not been demonstrated.

## Hardware and scope

Windows 11 Home 10.0.26300; AMD Ryzen 5 5600G; 32,898,056 KiB visible RAM
(about 31.4 GiB). Windows enumerates AMD Radeon RX 6600 and integrated Radeon
graphics. The actual browser-reported rendering paths are recorded below.

| Browser | Reported renderer |
| --- | --- |
| Google Chrome | ANGLE (AMD, AMD Radeon RX 6600 (0x000073FF) Direct3D11 vs_5_0 ps_5_0, D3D11) |
| Microsoft Edge | ANGLE (AMD, AMD Radeon RX 6600 (0x000073FF) Direct3D11 vs_5_0 ps_5_0, D3D11) |
| Firefox | ANGLE (AMD, Radeon R9 200 Series Direct3D11 vs_5_0 ps_5_0), or similar |
| Playwright WebKit (Windows) | Apple GPU |

Firefox’s privacy-adjusted label does not prove a physical R9 GPU. Windows
Playwright WebKit’s “Apple GPU” label does not establish Apple hardware or an
actual Safari browser. Actual Safari/macOS/iOS, physical phones/tablets, roughly
4 GB RAM and low-end integrated GPUs remain **unverified**. Managed Chromium’s
earlier software-renderer development run is excluded from this final table.
No claim covers every browser/version; unavailable WebGL2 is handled explicitly.

## Functional and visual evidence

All four browsers exercised real Godot/WASM/WebGL2 and direct Godot-to-server
communication, zoom, r1→r2 live replacement and a new post-build r3 filename
with unchanged application/server hashes, texture/physical-size separation,
bad catalog/corrupt or missing PNG recovery, initial failure/retry, invalid bridge
messages, two-attempt rejection of unsupported server replies, keyboard focus,
entry/exit/navigation teardown, 390px responsive layout and unavailable WebGL2.
Injected 404 resource errors are recorded separately. Catalog/provenance and
temporary registration files are restored afterward.

The screenshot set was captured in actual Google Chrome and visually inspected:
[green](evidence/v0.0.1/hybrid-green.png), [autumn](evidence/v0.0.1/hybrid-autumn.png),
[narrow](evidence/v0.0.1/hybrid-narrow.png). These demonstrate this technical scene;
owner camera/artistic acceptance and physical-device acceptance remain pending.
Early development/interrupted runs, the fixed Firefox CSP failure and WebKit
offscreen-frame pause are described in the ledger rather than counted as passes.

Reproduce with [WINDOWS-V0.0.1.md](WINDOWS-V0.0.1.md). Raw/bulk diagnostics remain
ignored under .local/evidence/v0.0.1; only the compact data and three reviewed
screenshots are committed. No persistence, multiplayer, container or deployment
readiness follows from these measurements.
