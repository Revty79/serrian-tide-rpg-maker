import { APPEARANCE_LIMITS, CHARACTER_LIMITS, appearanceCatalogSchema } from "@serrian/contracts";
import { previewUpstream } from "../../../../lib/preview-upstream";

export const dynamic = "force-dynamic";
export async function GET(_request: Request, { params }: { params: Promise<{ path: string[] }> }) {
  const { path } = await params, resource = path.join("/"), model = /^models\/[a-z0-9-]+\.glb$/.test(resource);
  if (resource !== "catalog" && !model) return new Response(null, { status: 404 });
  const limit = model ? CHARACTER_LIMITS.modelBytes : APPEARANCE_LIMITS.catalogBytes;
  try {
    const response = await fetch(previewUpstream("/appearance/" + resource), { cache: "no-store", redirect: "error", signal: AbortSignal.timeout(12000) });
    const type = model ? "model/gltf-binary" : "application/json";
    if (!response.ok || response.headers.get("content-type") !== type || Number(response.headers.get("content-length") ?? Infinity) > limit) throw new Error("Invalid modular resource");
    const bytes = await response.arrayBuffer();
    if (bytes.byteLength > limit) throw new Error("Oversized modular resource");
    if (!model) return Response.json(appearanceCatalogSchema.parse(JSON.parse(new TextDecoder().decode(bytes))), { headers: { "Cache-Control": "no-store" } });
    const headers = new Headers({ "Content-Type": type, "Cache-Control": "private, max-age=3600, immutable" });
    const etag = response.headers.get("etag"); if (etag) headers.set("ETag", etag);
    return new Response(bytes, { headers });
  } catch { return Response.json({ error: "The visual appearance resource could not be validated. Check the registered package and retry." }, { status: 422 }); }
}
