import { BRIDGE_VERSION, clientMessageSchema, hostMessageSchema, previewCatalogSchema, serverHelloSchema, environmentCatalogSchema, environmentWorldSchema, environmentChunkSchema, validateEnvironmentChunk, validateEnvironmentWorld, characterAssetSchema, characterVariantSchema, inspectCharacterDocument, matchCharacterDocument } from "@serrian/contracts";
import { appearanceCatalogSchema, appearanceModelDescriptor, matchAppearanceDocument, resolveAppearance, appearanceVariantSchema, type AppearanceCatalog } from "@serrian/contracts";
import { physicalWorldSchema, physicalChunkSchema, validatePhysicalChunk, QUALITY_PROFILES } from "@serrian/contracts";
import {villageCatalogSchema,villageEnvironmentWorldSchema,villageEnvironmentChunkSchema,villagePhysicalWorldSchema,villagePhysicalChunkSchema,validateVillageEnvironmentWorld,validateVillageEnvironmentChunk,validateVillagePhysicalChunk,animationManifestSchema,animationPackageSchema} from "@serrian/contracts";

type RuntimeEngine = { startGame(options: { canvas: HTMLCanvasElement; onProgress(current: number, total: number): void }): Promise<void> };
type EngineType = { new(config: object): RuntimeEngine; getMissingFeatures(options: { threads: boolean }): string[] };
declare global { interface Window { Engine: EngineType; PreviewEngineConfig: object; SerrianPreview?: object } }
const runtime = window;
const instanceId = new URLSearchParams(location.search).get("instanceId");
const notice = document.getElementById("engine-notice")!;
const canvas = document.getElementById("canvas") as HTMLCanvasElement;
let callback: ((json: string) => void) | undefined;
let initialized = false;
// One immutable-by-content metadata pair per iframe. Chunk bytes/references still
// validate on every use; identical catalog/world schemas need not be rebuilt twice
// per chunk. No campaign/private knowledge or cross-launch cache lives here.
let environmentPair: { catalogText: string; worldText: string; catalog: ReturnType<typeof environmentCatalogSchema.parse>; world: ReturnType<typeof environmentWorldSchema.parse> } | undefined;
let metadataPairParses = 0;
let metadataPairHits = 0;
let villagePair: {catalogText:string;worldText:string;catalog:ReturnType<typeof villageCatalogSchema.parse>;world:ReturnType<typeof villageEnvironmentWorldSchema.parse>}|undefined;
let appearanceCache: { text: string; catalog: AppearanceCatalog } | undefined;
function appearanceCatalog(text: string) {
  if (!appearanceCache || appearanceCache.text !== text) appearanceCache = { text, catalog: appearanceCatalogSchema.parse(JSON.parse(text)) };
  return appearanceCache.catalog;
}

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
  get_mode() { const mode = new URLSearchParams(location.search).get("scene"); return mode === "consolidation" || mode === "village" || mode === "physical" || mode === "character" || mode === "appearance" || mode === "environment" ? mode : "legacy"; },
  is_canvas_focused() { return document.activeElement === canvas && document.hasFocus(); },
  get_chunk_parallelism() { return 4; },
  get_quality_profile(quality:string) { return JSON.stringify(QUALITY_PROFILES[quality==="low"?"low":"standard"]); },
  environment_validation_counts() { return JSON.stringify({ parses: metadataPairParses, hits: metadataPairHits }); },
  get_initial_quality() { return new URLSearchParams(location.search).get("quality") === "low" ? "low" : "standard"; },
  new_request_id() { return crypto.randomUUID(); },
  validate_catalog(json: string) {
    try { return JSON.stringify(previewCatalogSchema.parse(JSON.parse(json))); } catch { return ""; }
  },
  validate_physical_world(json: string) {
    try { return JSON.stringify(physicalWorldSchema.parse(JSON.parse(json))); } catch { return ""; }
  },
  validate_village_catalog(json:string){try{return JSON.stringify(villageCatalogSchema.parse(JSON.parse(json)));}catch{return "";}},
  validate_village_world(json:string,catalog:string){try{return JSON.stringify(validateVillageEnvironmentWorld(villageCatalogSchema.parse(JSON.parse(catalog)),villageEnvironmentWorldSchema.parse(JSON.parse(json))));}catch{return "";}},
  validate_village_chunk(json:string,catalog:string,world:string,file:string){try{
    if(!villagePair||villagePair.catalogText!==catalog||villagePair.worldText!==world){const c=villageCatalogSchema.parse(JSON.parse(catalog)),w=villageEnvironmentWorldSchema.parse(JSON.parse(world));validateVillageEnvironmentWorld(c,w);villagePair={catalogText:catalog,worldText:world,catalog:c,world:w};metadataPairParses++;}else metadataPairHits++;
    return JSON.stringify(validateVillageEnvironmentChunk(villagePair.catalog,villagePair.world,villageEnvironmentChunkSchema.parse(JSON.parse(json)),file));
  }catch{return "";}},
  validate_village_physical_world(json:string){try{return JSON.stringify(villagePhysicalWorldSchema.parse(JSON.parse(json)));}catch{return "";}},
  validate_village_physical_chunk(json:string,world:string,file:string){try{return JSON.stringify(validateVillagePhysicalChunk(villagePhysicalWorldSchema.parse(JSON.parse(world)),villagePhysicalChunkSchema.parse(JSON.parse(json)),file));}catch{return "";}},
  validate_animation_manifest(json:string){try{return JSON.stringify(animationManifestSchema.parse(JSON.parse(json)));}catch{return "";}},
  validate_animation_package(json:string,manifest:string){try{const m=animationManifestSchema.parse(JSON.parse(manifest)),p=animationPackageSchema.parse(JSON.parse(json));if(p.revision!==m.package.revision||p.rigProfile!==m.rigProfile)return "";return JSON.stringify(p);}catch{return "";}},
  validate_physical_chunk(json: string, world: string, file: string) {
    try {
      const parsed = physicalWorldSchema.parse(JSON.parse(world)), ref = parsed.chunks.find(c => c.file === file);
      if (!ref) return "";
      return JSON.stringify(validatePhysicalChunk(parsed, physicalChunkSchema.parse(JSON.parse(json)), ref));
    } catch { return ""; }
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
    try {
      if (!environmentPair || environmentPair.catalogText !== catalog || environmentPair.worldText !== world) {
        const parsedCatalog = environmentCatalogSchema.parse(JSON.parse(catalog));
        const parsedWorld = validateEnvironmentWorld(parsedCatalog, environmentWorldSchema.parse(JSON.parse(world)));
        environmentPair = { catalogText: catalog, worldText: world, catalog: parsedCatalog, world: parsedWorld }; metadataPairParses++;
      } else metadataPairHits++;
      return JSON.stringify(validateEnvironmentChunk(environmentPair.catalog, environmentPair.world, environmentChunkSchema.parse(JSON.parse(json))));
    } catch { return ""; }
  },
  validate_character_asset(json: string) {
    try { return JSON.stringify(characterAssetSchema.parse(JSON.parse(json))); } catch { return ""; }
  },
  validate_character_document(json: string, binLength: number, asset: string, variant: string) {
    try { matchCharacterDocument(inspectCharacterDocument(JSON.parse(json), binLength), characterAssetSchema.parse(JSON.parse(asset)), characterVariantSchema.parse(JSON.parse(variant))); return true; } catch { return false; }
  },
  validate_appearance_catalog(json: string) {
    try { return JSON.stringify(appearanceCatalog(json)); } catch { return ""; }
  },
  appearance_descriptor(json: string, id: string) {
    try { const c = appearanceCatalog(json), resource = c.resources.find(r => r.assetId === id); return resource ? JSON.stringify(appearanceModelDescriptor(c, resource)) : ""; } catch { return ""; }
  },
  appearance_plan(json: string, selection: string) {
    try { return JSON.stringify(resolveAppearance(appearanceCatalog(json), JSON.parse(selection))); } catch { return ""; }
  },
  validate_appearance_document(json: string, binLength: number, catalog: string, id: string, variant: string) {
    try { const c = appearanceCatalog(catalog), r = c.resources.find(r => r.assetId === id); if (!r) return false; matchAppearanceDocument(inspectCharacterDocument(JSON.parse(json), binLength), c, r, appearanceVariantSchema.parse(JSON.parse(variant))); return true; } catch { return false; }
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
  if ((parsed.data.type === "host.command" && parsed.data.action === "focus") || (parsed.data.type === "host.character-command" && ["follow", "inspect", "walk", "run"].includes(parsed.data.action)) || ((parsed.data.type === "host.physical"||parsed.data.type==="host.village") && parsed.data.action === "destination")) canvas.focus();
});
canvas.addEventListener("blur", () => {
  if (initialized && callback) {
    const message = hostMessageSchema.safeParse({ type: "host.character-command", bridgeVersion: BRIDGE_VERSION, instanceId, action: "release" });
    if (message.success) callback(JSON.stringify(message.data));
  }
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
