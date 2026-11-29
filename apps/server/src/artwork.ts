import { readFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { MAX_ARTWORK_BYTES, previewCatalogSchema, previewProvenanceSchema, type ArtworkManifest } from "@serrian/contracts";

export const defaultAssetRoot = fileURLToPath(new URL("../../../assets/", import.meta.url));
export async function readPreviewCatalog(assetRoot = defaultAssetRoot) {
  const raw = await readFile(resolve(assetRoot, "manifests/preview.json"));
  if (raw.byteLength > 32768) throw new Error("Catalog exceeds limit");
  const catalog = previewCatalogSchema.parse(JSON.parse(raw.toString("utf8")));
  const provenanceBytes = await readFile(resolve(assetRoot, "licenses/preview-provenance.json"));
  if (provenanceBytes.length > 8192) throw new Error("Provenance record exceeds limit");
  const provenance = previewProvenanceSchema.parse(JSON.parse(provenanceBytes.toString("utf8")));
  await readFile(resolve(assetRoot, "source/preview-art-prompts.md"));
  for (const asset of catalog.assets) {
    if (!provenance.artifacts.some(record => record.file === asset.file && record.sha256 === asset.sha256)) throw new Error("Artwork lacks matching provenance");
  }
  return catalog;
}
export function validateArtworkBytes(bytes: Buffer, asset: ArtworkManifest) {
  const magic = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  if (bytes.length > MAX_ARTWORK_BYTES || bytes.length !== asset.image.bytes || bytes.length < 33 || !bytes.subarray(0, 8).equals(magic) || bytes.toString("ascii", 12, 16) !== "IHDR") throw new Error("Invalid PNG type/size");
  if (bytes.readUInt32BE(16) !== asset.image.width || bytes.readUInt32BE(20) !== asset.image.height) throw new Error("Image dimensions mismatch");
  if (createHash("sha256").update(bytes).digest("hex") !== asset.sha256) throw new Error("Artwork hash mismatch");
}
export async function readPreviewArtwork(file: string, assetRoot = defaultAssetRoot) {
  // A filename cannot select arbitrary filesystem paths: only a catalog entry can.
  const catalog = await readPreviewCatalog(assetRoot);
  const asset = catalog.assets.find(a => a.file === file);
  if (!asset) throw new Error("Unknown artwork");
  const bytes = await readFile(resolve(assetRoot, "runtime/preview", asset.file));
  validateArtworkBytes(bytes, asset);
  return { asset, bytes };
}
