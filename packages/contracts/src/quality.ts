import {z} from './configured-zod.js';

// Provisional presentation budgets. Physical data and game state are independent.
export const qualityProfileSchema=z.strictObject({
 id:z.enum(['standard','low']),revision:z.literal(1),environmentVariant:z.enum(['standard','low']),
 characterVariant:z.enum(['standard','low']),textureCacheBytes:z.number().int().positive().max(100663296),
 textureCacheEntries:z.number().int().min(16).max(32),shadowPolicy:z.enum(['directional-and-contact','contact-only']),
 animationHz:z.union([z.literal(30),z.literal(60)]),chunkRadius:z.literal(2),
 imageParallelism:z.number().int().min(1).max(4),requestReadBytes:z.literal(1048576),
});
export const QUALITY_PROFILES={
 standard:qualityProfileSchema.parse({id:'standard',revision:1,environmentVariant:'standard',characterVariant:'standard',textureCacheBytes:100663296,textureCacheEntries:32,shadowPolicy:'directional-and-contact',animationHz:60,chunkRadius:2,imageParallelism:4,requestReadBytes:1048576}),
 low:qualityProfileSchema.parse({id:'low',revision:1,environmentVariant:'low',characterVariant:'low',textureCacheBytes:33554432,textureCacheEntries:24,shadowPolicy:'contact-only',animationHz:30,chunkRadius:2,imageParallelism:4,requestReadBytes:1048576}),
} as const;
export type QualityProfile=z.infer<typeof qualityProfileSchema>;
