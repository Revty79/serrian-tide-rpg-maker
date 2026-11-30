import { createHash } from "node:crypto";
import { physicalWorldSchema, physicalChunkSchema, validatePhysicalChunk, PHYSICAL_LIMITS } from "@serrian/contracts";
import { boundedAssetFile } from "./environment.js";
import { defaultAssetRoot } from "./artwork.js";

export async function readPhysicalWorld(root = defaultAssetRoot) {
  return physicalWorldSchema.parse(JSON.parse((await boundedAssetFile(root,"scenes/physical/world.json",PHYSICAL_LIMITS.worldBytes)).toString("utf8")));
}
export async function readPhysicalChunk(file: string, root = defaultAssetRoot) {
  const world = await readPhysicalWorld(root), ref = world.chunks.find(c => c.file === file);
  if (!ref) throw new Error("Unregistered physical chunk");
  const bytes = await boundedAssetFile(root,"scenes/physical/"+file,PHYSICAL_LIMITS.chunkBytes);
  if(createHash("sha256").update(bytes).digest("hex")!==ref.sha256)throw new Error("Physical chunk hash mismatch");
  return { chunk: validatePhysicalChunk(world,physicalChunkSchema.parse(JSON.parse(bytes.toString("utf8"))),ref),bytes };
}
