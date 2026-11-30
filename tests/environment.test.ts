import assert from "node:assert/strict";
import { test } from "node:test";
import { readFile, writeFile, mkdir, mkdtemp, rm } from "node:fs/promises";
import { resolve, join, sep } from "node:path";
import { environmentAssetSchema, environmentCatalogSchema, environmentWorldSchema, environmentChunkSchema, validateEnvironmentChunk, validateEnvironmentWorld, environmentChunkRadius, hostMessageSchema, BRIDGE_VERSION } from "@serrian/contracts";
import { boundedAssetFile, readEnvironmentCatalog, readEnvironmentWorld, readEnvironmentChunk, readEnvironmentArtwork, validateEnvironmentPng } from "../apps/server/src/environment.js";

test("registered environment source/quality PNGs and independently hashed chunks validate", async () => {
  const catalog=await readEnvironmentCatalog();
  assert.equal(catalog.assets.length,13);
  const categories=new Set(catalog.assets.map(a=>a.category));
  for(const name of ["ground","terrain-detail","tree","vegetation","natural","building","decoration"]) assert(categories.has(name as typeof catalog.assets[number]["category"]));
  for(const asset of catalog.assets) {
    for(const artifact of [asset.source,...asset.variants]) assert.equal((await readEnvironmentArtwork(artifact.file)).length,artifact.image.bytes);
    const low=asset.variants.find(v=>v.quality==="low")!,standard=asset.variants.find(v=>v.quality==="standard")!;
    assert(Math.max(low.image.width,low.image.height)<=384);
    assert(low.image.bytes<standard.image.bytes);
    assert(standard.image.bytes<asset.source.image.bytes);
  }
  const world=await readEnvironmentWorld();
  assert.equal(world.chunkSizeM,16);
  for(const ref of world.chunks) assert.equal((await readEnvironmentChunk(ref.file)).chunk.chunkId,ref.chunkId);
});

test("environment contracts refuse unbounded, executable and conflicting asset records", async () => {
  const catalog=await readEnvironmentCatalog();
  const asset=catalog.assets.find(a=>a.category==="building")!;
  for(const invalid of [
    {...asset,source:{...asset.source,file:"../private.png"}}, {...asset,format:"svg"}, {...asset,script:"run"},
    {...asset,physical:{...asset.physical,width:1000}}, {...asset,anchor:{u:2,v:1}},
    {...asset,permittedOrientations:[90]}, {...asset,license:{}}, {...asset,mechanicalBonus:10},
    {...asset,variants:[asset.variants[0],asset.variants[0]]},
    {...asset,footprint:{shape:"rectangle",width:40,depth:40}},
  ]) assert.equal(environmentAssetSchema.safeParse(invalid).success,false);
  assert.equal(environmentCatalogSchema.safeParse({...catalog,assets:[...catalog.assets,asset]}).success,false);
  const revision=structuredClone(asset);revision.revision=2;
  revision.source.file="new-source.png";revision.variants.forEach((v,i)=>v.file=`new-variant-${i}.png`);
  assert.equal(environmentCatalogSchema.safeParse({...catalog,assets:[...catalog.assets,revision]}).success,true);
  revision.anchor.v=.5;
  assert.equal(environmentCatalogSchema.safeParse({...catalog,assets:[...catalog.assets,revision]}).success,false);
});

