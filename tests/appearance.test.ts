import test from "node:test";
import assert from "node:assert/strict";
import { readFile, writeFile, mkdir, copyFile, mkdtemp, rm } from "node:fs/promises";
import { resolve, dirname, sep, basename } from "node:path";
import { appearanceCatalogSchema, appearanceSelectionSchema, validateAppearanceSelection, resolveAppearance, matchAppearanceBinary, parseCharacterGlb, hostMessageSchema, BRIDGE_VERSION, APPEARANCE_VERSION, serializeAppearance, reconstructAppearance, appearanceVariant } from "@serrian/contracts";
import { readAppearanceCatalog, readAppearanceModel } from "../apps/server/src/appearance.js";
const catalog = () => readAppearanceCatalog();
const asset = (key: string) => "serrian.appearance." + key;

test("registered modular resources validate actual independent GLBs, compatible rest/skin/clip data and provenance", async () => {
  const c = await catalog(); assert.equal(c.resources.length, 12); assert.equal(c.resources.filter(r => r.kind === "base").length, 2);
  for (const r of c.resources) for (const v of r.variants) { const result = await readAppearanceModel(v.file); assert.equal(result.resource.assetId, r.assetId); assert.equal(result.bytes.length, v.bytes); const p = matchAppearanceBinary(parseCharacterGlb(result.bytes), c, r, v); assert.equal(p.rig.length, 53); assert.equal(p.document.animations.length, 3); }
});
test("coverage preserves exposed regions, restores base underwear and retains sleeves under outer torso coverage", async () => {
  const c = await catalog(), normal = resolveAppearance(c, c.defaults), armor = c.presets.find(p => p.id === "serrian.look.armored")!.selection;
  assert(!normal.baseVisible.includes("BodyTorso")); assert(!normal.baseVisible.includes("BaseUnderwear")); assert(normal.baseVisible.includes("BodyExposed"));
  const layered = resolveAppearance(c, armor); const linen = layered.components.find(p => p.assetId === asset("linen"))!;
  assert.deepEqual(linen.visibleMeshes, ["LinenSleeves"]); assert.equal(layered.components.find(p => p.assetId === asset("short-hair"))!.visibleMeshes.length, 0);
  const removed = structuredClone(armor); removed.slots.outer = null; removed.slots.head = null; const restored = resolveAppearance(c, removed);
  assert(restored.components.find(p => p.assetId === asset("linen"))!.visibleMeshes.includes("LinenTorso")); assert(restored.components.find(p => p.assetId === asset("short-hair"))!.visibleMeshes.includes("ShortHair"));
  const base = resolveAppearance(c, c.presets.find(p => p.id === "serrian.look.base")!.selection);
  for (const name of ["BodyTorso", "BodyUpperArms", "BodyLegs", "BodyFeet", "BaseUnderwear"]) assert(base.baseVisible.includes(name));
});
test("selection rejects mechanical state, foreign identities, incompatible slots and arbitrary resources", async () => {
  const c = await catalog(); assert(!appearanceSelectionSchema.safeParse({ ...c.defaults, inventory: [] }).success);
  for (const value of [{ ...c.defaults, body: asset("linen") }, { ...c.defaults, skin: "foreign.palette.skin" }, { ...c.defaults, slots: { ...c.defaults.slots, head: asset("sword") } }, { ...c.defaults, slots: { ...c.defaults.slots, right: "https://example.test/sword.glb" } }]) assert.throws(() => validateAppearanceSelection(c, value));
  const message = { type: "host.appearance", bridgeVersion: BRIDGE_VERSION, instanceId: "3900f68f-00ac-405c-8228-a1c6a60c1533", presentationVersion: APPEARANCE_VERSION, sequence: 1, selection: c.defaults };
  assert(hostMessageSchema.safeParse(message).success); for (const extra of [{ authority: "GOD" }, { campaignId: "campaign" }, { protection: 10 }]) assert(!hostMessageSchema.safeParse({ ...message, ...extra }).success);
});

test("both body fits resolve deliberate garment variants, mandatory base clothing and complete named anchors", async () => {
  const c = await catalog(), male = c.defaults.body, female = asset("body-female"), selection = { ...c.defaults, body: female };
  const body = c.resources.find(r => r.assetId === female)!; assert.notEqual(body.bodyFit, c.resources.find(r => r.assetId === male)!.bodyFit);
  for (const quality of ["standard", "low"]) for (const key of ["linen", "trousers", "cuirass"]) {
    const r = c.resources.find(r => r.assetId === asset(key))!; assert.notEqual(appearanceVariant(r, quality, male).sha256, appearanceVariant(r, quality, female).sha256);
  }
  const bare = { ...c.presets.find(p => p.id === "serrian.look.base")!.selection, body: female };
  assert(resolveAppearance(c, bare).baseVisible.includes("BaseChestWrap")); assert(!resolveAppearance(c, selection).baseVisible.includes("BaseChestWrap"));
  assert.deepEqual(c.attachmentStandards.map(a => a.id).sort(), ["back", "head", "left-shoulder", "main-hand", "off-hand", "right-shoulder", "waist"]);
  const incompatible = structuredClone(c); incompatible.resources.find(r => r.assetId === asset("linen"))!.fitBodies = [male]; assert.throws(() => validateAppearanceSelection(incompatible, selection));
});

