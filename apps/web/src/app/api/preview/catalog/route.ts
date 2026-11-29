import { previewCatalogSchema } from "@serrian/contracts";
import { previewUpstream } from "../../../../lib/preview-upstream";

export const dynamic = "force-dynamic";
export async function GET() {
  try {
    const response = await fetch(previewUpstream("/preview/catalog"), { cache: "no-store", redirect: "error", signal: AbortSignal.timeout(5000) });
    if (!response.ok || Number(response.headers.get("content-length") ?? 0) > 32768) throw new Error("Unavailable catalog");
    const raw = await response.text();
    if (raw.length > 32768) throw new Error("Catalog too large");
    return Response.json(previewCatalogSchema.parse(JSON.parse(raw)), { headers: { "Cache-Control": "no-store" } });
  } catch {
    return Response.json({ error: "Artwork catalog unavailable. Start the game server and check the preview assets, then retry." }, { status: 503 });
  }
}
