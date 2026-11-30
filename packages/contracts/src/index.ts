import { villageIntentSchema, villageMetricsSchema } from "./village.js";
import { z } from "./configured-zod.js";
import { environmentAssetSchema, environmentMetricsSchema } from "./environment.js";
import { characterAssetSchema, characterIntentSchema, characterMetricsSchema } from "./character.js";
import { appearanceCatalogSchema, appearanceIntentSchema, appearanceMetricsSchema } from "./appearance.js";
import { physicalIntentSchema, physicalMetricsSchema } from "./physical.js";
export * from "./physical.js";
export * from "./environment.js";
export * from "./character.js";
export * from "./appearance.js";

export const APP_VERSION = "0.0.7" as const;
export const PROTOCOL_VERSION = "0.0.0" as const;
export const MAX_MESSAGE_BYTES = 4096;

// Infrastructure negotiation only. These messages grant no identity or campaign access.
export const clientHelloSchema = z.strictObject({
  type: z.literal("client.hello"),
  protocolVersion: z.literal(PROTOCOL_VERSION),
  requestId: z.uuid(),
});
export const serverHelloSchema = z.strictObject({
  type: z.literal("server.hello"),
  protocolVersion: z.literal(PROTOCOL_VERSION),
  requestId: z.uuid(),
  serverVersion: z.literal(APP_VERSION),
  capabilities: z.tuple([]),
});
export const healthSchema = z.strictObject({
  service: z.literal("serrian-rpg-maker-server"),
  version: z.literal(APP_VERSION),
  protocolVersion: z.literal(PROTOCOL_VERSION),
  status: z.literal("ok"),
  database: z.literal("not-connected"),
});
export type ClientHello = z.infer<typeof clientHelloSchema>;
export type ServerHello = z.infer<typeof serverHelloSchema>;
export type Health = z.infer<typeof healthSchema>;

export const modelAssetManifestSchema = z.strictObject({
  schemaVersion: z.literal(1),
  assetId: z.string().regex(/^[a-z][a-z0-9]*(?:\.[a-z0-9-]+)+$/),
  revision: z.number().int().positive(),
  kind: z.enum(["character", "terrain", "building", "prop", "animation", "material"]),
  file: z.string().regex(/^[a-zA-Z0-9][a-zA-Z0-9_/-]*\.glb$/).refine((value) => !value.split("/").includes("..")),
  sha256: z.string().regex(/^[a-f0-9]{64}$/),
  licenseRecord: z.string().min(1),
});

export const BRIDGE_VERSION = "0.0.7" as const;
export const MAX_ARTWORK_BYTES = 8 * 1024 * 1024;
const finiteOffset = z.number().min(-32).max(32);
export const artworkManifestSchema = z.strictObject({
  schemaVersion: z.literal(2),
  assetId: z.string().regex(/^serrian\.preview\.[a-z0-9-]+$/),
  revision: z.number().int().min(1).max(10000),
  file: z.string().regex(/^[a-z0-9-]+\.png$/),
  format: z.literal("png"),
  sha256: z.string().regex(/^[a-f0-9]{64}$/),
  image: z.strictObject({ width: z.number().int().min(1).max(2048), height: z.number().int().min(1).max(2048), bytes: z.number().int().min(33).max(MAX_ARTWORK_BYTES) }),
  physical: z.strictObject({ width: z.number().positive().max(32), height: z.number().min(0).max(16), depth: z.number().min(0).max(32) }),
  anchor: z.strictObject({ u: z.number().min(0).max(1), v: z.number().min(0).max(1) }),
  visualOffset: z.strictObject({ x: finiteOffset, y: finiteOffset, z: finiteOffset }),
  renderingType: z.enum(["ground", "cutout"]),
  permittedOrientations: z.tuple([z.literal(0)]),
  license: z.strictObject({ recordId: z.literal("PREVIEW-001"), status: z.literal("project-unlicensed-test-only"), provenance: z.literal("ai-generated-original-test-art"), promptRecord: z.literal("assets/source/preview-art-prompts.md") }),
}).superRefine((asset, context) => {
  if ((asset.renderingType === "ground" && (asset.physical.depth <= 0 || asset.physical.height !== 0)) || (asset.renderingType === "cutout" && asset.physical.height <= 0)) context.addIssue({ code: "custom", message: "Invalid physical dimensions for rendering type" });
});
export const assetManifestSchema = z.discriminatedUnion("schemaVersion", [modelAssetManifestSchema, artworkManifestSchema, environmentAssetSchema, characterAssetSchema, appearanceCatalogSchema]);
export const previewCatalogSchema = z.strictObject({
  schemaVersion: z.literal(1),
  catalogId: z.literal("serrian.preview.garden"),
  activeTreeRevision: z.number().int().min(1).max(10000),
  assets: z.array(artworkManifestSchema).min(3).max(6),
}).superRefine((catalog, context) => {
  const keys = catalog.assets.map((asset) => `${asset.assetId}@${asset.revision}`);
  if (new Set(keys).size !== keys.length || new Set(catalog.assets.map(a => a.file)).size !== catalog.assets.length) context.addIssue({ code: "custom", message: "Duplicate asset identity or file" });
  if (!catalog.assets.some(a => a.assetId === "serrian.preview.ground" && a.revision === 1 && a.renderingType === "ground")) context.addIssue({ code: "custom", message: "Ground required" });
  for (const revision of [1, 2]) if (!catalog.assets.some(a => a.assetId === "serrian.preview.tree" && a.revision === revision && a.renderingType === "cutout")) context.addIssue({ code: "custom", message: "Both tree revisions required" });
  if (!catalog.assets.some(a => a.assetId === "serrian.preview.tree" && a.revision === catalog.activeTreeRevision && a.renderingType === "cutout")) context.addIssue({ code: "custom", message: "Active artwork revision is not registered" });
  const trees = catalog.assets.filter(a => a.assetId === "serrian.preview.tree");
  if (new Set(trees.map(a => JSON.stringify([a.physical, a.anchor, a.visualOffset, a.permittedOrientations]))).size !== 1) context.addIssue({ code: "custom", message: "Artwork-only revisions must preserve physical placement" });
});
export type ArtworkManifest = z.infer<typeof artworkManifestSchema>;
export type PreviewCatalog = z.infer<typeof previewCatalogSchema>;
export const previewProvenanceSchema = z.strictObject({
  recordId: z.literal("PREVIEW-001"),
  sourceTool: z.literal("OpenAI imagegen built-in"),
  promptRecord: z.literal("assets/source/preview-art-prompts.md"),
  rightsStatus: z.literal("project-unlicensed-test-only"),
  artifacts: z.array(z.strictObject({ file: z.string().regex(/^[a-z0-9-]+\.png$/), sha256: z.string().regex(/^[a-f0-9]{64}$/) })).min(3).max(6),
});

