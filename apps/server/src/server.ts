import { createServer } from "node:http";
import { WebSocketServer } from "ws";
import { APP_VERSION, PROTOCOL_VERSION, MAX_MESSAGE_BYTES, clientHelloSchema, healthSchema, serverHelloSchema } from "@serrian/contracts";
import type { ServerConfig } from "./config.js";
import { readPreviewArtwork, readPreviewCatalog } from "./artwork.js";

export function createFoundationServer(config: ServerConfig) {
  const server = createServer((request, response) => {
    response.setHeader("Cache-Control", "no-store");
    response.setHeader("X-Content-Type-Options", "nosniff");
    if (request.method === "GET" && request.url === "/healthz") {
      response.writeHead(200, { "Content-Type": "application/json" });
      response.end(JSON.stringify(healthSchema.parse({
        service: "serrian-rpg-maker-server", version: APP_VERSION,
        protocolVersion: PROTOCOL_VERSION, status: "ok", database: "not-connected",
      })));
      return;
    }
    if (request.method === "GET" && (request.url === "/preview/catalog" || /^\/preview\/artwork\/[a-z0-9-]+\.png$/.test(request.url ?? ""))) {
      void (async () => {
        try {
          if (request.url === "/preview/catalog") {
            const catalog = await readPreviewCatalog();
            response.writeHead(200, { "Content-Type": "application/json" });
            response.end(JSON.stringify(catalog));
          } else {
            const { bytes, asset } = await readPreviewArtwork(request.url!.split("/").at(-1)!);
            response.writeHead(200, { "Content-Type": "image/png", "Content-Length": bytes.length, "ETag": `"${asset.sha256}"` });
            response.end(bytes);
          }
        } catch {
          response.writeHead(422, { "Content-Type": "application/json" });
          response.end(JSON.stringify({ error: "Preview artwork is missing or invalid. Check the local asset catalog." }));
        }
      })();
      return;
    }
    response.writeHead(404);
    response.end();
  });
  const sockets = new WebSocketServer({ noServer: true, maxPayload: MAX_MESSAGE_BYTES, perMessageDeflate: false });
  server.on("upgrade", (request, socket, head) => {
    if (request.url !== "/protocol" || request.headers.origin !== config.webOrigin || sockets.clients.size >= 16) {
      socket.end("HTTP/1.1 403 Forbidden\r\nConnection: close\r\n\r\n");
      return;
    }
    sockets.handleUpgrade(request, socket, head, (webSocket) => sockets.emit("connection", webSocket, request));
  });
  sockets.on("connection", (socket) => {
    // A bounded, one-message compatibility probe, not a game session.
    const timeout = setTimeout(() => socket.terminate(), 3000);
    timeout.unref();
    socket.on("error", () => { /* Malformed transport input must not crash the process. */ });
    socket.on("close", () => clearTimeout(timeout));
    socket.once("message", (data, binary) => {
      let payload: unknown;
      try { payload = JSON.parse(data.toString()); } catch { socket.close(1008, "Invalid protocol message"); return; }
      const parsed = clientHelloSchema.safeParse(payload);
      if (binary || !parsed.success) { socket.close(1008, "Unsupported protocol message"); return; }
      const reply = serverHelloSchema.parse({
        type: "server.hello", protocolVersion: PROTOCOL_VERSION, requestId: parsed.data.requestId,
        serverVersion: APP_VERSION, capabilities: [],
      });
      socket.send(JSON.stringify(reply), () => socket.close(1000, "Probe complete"));
    });
  });
  return {
    server,
    async close() {
      for (const socket of sockets.clients) socket.terminate();
      sockets.close();
      server.closeIdleConnections();
      await new Promise<void>((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
    },
  };
}
