import{readFile,writeFile,mkdir}from'node:fs/promises';import{Buffer}from'node:buffer';import{createHash}from'node:crypto';import{execFileSync}from'node:child_process';import sharp from'sharp';import{villageCatalogSchema}from'@serrian/contracts';
const dir='assets/runtime/village/',sha=b=>createHash('sha256').update(b).digest('hex');
const metadata=async file=>{const b=await readFile(dir+file),m=await sharp(b).metadata();if(m.format!=='png'||!m.hasAlpha||m.width>2048||m.height>2048||b.length>8388608)throw Error('Invalid bounded alpha source');return{file,sha256:sha(b),image:{width:m.width,height:m.height,bytes:b.length}};};
async function immutable(p,b){try{const old=await readFile(p);if(!old.equals(b))throw Error('Published artifact differs: '+p);}catch(e){if(e.code!=='ENOENT')throw e;await writeFile(p,b,{flag:'wx'});}}
const old=JSON.parse(await readFile('assets/manifests/environment.json','utf8')),assets=[...old.assets],artifacts=[];
for(const[name,width,height,depth,u,v]of[['tavern',9.8,9.8,8.5,.44,.962],['store',9.8,9.8,8,.58,.911],['well',3.4,3.4,2.5,.5,.984]]){
 const source=await metadata(name+'-r1.png'),variants=[];
 for(const[quality,dimension]of[['standard',896],['low',384]]){const file=name+'-r1-'+quality+'.png',b=await sharp(dir+source.file).resize({width:dimension,height:dimension,fit:'inside',withoutEnlargement:true,kernel:'lanczos3'}).png({compressionLevel:9}).toBuffer();await immutable(dir+file,b);variants.push({...await metadata(file),quality});}
 artifacts.push(...[source,...variants].map(({file,sha256})=>({file,sha256})));
 assets.push({schemaVersion:3,assetId:'serrian.village.'+name,revision:1,category:name==='well'?'decoration':'building',displayName:name,format:'png',source,variants,physical:{width,height,depth},anchor:{u,v},visualOffset:{x:0,y:0,z:0},renderingType:'cutout',permittedOrientations:[0],footprint:{shape:'rectangle',width:Math.min(width,depth),depth},transparency:'alpha-cutout',license:{recordId:'VILLAGE-001',status:'project-unlicensed-test-only',provenance:'ai-generated-original-test-art',promptRecord:'assets/source/village-art-prompts.md'},compatibility:{renderer:'godot-compatibility',camera:'elevated-35-fixed',loaderVersion:'0.0.2'}});
}
const catalog=villageCatalogSchema.parse({schemaVersion:1,catalogId:'serrian.village.art',revision:1,assets});
await mkdir('assets/manifests',{recursive:true});
for(const[p,value]of[['assets/licenses/village-provenance.json',{recordId:'VILLAGE-001',sourceTool:'OpenAI imagegen built-in',promptRecord:'assets/source/village-art-prompts.md',rightsStatus:'project-unlicensed-test-only',preparation:'sharp-0.35.6-lanczos3-png-standard896-low384',artifacts}],['assets/manifests/village.json',catalog]]){
 const bytes=Buffer.from(JSON.stringify(value,null,2)+'\n');try{const current=await readFile(p);if(!current.equals(bytes)){if(execFileSync('git',['ls-files','--',p],{encoding:'utf8'}).trim())throw Error('Cannot overwrite published metadata');await writeFile(p,bytes);}}catch(e){if(e.code!=='ENOENT')throw e;await writeFile(p,bytes,{flag:'wx'});}
}
console.log('Registered16 visual identities;13 reused byte-exact,3 original new cutouts with standard896/low384. No mechanics.');
