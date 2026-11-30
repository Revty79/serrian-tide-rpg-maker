import { z } from "./configured-zod.js";

export const CHARACTER_LIMITS = { modelBytes: 8388608, manifestBytes: 65536, jsonBytes: 1048576, vertices: 100000, triangles: 100000, bones: 96, nodes: 192, meshes: 24, accessors: 1024, animationKeys: 100000 } as const;
export const PRESENTATION_VERSION = "0.0.1" as const;
const finite = z.number().min(-1000000).max(1000000);
const vec3 = z.tuple([finite, finite, finite]);
const quat = z.tuple([z.number().min(-1.001).max(1.001), z.number().min(-1.001).max(1.001), z.number().min(-1.001).max(1.001), z.number().min(-1.001).max(1.001)]);
const sha256 = z.string().regex(/^[a-f0-9]{64}$/);
const name = z.string().min(1).max(80);
const identity = z.string().max(128).regex(/^[a-z][a-z0-9]*(?:\.[a-z0-9-]+)+$/);
const bone = z.strictObject({ name, parent: name.nullable(), translation: vec3, rotation: quat, scale: vec3 });
const stats = z.strictObject({ vertices: z.number().int().positive().max(100000), triangles: z.number().int().positive().max(100000), meshes: z.number().int().positive().max(24), bones: z.number().int().positive().max(96), materials: z.number().int().positive().max(24), animationChannels: z.number().int().positive().max(1024), animationKeys: z.number().int().positive().max(100000), embeddedImageBytes: z.number().int().min(0).max(4194304) });
export const characterVariantSchema = z.strictObject({ quality: z.enum(["standard", "low"]), file: z.string().max(96).regex(/^[a-z0-9-]+\.glb$/), sha256, bytes: z.number().int().min(32).max(8388608), stats });
export const characterAssetSchema = z.strictObject({
  schemaVersion: z.literal(4), assetId: identity, revision: z.number().int().min(1).max(1000000), displayName: name, format: z.literal("glb"),
  physical: z.strictObject({ width: z.number().positive().max(3), height: z.number().min(1).max(3), depth: z.number().positive().max(3) }),
  orientation: z.strictObject({ up: z.literal("+y"), forward: z.literal("+z"), units: z.literal("metre") }),
  groundContact: z.strictObject({ root: name, offsetMetres: z.number().min(0).max(.1) }),
  rig: z.strictObject({ profile: z.literal("serrian.humanoid.mh-game.v1"), restPose: z.literal("makehuman-a-v1"), bones: z.array(bone).length(53) }),
  animations: z.array(z.strictObject({ state: z.enum(["idle", "walk", "run"]), clip: name, durationSeconds: z.number().positive().max(10), loop: z.literal(true), rootMotion: z.literal("in-place") })).length(3),
  materials: z.array(name).min(1).max(24),
  textures: z.array(z.strictObject({ name, mimeType: z.literal("image/png"), width: z.number().int().positive().max(1024), height: z.number().int().positive().max(1024), bytes: z.number().int().positive().max(1048576) })).max(8),
  attachments: z.array(z.strictObject({ name, bone: name, position: vec3 })).max(8),
  variants: z.array(characterVariantSchema).length(2),
  license: z.strictObject({ recordId: z.literal("CHARACTER-001"), sourceLicense: z.literal("CC0-1.0"), derivedStatus: z.literal("project-unlicensed-test-only"), provenance: z.literal("assets/licenses/character-provenance.json") }),
  compatibility: z.strictObject({ renderer: z.literal("godot-compatibility"), loaderVersion: z.literal("0.0.3") }),
}).superRefine((a, ctx) => {
  const bad = (message: string) => ctx.addIssue({ code: "custom", message });
  if (new Set(a.variants.map(v => v.quality)).size !== 2 || new Set(a.variants.map(v => v.file)).size !== 2) bad("Distinct standard/low artifacts required");
  if (new Set(a.animations.map(v => v.state)).size !== 3 || new Set(a.animations.map(v => v.clip)).size !== 3) bad("Idle/walk/run clip identities required");
  const names = new Set(a.rig.bones.map(b => b.name));
  for (const required of ["Root", "pelvis", "head", "foot_l", "foot_r", "calf_l", "calf_r", "thigh_l", "thigh_r", "hand_l", "hand_r", "spine_03"]) if (!names.has(required)) bad("Unsupported humanoid profile");
  if (names.size !== a.rig.bones.length || !names.has(a.groundContact.root) || a.attachments.some(p => !names.has(p.bone))) bad("Invalid rig/attachment identity");
  for (const b of a.rig.bones) {
    const seen = new Set([b.name]); let parent = b.parent;
    while (parent !== null) { if (seen.has(parent) || !names.has(parent)) { bad("Invalid bone hierarchy"); break; } seen.add(parent); parent = a.rig.bones.find(v => v.name === parent)!.parent; }
  }
  if (new Set(a.attachments.map(p => p.name)).size !== a.attachments.length) bad("Duplicate attachment");
});
export type CharacterAsset = z.infer<typeof characterAssetSchema>;
export type CharacterVariant = z.infer<typeof characterVariantSchema>;
export const characterProvenanceSchema = z.strictObject({ recordId: z.literal("CHARACTER-001"), source: z.literal("MakeHuman/MPFB core CC0 data"), upstreamCommit: z.literal("d0a32e57a7f915cb2f2b95410e2117648c7bbb7e"), blender: z.literal("4.5.17 LTS"), mpfb: z.literal("2.0.18"), preparation: z.literal("scripts/prepare-character.py"), artifacts: z.array(z.strictObject({ file: characterVariantSchema.shape.file, sha256 })).min(2).max(16) }).superRefine((record, ctx) => { if (new Set(record.artifacts.map(v => v.file)).size !== record.artifacts.length) ctx.addIssue({ code: "custom", message: "Duplicate provenance filename" }); });

