import { PHYSICAL_LIMITS, physicalWorldSchema, physicalChunkSchema } from "@serrian/contracts";
import { previewUpstream } from "../../../../lib/preview-upstream";

export const dynamic = "force-dynamic";
export async function GET(_request: Request, { params }: { params: Promise<{ path: string[] }> }) {
  const { path } = await params, resource = path.join("/");
  if(resource!=="world"&&!/^chunks\/physical-x[mp]\d-z[mp]\d-r\d+\.json$/.test(resource))return new Response(null,{status:404});
  const limit=resource==="world"?PHYSICAL_LIMITS.worldBytes:PHYSICAL_LIMITS.chunkBytes;
  try{
    const response=await fetch(previewUpstream("/physical/"+resource),{cache:"no-store",redirect:"error",signal:AbortSignal.timeout(12000)});
    if(!response.ok||response.headers.get("content-type")!=="application/json"||Number(response.headers.get("content-length")??Infinity)>limit)throw new Error("Invalid physical resource");
    const bytes=await response.arrayBuffer();if(bytes.byteLength>limit)throw new Error("Oversized physical resource");
    const raw=JSON.parse(new TextDecoder().decode(bytes));(resource==="world"?physicalWorldSchema:physicalChunkSchema).parse(raw);
    return new Response(bytes,{headers:{"Content-Type":"application/json","Cache-Control":"no-store"}});
  }catch{return Response.json({error:"Physical data is missing or invalid. Travel pauses until valid data is restored and reloaded."},{status:422});}
}
