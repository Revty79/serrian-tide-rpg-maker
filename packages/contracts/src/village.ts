import { z } from "./configured-zod.js";
import { environmentAssetSchema, environmentWorldSchema, environmentChunkSchema, validateEnvironmentWorld, validateEnvironmentChunk } from "./environment.js";

export const VILLAGE_VERSION = "0.0.1" as const;
export const VILLAGE_LIMITS = { catalogBytes: 327680, worldBytes: 131072, chunkBytes: 65536, activeChunks: 49, cachedChunks: 64, actors: 4 } as const;
const id=z.string().min(1).max(100).regex(/^[a-z][a-z0-9-]*$/), revision=z.number().int().min(1).max(1000000), metre=z.number().min(-1000000).max(1000000), height=z.number().min(-32).max(32);
export const villageRectSchema=z.strictObject({minX:metre,maxX:metre,minZ:metre,maxZ:metre}).refine(r=>r.minX<r.maxX&&r.minZ<r.maxZ,"Rectangle must have area");
const point=z.strictObject({x:metre,z:metre});
const position=point.extend({y:height});
const villageLicense=z.strictObject({recordId:z.literal("VILLAGE-001"),status:z.literal("project-unlicensed-test-only"),provenance:z.literal("ai-generated-original-test-art"),promptRecord:z.literal("assets/source/village-art-prompts.md")});
const villageOnlyAssetSchema=z.strictObject({...environmentAssetSchema.shape,license:villageLicense}).superRefine((a,ctx)=>{
 const issue=(message:string)=>ctx.addIssue({code:"custom",message});
 if(new Set(a.variants.map(v=>v.quality)).size!==2)issue("Both quality variants required");
 if(a.variants.some(v=>Math.abs(v.image.width/v.image.height-a.source.image.width/a.source.image.height)>.01||Math.max(v.image.width,v.image.height)>Math.max(a.source.image.width,a.source.image.height)))issue("Preserve source aspect without upscaling");
 if(a.variants.some(v=>v.quality==="low"&&Math.max(v.image.width,v.image.height)>512))issue("Reduced image exceeds bounds");
 if(a.renderingType!=="cutout"||a.physical.height<=0||a.transparency==="opaque"||a.footprint.width>a.physical.width||a.footprint.depth>a.physical.depth)issue("Registered village cutout placement required");
});
export const villageAssetSchema=z.union([environmentAssetSchema,villageOnlyAssetSchema]);
export const villageCatalogSchema=z.strictObject({schemaVersion:z.literal(1),catalogId:z.literal("serrian.village.art"),revision,assets:z.array(villageAssetSchema).min(4).max(64)}).superRefine((c,ctx)=>{
  const files=c.assets.flatMap(a=>[a.source.file,...a.variants.map(v=>v.file)]);
  if(new Set(c.assets.map(a=>`${a.assetId}@${a.revision}`)).size!==c.assets.length||new Set(files).size!==files.length)ctx.addIssue({code:"custom",message:"Duplicate village art registration"});
});
export const villageProvenanceSchema=z.strictObject({recordId:z.literal("VILLAGE-001"),sourceTool:z.literal("OpenAI imagegen built-in"),promptRecord:z.literal("assets/source/village-art-prompts.md"),rightsStatus:z.literal("project-unlicensed-test-only"),preparation:z.literal("sharp-0.35.6-lanczos3-png-standard896-low384"),artifacts:z.array(z.strictObject({file:z.string().regex(/^[a-z0-9-]+\.png$/),sha256:z.string().regex(/^[a-f0-9]{64}$/)})).length(9)}).refine(p=>new Set(p.artifacts.map(a=>a.file)).size===9,"Unique provenance artifacts required");
export const villageEnvironmentWorldSchema=environmentWorldSchema.safeExtend({roads:z.array(z.strictObject({a:z.strictObject({x:metre,z:metre}),b:z.strictObject({x:metre,z:metre}),width:z.number().min(1).max(6),surface:z.enum(["stone","dirt"])})).min(1).max(24)}).refine(w=>w.worldId==="serrian.village.demo"&&w.catalogId==="serrian.village.art"&&w.chunkSizeM===16,"Registered village profile required");
export const villageEnvironmentChunkSchema=environmentChunkSchema;
const surface=z.strictObject({id,floorId:id,bounds:villageRectSchema,kind:z.enum(["flat","ramp","stair"]),axis:z.enum(["x","z"]),startY:height,endY:height}).refine(s=>s.kind==="ramp"||s.startY===s.endY,"Only ramps slope");
const barrier=z.strictObject({id,bounds:villageRectSchema,minY:height,maxY:height}).refine(b=>b.minY<b.maxY,"Barrier height required");
const door=z.strictObject({id,structureId:id,barrier,openBarrier:barrier,interaction:point,radiusM:z.number().min(1).max(3),initiallyOpen:z.literal(false)});
const floor=z.strictObject({id,space:z.enum(["outdoor","interior","raised"]),bounds:villageRectSchema,y:height});
const furniture=z.strictObject({id,kind:z.enum(["table","chair","counter","shelf","bed","crate","barrel","fence"]),position,size:z.strictObject({x:z.number().positive().max(10),y:z.number().positive().max(5),z:z.number().positive().max(10)}),yaw:z.union([z.literal(0),z.literal(90)]),color:z.string().regex(/^#[a-f0-9]{6}$/),floorId:id});
export const villagePhysicalChunkSchema=z.strictObject({schemaVersion:z.literal(2),worldId:z.literal("serrian.village.demo"),revision,x:z.number().int().min(-1000000).max(1000000),z:z.number().int().min(-1000000).max(1000000),surfaces:z.array(surface).min(1).max(64),barriers:z.array(barrier).max(64),nonwalkable:z.array(z.strictObject({id,bounds:villageRectSchema})).max(16),doors:z.array(door).max(4),floors:z.array(floor).min(1).max(16),furniture:z.array(furniture).max(32)}).superRefine((c,ctx)=>{
  const ids=[...c.surfaces,...c.barriers,...c.nonwalkable,...c.doors,...c.floors,...c.furniture].map(x=>x.id);
  if(new Set(ids).size!==ids.length||c.surfaces.some(s=>!c.floors.some(f=>f.id===s.floorId)))ctx.addIssue({code:"custom",message:"Duplicate identity or unregistered floor"});
});
const sha=z.string().regex(/^[a-f0-9]{64}$/);
const structure=z.strictObject({id,name:z.string().min(1).max(60),floorId:id,doorId:id,instanceId:z.string().min(1).max(180),bounds:villageRectSchema,doorstep:point});
const actor=z.strictObject({id,points:z.array(point).min(2).max(12),pauseSeconds:z.number().min(0).max(20),speedMps:z.number().min(.5).max(2),carry:z.literal("traveler-selection")});
export const villagePhysicalWorldSchema=z.strictObject({schemaVersion:z.literal(2),worldId:z.literal("serrian.village.demo"),revision,chunkSizeM:z.literal(16),demonstrationBounds:villageRectSchema,structures:z.array(structure).min(2).max(12),backgrounds:z.array(actor).max(3),chunks:z.array(z.strictObject({x:z.number().int(),z:z.number().int(),revision,file:z.string().max(96).regex(/^village-physical-x[mp]\d-z[mp]\d-r\d+\.json$/),sha256:sha})).min(1).max(256)}).superRefine((w,ctx)=>{
  if(new Set(w.chunks.map(c=>`${c.x}:${c.z}`)).size!==w.chunks.length||new Set(w.chunks.map(c=>c.file)).size!==w.chunks.length||new Set(w.structures.map(s=>s.id)).size!==w.structures.length||new Set(w.structures.map(s=>s.doorId)).size!==w.structures.length||new Set(w.backgrounds.map(a=>a.id)).size!==w.backgrounds.length)ctx.addIssue({code:"custom",message:"Duplicate village owner/identity"});
});
export const villageIntentSchema=z.strictObject({presentationVersion:z.literal(VILLAGE_VERSION),sequence:z.number().int().min(0).max(1000000000),action:z.enum(["destination","cancel","door","reload","backgrounds","animation-reference"]),destination:point.optional(),backgrounds:z.union([z.literal(0),z.literal(1),z.literal(3)]).optional(),legacy:z.boolean().optional()}).superRefine((m,ctx)=>{
  if((m.action==="destination")!==(m.destination!==undefined)||(m.action==="backgrounds")!==(m.backgrounds!==undefined)||(m.action==="animation-reference")!==(m.legacy!==undefined))ctx.addIssue({code:"custom",message:"Only the selected action carries its payload"});
});
export const villageMetricsSchema=z.strictObject({presentationVersion:z.literal(VILLAGE_VERSION),authority:z.literal("local-presentation-only"),valid:z.boolean(),worldHash:sha,worldRevision:revision,physicalChunks:z.number().int().min(0).max(49),physicalCache:z.number().int().min(0).max(64),adapterCreations:z.number().int().min(0),adapterDisposals:z.number().int().min(0),floorId:z.string().max(100),interiorId:z.string().max(100),interiorTransitions:z.number().int().min(0),doors:z.array(z.strictObject({id,open:z.boolean()})).max(12),navigationState:z.enum(["idle","traveling","arrived","unavailable","cancelled"]),destination:z.array(z.number()).length(2).nullable(),remainingWaypoints:z.number().int().min(0).max(256),navigationExpanded:z.number().int().min(0).max(6561),navigationLastUs:z.number().min(0),collisionLastUs:z.number().min(0),collisionPeakUs:z.number().min(0),supportTriangles:z.number().int().min(0),sceneNodes:z.number().int().min(0),nativePhysicsBodies:z.literal(0),shadowPolicy:z.enum(["directional-and-contact","contact-only"]),actors:z.number().int().min(1).max(4),actorSkeletons:z.number().int().min(1).max(4),actorPlayers:z.number().int().min(1).max(4),actorCreations:z.number().int().min(0),actorDisposals:z.number().int().min(0),backgroundPositions:z.array(z.strictObject({id,position:z.array(z.number()).length(3),gait:z.string().max(20)})).max(3),animationReference:z.enum(["legacy","natural"]),animationReady:z.boolean(),animationState:z.string().max(80),carry:z.enum(["unarmed","sword","shield","sword-shield","staff","staff-shield"]),animationCpuUs:z.number().min(0),physicalLoadMs:z.number().min(0),sequence:z.number().int().min(-1)});
export type VillageCatalog=z.infer<typeof villageCatalogSchema>;
export type VillagePhysicalWorld=z.infer<typeof villagePhysicalWorldSchema>;
export type VillagePhysicalChunk=z.infer<typeof villagePhysicalChunkSchema>;
export type VillageMetrics=z.infer<typeof villageMetricsSchema>;
export function validateVillageEnvironmentWorld(c:VillageCatalog,w:z.infer<typeof villageEnvironmentWorldSchema>){return validateEnvironmentWorld(c,w);}
export function validateVillageEnvironmentChunk(c:VillageCatalog,w:z.infer<typeof villageEnvironmentWorldSchema>,chunk:z.infer<typeof villageEnvironmentChunkSchema>,expectedFile:string){const ref=w.chunks.find(r=>r.file===expectedFile);if(!ref||ref.x!==chunk.x||ref.z!==chunk.z||ref.revision!==chunk.revision)throw Error("Requested graphical owner mismatch");return validateEnvironmentChunk(c,w,chunk);}
export function validateVillagePhysicalChunk(w:VillagePhysicalWorld,c:VillagePhysicalChunk,file:string){
  const ref=w.chunks.find(r=>r.file===file);if(!ref||c.worldId!==w.worldId||c.x!==ref.x||c.z!==ref.z||c.revision!==ref.revision)throw Error("Requested physical owner mismatch");
  const ground=c.surfaces.find(s=>s.id==="ground");if(!ground||ground.kind!=="flat"||ground.startY!==0||ground.bounds.minX!==c.x*16||ground.bounds.maxX!==(c.x+1)*16||ground.bounds.minZ!==c.z*16||ground.bounds.maxZ!==(c.z+1)*16)throw Error("Missing exact support owner");
  for(const d of c.doors){const s=w.structures.find(s=>s.id===d.structureId&&s.doorId===d.id);if(!s||Math.floor(d.interaction.x/16)!==c.x||Math.floor(d.interaction.z/16)!==c.z)throw Error("Unregistered doorway owner");}
  return c;
}
