import test from'node:test';
import assert from'node:assert/strict';
import{readFile}from'node:fs/promises';
import{QUALITY_PROFILES,qualityProfileSchema,villageIntentSchema}from'@serrian/contracts';
import{readVillageWorld,readVillagePhysicalWorld,readVillageChunk,readVillagePhysicalChunk}from'../apps/server/src/village.js';

test('expanded fixture reuses exact original owners and adds registered scoped support',async()=>{
 const old=await readVillageWorld(),expanded=await readVillageWorld(undefined,'consolidation'),physical=await readVillagePhysicalWorld(undefined,'consolidation');
 assert.equal(expanded.chunks.length,256);assert.equal(physical.chunks.length,256);assert.equal(physical.backgrounds.length,23);
 for(const ref of old.chunks){assert.equal(expanded.chunks.find(c=>c.chunkId===ref.chunkId)!.sha256,ref.sha256);}
 for(const [x,z]of[[-8,-8],[7,7],[-1,0]]){
  const graphical=expanded.chunks.find(c=>c.x===x&&c.z===z)!,support=physical.chunks.find(c=>c.x===x&&c.z===z)!;
  assert.equal((await readVillageChunk(graphical.file,undefined,'consolidation')).chunk.x,x);
  assert.equal((await readVillagePhysicalChunk(support.file,undefined,'consolidation')).chunk.z,z);
 }
 await assert.rejects(readVillageChunk('../world.json',undefined,'consolidation'));
 await assert.rejects(readVillagePhysicalChunk(physical.chunks.find(c=>c.x===7&&c.z===7)!.file));
 assert.deepEqual(physical.structures,(await readVillagePhysicalWorld()).structures);
});
test('provisional quality profiles cannot carry physical or authoritative state',()=>{
 assert(QUALITY_PROFILES.low.textureCacheBytes<QUALITY_PROFILES.standard.textureCacheBytes);
 assert.equal(QUALITY_PROFILES.low.chunkRadius,QUALITY_PROFILES.standard.chunkRadius);
 assert.equal(QUALITY_PROFILES.low.animationHz,30);
 for(const extra of[{collisionRadius:.1},{speedMps:999},{authority:'GOD'},{textureCacheBytes:1e12},{imageParallelism:500}])assert.equal(qualityProfileSchema.safeParse({...QUALITY_PROFILES.low,...extra}).success,false);
});
test('stress counts and animation comparison remain bounded presentation intents',()=>{
 for(const n of[0,1,3,7,11,12,23])assert(villageIntentSchema.safeParse({presentationVersion:'0.0.1',sequence:1,action:'backgrounds',backgrounds:n}).success);
 for(const n of[-1,2,24,Infinity])assert.equal(villageIntentSchema.safeParse({presentationVersion:'0.0.1',sequence:1,action:'backgrounds',backgrounds:n}).success,false);
 assert(villageIntentSchema.safeParse({presentationVersion:'0.0.1',sequence:1,action:'animation-refinement',refinement:false}).success);
 assert.equal(villageIntentSchema.safeParse({presentationVersion:'0.0.1',sequence:1,action:'door',refinement:false}).success,false);
});
test('the expanded scene and original village keep independent finite demonstration bounds',async()=>{
 const a=JSON.parse(await readFile('assets/scenes/village/physical-world.json','utf8')),b=await readVillagePhysicalWorld(undefined,'consolidation');
 assert.equal(a.demonstrationBounds.maxX,47.5);assert.equal(b.demonstrationBounds.maxX,119.5);
 assert(b.backgrounds.every(a=>a.points.every(p=>p.x>=-6&&p.x<=6&&p.z>=3&&p.z<=11)));
});
