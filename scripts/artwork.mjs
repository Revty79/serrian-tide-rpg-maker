import { readFile, writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import { previewCatalogSchema } from "@serrian/contracts";

const manifest = "assets/manifests/preview.json";
if (process.argv[2] === "revision") {
  const revision = Number(process.argv[3]);
  if (!Number.isInteger(revision) || revision < 1 || revision > 10000) throw new Error("Supply a registered positive artwork revision (maximum 10000).");
  const catalog = previewCatalogSchema.parse(JSON.parse(await readFile(manifest, "utf8")));
  if (!catalog.assets.some(asset => asset.assetId === "serrian.preview.tree" && asset.revision === revision)) throw new Error("The requested artwork revision is not registered in this catalog.");
  catalog.activeTreeRevision = revision;
  await writeFile(manifest, `${JSON.stringify(catalog, null, 2)}\n`);
  console.log(`Active tree revision ${revision}. Reload artwork in the running preview; no rebuild required.`);
} else if (process.argv[2] === "generate") {
  const assets = [];
  for (const file of ["ground-r1.png", "tree-r1.png", "tree-r2.png"]) {
    const bytes = await readFile(`assets/runtime/preview/${file}`);
    const ground = file.startsWith("ground");
    assets.push({
      schemaVersion: 2, assetId: ground ? "serrian.preview.ground" : "serrian.preview.tree", revision: file.includes("r2") ? 2 : 1,
      file, format: "png", sha256: createHash("sha256").update(bytes).digest("hex"),
      image: { width: bytes.readUInt32BE(16), height: bytes.readUInt32BE(20), bytes: bytes.length },
      physical: ground ? { width: 14, height: 0, depth: 12 } : { width: 3.6, height: 4.4, depth: 0.1 },
      anchor: { u: 0.5, v: ground ? 0.5 : 1242 / 1254 }, visualOffset: { x: 0, y: 0, z: 0 },
      renderingType: ground ? "ground" : "cutout", permittedOrientations: [0],
      license: { recordId: "PREVIEW-001", status: "project-unlicensed-test-only", provenance: "ai-generated-original-test-art", promptRecord: "assets/source/preview-art-prompts.md" },
    });
  }
  const catalog = previewCatalogSchema.parse({ schemaVersion: 1, catalogId: "serrian.preview.garden", activeTreeRevision: 1, assets });
  await writeFile(manifest, `${JSON.stringify(catalog, null, 2)}\n`);
  await writeFile("assets/licenses/preview-provenance.json", `${JSON.stringify({ recordId: "PREVIEW-001", sourceTool: "OpenAI imagegen built-in", promptRecord: "assets/source/preview-art-prompts.md", rightsStatus: "project-unlicensed-test-only", artifacts: assets.map(({file, sha256}) => ({file, sha256})) }, null, 2)}\n`);
  console.log("Generated bounded preview manifest from the actual PNG bytes.");
} else throw new Error("Usage: artwork.mjs generate|revision 1|2");
