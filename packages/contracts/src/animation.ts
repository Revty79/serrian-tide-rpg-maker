import { z } from "./configured-zod.js";

export const ANIMATION_LIMITS = { manifestBytes: 16384, packageBytes: 2 * 1024 * 1024, bones: 53, samplesPerClip: 241 } as const;
const sha = z.string().regex(/^[a-f0-9]{64}$/);
const vec3 = z.tuple([z.number().finite().min(-3).max(3), z.number().finite().min(-3).max(3), z.number().finite().min(-3).max(3)]);
const quat = z.tuple([z.number().finite().min(-1.001).max(1.001), z.number().finite().min(-1.001).max(1.001), z.number().finite().min(-1.001).max(1.001), z.number().finite().min(-1.001).max(1.001)]).refine(v => Math.abs(v.reduce((n, x) => n + x * x, 0) - 1) < .005, "Unit quaternion required");
const name = z.string().min(1).max(40).regex(/^[A-Za-z][A-Za-z0-9_]*$/);
const interval = z.tuple([z.number().min(0).max(1), z.number().min(0).max(1)]).refine(v => v[0] <= v[1], "Ordered contact interval required");
const rigBone = z.strictObject({ name, parent: name.nullable(), translation: vec3, rotation: quat, scale: z.tuple([z.number().min(.999).max(1.001), z.number().min(.999).max(1.001), z.number().min(.999).max(1.001)]) });
const rotations = z.strictObject({ bone: name, values: z.array(quat).min(1).max(ANIMATION_LIMITS.samplesPerClip) });
const clip = z.strictObject({
  state: z.enum(["idle", "walk", "run"]), sourceClip: z.enum(["Idle_Loop", "Walk_Loop", "Jog_Fwd_Loop"]), durationSeconds: z.number().min(.25).max(8), nominalSpeedMps: z.number().min(0).max(8), strideMetres: z.number().min(0).max(12),
  times: z.array(z.number().finite().min(0).max(8)).min(2).max(ANIMATION_LIMITS.samplesPerClip), rotations: z.array(rotations).length(53), pelvisTranslations: z.array(vec3).min(2).max(ANIMATION_LIMITS.samplesPerClip), contacts: z.strictObject({ left: z.array(interval).max(4), right: z.array(interval).max(4) }),
}).superRefine((c, ctx) => {
  if (c.times[0] !== 0 || Math.abs(c.times[c.times.length - 1]! - c.durationSeconds) > .00001 || c.times.some((t, i) => i > 0 && t <= c.times[i - 1]!)) ctx.addIssue({ code: "custom", message: "Monotonic bounded clip times required" });
  if (new Set(c.rotations.map(t => t.bone)).size !== 53 || c.rotations.some(t => t.values.length !== 1 && t.values.length !== c.times.length) || c.pelvisTranslations.length !== c.times.length) ctx.addIssue({ code: "custom", message: "Complete consistent animation tracks required" });
  if ((c.state === "idle") !== (c.nominalSpeedMps === 0 && c.strideMetres === 0) || c.state !== "idle" && (c.nominalSpeedMps < .2 || Math.abs(c.nominalSpeedMps * c.durationSeconds - c.strideMetres) > .001)) ctx.addIssue({ code: "custom", message: "Consistent presentation cadence required" });
});
export const animationPackageSchema = z.strictObject({
  schemaVersion: z.literal(1), packageId: z.literal("serrian.animation.village"), revision: z.number().int().min(1).max(1000000), rigProfile: z.literal("serrian.humanoid.mh-game.v1"), restPose: z.literal("makehuman-a-v1"), rootMotion: z.literal("in-place"), coordinateSystem: z.literal("gltf-local-absolute"), sampleRate: z.literal(30), rigRestSha256: sha,
  rig: z.array(rigBone).length(53), clips: z.array(clip).length(3),
  carryPoses: z.array(z.strictObject({ id: z.enum(["sword-shield", "staff"]), sourceClip: z.enum(["Sword_Idle", "Idle_Torch_Loop"]), rotations: z.array(z.strictObject({ bone: name, value: quat })).min(1).max(40) })).length(2),
}).superRefine((p, ctx) => {
  const names = new Set(p.rig.map(b => b.name));
  if (names.size !== 53 || p.rig[0]!.name !== "Root" || p.rig[0]!.parent !== null || !names.has("pelvis") || p.rig.some((b, i) => i > 0 && (b.parent === null || !p.rig.slice(0, i).some(x => x.name === b.parent)))) ctx.addIssue({ code: "custom", message: "Exact topological humanoid hierarchy required" });
  if (new Set(p.clips.map(c => c.state)).size !== 3 || p.clips.some(c => c.rotations.some(t => !names.has(t.bone)))) ctx.addIssue({ code: "custom", message: "All three movement states must target the registered rig" });
  if (new Set(p.carryPoses.map(c => c.id)).size !== 2 || p.carryPoses.some(c => new Set(c.rotations.map(t => t.bone)).size !== c.rotations.length || c.rotations.some(t => !names.has(t.bone) || /^(Root|pelvis|thigh_|calf_|foot_|ball_)/.test(t.bone)))) ctx.addIssue({ code: "custom", message: "Distinct bounded upper-body carry poses required" });
});
export const animationManifestSchema = z.strictObject({ schemaVersion: z.literal(1), catalogId: z.literal("serrian.animation.village"), revision: z.number().int().min(1).max(1000000), rigProfile: z.literal("serrian.humanoid.mh-game.v1"), package: z.strictObject({ file: z.string().regex(/^village-motion-r[1-9]\d*\.json$/), revision: z.number().int().min(1).max(1000000), sha256: sha, bytes: z.number().int().min(1000).max(ANIMATION_LIMITS.packageBytes) }) });
export type AnimationPackage = z.infer<typeof animationPackageSchema>;
export type AnimationManifest = z.infer<typeof animationManifestSchema>;
