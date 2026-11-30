import assert from "node:assert/strict";
import { test } from "node:test";
import { mkdtemp, mkdir, readFile, writeFile, rm } from "node:fs/promises";
import { resolve, join } from "node:path";
import { createHash } from "node:crypto";
import { physicalWorldSchema, physicalChunkSchema, validatePhysicalChunk, hostMessageSchema, BRIDGE_VERSION, PHYSICAL_VERSION } from "@serrian/contracts";
import { readPhysicalWorld, readPhysicalChunk } from "../apps/server/src/physical.js";

test("independent physical index validates all signed ground ownership, supports, doors and floors", async()=>{
  const world=await readPhysicalWorld();let ramps=0,stairs=0,doors=0;
  for(const ref of world.chunks){const {chunk}=await readPhysicalChunk(ref.file);assert.equal(chunk.x,ref.x);assert.equal(chunk.z,ref.z);ramps+=chunk.surfaces.filter(s=>s.kind==="ramp").length;stairs+=chunk.surfaces.filter(s=>s.kind==="stair").length;doors+=chunk.doors.length;}
  assert.equal(ramps,1);assert.equal(stairs,7);assert.equal(doors,1);
  assert(!JSON.stringify(world).includes("artwork"));assert(!JSON.stringify(world).includes(".png"));
});
test("physical contracts reject authority fields, unknown versions, duplicate ownership and invalid support", async()=>{
  const world=await readPhysicalWorld(),ref=world.chunks.find(c=>c.x===0&&c.z===0)!,{chunk}=await readPhysicalChunk(ref.file);
  for(const value of [{...world,schemaVersion:2},{...world,chunks:Array(64).fill(ref)},{...world,collisionFromArtwork:true},{...world,demonstrationBounds:{minX:0,maxX:32,minZ:0,maxZ:32}}])assert(!physicalWorldSchema.safeParse(value).success);
  for(const value of [{...chunk,script:"execute"},{...chunk,surfaces:[...chunk.surfaces,chunk.surfaces[0]]},{...chunk,barriers:[{id:"bad",bounds:{minX:0,maxX:1,minZ:0,maxZ:1},minY:2,maxY:1}]}])assert(!physicalChunkSchema.safeParse(value).success);
  const moved=structuredClone(chunk);moved.surfaces[0]!.bounds.minX=-1;assert.throws(()=>validatePhysicalChunk(world,moved,ref),/support/);
  assert.throws(()=>validatePhysicalChunk(world,{...chunk,revision:2},ref),/revision/);
  assert.throws(()=>validatePhysicalChunk(world,chunk,world.chunks.find(c=>c.x===1&&c.z===0)!),/ownership/);
});
test("only bounded presentation intentions pass; destination availability never confers game authority",()=>{
  const message={type:"host.physical",bridgeVersion:BRIDGE_VERSION,instanceId:"c1ad5a36-5d09-4561-b99b-324882589a31",presentationVersion:PHYSICAL_VERSION,sequence:1,action:"destination",destination:{x:6,z:-7}};
  assert(hostMessageSchema.safeParse(message).success);
  for(const value of [{...message,authority:"GOD"},{...message,movementAllowance:100},{...message,action:"teleport"},{...message,destination:{x:100,z:0}},{...message,action:"door"},{...message,presentationVersion:"99.0.0"}])assert(!hostMessageSchema.safeParse(value).success);
});
test("the bounded clearing profile rejects unsupported or missing doorway state",async()=>{
  const world=await readPhysicalWorld(),owner=world.chunks.find(c=>c.x===0&&c.z===-1)!,{chunk}=await readPhysicalChunk(owner.file);
  assert(!physicalChunkSchema.safeParse({...chunk,doors:[...chunk.doors,...chunk.doors]}).success);
  assert(!physicalChunkSchema.safeParse({...chunk,doors:[{...chunk.doors[0],initiallyOpen:true}]}).success);
  assert.throws(()=>validatePhysicalChunk(world,{...chunk,doors:[]},owner),/doorway/);
  const otherRef=world.chunks.find(c=>c.x===0&&c.z===0)!,other=(await readPhysicalChunk(otherRef.file)).chunk;
  assert.throws(()=>validatePhysicalChunk(world,{...other,doors:chunk.doors},otherRef),/ownership/);
});
test("server refuses changed bytes, unregistered paths and mismatched physical revisions",async()=>{
  const temp=await mkdtemp(resolve(".local/physical-unit-")),scene=join(temp,"scenes/physical");
  try{
    await mkdir(scene,{recursive:true});const world=await readPhysicalWorld(),ref=world.chunks[0]!,source=await readFile("assets/scenes/physical/"+ref.file);await writeFile(join(scene,"world.json"),JSON.stringify(world));await writeFile(join(scene,ref.file),source);await readPhysicalChunk(ref.file,temp);
    await assert.rejects(readPhysicalChunk("../world.json",temp),/Unregistered/);
    await writeFile(join(scene,ref.file),Buffer.concat([source,Buffer.from(" ")]));await assert.rejects(readPhysicalChunk(ref.file,temp),/hash/);
    await writeFile(join(scene,ref.file),source);const alias=structuredClone(world),wrong=alias.chunks[1]!;wrong.sha256=createHash("sha256").update(source).digest("hex");await writeFile(join(scene,wrong.file),source);await writeFile(join(scene,"world.json"),JSON.stringify(alias));await assert.rejects(readPhysicalChunk(wrong.file,temp),/ownership/);
    const changed=JSON.parse(source.toString());changed.revision=2;const bytes=Buffer.from(JSON.stringify(changed));ref.sha256=createHash("sha256").update(bytes).digest("hex");await writeFile(join(scene,"world.json"),JSON.stringify(world));await writeFile(join(scene,ref.file),bytes);await assert.rejects(readPhysicalChunk(ref.file,temp),/revision/);
  }finally{const root=resolve(".local");assert(temp.startsWith(root+"\\")||temp.startsWith(root+"/"));await rm(temp,{recursive:true,force:true});}
});
