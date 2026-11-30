import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {chromium,firefox,webkit,expect} from '@playwright/test';
import type {VillageMetrics,AppearanceMetrics,EnvironmentMetrics} from '@serrian/contracts';

// A long existing Village route exposes a rebuild teleport that the short lab
// routes cannot. Observe real browser positions; no fixture or native injection.
declare global {interface Window {__retention:{v?:VillageMetrics;a?:AppearanceMetrics;e?:EnvironmentMetrics}}}
const channel=process.env.PREVIEW_BROWSER??'chrome';
assert(['chrome','msedge','firefox','webkit'].includes(channel));
const out=(process.env.PREVIEW_EVIDENCE_ROOT??'.local/evidence/v0.0.7/background-state')+'/'+channel;
await mkdir(out,{recursive:true});
const fingerprint=async()=>createHash('sha256').update(await readFile('apps/web/public/game/index.pck')).digest('hex');
const before=await fingerprint(),observations:unknown[]=[],errors:string[]=[];
const browser=channel==='firefox'?await firefox.launch({headless:true}):channel==='webkit'?await webkit.launch({headless:true}):await chromium.launch({channel,headless:true});
const page=await browser.newPage({viewport:{width:1440,height:1100}});
await page.addInitScript(()=>{window.__retention={};window.addEventListener('message',e=>{if(e.origin!==location.origin||e.source!==document.querySelector('iframe')?.contentWindow)return;const m=e.data,s=window.__retention;if(m.type==='client.village-metrics')s.v=m.metrics;if(m.type==='client.appearance-metrics')s.a=m.metrics;if(m.type==='client.environment-metrics')s.e=m.metrics;});});
page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
const state=()=>page.evaluate(()=>window.__retention);
try{
 await page.goto('http://127.0.0.1:3100/village');await page.getByRole('button',{name:'Launch environment',exact:true}).click();
 await expect(page.getByTestId('preview-state')).toHaveText('Environment ready',{timeout:60000});
 await page.getByLabel('Background travelers',{exact:true}).selectOption('1');await expect.poll(async()=>(await state()).v?.actors).toBe(2);
 const world=JSON.parse(await readFile('assets/scenes/village/physical-world.json','utf8')) as {backgrounds:{id:string;speedMps:number}[]};
 const definition=world.backgrounds[0]!;
 for(const [label,control,value] of [['low','Graphical quality','low'],['standard','Graphical quality','standard'],['female','Base body','serrian.appearance.body-female'],['shield','Left hand prop','serrian.appearance.shield']] as const){
  // Wait away from the original spawn each time, so an old reset cannot pass.
  await expect.poll(async()=>(await state()).v?.backgroundPositions[0]?.position[0],{timeout:45000}).toBeLessThan(-11);
  const prior=await state(),began=Date.now();
  await page.getByLabel(control,{exact:true}).selectOption(value);await page.evaluate(()=>scrollTo(0,0));
  await expect.poll(async()=>(await state()).v?.backgroundStateTransfers,{timeout:30000}).toBeGreaterThan(prior.v!.backgroundStateTransfers);
  const after=await state(),elapsedMs=Date.now()-began;
  const p=prior.v!.backgroundPositions[0]!,q=after.v!.backgroundPositions[0]!;
  assert.equal(p.id,definition.id);assert.equal(q.id,p.id);
  const distance=Math.hypot(...q.position.map((v,i)=>v-p.position[i]!));
  const maxDistance=definition.speedMps*(elapsedMs/1000+.6)+.2;
  assert(distance<=maxDistance,`${label} teleported ${distance}m; movement bound ${maxDistance}m`);
  assert.equal(after.v!.worldHash,prior.v!.worldHash);assert(after.v!.valid);
  const rig=after.v!.actorInstances.find(x=>x.actor===p.id)!;assert(rig);
  await expect.poll(async()=>(await state()).v!.actorInstances.find(x=>x.actor===p.id)!.phase,{timeout:5000}).not.toBe(rig.phase);
  const advanced=await state();
  observations.push({label,elapsedMs,distanceM:distance,maxDistanceM:maxDistance,before:prior,after,advanced});
 }
 await page.getByRole('button',{name:'Exit environment',exact:true}).click();await expect(page.locator('iframe')).toHaveCount(0);
 assert.deepEqual(errors,[]);assert.equal(await fingerprint(),before);
 await writeFile(out+'/report.json',JSON.stringify({browser:channel,version:browser.version(),pckSha256:before,observations,errors,method:'Original long-route Village traveler observed away from spawn before each quality/body/equipment rebuild. Actual position displacement bounded by authored speed and elapsed time plus metrics publication tolerance; stable logical actor/world, continued phase, explicit teardown. This is graphical state preservation, not campaign persistence.'},null,2)+'\n');
 console.log(channel+': four long-route quality/body/equipment state transfers passed');
}catch(error){await writeFile(out+'/failure.json',JSON.stringify({error:String(error),observations,errors,state:await state().catch(()=>null)},null,2));throw error;}finally{await browser.close();}
