import { readFile, writeFile, mkdir } from "node:fs/promises";
import { appearanceCatalogSchema, appearanceSelectionSchema, appearanceIntentSchema, appearanceProvenanceSchema, appearanceDefinitionSchema } from "@serrian/contracts";
import { physicalWorldSchema, physicalChunkSchema, physicalIntentSchema } from "@serrian/contracts";
import { villageCatalogSchema,villageProvenanceSchema,villageEnvironmentWorldSchema,villageEnvironmentChunkSchema,villagePhysicalWorldSchema,villagePhysicalChunkSchema,villageIntentSchema,animationManifestSchema,animationPackageSchema } from "@serrian/contracts";
import { z } from "zod";
import { qualityProfileSchema } from "@serrian/contracts";
import { clientHelloSchema, serverHelloSchema, healthSchema, assetManifestSchema, artworkManifestSchema, previewCatalogSchema, previewProvenanceSchema, hostMessageSchema, clientMessageSchema, environmentAssetSchema, environmentCatalogSchema, environmentProvenanceSchema, environmentWorldSchema, environmentChunkSchema, characterAssetSchema, characterProvenanceSchema, characterIntentSchema } from "@serrian/contracts";

const schemas = { "client-hello": clientHelloSchema, "server-hello": serverHelloSchema, health: healthSchema, "asset-manifest": assetManifestSchema, artwork: artworkManifestSchema, "preview-catalog": previewCatalogSchema, provenance: previewProvenanceSchema, "host-message": hostMessageSchema, "client-message": clientMessageSchema, "environment-asset": environmentAssetSchema, "environment-catalog": environmentCatalogSchema, "environment-provenance": environmentProvenanceSchema, "environment-world": environmentWorldSchema, "environment-chunk": environmentChunkSchema };
Object.assign(schemas, { "character-asset": characterAssetSchema, "character-provenance": characterProvenanceSchema, "character-intent": characterIntentSchema });
Object.assign(schemas, { "appearance-catalog": appearanceCatalogSchema, "appearance-selection": appearanceSelectionSchema, "appearance-intent": appearanceIntentSchema, "appearance-provenance": appearanceProvenanceSchema, "appearance-definition": appearanceDefinitionSchema });
Object.assign(schemas, { "physical-world": physicalWorldSchema, "physical-chunk": physicalChunkSchema, "physical-intent": physicalIntentSchema });
Object.assign(schemas,{"village-catalog":villageCatalogSchema,"village-provenance":villageProvenanceSchema,"village-environment-world":villageEnvironmentWorldSchema,"village-environment-chunk":villageEnvironmentChunkSchema,"village-physical-world":villagePhysicalWorldSchema,"village-physical-chunk":villagePhysicalChunkSchema,"village-intent":villageIntentSchema,"animation-manifest":animationManifestSchema,"animation-package":animationPackageSchema});
let stale = false;
Object.assign(schemas,{"quality-profile":qualityProfileSchema});
await mkdir("packages/contracts/schema", { recursive: true });
for (const [name, schema] of Object.entries(schemas)) {
  const path = `packages/contracts/schema/${name}.schema.json`;
  const expected = `${JSON.stringify(z.toJSONSchema(schema), null, 2)}\n`;
  if (process.argv.includes("--write")) { await writeFile(path, expected); continue; }
  let actual = "";
  try { actual = await readFile(path, "utf8"); } catch { /* Missing is stale. */ }
  if (actual !== expected) { console.error(`Stale schema: ${path}. Run npm run contracts:generate.`); stale = true; }
}
if (stale) process.exitCode = 1;
else console.log(process.argv.includes("--write") ? "Generated JSON schemas." : "JSON schemas match source contracts.");
