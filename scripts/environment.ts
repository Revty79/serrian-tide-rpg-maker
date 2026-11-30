import { readFile, writeFile, mkdir, rename, rm } from "node:fs/promises";
import { randomUUID, createHash } from "node:crypto";
import { environmentAssetSchema, environmentCatalogSchema, environmentProvenanceSchema, environmentWorldSchema, environmentChunkSchema, validateEnvironmentChunk, type EnvironmentChunk, type EnvironmentWorld } from "@serrian/contracts";
import { readEnvironmentCatalog, readEnvironmentWorld, readEnvironmentChunk, readEnvironmentArtwork } from "../apps/server/src/environment.js";

const base = "assets/scenes/environment/";
const worldId = "serrian.environment.clearing";
const sha = (bytes: string | Buffer) => createHash("sha256").update(bytes).digest("hex");
async function atomic(path: string, value: unknown) {
  const temporary = path + "." + randomUUID() + ".tmp";
  try { await writeFile(temporary, JSON.stringify(value,null,2)+"\n", { flag: "wx" }); await rename(temporary,path); }
  finally { await rm(temporary, { force: true }); }
}
const command = process.argv[2];
if (command === "check") {
  const catalog = await readEnvironmentCatalog();
  const world = await readEnvironmentWorld();
  for (const asset of catalog.assets) for (const artifact of [asset.source,...asset.variants]) await readEnvironmentArtwork(artifact.file);
  for (const ref of world.chunks) await readEnvironmentChunk(ref.file);
  console.log(`Validated ${catalog.assets.length} assets/all source and quality PNGs, provenance, world and ${world.chunks.length} chunks. No database.`);
} else if (command === "register") {
  if (!process.argv[3]) throw new Error("Supply a prepared package JSON path");
  const asset = environmentAssetSchema.parse(JSON.parse(await readFile(process.argv[3],"utf8")));
  const catalog = await readEnvironmentCatalog();
  const candidate = environmentCatalogSchema.parse({ ...catalog, revision: catalog.revision+1, assets:[...catalog.assets,asset] });
  const provenance = environmentProvenanceSchema.parse(JSON.parse(await readFile("assets/licenses/environment-provenance.json","utf8")));
  const { boundedAssetFile, validateEnvironmentPng } = await import("../apps/server/src/environment.js");
  for (const artifact of [asset.source,...asset.variants]) {
    const bytes = await boundedAssetFile("assets","runtime/environment/"+artifact.file,8388608);
    validateEnvironmentPng(bytes,artifact);
    provenance.artifacts.push({file:artifact.file,sha256:artifact.sha256});
  }
  environmentProvenanceSchema.parse(provenance);
  await atomic("assets/licenses/environment-provenance.json",provenance);
  await atomic("assets/manifests/environment.json",candidate);
  console.log(`Registered ${asset.assetId}@${asset.revision}. Reference it in a new chunk revision and reload; no build/restart.`);
} else if (command === "scene") {
  if (!process.argv[3]) throw new Error("Supply a new chunk JSON definition");
  const chunk = environmentChunkSchema.parse(JSON.parse(await readFile(process.argv[3],"utf8")));
  const world = await readEnvironmentWorld();
  const catalog = await readEnvironmentCatalog();
  const previous = world.chunks.find(c=>c.chunkId===chunk.chunkId);
  if (previous && chunk.revision <= previous.revision) throw new Error("Chunk revisions are immutable; increment the revision");
  const bytes = JSON.stringify(chunk,null,2)+"\n";
  const file = `chunk-x${chunk.x<0?"m":"p"}${Math.abs(chunk.x)}-z${chunk.z<0?"m":"p"}${Math.abs(chunk.z)}-r${chunk.revision}.json`;
  const ref = {chunkId:chunk.chunkId,x:chunk.x,z:chunk.z,revision:chunk.revision,file,sha256:sha(bytes)};
  const candidate = environmentWorldSchema.parse({...world,revision:world.revision+1,chunks:[...world.chunks.filter(c=>c.chunkId!==chunk.chunkId),ref]});
  validateEnvironmentChunk(catalog,candidate,chunk);
  await writeFile(base+file,bytes,{flag:"wx"});
  await atomic(base+"world.json",candidate);
  console.log("Registered chunk revision and world index. Reload environment; existing world-space anchors are preserved.");
} else if (command === "demo") {
  const size = Number(process.argv[3]??16);
  if (![8,16,32].includes(size)) throw new Error("Candidate chunk sizes:8,16,32 metres");
  await mkdir(base,{recursive:true});
  const chunks = new Map<string,EnvironmentChunk>();
  const owner = (x:number,z:number) => {
    const cx=Math.floor(x/size),cz=Math.floor(z/size),key=`${cx}:${cz}`;
    if(!chunks.has(key)) chunks.set(key,{schemaVersion:1,worldId,chunkId:`${worldId}:${cx}:${cz}`,x:cx,z:cz,revision:1,instances:[],geometry:[]});
    return chunks.get(key)!;
  };
  for(let x=-64;x<64;x+=size) for(let z=-64;z<64;z+=size) owner(x,z);
  const add=(id:string,name:string,x:number,z:number,scale=1) => {const c=owner(x,z);c.instances.push({instanceId:c.chunkId+"/"+id,asset:{assetId:"serrian.environment."+name,revision:1},position:{x,y:name==="flowers"?.015:0,z},scale,yaw:0});};
  for(let x=-4;x<4;x++) for(let z=-4;z<4;z++) {
    const px=x*16+4+((x*7+z*11+100)%5),pz=z*16+8+((x*3+z*7+100)%4);
    if(Math.hypot(px,pz)<17) continue;
    add(`oak-${x+4}-${z+4}`,"oak",px,pz,.65+((x+z+10)%4)*.1);
    add(`bush-${x+4}-${z+4}`,"bush",px+3,pz+2,.7);
  }
  add("cottage","cottage",-5,-2);add("workshop","workshop",6,-4);
  add("oak-west","oak",-10.5,-6,.75);add("oak-east","oak",11,-6.5,.73);
  add("bush-west","bush",-8,2);add("bush-east","bush",10,-.5,.8);
  add("fern-near","fern",-9,7);add("fern-east","fern",12,7,.8);
  add("rock-near","boulder",-10.5,8,.8);add("log-near","fallen-log",10,10,.75);
  add("boundary-rock","boulder",15.8,3,.7);
  add("flowers-west","flowers",-7,3);add("flowers-east","flowers",7,1,.8);
  add("lantern","lantern",4.5,0,.9);
  for(const [id,x,y,z,sx,sy,sz,color] of [["plinth",0,.18,1,1.4,.36,1.4,"#8b9385"],["marker",0,.8,1,.35,1.2,.35,"#c1ac77"],["step",-5,.12,2,2,.24,.8,"#939c88"]] as const) { const c=owner(x,z);c.geometry.push({instanceId:c.chunkId+"/"+id,position:{x,y,z},size:{x:sx,y:sy,z:sz},color}); }
  const refs:EnvironmentWorld["chunks"]=[];
  for(const chunk of chunks.values()) {
    environmentChunkSchema.parse(chunk);
    const bytes=JSON.stringify(chunk,null,2)+"\n";
    const file=`demo-${size}-x${chunk.x<0?"m":"p"}${Math.abs(chunk.x)}-z${chunk.z<0?"m":"p"}${Math.abs(chunk.z)}-r1.json`;
    await writeFile(base+file,bytes);
    refs.push({chunkId:chunk.chunkId,x:chunk.x,z:chunk.z,revision:1,file,sha256:sha(bytes)});
  }
  const world=environmentWorldSchema.parse({schemaVersion:1,worldId,revision:1,catalogId:"serrian.environment.study",chunkSizeM:size,inspectionBounds:{minX:-32,maxX:32,minZ:-32,maxZ:32},inspectionInstanceId:owner(15.8,3).chunkId+"/boundary-rock",camera:{home:{x:0,z:-1},initialZoom:18},terrain:{layers:["grass","dirt","stone","sand"].map(name=>({assetId:"serrian.environment."+name,revision:1})),tileMetres:4,pathWidthMetres:3,plazaRadiusMetres:9,sandEdgeZ:17},chunks:refs});
  await atomic(base+"world.json",world);
  console.log(`Created bounded ${size}m study index: ${refs.length} independent chunks; runtime loads only its nearby neighborhood. Existing other-size study files are not loaded.`);
} else throw new Error("Usage: environment.ts check|register package.json|scene chunk.json|demo 8|16|32");
