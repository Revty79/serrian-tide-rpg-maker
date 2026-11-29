import assert from "node:assert/strict";
import { test } from "node:test";
import { readFile } from "node:fs/promises";
import { clientHelloSchema, serverHelloSchema, assetManifestSchema } from "@serrian/contracts";

test("shared golden messages satisfy strict contracts", async () => {
  const fixtures = JSON.parse(await readFile("packages/contracts/fixtures/handshake.json", "utf8"));
  clientHelloSchema.parse(fixtures.client);
  serverHelloSchema.parse(fixtures.server);
  assert.equal(fixtures.client.requestId, fixtures.server.requestId);
});
test("client cannot claim authority or negotiate an unknown protocol", () => {
  const hello = { type: "client.hello", protocolVersion: "0.0.0", requestId: "67b180a2-4a83-4d78-a152-ac2a2b798aaa" };
  assert.equal(clientHelloSchema.safeParse(hello).success, true);
  for (const invalid of [{ ...hello, role: "god" }, { ...hello, protocolVersion: "1.0.0" }, { ...hello, requestId: "" }, { ...hello, type: "move" }]) {
    assert.equal(clientHelloSchema.safeParse(invalid).success, false);
  }
});
test("asset manifest requires portable identity and hash and rejects traversal", () => {
  const asset = { schemaVersion: 1, assetId: "serrian.placeholder.crate", revision: 1, kind: "prop", file: "props/crate.glb", sha256: "a".repeat(64), licenseRecord: "ORIGINAL-001" };
  assert.equal(assetManifestSchema.safeParse(asset).success, true);
  for (const file of ["../crate.glb", "props/../crate.glb", "/crate.glb", "https://example.com/crate.glb"]) {
    assert.equal(assetManifestSchema.safeParse({ ...asset, file }).success, false);
  }
});
