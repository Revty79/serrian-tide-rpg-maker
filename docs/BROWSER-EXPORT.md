# Browser export and implemented integration

V0.0.4 adds primary /appearance, preserving all three earlier routes and the same
Compatibility/single-thread export. External catalog 5 and independently validated
modular GLBs assemble on one live base skeleton/player; real BoneAttachment3D
owns rigid props. Templates, candidate components, coverage and failure behavior
are described in APPEARANCE-PIPELINE.md. `npm.cmd run appearance:test` exercises
actual Web assembly, palettes, swaps, latency, quality, revisions and recovery.
See PERFORMANCE-V0.0.4.md and WINDOWS-V0.0.4.md for current receipts and limits.
No authoring tool is needed by a player and no model is baked into PCK.

V0.0.3 adds /character while preserving /environment and /preview. Character GLBs
are external registered resources, not included in PCK. Godot Web's native
GLTFDocument imports only validated bounded data, checks the53-bone rig/three
clips, and instantiates a cached native PackedScene. Both qualities remain
Compatibility/single-thread; browser visitors need no authoring tools.
Use `npm.cmd run character:test` for actual movement, chunk/focus/camera, revision,
quality, native recreation and failure cases. See PERFORMANCE-V0.0.3.md and
WINDOWS-V0.0.3.md for receipts, browser limits and exact launch instructions.

V0.0.0 established the project/preset. V0.0.1 implements the embedded client,
strict lifecycle/control bridge, runtime PNG loading and direct bounded Godot
WebSocket probe. See COMPLETION-V0.0.1.md for actual evidence and limitations.
Supplement 001 revises V0.0.1 to a browser-based hybrid rendering environment:
2D environmental artwork and 3D placeholders sharing 3D coordinates. The existing
engine/template boundaries remain compatible. The subsequent V0.0.1 request
authorized implementing that scope; the supplement alone did not.
V0.0.2 retains that export/lifecycle and adds the data-driven environmental scene,
runtime chunk/asset contracts, panning and prepared quality files. See
[COMPLETION-V0.0.2.md](COMPLETION-V0.0.2.md) for current receipts/limits.

## Verified upstream constraints

