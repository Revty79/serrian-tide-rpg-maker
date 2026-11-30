import { createHash } from "node:crypto";
import { characterAssetSchema, characterProvenanceSchema, parseCharacterGlb, matchCharacterDocument, CHARACTER_LIMITS } from "@serrian/contracts";
import { boundedAssetFile } from "./environment.js";
import { defaultAssetRoot } from "./artwork.js";

export async function readCharacterAsset(root = defaultAssetRoot) {
  const asset = characterAssetSchema.parse(JSON.parse((await boundedAssetFile(root, "manifests/character.json", CHARACTER_LIMITS.manifestBytes)).toString("utf8")));
  const provenance = characterProvenanceSchema.parse(JSON.parse((await boundedAssetFile(root, "licenses/character-provenance.json", 16384)).toString("utf8")));
  await boundedAssetFile(root, "licenses/CHARACTER-001.md", 65536);
  await boundedAssetFile(root, "licenses/CHARACTER-SOURCE-CC0.txt", 32768);
  for (const v of asset.variants) if (!provenance.artifacts.some(a => a.file === v.file && a.sha256 === v.sha256)) throw new Error("Character lacks matching provenance");
  return asset;
}
export async function readCharacterModel(file: string, root = defaultAssetRoot) {
  const asset = await readCharacterAsset(root), variant = asset.variants.find(v => v.file === file);
  if (!variant) throw new Error("Unregistered character model");
  const bytes = await boundedAssetFile(root, "runtime/character/" + file, CHARACTER_LIMITS.modelBytes);
  if (bytes.length !== variant.bytes || createHash("sha256").update(bytes).digest("hex") !== variant.sha256) throw new Error("Character hash/size mismatch");
  const parsed = parseCharacterGlb(bytes); matchCharacterDocument(parsed, asset, variant);
  for (const clip of asset.animations) {
    const animation = parsed.document.animations.find(a => a.name === clip.clip)!;
    const duration = Math.max(...animation.samplers.map(s => parsed.read(s.input, parsed.document.accessors[s.input]!.count - 1)));
    if (Math.abs(duration - clip.durationSeconds) > .0001) throw new Error("Animation duration mismatch");
  }
  return { bytes, asset, variant };
}
