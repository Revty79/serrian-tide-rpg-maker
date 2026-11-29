import { MAX_ARTWORK_BYTES } from "@serrian/contracts";
import { previewUpstream } from "../../../../../lib/preview-upstream";

export const dynamic = "force-dynamic";
export async function GET(_request: Request, { params }: { params: Promise<{ file: string }> }) {
  try {
    const { file } = await params;
    if (!/^[a-z0-9-]+\.png$/.test(file)) return new Response(null, { status: 404 });
    const response = await fetch(previewUpstream(`/preview/artwork/${file}`), { cache: "no-store", redirect: "error", signal: AbortSignal.timeout(10000) });
    if (!response.ok || response.headers.get("content-type") !== "image/png" || Number(response.headers.get("content-length") ?? 0) > MAX_ARTWORK_BYTES) throw new Error("Invalid artwork");
    const bytes = await response.arrayBuffer();
    if (bytes.byteLength > MAX_ARTWORK_BYTES) throw new Error("Artwork too large");
    return new Response(bytes, { headers: { "Content-Type": "image/png", "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" } });
  } catch {
    return Response.json({ error: "Artwork could not be loaded or validated." }, { status: 422 });
  }
}
