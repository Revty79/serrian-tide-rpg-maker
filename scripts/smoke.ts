import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { once } from "node:events";
import WebSocket from "ws";
import { healthSchema, serverHelloSchema, PROTOCOL_VERSION } from "@serrian/contracts";

const root = "http://127.0.0.1:3100";
for (const url of [root, `${root}/api/foundation`, "http://127.0.0.1:4100/healthz"]) {
  const response = await fetch(url, { signal: AbortSignal.timeout(10000) });
  assert.equal(response.status, 200, url);
  if (url === root) assert.match(await response.text(), /Your world/);
  else healthSchema.parse(await response.json());
  console.log(`HTTP passed: ${url}`);
}
const requestId = randomUUID();
const socket = new WebSocket("ws://127.0.0.1:4100/protocol", { origin: root, handshakeTimeout: 3000 });
const timer = setTimeout(() => socket.terminate(), 5000);
try {
  await once(socket, "open");
  const message = once(socket, "message");
  socket.send(JSON.stringify({ type: "client.hello", protocolVersion: PROTOCOL_VERSION, requestId }));
  const [data] = await message;
  const reply = serverHelloSchema.parse(JSON.parse(data.toString()));
  assert.equal(reply.requestId, requestId);
  console.log("WebSocket compatibility probe passed; no gameplay capabilities exposed.");
} finally { clearTimeout(timer); socket.terminate(); }
