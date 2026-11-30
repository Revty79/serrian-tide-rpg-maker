import { readFile, writeFile, copyFile, mkdir, rename, rm } from "node:fs/promises";
import { createHash, randomUUID } from "node:crypto";
import { characterAssetSchema, characterProvenanceSchema, parseCharacterGlb, matchCharacterDocument, type CharacterAsset } from "@serrian/contracts";
import { readCharacterAsset, readCharacterModel } from "../apps/server/src/character.js";

const sha = (bytes: Uint8Array) => createHash("sha256").update(bytes).digest("hex");
async function atomic(path: string, value: unknown) {
  await mkdir(".local/character", { recursive: true });
  const temporary = ".local/character/" + randomUUID() + ".json";
  try { await writeFile(temporary, JSON.stringify(value, null, 2) + "\n", { flag: "wx" }); await rename(temporary, path); }
  finally { await rm(temporary, { force: true }); }
}
const command = process.argv[2];
if (command === "manifest") {
  const variants = [];
  let first: ReturnType<typeof parseCharacterGlb> | undefined;
  for (const quality of ["standard", "low"] as const) {
    const file = `traveler-r1-${quality}.glb`, bytes = await readFile("assets/runtime/character/" + file), parsed = parseCharacterGlb(bytes);
    first ??= parsed;
    variants.push({ quality, file, sha256: sha(bytes), bytes: bytes.length, stats: parsed.stats });
  }
  const d = first!.document;
  const asset = characterAssetSchema.parse({ schemaVersion: 4, assetId: "serrian.character.traveler", revision: 1, displayName: "Woodland traveler — rig study", format: "glb",
    physical: { width: 1.3, height: 1.84, depth: .6 }, orientation: { up: "+y", forward: "+z", units: "metre" }, groundContact: { root: "Root", offsetMetres: .015 },
    rig: { profile: "serrian.humanoid.mh-game.v1", restPose: "makehuman-a-v1", bones: first!.rig },
    animations: ["idle", "walk", "run"].map(state => { const a = d.animations.find(a => a.name.toLowerCase() === state)!; const duration = Math.max(...a.samplers.map(s => first!.read(s.input, d.accessors[s.input]!.count - 1))); return { state, clip: a.name, durationSeconds: duration, loop: true, rootMotion: "in-place" }; }),
    materials: d.materials.map(m => m.name), textures: [], attachments: [{ name: "right-hand", bone: "hand_r", position: [0, 0, 0] }, { name: "left-hand", bone: "hand_l", position: [0, 0, 0] }, { name: "back", bone: "spine_03", position: [0, 0, 0] }, { name: "head", bone: "head", position: [0, 0, 0] }], variants,
    license: { recordId: "CHARACTER-001", sourceLicense: "CC0-1.0", derivedStatus: "project-unlicensed-test-only", provenance: "assets/licenses/character-provenance.json" }, compatibility: { renderer: "godot-compatibility", loaderVersion: "0.0.3" } });
  for (const v of asset.variants) matchCharacterDocument(parseCharacterGlb(await readFile("assets/runtime/character/" + v.file)), asset, v);
  const provenance = characterProvenanceSchema.parse({ recordId: "CHARACTER-001", source: "MakeHuman/MPFB core CC0 data", upstreamCommit: "d0a32e57a7f915cb2f2b95410e2117648c7bbb7e", blender: "4.5.17 LTS", mpfb: "2.0.18", preparation: "scripts/prepare-character.py", artifacts: variants.map(v => ({ file: v.file, sha256: v.sha256 })) });
  await writeFile("assets/licenses/character-provenance.json", JSON.stringify(provenance, null, 2) + "\n");
  await writeFile("assets/manifests/character.json", JSON.stringify(asset, null, 2) + "\n");
  await mkdir("assets/source/character", { recursive: true });
  await copyFile(".local/character/preparation-report.json", "assets/source/character/preparation-report.json");
  console.log(JSON.stringify(asset.variants.map(v => ({ quality: v.quality, bytes: v.bytes, ...v.stats })), null, 2));
} else if (command === "check") {
  const asset = await readCharacterAsset();
  for (const v of asset.variants) await readCharacterModel(v.file);
  console.log(`Validated ${asset.assetId}@${asset.revision}: both standalone GLBs, actual geometry/rig/animation data and provenance. No gameplay authority.`);
} else if (command === "revision") {
  // Trusted operator demonstration: a new immutable GLB revision with different
  // material color; physical coordinates, skeleton and clip data stay unchanged.
  const revision = Number(process.argv[3]);
  if (!Number.isInteger(revision) || revision < 2 || revision > 10000) throw new Error("Supply a new test revision 2..10000");
  const asset = await readCharacterAsset(), next: CharacterAsset = structuredClone(asset);
  if (revision <= asset.revision) throw new Error("Increment the immutable character revision");
  next.revision = revision;
  for (const v of next.variants) {
    const original = await readFile("assets/runtime/character/" + v.file), length = original.readUInt32LE(12), document = JSON.parse(original.subarray(20, 20 + length).toString("utf8"));
    const cloth = document.materials.find((m: { name: string }) => m.name === "Forest linen");
    cloth.pbrMetallicRoughness.baseColorFactor = [.10, .13, .22, 1];
    const text = Buffer.from(JSON.stringify(document)), padded = Buffer.alloc(Math.ceil(text.length / 4) * 4, 32); text.copy(padded);
    const binary = original.subarray(20 + length), header = Buffer.alloc(20); original.copy(header, 0, 0, 20); header.writeUInt32LE(padded.length, 12); header.writeUInt32LE(20 + padded.length + binary.length, 8);
    const bytes = Buffer.concat([header, padded, binary]);
    v.file = `traveler-r${revision}-${v.quality}.glb`; v.bytes = bytes.length; v.sha256 = sha(bytes);
    matchCharacterDocument(parseCharacterGlb(bytes), next, v);
    await writeFile("assets/runtime/character/" + v.file, bytes, { flag: "wx" });
  }
  const provenance = characterProvenanceSchema.parse(JSON.parse(await readFile("assets/licenses/character-provenance.json", "utf8")));
  provenance.artifacts.push(...next.variants.map(v => ({ file: v.file, sha256: v.sha256 })));
  characterProvenanceSchema.parse(provenance); characterAssetSchema.parse(next);
  await atomic("assets/licenses/character-provenance.json", provenance);
  await atomic("assets/manifests/character.json", next);
  console.log(`Activated character revision ${revision}. Reload character; no application/export/server rebuild.`);
} else throw new Error("Usage: character.ts manifest|check|revision N");
