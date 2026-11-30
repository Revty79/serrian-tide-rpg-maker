import assert from "node:assert/strict";
import { readFile, writeFile, mkdir, rm } from "node:fs/promises";
import { existsSync } from "node:fs";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { chromium, firefox, webkit, expect } from "@playwright/test";
import { BRIDGE_VERSION, PRESENTATION_VERSION, type CharacterMetrics, type EnvironmentMetrics, type CharacterAsset, type EnvironmentWorld } from "@serrian/contracts";

declare global { interface Window {
  __characterLatest?: CharacterMetrics; __landscapeLatest?: EnvironmentMetrics;
  __characterCompletions: number; __landscapeCompletions: number;
  __characterHistory: { when: number; metrics: CharacterMetrics; landscapeLoading: boolean }[];
  __landscapeLoading: boolean;
} }
const channel = process.env.PREVIEW_BROWSER ?? "chrome";
if (!["chrome", "msedge", "chromium", "firefox", "webkit"].includes(channel)) throw new Error("Unknown PREVIEW_BROWSER");
for (const revision of [9001, 9002]) for (const quality of ["standard", "low"]) assert(!existsSync(`assets/runtime/character/traveler-r${revision}-${quality}.glb`), "Restore interrupted-run metadata and archive only known unregistered test GLBs before testing");
const output = `${process.env.PREVIEW_EVIDENCE_ROOT ?? ".local/evidence/v0.0.3"}/${channel}`;
await mkdir(output + "/recovery", { recursive: true });
const paths = { asset: "assets/manifests/character.json", provenance: "assets/licenses/character-provenance.json" };
const original = Object.fromEntries(await Promise.all(Object.entries(paths).map(async ([name, path]) => [name, await readFile(path)]))) as Record<keyof typeof paths, Buffer>;
for (const name of Object.keys(paths) as (keyof typeof paths)[]) await writeFile(output + "/recovery/" + name + ".json", original[name]);
const asset = JSON.parse(original.asset.toString()) as CharacterAsset;
const world = JSON.parse(await readFile("assets/scenes/environment/world.json", "utf8")) as EnvironmentWorld;
const artifactPaths = ["apps/web/public/game/index.wasm", "apps/web/public/game/index.pck", "apps/web/public/game/index.js", "apps/web/public/game/preview-bridge.js", "apps/web/public/game/preview-config.js", "apps/web/.next/BUILD_ID", "apps/server/dist/index.js", "apps/server/dist/server.js", "apps/server/dist/artwork.js", "apps/server/dist/environment.js", "apps/server/dist/character.js"];
const hashes = async () => Object.fromEntries(await Promise.all(artifactPaths.map(async path => [path, createHash("sha256").update(await readFile(path)).digest("hex")])));
const before = await hashes();
const browser = channel === "firefox" ? await firefox.launch({ headless: true }) : channel === "webkit" ? await webkit.launch({ headless: true }) : await chromium.launch({ headless: true, ...(channel === "chromium" ? {} : { channel }) });
const context = await browser.newContext({ viewport: { width: 1440, height: 1100 } });
function installCapture() {
  window.__characterCompletions = 0; window.__landscapeCompletions = 0; window.__characterHistory = []; window.__landscapeLoading = false;
  window.addEventListener("message", event => {
    if (event.origin !== location.origin || event.source !== document.querySelector("iframe")?.contentWindow) return;
    const message = event.data;
    if (message?.type === "client.character-metrics") {
      window.__characterLatest = message.metrics; window.__characterHistory.push({ when: performance.now(), metrics: message.metrics, landscapeLoading: window.__landscapeLoading });
      if (window.__characterHistory.length > 600) window.__characterHistory.shift();
    }
    if (message?.type === "client.environment-metrics") window.__landscapeLatest = message.metrics;
    if (message?.type === "client.status" && message.scope === "character" && message.state !== "loading") window.__characterCompletions++;
    if (message?.type === "client.status" && message.scope === "artwork") { window.__landscapeLoading = message.state === "loading"; if (message.state !== "loading") window.__landscapeCompletions++; }
  });
}
await context.addInitScript(installCapture);
const page = await context.newPage(), errors: string[] = [], checks: string[] = [];
page.on("pageerror", e => errors.push(e.message)); page.on("console", m => { if (m.type() === "error") errors.push(m.text()); });
const startups: { kind: string; wallMs: number }[] = [];
const samples: { label: string; character: CharacterMetrics; environment: EnvironmentMetrics; resources: unknown; partialJsHeap: unknown }[] = [];
const character = () => page.evaluate(() => window.__characterLatest);
const landscape = () => page.evaluate(() => window.__landscapeLatest);
async function verified(target = page) {
  await expect(target.getByTestId("preview-state")).toHaveText("Environment ready", { timeout: 60000 });
  await expect(target.getByRole("status").filter({ hasText: "Traveler verified" })).toBeVisible({ timeout: 45000 });
  await expect(target.getByRole("status").filter({ hasText: "Environment verified" })).toBeVisible({ timeout: 45000 });
  await expect(target.locator("iframe")).toHaveCount(1);
}
async function sample(label: string, settle = 4000) {
  await page.evaluate(() => scrollTo(0, 0)); await page.waitForTimeout(settle);
  const frame = page.frames().find(f => f.url().includes("/game/"))!;
  const resources = await frame.evaluate(() => performance.getEntriesByType("resource").map(raw => { const e = raw as PerformanceResourceTiming; return { path: new URL(e.name).pathname, transferBytes: e.transferSize, encodedBytes: e.encodedBodySize, decodedBytes: e.decodedBodySize, durationMs: e.duration }; }));
  const partialJsHeap = await frame.evaluate(() => { const m = (performance as Performance & { memory?: { usedJSHeapSize: number; totalJSHeapSize: number; jsHeapSizeLimit: number } }).memory; return m ? { usedJSHeapSize: m.usedJSHeapSize, totalJSHeapSize: m.totalJSHeapSize, jsHeapSizeLimit: m.jsHeapSizeLimit } : null; });
  const c = (await character())!, e = (await landscape())!; assert(c && e); assert.equal(c.liveCharacters, 1); assert(c.templateCacheEntries <= 2); assert(e.loadedChunks <= 49 && e.peakSceneChunks <= 98 && e.cacheEntries <= 32 && e.cacheBytes <= 100663296);
  samples.push({ label, character: c, environment: e, resources, partialJsHeap }); return { c, e };
}
async function enter(kind: string) {
  await page.evaluate(() => { delete window.__characterLatest; delete window.__landscapeLatest; });
  const began = Date.now(); await page.getByRole("button", { name: "Launch environment", exact: true }).click(); await verified();
  await expect(page.getByRole("status").filter({ hasText: "independent server verified" })).toBeVisible({ timeout: 10000 });
  await expect.poll(async () => (await landscape())?.fps, { timeout: 10000 }).toBeGreaterThan(0);
  startups.push({ kind, wallMs: Date.now() - began }); const result = await sample(kind);
  console.log(`${channel}: ${kind} ${startups.at(-1)!.wallMs}ms; ${result.e.fps}FPS; ${result.c.bones} bones; ${result.c.triangles} triangles`); return result;
}
async function screenshot(name: string) { await page.evaluate(() => scrollTo(0, 0)); await page.waitForTimeout(200); await page.screenshot({ path: output + "/" + name + ".png", fullPage: true }); }
async function focus() { await page.frames().find(f => f.url().includes("/game/"))!.locator("canvas").focus(); }
async function move(keys: string[], milliseconds: number) { await focus(); for (const key of keys) await page.keyboard.down(key); await page.waitForTimeout(milliseconds); for (const key of [...keys].reverse()) await page.keyboard.up(key); await expect.poll(async () => (await character())?.speedMps, { timeout: 10000 }).toBe(0); }
async function reloadCharacter() { const count = await page.evaluate(() => window.__characterCompletions); await page.getByRole("button", { name: "Reload character", exact: true }).click(); await expect.poll(() => page.evaluate(() => window.__characterCompletions), { timeout: 45000 }).toBeGreaterThan(count); await verified(); }
async function reloadEnvironment() { const count = await page.evaluate(() => window.__landscapeCompletions); await page.getByRole("button", { name: "Reload environment", exact: true }).click(); await expect.poll(() => page.evaluate(() => window.__landscapeCompletions), { timeout: 45000 }).toBeGreaterThan(count); await expect(page.getByRole("status").filter({ hasText: "Environment verified" })).toBeVisible(); }
async function restore() { for (const [name, path] of Object.entries(paths)) await writeFile(path, original[name as keyof typeof paths]); }
const distance = (a: number[], b: number[]) => Math.hypot(a[0]! - b[0]!, a[2]! - b[2]!);
try {
  await page.goto("http://127.0.0.1:3100/character"); const cold = await enter("cold-new-context");
  assert.equal(errors.length, 0, errors.join("\n")); assert.equal(cold.c.bones, 53); assert.equal(cold.c.skinnedMeshes, 17); assert.equal(cold.c.modelDownloads, 1); assert.equal(cold.c.modelImports, 1);
  const frame = page.frames().find(f => f.url().includes("/game/"))!;
  const renderer = await frame.evaluate(() => { const gl = document.querySelector("canvas")!.getContext("webgl2")!, ext = gl.getExtension("WEBGL_debug_renderer_info"); return { renderer: gl.getParameter(ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER), vendor: gl.getParameter(ext ? ext.UNMASKED_VENDOR_WEBGL : gl.VENDOR) }; });
  await screenshot("traveler-standard"); checks.push("actual Godot Web GLB import, registered53-bone skin,17 separate meshes, independent server probe and single live actor");
  const idle = (await character())!; await page.waitForTimeout(1300); assert.notEqual((await character())!.poseHash, idle.poseHash); assert.equal((await character())!.animation, "Idle"); assert.equal(distance((await character())!.position, idle.position), 0);
  checks.push("native idle pose advances while world-space actor position stays fixed");
  // Measure warm cache entries before any request routing disables HTTP cache.
  await page.getByRole("button", { name: "Exit environment", exact: true }).click();
  for (let i = 1; i <= 3; i++) { await enter("warm-reentry-" + i); await page.getByRole("button", { name: "Exit environment", exact: true }).click(); await expect(page.locator("iframe")).toHaveCount(0); }
  await enter("movement-session");
  const origin = (await character())!; await move(["KeyD"], 1800); const straight = (await character())!; const straightDistance = distance(origin.position, straight.position);
  const beforeDiagonal = (await character())!; await move(["KeyD", "KeyS"], 1800); const diagonal = (await character())!; assert(Math.abs(distance(beforeDiagonal.position, diagonal.position) - straightDistance) < .35);
  assert(Math.abs(diagonal.yaw - straight.yaw) > .2); checks.push("real WASD motion normalizes diagonal speed, turns the3D actor smoothly and returns to native idle");
  await move(["ArrowLeft"], 1600); const arrow = (await character())!; assert(arrow.position[0]! < diagonal.position[0]! - 2); checks.push("real arrow keys control the same local movement state");
  await focus(); await page.keyboard.down("Shift"); await page.keyboard.down("KeyD"); await expect.poll(async () => (await character())?.gait).toBe("run"); await expect.poll(async () => (await character())?.animation).toBe("Run"); await expect.poll(async () => (await character())?.speedMps).toBeGreaterThan(3.4); await screenshot("traveler-running"); await page.keyboard.up("KeyD"); await page.keyboard.up("Shift"); await expect.poll(async () => (await character())?.gait).toBe("idle");
  checks.push("actual Shift run uses native Run clip and explicit noncanonical3.6m/s demonstration mode");
  await focus(); await page.keyboard.down("KeyW"); await expect.poll(async () => (await character())?.gait).toBe("walk"); await expect.poll(async () => (await character())?.animation).toBe("Walk");
  const escapeSample = await page.evaluate(() => window.__characterHistory.length); await page.keyboard.press("Escape"); await expect(page.getByRole("button", { name: "Exit environment" })).toBeFocused();
  await expect.poll(() => page.evaluate(() => window.__characterHistory.length)).toBeGreaterThan(escapeSample); await expect.poll(async () => (await character())?.speedMps).toBe(0); const escaped = (await character())!;
  // Keep the physical key held while comparing fresh post-Escape samples. The
  // previous snapshot could precede Escape by almost1s and falsely report drift.
  await page.waitForTimeout(1300); assert(distance((await character())!.position, escaped.position) < .01); await page.keyboard.up("KeyW");
  checks.push("Escape and canvas focus loss release held movement and return accessible website focus");
  const inspected = (await character())!; await page.getByRole("button", { name: "Inspect environment", exact: true }).click(); await expect.poll(async () => (await character())?.cameraMode).toBe("inspect"); await focus(); await page.keyboard.press("ArrowRight"); await page.waitForTimeout(1400); assert(distance((await character())!.position, inspected.position) < .05);
  await page.getByRole("button", { name: "Control traveler", exact: true }).click(); await expect.poll(async () => (await character())?.cameraMode).toBe("follow"); await expect.poll(async () => (await character())?.followingErrorM).toBeLessThan(.2);
  const zoom = (await landscape())!.zoom; await page.getByRole("button", { name: "Zoom in", exact: true }).click(); await expect.poll(async () => (await landscape())?.zoom).toBe(zoom - 1); await page.getByRole("button", { name: "Zoom out", exact: true }).click(); await expect.poll(async () => (await landscape())?.zoom).toBe(zoom);
  checks.push("free inspection pans without moving the character; returning follows smoothly and orthographic zoom stays independent");
  // Long physical-key travel crosses both signs while asynchronous nearby chunks
  // change. The actor is not one of the nodes owned/replaced by those chunks.
  const boundary = (await landscape())!.inspection!; await page.evaluate(() => { window.__characterHistory = []; });
  // Add bounded latency to one valid new chunk in each signed outer row. Fast
  // local metadata loads otherwise finish between 1Hz bone samples. Startup
  // measurements above remain unthrottled; every original byte/hash is retained.
  await page.route("**/api/environment/chunks/*.json", async r => { if (/-zp0-/.test(r.request().url())) await new Promise(resolve => setTimeout(resolve, 1800)); await r.continue(); });
  await focus(); await page.keyboard.down("Shift"); await page.keyboard.down("KeyD"); await expect.poll(async () => (await character())!.position[0], { timeout: 14000 }).toBeGreaterThan(18); await page.keyboard.up("KeyD");
  await page.keyboard.down("KeyA"); await expect.poll(async () => (await character())!.position[0], { timeout: 20000 }).toBeLessThan(-18); await page.keyboard.up("KeyA");
  await page.keyboard.down("KeyD"); await expect.poll(async () => (await character())!.position[0], { timeout: 13000 }).toBeGreaterThan(0); await page.keyboard.up("KeyD"); await page.keyboard.up("Shift"); await expect.poll(async () => (await character())?.speedMps).toBe(0); await verified();
  const crossed = await sample("signed-x-chunk-travel"); assert(crossed.e.addedChunks > cold.e.addedChunks && crossed.e.removedChunks > 0); assert.equal(crossed.e.inspection!.x, boundary.x); assert.equal(crossed.e.inspection!.z, boundary.z); assert.equal(crossed.c.modelImports, 1);
  const history = await page.evaluate(() => window.__characterHistory); assert(history.some(h => h.landscapeLoading && h.metrics.speedMps > .5), "Movement continues during successful asynchronous preload");
  // A fast stream can complete between 1Hz metrics. Require a moving native pose
  // observed during loading and changed poses on both adjacent samples, rather
  // than requiring two metrics inside a sub-second network transaction.
  assert(history.some((h, i) => h.landscapeLoading && h.metrics.speedMps > .5 && history[i - 1] && history[i + 1] && history[i - 1]!.metrics.poseHash !== h.metrics.poseHash && history[i + 1]!.metrics.poseHash !== h.metrics.poseHash), "Native moving pose advances before, during and after successful preload"); assert(history.every(h => h.metrics.position[1] === 0));
  await page.unrouteAll({ behavior: "wait" });
  await screenshot("chunk-travel"); checks.push("real positive/negative X boundary travel with1800ms valid outer-row chunk latency loads/unloads bounded chunks with continuing skeletal poses, stable actor y0 and unchanged environment anchor");
  await focus(); await page.keyboard.down("Shift"); await page.keyboard.down("KeyW"); await expect.poll(async () => (await character())!.position[2], { timeout: 16000 }).toBeLessThan(-18); await page.keyboard.up("KeyW"); await page.keyboard.down("KeyS"); await expect.poll(async () => (await character())!.position[2], { timeout: 20000 }).toBeGreaterThan(18); await page.keyboard.up("KeyS"); await page.keyboard.up("Shift"); await expect.poll(async () => (await character())?.speedMps).toBe(0); await move(["Shift", "KeyW"], 5000); await verified();
  checks.push("real negative/positive Z chunk travel preserves the actor and model without full-world allocation or reset");
  const beforeQuality = (await character())!; await page.getByLabel("Graphical quality").selectOption("low"); await expect.poll(async () => (await character())?.quality, { timeout: 45000 }).toBe("low"); await verified(); const low = await sample("reduced-quality"); assert(distance(low.c.position, beforeQuality.position) < .001); assert.equal(low.c.bones, beforeQuality.bones); assert(low.c.triangles < beforeQuality.triangles); assert(low.c.modelBytes < beforeQuality.modelBytes); await screenshot("traveler-low");
  await page.getByLabel("Graphical quality").selectOption("standard"); await expect.poll(async () => (await character())?.quality, { timeout: 45000 }).toBe("standard"); await verified(); assert.equal((await character())!.modelImports, low.c.modelImports); assert.equal((await character())!.modelDownloads, low.c.modelDownloads);
  checks.push("separate reduced GLB and384px scenery preserve coordinates/profile; standard return reuses bounded native templates/textures");
  const recreation = (await character())!; for (let i = 0; i < 3; i++) await reloadCharacter(); const recreated = (await character())!; assert.equal(recreated.creations, recreation.creations + 3); assert.equal(recreated.disposals, recreation.disposals + 3); assert.equal(recreated.modelImports, recreation.modelImports); assert(distance(recreated.position, recreation.position) < .001); await sample("three-character-recreations");
  checks.push("three actual PackedScene/Skeleton/AnimationPlayer recreations dispose the old live actor model and preserve position with bounded cache reuse");
  await page.getByText("Preview measurements", { exact: true }).click(); await sample("animation-on"); await page.getByRole("button", { name: "Pause skeletal animation", exact: true }).click(); await expect.poll(async () => (await character())?.animationEnabled).toBe(false); const paused = await sample("animation-off"); await page.waitForTimeout(1300); assert.equal((await character())!.poseHash, paused.c.poseHash); await page.getByRole("button", { name: "Resume skeletal animation", exact: true }).click(); await sample("animation-resumed");
  checks.push("animation-on/off/resumed samples use real native skeletal evaluation and verify frozen versus advancing bone poses");
  // Data-only revision after all selected application artifacts were built.
  const registered = (await character())!; execFileSync(process.execPath, ["--import", "tsx", "scripts/character.ts", "revision", "9001"], { stdio: "pipe" }); await reloadCharacter(); const revised = (await character())!; assert.equal(revised.revision, 9001); assert.notEqual(revised.modelHash, registered.modelHash); assert.equal(revised.modelImports, registered.modelImports + 1); assert.equal(revised.modelDownloads, registered.modelDownloads + 1); assert(distance(revised.position, registered.position) < .001); assert.deepEqual(await hashes(), before); await screenshot("runtime-revision"); await restore(); await reloadCharacter();
  checks.push("post-build immutable GLB material revision downloads/imports live with identical game/web/server hashes and stable world coordinates");
  await page.getByRole("button", { name: "Exit environment", exact: true }).click(); await expect(page.locator("iframe")).toHaveCount(0);
  await enter("responsive-check");
  const healthyErrors = [...errors]; assert.equal(healthyErrors.length, 0, healthyErrors.join("\n"));
  for (const kind of ["bad-manifest", "cached-statistics", "corrupt-model", "missing-model"]) {
    if (kind === "bad-manifest") await page.route("**/api/character/manifest", r => r.fulfill({ status: 200, contentType: "application/json", body: '{"schemaVersion":999}' }));
    else await page.route("**/api/character/manifest", r => { const bad = structuredClone(asset), v = bad.variants.find(v => v.quality === "standard")!; if (kind === "cached-statistics") v.stats.triangles++; else v.sha256 = "0".repeat(64); return r.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(bad) }); });
    if (kind === "missing-model") await page.route("**/api/character/models/*.glb", r => r.fulfill({ status: 404, body: "Injected missing character" }));
    const retained = (await character())!; await page.getByRole("button", { name: "Reload character", exact: true }).click(); await expect(page.getByRole("status").filter({ hasText: "previous character and position are retained" })).toBeVisible({ timeout: 45000 }); assert.equal((await character())!.modelHash, retained.modelHash); assert(distance((await character())!.position, retained.position) < .001); await expect(page.locator("iframe")).toHaveCount(1); await page.unrouteAll({ behavior: "wait" }); await reloadCharacter(); checks.push(kind + ": last validated character/position retained and explicit reload recovered");
  }
  const missing = world.chunks.find(c => c.x === 1 && c.z === 0)!;
  await page.route("**/api/environment/world", r => r.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ ...world, chunks: world.chunks.filter(c => c !== missing) }) })); await reloadEnvironment();
  await focus(); await page.keyboard.down("Shift"); await page.keyboard.down("KeyD"); await expect.poll(async () => (await character())?.blocked, { timeout: 16000 }).toBe(true); const blocked = (await character())!; assert(blocked.position[0]! < 16 && blocked.position[0]! > 15); await expect(page.getByRole("status").filter({ hasText: "Travel paused at unavailable landscape" })).toBeVisible(); await page.keyboard.up("KeyD"); await page.keyboard.up("Shift"); await page.unrouteAll({ behavior: "wait" }); await reloadEnvironment(); await move(["KeyD"], 1200); assert((await character())!.position[0]! > 16); checks.push("missing required terrain stops local travel at its safe boundary, explains recovery and resumes without resetting the actor");
  const stable = (await character())!;
  await page.evaluate(({ version, presentation }) => { const f = document.querySelector("iframe")!, id = new URL(f.src).searchParams.get("instanceId"); f.contentWindow!.postMessage({ type: "host.character-intent", bridgeVersion: version, instanceId: id, presentationVersion: presentation, characterId: "preview-traveler", sequence: 9, direction: { x: 1, z: 0 }, gait: "run", authority: "GOD" }, location.origin); f.contentWindow!.postMessage({ type: "host.character-command", bridgeVersion: "99.0.0", instanceId: id, action: "reload" }, location.origin); window.postMessage({ type: "client.error", bridgeVersion: version, instanceId: id, code: "CHARACTER", message: "spoof" }, location.origin); }, { version: BRIDGE_VERSION, presentation: PRESENTATION_VERSION }); await page.waitForTimeout(1200); assert(distance((await character())!.position, stable.position) < .001); await verified(); checks.push("wrong version/source and unauthorized GOD fields cannot change the local actor or spoof a successful game action");
  await page.getByRole("button", { name: "Exit environment", exact: true }).click(); await page.route("**/api/character/manifest", r => r.fulfill({ status: 404, body: "Injected initial model failure" })); await page.getByRole("button", { name: "Launch environment", exact: true }).click(); await expect(page.getByTestId("preview-state")).toHaveText("Launch needs attention", { timeout: 45000 }); await expect(page.locator("iframe")).toHaveCount(0); await page.unrouteAll({ behavior: "wait" }); await page.getByRole("button", { name: "Retry environment", exact: true }).click(); await verified(); checks.push("initial character failure tears down the engine and retry restores a single complete environment");
  await page.setViewportSize({ width: 390, height: 844 }); assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false); await screenshot("narrow"); await page.getByRole("button", { name: "Run mode", exact: true }).click(); assert(await page.locator(".preview-viewport").evaluate(e => { const r = e.getBoundingClientRect(); return r.top < innerHeight && r.bottom > 0; })); await page.getByRole("link", { name: "Return to website", exact: true }).click(); await expect(page.locator("iframe")).toHaveCount(0); checks.push("390px layout has no horizontal overflow and scene remains visible at controls; website navigation tears down the runtime");
  const lowContext = await browser.newContext({ viewport: { width: 1440, height: 1100 } });
  try {
    await lowContext.addInitScript(installCapture); const lowPage = await lowContext.newPage(), lowErrors: string[] = []; lowPage.on("pageerror", e => lowErrors.push(e.message)); lowPage.on("console", m => { if (m.type() === "error") lowErrors.push(m.text()); });
    await lowPage.goto("http://127.0.0.1:3100/character"); await lowPage.getByLabel("Graphical quality").selectOption("low"); const began = Date.now(); await lowPage.getByRole("button", { name: "Launch environment", exact: true }).click(); await verified(lowPage); await expect(lowPage.getByRole("status").filter({ hasText: "independent server verified" })).toBeVisible(); await expect.poll(() => lowPage.evaluate(() => window.__landscapeLatest?.fps)).toBeGreaterThan(0); const lowStartupMs = Date.now() - began; await lowPage.waitForTimeout(4000);
    const c = (await lowPage.evaluate(() => window.__characterLatest))!, e = (await lowPage.evaluate(() => window.__landscapeLatest))!; assert.equal(c.quality, "low"); assert.equal(c.triangles, asset.variants.find(v => v.quality === "low")!.stats.triangles); assert.equal(e.textureMaxDimension, 384); assert.equal(c.modelDownloads, 1); assert.deepEqual(c.position, cold.c.position); assert.equal(lowErrors.length, 0, lowErrors.join("\n"));
    const lowFrame = lowPage.frames().find(f => f.url().includes("/game/"))!, resources = await lowFrame.evaluate(() => performance.getEntriesByType("resource").map(raw => { const e = raw as PerformanceResourceTiming; return { path: new URL(e.name).pathname, transferBytes: e.transferSize, encodedBytes: e.encodedBodySize, decodedBytes: e.decodedBodySize, durationMs: e.duration }; }));
    assert(resources.filter(r => r.path.endsWith(".glb")).every(r => r.path.endsWith("-low.glb"))); assert(resources.filter(r => r.path.endsWith(".png")).every(r => r.path.endsWith("-low.png")));
    const lowHeap = await lowFrame.evaluate(() => { const m = (performance as Performance & { memory?: { usedJSHeapSize: number; totalJSHeapSize: number; jsHeapSizeLimit: number } }).memory; return m ? { usedJSHeapSize: m.usedJSHeapSize, totalJSHeapSize: m.totalJSHeapSize, jsHeapSizeLimit: m.jsHeapSizeLimit } : null; });
    startups.push({ kind: "cold-low-quality-new-context", wallMs: lowStartupMs }); samples.push({ label: "cold-low-quality-new-context", character: c, environment: e, resources, partialJsHeap: lowHeap });
    checks.push("fresh reduced entry downloads only the smaller GLB and384px images, retaining scale, rig, initial coordinates and bounded ownership");
  } finally { await lowContext.close(); }
  assert.deepEqual(await hashes(), before); const expectedFaultInjectionErrors = errors.slice(healthyErrors.length); assert(expectedFaultInjectionErrors.every(e => /\b(?:404|422)\b/.test(e)), expectedFaultInjectionErrors.join("\n"));
  const report = { measuredOn: new Date().toISOString(), browser: channel, version: browser.version(), serviceMode: process.env.PREVIEW_SERVICE_MODE ?? "not verified by harness", renderer, checks, healthyErrors, expectedFaultInjectionErrors, startups, samples, applicationArtifactSha256: before, travelHistory: history, method: { startup: "Launch click to complete character/environment + correlated server + positive FPS;4second settle", cold: "new context/profile, not cold OS/code/driver; low-cold later in same browser process", warm: "same context before Playwright routing disables HTTP cache", frames: "rolling process-frame samples, not GPU timings or sustained gameplay stress", memory: "partial engine texture/static and available Chromium JS estimates; not complete CPU/WASM/GPU residency/reclamation", scope: "no actual Safari/macOS/iOS, physical mobile/touch,4GB/integrated-GPU or owner visual acceptance" } };
  await writeFile(output + "/report.json", JSON.stringify(report, null, 2)); console.log(JSON.stringify({ browser: channel, checks: checks.length, healthyErrors, startups }, null, 2));
} catch (error) {
  await page.screenshot({ path: output + "/failure.png", fullPage: true }).catch(() => {}); await writeFile(output + "/failure.json", JSON.stringify({ error: String(error), errors, checks, startups, samples, travelHistory: await page.evaluate(() => window.__characterHistory).catch(() => []), latestCharacter: await character().catch(() => null), latestEnvironment: await landscape().catch(() => null) }, null, 2)); throw error;
} finally {
  await restore(); for (const revision of [9001, 9002]) for (const quality of ["standard", "low"]) await rm(`assets/runtime/character/traveler-r${revision}-${quality}.glb`, { force: true }); await browser.close();
}
