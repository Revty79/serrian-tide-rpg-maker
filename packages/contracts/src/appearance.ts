import { z } from "./configured-zod.js";
import { characterAssetSchema, characterVariantSchema, inspectCharacterDocument, parseCharacterGlb, matchCharacterDocument, type CharacterAsset } from "./character.js";

export const APPEARANCE_VERSION = "0.0.2" as const;
export const APPEARANCE_LIMITS = { catalogBytes: 262144, resources: 12, activeResources: 10, templateEntries: 24, templateSourceBytes: 33554432 } as const;
const id = z.string().max(128).regex(/^[a-z][a-z0-9]*(?:\.[a-z0-9-]+)+$/);
const name = z.string().min(1).max(80);
const meshName = z.string().regex(/^[A-Za-z][A-Za-z0-9_]{0,63}$/);
const sha = z.string().regex(/^[a-f0-9]{64}$/);
const region = z.enum(["head-hands", "torso", "upper-arms", "pelvis", "legs", "feet", "hair"]);
const slot = z.enum(["base", "hair", "inner", "outer", "legs", "feet", "head", "right", "left"]);
const position = z.tuple([z.number().min(-1).max(1), z.number().min(-1).max(1), z.number().min(-1).max(1)]);
const rotation = z.tuple([z.number().min(-1).max(1), z.number().min(-1).max(1), z.number().min(-1).max(1), z.number().min(-1).max(1)]).refine(q => Math.abs(q.reduce((s, n) => s + n * n, 0) - 1) < .0001, "Socket rotation must be normalized");
const palette = z.array(z.strictObject({ id, label: name, color: z.tuple([z.number().min(0).max(1), z.number().min(0).max(1), z.number().min(0).max(1)]) })).min(1).max(8);
export const appearanceVariantSchema = characterVariantSchema.extend({ bodies: z.array(id).min(1).max(2) });
const anchorId = z.enum(["main-hand", "off-hand", "head", "back", "waist", "left-shoulder", "right-shoulder"]);
export const appearanceSelectionSchema = z.strictObject({
  body: id, skin: id, cloth: id, hairColor: id,
  slots: z.strictObject({ hair: id.nullable(), inner: id.nullable(), outer: id.nullable(), legs: id.nullable(), feet: id.nullable(), head: id.nullable(), right: id.nullable(), left: id.nullable() }),
  carry: z.enum(["hand", "back"]),
});
export type AppearanceSelection = z.infer<typeof appearanceSelectionSchema>;
export const appearanceResourceSchema = z.strictObject({
  assetId: id, revision: z.number().int().min(1).max(1000000), displayName: name,
  kind: z.enum(["base", "skinned", "rigid"]), slot, layer: z.number().int().min(0).max(40),
  bodyFit: id.nullable(), fitBodies: z.array(id).min(1).max(2),
  physical: z.strictObject({ width: z.number().positive().max(3), height: z.number().positive().max(3), depth: z.number().positive().max(3) }),
  parts: z.array(z.strictObject({ mesh: meshName, regions: z.array(region).min(1).max(3), coversBody: z.boolean() })).min(1).max(24),
  tintMaterials: z.strictObject({ skin: z.array(name).max(4), cloth: z.array(name).max(4), hair: z.array(name).max(4) }),
  materials: characterAssetSchema.shape.materials, textures: characterAssetSchema.shape.textures,
  variants: z.array(appearanceVariantSchema).min(2).max(4),
  attachment: z.strictObject({ bindBone: name, sockets: z.array(z.strictObject({ id: z.enum(["hand", "back", "head"]), bone: name, position, rotation })).min(1).max(2) }).nullable(),
});
export type AppearanceResource = z.infer<typeof appearanceResourceSchema>;
export const appearanceCatalogSchema = z.strictObject({
  schemaVersion: z.literal(5), catalogId: z.literal("serrian.appearance.study"), revision: z.number().int().min(1).max(1000000),
  rig: characterAssetSchema.shape.rig, animations: characterAssetSchema.shape.animations,
  skeletonRevision: z.literal(1),
  attachmentStandards: z.array(z.strictObject({ id: anchorId, bone: name, position, rotation })).length(7),
  inverseBinds: z.array(z.strictObject({ bone: name, matrix: z.array(z.number().min(-10).max(10)).length(16) })).length(53),
  orientation: characterAssetSchema.shape.orientation, groundContact: characterAssetSchema.shape.groundContact,
  base: id, resources: z.array(appearanceResourceSchema).min(2).max(12),
  palettes: z.strictObject({ skin: palette, cloth: palette, hair: palette }), defaults: appearanceSelectionSchema,
  presets: z.array(z.strictObject({ id, label: name, selection: appearanceSelectionSchema })).min(1).max(4),
  license: z.strictObject({ recordId: z.literal("APPEARANCE-001"), provenance: z.literal("assets/licenses/appearance-provenance.json"), derivedStatus: z.literal("project-unlicensed-test-only") }),
  compatibility: z.strictObject({ renderer: z.literal("godot-compatibility"), loaderVersion: z.literal("0.0.4") }),
}).superRefine((c, ctx) => {
  try { validateAppearanceCatalog(c); } catch (error) { ctx.addIssue({ code: "custom", message: error instanceof Error ? error.message : "Invalid appearance catalog" }); }
});
export type AppearanceCatalog = z.infer<typeof appearanceCatalogSchema>;
function ensure(v: unknown, message: string): asserts v { if (!v) throw new Error(message); }
const unique = (v: unknown[]) => new Set(v).size === v.length;
export function validateAppearanceSelection(c: AppearanceCatalog, value: unknown) {
  const s = appearanceSelectionSchema.parse(value);
  ensure(c.resources.some(r => r.assetId === s.body && r.kind === "base"), "Unregistered base body");
  for (const [role, selected] of [["skin", s.skin], ["cloth", s.cloth], ["hair", s.hairColor]] as const) ensure(c.palettes[role].some(p => p.id === selected), "Unregistered visual palette");
  for (const [slot, selected] of Object.entries(s.slots)) if (selected !== null) ensure(c.resources.some(r => r.assetId === selected && r.slot === slot && r.kind !== "base"), "Incompatible visual slot");
  ensure(Object.values(s.slots).filter(Boolean).length + 1 <= 10, "Appearance instance bound exceeded");
  const resources = [s.body, ...Object.values(s.slots).filter((v): v is string => v !== null)].map(id => c.resources.find(r => r.assetId === id)!);
  ensure(resources.every(Boolean), "Missing base resource");
  ensure(resources.every(r => r.fitBodies.includes(s.body)), "Unsupported body fit");
  for (const quality of ["standard", "low"]) {
    const variants = resources.map(r => appearanceVariant(r, quality, s.body));
    ensure(variants.reduce((n, v) => n + v.stats.triangles, 0) <= 200000 && variants.reduce((n, v) => n + v.stats.meshes, 0) <= 64 && variants.reduce((n, v) => n + v.bytes, 0) <= 33554432, "Combined visual allocation bound exceeded");
  }
  return s;
}
export function validateAppearanceCatalog(c: AppearanceCatalog) {
  ensure(unique(c.resources.map(r => r.assetId)) && unique(c.presets.map(p => p.id)), "Duplicate appearance identity");
  const base = c.resources.find(r => r.assetId === c.base);
  const bodies = c.resources.filter(r => r.kind === "base");
  ensure(base?.kind === "base" && base.slot === "base" && bodies.length === 2 && unique(bodies.map(b => b.bodyFit)), "Two distinct bounded body fits required");
  for (const body of bodies) {
    ensure(body.bodyFit !== null && body.fitBodies.length === 1 && body.fitBodies[0] === body.assetId, "Invalid body fit identity");
    ensure(body.parts.some(p => p.mesh === "BaseUnderwear" && p.regions.includes("pelvis")), "Mandatory base underwear missing");
    if (body.assetId === "serrian.appearance.body-female") ensure(body.parts.some(p => p.mesh === "BaseChestWrap" && p.regions.includes("torso")), "Mandatory base chest wrap missing");
  }
  const bones = c.rig.bones.map(b => b.name);
  ensure(unique(bones) && unique(c.inverseBinds.map(b => b.bone)) && c.inverseBinds.every(b => bones.includes(b.bone)) && bones.includes(c.groundContact.root), "Invalid shared rest profile");
  for (const required of ["Root", "pelvis", "head", "hand_l", "hand_r", "foot_l", "foot_r", "spine_03"]) ensure(bones.includes(required), "Unknown humanoid profile");
  for (const bone of c.rig.bones) { const seen = new Set([bone.name]); let parent = bone.parent; while (parent !== null) { ensure(bones.includes(parent) && !seen.has(parent), "Invalid appearance rig hierarchy"); seen.add(parent); parent = c.rig.bones.find(b => b.name === parent)!.parent; } }
  ensure(unique(c.attachmentStandards.map(a => a.id)) && c.attachmentStandards.every(a => bones.includes(a.bone)), "Invalid attachment standards");
  const anchorBones = { "main-hand": "hand_r", "off-hand": "hand_l", head: "head", back: "spine_03", waist: "pelvis", "left-shoulder": "clavicle_l", "right-shoulder": "clavicle_r" };
  ensure(c.attachmentStandards.every(a => a.bone === anchorBones[a.id]), "Unsupported anchor profile");
  ensure(unique(c.animations.map(a => a.state)) && unique(c.animations.map(a => a.clip)), "Distinct idle/walk/run clips required");
  const files: string[] = [];
  for (const r of c.resources) {
    ensure(unique(r.parts.map(p => p.mesh)) && r.parts.every(p => unique(p.regions)), "Duplicate appearance mesh/region");
    ensure(unique(r.fitBodies) && r.fitBodies.every(id => bodies.some(b => b.assetId === id)) && r.variants.every(v => unique(v.bodies) && v.bodies.every(id => r.fitBodies.includes(id)) && v.stats.bones === 53 && v.stats.meshes === r.parts.length), "Invalid modular fit/mesh counts");
    ensure(r.kind === "base" || r.bodyFit === null, "Only base bodies declare a fit profile");
    for (const body of r.fitBodies) for (const quality of ["standard", "low"]) ensure(r.variants.filter(v => v.quality === quality && v.bodies.includes(body)).length === 1, "Distinct quality variant required for each body fit");
    for (const v of r.variants) files.push(v.file);
    ensure(unique(r.materials) && Object.values(r.tintMaterials).flat().every(m => r.materials.includes(m)), "Unknown tint material");
    ensure((r.kind === "rigid") === (r.attachment !== null), "Rigid socket declaration required");
    if (r.attachment) {
      ensure(bones.includes(r.attachment.bindBone) && r.attachment.sockets.every(s => bones.includes(s.bone)) && unique(r.attachment.sockets.map(s => s.id)), "Unknown/duplicate socket bone");
      const expected = r.slot === "head" ? "head" : "hand";
      ensure(r.attachment.sockets.some(s => s.id === expected), "Missing normal socket");
      ensure(r.slot === "right" || r.slot === "left" || r.slot === "head", "Rigid resource has incompatible slot");
    }
    ensure(r.slot !== "base" || (r.kind === "base" && r.layer === 0), "Invalid base layer");
  }
  ensure(unique(files), "Artifact filenames must be immutable and unique");
  for (const p of Object.values(c.palettes)) ensure(unique(p.map(v => v.id)), "Duplicate palette identity");
  validateAppearanceSelection(c, c.defaults); for (const p of c.presets) validateAppearanceSelection(c, p.selection);
  return c;
}
export function appearanceVariant(r: AppearanceResource, quality: string, body: string) {
  const found = r.variants.find(v => v.quality === quality && v.bodies.includes(body));
  ensure(found, "Missing compatible body/quality variant"); return found;
}
export function appearanceModelDescriptor(c: AppearanceCatalog, r: AppearanceResource) {
  return { ...r, rig: c.rig, animations: c.animations, orientation: c.orientation, groundContact: c.groundContact };
}
export function matchAppearanceDocument(parsed: ReturnType<typeof inspectCharacterDocument>, c: AppearanceCatalog, r: AppearanceResource, variant: z.infer<typeof characterVariantSchema>) {
  // GLB joint ordering is not a semantic difference; names/rest data and bind
  // matrices are. Preserve the original v4 matcher and supply its ordered view.
  const byName = new Map(c.rig.bones.map(b => [b.name, b]));
  const ordered = parsed.rig.map(b => byName.get(b.name));
  ensure(ordered.every(Boolean), "Unknown garment bone");
  matchCharacterDocument(parsed, { ...appearanceModelDescriptor(c, r), rig: { ...c.rig, bones: ordered as CharacterAsset["rig"]["bones"] } }, variant);
  const nodes = parsed.document.nodes.filter(n => n.mesh !== undefined);
  ensure(nodes.length === r.parts.length && unique(nodes.map(n => n.name)) && nodes.every(n => r.parts.some(p => p.mesh === n.name)), "Modular mesh identities differ from registration");
  return parsed;
}
export function resolveAppearance(c: AppearanceCatalog, value: unknown) {
  const selection = validateAppearanceSelection(c, value), active = Object.values(selection.slots).filter((v): v is string => v !== null).map(id => c.resources.find(r => r.assetId === id)!);
  const highest: Record<string, number> = {};
  for (const r of active) for (const p of r.parts) for (const region of p.regions) highest[region] = Math.max(highest[region] ?? 0, r.layer);
  const base = c.resources.find(r => r.assetId === selection.body)!;
  const baseVisible = base.parts.filter(p => p.regions.every(region => !active.some(r => r.parts.some(part => part.coversBody && part.regions.includes(region))))).map(p => p.mesh);
  const components = active.map(r => ({ assetId: r.assetId, visibleMeshes: r.parts.filter(p => p.regions.every(region => r.layer >= (highest[region] ?? 0))).map(p => p.mesh), socket: r.attachment ? r.attachment.sockets.find(s => s.id === (r.slot === "head" ? "head" : r.slot === "right" ? selection.carry : "hand")) ?? r.attachment.sockets[0]! : null }));
  return { selection, base: base.assetId, baseVisible, components };
}
export function matchAppearanceBinary(parsed: ReturnType<typeof parseCharacterGlb>, c: AppearanceCatalog, r: AppearanceResource, variant: z.infer<typeof characterVariantSchema>) {
  matchAppearanceDocument(parsed, c, r, variant);
  const skin = parsed.document.skins[0]!;
  for (let i = 0; i < skin.joints.length; i++) {
    const bone = parsed.document.nodes[skin.joints[i]!]!.name!, expected = c.inverseBinds.find(b => b.bone === bone)!;
    for (let k = 0; k < 16; k++) ensure(Math.abs(parsed.read(skin.inverseBindMatrices, i, k) - expected.matrix[k]!) < .00001, "Incompatible modular inverse bind");
  }
  for (const clip of c.animations) { const animation = parsed.document.animations.find(a => a.name === clip.clip)!; const duration = Math.max(...animation.samplers.map(s => parsed.read(s.input, parsed.document.accessors[s.input]!.count - 1))); ensure(Math.abs(duration - clip.durationSeconds) < .0001, "Incompatible modular clip duration"); }
  return parsed;
}
export const appearanceProvenanceSchema = z.strictObject({ recordId: z.literal("APPEARANCE-001"), source: z.literal("CC0 MakeHuman core and original project modular studies"), preparation: z.literal("scripts/prepare-appearance.py"), sourceLicense: z.literal("CC0-1.0 core; project-unlicensed original additions"), blender: z.literal("4.5.17 LTS"), mpfbCommit: z.literal("d0a32e57a7f915cb2f2b95410e2117648c7bbb7e"), artifacts: z.array(z.strictObject({ file: characterVariantSchema.shape.file, sha256: sha })).min(4).max(64) }).refine(p => unique(p.artifacts.map(a => a.file)), "Duplicate provenance artifact");
export const appearanceIntentSchema = z.strictObject({ presentationVersion: z.literal(APPEARANCE_VERSION), sequence: z.number().int().min(0).max(2147483647), selection: appearanceSelectionSchema });
export const appearanceMetricsSchema = z.strictObject({
  presentationVersion: z.literal(APPEARANCE_VERSION), authority: z.literal("local-presentation-only"), catalogRevision: z.number().int().positive(), selection: appearanceSelectionSchema, sequence: z.number().int().min(-1),
  activeResources: z.number().int().min(1).max(10), liveSkeletons: z.literal(1), livePlayers: z.literal(1), componentGroups: z.literal(1), renderedMeshes: z.number().int().min(1).max(64), triangles: z.number().int().positive().max(200000),
  drawCalls: z.number().int().min(0).max(10000), componentCreations: z.number().int().min(1), componentDisposals: z.number().int().min(0), templateEntries: z.number().int().min(0).max(24), templateSourceBytes: z.number().int().min(0).max(33554432), downloads: z.number().int().min(0), imports: z.number().int().min(0), lastSwapMs: z.number().min(0).max(60000),
  visibleBase: z.array(meshName).max(24), visibleComponents: z.array(meshName).max(40), sockets: z.array(z.strictObject({ resource: id, bone: name, position: z.array(z.number().min(-1000000).max(1000000)).length(3) })).max(3),
  materialHash: sha,
  skeletonInstance: z.string().regex(/^[0-9]{1,20}$/), playerInstance: z.string().regex(/^[0-9]{1,20}$/),
  bodyCreations: z.number().int().positive(), bodyDisposals: z.number().int().min(0), bodyGroups: z.literal(1),
  anchors: z.array(z.strictObject({ id: anchorId, bone: name, position: z.array(z.number().min(-1000000).max(1000000)).length(3) })).length(7),
});
export type AppearanceMetrics = z.infer<typeof appearanceMetricsSchema>;

