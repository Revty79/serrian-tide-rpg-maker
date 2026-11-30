import assert from "node:assert/strict";
import { createHash, randomUUID } from "node:crypto";
import { readFile, writeFile, mkdir, rm } from "node:fs/promises";
import { execFileSync } from "node:child_process";
import { chromium, firefox, webkit, expect, type Page } from "@playwright/test";
import type { PreviewMetrics } from "@serrian/contracts";

type Received = { type: string; metrics?: PreviewMetrics };
declare global { interface Window { __previewReceived: Received[] } }
const channel = process.env.PREVIEW_BROWSER ?? "chromium";
if (!["chromium", "chrome", "msedge", "firefox", "webkit"].includes(channel)) throw new Error("PREVIEW_BROWSER must be chromium, chrome, msedge, firefox or webkit");
const output = `${process.env.PREVIEW_EVIDENCE_ROOT ?? ".local/evidence/v0.0.1"}/${channel}`;
await mkdir(output, { recursive: true });
const catalogPath = "assets/manifests/preview.json";
const savedCatalog = await readFile(catalogPath);
const provenancePath = "assets/licenses/preview-provenance.json";
const savedProvenance = await readFile(provenancePath);
const runtimeOnlyFile = `preview-r3-${randomUUID()}.png`;
const runtimeOnlyPath = `assets/runtime/preview/${runtimeOnlyFile}`;
let runtimeFileCreated = false;
const bundles = ["index.wasm", "index.pck", "index.js", "preview-bridge.js", "preview-config.js"];
const builtPaths = [...bundles.map(name => `apps/web/public/game/${name}`), "apps/web/.next/BUILD_ID", "apps/server/dist/index.js", "apps/server/dist/server.js", "apps/server/dist/artwork.js"];
async function bundleHashes() {
  return Object.fromEntries(await Promise.all(builtPaths.map(async path => [path, createHash("sha256").update(await readFile(path)).digest("hex")])));
}
const beforeHashes = await bundleHashes();
const browser = channel === "firefox" ? await firefox.launch({ headless: true }) : channel === "webkit" ? await webkit.launch({ headless: true }) : await chromium.launch({ headless: true, ...(channel === "chromium" ? {} : { channel }) });
const context = await browser.newContext({ viewport: { width: 1440, height: 1100 } });
await context.addInitScript(() => {
  window.__previewReceived = [];
  window.addEventListener("message", event => {
    if (event.origin === location.origin && event.source === document.querySelector("iframe")?.contentWindow && event.data?.type?.startsWith("client.")) {
      window.__previewReceived.push(event.data);
      if (window.__previewReceived.length > 100) window.__previewReceived.shift();
    }
  });
});
const page = await context.newPage();
const errors: string[] = [];
page.on("pageerror", error => errors.push(error.message));
page.on("console", message => { if (message.type() === "error") errors.push(message.text()); });
const checks: string[] = [];
const startups: { kind: string; wallMs: number; displayed: string; metrics: PreviewMetrics; resources: unknown; memory: unknown }[] = [];
async function metrics(): Promise<PreviewMetrics | undefined> {
  return page.evaluate(() => window.__previewReceived.filter(e => e.type === "client.metrics").at(-1)?.metrics);
}
async function ready(target: Page = page) {
  await expect(target.getByTestId("preview-state")).toHaveText("Environment ready", { timeout: 45000 });
  await expect(target.locator(".preview-viewport iframe")).toHaveCount(1);
}
async function enter(kind: string) {
  const begin = Date.now();
  await page.getByRole("button", { name: "Launch environment", exact: true }).click();
  await ready();
  await expect(page.getByRole("status").filter({ hasText: "independent server verified" })).toBeVisible({ timeout: 10000 });
  await expect.poll(async () => (await metrics())?.fps, { timeout: 10000 }).toBeGreaterThan(0);
  const wallMs = Date.now() - begin;
  await page.waitForTimeout(4000);
  const frame = page.frames().find(f => f.url().includes("/game/index.html"))!;
  const resources = await frame.evaluate(() => performance.getEntriesByType("resource").map(entry => {
    const e = entry as PerformanceResourceTiming;
    return { path: new URL(e.name).pathname, transferBytes: e.transferSize, encodedBytes: e.encodedBodySize, decodedBytes: e.decodedBodySize, durationMs: e.duration };
  }));
  const websiteResources = await page.evaluate(() => performance.getEntriesByType("resource").map(entry => {
    const e = entry as PerformanceResourceTiming;
    return { path: new URL(e.name).pathname, transferBytes: e.transferSize, encodedBytes: e.encodedBodySize, decodedBytes: e.decodedBodySize, durationMs: e.duration };
  }));
  const memory = await frame.evaluate(() => {
    const value = (performance as Performance & { memory?: { usedJSHeapSize: number; totalJSHeapSize: number; jsHeapSizeLimit: number } }).memory;
    return value ? { usedJSHeapSize: value.usedJSHeapSize, totalJSHeapSize: value.totalJSHeapSize, jsHeapSizeLimit: value.jsHeapSizeLimit } : null;
  });
  startups.push({ kind, wallMs, displayed: await page.locator(".diagnostic-grid").innerText(), metrics: (await metrics())!, resources: { game: resources, website: websiteResources }, memory });
  console.log(`${channel}: ${kind} ready in ${wallMs} ms; ${(await metrics())!.fps} FPS`);
}
try {
  await page.goto("http://127.0.0.1:3100/preview");
  await enter("cold-new-context");
  assert.equal(errors.length, 0, errors.join("\n"));
  const renderer = await page.frames().find(f => f.url().includes("/game/"))!.evaluate(() => {
    const canvas = document.querySelector("canvas")!;
    const gl = canvas.getContext("webgl2")!;
    const extension = gl.getExtension("WEBGL_debug_renderer_info");
    return { renderer: extension ? gl.getParameter(extension.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER), vendor: extension ? gl.getParameter(extension.UNMASKED_VENDOR_WEBGL) : gl.getParameter(gl.VENDOR) };
  });
  await page.screenshot({ path: `${output}/green.png`, fullPage: true });
  checks.push("real browser Godot/WASM/WebGL2, illustrated ground/cutouts and 3D geometry ready; correlated Godot/server probe");
  await page.getByRole("button", { name: "Zoom in", exact: true }).click();
  await expect.poll(async () => (await metrics())?.zoom).toBe(11);
  await page.getByRole("button", { name: "Zoom out", exact: true }).click();
  await expect.poll(async () => (await metrics())?.zoom).toBe(12);
  checks.push("camera zoom changes 12 → 11 → 12 metres");
  execFileSync(process.execPath, ["scripts/artwork.mjs", "revision", "2"], { stdio: "pipe" });
  await page.getByRole("button", { name: "Reload active artwork" }).click();
  await expect.poll(async () => (await metrics())?.treeRevision, { timeout: 15000 }).toBe(2);
  assert.deepEqual(await bundleHashes(), beforeHashes);
  await page.screenshot({ path: `${output}/autumn.png`, fullPage: true });
  checks.push("live manifest active revision 1 → 2 with identical JS/WASM/PCK/config/bridge, website BUILD_ID and compiled server hashes; no rebuild or restart");
  const runtimeCatalog = JSON.parse(savedCatalog.toString("utf8"));
  const runtimeAsset = { ...runtimeCatalog.assets.find((asset: { revision: number; assetId: string }) => asset.assetId === "serrian.preview.tree" && asset.revision === 2), revision: 3, file: runtimeOnlyFile };
  await writeFile(runtimeOnlyPath, await readFile("assets/runtime/preview/tree-r2.png"), { flag: "wx" });
  runtimeFileCreated = true;
  runtimeCatalog.assets.push(runtimeAsset);
  const provenance = JSON.parse(savedProvenance.toString("utf8"));
  provenance.artifacts.push({ file: runtimeOnlyFile, sha256: runtimeAsset.sha256 });
  await writeFile(provenancePath, JSON.stringify(provenance, null, 2));
  await writeFile(catalogPath, JSON.stringify(runtimeCatalog, null, 2));
  execFileSync(process.execPath, ["scripts/artwork.mjs", "revision", "3"], { stdio: "pipe" });
  await page.getByRole("button", { name: "Reload active artwork" }).click();
  await expect.poll(async () => (await metrics())?.treeRevision, { timeout: 15000 }).toBe(3);
  assert.deepEqual(await bundleHashes(), beforeHashes);
  checks.push("newly registered post-build revision 3 at a unique runtime-only filename loaded with unchanged application/server bundles");
  execFileSync(process.execPath, ["scripts/artwork.mjs", "revision", "2"], { stdio: "pipe" });
  await page.getByRole("button", { name: "Reload active artwork" }).click();
  await expect.poll(async () => (await metrics())?.treeRevision, { timeout: 15000 }).toBe(2);
  const full = (await metrics())!;
  await page.getByLabel("Texture quality").selectOption("low");
  await expect.poll(async () => (await metrics())?.textureMaxDimension, { timeout: 15000 }).toBe(512);
  const low = (await metrics())!;
  assert.equal(low.groundWidthM, full.groundWidthM);
  assert.equal(low.treeWidthM, full.treeWidthM);
  assert(Math.abs(low.groundWidthM - 14) < 0.001 && Math.abs(low.treeWidthM - 3.6) < 0.001);
  checks.push("1254 → 512 texture dimensions preserve actual 14 m ground and 3.6 m tree meshes");
  await page.getByLabel("Texture quality").selectOption("standard");
  await expect.poll(async () => (await metrics())?.textureMaxDimension, { timeout: 15000 }).toBe(1254);
  await page.evaluate(() => {
    const frame = document.querySelector("iframe")!;
    const instanceId = new URL(frame.src).searchParams.get("instanceId");
    frame.contentWindow!.postMessage({ bridgeVersion: "99.0.0", instanceId, type: "host.command", action: "zoom-in" }, location.origin);
    frame.contentWindow!.postMessage({ bridgeVersion: "0.0.1", instanceId, type: "host.command", action: "eval", code: "bad" }, location.origin);
    window.postMessage({ bridgeVersion: "0.0.1", instanceId, type: "client.error", code: "ENGINE", message: "spoof" }, location.origin);
  });
  await page.waitForTimeout(300);
  assert.equal((await metrics())!.zoom, 12);
  await ready();
  checks.push("wrong bridge version, unknown action and wrong source window safely ignored");
  const healthyErrors = [...errors];
  for (const kind of ["invalid-catalog", "corrupt-bytes", "missing-artwork"]) {
    const pattern = kind === "invalid-catalog" ? "**/api/preview/catalog" : "**/api/preview/artwork/tree-r2.png";
    await page.route(pattern, async route => {
      if (kind === "invalid-catalog") await route.fulfill({ status: 200, contentType: "application/json", body: '{"schemaVersion":999}' });
      else if (kind === "missing-artwork") await route.fulfill({ status: 404, body: "Missing test artifact" });
      else {
        const bytes = Buffer.from(await readFile("assets/runtime/preview/tree-r2.png"));
        bytes[bytes.length - 1] = bytes[bytes.length - 1]! ^ 1;
        await route.fulfill({ status: 200, contentType: "image/png", body: bytes });
      }
    });
    await page.getByRole("button", { name: "Reload active artwork" }).click();
    await expect(page.getByRole("status").filter({ hasText: "Artwork is missing or failed validation" })).toBeVisible({ timeout: 15000 });
    assert.equal((await metrics())!.treeRevision, 2);
    await ready();
    await page.unroute(pattern);
    await page.getByRole("button", { name: "Reload active artwork" }).click();
    await expect(page.getByRole("status").filter({ hasText: "Artwork verified" })).toBeVisible({ timeout: 15000 });
    checks.push(`${kind}: previous validated art retained, failure shown, retry recovered`);
  }
  const frame = page.frames().find(f => f.url().includes("/game/"))!;
  await frame.locator("canvas").focus();
  await frame.locator("canvas").press("Escape");
  await expect(page.getByRole("button", { name: "Exit environment" })).toBeFocused();
  await page.getByRole("button", { name: "Exit environment" }).click();
  await expect(page.locator(".preview-viewport iframe")).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Launch environment", exact: true })).toBeFocused();
  checks.push("Escape returns focus; exit removes iframe/runtime and restores launch focus");
  await writeFile(catalogPath, savedCatalog);
  for (let i = 1; i <= 3; i++) {
    await enter(`warm-reentry-${i}`);
    await page.getByRole("button", { name: "Exit environment" }).click();
    await expect(page.locator(".preview-viewport iframe")).toHaveCount(0);
  }
  checks.push("three additional warm entries/exits; exactly one iframe while active and none after exit");
  await page.route("**/api/preview/artwork/tree-r1.png", route => route.fulfill({ status: 404, body: "Injected initial load failure" }));
  await page.getByRole("button", { name: "Launch environment", exact: true }).click();
  await expect(page.getByTestId("preview-state")).toHaveText("Launch needs attention", { timeout: 45000 });
  await expect(page.locator(".preview-viewport iframe")).toHaveCount(0);
  await page.unroute("**/api/preview/artwork/tree-r1.png");
  await page.getByRole("button", { name: "Retry environment" }).click();
  await ready();
  await page.getByRole("button", { name: "Exit environment" }).click();
  checks.push("initial missing artwork tears down engine; explicit retry recovers");
  await enter("responsive-check");
  await page.setViewportSize({ width: 390, height: 844 });
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
  await page.screenshot({ path: `${output}/mobile.png`, fullPage: true });
  let rejectedReplies = 0;
  await page.routeWebSocket("ws://127.0.0.1:4100/protocol", socket => {
    socket.onMessage(raw => {
      rejectedReplies++;
      const hello = JSON.parse(String(raw));
      socket.send(JSON.stringify({ type: "server.hello", protocolVersion: "unsupported", requestId: hello.requestId, serverVersion: "0.0.1", capabilities: [] }));
    });
  });
  await page.getByRole("button", { name: "Retry connection" }).click();
  const sceneVisible = await page.locator(".preview-viewport").evaluate(element => { const box = element.getBoundingClientRect(); return box.bottom > 0 && box.top < innerHeight; });
  assert.equal(sceneVisible, true, "Scene must remain visible while using narrow-layout controls (WebKit pauses offscreen frames)");
  await expect(page.getByRole("status").filter({ hasText: "server did not complete the protocol check" })).toBeVisible({ timeout: 10000 });
  await page.waitForTimeout(1000);
  assert.equal(rejectedReplies, 2);
  await ready();
  checks.push("actual Godot client rejects unsupported server replies, stops after two attempts, and retains environment");
  await page.getByRole("link", { name: "Return to website" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Your world");
  await expect(page.locator("iframe")).toHaveCount(0);
  checks.push("390 px responsive preview and website navigation teardown");
  const unsupported = await context.newPage();
  await unsupported.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function(this: HTMLCanvasElement, ...args: Parameters<typeof original>) {
      if (String(args[0]) === "webgl2") return null;
      return original.apply(this, args);
    } as typeof original;
  });
  await unsupported.goto("http://127.0.0.1:3100/preview");
  await unsupported.getByRole("button", { name: "Launch environment", exact: true }).click();
  await expect(unsupported.getByRole("alert").filter({ hasText: "WebGL 2 is unavailable" })).toBeVisible();
  await expect(unsupported.locator("iframe")).toHaveCount(0);
  await unsupported.close();
  checks.push("simulated unavailable WebGL2 reports actionable error without creating engine");
  const report = { measuredOn: new Date().toISOString(), browser: channel, version: browser.version(), mode: "headless browser, actual WebGL renderer recorded", renderer, checks, healthyErrors, expectedFaultInjectionErrors: errors.slice(healthyErrors.length), startups, bundleHashesUnchanged: await bundleHashes(), limitations: ["No animated characters or multiplayer", "Headless results do not establish owner visual acceptance or 4 GB integrated-GPU compatibility", "Chromium performance.memory is a partial heap estimate, not browser/GPU total"] };
  await writeFile(`${output}/report.json`, JSON.stringify(report, null, 2));
  console.log(JSON.stringify({ browser: channel, version: report.version, renderer, checks: checks.length, coldStartupMs: startups[0]?.wallMs, warmStartupMs: startups.slice(1).map(s => s.wallMs), fps: startups.map(s => s.metrics.fps), healthyErrors }, null, 2));
} catch (error) {
  await page.screenshot({ path: `${output}/failure.png`, fullPage: true }).catch(() => {});
  await writeFile(`${output}/failure.json`, JSON.stringify({ error: String(error), errors, checks, startups }, null, 2));
  throw error;
} finally {
  await writeFile(catalogPath, savedCatalog);
  await writeFile(provenancePath, savedProvenance);
  if (runtimeFileCreated) await rm(runtimeOnlyPath);
  await browser.close();
}
