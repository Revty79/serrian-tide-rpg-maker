import assert from "node:assert/strict";
import { test } from "node:test";
import { readFile, writeFile, mkdir, mkdtemp, rm } from "node:fs/promises";
import { resolve, join, sep } from "node:path";
import { artworkManifestSchema, previewCatalogSchema, hostMessageSchema, clientMessageSchema, BRIDGE_VERSION } from "@serrian/contracts";
import { readPreviewArtwork, readPreviewCatalog, validateArtworkBytes } from "../apps/server/src/artwork.js";

test("actual catalog, provenance metadata, PNG dimensions and hashes validate", async () => {
  const catalog = await readPreviewCatalog();
  assert.equal(catalog.assets.length, 3);
  for (const entry of catalog.assets) {
    const result = await readPreviewArtwork(entry.file);
    assert.equal(result.bytes.length, entry.image.bytes);
    assert.equal(result.asset.license.recordId, "PREVIEW-001");
  }
});
test("artwork contracts reject traversal, missing provenance, bounds, unknown types and authority fields", async () => {
  const asset = (await readPreviewCatalog()).assets[1]!;
  for (const invalid of [
    { ...asset, file: "../secrets.png" }, { ...asset, file: "image.svg", format: "svg" },
    { ...asset, sha256: "bad" }, { ...asset, revision: 0 },
    { ...asset, image: { ...asset.image, width: 9000 } },
    { ...asset, physical: { ...asset.physical, height: 0 } },
    { ...asset, anchor: { u: 2, v: 1 } }, { ...asset, visualOffset: { x: 0, y: 1000, z: 0 } },
    { ...asset, permittedOrientations: [90] }, { ...asset, license: {} },
    { ...asset, renderingType: "script" }, { ...asset, mechanicalBonus: 100 },
  ]) assert.equal(artworkManifestSchema.safeParse(invalid).success, false);
});
test("art-only revisions cannot silently alter anchors or physical placement", async () => {
  const catalog = await readPreviewCatalog();
  const changed = structuredClone(catalog);
  changed.assets[2]!.physical.width = 8;
  assert.equal(previewCatalogSchema.safeParse(changed).success, false);
  assert.equal(previewCatalogSchema.safeParse({ ...catalog, assets: [...catalog.assets, catalog.assets[0]] }).success, false);
  // Image resolution is independent: quality/revision pixels can vary without changing metre placement.
  const resolution = structuredClone(catalog);
  resolution.assets[2]!.image.width = 512;
  resolution.assets[2]!.image.height = 512;
  assert.equal(previewCatalogSchema.safeParse(resolution).success, true);
  const newRevision = structuredClone(catalog);
  newRevision.assets.push({ ...newRevision.assets[2]!, revision: 3, file: "new-runtime-revision.png" });
  newRevision.activeTreeRevision = 3;
  assert.equal(previewCatalogSchema.safeParse(newRevision).success, true);
  assert.equal(previewCatalogSchema.safeParse({ ...catalog, activeTreeRevision: 3 }).success, false);
});
test("byte validation refuses altered hash, fake PNG and mismatched dimensions", async () => {
  const asset = (await readPreviewCatalog()).assets[0]!;
  const bytes = await readFile(`assets/runtime/preview/${asset.file}`);
  const corrupt = Buffer.from(bytes); corrupt[corrupt.length - 1] = corrupt[corrupt.length - 1]! ^ 1;
  assert.throws(() => validateArtworkBytes(corrupt, asset));
  assert.throws(() => validateArtworkBytes(Buffer.from("not a PNG"), asset));
  assert.throws(() => validateArtworkBytes(bytes, { ...asset, image: { ...asset.image, width: 512 } }));
  await assert.rejects(readPreviewArtwork("../.env.local"));
  await assert.rejects(readPreviewArtwork("unknown.png"));
});
test("catalog rejects absent or mismatched registered provenance before artwork loading", async () => {
  const scratch = resolve(".local");
  await mkdir(scratch, { recursive: true });
  const directory = await mkdtemp(join(scratch, "provenance-test-"));
  assert(directory.startsWith(scratch + sep));
  try {
    await Promise.all(["manifests", "licenses", "source"].map(name => mkdir(join(directory, name))));
    await writeFile(join(directory, "manifests/preview.json"), await readFile("assets/manifests/preview.json"));
    await writeFile(join(directory, "source/preview-art-prompts.md"), "Local test provenance fixture");
    await assert.rejects(readPreviewCatalog(directory));
    const provenance = JSON.parse(await readFile("assets/licenses/preview-provenance.json", "utf8"));
    await writeFile(join(directory, "licenses/preview-provenance.json"), JSON.stringify(provenance));
    assert.equal((await readPreviewCatalog(directory)).assets.length, 3);
    provenance.artifacts[0].sha256 = "0".repeat(64);
    await writeFile(join(directory, "licenses/preview-provenance.json"), JSON.stringify(provenance));
    await assert.rejects(readPreviewCatalog(directory), /provenance/);
  } finally {
    assert(directory.startsWith(scratch + sep));
    await rm(directory, { recursive: true, force: true });
  }
});
test("both bridge directions reject wrong versions, unknown fields/actions and malformed telemetry", () => {
  const base = { bridgeVersion: BRIDGE_VERSION, instanceId: "67b180a2-4a83-4d78-a152-ac2a2b798aaa" };
  assert.equal(hostMessageSchema.safeParse({ ...base, type: "host.initialize" }).success, true);
  assert.equal(clientMessageSchema.safeParse({ ...base, type: "client.ready" }).success, true);
  for (const message of [
    { ...base, type: "host.command", action: "eval" },
    { ...base, type: "host.initialize", bridgeVersion: "9.0.0" },
    { ...base, type: "host.initialize", admin: true },
  ]) assert.equal(hostMessageSchema.safeParse(message).success, false);
  assert.equal(clientMessageSchema.safeParse({ ...base, type: "client.metrics", metrics: { fps: Infinity } }).success, false);
  assert.equal(clientMessageSchema.safeParse({ ...base, type: "client.ready", instanceId: "stale" }).success, false);
});