const index = z.number().int().min(0).max(1023);
const transform = z.array(z.number().min(-10).max(10));
const accessor = z.strictObject({ bufferView: index, byteOffset: z.number().int().min(0).max(8388608).optional(), componentType: z.union([z.literal(5121), z.literal(5123), z.literal(5125), z.literal(5126)]), count: z.number().int().positive().max(100000), type: z.enum(["SCALAR", "VEC2", "VEC3", "VEC4", "MAT4"]), min: z.array(finite).max(16).optional(), max: z.array(finite).max(16).optional(), normalized: z.boolean().optional() });
export const characterGltfDocumentSchema = z.strictObject({
  asset: z.strictObject({ version: z.literal("2.0"), generator: z.string().max(200).optional(), copyright: z.string().max(500).optional() }), scene: index,
  scenes: z.array(z.strictObject({ name: name.optional(), nodes: z.array(index).min(1).max(24) })).length(1),
  nodes: z.array(z.strictObject({ name: name.optional(), children: z.array(index).max(96).optional(), translation: transform.length(3).optional(), rotation: transform.length(4).optional(), scale: transform.length(3).optional(), mesh: index.optional(), skin: index.optional() })).min(1).max(192),
  buffers: z.array(z.strictObject({ byteLength: z.number().int().positive().max(8388608) })).length(1),
  bufferViews: z.array(z.strictObject({ buffer: z.literal(0), byteOffset: z.number().int().min(0).max(8388608).optional(), byteLength: z.number().int().positive().max(8388608), byteStride: z.number().int().min(4).max(252).optional(), target: z.union([z.literal(34962), z.literal(34963)]).optional() })).min(1).max(1024),
  accessors: z.array(accessor).min(1).max(1024),
  meshes: z.array(z.strictObject({ name: name.optional(), primitives: z.array(z.strictObject({ attributes: z.strictObject({ POSITION: index, NORMAL: index, JOINTS_0: index, WEIGHTS_0: index, TEXCOORD_0: index.optional(), COLOR_0: index.optional() }), indices: index, material: index, mode: z.literal(4).optional() })).min(1).max(4) })).min(1).max(24),
  skins: z.array(z.strictObject({ name: name.optional(), inverseBindMatrices: index, joints: z.array(index).min(1).max(96), skeleton: index.optional() })).length(1),
  animations: z.array(z.strictObject({ name, channels: z.array(z.strictObject({ sampler: index, target: z.strictObject({ node: index, path: z.enum(["translation", "rotation", "scale"]) }) })).min(1).max(512), samplers: z.array(z.strictObject({ input: index, output: index, interpolation: z.enum(["LINEAR", "STEP"]).optional() })).min(1).max(512) })).length(3),
  materials: z.array(z.strictObject({ name, doubleSided: z.boolean().optional(), alphaMode: z.enum(["OPAQUE", "MASK", "BLEND"]).optional(), alphaCutoff: z.number().min(0).max(1).optional(), pbrMetallicRoughness: z.strictObject({ baseColorFactor: z.array(z.number().min(0).max(1)).length(4).optional(), metallicFactor: z.number().min(0).max(1).optional(), roughnessFactor: z.number().min(0).max(1).optional(), baseColorTexture: z.strictObject({ index, texCoord: z.literal(0).optional() }).optional() }) })).min(1).max(24),
  images: z.array(z.strictObject({ name: name.optional(), bufferView: index, mimeType: z.literal("image/png") })).max(8).optional(),
  textures: z.array(z.strictObject({ source: index, sampler: index.optional(), name: name.optional() })).max(8).optional(),
  samplers: z.array(z.strictObject({ magFilter: z.union([z.literal(9728), z.literal(9729)]).optional(), minFilter: z.union([z.literal(9728), z.literal(9729), z.literal(9984), z.literal(9985), z.literal(9986), z.literal(9987)]).optional(), wrapS: z.union([z.literal(33071), z.literal(33648), z.literal(10497)]).optional(), wrapT: z.union([z.literal(33071), z.literal(33648), z.literal(10497)]).optional() })).max(8).optional(),
  extensionsUsed: z.array(z.never()).max(0).optional(), extensionsRequired: z.array(z.never()).max(0).optional(),
});
export type CharacterDocument = z.infer<typeof characterGltfDocumentSchema>;
const components = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4, MAT4: 16 };
const bytesPerComponent = { 5121: 1, 5123: 2, 5125: 4, 5126: 4 };
function ensure(condition: unknown, message: string): asserts condition { if (!condition) throw new Error(message); }
export function inspectCharacterDocument(input: unknown, binLength: number) {
  const d = characterGltfDocumentSchema.parse(input);
  ensure(d.scene === 0 && d.buffers[0]!.byteLength <= binLength && binLength - d.buffers[0]!.byteLength <= 3, "Invalid embedded buffer");
  const parents = new Map<number, number>();
  for (const [i, n] of d.nodes.entries()) {
    ensure(n.mesh === undefined || (n.mesh < d.meshes.length && n.skin === 0), "Unskinned/unknown mesh");
    ensure(n.skin === undefined || (n.skin === 0 && n.mesh !== undefined), "Unknown skin");
    for (const child of n.children ?? []) { ensure(child < d.nodes.length && child !== i && !parents.has(child), "Invalid node ownership"); parents.set(child, i); }
  }
  for (let i = 0; i < d.nodes.length; i++) { const seen = new Set([i]); let p = parents.get(i); while (p !== undefined) { ensure(!seen.has(p), "Cyclic node hierarchy"); seen.add(p); p = parents.get(p); } }
  for (const n of d.scenes[0]!.nodes) ensure(n < d.nodes.length && !parents.has(n), "Invalid scene root");
  for (const v of d.bufferViews) ensure((v.byteOffset ?? 0) + v.byteLength <= d.buffers[0]!.byteLength, "Buffer view exceeds binary");
  for (const a of d.accessors) {
    const v = d.bufferViews[a.bufferView]; ensure(v, "Missing buffer view");
    const width = components[a.type] * bytesPerComponent[a.componentType], stride = v.byteStride ?? width;
    ensure(stride >= width && stride % bytesPerComponent[a.componentType] === 0 && (a.byteOffset ?? 0) % bytesPerComponent[a.componentType] === 0 && (v.byteOffset ?? 0) % bytesPerComponent[a.componentType] === 0 && (a.byteOffset ?? 0) + (a.count - 1) * stride + width <= v.byteLength, "Accessor exceeds buffer view");
  }
  const skin = d.skins[0]!;
  ensure(new Set(skin.joints).size === skin.joints.length && skin.joints.every(i => i < d.nodes.length), "Invalid skin joints");
  const joints = new Set(skin.joints), boneNames = skin.joints.map(i => d.nodes[i]!.name);
  for (const [i, n] of d.nodes.entries()) if (!joints.has(i)) ensure((n.translation ?? [0, 0, 0]).every(v => Math.abs(v) < .00001) && (n.scale ?? [1, 1, 1]).every(v => Math.abs(v - 1) < .00001) && (n.rotation ?? [0, 0, 0, 1]).every((v, k) => Math.abs(v - (k === 3 ? 1 : 0)) < .00001), "Non-joint transforms must be applied during preparation");
  ensure(boneNames.every(Boolean) && new Set(boneNames).size === boneNames.length, "Invalid bone names");
  const bind = d.accessors[skin.inverseBindMatrices]; ensure(bind?.type === "MAT4" && bind.componentType === 5126 && bind.count === skin.joints.length, "Invalid inverse bind matrices");
  const rig = skin.joints.map(i => { const n = d.nodes[i]!, p = parents.get(i); return { name: n.name!, parent: p !== undefined && joints.has(p) ? d.nodes[p]!.name! : null, translation: n.translation ?? [0, 0, 0], rotation: n.rotation ?? [0, 0, 0, 1], scale: n.scale ?? [1, 1, 1] }; });
  let vertices = 0, triangles = 0, keys = 0, channels = 0;
  for (const mesh of d.meshes) for (const p of mesh.primitives) {
    const a = d.accessors[p.attributes.POSITION], norm = d.accessors[p.attributes.NORMAL], weights = d.accessors[p.attributes.WEIGHTS_0], joint = d.accessors[p.attributes.JOINTS_0], ind = d.accessors[p.indices];
    ensure(a?.type === "VEC3" && a.componentType === 5126 && norm?.type === "VEC3" && norm.count === a.count && norm.componentType === 5126, "Invalid position/normal accessors");
    ensure(a.min?.length === 3 && a.max?.length === 3, "Position bounds are required");
    ensure(weights?.type === "VEC4" && weights.count === a.count && (weights.componentType === 5126 || (weights.normalized && (weights.componentType === 5121 || weights.componentType === 5123))) && joint?.type === "VEC4" && joint.count === a.count && (joint.componentType === 5121 || joint.componentType === 5123) && !joint.normalized, "Invalid skin attributes");
    ensure(ind?.type === "SCALAR" && ind.componentType !== 5126 && ind.count % 3 === 0 && p.material < d.materials.length, "Invalid triangle/material indices");
    for (const at of Object.values(p.attributes)) if (at !== undefined) ensure(d.accessors[at]?.count === a.count, "Attribute count mismatch");
    vertices += a.count; triangles += ind.count / 3;
  }
  for (const a of d.animations) {
    channels += a.channels.length;
    for (const c of a.channels) ensure(c.sampler < a.samplers.length && joints.has(c.target.node), "Animation must target registered skeleton");
    for (const s of a.samplers) { const a = d.accessors[s.input], b = d.accessors[s.output]; ensure(a?.type === "SCALAR" && a.componentType === 5126 && a.count <= 600 && b?.componentType === 5126 && a.count === b.count, "Invalid animation sampler"); keys += a.count; }
    for (const c of a.channels) { const s = a.samplers[c.sampler]!, output = d.accessors[s.output]!; ensure(output.type === (c.target.path === "rotation" ? "VEC4" : "VEC3"), "Invalid animation output"); }
  }
  ensure(vertices <= 100000 && triangles <= 100000 && keys <= 100000 && channels <= 1024, "Model allocation bounds exceeded");
  for (const image of d.images ?? []) ensure(image.bufferView < d.bufferViews.length && d.bufferViews[image.bufferView]!.byteLength <= 1048576, "Invalid embedded image");
  for (const t of d.textures ?? []) ensure(t.source < (d.images?.length ?? 0) && (t.sampler === undefined || t.sampler < (d.samplers?.length ?? 0)), "Invalid texture reference");
  for (const m of d.materials) { const t = m.pbrMetallicRoughness.baseColorTexture; ensure(!t || t.index < (d.textures?.length ?? 0), "Invalid material texture"); }
  return { document: d, rig, stats: { vertices, triangles, meshes: d.meshes.length, bones: skin.joints.length, materials: d.materials.length, animationChannels: channels, animationKeys: keys, embeddedImageBytes: (d.images ?? []).reduce((sum, i) => sum + d.bufferViews[i.bufferView]!.byteLength, 0) } };
}

