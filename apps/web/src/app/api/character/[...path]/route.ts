import { CHARACTER_LIMITS, characterAssetSchema } from "@serrian/contracts";
import { previewUpstream } from "../../../../lib/preview-upstream";

export const dynamic = "force-dynamic";
export async function GET(_request: Request, { params }: { params: Promise<{ path: string[] }> }) {
  const { path } = await params, resource = path.join("/"), model = /^models\/[a-z0-9-]+\.glb$/.test(resource);
  if (resource !== "manifest" && !model) return new Response(null, { status: 404 });
  const limit = model ? CHARACTER_LIMITS.modelBytes : CHARACTER_LIMITS.manifestBytes;
  try {
    const response = await fetch(previewUpstream("/character/" + resource), { cache: "no-store", redirect: "error", signal: AbortSignal.timeout(12000) });
    const type = model ? "model/gltf-binary" : "application/json";
    if (!response.ok || response.headers.get("content-type") !== type || Number(response.headers.get("content-length") ?? Infinity) > limit) throw new Error("Invalid character resource");
    const bytes = await response.arrayBuffer();
    if (bytes.byteLength > limit) throw new Error("Oversized character resource");
    if (!model) return Response.json(characterAssetSchema.parse(JSON.parse(new TextDecoder().decode(bytes))), { headers: { "Cache-Control": "no-store" } });
    const headers = new Headers({ "Content-Type": type, "Cache-Control": "private, max-age=3600, immutable" });
    const etag = response.headers.get("etag"); if (etag) headers.set("ETag", etag);
    return new Response(bytes, { headers });
  } catch { return Response.json({ error: "The character resource could not be validated. Check the local package and retry." }, { status: 422 }); }
}
