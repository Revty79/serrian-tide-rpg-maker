import { mkdir, readFile, writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import { spawnSync } from "node:child_process";
import { physicalWorldSchema, physicalChunkSchema, validatePhysicalChunk, type PhysicalChunk } from "@serrian/contracts";

// Deliberate physical authoring recipe. Never infer dimensions from artwork.
const rect = (minX: number, maxX: number, minZ: number, maxZ: number) => ({ minX, maxX, minZ, maxZ });
const solid = (id: string, bounds: ReturnType<typeof rect>, maxY = 2) => ({ id, bounds, minY: 0, maxY });
const worldId = "serrian.physical.clearing" as const;
const chunks: PhysicalChunk[] = [];
for (let x = -4; x < 4; x++) for (let z = -4; z < 4; z++) {
  const bounds = rect(x * 16, (x + 1) * 16, z * 16, (z + 1) * 16);
  const c: PhysicalChunk = { schemaVersion: 1, worldId, revision: 1, x, z, surfaces: [{ id: "ground", floorId: "clearing", bounds, kind: "flat", axis: "x", startY: 0, endY: 0 }], barriers: [], doors: [], nonwalkable: [], floors: [{ id: "clearing", space: "outdoor", bounds, y: 0 }] };
  if (x === 0 && z === 0) c.barriers.push(solid("marker-plinth", rect(-.7,.7,.3,1.7)), solid("boundary-rock", rect(15.1,16.5,2.5,3.5),1.2), solid("fallen-log",rect(8.8,11.2,9.7,10.3),.7),solid("lantern-post",rect(4.35,4.65,-.15,.15),1.5));
  if (x === -1 && z === -1) c.barriers.push(solid("cottage",rect(-8.5,-1.5,-8,-2)),solid("west-oak-trunk",rect(-10.8,-10.2,-6.3,-5.7),3));
  if (x === 0 && z === -1) {
    c.floors.push({id:"workshop-floor",space:"interior",bounds:rect(3,9,-9,-4),y:.04});
    c.surfaces.push({id:"workshop-support",floorId:"workshop-floor",bounds:rect(3,9,-9,-3.8),kind:"flat",axis:"x",startY:.04,endY:.04});
    c.barriers.push(solid("workshop-west",rect(2.85,3.15,-9,-4),2.4),solid("workshop-east",rect(8.85,9.15,-9,-4),2.4),solid("workshop-north",rect(2.85,9.15,-9.15,-8.85),2.4),solid("workshop-front-left",rect(3,5.2,-4.15,-3.85),2.4),solid("workshop-front-right",rect(6.8,9,-4.15,-3.85),2.4),solid("east-oak-trunk",rect(10.7,11.3,-6.8,-6.2),3));
    c.doors.push({id:"workshop-door",barrier:solid("workshop-door-leaf",rect(5.2,6.8,-4.15,-3.85),2.1),openBarrier:solid("workshop-open-leaf",rect(5.1,5.4,-5.55,-3.95),2.1),interaction:{x:6,z:-4},radiusM:2.6,initiallyOpen:false});
  }
  if(x===-1&&z===0){
    c.barriers.push(solid("west-rock",rect(-11.2,-9.8,7.4,8.6),1.2));
    c.surfaces.push({id:"old-step",floorId:"clearing",bounds:rect(-6,-4,1.6,2.4),kind:"stair",axis:"x",startY:.24,endY:.24});
    c.floors.push({id:"terrace",space:"raised",bounds:rect(-6,-2,7,11),y:.96});
    c.surfaces.push({id:"terrace-support",floorId:"terrace",bounds:rect(-6,-2,7,11),kind:"flat",axis:"x",startY:.96,endY:.96},{id:"terrace-ramp",floorId:"terrace",bounds:rect(-10,-6,8,10),kind:"ramp",axis:"x",startY:0,endY:.96});
    for(let n=0;n<6;n++)c.surfaces.push({id:`terrace-stair-${n}`,floorId:"terrace",bounds:rect(-5.5,-3,13.5-n*.5,14-n*.5),kind:"stair",axis:"z",startY:(n+1)*.16,endY:(n+1)*.16});
  }
  chunks.push(physicalChunkSchema.parse(c));
}
const sign=(v:number)=>`${v<0?"m":"p"}${Math.abs(v)}`;
const artifacts=chunks.map(chunk=>{ const file=`physical-x${sign(chunk.x)}-z${sign(chunk.z)}-r1.json`;const bytes=JSON.stringify(chunk,null,2)+"\n";return{chunk,file,bytes,sha256:createHash("sha256").update(bytes).digest("hex")}; });
const world=physicalWorldSchema.parse({schemaVersion:1,worldId,revision:1,chunkSizeM:16,demonstrationBounds:rect(-32,32,-32,32),chunks:artifacts.map(({chunk,file,sha256})=>({x:chunk.x,z:chunk.z,revision:chunk.revision,file,sha256}))});
for(const {chunk,file} of artifacts)validatePhysicalChunk(world,chunk,world.chunks.find(c=>c.file===file)!);
const paths=[...artifacts.map(a=>({path:`assets/scenes/physical/${a.file}`,bytes:a.bytes})),{path:"assets/scenes/physical/world.json",bytes:JSON.stringify(world,null,2)+"\n"}];
await mkdir("assets/scenes/physical",{recursive:true});
for(const {path,bytes}of paths){if(process.argv.includes("--write")){let exists=false;try{await readFile(path);exists=true;}catch{/* New only. */}if(exists&&(!process.argv.includes("--replace-unpublished")||spawnSync("git",["ls-files","--error-unmatch",path],{stdio:"ignore",windowsHide:true}).status!==1))throw new Error("Immutable published physical data must not be overwritten: "+path);await writeFile(path,bytes);}else if(await readFile(path,"utf8")!==bytes)throw new Error("Physical recipe mismatch: "+path);}
console.log(`Validated ${artifacts.length} independent physical chunks and their exact source recipe.`);