export function parseCharacterGlb(bytes: Uint8Array) {
  ensure(bytes.byteLength >= 32 && bytes.byteLength <= CHARACTER_LIMITS.modelBytes, "Invalid GLB byte bound");
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  ensure(view.getUint32(0, true) === 0x46546c67 && view.getUint32(4, true) === 2 && view.getUint32(8, true) === bytes.byteLength, "Invalid GLB header");
  const length = view.getUint32(12, true); ensure(length <= CHARACTER_LIMITS.jsonBytes && length % 4 === 0 && 28 + length <= bytes.byteLength && view.getUint32(16, true) === 0x4e4f534a, "Invalid GLB JSON chunk");
  const binaryAt = 20 + length, binLength = view.getUint32(binaryAt, true);
  ensure(view.getUint32(binaryAt + 4, true) === 0x004e4942 && binLength % 4 === 0 && binaryAt + 8 + binLength === bytes.byteLength, "Invalid GLB BIN chunk");
  const result = inspectCharacterDocument(JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(bytes.subarray(20, binaryAt))), binLength);
  const binStart = binaryAt + 8, d = result.document;
  const read = (id: number, row: number, column = 0) => {
    const a = d.accessors[id]!, v = d.bufferViews[a.bufferView]!, width = bytesPerComponent[a.componentType];
    const at = binStart + (v.byteOffset ?? 0) + (a.byteOffset ?? 0) + row * (v.byteStride ?? components[a.type] * width) + column * width;
    const value = a.componentType === 5126 ? view.getFloat32(at, true) : a.componentType === 5125 ? view.getUint32(at, true) : a.componentType === 5123 ? view.getUint16(at, true) : view.getUint8(at);
    return a.normalized && a.componentType !== 5126 ? value / (a.componentType === 5121 ? 255 : a.componentType === 5123 ? 65535 : 4294967295) : value;
  };
  for (let id = 0; id < d.accessors.length; id++) { const a = d.accessors[id]!; if (a.componentType === 5126) for (let r = 0; r < a.count; r++) for (let c = 0; c < components[a.type]; c++) { const v = read(id, r, c); ensure(Number.isFinite(v), "Non-finite model data"); if (a.type === "MAT4") ensure(Math.abs(v) <= 10, "Inverse bind matrix outside bounds"); } }
  for (const mesh of d.meshes) for (const p of mesh.primitives) {
    const n = d.accessors[p.attributes.POSITION]!.count;
    const minimum = [Infinity, Infinity, Infinity], maximum = [-Infinity, -Infinity, -Infinity];
    for (let row = 0; row < n; row++) {
      let sum = 0;
      for (let c = 0; c < 3; c++) { const v = read(p.attributes.POSITION, row, c); ensure(Math.abs(v) <= 4, "Model position outside bounds"); minimum[c] = Math.min(minimum[c]!, v); maximum[c] = Math.max(maximum[c]!, v); }
      for (let c = 0; c < 4; c++) { const w = read(p.attributes.WEIGHTS_0, row, c); ensure(w >= 0 && w <= 1 && read(p.attributes.JOINTS_0, row, c) < d.skins[0]!.joints.length, "Invalid skin weight/joint"); sum += w; }
      ensure(Math.abs(sum - 1) < .005, "Skin weights must be normalized");
    }
    const position = d.accessors[p.attributes.POSITION]!;
    for (let c = 0; c < 3; c++) ensure(Math.abs(minimum[c]! - position.min![c]!) < .0001 && Math.abs(maximum[c]! - position.max![c]!) < .0001, "False position bounds");
    for (let row = 0; row < d.accessors[p.indices]!.count; row++) ensure(read(p.indices, row) < n, "Triangle index outside vertices");
  }
  for (const a of d.animations) for (const s of a.samplers) {
    let previous = -1;
    for (let row = 0; row < d.accessors[s.input]!.count; row++) { const time = read(s.input, row); ensure(time >= 0 && time <= 10 && time > previous, "Invalid animation time sequence"); previous = time; }
    for (let row = 0; row < d.accessors[s.output]!.count; row++) for (let c = 0; c < components[d.accessors[s.output]!.type]; c++) ensure(Math.abs(read(s.output, row, c)) <= 4, "Animation outside presentation bounds");
  }
  for (const image of d.images ?? []) { const b = d.bufferViews[image.bufferView]!, at = binStart + (b.byteOffset ?? 0); ensure(b.byteLength >= 33 && view.getUint32(at) === 0x89504e47 && view.getUint32(at + 4) === 0x0d0a1a0a && view.getUint32(at + 16) <= 1024 && view.getUint32(at + 20) <= 1024 && view.getUint32(at + 16) > 0 && view.getUint32(at + 20) > 0, "Invalid embedded PNG dimensions"); }
  return { ...result, read };
}
export function matchCharacterDocument(result: ReturnType<typeof inspectCharacterDocument>, asset: Pick<CharacterAsset, "rig" | "materials" | "textures" | "animations" | "physical">, variant: CharacterVariant) {
  ensure(JSON.stringify(result.stats) === JSON.stringify(variant.stats), "Character statistics differ from registration");
  ensure(JSON.stringify(result.rig) === JSON.stringify(asset.rig.bones), "Character rest hierarchy differs from profile");
  ensure(JSON.stringify(result.document.materials.map(m => m.name)) === JSON.stringify(asset.materials), "Character materials differ from registration");
  ensure((result.document.images?.length ?? 0) === asset.textures.length, "Character texture registration mismatch");
  for (const clip of asset.animations) ensure(result.document.animations.some(a => a.name === clip.clip), "Missing registered animation");
  const positions = result.document.meshes.flatMap(m => m.primitives.map(p => result.document.accessors[p.attributes.POSITION]!));
  const extent = [0, 1, 2].map(i => Math.max(...positions.map(a => a.max![i]!)) - Math.min(...positions.map(a => a.min![i]!)));
  ensure(extent[0]! <= asset.physical.width + .01 && extent[1]! <= asset.physical.height + .01 && extent[2]! <= asset.physical.depth + .01 && Math.min(...positions.map(a => a.min![1]!)) >= -.025, "Model exceeds registered rest envelope/ground reference");
  return result;
}

