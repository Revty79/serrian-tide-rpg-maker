import { createServer } from "node:http";
import { createHash } from "node:crypto";
import { WebSocketServer } from "ws";
import { APP_VERSION, PROTOCOL_VERSION, MAX_MESSAGE_BYTES, clientHelloSchema, healthSchema, serverHelloSchema } from "@serrian/contracts";
import type { ServerConfig } from "./config.js";
import { readPreviewArtwork, readPreviewCatalog } from "./artwork.js";
import { readEnvironmentArtwork, readEnvironmentCatalog, readEnvironmentChunk, readEnvironmentWorld } from "./environment.js";
import { readCharacterAsset, readCharacterModel } from "./character.js";
import { readAppearanceCatalog, readAppearanceModel } from "./appearance.js";
import { readPhysicalWorld, readPhysicalChunk } from "./physical.js";
import {readVillageCatalog,readVillageWorld,readVillageChunk,readVillageArtwork,readVillagePhysicalWorld,readVillagePhysicalChunk} from "./village.js";
import {readAnimationManifest,readAnimationPackage} from "./animation.js";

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
    if (request.method === "GET" && /^(?:\/environment\/(?:catalog|world)|\/environment\/artwork\/[a-z0-9-]+\.png|\/environment\/chunks\/[a-z0-9-]+\.json)$/.test(request.url ?? "")) {
      void (async () => {
        try {
          const path = request.url!;
          if (path.startsWith("/environment/artwork/")) {
            const bytes = await readEnvironmentArtwork(path.split("/").at(-1)!);
            response.writeHead(200, { "Content-Type": "image/png", "Content-Length": bytes.length, "ETag": `"${createHash("sha256").update(bytes).digest("hex")}"`, "Cache-Control": "private, max-age=3600, immutable" });
            response.end(bytes);
          } else {
            const result = path === "/environment/catalog" ? await readEnvironmentCatalog() : path === "/environment/world" ? await readEnvironmentWorld() : await readEnvironmentChunk(path.split("/").at(-1)!);
            const bytes = "chunk" in result ? result.bytes : Buffer.from(JSON.stringify(result));
            response.writeHead(200, { "Content-Type": "application/json", "Content-Length": Buffer.byteLength(bytes) });
            response.end(bytes);
          }
        } catch {
          response.writeHead(422, { "Content-Type": "application/json" });
          response.end(JSON.stringify({ error: "Environment resource is missing or invalid. Check the registered package and scene, then retry." }));
        }
      })();
      return;
    }
    if (request.method === "GET" && (request.url === "/character/manifest" || /^\/character\/models\/[a-z0-9-]+\.glb$/.test(request.url ?? ""))) {
      void (async () => {
        try {
          if (request.url === "/character/manifest") {
            const bytes = Buffer.from(JSON.stringify(await readCharacterAsset()));
            response.writeHead(200, { "Content-Type": "application/json", "Content-Length": bytes.length }); response.end(bytes);
          } else {
            const { bytes, variant } = await readCharacterModel(request.url!.split("/").at(-1)!);
            response.writeHead(200, { "Content-Type": "model/gltf-binary", "Content-Length": bytes.length, "ETag": `"${variant.sha256}"`, "Cache-Control": "private, max-age=3600, immutable" }); response.end(bytes);
          }
        } catch {
          response.writeHead(422, { "Content-Type": "application/json" }); response.end(JSON.stringify({ error: "Character resource is missing or invalid. Check the registered package and retry." }));
        }
      })();
      return;
    }
    if (request.method === "GET" && (request.url === "/appearance/catalog" || /^\/appearance\/models\/[a-z0-9-]+\.glb$/.test(request.url ?? ""))) {
      void (async () => {
        try {
          if (request.url === "/appearance/catalog") {
            const bytes = Buffer.from(JSON.stringify(await readAppearanceCatalog()));
            response.writeHead(200, { "Content-Type": "application/json", "Content-Length": bytes.length }); response.end(bytes);
          } else {
            const { bytes, variant } = await readAppearanceModel(request.url!.split("/").at(-1)!);
            response.writeHead(200, { "Content-Type": "model/gltf-binary", "Content-Length": bytes.length, "ETag": `"${variant.sha256}"`, "Cache-Control": "private, max-age=3600, immutable" }); response.end(bytes);
          }
        } catch {
          response.writeHead(422, { "Content-Type": "application/json" }); response.end(JSON.stringify({ error: "Visual appearance resource is missing or invalid. Check the registered package and retry." }));
        }
      })();
      return;
    }
    if (request.method === "GET" && (request.url === "/physical/world" || /^\/physical\/chunks\/physical-x[mp]\d+-z[mp]\d+-r\d+\.json$/.test(request.url ?? ""))) {
      void (async () => {
        try {
          const bytes = request.url === "/physical/world" ? Buffer.from(JSON.stringify(await readPhysicalWorld())) : (await readPhysicalChunk(request.url!.split("/").at(-1)!)).bytes;
          response.writeHead(200, { "Content-Type": "application/json", "Content-Length": bytes.length }); response.end(bytes);
        } catch {
          response.writeHead(422, { "Content-Type": "application/json" }); response.end(JSON.stringify({ error: "Physical resource is missing or invalid. Restore the registered definition and reload." }));
        }
      })();
      return;
    }
    if(request.method==="GET"&&/^\/(?:village|consolidation)\/(?:environment\/(?:catalog|world|chunks\/[a-z0-9-]+\.json|artwork\/[a-z0-9-]+\.png)|physical\/(?:world|chunks\/village-physical-x[mp]\d+-z[mp]\d+-r\d+\.json))$/.test(request.url??"")){
      void(async()=>{try{
        const profile=request.url!.startsWith('/consolidation/')?'consolidation':'village',path=request.url!.replace('/consolidation/','/village/'),image=path.includes('/artwork/');
        const result=image?await readVillageArtwork(path.split('/').at(-1)!):path==='/village/environment/catalog'?await readVillageCatalog():path==='/village/environment/world'?await readVillageWorld(undefined,profile):path==='/village/physical/world'?await readVillagePhysicalWorld(undefined,profile):path.includes('/physical/')?await readVillagePhysicalChunk(path.split('/').at(-1)!,undefined,profile):await readVillageChunk(path.split('/').at(-1)!,undefined,profile);
        const bytes=Buffer.isBuffer(result)?result:'bytes' in result?result.bytes:Buffer.from(JSON.stringify(result));
        response.writeHead(200,{'Content-Type':image?'image/png':'application/json','Content-Length':bytes.length,'Cache-Control':image?'private, max-age=3600, immutable':'no-store'});response.end(bytes);
      }catch{response.writeHead(422,{'Content-Type':'application/json'});response.end(JSON.stringify({error:'Village resource is missing or invalid. Restore its registered definition and reload.'}));}})();return;
    }
    if(request.method==="GET"&&/^\/animation\/(?:manifest|packages\/[a-z0-9-]+\.json)$/.test(request.url??"")){
      void(async()=>{try{const result=request.url==='/animation/manifest'?await readAnimationManifest():await readAnimationPackage(request.url!.split('/').at(-1)!);const bytes='bytes' in result?result.bytes:Buffer.from(JSON.stringify(result));response.writeHead(200,{'Content-Type':'application/json','Content-Length':bytes.length});response.end(bytes);}catch{response.writeHead(422,{'Content-Type':'application/json'});response.end(JSON.stringify({error:'Registered animation is missing or invalid. Restore it and retry.'}));}})();return;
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