[Godot's official Web export guide](https://docs.godotengine.org/en/stable/tutorials/export/exporting_for_web.html)
requires WebAssembly, WebGL 2 and the Compatibility renderer. Godot 4 C# Web
export is unsupported; this project uses Standard/GDScript. Single-thread export
is the baseline. Multithreaded exports require secure-context cross-origin
isolation and carefully coordinated COOP/COEP headers/subresource policies.

Use HTTPS/WSS outside trusted loopback development. Serve `.wasm` as
`application/wasm` and preserve the generated `.html`, `.js`, `.wasm`, `.pck`
basenames and relative paths. Configure compression correctly and verify MIME,
content encoding, cache keys and chunk/asset fetches on the actual host. PWA and
service-worker caching are off initially; stale executable/pack pairings must
never be silently combined.

## Reproducible project check and export

1. Install Godot **4.7.2 Standard stable**, matching **4.7.2.stable Standard**
   export templates from the same official release, and verify release digests.
2. Set `GODOT_BIN` to the executable if it is not on PATH. On Windows the local
   ignored `.tools/godot/Godot_v4.7.2-stable_win64_console.exe` is detected too.
3. Run `npm run godot:check`. This verifies the engine, headless editor import,
   script parsing and short scene execution. It does not exercise a GPU/browser.
4. Run `npm run godot:export`. The Web preset uses Compatibility, no extensions,
   no threads, no PWA, and exports to `apps/web/public/game/index.html`.
5. Test the export over HTTP(S), never `file://`; named-browser proof is separate
   from successful headless import/export.

Templates are installed in Godot's normal per-user export_templates location;
the engine selects its matching version directory. Downloads, templates,
generated exports and caches are excluded from Git. Rebuild before `next build`
when packaging an approved future Web client. No export is needed to build the
foundation website.

## Implemented V0.0.1 integration (ADR-016)

Host a dedicated generated HTML shell under a versioned game path on the
website's origin. A Next.js client component mounts one iframe after an explicit
user action, starts a versioned load/ready/error lifecycle, and can fully destroy
the engine/canvas on exit. Keep React responsible for surrounding navigation and
accessibility; keep Godot responsible for its rendering loop and gameplay input.

The current path is /game/index.html with per-launch instance UUIDs, launched
through /environment or the preserved /preview. A bounded scene mode and initial
quality preference select the scene; no arbitrary executable/resource path is
accepted from the URL. Custom HTML, generated external preview-config.js and the
bundled shared-schema preview-bridge.js use a scoped CSP without generic JS eval.
Only WebAssembly compilation is allowed by wasm-unsafe-eval; Zod runs jitless.
The iframe is destroyed on exit/error/navigation, and timeout/retry never creates
two active frames. The script bridge keeps its Godot callback alive explicitly.
Initial quality is frozen per launch URL, so live quality changes do not reload
the iframe or create a second engine. Reduced quality can be selected before
launch and fetches only its independently prepared smaller PNGs.

Use a narrow `postMessage` bridge; validate exact origin, source window, envelope
type, protocol and payload in both directions. Avoid `eval`, arbitrary engine
method calls, wildcard target origins, DOM secrets and long-lived credentials in
URLs. Same-origin iframe content has the site's privileges and must be entirely
trusted; iframe encapsulation is not a sandbox security claim. A sandbox/CSP
policy must be proven against Godot's WebAssembly loader before approval.

Future authentication should provide a short-lived, session-scoped connection
ticket over a validated channel; do not embed a session credential into the
export. Godot uses `WebSocketPeer` to send intentions to the authoritative server
over WSS; its high-level ENet protocol is not the Node ws transport. No native
UDP/raw TCP assumptions in browser code. The initial protocol probe carries no
identity or session ticket and cannot become authentication by renaming it.

Start with single-thread export. Do not add global COOP/COEP to the website by
default. If later measurements justify threads, review OAuth/popups, embedded
content, asset origins, workers and CDN policies together. Review CSP including
WASM compilation and websocket connect sources without broadly allowing unsafe
scripts. Do not silently weaken isolation to make a browser pass.

## Acceptance and risks

For the hybrid pipeline, measure environmental texture/download/decoded memory,
transparent overlap and quality variants alongside 3D geometry, rigged-character
animation and chunk residency. Fewer environmental polygons alone cannot establish
lower memory use or good browser performance. Multiple simultaneous animated
characters must be measured as soon as the animation slice exists, with consolidated
quality/performance validation at V0.0.7.

Validate consistent image/model perspective at the candidate restricted elevated
camera and zoom range; do not assume free rotation. Test transparency/edge quality,
ground contact/shadows, characters behind scenery, terrain seams, stairs/elevation
and interior/floor visibility as their milestones arrive. Image dimensions and
texture-quality changes must not alter world measurements, anchors or footprints.
Independently revised PNG artwork loads without an application/export rebuild in
the bounded V0.0.1/V0.0.2 studies. Preserve that proof as future model/animation
families are added; the retained GLB manifest alone does not implement their loader.

Exercise Google Chrome, Edge, Firefox and Safari on actual supported systems; confirm
WebGL2 context, rendering, resize, keyboard focus, pointer lock release, audio
user gesture, reload/unmount/re-entry and failed-load recovery. Safari/mobile
quirks and background-tab throttling require explicit results. Desktop does not
replace browser acceptance.

Capture cold/warm download bytes, engine startup, frame times, JS/WASM memory,
GPU constraints/context loss and low-quality settings on a named integrated-GPU
device near 4 GB RAM. Define an agreed test scene before setting budgets. The
placeholder is not a scalability benchmark or artistic approval. See RISKS.md
and V0.0.1-PLAN.md for the required next gate.

The ten-item combined graphical demonstration in ACCEPTANCE-CRITERIA.md requires
owner approval before mass asset production or full Creator Studio development.
The supplement approves the hybrid direction, while final camera specification,
demonstration acceptance remain pending. V0.0.1 implementation is authorized and
recorded in its completion report. Windows Playwright WebKit is engine coverage;
it does not replace Safari on macOS/iOS. Browser identity, version, GPU path and
actual errors/results are reported separately rather than treating Chromium as
proof for all browsers.
