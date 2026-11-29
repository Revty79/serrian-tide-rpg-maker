import { healthSchema } from "@serrian/contracts";

export const dynamic = "force-dynamic";
export async function GET() {
  try {
    const base = new URL(process.env.GAME_SERVER_URL ?? "http://127.0.0.1:4100");
    if (base.protocol !== "http:" || base.hostname !== "127.0.0.1" || base.username || base.password) throw new Error("Invalid local upstream");
    const response = await fetch(new URL("/healthz", base), { cache: "no-store", signal: AbortSignal.timeout(2000) });
    if (!response.ok) throw new Error("Unavailable");
    return Response.json(healthSchema.parse(await response.json()), { headers: { "Cache-Control": "no-store" } });
  } catch {
    return Response.json({ status: "unavailable" }, { status: 503, headers: { "Cache-Control": "no-store" } });
  }
}
