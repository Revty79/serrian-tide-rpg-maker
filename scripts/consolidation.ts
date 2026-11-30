import{readFile,writeFile,mkdir}from'node:fs/promises';
import{execFileSync}from'node:child_process';
import{createHash}from'node:crypto';
import{villageEnvironmentWorldSchema,villageEnvironmentChunkSchema,villagePhysicalWorldSchema,villagePhysicalChunkSchema,validateVillagePhysicalChunk}from'../packages/contracts/src/village.js';

// A larger deliberately authored test fixture. Registry bounds are example data,
// not a permanent maximum world size. Original V006 files are never overwritten.
const source='assets/scenes/village/',out='assets/scenes/consolidation/';
const read=async(f:string)=>JSON.parse(await readFile(source+f,'utf8'));
const oldEnv=villageEnvironmentWorldSchema.parse(await read('world.json'));
const oldPhysical=villagePhysicalWorldSchema.parse(await read('physical-world.json'));
const json=(x:unknown)=>JSON.stringify(x,null,2)+'\n',sha=(x:string)=>createHash('sha256').update(x).digest('hex');
const rect=(minX:number,maxX:number,minZ:number,maxZ:number)=>({minX,maxX,minZ,maxZ});
const files=new Map<string,string>(),environmentRefs=[],physicalRefs=[];
const tracked=new Set(process.argv.includes('--write')?execFileSync('git',['ls-files','--',out],{encoding:'utf8'}).trim().split('\n'):[]);
for(let x=-8;x<8;x++)for(let z=-8;z<8;z++){
 const original=oldEnv.chunks.find(c=>c.x===x&&c.z===z),physical=oldPhysical.chunks.find(c=>c.x===x&&c.z===z);
 const id=`${oldEnv.worldId}:${x}:${z}`,bounds=rect(x*16,(x+1)*16,z*16,(z+1)*16);
 const e=villageEnvironmentChunkSchema.parse(original?await read(original.file):{schemaVersion:1,worldId:oldEnv.worldId,chunkId:id,x,z,revision:1,instances:[],geometry:[]});
 const p=villagePhysicalChunkSchema.parse(physical?await read(physical.file):{schemaVersion:2,worldId:oldEnv.worldId,x,z,revision:1,surfaces:[{id:'ground',floorId:'village-ground',bounds,kind:'flat',axis:'x',startY:0,endY:0}],barriers:[],nonwalkable:[],doors:[],floors:[{id:'village-ground',space:'outdoor',bounds,y:0}],furniture:[]});
 if(!original){
  for(let i=0;i<5;i++){
   const name=['oak','bush','flowers','bush','flowers'][i]!;
   e.instances.push({instanceId:id+'/reused-'+i,asset:{assetId:'serrian.environment.'+name,revision:1},position:{x:x*16+2+(i*7%12),y:0,z:z*16+2+(i*5%12)},scale:1,yaw:0});
   if(name==='oak'){const at=e.instances.at(-1)!.position;p.barriers.push({id:'authored-trunk',bounds:rect(at.x-.38,at.x+.38,at.z-.38,at.z+.38),minY:0,maxY:3});}
  }
 }
 const suffix=`x${x<0?'m':'p'}${Math.abs(x)}-z${z<0?'m':'p'}${Math.abs(z)}-r1.json`,ef='village-'+suffix,pf='village-physical-'+suffix;
 const eb=json(e),pb=json(p);files.set(ef,eb);files.set(pf,pb);
 environmentRefs.push({chunkId:id,x,z,revision:1,file:ef,sha256:sha(eb)});
 physicalRefs.push({x,z,revision:1,file:pf,sha256:sha(pb)});
}
const roads=[...oldEnv.roads,...[[[-40,5],[-112,5]],[[40,5],[112,5]],[[0,-40],[0,-112]],[[0,40],[0,112]]].map(([a,b])=>({a:{x:a![0]!,z:a![1]!},b:{x:b![0]!,z:b![1]!},width:2.8,surface:'dirt' as const}))];
const world=villageEnvironmentWorldSchema.parse({...oldEnv,revision:2,inspectionBounds:rect(-120,120,-120,120),roads,chunks:environmentRefs});
const physical=villagePhysicalWorldSchema.parse({...oldPhysical,revision:2,demonstrationBounds:rect(-119.5,119.5,-119.5,119.5),backgrounds:Array.from({length:23},(_,i)=>{const x=-5.5+(i%6)*2.2,z=3.3+Math.floor(i/6)*2.2;return{id:'graphical-actor-'+(i+1),points:[{x:x-.28,z},{x:x+.28,z:z+.35}],pauseSeconds:(i%3)*.35,speedMps:.7+(i%4)*.12,carry:'traveler-selection'};}),chunks:physicalRefs});
for(const c of physical.chunks)validateVillagePhysicalChunk(physical,villagePhysicalChunkSchema.parse(JSON.parse(files.get(c.file)!)),c.file);
files.set('world.json',json(world));files.set('physical-world.json',json(physical));
await mkdir(out,{recursive:true});
for(const[file,bytes]of files){
 if(process.argv.includes('--write')){
  let exists=false;try{await readFile(out+file);exists=true;}catch{/* Initial authoring only. */}
  if(tracked.has(out+file)||(exists&&!process.argv.includes('--replace-unpublished')))throw Error('Refusing to replace published or unknown fixture '+file);
  await writeFile(out+file,bytes);
 }else if(await readFile(out+file,'utf8')!==bytes)throw Error('Consolidation recipe drift '+file);
}
console.log(`Validated/reproduced ${files.size} expanded scene artifacts;256 paired owner chunks,23 graphical backgrounds; unchanged original village and art. No mechanics or multiplayer.`);