const color = z.tuple([z.number().min(0).max(1), z.number().min(0).max(1), z.number().min(0).max(1)]);
export const appearanceDefinitionSchema = z.strictObject({
  schemaVersion: z.literal(APPEARANCE_VERSION),
  catalog: z.strictObject({ id: z.literal("serrian.appearance.study"), revision: z.number().int().positive().max(1000000) }),
  skeleton: z.strictObject({ profile: characterAssetSchema.shape.rig.shape.profile, revision: z.literal(1), restPose: characterAssetSchema.shape.rig.shape.restPose }),
  selection: appearanceSelectionSchema,
  resources: z.array(z.strictObject({ assetId: id, revision: z.number().int().positive().max(1000000), variants: z.array(z.strictObject({ quality: z.enum(["standard", "low"]), sha256: sha })).length(2) })).min(1).max(10),
  paletteColors: z.strictObject({ skin: color, cloth: color, hair: color }),
});
export function serializeAppearance(c: AppearanceCatalog, value: unknown) {
  const selection = validateAppearanceSelection(c, value);
  const ids = [selection.body, ...Object.values(selection.slots).filter((v): v is string => v !== null)].sort();
  return appearanceDefinitionSchema.parse({ schemaVersion: APPEARANCE_VERSION, catalog: { id: c.catalogId, revision: c.revision }, skeleton: { profile: c.rig.profile, revision: c.skeletonRevision, restPose: c.rig.restPose }, selection,
    resources: ids.map(assetId => { const r = c.resources.find(r => r.assetId === assetId)!; return { assetId, revision: r.revision, variants: ["standard", "low"].map(quality => { const v = appearanceVariant(r, quality, selection.body); return { quality, sha256: v.sha256 }; }) }; }),
    paletteColors: Object.fromEntries((["skin", "cloth", "hair"] as const).map(role => [role, c.palettes[role].find(p => p.id === selection[role === "hair" ? "hairColor" : role])!.color])) });
}
export function reconstructAppearance(c: AppearanceCatalog, value: unknown) {
  const definition = appearanceDefinitionSchema.parse(value), expected = serializeAppearance(c, definition.selection);
  ensure(JSON.stringify(definition) === JSON.stringify(expected), "Appearance definition requires its exact registered revisions, profile and palettes");
  return definition.selection;
}
