import { createHash } from "node:crypto";
import { ANIMATION_LIMITS, animationManifestSchema, animationPackageSchema } from "@serrian/contracts";
import { boundedAssetFile } from "./environment.js";
import { defaultAssetRoot } from "./artwork.js";
import { readAppearanceCatalog } from "./appearance.js";

export async function readAnimationManifest(root = defaultAssetRoot) {
  return animationManifestSchema.parse(JSON.parse((await boundedAssetFile(root, "manifests/animation.json", ANIMATION_LIMITS.manifestBytes)).toString("utf8")));
}
export async function readAnimationPackage(file: string, root = defaultAssetRoot) {
  const manifest = await readAnimationManifest(root), ref = manifest.package;
  if (file !== ref.file) throw new Error("Unregistered animation package");
  const bytes = await boundedAssetFile(root, "runtime/animation/" + file, ANIMATION_LIMITS.packageBytes);
  if (bytes.length !== ref.bytes || createHash("sha256").update(bytes).digest("hex") !== ref.sha256) throw new Error("Animation package hash/byte mismatch");
  const animation = animationPackageSchema.parse(JSON.parse(bytes.toString("utf8")));
  if (animation.revision !== ref.revision || animation.rigProfile !== manifest.rigProfile) throw new Error("Animation package revision/profile mismatch");
  const appearance = await readAppearanceCatalog(root), rigJson = JSON.stringify(appearance.rig.bones);
  if (JSON.stringify(animation.rig) !== rigJson || createHash("sha256").update(rigJson).digest("hex") !== animation.rigRestSha256) throw new Error("Animation package differs from the registered rest rig");
  return { animation, bytes };
}