test("portable JSON appearance reconstruction pins body, profile, resource revisions, quality hashes and palette values", async () => {
  const c = await catalog(), selection = { ...c.presets.find(p => p.id === "serrian.look.armored")!.selection, body: asset("body-female") };
  const definition = serializeAppearance(c, selection); assert.deepEqual(reconstructAppearance(c, JSON.parse(JSON.stringify(definition))), selection);
  for (const mutate of [(v: typeof definition) => { v.resources[0]!.revision++; }, (v: typeof definition) => { v.resources[0]!.variants[0]!.sha256 = "0".repeat(64); }, (v: typeof definition) => { v.catalog.revision++; }, (v: typeof definition) => { v.paletteColors.skin[0] += .01; }]) {
    const bad = structuredClone(definition); mutate(bad); assert.throws(() => reconstructAppearance(c, bad));
  }
  assert.throws(() => reconstructAppearance(c, { ...definition, inventory: [], authority: "GOD" }));
});
test("catalog refuses missing modesty layer, cyclic rig, duplicate registration, unsafe sockets and oversized compositions", async () => {
  const c = await catalog();
  for (const mutate of [
    (v: typeof c) => { v.resources[0]!.parts.find(p => p.mesh === "BaseUnderwear")!.mesh = "ExposedPelvis"; },
    (v: typeof c) => { v.rig.bones[0]!.parent = v.rig.bones[0]!.name; },
    (v: typeof c) => { v.resources[1]!.assetId = v.base; },
    (v: typeof c) => { v.resources.find(r => r.slot === "right")!.attachment!.sockets[0]!.rotation = [1, 1, 1, 1]; },
    (v: typeof c) => { v.resources[1]!.variants[0]!.stats.triangles = 100000; v.resources[2]!.variants[0]!.stats.triangles = 100000; },
  ]) { const bad = structuredClone(c); mutate(bad); assert(!appearanceCatalogSchema.safeParse(bad).success); }
});
test("named rest bindings and mesh registration are validated before modular import", async () => {
  const c = await catalog(), resource = c.resources.find(r => r.assetId === asset("linen"))!, variant = resource.variants[0]!, bytes = await readFile("assets/runtime/appearance/" + variant.file);
  const parsed = parseCharacterGlb(bytes), badRest = structuredClone(c); badRest.rig.bones[2]!.translation[1] += .02;
  assert.throws(() => matchAppearanceBinary(parsed, badRest, resource, variant));
  const badNames = structuredClone(resource); badNames.parts[0]!.mesh = "ForeignMesh"; assert.throws(() => matchAppearanceBinary(parsed, c, badNames, variant));
  const copy = Buffer.from(bytes), d = parsed.document, a = d.accessors[d.skins[0]!.inverseBindMatrices]!, view = d.bufferViews[a.bufferView]!, at = 28 + bytes.readUInt32LE(12) + (view.byteOffset ?? 0) + (a.byteOffset ?? 0); copy.writeFloatLE(copy.readFloatLE(at) + .01, at);
  assert.throws(() => matchAppearanceBinary(parseCharacterGlb(copy), c, resource, variant));
});
test("hand/back/head sockets use explicit compatible bones without changing visual selection eligibility", async () => {
  const c = await catalog(), selection = structuredClone(c.presets.find(p => p.id === "serrian.look.armored")!.selection); selection.carry = "back";
  const plan = resolveAppearance(c, selection); assert.equal(plan.components.find(p => p.assetId === asset("sword"))!.socket!.bone, "spine_03"); assert.equal(plan.components.find(p => p.assetId === asset("shield"))!.socket!.bone, "hand_l"); assert.equal(plan.components.find(p => p.assetId === asset("cap"))!.socket!.bone, "head");
});
test("read-only registration fails closed for changed model bytes, unknown access and missing provenance", async () => {
  await mkdir(".local", { recursive: true }); const root = await mkdtemp(resolve(".local/appearance-test-"));
  try {
    const files = ["manifests/appearance.json", "manifests/character.json", "licenses/APPEARANCE-001.md", "licenses/appearance-provenance.json", "licenses/CHARACTER-001.md", "licenses/CHARACTER-SOURCE-CC0.txt", "licenses/character-provenance.json"];
    for (const file of files) { await mkdir(dirname(resolve(root, file)), { recursive: true }); await copyFile("assets/" + file, resolve(root, file)); }
    const c = await readAppearanceCatalog(root), v = c.resources[0]!.variants[0]!; await assert.rejects(readAppearanceModel("unknown.glb", root));
    const path = resolve(root, "runtime/appearance/" + v.file); await mkdir(dirname(path), { recursive: true }); const b = await readFile("assets/runtime/appearance/" + v.file); b[b.length - 1]! ^= 1; await writeFile(path, b); await assert.rejects(readAppearanceModel(v.file, root));
    await rm(resolve(root, "licenses/appearance-provenance.json")); await assert.rejects(readAppearanceCatalog(root));
  } finally { assert(resolve(root).startsWith(resolve(".local") + sep) && basename(root).startsWith("appearance-test-")); await rm(root, { recursive: true, force: true }); }
});
