import assert from "node:assert/strict";
import { test } from "node:test";
import { readFile, writeFile, mkdir, mkdtemp, rm, copyFile } from "node:fs/promises";
import { resolve, join, sep } from "node:path";
import { characterAssetSchema, characterProvenanceSchema, characterIntentSchema, parseCharacterGlb, inspectCharacterDocument, matchCharacterDocument, normalizePresentationDirection, hostMessageSchema, BRIDGE_VERSION } from "@serrian/contracts";
import { readCharacterAsset, readCharacterModel } from "../apps/server/src/character.js";

async function fixture() { const asset = await readCharacterAsset(), variant = asset.variants.find(v => v.quality === "standard")!, { bytes } = await readCharacterModel(variant.file); return { asset, variant, bytes, parsed: parseCharacterGlb(bytes) }; }
function replaceDocument(bytes: Buffer, modify: (document: ReturnType<typeof parseCharacterGlb>["document"]) => void) {
  const length = bytes.readUInt32LE(12), document = JSON.parse(bytes.subarray(20, 20 + length).toString("utf8")); modify(document);
  const json = Buffer.from(JSON.stringify(document)), padded = Buffer.alloc(Math.ceil(json.length / 4) * 4, 32); json.copy(padded);
  const tail = bytes.subarray(20 + length), header = Buffer.from(bytes.subarray(0, 20)); header.writeUInt32LE(padded.length, 12); header.writeUInt32LE(20 + padded.length + tail.length, 8);
  return Buffer.concat([header, padded, tail]);
}
test("registered standalone character GLBs contain the documented rig, separate meshes and reusable clips", async () => {
  const asset = await readCharacterAsset(); assert.equal(asset.schemaVersion, 4); assert.equal(asset.rig.bones.length, 53);
  const variants = [];
  for (const variant of asset.variants) {
    const { bytes } = await readCharacterModel(variant.file), parsed = parseCharacterGlb(bytes);
    matchCharacterDocument(parsed, asset, variant); assert.equal(parsed.stats.meshes, 17);
    assert(parsed.document.nodes.some(n => n.name === "Body")); assert(parsed.document.nodes.some(n => n.name?.includes("Separate linen")));
    assert.deepEqual(parsed.document.animations.map(a => a.name).sort(), ["Idle", "Run", "Walk"]);
    assert.equal(parsed.stats.embeddedImageBytes, 0); variants.push(variant);
  }
  assert(variants.find(v => v.quality === "low")!.stats.triangles < variants.find(v => v.quality === "standard")!.stats.triangles);
  assert(variants.find(v => v.quality === "low")!.bytes < variants.find(v => v.quality === "standard")!.bytes);
});
test("character metadata refuses duplicate quality, external files, unknown authority and incompatible rigs", async () => {
  const { asset } = await fixture();
  for (const invalid of [{ ...asset, format: "fbx" }, { ...asset, variants: [asset.variants[0], asset.variants[0]] }, { ...asset, actorAdmin: true }, { ...asset, physical: { ...asset.physical, height: 100 } }, { ...asset, variants: asset.variants.map(v => ({ ...v, file: "../secret.glb" })) }, { ...asset, attachments: [{ name: "tool", bone: "missing", position: [0, 0, 0] }] }]) assert.equal(characterAssetSchema.safeParse(invalid).success, false);
  const cyclic = structuredClone(asset); cyclic.rig.bones[0]!.parent = cyclic.rig.bones[0]!.name; assert.equal(characterAssetSchema.safeParse(cyclic).success, false);
  const provenance = JSON.parse(await readFile("assets/licenses/character-provenance.json", "utf8")); provenance.artifacts.push(provenance.artifacts[0]); assert.equal(characterProvenanceSchema.safeParse(provenance).success, false);
});
test("GLB headers, byte bounds, accessor ranges, external resources and extension loaders fail closed", async () => {
  const { bytes, parsed } = await fixture();
  const header = Buffer.from(bytes); header.writeUInt32LE(1, 4); assert.throws(() => parseCharacterGlb(header), /header/);
  assert.throws(() => parseCharacterGlb(bytes.subarray(0, bytes.length - 1)), /header/);
  assert.throws(() => parseCharacterGlb(Buffer.alloc(8388609)), /bound/);
  assert.throws(() => parseCharacterGlb(replaceDocument(bytes, d => { Object.assign(d.buffers[0]!, { uri: "https://example.invalid/private.bin" }); })));
  assert.throws(() => parseCharacterGlb(replaceDocument(bytes, d => { Object.assign(d, { extensionsUsed: ["KHR_draco_mesh_compression"] }); })));
  const wrong = structuredClone(parsed.document); wrong.accessors[0]!.byteOffset = 8000000;
  assert.throws(() => inspectCharacterDocument(wrong, wrong.buffers[0]!.byteLength), /Accessor/);
  const cycle = structuredClone(parsed.document); cycle.nodes[0]!.children = [0]; assert.throws(() => inspectCharacterDocument(cycle, cycle.buffers[0]!.byteLength), /ownership/);
});
test("binary triangle, finite geometry and normalized skin data are checked before native import", async () => {
  const { bytes, parsed } = await fixture(), d = parsed.document, primitive = d.meshes[0]!.primitives[0]!;
  const base = 28 + bytes.readUInt32LE(12);
  const location = (id: number) => base + (d.bufferViews[d.accessors[id]!.bufferView]!.byteOffset ?? 0) + (d.accessors[id]!.byteOffset ?? 0);
  const nan = Buffer.from(bytes); nan.writeFloatLE(NaN, location(primitive.attributes.POSITION)); assert.throws(() => parseCharacterGlb(nan), /finite/);
  const index = Buffer.from(bytes), accessor = d.accessors[primitive.indices]!;
  if (accessor.componentType === 5123) index.writeUInt16LE(65535, location(primitive.indices)); else if (accessor.componentType === 5125) index.writeUInt32LE(1000000, location(primitive.indices)); else index.writeUInt8(255, location(primitive.indices));
  assert.throws(() => parseCharacterGlb(index), /Triangle/);
  const weights = Buffer.from(bytes); weights.fill(0, location(primitive.attributes.WEIGHTS_0), location(primitive.attributes.WEIGHTS_0) + 16); assert.throws(() => parseCharacterGlb(weights), /normalized/);
});
test("animation targets, timing, rest envelope and registration statistics cannot be silently replaced", async () => {
  const { bytes, asset, variant, parsed } = await fixture();
  const outside = structuredClone(parsed.document), joints = new Set(outside.skins[0]!.joints);
  outside.animations[0]!.channels[0]!.target.node = outside.nodes.findIndex((_, i) => !joints.has(i)); assert.throws(() => inspectCharacterDocument(outside, outside.buffers[0]!.byteLength), /registered skeleton/);
  const timing = Buffer.from(bytes), animation = parsed.document.animations[0]!, input = parsed.document.accessors[animation.samplers[0]!.input]!, view = parsed.document.bufferViews[input.bufferView]!;
  timing.writeFloatLE(-1, 28 + bytes.readUInt32LE(12) + (view.byteOffset ?? 0) + (input.byteOffset ?? 0)); assert.throws(() => parseCharacterGlb(timing), /time sequence/);
  const modified = structuredClone(variant); modified.stats.triangles++; assert.throws(() => matchCharacterDocument(parsed, asset, modified), /statistics/);
  const small = structuredClone(asset); small.physical.width = .1; assert.throws(() => matchCharacterDocument(parsed, small, variant), /envelope/);
});
test("registered model serving rejects unknown access, changed bytes and missing provenance", async () => {
  const { asset, bytes } = await fixture();
  await assert.rejects(readCharacterModel("../.env.local")); await assert.rejects(readCharacterModel("unknown.glb"));
  const scratch = resolve(".local"); await mkdir(scratch, { recursive: true }); const directory = await mkdtemp(join(scratch, "character-boundary-")); assert(directory.startsWith(scratch + sep));
  try {
    for (const p of ["manifests", "licenses", "runtime/character"]) await mkdir(join(directory, p), { recursive: true });
    await writeFile(join(directory, "manifests/character.json"), JSON.stringify(asset));
    await assert.rejects(readCharacterAsset(directory));
    for (const file of ["character-provenance.json", "CHARACTER-001.md", "CHARACTER-SOURCE-CC0.txt"]) await copyFile("assets/licenses/" + file, join(directory, "licenses", file));
    const v = asset.variants.find(v => v.quality === "standard")!; const altered = Buffer.from(bytes); altered[altered.length - 1] = altered[altered.length - 1]! ^ 1; await writeFile(join(directory, "runtime/character", v.file), altered);
    await assert.rejects(readCharacterModel(v.file, directory), /hash/);
  } finally { assert(directory.startsWith(scratch + sep)); await rm(directory, { recursive: true, force: true }); }
});
test("local presentation intents normalize diagonals and grant no campaign, mechanics or GOD authority", () => {
  const diagonal = normalizePresentationDirection(1, 1), cardinal = normalizePresentationDirection(1, 0); assert(Math.abs(Math.hypot(diagonal.x, diagonal.z) - Math.hypot(cardinal.x, cardinal.z)) < 1e-12);
  assert.throws(() => normalizePresentationDirection(Infinity, 0)); assert.throws(() => normalizePresentationDirection(NaN, 0));
  const intent = { presentationVersion: "0.0.1", characterId: "preview-traveler", sequence: 1, direction: { x: 1, z: 0 }, gait: "walk" };
  assert.equal(characterIntentSchema.safeParse(intent).success, true);
  for (const invalid of [{ ...intent, campaignId: "campaign" }, { ...intent, authority: "GOD" }, { ...intent, gait: "attack" }, { ...intent, direction: { x: 2, z: 0 } }, { ...intent, characterId: "another-player" }]) assert.equal(characterIntentSchema.safeParse(invalid).success, false);
  const envelope = { ...intent, bridgeVersion: BRIDGE_VERSION, instanceId: "67b180a2-4a83-4d78-a152-ac2a2b8caaaa", type: "host.character-intent" }; assert.equal(hostMessageSchema.safeParse(envelope).success, true); assert.equal(hostMessageSchema.safeParse({ ...envelope, databaseUpdate: true }).success, false);
});
