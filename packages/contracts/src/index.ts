import { z } from "zod";

export const APP_VERSION = "0.0.0" as const;
export const PROTOCOL_VERSION = "0.0.0" as const;
export const MAX_MESSAGE_BYTES = 4096;

// Infrastructure negotiation only. These messages grant no identity or campaign access.
export const clientHelloSchema = z.strictObject({
  type: z.literal("client.hello"),
  protocolVersion: z.literal(PROTOCOL_VERSION),
  requestId: z.uuid(),
});
export const serverHelloSchema = z.strictObject({
  type: z.literal("server.hello"),
  protocolVersion: z.literal(PROTOCOL_VERSION),
  requestId: z.uuid(),
  serverVersion: z.literal(APP_VERSION),
  capabilities: z.tuple([]),
});
export const healthSchema = z.strictObject({
  service: z.literal("serrian-rpg-maker-server"),
  version: z.literal(APP_VERSION),
  protocolVersion: z.literal(PROTOCOL_VERSION),
  status: z.literal("ok"),
  database: z.literal("not-connected"),
});
export type ClientHello = z.infer<typeof clientHelloSchema>;
export type ServerHello = z.infer<typeof serverHelloSchema>;
export type Health = z.infer<typeof healthSchema>;

export const assetManifestSchema = z.strictObject({
  schemaVersion: z.literal(1),
  assetId: z.string().regex(/^[a-z][a-z0-9]*(?:\.[a-z0-9-]+)+$/),
  revision: z.number().int().positive(),
  kind: z.enum(["character", "terrain", "building", "prop", "animation", "material"]),
  file: z.string().regex(/^[a-zA-Z0-9][a-zA-Z0-9_/-]*\.glb$/).refine((value) => !value.split("/").includes("..")),
  sha256: z.string().regex(/^[a-f0-9]{64}$/),
  licenseRecord: z.string().min(1),
});
