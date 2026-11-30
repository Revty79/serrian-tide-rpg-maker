import { z } from "./configured-zod.js";

export const ENVIRONMENT_LIMITS = { catalogBytes: 262144, worldBytes: 131072, chunkBytes: 32768, imageBytes: 8388608, cacheEntries: 32, cacheBytes: 100663296, maxResidentChunks: 49 } as const;
const identity = z.string().max(128).regex(/^[a-z][a-z0-9]*(?:\.[a-z0-9-]+)+$/);
const revision = z.number().int().min(1).max(1000000);
const png = z.strictObject({
  file: z.string().max(96).regex(/^[a-z0-9-]+\.png$/),
  sha256: z.string().regex(/^[a-f0-9]{64}$/),
  image: z.strictObject({ width: z.number().int().min(1).max(2048), height: z.number().int().min(1).max(2048), bytes: z.number().int().min(33).max(ENVIRONMENT_LIMITS.imageBytes) }),
});
export const environmentVariantSchema = png.extend({ quality: z.enum(["standard", "low"]) });
const physical = z.strictObject({ width: z.number().positive().max(64), height: z.number().min(0).max(32), depth: z.number().min(0).max(64) });
export const environmentAssetSchema = z.strictObject({
  schemaVersion: z.literal(3), assetId: identity, revision,
  category: z.enum(["ground", "terrain-detail", "tree", "vegetation", "natural", "building", "decoration"]),
  displayName: z.string().min(1).max(80), format: z.literal("png"), source: png,
  variants: z.array(environmentVariantSchema).length(2), physical,
  anchor: z.strictObject({ u: z.number().min(0).max(1), v: z.number().min(0).max(1) }),
  visualOffset: z.strictObject({ x: z.number().min(-16).max(16), y: z.number().min(-16).max(16), z: z.number().min(-16).max(16) }),
  renderingType: z.enum(["terrain", "cutout", "overlay"]), permittedOrientations: z.tuple([z.literal(0)]),
  footprint: z.strictObject({ shape: z.enum(["rectangle", "ellipse"]), width: z.number().positive().max(64), depth: z.number().positive().max(64) }),
  transparency: z.enum(["opaque", "alpha-cutout", "alpha-blend"]),
  license: z.strictObject({ recordId: z.literal("ENVIRONMENT-001"), status: z.literal("project-unlicensed-test-only"), provenance: z.literal("ai-generated-original-test-art"), promptRecord: z.literal("assets/source/environment-art-prompts.md") }),
  compatibility: z.strictObject({ renderer: z.literal("godot-compatibility"), camera: z.literal("elevated-35-fixed"), loaderVersion: z.literal("0.0.2") }),
}).superRefine((asset, context) => {
  const issue = (message: string) => context.addIssue({ code: "custom", message });
  if (new Set(asset.variants.map(v => v.quality)).size !== 2) issue("Both unique quality variants are required");
  if (asset.variants.some(v => Math.abs(v.image.width / v.image.height - asset.source.image.width / asset.source.image.height) > 0.01 || Math.max(v.image.width, v.image.height) > Math.max(asset.source.image.width, asset.source.image.height))) issue("Variants must preserve source aspect and not upscale");
  if (asset.variants.some(v => v.quality === "low" && Math.max(v.image.width, v.image.height) > 512)) issue("Low variants must be independently prepared at <=512px");
  if (asset.renderingType === "terrain" && (asset.category !== "ground" || asset.physical.height !== 0 || asset.physical.depth <= 0 || asset.transparency !== "opaque")) issue("Invalid terrain dimensions/category/transparency");
  if (asset.renderingType === "cutout" && (asset.physical.height <= 0 || asset.transparency === "opaque")) issue("Cutouts require height and transparency");
  if (asset.renderingType === "overlay" && (asset.physical.depth <= 0 || asset.physical.height !== 0 || asset.transparency === "opaque")) issue("Overlays require a flat transparent footprint");
  if (asset.footprint.width > asset.physical.width || asset.footprint.depth > asset.physical.depth) issue("Footprint exceeds physical bounds");
});
export const environmentCatalogSchema = z.strictObject({ schemaVersion: z.literal(1), catalogId: identity, revision, assets: z.array(environmentAssetSchema).min(4).max(64) }).superRefine((catalog, context) => {
  const keys = catalog.assets.map(a => a.assetId + "@" + a.revision);
  const files = catalog.assets.flatMap(a => [a.source.file, ...a.variants.map(v => v.file)]);
  if (new Set(keys).size !== keys.length || new Set(files).size !== files.length) context.addIssue({ code: "custom", message: "Duplicate identity/revision or registered file" });
  const placements = new Map<string, string>();
  for (const a of catalog.assets) {
    const placement = JSON.stringify([a.physical, a.anchor, a.visualOffset, a.footprint, a.renderingType, a.permittedOrientations]);
    if (placements.has(a.assetId) && placements.get(a.assetId) !== placement) context.addIssue({ code: "custom", message: "Art-only revisions must preserve physical placement" });
    placements.set(a.assetId, placement);
  }
});
export const environmentProvenanceSchema = z.strictObject({
  recordId: z.literal("ENVIRONMENT-001"), sourceTool: z.literal("OpenAI imagegen built-in"),
  promptRecord: z.literal("assets/source/environment-art-prompts.md"), rightsStatus: z.literal("project-unlicensed-test-only"),
  preparation: z.literal("sharp-0.35.6-lanczos3-png"), artifacts: z.array(z.strictObject({ file: png.shape.file, sha256: png.shape.sha256 })).min(12).max(192),
});
const assetReference = z.strictObject({ assetId: identity, revision });
const coordinate = z.number().int().min(-1000000).max(1000000);
const metre = z.number().min(-1000000).max(1000000);
const position = z.strictObject({ x: metre, y: z.number().min(-32).max(32), z: metre });
export const environmentInstanceSchema = z.strictObject({ instanceId: z.string().min(1).max(180), asset: assetReference, position, scale: z.number().min(0.25).max(2), yaw: z.literal(0) });
const geometry = z.strictObject({ instanceId: z.string().min(1).max(180), position, size: z.strictObject({ x: z.number().positive().max(16), y: z.number().positive().max(16), z: z.number().positive().max(16) }), color: z.string().regex(/^#[a-f0-9]{6}$/) });
export const environmentChunkSchema = z.strictObject({
  schemaVersion: z.literal(1), worldId: identity, chunkId: z.string().max(160), x: coordinate, z: coordinate, revision,
  instances: z.array(environmentInstanceSchema).max(64), geometry: z.array(geometry).max(16),
}).superRefine((chunk, context) => {
  const ids = [...chunk.instances, ...chunk.geometry].map(i => i.instanceId);
  if (chunk.chunkId !== `${chunk.worldId}:${chunk.x}:${chunk.z}` || new Set(ids).size !== ids.length || ids.some(id => !id.startsWith(chunk.chunkId + "/"))) context.addIssue({ code: "custom", message: "Chunk and instance identities must be unique and owner-scoped" });
});
const chunkReference = z.strictObject({ chunkId: z.string().max(160), x: coordinate, z: coordinate, revision, file: z.string().max(96).regex(/^[a-z0-9-]+\.json$/), sha256: png.shape.sha256 });
export const environmentWorldSchema = z.strictObject({
  schemaVersion: z.literal(1), worldId: identity, revision, catalogId: identity,
  chunkSizeM: z.union([z.literal(8), z.literal(16), z.literal(32)]),
  inspectionBounds: z.strictObject({ minX: metre, maxX: metre, minZ: metre, maxZ: metre }),
  inspectionInstanceId: z.string().max(180),
  camera: z.strictObject({ home: z.strictObject({ x: metre, z: metre }), initialZoom: z.number().min(8).max(18) }),
  terrain: z.strictObject({ layers: z.tuple([assetReference, assetReference, assetReference, assetReference]), tileMetres: z.number().min(1).max(16), pathWidthMetres: z.number().min(1).max(8), plazaRadiusMetres: z.number().min(2).max(20), sandEdgeZ: metre }),
  chunks: z.array(chunkReference).min(1).max(256),
}).superRefine((world, context) => {
  const b = world.inspectionBounds;
  if (b.minX >= b.maxX || b.minZ >= b.maxZ) context.addIssue({ code: "custom", message: "Invalid inspection bounds" });
  if (new Set(world.chunks.map(c => c.chunkId)).size !== world.chunks.length || new Set(world.chunks.map(c => c.file)).size !== world.chunks.length || world.chunks.some(c => c.chunkId !== `${world.worldId}:${c.x}:${c.z}`)) context.addIssue({ code: "custom", message: "Duplicate or inconsistent chunk references" });
});
export type EnvironmentAsset = z.infer<typeof environmentAssetSchema>;
export type EnvironmentCatalog = z.infer<typeof environmentCatalogSchema>;
export type EnvironmentWorld = z.infer<typeof environmentWorldSchema>;
export type EnvironmentChunk = z.infer<typeof environmentChunkSchema>;
export type EnvironmentVariant = z.infer<typeof environmentVariantSchema>;
type CatalogReferences = Pick<EnvironmentCatalog,"catalogId"> & {assets:Pick<EnvironmentAsset,"assetId"|"revision"|"renderingType"|"permittedOrientations">[]};
export function validateEnvironmentWorld(catalog: CatalogReferences, world: EnvironmentWorld) {
  if (world.catalogId !== catalog.catalogId) throw new Error("World catalog mismatch");
  for (const ref of world.terrain.layers) if (!catalog.assets.some(a => a.assetId === ref.assetId && a.revision === ref.revision && a.renderingType === "terrain")) throw new Error("Unknown terrain material");
  return world;
}
export function validateEnvironmentChunk(catalog: CatalogReferences, world: EnvironmentWorld, chunk: EnvironmentChunk) {
  const ref = world.chunks.find(c => c.chunkId === chunk.chunkId);
  if (chunk.worldId !== world.worldId || !ref || ref.revision !== chunk.revision || ref.x !== chunk.x || ref.z !== chunk.z) throw new Error("Chunk revision/owner mismatch");
  for (const instance of [...chunk.instances, ...chunk.geometry]) if (Math.floor(instance.position.x / world.chunkSizeM) !== chunk.x || Math.floor(instance.position.z / world.chunkSizeM) !== chunk.z) throw new Error("Instance anchor is outside its owner chunk");
  for (const instance of chunk.instances) if (!catalog.assets.some(a => a.assetId === instance.asset.assetId && a.revision === instance.asset.revision && a.renderingType !== "terrain" && a.permittedOrientations.includes(instance.yaw))) throw new Error("Invalid instance asset/orientation");
  return chunk;
}
export function environmentChunkRadius(size: 8 | 16 | 32) { return size === 8 ? 3 : size === 16 ? 2 : 1; }
export const environmentMetricsSchema = z.strictObject({
  fps: z.number().min(0).max(1000), frameP50Ms: z.number().min(0).max(60000), frameP95Ms: z.number().min(0).max(60000),
  staticMemoryBytes: z.number().min(0), textureMemoryBytes: z.number().min(0), zoom: z.number().min(8).max(18),
  cameraX: metre, cameraZ: metre, chunkSizeM: z.union([z.literal(8), z.literal(16), z.literal(32)]), worldRevision: revision,
  loadedChunks: z.number().int().min(0).max(49), loadedInstances: z.number().int().min(0).max(3920), missingChunks: z.number().int().min(0).max(49),
  addedChunks: z.number().int().min(0), removedChunks: z.number().int().min(0), peakSceneChunks: z.number().int().min(0).max(98), chunkRequests: z.number().int().min(0), chunkCacheHits: z.number().int().min(0), cacheEntries: z.number().int().min(0).max(32), cacheBytes: z.number().min(0).max(ENVIRONMENT_LIMITS.cacheBytes),
  cacheHits: z.number().int().min(0), downloads: z.number().int().min(0), downloadBytes: z.number().int().min(0), decodes: z.number().int().min(0),
  lastLoadMs: z.number().min(0), textureMaxDimension: z.number().int().min(1).max(2048), quality: z.enum(["standard", "low"]),
  loadPhases: z.strictObject({ metadataMs: z.number().min(0), chunkMs: z.number().min(0), imageWaitMs: z.number().min(0), validationDecodeUploadMs: z.number().min(0), metadataPairParses: z.number().int().min(0), metadataPairHits: z.number().int().min(0), chunkParallelism: z.number().int().min(1).max(4) }),
  placementHash: png.shape.sha256, loadedKeys: z.array(z.string().max(160)).max(49),
  inspection: z.strictObject({ instanceId: z.string().max(180), x: metre, y: metre, z: metre, width: z.number().positive(), height: z.number().min(0) }).nullable(),
});
export type EnvironmentMetrics = z.infer<typeof environmentMetricsSchema>;
