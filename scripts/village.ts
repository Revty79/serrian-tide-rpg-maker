import {readFile,writeFile,mkdir} from "node:fs/promises";
import {createHash} from "node:crypto";
import {execFileSync} from "node:child_process";
import {villageEnvironmentWorldSchema,villageEnvironmentChunkSchema,villagePhysicalWorldSchema,villagePhysicalChunkSchema,validateVillagePhysicalChunk,type VillagePhysicalChunk} from "../packages/contracts/src/village.js";

// Deliberate demonstration authoring; no geometry is inferred from artwork.
const base="assets/scenes/village/",worldId="serrian.village.demo",sha=(b:string)=>createHash("sha256").update(b).digest("hex"),json=(v:unknown)=>JSON.stringify(v,null,2)+"\n";
const rect=(minX:number,maxX:number,minZ:number,maxZ:number)=>({minX,maxX,minZ,maxZ});
type Rect=ReturnType<typeof rect>;
const chunks=new Map<string,{environment:ReturnType<typeof villageEnvironmentChunkSchema.parse>;physical:VillagePhysicalChunk}>();
for(let x=-4;x<4;x++)for(let z=-4;z<4;z++){
 const bounds=rect(x*16,(x+1)*16,z*16,(z+1)*16);
 chunks.set(`${x}:${z}`,{environment:{schemaVersion:1,worldId,chunkId:`${worldId}:${x}:${z}`,x,z,revision:1,instances:[],geometry:[]},physical:{schemaVersion:2,worldId,revision:1,x,z,surfaces:[{id:"ground",floorId:"village-ground",bounds,kind:"flat",axis:"x",startY:0,endY:0}],barriers:[],nonwalkable:[],doors:[],floors:[{id:"village-ground",space:"outdoor",bounds,y:0}],furniture:[]}});
}
const owner=(x:number,z:number)=>{const c=chunks.get(`${Math.floor(x/16)}:${Math.floor(z/16)}`);if(!c)throw Error("Unregistered authoring owner");return c;};
const overlapping=(b:Rect)=>[...chunks.values()].filter(c=>b.maxX>c.physical.x*16&&b.minX<(c.physical.x+1)*16&&b.maxZ>c.physical.z*16&&b.minZ<(c.physical.z+1)*16);
const solid=(id:string,bounds:Rect,minY=0,maxY=2.5)=>{for(const c of overlapping(bounds))c.physical.barriers.push({id,bounds,minY,maxY});};
const art=(id:string,name:string,x:number,z:number,scale=1,y=0)=>{const c=owner(x,z),instanceId=c.environment.chunkId+"/"+id;c.environment.instances.push({instanceId,asset:{assetId:(['tavern','store','well'].includes(name)?"serrian.village.":"serrian.environment.")+name,revision:1},position:{x,y,z},scale,yaw:0});return instanceId;};
const furniture=(id:string,kind:VillagePhysicalChunk["furniture"][number]["kind"],x:number,z:number,sx:number,sy:number,sz:number,floorId:string,y=.04,yaw:0|90=0)=>{owner(x,z).physical.furniture.push({id,kind,position:{x,y,z},size:{x:sx,y:sy,z:sz},yaw,color:kind==="bed"?"#927453":"#775338",floorId});solid(id+"-solid",rect(x-sx/2,x+sx/2,z-sz/2,z+sz/2),y,y+sy);};
const structures=[
 {id:"tavern",name:"The Lantern Tavern",floorId:"tavern-floor",doorId:"tavern-door",bounds:rect(-16.5,-7.5,-14,-5),doorstep:{x:-12,z:-2.7},instanceId:art("tavern","tavern",-12,-5)},
 {id:"workshop",name:"Village workshop",floorId:"workshop-floor",doorId:"workshop-door",bounds:rect(5.8,12.2,-12,-5),doorstep:{x:9,z:-2.7},instanceId:art("workshop","workshop",9,-5,1.15)},
 {id:"store",name:"General store",floorId:"store-floor",doorId:"store-door",bounds:rect(13.5,22.5,2,10),doorstep:{x:18,z:12.3},instanceId:art("store","store",18,10)},
];
for(const s of structures){
 const b=s.bounds,front=b.maxZ,dx=s.doorstep.x,inside=rect(b.minX+.16,b.maxX-.16,b.minZ+.16,b.maxZ-.05);
 for(const c of overlapping(inside)){c.physical.surfaces.push({id:s.id+"-support",floorId:s.floorId,bounds:inside,kind:"flat",axis:"x",startY:.04,endY:.04});c.physical.floors.push({id:s.floorId,space:"interior",bounds:inside,y:.04});}
 for(const [suffix,r]of Object.entries({west:rect(b.minX,b.minX+.2,b.minZ,front),east:rect(b.maxX-.2,b.maxX,b.minZ,front),north:rect(b.minX,b.maxX,b.minZ,b.minZ+.2),"front-west":rect(b.minX,dx-.85,front-.15,front+.15),"front-east":rect(dx+.85,b.maxX,front-.15,front+.15)}))solid(s.id+"-"+suffix,r);
 owner(s.doorstep.x,s.doorstep.z).physical.doors.push({id:s.doorId,structureId:s.id,barrier:{id:s.id+"-closed-leaf",bounds:rect(dx-.85,dx+.85,front-.12,front+.12),minY:0,maxY:2.15},openBarrier:{id:s.id+"-open-leaf",bounds:rect(dx-.98,dx-.78,front-1.72,front-.05),minY:0,maxY:2.15},interaction:s.doorstep,radiusM:2.8,initiallyOpen:false});
}
furniture("tavern-table-a","table",-14,-10,2.2,.78,1.25,"tavern-floor");furniture("tavern-chair-a","chair",-14,-11.1,.58,.95,.58,"tavern-floor");furniture("tavern-chair-b","chair",-14,-8.9,.58,.95,.58,"tavern-floor");furniture("tavern-counter","counter",-8.7,-10,1.1,1.05,4.2,"tavern-floor");furniture("tavern-bed","bed",-14.9,-12.8,2.1,.55,1.25,"tavern-floor");furniture("tavern-barrel","barrel",-10.1,-12.9,.75,1,.75,"tavern-floor");
furniture("workshop-bench","counter",11,-9,1.2,1,3.7,"workshop-floor");furniture("workshop-crate","crate",6.8,-10.7,1.15,.9,1,"workshop-floor");furniture("workshop-shelf","shelf",7,-7.7,.75,1.9,1.8,"workshop-floor");
furniture("store-counter","counter",20.6,6,1.1,1.05,4.2,"store-floor");furniture("store-shelf","shelf",14.3,4.6,.8,1.8,3.4,"store-floor");furniture("store-crate","crate",16.5,3.3,1,1,1,"store-floor");furniture("store-barrel","barrel",18.1,3.3,.8,1,.8,"store-floor");
art("central-well","well",0,0);solid("well-ring",rect(-1.25,1.25,-1.1,1.1),0,1.25);
for(const [id,x,z]of [["west",-25,8],["northwest",-25,-24],["northeast",21,-25],["south",-11,25]] as const){art("cottage-"+id,"cottage",x,z,.95);solid("cottage-"+id,rect(x-3.3,x+3.3,z-5.5,z+.3));}
for(const [id,x,z]of [["west-fence",-21,17],["south-fence",4,25],["east-fence",29,11]] as const)furniture(id,"fence",x,z,6,.95,.16,"village-ground",0);
for(let x=-3;x<=2;x++)for(let z=-3;z<=2;z++){
 const px=x*16+5+((x*7+z*3+100)%5),pz=z*16+8+((x*3+z*5+100)%5);
 if(Math.abs(px)<29&&pz>-20&&pz<29)continue;
 art(`oak-${x+3}-${z+3}`,"oak",px,pz,.85);solid(`oak-${x+3}-${z+3}-trunk`,rect(px-.38,px+.38,pz-.38,pz+.38));art(`fern-${x+3}-${z+3}`,"fern",px+2,pz+1,.9);
}
for(const [id,x,z]of [["plaza-oak",-4,-19],["east-oak",26,-8],["south-oak",18,25],["west-oak",-30,-7]] as const){art(id,"oak",x,z,.9);solid(id+"-trunk",rect(x-.4,x+.4,z-.4,z+.4));}
for(const [i,x,z]of [[0,-20,2],[1,25,18],[2,-18,18],[3,5,-19]] as const){art("shrub-"+i,"bush",x,z);art("flowers-"+i,"flowers",x+1,z+2,1,.015);}
art("west-rock","boulder",-27,18);solid("west-rock",rect(-28.3,-25.7,17.2,18.8),0,1.3);art("east-log","fallen-log",29,-2);solid("east-log",rect(27,31,-2.45,-1.55),0,.85);
for(const [i,x,z]of [[0,-10,-2],[1,7,-2],[2,16,12]] as const){art("lantern-"+i,"lantern",x,z);solid("lantern-"+i,rect(x-.22,x+.22,z-.22,z+.22),0,1.8);}
// Small public terrace; same noncanonical .16m treads and .96m support as V005.
const addSurface=(id:string,bounds:Rect,kind:"flat"|"ramp"|"stair",startY:number,endY=startY)=>{for(const c of overlapping(bounds)){if(!c.physical.floors.some(f=>f.id==="terrace"))c.physical.floors.push({id:"terrace",space:"raised",bounds:rect(-8,-2,14,20),y:.96});c.physical.surfaces.push({id,floorId:"terrace",bounds,kind,axis:"x",startY,endY});}};
addSurface("terrace-platform",rect(-8,-2,14,18),"flat",.96);addSurface("terrace-ramp",rect(-12,-8,15,17),"ramp",0,.96);for(let i=0;i<6;i++)addSurface("terrace-stair-"+i,rect(-5.5,-3.5,18+i*.5,18+(i+1)*.5),"stair",.96-i*.16);
const roads=[...[[[-45,5],[-32,5]],[[-32,5],[-30,11]],[[-30,11],[-20,11]],[[-20,11],[-17,5]],[[-17,5],[11.5,5]],[[11.5,5],[11.5,13]],[[11.5,13],[25,13]],[[25,13],[25,5]],[[25,5],[40,5]]].map(([a,b])=>({a:{x:a![0]!,z:a![1]!},b:{x:b![0]!,z:b![1]!},width:2.8,surface:"dirt" as const})),{a:{x:-12,z:-5},b:{x:-12,z:5},width:2.3,surface:"stone"},{a:{x:9,z:-5},b:{x:9,z:5},width:2.3,surface:"stone"},{a:{x:18,z:10},b:{x:18,z:13},width:2.3,surface:"stone"},{a:{x:-25,z:8},b:{x:-25,z:11},width:2,surface:"dirt"},{a:{x:-11,z:25},b:{x:-5,z:20},width:2,surface:"dirt"},{a:{x:0,z:5},b:{x:0,z:-40},width:2.8,surface:"dirt"},{a:{x:0,z:-20},b:{x:21,z:-25},width:2,surface:"dirt"},{a:{x:0,z:-20},b:{x:-25,z:-24},width:2,surface:"dirt"},{a:{x:-5,z:21},b:{x:1,z:5},width:2.3,surface:"dirt"}] as const;
const environmentRefs=[],physicalRefs=[],files=new Map<string,string>();
for(const c of chunks.values()){
 const suffix=`x${c.physical.x<0?'m':'p'}${Math.abs(c.physical.x)}-z${c.physical.z<0?'m':'p'}${Math.abs(c.physical.z)}-r1.json`,ef="village-"+suffix,pf="village-physical-"+suffix;
 const e=json(villageEnvironmentChunkSchema.parse(c.environment)),p=json(villagePhysicalChunkSchema.parse(c.physical));files.set(ef,e);files.set(pf,p);
 environmentRefs.push({chunkId:c.environment.chunkId,x:c.physical.x,z:c.physical.z,revision:1,file:ef,sha256:sha(e)});physicalRefs.push({x:c.physical.x,z:c.physical.z,revision:1,file:pf,sha256:sha(p)});
}
const env=villageEnvironmentWorldSchema.parse({schemaVersion:1,worldId,revision:1,catalogId:"serrian.village.art",chunkSizeM:16,inspectionBounds:rect(-48,48,-48,48),inspectionInstanceId:structures[0]!.instanceId,camera:{home:{x:0,z:6},initialZoom:16},terrain:{layers:['grass','dirt','stone','sand'].map(name=>({assetId:'serrian.environment.'+name,revision:1})),tileMetres:4,pathWidthMetres:3,plazaRadiusMetres:7,sandEdgeZ:1000},roads,chunks:environmentRefs});
const physical=villagePhysicalWorldSchema.parse({schemaVersion:2,worldId,revision:1,chunkSizeM:16,demonstrationBounds:rect(-47.5,47.5,-47.5,47.5),structures,backgrounds:[{id:"village-walker",points:[{x:-4,z:5},{x:-18,z:5}],pauseSeconds:2,speedMps:1.25,carry:"traveler-selection"},{id:"village-carrier",points:[{x:4,z:7},{x:12,z:7}],pauseSeconds:3,speedMps:1.15,carry:"traveler-selection"},{id:"village-guard",points:[{x:2,z:-2},{x:2,z:-13}],pauseSeconds:4,speedMps:1.2,carry:"traveler-selection"}],chunks:physicalRefs});
for(const c of chunks.values())validateVillagePhysicalChunk(physical,c.physical,physicalRefs.find(r=>r.x===c.physical.x&&r.z===c.physical.z)!.file);
files.set("world.json",json(env));files.set("physical-world.json",json(physical));
await mkdir(base,{recursive:true});
for(const [file,bytes]of files){if(process.argv.includes("--write")){let exists=false;try{await readFile(base+file);exists=true;}catch{/* Initial authoring has no previous file. */}if(exists){const tracked=execFileSync('git',['ls-files','--',base+file],{encoding:'utf8'}).trim();if(tracked||!process.argv.includes('--replace-unpublished'))throw Error('Refusing to overwrite published/unknown asset '+file);}await writeFile(base+file,bytes);}else if(await readFile(base+file,'utf8')!==bytes)throw Error('Village recipe drift: '+file);}
console.log(`Validated/reproduced ${files.size} village scene artifacts; ${structures.length} enterable buildings,64 graphical/physical owner pairs. No mechanics or DB.`);
