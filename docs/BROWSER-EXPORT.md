# Browser export and proposed integration

V0.0.0 establishes the Godot project and Web preset and documents the approach.
It does **not** implement an embedded client, browser bridge, or Godot networking.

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
5. A later approved pass must test the export over HTTP(S), never `file://`.

Templates are installed in Godot's normal per-user export_templates location;
the engine selects its matching version directory. Downloads, templates,
generated exports and caches are excluded from Git. Rebuild before `next build`
when packaging an approved future Web client. No export is needed to build the
foundation website.

## Proposed V0.0.1 integration (ADR-016)

Host a dedicated generated HTML shell under a versioned game path on the
website's origin. A Next.js client component mounts one iframe after an explicit
user action, starts a versioned load/ready/error lifecycle, and can fully destroy
the engine/canvas on exit. Keep React responsible for surrounding navigation and
accessibility; keep Godot responsible for its rendering loop and gameplay input.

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

Exercise Chromium/Edge, Firefox and Safari on actual supported systems; confirm
WebGL2 context, rendering, resize, keyboard focus, pointer lock release, audio
user gesture, reload/unmount/re-entry and failed-load recovery. Safari/mobile
quirks and background-tab throttling require explicit results. Desktop does not
replace browser acceptance.

Capture cold/warm download bytes, engine startup, frame times, JS/WASM memory,
GPU constraints/context loss and low-quality settings on a named integrated-GPU
device near 4 GB RAM. Define an agreed test scene before setting budgets. The
placeholder is not a scalability benchmark or artistic approval. See RISKS.md
and V0.0.1-PLAN.md for the required next gate.
