import {createHash} from "node:crypto";
import {readEnvironmentArtwork,readEnvironmentCatalog,boundedAssetFile,validateEnvironmentPng} from "./environment.js";
import {defaultAssetRoot} from "./artwork.js";
import {villageCatalogSchema,villageProvenanceSchema,villageEnvironmentWorldSchema,villageEnvironmentChunkSchema,villagePhysicalWorldSchema,villagePhysicalChunkSchema,validateVillageEnvironmentWorld,validateVillageEnvironmentChunk,validateVillagePhysicalChunk,VILLAGE_LIMITS} from "@serrian/contracts";
const parse=async(root:string,path:string,limit:number)=>JSON.parse((await boundedAssetFile(root,path,limit)).toString("utf8"));
export async function readVillageCatalog(root=defaultAssetRoot){
 const c=villageCatalogSchema.parse(await parse(root,"manifests/village.json",VILLAGE_LIMITS.catalogBytes));
 const p=villageProvenanceSchema.parse(await parse(root,"licenses/village-provenance.json",65536));
 const old=await readEnvironmentCatalog(root);
 for(const a of c.assets){
  if(a.license.recordId==="ENVIRONMENT-001"){
   if(!old.assets.some(o=>JSON.stringify(o)===JSON.stringify(a)))throw Error("Unchanged source art registration required");
  }else for(const r of[a.source,...a.variants])if(!p.artifacts.some(v=>v.file===r.file&&v.sha256===r.sha256))throw Error("Village provenance mismatch");
 }
 return c;
}
export async function readVillageWorld(root=defaultAssetRoot,profile:"village"|"consolidation"="village"){return validateVillageEnvironmentWorld(await readVillageCatalog(root),villageEnvironmentWorldSchema.parse(await parse(root,"scenes/"+profile+"/world.json",VILLAGE_LIMITS.worldBytes)));}
export async function readVillageChunk(file:string,root=defaultAssetRoot,profile:"village"|"consolidation"="village"){
 const c=await readVillageCatalog(root),w=villageEnvironmentWorldSchema.parse(await parse(root,"scenes/"+profile+"/world.json",VILLAGE_LIMITS.worldBytes));validateVillageEnvironmentWorld(c,w);
 const ref=w.chunks.find(r=>r.file===file);if(!ref)throw Error("Unregistered village chunk");
 const bytes=await boundedAssetFile(root,"scenes/"+profile+"/"+file,VILLAGE_LIMITS.chunkBytes);if(createHash("sha256").update(bytes).digest("hex")!==ref.sha256)throw Error("Village chunk hash mismatch");
 return {chunk:validateVillageEnvironmentChunk(c,w,villageEnvironmentChunkSchema.parse(JSON.parse(bytes.toString("utf8"))),file),bytes};
}
export async function readVillageArtwork(file:string,root=defaultAssetRoot){
 const c=await readVillageCatalog(root),a=c.assets.find(a=>[a.source,...a.variants].some(r=>r.file===file));if(!a)throw Error("Unregistered village artwork");
 if(a.license.recordId==="ENVIRONMENT-001")return readEnvironmentArtwork(file,root);
 const ref=[a.source,...a.variants].find(r=>r.file===file)!;const bytes=await boundedAssetFile(root,"runtime/village/"+file,8388608);validateEnvironmentPng(bytes,ref);return bytes;
}
export async function readVillagePhysicalWorld(root=defaultAssetRoot,profile:"village"|"consolidation"="village"){return villagePhysicalWorldSchema.parse(await parse(root,"scenes/"+profile+"/physical-world.json",VILLAGE_LIMITS.worldBytes));}
export async function readVillagePhysicalChunk(file:string,root=defaultAssetRoot,profile:"village"|"consolidation"="village"){
 const w=await readVillagePhysicalWorld(root,profile),ref=w.chunks.find(r=>r.file===file);if(!ref)throw Error("Unregistered village physical chunk");
 const bytes=await boundedAssetFile(root,"scenes/"+profile+"/"+file,VILLAGE_LIMITS.chunkBytes);if(createHash("sha256").update(bytes).digest("hex")!==ref.sha256)throw Error("Physical village hash mismatch");
 return{chunk:validateVillagePhysicalChunk(w,villagePhysicalChunkSchema.parse(JSON.parse(bytes.toString("utf8"))),file),bytes};
}
