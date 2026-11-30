import { readFile, realpath, stat } from "node:fs/promises";
import { resolve, sep } from "node:path";
import { createHash } from "node:crypto";
import { environmentCatalogSchema, environmentWorldSchema, environmentChunkSchema, environmentProvenanceSchema, ENVIRONMENT_LIMITS, validateEnvironmentWorld, validateEnvironmentChunk, type EnvironmentVariant } from "@serrian/contracts";
import { defaultAssetRoot } from "./artwork.js";

export async function boundedAssetFile(root: string, relative: string, limit: number) {
  const base = await realpath(root);
  const file = await realpath(resolve(root, relative));
  const normal = (path: string) => process.platform === "win32" ? path.toLowerCase() : path;
  if (!normal(file).startsWith(normal(base + sep))) throw new Error("Asset path escaped its root");
  const info = await stat(file);
  if (!info.isFile() || info.size > limit) throw new Error("Resource exceeds its bound");
  const bytes = await readFile(file);
  if (bytes.length > limit) throw new Error("Resource exceeds its bound");
  return bytes;
}
export async function readEnvironmentCatalog(root = defaultAssetRoot) {
  const catalog = environmentCatalogSchema.parse(JSON.parse((await boundedAssetFile(root, "manifests/environment.json", ENVIRONMENT_LIMITS.catalogBytes)).toString("utf8")));
  const provenance = environmentProvenanceSchema.parse(JSON.parse((await boundedAssetFile(root, "licenses/environment-provenance.json", 65536)).toString("utf8")));
  await boundedAssetFile(root, "source/environment-art-prompts.md", 131072);
  await boundedAssetFile(root, "licenses/ENVIRONMENT-001.md", 65536);
  for (const asset of catalog.assets) for (const artifact of [asset.source, ...asset.variants]) if (!provenance.artifacts.some(p => p.file === artifact.file && p.sha256 === artifact.sha256)) throw new Error("Artwork lacks matching provenance registration");
  return catalog;
}
export async function readEnvironmentWorld(root = defaultAssetRoot) {
  const catalog = await readEnvironmentCatalog(root);
  const world = environmentWorldSchema.parse(JSON.parse((await boundedAssetFile(root, "scenes/environment/world.json", ENVIRONMENT_LIMITS.worldBytes)).toString("utf8")));
  return validateEnvironmentWorld(catalog, world);
}
export function validateEnvironmentPng(bytes: Buffer, variant: Pick<EnvironmentVariant, "sha256" | "image">) {
  if (bytes.length !== variant.image.bytes || bytes.length > ENVIRONMENT_LIMITS.imageBytes || bytes.length < 33 || !bytes.subarray(0, 8).equals(Buffer.from([137,80,78,71,13,10,26,10])) || bytes.toString("ascii",12,16) !== "IHDR") throw new Error("Invalid PNG type/bytes");
  if (bytes.readUInt32BE(16) !== variant.image.width || bytes.readUInt32BE(20) !== variant.image.height || createHash("sha256").update(bytes).digest("hex") !== variant.sha256) throw new Error("PNG dimension/hash mismatch");
}
export async function readEnvironmentArtwork(file: string, root = defaultAssetRoot) {
  const catalog = await readEnvironmentCatalog(root);
  const artifact = catalog.assets.flatMap(a => [a.source, ...a.variants]).find(v => v.file === file);
  if (!artifact) throw new Error("Unregistered artwork");
  const bytes = await boundedAssetFile(root, "runtime/environment/" + artifact.file, ENVIRONMENT_LIMITS.imageBytes);
  validateEnvironmentPng(bytes, artifact);
  return bytes;
}
export async function readEnvironmentChunk(file: string, root = defaultAssetRoot) {
  const [catalog, world] = await Promise.all([readEnvironmentCatalog(root), readEnvironmentWorld(root)]);
  const ref = world.chunks.find(c => c.file === file);
  if (!ref) throw new Error("Unregistered chunk");
  const bytes = await boundedAssetFile(root, "scenes/environment/" + ref.file, ENVIRONMENT_LIMITS.chunkBytes);
  if (createHash("sha256").update(bytes).digest("hex") !== ref.sha256) throw new Error("Chunk hash mismatch");
  return { chunk: validateEnvironmentChunk(catalog, world, environmentChunkSchema.parse(JSON.parse(bytes.toString("utf8")))), bytes };
}
