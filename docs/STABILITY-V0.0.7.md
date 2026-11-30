# V0.0.7 extended-session stability

Final frozen F passes all 550 feature groups across Chrome, Edge,
Firefox and Windows WebKit, plus sixteen long-route state-transfer cases.
Healthy browser errors are zero; deliberate missing-resource responses and
unsupported-environment checks are separately retained. See the complete passed
check names and fingerprints in [the receipt](evidence/v0.0.7/measurements.json).

| Sustained engine | Requested exploration seconds | Actual exploration seconds | Complete loops | Normalized landmarks |
| --- | --- | --- | --- | --- |
| chrome | 600 | 613.1 | 6 | 6 |
| firefox | 300 | 316.9 | 3 | 3 |

Launch/warm/stress/final checks add time. The final complete exploration iteration
may extend the requested interval. Loops exercise continuous foreground movement,
expanded signed chunk crossings, tavern entry/exit, both bodies, clothing/armor,
sword/staff/shield, quality, camera, 1/13/24 actors and malformed-world explicit
recovery. The full feature suites also exercise all three interiors, ramps/stairs,
physical collisions, focus/input release, resource faults and exit/relaunch.
Fault routing starts after warm timing and disables HTTP caching afterward.

| Landmark | Body / profile | Actors/rigs/players | Graphical/physical/cache chunks | Retained image estimate MiB | Own Chromium private commit MiB |
| --- | --- | --- | --- | --- | --- |
| chrome soak-landmark-0 | body / low | 1/1/1 | 25/25/64 | 31.9 | 1134.2 |
| chrome soak-landmark-1 | body-female / standard | 1/1/1 | 25/25/64 | 90.5 | 1238.8 |
| chrome soak-landmark-2 | body / low | 1/1/1 | 25/25/64 | 27.8 | 1108.4 |
| chrome soak-landmark-3 | body-female / standard | 1/1/1 | 25/25/64 | 90.5 | 1295.5 |
| chrome soak-landmark-4 | body / low | 1/1/1 | 25/25/64 | 31.7 | 1308.0 |
| chrome soak-landmark-5 | body-female / standard | 1/1/1 | 25/25/64 | 90.5 | 1154.3 |
| firefox soak-landmark-0 | body / low | 1/1/1 | 25/25/64 | 27.8 | Unavailable |
| firefox soak-landmark-1 | body-female / standard | 1/1/1 | 25/25/64 | 90.5 | Unavailable |
| firefox soak-landmark-2 | body / low | 1/1/1 | 25/25/64 | 31.7 | Unavailable |

Landmarks normalize to one actor at the plaza. Compare matching body/profile
conditions; alternating rows are not identical scenes. Actor and support-adapter
creation/disposal balances, independent live rig/player counts, graphical/physical
caps and Low's retained image estimate are checked on actual samples. Shared
meshes/materials/libraries and root-node counts are retained for inspection.
These observations detect bounded ownership regressions; they do not establish
zero native/WASM/driver leakage or unlimited session stability. JS/engine counters
are partial, unavailable or zero in some engines. Own CDP process private commit
is not physical/GPU memory, and working-set sums can double-count shared pages.

Quality/body/equipment changes additionally run against the original long Village
route in each engine. Each of four transfers starts away from spawn and checks
actual displacement against authored speed and elapsed time, stable logical actor
and world, continued animation, successful validation and explicit teardown.
The earlier 350ms driver assertion sampled the same published phase twice;
waiting for an actual new phase corrected the test without weakening position bounds.

The first final Chrome extended attempt completed two loops (204seconds), then
its third fixed-duration keyboard return ended at x=-33.29. A direct plaza
destination was outside loaded support and correctly rejected. The driver now
reaches the west point and returns through bounded 12m real UI road destinations,
retaining arrival assertions. The failed attempt stays diagnostic; the corrected
full Chrome run supplies the passing duration above. No application, resource or
compiled-output change was needed. The validation-only before/after source hashes
are recorded in the source freeze. The outer shell also misreported that failure;
the driver explicitly exits 1 after cleanup, and fresh passing reports are required
in addition to command status. General missing-script/TSX exit probes returned 1;
the exact observed browser-cleanup/status masking cause remains unproven.

Native coverage passes 37 physical and 65 Village assertions, adds 52 expanded
world and 494 imported-Skin assertions, and runs the six explicit lifecycle
assertions. Animation passes 23,533 original/refinement assertions plus a separate
33,720 accumulated-delta assertions (6,720 poses, 720 transitions), preserving
the original grounding tolerance. Candidate F's first native lifecycle process
reported all six disposal passes but exited 0xC0000005. The isolated repeat and
subsequent complete native/export pipeline passed. This unresolved pinned-Windows-
engine shutdown limitation is documented; no claim that disposal fully fixes it.

The unchanged Village checker counted 68 assertions on the reproduced V006
baseline and 65 on F. It asserts each returned route segment individually, so
the count depends on the path's waypoint count. The validated direct-route
optimization reduces waypoints; all original scenarios and assertions remain
in the byte-identical checker. This is not removal of three test cases.

Diagnostic probes A/B/C/E are separate revisions, not final frozen-F passes.
A timed out waiting for a scrolled-offscreen command acknowledgement; B exposed
an ambiguous driver alert selector; both driver issues were corrected and C
completed. Failed raw receipts remain ignored and separate. No acceptance
criterion, body/hash/provenance check or animation tolerance was relaxed.

The [Windows guide](WINDOWS-V0.0.7.md) gives exact suite/soak/hardware commands.
Representative 4 GB, actual Apple/Safari/mobile/native-touch testing remains
unavailable. Bounded workstation sessions cannot grant that acceptance. No
accounts, database operations, campaign persistence, production multiplayer,
canonical rules, AI inference, deployment or other application's state was used.
