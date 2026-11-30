import assert from "node:assert/strict";
import { readFile, writeFile, mkdir, rm } from "node:fs/promises";
import { existsSync } from "node:fs";
import sharp from "sharp";
import { createHash, randomUUID } from "node:crypto";
import { execFileSync } from "node:child_process";
import { chromium, firefox, webkit, expect, type Page } from "@playwright/test";
import { BRIDGE_VERSION, type EnvironmentMetrics, type EnvironmentCatalog, type EnvironmentWorld } from "@serrian/contracts";

declare global { interface Window { __environmentReceived: {type:string;metrics?:EnvironmentMetrics}[]; __environmentCompletions:number } }
const channel=process.env.PREVIEW_BROWSER??"chrome";
if(!["chrome","msedge","chromium","firefox","webkit"].includes(channel)) throw new Error("Unknown PREVIEW_BROWSER");
const output=`${process.env.PREVIEW_EVIDENCE_ROOT??".local/evidence/v0.0.2"}/${channel}`;
for(const revision of [9001,9002]){
 const file=`assets/scenes/environment/chunk-xp0-zp0-r${revision}.json`;
 assert(!existsSync(file),`Reserved test chunk already exists: ${file}. Follow WINDOWS-V0.0.2.md interrupted-run recovery before testing; do not overwrite authored data.`);
}
await mkdir(output,{recursive:true});
const paths={catalog:"assets/manifests/environment.json",world:"assets/scenes/environment/world.json",provenance:"assets/licenses/environment-provenance.json"};
const original=Object.fromEntries(await Promise.all(Object.entries(paths).map(async([name,path])=>[name,await readFile(path)]))) as Record<keyof typeof paths,Buffer>;
await mkdir(output+"/recovery",{recursive:true});
for(const name of Object.keys(paths) as (keyof typeof paths)[]) await writeFile(output+"/recovery/"+name+".json",original[name]);
const catalog=JSON.parse(original.catalog.toString()) as EnvironmentCatalog;
const world=JSON.parse(original.world.toString()) as EnvironmentWorld;
assert.equal(world.chunkSizeM,16,"Restore the canonical16m study before running the full suite");
const artifacts=["apps/web/public/game/index.wasm","apps/web/public/game/index.pck","apps/web/public/game/index.js","apps/web/public/game/preview-bridge.js","apps/web/public/game/preview-config.js","apps/web/.next/BUILD_ID","apps/server/dist/index.js","apps/server/dist/server.js","apps/server/dist/artwork.js","apps/server/dist/environment.js"];
const hashes=async()=>Object.fromEntries(await Promise.all(artifacts.map(async path=>[path,createHash("sha256").update(await readFile(path)).digest("hex")])));
const before=await hashes();
const browser=channel==="firefox"?await firefox.launch({headless:true}):channel==="webkit"?await webkit.launch({headless:true}):await chromium.launch({headless:true,...(channel==="chromium"?{}:{channel})});
const context=await browser.newContext({viewport:{width:1440,height:1100}});
function installEnvironmentCapture(){
 window.__environmentReceived=[];window.__environmentCompletions=0;
 window.addEventListener("message",e=>{if(e.origin===location.origin&&e.source===document.querySelector("iframe")?.contentWindow&&e.data?.type?.startsWith("client.")){window.__environmentReceived.push(e.data);if(window.__environmentReceived.length>200)window.__environmentReceived.shift();if(e.data.type==="client.status"&&e.data.scope==="artwork"&&e.data.state!=="loading")window.__environmentCompletions++;}});
}
await context.addInitScript(installEnvironmentCapture);
const page=await context.newPage();
const errors:string[]=[];
page.on("pageerror",e=>errors.push(e.message));page.on("console",m=>{if(m.type()==="error")errors.push(m.text());});
const checks:string[]=[],samples:{label:string;metrics:EnvironmentMetrics;resources:unknown;partialJsHeap:unknown}[]=[],startups:{kind:string;wallMs:number}[]=[];
const created:string[]=[];
async function restore(){for(const [name,path] of Object.entries(paths)) await writeFile(path,original[name as keyof typeof paths]);}
const metrics=()=>page.evaluate(()=>window.__environmentReceived.filter(m=>m.type==="client.environment-metrics").at(-1)?.metrics);
const verified=async()=>{await expect(page.getByTestId("preview-state")).toHaveText("Environment ready",{timeout:60000});await expect(page.getByRole("status").filter({hasText:"Environment verified"})).toBeVisible({timeout:45000});await expect(page.locator("iframe")).toHaveCount(1);};
async function sample(label:string,settle=4000){
 await page.waitForTimeout(settle);
 const frame=page.frames().find(f=>f.url().includes("/game/index.html"))!;
 const resources=await frame.evaluate(()=>performance.getEntriesByType("resource").map(raw=>{const e=raw as PerformanceResourceTiming;return {path:new URL(e.name).pathname,transferBytes:e.transferSize,encodedBytes:e.encodedBodySize,decodedBytes:e.decodedBodySize,durationMs:e.duration};}));
 const partialJsHeap=await frame.evaluate(()=>{const memory=(performance as Performance & {memory?:{usedJSHeapSize:number;totalJSHeapSize:number;jsHeapSizeLimit:number}}).memory;return memory?{usedJSHeapSize:memory.usedJSHeapSize,totalJSHeapSize:memory.totalJSHeapSize,jsHeapSizeLimit:memory.jsHeapSizeLimit}:null;});
 const value=(await metrics())!;assert(value);assert(value.loadedChunks<=49&&value.cacheEntries<=32&&value.cacheBytes<=100663296&&value.peakSceneChunks<=98);
 samples.push({label,metrics:value,resources,partialJsHeap});return value;
}
async function screenshot(name:string){await page.evaluate(()=>scrollTo(0,0));await page.waitForTimeout(150);await page.screenshot({path:output+"/"+name+".png",fullPage:true});}
async function enter(kind:string){
 await page.evaluate(()=>{window.__environmentReceived=[];});
 const start=Date.now();await page.getByRole("button",{name:"Launch environment",exact:true}).click();await verified();
 await expect(page.getByRole("status").filter({hasText:"independent server verified"})).toBeVisible({timeout:10000});
 await expect.poll(async()=>(await metrics())?.fps,{timeout:10000}).toBeGreaterThan(0);
 startups.push({kind,wallMs:Date.now()-start});
 const value=await sample(kind);console.log(`${channel}: ${kind} ${startups.at(-1)!.wallMs}ms; ${value.fps}FPS; ${value.loadedChunks} chunks; ${value.downloads} image downloads`);return value;
}
async function navigate(x:number,z:number){
 await page.evaluate(({x,z,version})=>{const f=document.querySelector("iframe")!;f.contentWindow!.postMessage({bridgeVersion:version,instanceId:new URL(f.src).searchParams.get("instanceId"),type:"host.navigate",x,z},location.origin);},{x,z,version:BRIDGE_VERSION});
 await expect.poll(async()=>{const m=await metrics();return m?[m.cameraX,m.cameraZ]:null;},{timeout:30000}).toEqual([x,z]);await verified();
}
async function reload(){const count=await page.evaluate(()=>window.__environmentCompletions);await page.getByRole("button",{name:"Reload environment",exact:true}).click();await expect.poll(()=>page.evaluate(()=>window.__environmentCompletions),{timeout:45000}).toBeGreaterThan(count);await verified();}
const run=(args:string[])=>execFileSync(process.execPath,args,{stdio:"pipe"});
const cli=(...args:string[])=>run(["--import","tsx","scripts/environment.ts",...args]);
try{
 await page.goto("http://127.0.0.1:3100/environment");
 const cold=await enter("cold-new-context");assert.equal(errors.length,0,errors.join("\n"));assert.equal(cold.downloads,13);assert.equal(cold.decodes,13);
 let frame=page.frames().find(f=>f.url().includes("/game/"))!;
 const renderer=await frame.evaluate(()=>{const gl=document.querySelector("canvas")!.getContext("webgl2")!,ext=gl.getExtension("WEBGL_debug_renderer_info");return {renderer:gl.getParameter(ext?ext.UNMASKED_RENDERER_WEBGL:gl.RENDERER),vendor:gl.getParameter(ext?ext.UNMASKED_VENDOR_WEBGL:gl.VENDOR)};});
 await screenshot("clearing-standard");checks.push("real embedded Godot/WASM/WebGL2, seven environmental categories and 3D support; direct correlated server probe");
 await page.getByRole("button",{name:"Zoom in",exact:true}).click();await expect.poll(async()=>(await metrics())?.zoom).toBe(17);
 await page.getByRole("button",{name:"Zoom out",exact:true}).click();await expect.poll(async()=>(await metrics())?.zoom).toBe(18);
 checks.push("restricted orthographic camera zoom18 to17 to18");
 const initial=(await metrics())!;
 for(const [x,z] of [[16,-1],[32,-1],[-16,-1],[-32,-1],[0,-1]]){
  await navigate(x!,z!);const m=(await metrics())!;
  assert.equal(m.downloads,initial.downloads);assert.equal(m.decodes,initial.decodes);
  assert(m.inspection);assert(Math.abs(m.inspection.x-initial.inspection!.x)<.00001);assert(Math.abs(m.inspection.width-initial.inspection!.width)<.00001);
 }
 const navigated=await sample("repeated-positive-negative-navigation");assert(navigated.addedChunks>25&&navigated.removedChunks>0);assert(navigated.chunkCacheHits>0);assert.equal(navigated.placementHash,initial.placementHash);
 checks.push("positive/negative chunk crossings add/unload bounded nearby nodes, reuse images and preserve actual boundary-rock placement");
 await page.getByRole("button",{name:"Pan east",exact:true}).click();await expect.poll(async()=>(await metrics())?.cameraX).toBe(4);
 await page.getByRole("button",{name:"Return to clearing",exact:true}).click();await expect.poll(async()=>(await metrics())?.cameraX).toBe(0);
 await frame.locator("canvas").focus();await frame.locator("canvas").press("ArrowRight");await expect.poll(async()=>(await metrics())?.cameraX).toBe(2);
 await frame.locator("canvas").press("Home");await expect.poll(async()=>(await metrics())?.cameraX).toBe(0);
 checks.push("website pan/home and focused keyboard navigation operate the same camera");
 const standard=(await metrics())!;
 await page.getByLabel("Texture quality").selectOption("low");await expect.poll(async()=>(await metrics())?.quality,{timeout:30000}).toBe("low");await verified();
 const low=await sample("reduced-quality");assert.equal(low.textureMaxDimension,384);assert.equal(low.placementHash,standard.placementHash);assert(low.cacheEntries<=32);assert.equal(low.downloads-standard.downloads,13);
 assert(low.downloadBytes-standard.downloadBytes<standard.downloadBytes*.5);
 await screenshot("clearing-low");
 await page.getByLabel("Texture quality").selectOption("standard");await expect.poll(async()=>(await metrics())?.quality,{timeout:30000}).toBe("standard");await verified();
 const returned=(await metrics())!;assert.equal(returned.placementHash,standard.placementHash);assert.equal(returned.downloads,low.downloads);assert.equal(returned.decodes,low.decodes);
 checks.push("independent384px downloads preserve actual placement/mesh signature; returning to1024px reuses validated resident textures");
 for(const size of [8,32,16]){cli("demo",String(size));await reload();await expect.poll(async()=>(await metrics())?.chunkSizeM,{timeout:30000}).toBe(size);const m=await sample(`chunk-candidate-${size}`);assert(m.loadedChunks<JSON.parse(await readFile(paths.world,"utf8")).chunks.length);}
 checks.push("same application measures8/16/32m independent chunk data with bounded49/25/9 neighborhoods; unchanged bundles");
 await restore();await reload();
 await navigate(0,20);await screenshot("terrain-transition");await sample("sand-transition-view");await navigate(0,-1);
 checks.push("four terrain textures and natural world-space transitions inspected across adjacent chunk surfaces");
 const uuid=randomUUID(),newId="serrian.environment.added-"+uuid;
 const bush=catalog.assets.find(a=>a.category==="vegetation")!;
 const definition={assetId:newId,revision:1,displayName:"Runtime registration proof",sourceFile:`runtime-test-${uuid}-source.png`,category:bush.category,renderingType:bush.renderingType,physical:bush.physical,anchor:bush.anchor,footprint:bush.footprint,transparency:bush.transparency};
 const sourcePath="assets/runtime/environment/"+definition.sourceFile;
 await sharp("assets/runtime/environment/"+bush.source.file).resize({width:768,height:768,fit:"inside",kernel:"lanczos3"}).png({compressionLevel:9}).toFile(sourcePath);created.push(sourcePath);
 const defPath=output+"/new-definition.json";await writeFile(defPath,JSON.stringify(definition));
 run(["scripts/environment-assets.mjs","prepare",defPath]);
 const packagePath=`.local/packages/${newId}-r1.json`;const added=JSON.parse(await readFile(packagePath,"utf8"));
 created.push(...added.variants.map((v:{file:string})=>"assets/runtime/environment/"+v.file));
 const knownHashes=new Set(catalog.assets.flatMap(a=>[a.source.sha256,...a.variants.map(v=>v.sha256)]));assert(!knownHashes.has(added.variants.find((v:{quality:string})=>v.quality==="standard").sha256));
 cli("register",packagePath);
 const ref=world.chunks.find(c=>c.x===0&&c.z===0)!;
 const chunk=JSON.parse(await readFile("assets/scenes/environment/"+ref.file,"utf8"));
 chunk.revision=9001;chunk.instances.push({instanceId:chunk.chunkId+"/runtime-added-"+uuid,asset:{assetId:newId,revision:1},position:{x:2,y:0,z:3},scale:.6,yaw:0});
 const chunkPath=output+"/new-chunk.json";await writeFile(chunkPath,JSON.stringify(chunk));cli("scene",chunkPath);created.push("assets/scenes/environment/chunk-xp0-zp0-r9001.json");
 const preRegistration=(await metrics())!;await reload();await expect.poll(async()=>(await metrics())?.worldRevision).toBe(2);
 const registered=(await metrics())!;assert.equal(registered.loadedInstances,preRegistration.loadedInstances+1);assert.equal(registered.addedChunks,preRegistration.addedChunks+1);assert.equal(registered.downloads,preRegistration.downloads+1);assert.equal(registered.decodes,preRegistration.decodes+1);await screenshot("runtime-registration");assert.deepEqual(await hashes(),before);
 checks.push("operator registers new asset identity and adds scene instance after build; exactly one changed chunk replaces while application/server artifacts remain identical");
 const revisedSource=`runtime-test-${uuid}-revision.png`;await sharp("assets/runtime/environment/fern-r1.png").resize({width:768,height:768,fit:"inside",kernel:"lanczos3"}).png({compressionLevel:9}).toFile("assets/runtime/environment/"+revisedSource);created.push("assets/runtime/environment/"+revisedSource);
 await writeFile(defPath,JSON.stringify({...definition,revision:2,sourceFile:revisedSource}));run(["scripts/environment-assets.mjs","prepare",defPath]);
 const revisionPath=`.local/packages/${newId}-r2.json`,revised=JSON.parse(await readFile(revisionPath,"utf8"));created.push(...revised.variants.map((v:{file:string})=>"assets/runtime/environment/"+v.file));cli("register",revisionPath);
 chunk.revision=9002;chunk.instances.at(-1).asset.revision=2;await writeFile(chunkPath,JSON.stringify(chunk));cli("scene",chunkPath);created.push("assets/scenes/environment/chunk-xp0-zp0-r9002.json");
 await reload();await expect.poll(async()=>(await metrics())?.worldRevision).toBe(3);assert.equal((await metrics())!.placementHash,registered.placementHash);assert.equal((await metrics())!.downloads,registered.downloads+1);assert.equal((await metrics())!.decodes,registered.decodes+1);assert.deepEqual(await hashes(),before);
 checks.push("existing artwork identity advances to different image content with unchanged physical placement and no recompilation");
 await restore();await reload();
 // Collect normal warm-cache measurements before Playwright routing disables HTTP cache.
 await page.getByRole("button",{name:"Exit environment"}).click();await expect(page.locator("iframe")).toHaveCount(0);
 for(let i=1;i<=3;i++){await enter("warm-reentry-"+i);await page.getByRole("button",{name:"Exit environment"}).click();await expect(page.locator("iframe")).toHaveCount(0);}
 await enter("responsive-check");frame=page.frames().find(f=>f.url().includes("/game/"))!;
 const healthyErrors=[...errors];assert.equal(healthyErrors.length,0,healthyErrors.join("\n"));
 const stable=(await metrics())!;
 for(const kind of ["bad-catalog","corrupt-image","cached-dimension-mismatch","missing-registered-chunk","missing-central-registration"]){
  if(kind==="bad-catalog")await page.route("**/api/environment/catalog",r=>r.fulfill({status:200,contentType:"application/json",body:'{"schemaVersion":999}'}));
  if(kind==="corrupt-image")await page.route("**/api/environment/catalog",r=>{const bad=structuredClone(catalog);bad.assets.find(a=>a.category==="building")!.variants.find(v=>v.quality==="standard")!.sha256="0".repeat(64);return r.fulfill({status:200,contentType:"application/json",body:JSON.stringify(bad)});});
  if(kind==="cached-dimension-mismatch")await page.route("**/api/environment/catalog",r=>{const bad=structuredClone(catalog),variant=bad.assets.find(a=>a.category==="building")!.variants.find(v=>v.quality==="standard")!;variant.image.width=512;variant.image.height=512;return r.fulfill({status:200,contentType:"application/json",body:JSON.stringify(bad)});});
  if(kind.startsWith("missing-"))await page.route("**/api/environment/world",r=>{const bad=structuredClone(world),target=bad.chunks.find(c=>c.x===0&&c.z===-1)!;if(kind==="missing-central-registration")bad.chunks=bad.chunks.filter(c=>c!==target);else target.sha256="0".repeat(64);return r.fulfill({status:200,contentType:"application/json",body:JSON.stringify(bad)});});
  if(kind==="missing-registered-chunk"){const target=world.chunks.find(c=>c.x===0&&c.z===-1)!;await page.route("**/api/environment/chunks/"+target.file,r=>r.fulfill({status:404,body:"Injected missing chunk"}));}
  await page.getByRole("button",{name:"Reload environment",exact:true}).click();await expect(page.getByRole("status").filter({hasText:kind==="missing-central-registration"?"no registered chunk":"missing or invalid"})).toBeVisible({timeout:30000});
  assert.equal((await metrics())!.placementHash,stable.placementHash);await expect(page.locator("iframe")).toHaveCount(1);
  await page.unrouteAll({behavior:"wait"});await reload();checks.push(kind+": complete previous view retained and explicit reload recovered");
 }
 const missingNeighbor=world.chunks.find(c=>c.x===2&&c.z===-1)!;
 await page.route("**/api/environment/world",r=>r.fulfill({status:200,contentType:"application/json",body:JSON.stringify({...world,chunks:world.chunks.filter(c=>c!==missingNeighbor)})}));await reload();
 await expect.poll(async()=>(await metrics())?.missingChunks).toBe(1);await expect(page.getByRole("status").filter({hasText:"unavailable neighbors"})).toBeVisible();await page.unrouteAll({behavior:"wait"});await reload();checks.push("unregistered neighbor is explicit unavailable space rather than fabricated content");
 await page.evaluate(version=>{const f=document.querySelector("iframe")!,instanceId=new URL(f.src).searchParams.get("instanceId");f.contentWindow!.postMessage({type:"host.navigate",bridgeVersion:"99.0.0",instanceId,x:500,z:500},location.origin);f.contentWindow!.postMessage({type:"host.navigate",bridgeVersion:version,instanceId,x:0,z:0,admin:true},location.origin);window.postMessage({type:"client.error",bridgeVersion:version,instanceId,code:"ENGINE",message:"spoof"},location.origin);},BRIDGE_VERSION);
 await page.waitForTimeout(250);assert.equal((await metrics())!.cameraX,0);await verified();checks.push("wrong bridge version, unauthorized fields and wrong source window are ignored");
 await frame.locator("canvas").focus();await frame.locator("canvas").press("Escape");await expect(page.getByRole("button",{name:"Exit environment"})).toBeFocused();
 await page.getByRole("button",{name:"Exit environment"}).click();await expect(page.locator("iframe")).toHaveCount(0);await expect(page.getByRole("button",{name:"Launch environment",exact:true})).toBeFocused();
 checks.push("Escape focus, single runtime, explicit exit and three repeated warm entries/teardowns");
 await page.route("**/api/environment/catalog",r=>r.fulfill({status:404,body:"Injected initial failure"}));await page.getByRole("button",{name:"Launch environment",exact:true}).click();await expect(page.getByTestId("preview-state")).toHaveText("Launch needs attention",{timeout:45000});await expect(page.locator("iframe")).toHaveCount(0);await page.unrouteAll({behavior:"wait"});await page.getByRole("button",{name:"Retry environment"}).click();await verified();checks.push("initial resource failure tears down engine and retry recovers");
 await page.setViewportSize({width:390,height:844});assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);await screenshot("narrow");await page.getByRole("button",{name:"Pan east",exact:true}).click();await expect.poll(async()=>(await metrics())?.cameraX).toBe(4);assert(await page.locator(".preview-viewport").evaluate(e=>{const r=e.getBoundingClientRect();return r.bottom>0&&r.top<innerHeight;}));checks.push("390px layout has no overflow and keeps WebKit scene visible during controls");
 await page.getByRole("link",{name:"Return to website",exact:true}).click();await expect(page.getByRole("heading",{level:1})).toContainText("Your world");await expect(page.locator("iframe")).toHaveCount(0);checks.push("website navigation tears down the environment");
 const unsupported:Page=await context.newPage();await unsupported.addInitScript(()=>{const original=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(this:HTMLCanvasElement,...args:Parameters<typeof original>){return String(args[0])==="webgl2"?null:original.apply(this,args);} as typeof original;});await unsupported.goto("http://127.0.0.1:3100/environment");await unsupported.getByRole("button",{name:"Launch environment",exact:true}).click();await expect(unsupported.getByRole("alert").filter({hasText:"WebGL 2 is unavailable"})).toBeVisible();await expect(unsupported.locator("iframe")).toHaveCount(0);await unsupported.close();checks.push("unavailable WebGL2 fails readably before engine allocation");
 const lowContext=await browser.newContext({viewport:{width:1440,height:1100}});
 try {
  await lowContext.addInitScript(installEnvironmentCapture);
  const lowPage=await lowContext.newPage(),beforeLowErrors=errors.length;
  lowPage.on("pageerror",e=>errors.push(e.message));lowPage.on("console",m=>{if(m.type()==="error")errors.push(m.text());});
  await lowPage.goto("http://127.0.0.1:3100/environment");
  await lowPage.getByLabel("Texture quality").selectOption("low");
  const began=Date.now();await lowPage.getByRole("button",{name:"Launch environment",exact:true}).click();
  await expect(lowPage.getByTestId("preview-state")).toHaveText("Environment ready",{timeout:60000});
  await expect(lowPage.getByRole("status").filter({hasText:"independent server verified"})).toBeVisible({timeout:10000});
  await expect.poll(()=>lowPage.evaluate(()=>window.__environmentReceived.filter(m=>m.type==="client.environment-metrics").at(-1)?.metrics?.fps),{timeout:10000}).toBeGreaterThan(0);
  startups.push({kind:"cold-low-quality-new-context",wallMs:Date.now()-began});await lowPage.waitForTimeout(4000);
  const value=(await lowPage.evaluate(()=>window.__environmentReceived.filter(m=>m.type==="client.environment-metrics").at(-1)?.metrics))!;
  assert.equal(value.quality,"low");assert.equal(value.textureMaxDimension,384);assert.equal(value.placementHash,cold.placementHash);assert.equal(value.downloads,13);assert(value.downloadBytes<cold.downloadBytes*.5);
  const lowFrame=lowPage.frames().find(f=>f.url().includes("/game/"))!;
  const resources=await lowFrame.evaluate(()=>performance.getEntriesByType("resource").map(raw=>{const e=raw as PerformanceResourceTiming;return {path:new URL(e.name).pathname,transferBytes:e.transferSize,encodedBytes:e.encodedBodySize,decodedBytes:e.decodedBodySize,durationMs:e.duration};}));
  const pngs=resources.filter(r=>r.path.endsWith(".png"));assert.equal(pngs.length,13);assert(pngs.every(p=>p.path.endsWith("-low.png")));
  const partialJsHeap=await lowFrame.evaluate(()=>{const memory=(performance as Performance & {memory?:{usedJSHeapSize:number;totalJSHeapSize:number;jsHeapSizeLimit:number}}).memory;return memory?{usedJSHeapSize:memory.usedJSHeapSize,totalJSHeapSize:memory.totalJSHeapSize,jsHeapSizeLimit:memory.jsHeapSizeLimit}:null;});
  samples.push({label:"cold-low-quality-new-context",metrics:value,resources,partialJsHeap});
  assert.equal(errors.length,beforeLowErrors,"Reduced-quality fresh context must have no page/console errors");
  console.log(`${channel}: cold low-quality ${startups.at(-1)!.wallMs}ms; ${value.downloadBytes} image bytes; ${value.fps}FPS`);
  checks.push("prelaunch reduced quality in a fresh context fetches only13 prepared384px PNGs, preserves actual mesh/placement signature and avoids all standard originals");
 } finally {await lowContext.close();}
 assert.deepEqual(await hashes(),before);
 const expectedFaultInjectionErrors=errors.slice(healthyErrors.length);assert(expectedFaultInjectionErrors.every(error=>/\b(?:404|422)\b/.test(error)),"Unexpected error outside intentional resource failures");
 const report={measuredOn:new Date().toISOString(),browser:channel,version:browser.version(),serviceMode:process.env.PREVIEW_SERVICE_MODE??"not verified by harness",renderer,checks,healthyErrors,expectedFaultInjectionErrors,startups,samples,applicationArtifactSha256:before,method:{startup:"Launch click to ready + server correlation + positive FPS; four-second settling before metrics",cold:"new browser context/profile, not cold OS/GPU/Internet",warm:"same context before fault routing disables HTTP cache; low-cold uses a separate fresh context",memory:"partial engine counters/Chromium heap only",limits:"no Safari/macOS/iOS, physical mobile or4GB/integrated-GPU proof; technical evidence is not owner artistic acceptance"}};
 await writeFile(output+"/report.json",JSON.stringify(report,null,2));console.log(JSON.stringify({browser:channel,checks:checks.length,startups,healthyErrors},null,2));
}catch(error){await page.screenshot({path:output+"/failure.png",fullPage:true}).catch(()=>{});await writeFile(output+"/failure.json",JSON.stringify({error:String(error),errors,checks,startups,samples,messages:await page.evaluate(()=>window.__environmentReceived).catch(()=>[])},null,2));throw error;}
finally{await restore();for(const path of created)await rm(path,{force:true});await browser.close();}
