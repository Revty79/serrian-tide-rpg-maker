import { createHash } from "node:crypto";
import { appearanceCatalogSchema, appearanceProvenanceSchema, APPEARANCE_LIMITS, CHARACTER_LIMITS, parseCharacterGlb, matchAppearanceBinary } from "@serrian/contracts";
import { boundedAssetFile } from "./environment.js";
import { defaultAssetRoot } from "./artwork.js";
import { readCharacterAsset } from "./character.js";

const sortedRig = (bones: { name: string }[]) => JSON.stringify([...bones].sort((a, b) => a.name.localeCompare(b.name)));
export async function readAppearanceCatalog(root = defaultAssetRoot) {
  const catalog = appearanceCatalogSchema.parse(JSON.parse((await boundedAssetFile(root, "manifests/appearance.json", APPEARANCE_LIMITS.catalogBytes)).toString("utf8")));
  const provenance = appearanceProvenanceSchema.parse(JSON.parse((await boundedAssetFile(root, "licenses/appearance-provenance.json", 32768)).toString("utf8")));
  await boundedAssetFile(root, "licenses/APPEARANCE-001.md", 65536);
  const reference = await readCharacterAsset(root);
  if (sortedRig(catalog.rig.bones) !== sortedRig(reference.rig.bones)) throw new Error("Modular profile differs from the reviewed rest hierarchy");
  for (const r of catalog.resources) for (const v of r.variants) if (!provenance.artifacts.some(a => a.file === v.file && a.sha256 === v.sha256)) throw new Error("Modular model lacks matching provenance");
  return catalog;
}
export async function readAppearanceModel(file: string, root = defaultAssetRoot) {
  const catalog = await readAppearanceCatalog(root), resource = catalog.resources.find(r => r.variants.some(v => v.file === file)), variant = resource?.variants.find(v => v.file === file);
  if (!resource || !variant) throw new Error("Unregistered appearance model");
  const bytes = await boundedAssetFile(root, "runtime/appearance/" + file, CHARACTER_LIMITS.modelBytes);
  if (bytes.length !== variant.bytes || createHash("sha256").update(bytes).digest("hex") !== variant.sha256) throw new Error("Modular model bytes/hash mismatch");
  matchAppearanceBinary(parseCharacterGlb(bytes), catalog, resource, variant);
  return { bytes, resource, variant };
}