const bridgeBase = { bridgeVersion: z.literal(BRIDGE_VERSION), instanceId: z.uuid() };
export const hostMessageSchema = z.discriminatedUnion("type", [
  z.strictObject({ ...bridgeBase, type: z.literal("host.initialize") }),
  z.strictObject({ ...bridgeBase, type: z.literal("host.command"), action: z.enum(["zoom-in", "zoom-out", "tree-r1", "tree-r2", "reload-artwork", "quality-standard", "quality-low", "probe", "focus", "home", "exit"]) }),
  z.strictObject({ ...bridgeBase, type: z.literal("host.navigate"), x: z.number().min(-1000000).max(1000000), z: z.number().min(-1000000).max(1000000) }),
  characterIntentSchema.extend({ ...bridgeBase, type: z.literal("host.character-intent") }),
  z.strictObject({ ...bridgeBase, type: z.literal("host.character-command"), action: z.enum(["follow", "inspect", "release", "reload", "walk", "run", "animation-on", "animation-off"]) }),
  appearanceIntentSchema.extend({ ...bridgeBase, type: z.literal("host.appearance") }),
  physicalIntentSchema.safeExtend({ ...bridgeBase, type: z.literal("host.physical") }),
  villageIntentSchema.safeExtend({ ...bridgeBase, type: z.literal("host.village") }),
]);
export const previewMetricsSchema = z.strictObject({
  fps: z.number().min(0).max(1000), frameP50Ms: z.number().min(0).max(60000), frameP95Ms: z.number().min(0).max(60000),
  staticMemoryBytes: z.number().min(0), textureMemoryBytes: z.number().min(0),
  zoom: z.number().min(8).max(18), treeRevision: z.number().int().min(1).max(10000), textureMaxDimension: z.number().int().min(1).max(2048),
  groundWidthM: z.number().positive().max(32), treeWidthM: z.number().positive().max(32),
});
export const clientMessageSchema = z.discriminatedUnion("type", [
  z.strictObject({ ...bridgeBase, type: z.literal("client.loading"), progress: z.number().min(0).max(1) }),
  z.strictObject({ ...bridgeBase, type: z.literal("client.booted") }),
  z.strictObject({ ...bridgeBase, type: z.literal("client.ready") }),
  z.strictObject({ ...bridgeBase, type: z.literal("client.return-focus") }),
  z.strictObject({ ...bridgeBase, type: z.literal("client.error"), code: z.enum(["ENGINE", "GRAPHICS", "ARTWORK", "BRIDGE", "CHARACTER"]), message: z.string().min(1).max(240) }),
  z.strictObject({ ...bridgeBase, type: z.literal("client.status"), scope: z.enum(["artwork", "server", "character", "appearance", "physical", "village", "animation"]), state: z.enum(["loading", "ok", "error"]), message: z.string().max(240) }),
  z.strictObject({ ...bridgeBase, type: z.literal("client.metrics"), metrics: previewMetricsSchema }),
  z.strictObject({ ...bridgeBase, type: z.literal("client.environment-metrics"), metrics: environmentMetricsSchema }),
  z.strictObject({ ...bridgeBase, type: z.literal("client.character-metrics"), metrics: characterMetricsSchema }),
  z.strictObject({ ...bridgeBase, type: z.literal("client.appearance-metrics"), metrics: appearanceMetricsSchema }),
  z.strictObject({ ...bridgeBase, type: z.literal("client.physical-metrics"), metrics: physicalMetricsSchema }),
  z.strictObject({ ...bridgeBase, type: z.literal("client.village-metrics"), metrics: villageMetricsSchema }),
]);
export type PreviewMetrics = z.infer<typeof previewMetricsSchema>;
export type HostMessage = z.infer<typeof hostMessageSchema>;

export * from "./village.js";
export * from "./animation.js";

export * from './quality.js';
