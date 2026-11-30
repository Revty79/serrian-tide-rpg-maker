import { ENVIRONMENT_LIMITS, environmentCatalogSchema, environmentWorldSchema, environmentChunkSchema } from "@serrian/contracts";
import { previewUpstream } from "../../../../lib/preview-upstream";

export const dynamic = "force-dynamic";
export async function GET(_request: Request, { params }: { params: Promise<{ path: string[] }> }) {
  const { path } = await params;
  const resource = path.join("/");
  const image = /^artwork\/[a-z0-9-]+\.png$/.test(resource);
  const chunk = /^chunks\/[a-z0-9-]+\.json$/.test(resource);
  if (!image && !chunk && resource !== "catalog" && resource !== "world") return new Response(null, { status: 404 });
  const limit = image ? ENVIRONMENT_LIMITS.imageBytes : chunk ? ENVIRONMENT_LIMITS.chunkBytes : resource === "catalog" ? ENVIRONMENT_LIMITS.catalogBytes : ENVIRONMENT_LIMITS.worldBytes;
  try {
    const response = await fetch(previewUpstream("/environment/" + resource), { cache: "no-store", redirect: "error", signal: AbortSignal.timeout(12000) });
    const contentType = image ? "image/png" : "application/json";
    if (!response.ok || response.headers.get("content-type") !== contentType || Number(response.headers.get("content-length") ?? Infinity) > limit) throw new Error("Invalid resource");
    const bytes = await response.arrayBuffer();
    if (bytes.byteLength > limit) throw new Error("Resource too large");
    if (image) {
      const headers = new Headers({ "Content-Type": contentType, "Cache-Control": "private, max-age=3600, immutable" });
      const etag = response.headers.get("etag");
      if (etag) headers.set("ETag", etag);
      return new Response(bytes, { headers });
    }
    const raw = JSON.parse(new TextDecoder().decode(bytes));
    const result = resource === "catalog" ? environmentCatalogSchema.parse(raw) : resource === "world" ? environmentWorldSchema.parse(raw) : environmentChunkSchema.parse(raw);
    if (chunk) return new Response(bytes, { headers: { "Content-Type": contentType, "Cache-Control": "no-store" } });
    return Response.json(result, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return Response.json({ error: "The environment resource could not be validated. Check the local server/package and retry." }, { status: 422 });
  }
}
