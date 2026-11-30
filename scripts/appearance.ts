import { readFile, writeFile, copyFile, mkdir, rename, rm } from "node:fs/promises";
import { constants } from "node:fs";
import { createHash, randomUUID } from "node:crypto";
import { execFileSync } from "node:child_process";
import { appearanceCatalogSchema, appearanceProvenanceSchema, matchAppearanceBinary, parseCharacterGlb, type AppearanceResource, type AppearanceSelection } from "@serrian/contracts";
import { readAppearanceCatalog, readAppearanceModel } from "../apps/server/src/appearance.js";
const sha = (b: Uint8Array) => createHash("sha256").update(b).digest("hex");
const catalogPath = "assets/manifests/appearance.json", provenancePath = "assets/licenses/appearance-provenance.json";
async function atomic(path: string, value: unknown) { const temporary = `.local/appearance/${randomUUID()}.json`; await mkdir(".local/appearance", { recursive: true }); try { await writeFile(temporary, JSON.stringify(value, null, 2) + "\n", { flag: "wx" }); await rename(temporary, path); } finally { await rm(temporary, { force: true }); } }
const command = process.argv[2];
if (command === "manifest") {
  const report = JSON.parse(await readFile(".local/appearance/preparation-report.json", "utf8")) as { units: (Omit<AppearanceResource, "variants" | "materials" | "textures" | "physical"> & { key: string; outputs: { quality: "standard" | "low"; bodies: string[]; file: string }[] })[] };
  const resources = [];
  let profile: ReturnType<typeof parseCharacterGlb> | undefined;
  await mkdir("assets/runtime/appearance", { recursive: true });
  for (const unit of report.units) {
    const variants = []; let first: ReturnType<typeof parseCharacterGlb> | undefined; const fittedExtents: number[][] = [];
    for (const output of unit.outputs) {
      const bytes = await readFile(".local/appearance/output/" + output.file), parsed = parseCharacterGlb(bytes); first ??= parsed; profile ??= parsed;
      const positions = parsed.document.meshes.flatMap(m => m.primitives.map(p => parsed.document.accessors[p.attributes.POSITION]!));
      fittedExtents.push([0, 1, 2].map(i => Math.max(...positions.map(a => a.max![i]!)) - Math.min(...positions.map(a => a.min![i]!))));
      const destination = "assets/runtime/appearance/" + output.file;
      if (process.argv.includes("--replace-unpublished")) { try { execFileSync("git", ["ls-files", "--error-unmatch", destination], { stdio: "pipe" }); throw new Error("Released/tracked assets are immutable"); } catch (error) { if (!(error instanceof Error && "status" in error && error.status === 1)) throw error; } await copyFile(".local/appearance/output/" + output.file, destination); }
      else await copyFile(".local/appearance/output/" + output.file, destination, constants.COPYFILE_EXCL);
      variants.push({ quality: output.quality, bodies: output.bodies, file: output.file, bytes: bytes.length, sha256: sha(bytes), stats: parsed.stats });
    }
    const d = first!.document, extent = [0, 1, 2].map(i => Math.max(...fittedExtents.map(e => e[i]!)) + .002);
    const { outputs: _outputs, key: _key, ...metadata } = unit; void _outputs; void _key;
    resources.push({ ...metadata, physical: { width: extent[0], height: extent[1], depth: extent[2] }, materials: d.materials.map(m => m.name), textures: [], variants });
  }
  const p = profile!, d = p.document, skin = d.skins[0]!;
  const inverseBinds = skin.joints.map((node, row) => ({ bone: d.nodes[node]!.name!, matrix: Array.from({ length: 16 }, (_, column) => p.read(skin.inverseBindMatrices, row, column)) }));
  const asset = (key: string) => "serrian.appearance." + key, palette = (role: string, key: string) => "serrian.palette." + role + "." + key;
  const base: AppearanceSelection = { body: asset("body"), skin: palette("skin", "copper"), cloth: palette("cloth", "forest"), hairColor: palette("hair", "chestnut"), slots: { hair: asset("short-hair"), inner: asset("linen"), outer: null, legs: asset("trousers"), feet: asset("boots"), head: null, right: null, left: null }, carry: "hand" };
  const bare = structuredClone(base); for (const key of Object.keys(bare.slots) as (keyof AppearanceSelection["slots"])[]) if (key !== "hair") bare.slots[key] = null;
  const armored = structuredClone(base); Object.assign(armored.slots, { outer: asset("cuirass"), head: asset("cap"), right: asset("sword"), left: asset("shield") });
  const scout = structuredClone(base); Object.assign(scout.slots, { hair: asset("tied-hair"), right: asset("staff") }); scout.cloth = palette("cloth", "blue");
  const colors = (role: string, values: [string, string, [number, number, number]][]) => values.map(([key, label, color]) => ({ id: palette(role, key), label, color }));
  const catalog = appearanceCatalogSchema.parse({ schemaVersion: 5, catalogId: "serrian.appearance.study", revision: 1, rig: { profile: "serrian.humanoid.mh-game.v1", restPose: "makehuman-a-v1", bones: p.rig }, inverseBinds,
    skeletonRevision: 1, attachmentStandards: Object.entries({ "main-hand": "hand_r", "off-hand": "hand_l", head: "head", back: "spine_03", waist: "pelvis", "left-shoulder": "clavicle_l", "right-shoulder": "clavicle_r" }).map(([id, bone]) => ({ id, bone, position: [0, 0, 0], rotation: [0, 0, 0, 1] })),
    animations: ["idle", "walk", "run"].map(state => { const a = d.animations.find(a => a.name.toLowerCase() === state)!; return { state, clip: a.name, durationSeconds: Math.max(...a.samplers.map(s => p.read(s.input, d.accessors[s.input]!.count - 1))), loop: true, rootMotion: "in-place" }; }),
    orientation: { up: "+y", forward: "+z", units: "metre" }, groundContact: { root: "Root", offsetMetres: .015 }, base: asset("body"), resources,
    palettes: { skin: colors("skin", [["sand", "Warm sand", [.72, .48, .30]], ["copper", "Copper", [.55, .31, .19]], ["umber", "Deep umber", [.22, .105, .06]]]), cloth: colors("cloth", [["forest", "Forest", [.075, .18, .105]], ["blue", "Slate blue", [.10, .17, .28]], ["wine", "Wine", [.28, .055, .075]]]), hair: colors("hair", [["chestnut", "Chestnut", [.075, .033, .015]], ["black", "Soft black", [.015, .012, .01]], ["gold", "Dark gold", [.28, .15, .045]]]) }, defaults: base,
    presets: [{ id: "serrian.look.base", label: "Base layers", selection: bare }, { id: "serrian.look.traveler", label: "Traveler", selection: base }, { id: "serrian.look.armored", label: "Armor study", selection: armored }, { id: "serrian.look.scout", label: "Staff study", selection: scout }], license: { recordId: "APPEARANCE-001", provenance: provenancePath, derivedStatus: "project-unlicensed-test-only" }, compatibility: { renderer: "godot-compatibility", loaderVersion: "0.0.4" } });
  for (const r of catalog.resources) for (const v of r.variants) matchAppearanceBinary(parseCharacterGlb(await readFile("assets/runtime/appearance/" + v.file)), catalog, r, v);
  const provenance = appearanceProvenanceSchema.parse({ recordId: "APPEARANCE-001", source: "CC0 MakeHuman core and original project modular studies", preparation: "scripts/prepare-appearance.py", sourceLicense: "CC0-1.0 core; project-unlicensed original additions", blender: "4.5.17 LTS", mpfbCommit: "d0a32e57a7f915cb2f2b95410e2117648c7bbb7e", artifacts: catalog.resources.flatMap(r => r.variants.map(v => ({ file: v.file, sha256: v.sha256 }))) });
  await atomic(provenancePath, provenance); await atomic(catalogPath, catalog); await mkdir("assets/source/appearance", { recursive: true }); await copyFile(".local/appearance/preparation-report.json", "assets/source/appearance/preparation-report.json");
  console.log(JSON.stringify(catalog.resources.map(r => ({ id: r.assetId, parts: r.parts.length, variants: r.variants.map(v => ({ quality: v.quality, bytes: v.bytes, triangles: v.stats.triangles })) })), null, 2));
} else if (command === "check") {
  const catalog = await readAppearanceCatalog(); for (const r of catalog.resources) for (const v of r.variants) await readAppearanceModel(v.file);
  console.log(`Validated ${catalog.resources.length} independent appearance resources, both qualities, shared rest/skin/clip data and provenance. No canonical equipment state.`);
} else if (command === "revision") {
  const revision = Number(process.argv[3]), catalog = await readAppearanceCatalog();
  if (!Number.isInteger(revision) || revision <= catalog.revision || revision > 10000) throw new Error("Supply a new immutable catalog revision2..10000");
  const next = structuredClone(catalog), r = next.resources.find(r => r.assetId === "serrian.appearance.cuirass")!; r.revision = revision; next.revision = revision;
  for (const v of r.variants) {
    const bytes = await readFile("assets/runtime/appearance/" + v.file), length = bytes.readUInt32LE(12), doc = JSON.parse(bytes.subarray(20, 20 + length).toString());
    doc.materials.find((m: { name: string }) => m.name === "Study bronze").pbrMetallicRoughness.baseColorFactor = [.12, .19, .23, 1];
    const text = Buffer.from(JSON.stringify(doc)), json = Buffer.alloc(Math.ceil(text.length / 4) * 4, 32); text.copy(json); const header = Buffer.from(bytes.subarray(0, 20)); header.writeUInt32LE(json.length, 12); header.writeUInt32LE(20 + json.length + bytes.length - 20 - length, 8);
    const output = Buffer.concat([header, json, bytes.subarray(20 + length)]); v.file = `appearance-cuirass${v.bodies.includes("serrian.appearance.body") ? "" : "-female"}-r${revision}-${v.quality}.glb`; v.bytes = output.length; v.sha256 = sha(output); matchAppearanceBinary(parseCharacterGlb(output), next, r, v);
    await writeFile("assets/runtime/appearance/" + v.file, output, { flag: "wx" });
  }
  const provenance = appearanceProvenanceSchema.parse(JSON.parse(await readFile(provenancePath, "utf8"))); provenance.artifacts.push(...r.variants.map(v => ({ file: v.file, sha256: v.sha256 }))); appearanceProvenanceSchema.parse(provenance); appearanceCatalogSchema.parse(next);
  await atomic(provenancePath, provenance); await atomic(catalogPath, next); console.log(`Activated appearance revision${revision}; reload appearance without rebuilding.`);
} else throw new Error("Usage: appearance.ts manifest [--replace-unpublished]|check|revision N");
