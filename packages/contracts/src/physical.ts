import { z } from "./configured-zod.js";

// Graphical reachability only. None of these values establish Serrian Tide rules.
export const PHYSICAL_VERSION = "0.0.1" as const;
export const PHYSICAL_LIMITS = { worldBytes: 65536, chunkBytes: 32768, chunks: 64, activeChunks: 49, navigationNodes: 6561 } as const;
const id = z.string().min(1).max(80).regex(/^[a-z][a-z0-9-]*$/);
const coordinate = z.number().min(-64).max(64);
export const physicalRectSchema = z.strictObject({ minX: coordinate, maxX: coordinate, minZ: coordinate, maxZ: coordinate }).refine(r => r.minX < r.maxX && r.minZ < r.maxZ, "Rectangle must have area");
const height = z.number().min(-8).max(8);
const surface = z.strictObject({ id, floorId: id, bounds: physicalRectSchema, kind: z.enum(["flat", "ramp", "stair"]), axis: z.enum(["x", "z"]), startY: height, endY: height }).refine(s => s.kind === "ramp" || s.startY === s.endY, "Only ramps may slope");
const barrier = z.strictObject({ id, bounds: physicalRectSchema, minY: height, maxY: height }).refine(b => b.minY < b.maxY, "Barrier needs height");
const door = z.strictObject({ id, barrier, openBarrier: barrier, interaction: z.strictObject({ x: coordinate, z: coordinate }), radiusM: z.number().min(1).max(3), initiallyOpen: z.literal(false) });
const floor = z.strictObject({ id, space: z.enum(["outdoor", "interior", "raised"]), bounds: physicalRectSchema, y: height });
export const physicalChunkSchema = z.strictObject({
  schemaVersion: z.literal(1), worldId: z.literal("serrian.physical.clearing"), revision: z.number().int().min(1).max(1000000),
  x: z.number().int().min(-4).max(3), z: z.number().int().min(-4).max(3),
  surfaces: z.array(surface).min(1).max(48), barriers: z.array(barrier).max(32), nonwalkable: z.array(z.strictObject({ id, bounds: physicalRectSchema })).max(16), doors: z.array(door).max(1), floors: z.array(floor).max(8),
}).superRefine((c, ctx) => {
  const ids = [...c.surfaces, ...c.barriers, ...c.nonwalkable, ...c.doors, ...c.floors].map(x => x.id);
  if (new Set(ids).size !== ids.length) ctx.addIssue({ code: "custom", message: "Duplicate physical identity" });
  if (c.surfaces.some(s => !c.floors.some(f => f.id === s.floorId))) ctx.addIssue({ code: "custom", message: "Unregistered support floor" });
});
export const physicalWorldSchema = z.strictObject({
  schemaVersion: z.literal(1), worldId: z.literal("serrian.physical.clearing"), revision: z.number().int().min(1).max(1000000),
  chunkSizeM: z.literal(16), demonstrationBounds: physicalRectSchema,
  chunks: z.array(z.strictObject({ x: z.number().int().min(-4).max(3), z: z.number().int().min(-4).max(3), revision: z.number().int().min(1).max(1000000), file: z.string().regex(/^physical-x[mp]\d-z[mp]\d-r\d+\.json$/), sha256: z.string().regex(/^[a-f0-9]{64}$/) })).length(64),
}).superRefine((w, ctx) => {
  if (new Set(w.chunks.map(c => `${c.x}:${c.z}`)).size !== 64 || new Set(w.chunks.map(c => c.file)).size !== 64) ctx.addIssue({ code: "custom", message: "Duplicate chunk ownership" });
  const b = w.demonstrationBounds;
  if (b.minX !== -32 || b.minZ !== -32 || b.maxX !== 32 || b.maxZ !== 32) ctx.addIssue({ code: "custom", message: "Reviewed demonstration limits required" });
});
export function validatePhysicalChunk(world: PhysicalWorld, chunk: PhysicalChunk, expected: PhysicalWorld["chunks"][number]) {
  const ref = world.chunks.find(c => c.file === expected.file);
  if (!ref || ref.x !== expected.x || ref.z !== expected.z || ref.revision !== expected.revision || ref.sha256 !== expected.sha256 || chunk.x !== ref.x || chunk.z !== ref.z || chunk.revision !== ref.revision || world.worldId !== chunk.worldId) throw new Error("Requested physical ownership/revision mismatch");
  const ground = chunk.surfaces.find(s => s.id === "ground");
  if (!ground || ground.kind !== "flat" || ground.startY !== 0 || ground.bounds.minX !== chunk.x * 16 || ground.bounds.maxX !== (chunk.x + 1) * 16 || ground.bounds.minZ !== chunk.z * 16 || ground.bounds.maxZ !== (chunk.z + 1) * 16) throw new Error("Missing exact chunk support");
  // This registered clearing profile has one ephemeral interaction state.
  // Additional doors/initial states require a reviewed profile and state model.
  if (chunk.x === 0 && chunk.z === -1) {
    if (chunk.doors.length !== 1 || chunk.doors[0]!.id !== "workshop-door") throw new Error("Missing registered workshop doorway");
  } else if (chunk.doors.length) throw new Error("Unsupported doorway ownership for this physical profile");
  return chunk;
}
export const physicalIntentSchema = z.strictObject({
  presentationVersion: z.literal(PHYSICAL_VERSION), sequence: z.number().int().min(0).max(1000000000),
  action: z.enum(["destination", "cancel", "door", "reload"]), destination: z.strictObject({ x: z.number().min(-32).max(32), z: z.number().min(-32).max(32) }).optional(),
}).refine(x => (x.action === "destination") === (x.destination !== undefined), "Only a destination request carries coordinates");
export const physicalMetricsSchema = z.strictObject({
  presentationVersion: z.literal(PHYSICAL_VERSION), authority: z.literal("local-presentation-only"), revision: z.number().int().min(1), worldHash: z.string().regex(/^[a-f0-9]{64}$/),
  valid: z.boolean(), activeChunks: z.number().int().min(0).max(49), cachedChunks: z.number().int().min(0).max(64), surfaces: z.number().int().min(0), barriers: z.number().int().min(0),
  collisionTests: z.number().int().min(0), collisionContacts: z.number().int().min(0), collisionLastUs: z.number().min(0), collisionPeakUs: z.number().min(0),
  floorId: z.string().max(80), supportY: z.number().min(-8).max(8), cameraY: z.number(), doorOpen: z.boolean(), interior: z.boolean(), interiorTransitions: z.number().int().min(0), roofVisible: z.boolean(),
  navigationState: z.enum(["idle", "traveling", "arrived", "unavailable", "cancelled"]), destination: z.array(z.number()).length(2).nullable(), path: z.array(z.array(z.number()).length(3)).max(256), remainingWaypoints: z.number().int().min(0).max(256), navigationExpanded: z.number().int().min(0).max(6561), navigationLastUs: z.number().min(0),
  adapterCreations: z.number().int().min(0), adapterDisposals: z.number().int().min(0), adapterNodes: z.number().int().min(0), interiorAdapterInstance: z.string().max(32), supportTriangles: z.number().int().min(0), nativePhysicsBodies: z.literal(0), sceneNodes: z.number().int().min(0), physicsFrameMs: z.number().min(0),
  directionalShadows: z.boolean(), localLights: z.number().int().min(0).max(1), shadowPolicy: z.enum(["directional-and-contact", "contact-only"]), sequence: z.number().int().min(-1),
});
export type PhysicalWorld = z.infer<typeof physicalWorldSchema>;
export type PhysicalChunk = z.infer<typeof physicalChunkSchema>;
export type PhysicalMetrics = z.infer<typeof physicalMetricsSchema>;
