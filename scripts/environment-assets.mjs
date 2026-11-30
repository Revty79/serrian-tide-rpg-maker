import { readFile, writeFile, mkdir, access } from "node:fs/promises";
import { createHash } from "node:crypto";
import sharp from "sharp";
import { environmentAssetSchema, environmentCatalogSchema, environmentProvenanceSchema } from "@serrian/contracts";

const directory = "assets/runtime/environment";
const hash = bytes => createHash("sha256").update(bytes).digest("hex");
async function metadata(file) {
  if (!/^[a-z0-9-]+\.png$/.test(file)) throw new Error("Only a local PNG basename is permitted");
  const bytes = await readFile(directory + "/" + file);
  const info = await sharp(bytes).metadata();
  if (info.format !== "png" || !info.width || !info.height || info.width > 2048 || info.height > 2048 || bytes.length > 8388608) throw new Error("PNG exceeds supported bounds");
  return { file, sha256: hash(bytes), image: { width: info.width, height: info.height, bytes: bytes.length } };
}
async function immutableFile(path, bytes) {
  try { const previous = await readFile(path); if (!previous.equals(bytes)) throw new Error("An immutable artifact already exists with different bytes: " + path); }
  catch (error) { if (error.code !== "ENOENT") throw error; await writeFile(path, bytes, { flag: "wx" }); }
}
async function prepare(definition) {
  const source = await metadata(definition.sourceFile);
  const variants = [];
  for (const [quality, dimension] of [["standard", 1024], ["low", 384]]) {
    const file = source.file.replace(/\.png$/, "-" + quality + ".png");
    const bytes = await sharp(directory + "/" + source.file).resize({ width: dimension, height: dimension, fit: "inside", withoutEnlargement: true, kernel: "lanczos3" }).png({ compressionLevel: 9 }).toBuffer();
    await immutableFile(directory + "/" + file, bytes);
    variants.push({ ...await metadata(file), quality });
  }
  const { sourceFile: _sourceFile, ...fields } = definition;
  void _sourceFile;
  return environmentAssetSchema.parse({ ...fields, schemaVersion: 3, source, variants, format: "png",
    permittedOrientations: [0], visualOffset: fields.visualOffset ?? { x: 0, y: 0, z: 0 },
    license: { recordId: "ENVIRONMENT-001", status: "project-unlicensed-test-only", provenance: "ai-generated-original-test-art", promptRecord: "assets/source/environment-art-prompts.md" },
    compatibility: { renderer: "godot-compatibility", camera: "elevated-35-fixed", loaderVersion: "0.0.2" },
  });
}
const rows = [
  ["grass", "ground", "terrain", 4,0,4,.5,.5,4,4], ["dirt", "ground", "terrain",4,0,4,.5,.5,4,4],
  ["stone", "ground", "terrain",4,0,4,.5,.5,4,4], ["sand", "ground", "terrain",4,0,4,.5,.5,4,4],
  ["oak", "tree", "cutout",6.4,8,4.8,.5,.985,3.6,3.6], ["bush", "vegetation", "cutout",3.2,2.3,2.6,.5,.85,2.4,1.7],
  ["fern", "vegetation", "cutout",2,1.7,1.8,.48,.915,1,.8], ["boulder", "natural", "cutout",3.6,2.6,3,.5,.83,2.8,2.3],
  ["fallen-log", "natural", "cutout",5,2.5,2,.5,.825,4.4,1.3], ["cottage", "building", "cutout",8,8,7,.5,.99,7.1,5.6],
  ["workshop", "building", "cutout",7,7,6,.5,.93,6,5], ["flowers", "terrain-detail", "overlay",2.4,0,2.4,.5,.5,2.2,2.2],
  ["lantern", "decoration", "cutout",1.3,1.3,1,.45,.98,.8,.8],
];
if (process.argv[2] !== "prepare") throw new Error("Usage: environment-assets.mjs prepare [definition.json]");
await mkdir(".local/packages", { recursive: true });
if (process.argv[3]) {
  const definition = JSON.parse(await readFile(process.argv[3], "utf8"));
  const asset = await prepare(definition);
  const path = ".local/packages/" + asset.assetId + "-r" + asset.revision + ".json";
  await writeFile(path, JSON.stringify(asset, null, 2) + "\n");
  console.log("Prepared immutable standard1024/low384 variants and package: " + path + ". Register after recording source/provenance.");
} else {
  const assets = [];
  for (const [name,category,renderingType,width,height,depth,u,v,fw,fd] of rows) assets.push(await prepare({
    assetId: "serrian.environment." + name, revision: 1, displayName: name.replaceAll("-", " "), sourceFile: name + "-r1.png", category, renderingType,
    physical: { width,height,depth }, anchor: { u,v }, footprint: { shape: category === "building" || category === "ground" ? "rectangle" : "ellipse", width: fw, depth: fd },
    transparency: renderingType === "terrain" ? "opaque" : renderingType === "overlay" ? "alpha-blend" : "alpha-cutout",
  }));
  const catalog = environmentCatalogSchema.parse({ schemaVersion: 1, catalogId: "serrian.environment.study", revision: 1, assets });
  await mkdir("assets/manifests", { recursive: true });
  try { await access("assets/manifests/environment.json"); throw new Error("Catalog already exists; use an explicit new definition/package instead of resetting registrations"); } catch (error) { if (error.code !== "ENOENT") throw error; }
  const provenance = environmentProvenanceSchema.parse({ recordId: "ENVIRONMENT-001", sourceTool: "OpenAI imagegen built-in", promptRecord: "assets/source/environment-art-prompts.md", rightsStatus: "project-unlicensed-test-only", preparation: "sharp-0.35.6-lanczos3-png", artifacts: assets.flatMap(a => [a.source, ...a.variants]).map(({file,sha256})=>({file,sha256})) });
  await writeFile("assets/licenses/environment-provenance.json", JSON.stringify(provenance,null,2)+"\n");
  await writeFile("assets/manifests/environment.json",JSON.stringify(catalog,null,2)+"\n");
  console.log("Prepared and registered13 bounded original test assets with independent quality files. Source originals preserved.");
}