export const characterIntentSchema = z.strictObject({ presentationVersion: z.literal(PRESENTATION_VERSION), characterId: z.literal("preview-traveler"), sequence: z.number().int().min(0).max(2147483647), direction: z.strictObject({ x: z.number().min(-1).max(1), z: z.number().min(-1).max(1) }), gait: z.enum(["walk", "run"]) });
export function normalizePresentationDirection(x: number, z: number) { ensure(Number.isFinite(x) && Number.isFinite(z), "Non-finite presentation direction"); const length = Math.hypot(x, z); return length > 1 ? { x: x / length, z: z / length } : { x, z }; }
export const characterMetricsSchema = z.strictObject({
  presentationVersion: z.literal(PRESENTATION_VERSION), characterId: z.literal("preview-traveler"), authority: z.literal("local-presentation-only"), assetId: identity, revision: z.number().int().positive(), modelHash: sha256,
  quality: z.enum(["standard", "low"]), position: vec3, yaw: finite, speedMps: z.number().min(0).max(4), desiredDirection: z.strictObject({ x: z.number().min(-1).max(1), z: z.number().min(-1).max(1) }), gait: z.enum(["idle", "walk", "run"]), animation: name, animationTime: z.number().min(0).max(10), poseHash: sha256,
  bones: z.number().int().min(1).max(96), skinnedMeshes: z.number().int().min(1).max(24), triangles: z.number().int().positive().max(100000), modelBytes: z.number().int().positive().max(8388608), initializationMs: z.number().min(0).max(60000), modelDownloads: z.number().int().min(0), modelImports: z.number().int().min(0), creations: z.number().int().min(0), disposals: z.number().int().min(0), liveCharacters: z.literal(1), templateCacheEntries: z.number().int().min(1).max(2), cameraMode: z.enum(["follow", "inspect"]), followingErrorM: z.number().min(0).max(100), blocked: z.boolean(), animationEnabled: z.boolean(), leftAnkleY: finite, rightAnkleY: finite,
});
export type CharacterMetrics = z.infer<typeof characterMetricsSchema>;