test("world/chunk references and signed anchor ownership fail closed", async () => {
  const catalog=await readEnvironmentCatalog(),world=await readEnvironmentWorld();
  const ref=world.chunks.find(c=>c.x===-1&&c.z===0)!;
  const {chunk}=await readEnvironmentChunk(ref.file);
  assert(chunk.instances.length>0);
  const crossing=structuredClone(chunk);crossing.instances[0]!.position.x=.01;
  assert.throws(()=>validateEnvironmentChunk(catalog,world,crossing),/owner/);
  const unknown=structuredClone(chunk);unknown.instances[0]!.asset.assetId="unknown.asset";
  assert.throws(()=>validateEnvironmentChunk(catalog,world,unknown),/asset/);
  assert.equal(environmentChunkSchema.safeParse({...chunk,instances:[...chunk.instances,chunk.instances[0]]}).success,false);
  assert.equal(environmentChunkSchema.safeParse({...chunk,chunkId:"other"}).success,false);
  assert.equal(environmentWorldSchema.safeParse({...world,chunks:[...world.chunks,world.chunks[0]]}).success,false);
  const wrong=structuredClone(world);wrong.terrain.layers[0].assetId="unknown.terrain";
  assert.throws(()=>validateEnvironmentWorld(catalog,wrong),/terrain/);
  assert.deepEqual([environmentChunkRadius(8),environmentChunkRadius(16),environmentChunkRadius(32)],[3,2,1]);
});

test("image validation rejects corrupt bytes, wrong dimensions and unregistered access", async () => {
  const asset=(await readEnvironmentCatalog()).assets[0]!;
  const variant=asset.variants[0]!;
  const bytes=await readEnvironmentArtwork(variant.file);
  const corrupt=Buffer.from(bytes);corrupt[corrupt.length-1]=corrupt[corrupt.length-1]!^1;
  assert.throws(()=>validateEnvironmentPng(corrupt,variant),/hash/);
  assert.throws(()=>validateEnvironmentPng(bytes,{...variant,image:{...variant.image,width:3}}),/dimension/);
  await assert.rejects(readEnvironmentArtwork("../.env.local"));
  await assert.rejects(readEnvironmentChunk("unknown.json"));
});

test("filesystem bounds and absent/mismatched provenance are rejected before serving", async () => {
  const scratch=resolve(".local");await mkdir(scratch,{recursive:true});
  const directory=await mkdtemp(join(scratch,"environment-boundary-"));
  assert(directory.startsWith(scratch+sep));
  try {
    const root=join(directory,"assets");
    for(const path of ["manifests","licenses","source"]) await mkdir(join(root,path),{recursive:true});
    await writeFile(join(directory,"outside.png"),"outside");
    await assert.rejects(boundedAssetFile(root,"../outside.png",100),/escaped/);
    await writeFile(join(root,"large.json"),"x".repeat(100));
    await assert.rejects(boundedAssetFile(root,"large.json",50),/bound/);
    await writeFile(join(root,"manifests/environment.json"),await readFile("assets/manifests/environment.json"));
    await assert.rejects(readEnvironmentCatalog(root));
    await writeFile(join(root,"source/environment-art-prompts.md"),"fixture");
    await writeFile(join(root,"licenses/ENVIRONMENT-001.md"),"fixture");
    const provenance=JSON.parse(await readFile("assets/licenses/environment-provenance.json","utf8"));
    await writeFile(join(root,"licenses/environment-provenance.json"),JSON.stringify(provenance));
    assert.equal((await readEnvironmentCatalog(root)).assets.length,13);
    provenance.artifacts[0].sha256="0".repeat(64);
    await writeFile(join(root,"licenses/environment-provenance.json"),JSON.stringify(provenance));
    await assert.rejects(readEnvironmentCatalog(root),/provenance/);
  } finally {assert(directory.startsWith(scratch+sep));await rm(directory,{recursive:true,force:true});}
});

test("presentation navigation remains versioned, bounded and non-authoritative",()=>{
  const base={type:"host.navigate",bridgeVersion:BRIDGE_VERSION,instanceId:"67b180a2-4a83-4d78-a152-ac2a2b8caaaa",x:-16,z:32};
  assert.equal(hostMessageSchema.safeParse(base).success,true);
  for(const invalid of [{...base,x:Infinity},{...base,z:2000000},{...base,worldAdmin:true},{...base,bridgeVersion:"0.0.1"}]) assert.equal(hostMessageSchema.safeParse(invalid).success,false);
});
