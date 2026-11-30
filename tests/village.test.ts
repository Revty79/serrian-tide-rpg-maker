import test from'node:test';import assert from'node:assert/strict';import{readFile,mkdtemp,mkdir,copyFile,writeFile,rm}from'node:fs/promises';import{resolve,join}from'node:path';import{tmpdir}from'node:os';import{createHash,randomUUID}from'node:crypto';
import{villageIntentSchema,villagePhysicalWorldSchema,villagePhysicalChunkSchema,validateVillagePhysicalChunk,villageCatalogSchema,villageProvenanceSchema,animationManifestSchema,animationPackageSchema,hostMessageSchema,BRIDGE_VERSION}from'@serrian/contracts';
import{readVillageCatalog,readVillageWorld,readVillageChunk,readVillageArtwork,readVillagePhysicalWorld,readVillagePhysicalChunk}from'../apps/server/src/village.js';
import{readAnimationManifest,readAnimationPackage}from'../apps/server/src/animation.js';

test('village scene registrations serve exact physical/graphical owners and reused/new art',async()=>{
 const c=await readVillageCatalog(),w=await readVillageWorld(),p=await readVillagePhysicalWorld();assert.equal(c.assets.length,16);assert.equal(w.chunks.length,64);assert.equal(p.structures.length,3);assert.equal(p.backgrounds.length,3);
 for(const s of p.structures){const r=p.chunks.find(r=>Math.floor(s.doorstep.x/16)===r.x&&Math.floor(s.doorstep.z/16)===r.z)!;const v=await readVillagePhysicalChunk(r.file);assert(v.chunk.doors.some(d=>d.id===s.doorId));assert(v.chunk.floors.some(f=>f.id===s.floorId));}
 const r=w.chunks.find(c=>c.x===-1&&c.z===-1)!;assert.equal((await readVillageChunk(r.file)).chunk.worldId,w.worldId);
 for(const file of['tavern-r1-low.png','grass-r1-low.png'])assert((await readVillageArtwork(file)).length>33);
 await assert.rejects(readVillageChunk('world.json'));await assert.rejects(readVillageArtwork('../tavern-r1.png'));await assert.rejects(readVillagePhysicalChunk('village-physical-xp9-zp9-r1.json'));
});
test('village commands reject authority-bearing/ambiguous payloads, excess actors and stale protocol',()=>{
 const base={presentationVersion:'0.0.1',sequence:1,action:'destination',destination:{x:-12,z:-2.7}};
 assert(villageIntentSchema.safeParse(base).success);assert(!villageIntentSchema.safeParse({...base,authority:'GOD'}).success);assert(!villageIntentSchema.safeParse({...base,backgrounds:3}).success);assert(!villageIntentSchema.safeParse({presentationVersion:'0.0.1',sequence:1,action:'backgrounds',backgrounds:4}).success);
 assert(!hostMessageSchema.safeParse({...base,type:'host.village',bridgeVersion:'0.0.5',instanceId:randomUUID()}).success);assert(hostMessageSchema.safeParse({...base,type:'host.village',bridgeVersion:BRIDGE_VERSION,instanceId:randomUUID()}).success);
});
test('physical hash does not grant another owner and multiple doorway identities remain registered',async()=>{
 const w=await readVillagePhysicalWorld(),r=w.chunks.find(r=>r.x===0&&r.z===0)!,c=(await readVillagePhysicalChunk(r.file)).chunk;
 const other=w.chunks.find(r=>r.x===1&&r.z===1)!;const fake=villagePhysicalWorldSchema.parse({...w,chunks:w.chunks.map(ref=>ref===other?{...ref,sha256:r.sha256}:ref)});assert.throws(()=>validateVillagePhysicalChunk(fake,c,other.file));
 const forged=villagePhysicalChunkSchema.parse({...c,doors:[{id:'unregistered-door',structureId:'absent',barrier:{id:'closed',bounds:{minX:1,maxX:2,minZ:1,maxZ:2},minY:0,maxY:2},openBarrier:{id:'open',bounds:{minX:2,maxX:3,minZ:1,maxZ:2},minY:0,maxY:2},interaction:{x:1,z:1},radiusM:2,initiallyOpen:false}]});assert.throws(()=>validateVillagePhysicalChunk(w,forged,r.file));
});
test('village licensing and catalog are strict independent records',async()=>{
 const c=await readVillageCatalog();assert(villageCatalogSchema.safeParse(c).success);const a=c.assets.find(a=>a.license.recordId==='VILLAGE-001')!;assert(!villageCatalogSchema.safeParse({...c,assets:[...c.assets,a]}).success);assert(!villageCatalogSchema.safeParse({...c,assets:c.assets.map(x=>x===a?{...x,license:{...x.license,status:'unclear'}}:x)}).success);
 const p=JSON.parse(await readFile('assets/licenses/village-provenance.json','utf8'));assert(villageProvenanceSchema.safeParse(p).success);assert(!villageProvenanceSchema.safeParse({...p,artifacts:[...p.artifacts.slice(1),p.artifacts[1]]}).success);
});
test('animation package is exact registered rest/track data and rejects wrong rig or authority',async()=>{
 const m=await readAnimationManifest(),r=await readAnimationPackage(m.package.file);assert.equal(r.animation.rig.length,53);assert.equal(r.animation.clips.length,3);assert.equal(createHash('sha256').update(r.bytes).digest('hex'),m.package.sha256);
 assert(!animationManifestSchema.safeParse({...m,package:{...m.package,file:'../outside.json'}}).success);assert(!animationPackageSchema.safeParse({...r.animation,authority:'GOD'}).success);assert(!animationPackageSchema.safeParse({...r.animation,rig:r.animation.rig.slice(1)}).success);
 const clip=r.animation.clips[0]!;assert(!animationPackageSchema.safeParse({...r.animation,clips:[{...clip,times:[1,0]},...r.animation.clips.slice(1)]}).success);await assert.rejects(readAnimationPackage('not-registered.json'));
});
test('animation corruption fails before runtime import without modifying registered content',async()=>{
 const temp=await mkdtemp(join(tmpdir(),'serrian-v006-animation-'));try{
  await mkdir(join(temp,'manifests'),{recursive:true});await mkdir(join(temp,'runtime/animation'),{recursive:true});await copyFile('assets/manifests/animation.json',join(temp,'manifests/animation.json'));const m=await readAnimationManifest();await writeFile(join(temp,'runtime/animation',m.package.file),'{}');await assert.rejects(readAnimationPackage(m.package.file,temp),/hash\/byte mismatch/);
 }finally{const absolute=resolve(temp);assert(absolute.startsWith(resolve(tmpdir())+'\\')||absolute.startsWith(resolve(tmpdir())+'/'));await rm(absolute,{recursive:true,force:true});}
});
