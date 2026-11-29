import assert from "node:assert/strict";
import { once } from "node:events";
import { randomUUID } from "node:crypto";
import { test } from "node:test";
import WebSocket from "ws";
import { healthSchema, serverHelloSchema, PROTOCOL_VERSION } from "@serrian/contracts";
import { createFoundationServer } from "../apps/server/src/server.js";
import { readConfig } from "../apps/server/src/config.js";

const origin = "http://127.0.0.1:3100";
async function fixture() {
  const app = createFoundationServer({ host: "127.0.0.1", port: 0, webOrigin: origin });
  app.server.listen(0, "127.0.0.1");
  await once(app.server, "listening");
  const address = app.server.address();
  assert(address && typeof address !== "string");
  return { ...app, http: `http://127.0.0.1:${address.port}`, ws: `ws://127.0.0.1:${address.port}` };
}
test("configuration fails closed for public binds and invalid origins", () => {
  assert.equal(readConfig({}).port, 4100);
  for (const env of [{ SERVER_HOST: "0.0.0.0" }, { SERVER_PORT: "0" }, { WEB_ORIGIN: "https://foreign.example" }, { WEB_ORIGIN: `${origin}/` }]) assert.throws(() => readConfig(env));
});
test("HTTP liveness is schema checked and does not claim DB readiness", async () => {
  const app = await fixture();
  try {
    const response = await fetch(`${app.http}/healthz`);
    assert.equal(response.status, 200);
    assert.equal(healthSchema.parse(await response.json()).database, "not-connected");
    assert.equal((await fetch(`${app.http}/unknown`)).status, 404);
    assert.equal((await fetch(`${app.http}/healthz`, { method: "POST" })).status, 404);
  } finally { await app.close(); }
});
test("WebSocket compatibility probe echoes only a valid request and closes", async () => {
  const app = await fixture();
  const socket = new WebSocket(`${app.ws}/protocol`, { origin, handshakeTimeout: 2000 });
  try {
    await once(socket, "open");
    const reply = once(socket, "message");
    const closed = once(socket, "close");
    const requestId = randomUUID();
    socket.send(JSON.stringify({ type: "client.hello", protocolVersion: PROTOCOL_VERSION, requestId }));
    const [data] = await reply;
    const message = serverHelloSchema.parse(JSON.parse(data.toString()));
    assert.equal(message.requestId, requestId);
    assert.deepEqual(message.capabilities, []);
    assert.equal((await closed)[0], 1000);
  } finally { socket.terminate(); await app.close(); }
});
test("foreign origin and arbitrary paths are denied during upgrade", async () => {
  const app = await fixture();
  try {
    for (const [path, requestOrigin] of [["/protocol", "http://foreign.example"], ["/game", origin], ["/protocol", ""]]) {
      const socket = new WebSocket(`${app.ws}${path}`, { origin: requestOrigin, handshakeTimeout: 2000 });
      await assert.rejects(once(socket, "open"), /403/);
      socket.terminate();
    }
  } finally { await app.close(); }
});
test("malformed JSON, mismatched versions, binary and oversized frames are closed", async () => {
  const app = await fixture();
  try {
    const hello = JSON.stringify({ type: "client.hello", protocolVersion: "9.9.9", requestId: randomUUID() });
    for (const payload of ["{", hello, Buffer.from(hello), "x".repeat(5000)]) {
      const socket = new WebSocket(`${app.ws}/protocol`, { origin, handshakeTimeout: 2000 });
      await once(socket, "open");
      const closed = once(socket, "close");
      socket.send(payload);
      assert([1008, 1009].includes((await closed)[0]));
      socket.terminate();
    }
    assert.equal((await fetch(`${app.http}/healthz`)).status, 200);
  } finally { await app.close(); }
});
