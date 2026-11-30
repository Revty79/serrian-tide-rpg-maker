import { BRIDGE_VERSION, clientMessageSchema, hostMessageSchema, previewCatalogSchema, serverHelloSchema, environmentCatalogSchema, environmentWorldSchema, environmentChunkSchema, validateEnvironmentChunk, validateEnvironmentWorld } from "@serrian/contracts";

type RuntimeEngine = { startGame(options: { canvas: HTMLCanvasElement; onProgress(current: number, total: number): void }): Promise<void> };
type EngineType = { new(config: object): RuntimeEngine; getMissingFeatures(options: { threads: boolean }): string[] };
declare global { interface Window { Engine: EngineType; PreviewEngineConfig: object; SerrianPreview?: object } }
const runtime = window;
const instanceId = new URLSearchParams(location.search).get("instanceId");
const notice = document.getElementById("engine-notice")!;
const canvas = document.getElementById("canvas") as HTMLCanvasElement;
let callback: ((json: string) => void) | undefined;
let initialized = false;

function send(payload: object) {
  const parsed = clientMessageSchema.safeParse({ ...payload, bridgeVersion: BRIDGE_VERSION, instanceId });
  if (parsed.success && parent !== window) parent.postMessage(parsed.data, location.origin);
}
function fail(code: "ENGINE" | "GRAPHICS" | "BRIDGE", message: string) {
  notice.textContent = message;
  notice.hidden = false;
  send({ type: "client.error", code, message });
}
runtime.SerrianPreview = {
  register(fn: (json: string) => void) { callback = fn; send({ type: "client.booted" }); },
  get_origin() { return location.origin; },
  get_mode() { return new URLSearchParams(location.search).get("scene") === "environment" ? "environment" : "legacy"; },
  get_initial_quality() { return new URLSearchParams(location.search).get("quality") === "low" ? "low" : "standard"; },
  new_request_id() { return crypto.randomUUID(); },
  validate_catalog(json: string) {
    try { return JSON.stringify(previewCatalogSchema.parse(JSON.parse(json))); } catch { return ""; }
  },
  validate_hello(json: string) {
    try { return serverHelloSchema.safeParse(JSON.parse(json)).success; } catch { return false; }
  },
  validate_environment_catalog(json: string) {
    try { return JSON.stringify(environmentCatalogSchema.parse(JSON.parse(json))); } catch { return ""; }
  },
  validate_environment_world(json: string, catalog: string) {
    try { return JSON.stringify(validateEnvironmentWorld(environmentCatalogSchema.parse(JSON.parse(catalog)), environmentWorldSchema.parse(JSON.parse(json)))); } catch { return ""; }
  },
  validate_environment_chunk(json: string, catalog: string, world: string) {
    try { return JSON.stringify(validateEnvironmentChunk(environmentCatalogSchema.parse(JSON.parse(catalog)), environmentWorldSchema.parse(JSON.parse(world)), environmentChunkSchema.parse(JSON.parse(json)))); } catch { return ""; }
  },
  send(json: string) {
    try {
      const payload = JSON.parse(json);
      if (payload.type === "client.ready") { notice.hidden = true; canvas.focus(); }
      send(payload);
    } catch { fail("BRIDGE", "The environment returned an invalid message. Exit and retry."); }
  },
};
window.addEventListener("message", (event) => {
  if (event.origin !== location.origin || event.source !== parent || typeof event.data !== "object") return;
  const parsed = hostMessageSchema.safeParse(event.data);
  if (!parsed.success || parsed.data.instanceId !== instanceId || !callback) return;
  if (parsed.data.type === "host.initialize") {
    if (initialized) return;
    initialized = true;
  } else if (!initialized) return;
  callback(JSON.stringify(parsed.data));
});
canvas.addEventListener("keydown", (event) => {
  if (event.key === "Escape") { event.preventDefault(); canvas.blur(); send({ type: "client.return-focus" }); }
});
canvas.addEventListener("webglcontextlost", (event) => {
  event.preventDefault(); fail("GRAPHICS", "The graphics context was lost. Exit and retry with fewer browser tabs open.");
});

async function start() {
  if (!instanceId || parent === window) { fail("BRIDGE", "Launch this environment from the website preview."); return; }
  const missing = runtime.Engine.getMissingFeatures({ threads: false });
  if (missing.length) { fail("GRAPHICS", "This browser needs WebAssembly and WebGL 2 to open the environment."); return; }
  try {
    const engine = new runtime.Engine(runtime.PreviewEngineConfig);
    await engine.startGame({ canvas, onProgress(current, total) {
      send({ type: "client.loading", progress: total > 0 ? Math.min(1, Math.max(0, current / total)) : 0 });
    } });
  } catch (error) {
    console.error("Godot preview startup failed", error);
    fail("ENGINE", "The environment could not start. Check the exported files and retry.");
  }
}
void start();
