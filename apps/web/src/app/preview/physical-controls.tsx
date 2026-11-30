"use client";
import { useState } from "react";
import type { PhysicalMetrics } from "@serrian/contracts";

type Action = "destination" | "cancel" | "door" | "reload";
export default function PhysicalControls({ ready, metrics, status, request }: { ready: boolean; metrics: PhysicalMetrics | null; status: { state: string; message: string } | null; request(action: Action, destination?: { x: number; z: number }): void }) {
  // Preserve intermediate empty/minus/decimal input until the user submits.
  const [x,setX]=useState("6"),[z,setZ]=useState("-2");
  const destinations: [string,number,number][] = [["Workshop doorstep",6,-2],["Inside workshop",6,-7],["Ramp foot",-10.5,9],["Raised terrace",-4,9],["Stair foot",-4,14.5],["Behind the oak",12,-8],["In front of the oak",12,-4]];
  return <section><h2>Explore the physical world</h2><p>Click the ground to travel. WASD takes over. Approach the workshop, then press E or use the door button. The stone terrace has a west ramp and south stairs.</p>
    <div className="button-row"><button disabled={!ready} onClick={()=>request("door")}>{metrics?.doorOpen ? "Close nearby door" : "Open nearby door"}</button><button disabled={!ready} onClick={()=>request("cancel")}>Stop travel</button></div>
    <p>Travel to a study point:</p><div className="button-row">{destinations.map(([name,dx,dz])=><button key={name} disabled={!ready||!metrics?.valid} onClick={()=>request("destination",{x:dx,z:dz})}>{name}</button>)}</div>
    <form onSubmit={e=>{e.preventDefault();const point={x:Number(x),z:Number(z)};if(x.trim()&&z.trim()&&Number.isFinite(point.x)&&Number.isFinite(point.z))request("destination",point);}}><label>Destination X<input aria-label="Destination X" type="number" required min={-31} max={31} step={.5} value={x} onChange={e=>setX(e.target.value)}/></label><label>Destination Z<input aria-label="Destination Z" type="number" required min={-31} max={31} step={.5} value={z} onChange={e=>setZ(e.target.value)}/></label><button disabled={!ready||!metrics?.valid}>Travel to destination</button></form>
    <p className="control-hint">Routes use currently available local surfaces. A closed door blocks its route. Long journeys use keyboard travel across chunks. The gold perimeter marks this study&apos;s limits.</p>
    <p role="status">{metrics ? `${metrics.navigationState} · ${metrics.floorId} · elevation ${metrics.supportY.toFixed(2)} m${metrics.interior ? " · interior cutaway" : ""}` : "Physical world checks begin after launch."}</p>
    {status&&<p role="status" className={`preview-feedback feedback-${status.state}`}>{status.message}</p>}
    <button disabled={!ready||status?.state==="loading"} onClick={()=>request("reload")}>Reload physical world</button>
  </section>;
}
