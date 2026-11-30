import assert from'node:assert/strict';
import{mkdir,readFile,writeFile}from'node:fs/promises';
import{createHash}from'node:crypto';
import{execFileSync}from'node:child_process';
import{chromium,firefox,webkit,expect,type Page}from'@playwright/test';
import{type VillageMetrics,type EnvironmentMetrics,type AppearanceMetrics,type CharacterMetrics}from'@serrian/contracts';

type Observation={v?:VillageMetrics;e?:EnvironmentMetrics;a?:AppearanceMetrics;c?:CharacterMetrics;statuses:Record<string,string>;timeline:{scope:string;state:string;at:number}[]};
declare global{interface Window{__consolidation:Observation}}
const channel=process.env.PREVIEW_BROWSER??'chrome';
const adapter=process.env.PREVIEW_ADAPTER_LUID;
if(adapter)assert(/^-?\d+,\d+$/.test(adapter),'Expected local DXGI high,low LUID');
const out=(process.env.PREVIEW_EVIDENCE_ROOT??'.local/evidence/v0.0.7/consolidation')+'/'+channel;
await mkdir(out,{recursive:true});
const hashes=async()=>Object.fromEntries(await Promise.all(['apps/web/public/game/index.pck','apps/web/public/game/index.wasm','apps/web/public/game/preview-bridge.js','apps/web/public/game/preview-config.js','apps/web/.next/BUILD_ID','apps/server/dist/server.js','apps/server/dist/village.js'].map(async p=>[p,createHash('sha256').update(await readFile(p)).digest('hex')])));
const before=await hashes();
const roadWorld=JSON.parse(await readFile('assets/scenes/consolidation/world.json','utf8'))as{worldId:string;chunkSizeM:number};
const browser=channel==='firefox'?await firefox.launch({headless:true}):channel==='webkit'?await webkit.launch({headless:true}):await chromium.launch({headless:true,...(channel==='chromium'?{}:{channel}),...(adapter?{args:['--use-gl=angle','--use-angle=d3d11','--use-adapter-luid='+adapter]}:{})});
const errors:string[]=[],checks:string[]=[],samples:unknown[]=[],startups:unknown[]=[];
const capture=()=>{
 window.__consolidation={timeline:[],statuses:{}};
 window.addEventListener('message',e=>{
  if(e.origin!==location.origin||e.source!==document.querySelector('iframe')?.contentWindow)return;
  const m=e.data,s=window.__consolidation;
  if(m.type==='client.village-metrics')s.v=m.metrics;
  if(m.type==='client.environment-metrics')s.e=m.metrics;
  if(m.type==='client.appearance-metrics')s.a=m.metrics;
  if(m.type==='client.character-metrics')s.c=m.metrics;
  if(m.type==='client.status'){s.statuses[m.scope]=m.state;if(s.timeline.length<100)s.timeline.push({scope:m.scope,state:m.state,at:performance.now()});}
 });
};
const context=await browser.newContext({viewport:{width:1440,height:1100}});await context.addInitScript(capture);
let page=await context.newPage();
const watch=(p:Page)=>{p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text());});};watch(page);
const button=(name:string)=>page.getByRole('button',{name,exact:true});
const state=()=>page.evaluate(()=>window.__consolidation);
const frame=()=>page.frames().find(f=>f.url().includes('/game/'))!;
async function ready(){await expect(page.getByTestId('preview-state')).toHaveText('Environment ready',{timeout:60000});await expect.poll(async()=>(await state()).v?.valid&&((await state()).e?.fps??0)>0,{timeout:15000}).toBe(true);}
async function enter(kind:string){await page.evaluate(()=>{window.__consolidation={timeline:[],statuses:{}};});const began=Date.now();await button('Launch environment').click();await ready();startups.push({kind,wallMs:Date.now()-began});}
async function nativeMemory(){
 if(process.platform!=='win32'||channel==='firefox'||channel==='webkit')return null;
 const session=await browser.newBrowserCDPSession();
 try{
  const processes=await session.send('SystemInfo.getProcessInfo')as{processInfo:{id:number;type:string;cpuTime:number}[]};
  const ids=processes.processInfo.map(x=>Number(x.id)).filter(x=>Number.isSafeInteger(x)&&x>0);
  assert(ids.length>0&&ids.length<=32,'Unexpected owned browser process set');
  // Only numeric PIDs from this disposable browser's own CDP session enter code.
  // No global Chrome enumeration or personal-browser command lines are read.
  const code=`Get-Process -Id ${ids.join(',')} -ErrorAction SilentlyContinue | Select-Object Id,WorkingSet64,PrivateMemorySize64 | ConvertTo-Json -Compress`;
  const value=JSON.parse(execFileSync('powershell.exe',['-NoProfile','-NonInteractive','-Command',code],{encoding:'utf8',windowsHide:true,timeout:10000}));
  const rows=(Array.isArray(value)?value:[value])as{Id:number;WorkingSet64:number;PrivateMemorySize64:number}[];
  return{processes:rows,privateCommitSumBytes:rows.reduce((a,b)=>a+b.PrivateMemorySize64,0),workingSetSumBytes:rows.reduce((a,b)=>a+b.WorkingSet64,0),scope:'Own Chromium CDP process set; sampled after the frame snapshot. Private commit is not physical/GPU residency; working-set sum may double-count shared pages. Helper overhead is outside startup and follows frame observations.'};
 }catch(error){return{unavailable:String(error)};}finally{await session.detach();}
}
async function sample(label:string){
 await command('Reset frame window');await page.evaluate(()=>scrollTo(0,0));const windowStart=await state(),windowBegan=Date.now();await page.waitForTimeout(5000);await expect.poll(async()=>(await state()).v?.frameSampleCount,{timeout:30000}).toBeGreaterThanOrEqual(30);
 const s=await state(),v=s.v!,e=s.e!,a=s.a!;
 assert(v.valid&&v.animationReady&&v.physicalChunks<=49&&v.physicalCache<=64);
 assert.equal(v.actorSkeletons,v.actors);assert.equal(v.actorPlayers,v.actors);
 assert.equal(v.actorCreations-v.actorDisposals,v.actors-1);
 assert.equal(v.adapterCreations-v.adapterDisposals,v.physicalChunks);
 assert(e.loadedChunks<=49&&e.peakSceneChunks<=98&&e.cacheEntries<=32);
 if(e.quality==='low')assert(e.cacheBytes<=33554432);
 const resources=await frame().evaluate(()=>{const r=performance.getEntriesByType('resource')as PerformanceResourceTiming[];return{entries:r.length,encodedBytes:r.reduce((a,b)=>a+b.encodedBodySize,0),transferBytes:r.reduce((a,b)=>a+b.transferSize,0),slowest:[...r].sort((a,b)=>b.duration-a.duration).slice(0,5).map(x=>({path:new URL(x.name).pathname,durationMs:x.duration,encodedBytes:x.encodedBodySize}))};});
 const heap=await frame().evaluate(()=>{const m=(performance as Performance&{memory?:{usedJSHeapSize:number;totalJSHeapSize:number}}).memory;return m?{usedJSHeapSize:m.usedJSHeapSize,totalJSHeapSize:m.totalJSHeapSize}:null;});
 const poseWindow={wallMs:Date.now()-windowBegan,nativeFrameSamples:v.frameSampleCount,physicsTicks:v.backgroundPhysicsTicks-windowStart.v!.backgroundPhysicsTicks,poseBatches:v.backgroundPoseBatches-windowStart.v!.backgroundPoseBatches,actorPoseSteps:v.backgroundPoseSteps-windowStart.v!.backgroundPoseSteps,lastConsumedSimulationSeconds:v.backgroundAnimationDelta};
 assert(poseWindow.poseBatches<=poseWindow.nativeFrameSamples,'Background poses were evaluated more than once per rendered frame');
 const nativeProcessMemory=label.startsWith('soak-landmark')||/^(?:standard|low)-(?:13|24)-actors$/.test(label)?await nativeMemory():null;
 const result={label,...s,poseWindow,resources,partialJsHeap:heap,nativeProcessMemory};samples.push(result);
 console.log(`${channel}: ${label}: ${e.fps}fps / P95 ${e.frameP95Ms.toFixed(2)}ms(n=${v.frameSampleCount}) / ${v.visibleActors}/${v.actors} centers / ${a.drawCalls} draws / ${v.uniqueActorMeshes} meshes / ${v.uniqueActorMaterials} materials / ${v.actorSkinBindings} actor-Skin bindings`);
 return result;
}
async function count(n:number){await page.getByLabel('Background travelers',{exact:true}).selectOption(String(n-1));await expect.poll(async()=>(await state()).v?.actors,{timeout:45000}).toBe(n);await expect.poll(async()=>(await state()).v?.visibleActors,{timeout:15000}).toBe(n);}
async function command(name:string){const sequence=(await state()).v!.sequence;await button(name).click();await page.evaluate(()=>scrollTo(0,0));await expect.poll(async()=>(await state()).v!.sequence,{timeout:15000}).toBeGreaterThan(sequence);}
async function keyboard(keys:string[],ms:number){await frame().locator('canvas').focus();for(const key of keys)await page.keyboard.down(key);await page.waitForTimeout(ms);for(const key of [...keys].reverse())await page.keyboard.up(key);await page.waitForTimeout(600);}
async function travel(name:string){await command(name);await expect.poll(async()=>(await state()).v!.navigationState,{timeout:60000}).toBe('arrived');}
async function roadSupport(x:number){
 const key=roadWorld.worldId+':'+Math.floor(x/roadWorld.chunkSizeM)+':'+Math.floor(5/roadWorld.chunkSizeM);
 await expect.poll(async()=>{const s=await state();return s.e!.loadedKeys.includes(key)&&s.statuses.physical==='ok';},{timeout:30000}).toBe(true);
}
async function roadTo(targetX:number){
 // Fixed-duration keyboard travel can pause at streaming boundaries. Use real
 // UI destinations within currently loaded support for the remaining road trip;
 // an unloaded global destination is correctly rejected by the local navigator.
 for(let step=0;step<24;step++){
  const x=(await state()).c!.position[0]!;
  if(Math.abs(x-targetX)<.25)return;
  const next=x+Math.max(-12,Math.min(12,targetX-x));
  await roadSupport(next);
  await page.getByLabel('Destination X',{exact:true}).fill(String(next));
  await page.getByLabel('Destination Z',{exact:true}).fill('5');
  await command('Travel to destination');
  await expect.poll(async()=>(await state()).v!.navigationState,{timeout:60000}).toBe('arrived');
 }
 throw Error('Bounded loaded-support road stages did not reach '+targetX);
}
let renderer:unknown,healthyErrors:string[]=[];
let soak:unknown=null;
try{
 await page.goto('http://127.0.0.1:3100/consolidation');
 const website=await page.evaluate(()=>{const n=performance.getEntriesByType('navigation')[0]as PerformanceNavigationTiming;return{domContentLoadedMs:n.domContentLoadedEventEnd,durationMs:n.duration,responseEndMs:n.responseEnd};});
 await enter('cold-standard');await sample('cold-standard');
 renderer=await frame().evaluate(()=>{const gl=document.querySelector('canvas')!.getContext('webgl2'),d=gl?.getExtension('WEBGL_debug_renderer_info');return gl&&d?{vendor:gl.getParameter(d.UNMASKED_VENDOR_WEBGL),renderer:gl.getParameter(d.UNMASKED_RENDERER_WEBGL)}:null;});
 if(process.env.PREVIEW_GPU_EXPECT)assert(JSON.stringify(renderer).includes(process.env.PREVIEW_GPU_EXPECT),'Requested GPU was not demonstrated by actual WebGL renderer');
 for(let i=1;i<=3;i++){await button('Exit environment').click();await expect(page.locator('iframe')).toHaveCount(0);await enter('warm-standard-'+i);await sample('warm-standard-'+i);}
 checks.push('expanded registered world completes cold and three real warm launches with one foreground rig');
 let retained:VillageMetrics['actorInstances'][number]|undefined;
 for(const n of[1,2,4,8,12,13,24]){await count(n);const row=await sample(`standard-${n}-actors`);if(retained){assert.equal(row.v!.actorInstances[1]!.skeleton,retained.skeleton);assert.equal(row.v!.actorInstances[1]!.player,retained.player);}if(n===2)retained=row.v!.actorInstances[1];if(n===13||n===24)await frame().locator('canvas').screenshot({path:out+`/standard-${n}-actors.png`});}
 checks.push('one/two/four/eight/twelve/thirteen/twenty-four local actors have actual independent rigs/players and all centers in frustum');
 const full=await state();await count(13);await count(1);await count(13);await count(4);await count(1);const reduced=await sample('count-reduction-retains-one');
 assert.equal(reduced.v!.actorSkeletons,1);assert(reduced.v!.actorDisposals>full.v!.actorDisposals);
 checks.push('repeated pool growth/reduction balances actual ownership and disposals');
 await page.getByLabel('Base body',{exact:true}).selectOption('serrian.appearance.body-female');await expect.poll(async()=>(await state()).a?.selection.body,{timeout:30000}).toBe('serrian.appearance.body-female');
 await button('Armor study').click();await expect.poll(async()=>(await state()).a?.selection.slots.outer,{timeout:30000}).toBe('serrian.appearance.cuirass');
 await page.getByLabel('Right hand prop',{exact:true}).selectOption('serrian.appearance.staff');await page.getByLabel('Left hand prop',{exact:true}).selectOption('serrian.appearance.shield');await expect.poll(async()=>(await state()).v?.carry,{timeout:30000}).toBe('staff-shield');
 await count(13);await sample('female-armored-staff-shield-13');
 await page.getByText('Compare movement',{exact:true}).click();await command('V0.0.6 shield carry');await expect.poll(async()=>(await state()).v?.animationRefinement).toBe(false);await command('Refined shield carry');await expect.poll(async()=>(await state()).v?.animationRefinement).toBe(true);
 await page.getByText('Preview measurements',{exact:true}).click();await button('Pause skeletal animation').click();await expect.poll(async()=>(await state()).c?.animationEnabled).toBe(false);await sample('thirteen-animation-paused');await button('Resume skeletal animation').click();await page.getByText('Preview measurements',{exact:true}).click();
 checks.push('female modular armor, occupied props, reversible matched carry and paused-animation comparison remain functional');
 const soakSeconds=Number(process.env.CONSOLIDATION_SOAK_SECONDS??0);
 assert(Number.isFinite(soakSeconds)&&soakSeconds>=0&&soakSeconds<=900,'Soak duration must be bounded to0–900seconds');
 if(soakSeconds>0){
  const began=Date.now(),landmarks:unknown[]=[];let loops=0;
  await button('Run mode').click();
  while(Date.now()-began<soakSeconds*1000){
   await count(loops%2?24:13);
   await travel('Tavern doorstep');
   if(!(await state()).v!.doors.find(d=>d.id==='tavern-door')!.open)await command('Use nearby door');
   await travel('Inside tavern');
   const targetBody=loops%2?'serrian.appearance.body-female':'serrian.appearance.body';
   await page.getByLabel('Base body',{exact:true}).selectOption(targetBody);
   await expect.poll(async()=>(await state()).a!.selection.body,{timeout:30000}).toBe(targetBody);
   await button(loops%2?'Armor study':'Traveler').click();
   await page.getByLabel('Right hand prop',{exact:true}).selectOption(loops%2?'serrian.appearance.staff':'serrian.appearance.sword');
   await page.getByLabel('Left hand prop',{exact:true}).selectOption(loops%2?'serrian.appearance.shield':'');
   await page.getByLabel('Graphical quality',{exact:true}).selectOption(loops%2?'standard':'low');
   await expect.poll(async()=>(await state()).e!.quality,{timeout:30000}).toBe(loops%2?'standard':'low');
   await expect.poll(async()=>(await state()).a!.selection.slots.right,{timeout:30000}).toBe(loops%2?'serrian.appearance.staff':'serrian.appearance.sword');
   if(loops===1){
    const position=(await state()).c!.position;
    await page.route('**/api/consolidation/physical/world',r=>r.fulfill({status:200,contentType:'application/json',body:'{"schemaVersion":999}'}));
    await command('Reload village');await expect.poll(async()=>(await state()).v!.valid,{timeout:30000}).toBe(false);
    await keyboard(['KeyW'],450);assert.deepEqual((await state()).c!.position,position);
    await page.unrouteAll({behavior:'wait'});await command('Reload village');await expect.poll(async()=>(await state()).v!.valid,{timeout:30000}).toBe(true);
   }
   await travel('Tavern doorstep');await command('Use nearby door');await travel('Village square');
   await travel('Woodland path');await keyboard(['Shift','KeyA'],18000);await roadTo(-90);assert((await state()).c!.position[0]!< -89.5);await keyboard(['Shift','KeyD'],18000);await roadTo(-18);await roadSupport(0);await travel('Village square');
   await count(1);await button('Zoom out').click();await button('Zoom in').click();
   const row=await sample('soak-landmark-'+loops);landmarks.push(row);loops++;
   assert.equal(errors.length,0,errors.join('\n'));
   console.log(`${channel}: exploration soak ${Math.round((Date.now()-began)/1000)}s / ${loops} complete loops`);
  }
  soak={requestedSeconds:soakSeconds,actualMs:Date.now()-began,loops,landmarks,conditions:'Continuous movement/expanded signed chunk crossings/interior entry+exit/body+wardrobe+weapon+quality changes/1-13-24 actor ownership/camera/malformed-world safe recovery. Snapshots at one-actor plaza landmarks; partial memory only. Background animation30Hz inLow, physics/foreground unchanged. Fault interception occurs after benchmark warm contexts and disables HTTP cache thereafter.'};
  checks.push('bounded sustained exploration completes repeated normalized landmarks without healthy errors or unbounded owned actor/chunk/texture caches');
 }
 await count(1);await button('Run mode').click();await travel('Tavern doorstep');await command('Use nearby door');await travel('Inside tavern');const inside=await state();
 for(let i=0;i<3;i++){await travel('Tavern doorstep');await travel('Inside tavern');}await sample('repeated-interior');assert((await state()).v!.interiorTransitions>=inside.v!.interiorTransitions+6);
 await travel('Tavern doorstep');await travel('Village square');await travel('Woodland path');
 await keyboard(['Shift','KeyA'],18000);const west=(await state()).c!.position;assert(west[0]!< -84);await sample('expanded-west');
 await keyboard(['Shift','KeyD'],18000);assert((await state()).c!.position[0]!>west[0]!+50);await sample('expanded-return');
 checks.push('expanded west/return travel crosses original limits with bounded partial chunk residency and repeated independent interior transitions');
 assert.equal(errors.length,0,errors.join('\n'));
 await button('Exit environment').click();await expect(page.locator('iframe')).toHaveCount(0);await context.close();
 const low=await browser.newContext({viewport:{width:1440,height:1100}});await low.addInitScript(capture);page=await low.newPage();watch(page);
 await page.goto('http://127.0.0.1:3100/consolidation');await page.getByLabel('Graphical quality',{exact:true}).selectOption('low');await enter('cold-low-new-context');
 for(const n of[1,2,4,8,12,13,24]){await count(n);const s=await sample(`low-${n}-actors`);assert.equal(s.v!.animationStepHz,30);if(n===13||n===24)await frame().locator('canvas').screenshot({path:out+`/low-${n}-actors.png`});}
 const lowPosition=(await state()).c!.position,lowHash=(await state()).v!.worldHash;
 await page.getByLabel('Graphical quality',{exact:true}).selectOption('standard');await expect.poll(async()=>(await state()).e?.quality,{timeout:30000}).toBe('standard');await page.getByLabel('Graphical quality',{exact:true}).selectOption('low');await expect.poll(async()=>(await state()).e?.quality,{timeout:30000}).toBe('low');await sample('low-after-dual-quality');assert.equal((await state()).v!.worldHash,lowHash);assert.deepEqual((await state()).c!.position,lowPosition);
 checks.push('fresh Low actor matrix and dual-quality retention preserve physical position/layout with bounded32MiB retained image estimate');
 healthyErrors=[...errors];assert.equal(healthyErrors.length,0,healthyErrors.join('\n'));
 await page.route('**/api/consolidation/physical/world',r=>r.fulfill({status:404,body:'Deliberate missing expanded world'}));const stable=(await state()).c!.position;await command('Reload village');await expect.poll(async()=>(await state()).v!.valid,{timeout:30000}).toBe(false);await keyboard(['KeyW'],450);assert.deepEqual((await state()).c!.position,stable);await page.unrouteAll({behavior:'wait'});await command('Reload village');await expect.poll(async()=>(await state()).v!.valid,{timeout:30000}).toBe(true);checks.push('expanded physical failure latches safe movement until explicit validated recovery');
 await button('Exit environment').click();await expect(page.locator('iframe')).toHaveCount(0);await low.close();
 for(const missing of['wasm','webgl']){
  const c=await browser.newContext();await c.addInitScript(kind=>{if(kind==='wasm')Object.defineProperty(window,'WebAssembly',{value:undefined});else{const get=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(this:HTMLCanvasElement,...args:Parameters<typeof get>){return args[0]==='webgl2'?null:Reflect.apply(get,this,args);}as typeof get;}},missing);
  const p=await c.newPage();await p.goto('http://127.0.0.1:3100/consolidation');await p.getByRole('button',{name:'Launch environment',exact:true}).click();await expect(p.getByTestId('preview-state')).toHaveText('Launch needs attention');await expect(p.locator('iframe')).toHaveCount(0);await expect(p.locator('.preview-overlay p[role="alert"]')).toContainText(missing==='wasm'?'WebAssembly':'WebGL 2');await c.close();
 }
 checks.push('missing WebAssembly and WebGL2 produce understandable errors without a runtime');
 assert.deepEqual(await hashes(),before);
 const injected=errors.slice(healthyErrors.length);assert(injected.every(e=>/\b404\b/.test(e)),injected.join('\n'));
 const report={measuredOn:new Date().toISOString(),browser:channel,version:browser.version(),renderer,website,checks,healthyErrors,expectedFaultInjectionErrors:injected,startups,samples,soak,applicationArtifactSha256:before,method:'Windows headless named engines, compiled local services, sequential profiles/contexts. Actor visibility is actual root scene visibility plus center-frustum inclusion, not GPU pixel-occlusion proof; review captures too. CPU adapter timers exclude engine skinning/rendering; memory counters partial. No connected players, actual Apple/mobile or low-end acceptance.'};
 await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify({browser:channel,checks:checks.length,startups,healthyErrors}));
}catch(error){await page.screenshot({path:out+'/failure.png',fullPage:true}).catch(()=>{});await writeFile(out+'/failure.json',JSON.stringify({error:String(error),checks,startups,samples,errors,state:await state().catch(()=>null)},null,2));console.error(error);await browser.close();process.exit(1);}finally{await browser.close();}
