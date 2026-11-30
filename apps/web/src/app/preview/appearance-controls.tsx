"use client";

import { useEffect, useState } from "react";
import { appearanceCatalogSchema, serializeAppearance, reconstructAppearance, type AppearanceCatalog, type AppearanceMetrics, type AppearanceSelection } from "@serrian/contracts";

const slotLabels: Record<keyof AppearanceSelection["slots"], string> = { hair: "Hair style", inner: "Clothing layer", outer: "Armor layer", legs: "Trousers", feet: "Footwear", head: "Head covering", right: "Right hand prop", left: "Left hand prop" };
export default function AppearanceControls({ ready, metrics, status, request, reload }: { ready: boolean; metrics: AppearanceMetrics | null; status: { state: string; message: string } | null; request: (value: AppearanceSelection) => number; reload: () => void }) {
  const [catalog, setCatalog] = useState<AppearanceCatalog | null>(null), [error, setError] = useState("");
  const [revision, setRevision] = useState(0);
  const [definition, setDefinition] = useState(""), [definitionStatus, setDefinitionStatus] = useState("");
  const [draft, setDraft] = useState<{ selection: AppearanceSelection; sequence: number; previousStatus: typeof status } | null>(null);
  useEffect(() => {
    const abort = new AbortController();
    void fetch("/api/appearance/catalog", { cache: "no-store", signal: abort.signal }).then(async response => { if (!response.ok) throw new Error("Unavailable choices"); const c = appearanceCatalogSchema.parse(await response.json()); setCatalog(c); setError(""); }).catch(() => { if (!abort.signal.aborted) setError("Visual choices could not be validated. Reload appearance to retry; the current look remains available."); });
    return () => abort.abort();
  }, [revision]);
  const pending = draft && (!metrics || metrics.sequence < draft.sequence) && !(status?.state === "error" && status !== draft.previousStatus);
  const selection = pending ? draft.selection : metrics?.selection ?? catalog?.defaults ?? null;
  const choose = (next: AppearanceSelection) => { const sequence = request(next); setDraft({ selection: next, sequence, previousStatus: status }); };
  return <section className="appearance-controls" aria-labelledby="appearance-title">
    <h2 id="appearance-title">Shape your look</h2>
    <p>Try separate layers, colors and visible props. Changes last for this preview only and carry no game statistics.</p>
    {error && <p role="status" className="status-error">{error}</p>}
    {catalog && selection && <details open><summary>Customize appearance</summary><fieldset disabled={!ready}>
      <legend className="visually-hidden">Visual appearance choices</legend>
      <label>Base body<select aria-label="Base body" value={selection.body} onChange={event => choose({ ...selection, body: event.target.value })}>{catalog.resources.filter(r => r.kind === "base").map(r => <option value={r.assetId} key={r.assetId}>{r.displayName}</option>)}</select></label>
      <div className="appearance-presets">{catalog.presets.map(preset => <button key={preset.id} onClick={() => choose({ ...preset.selection, body: selection.body })}>{preset.label}</button>)}</div>
      {([["skin", "Skin tone", "skin"], ["cloth", "Cloth color", "cloth"], ["hairColor", "Hair color", "hair"]] as const).map(([field, label, palette]) => <label key={field}>{label}<select aria-label={label} value={selection[field]} onChange={event => choose({ ...selection, [field]: event.target.value })}>{catalog.palettes[palette].map(p => <option value={p.id} key={p.id}>{p.label}</option>)}</select></label>)}
      {(Object.keys(slotLabels) as (keyof AppearanceSelection["slots"])[]).map(slot => <label key={slot}>{slotLabels[slot]}<select aria-label={slotLabels[slot]} value={selection.slots[slot] ?? ""} onChange={event => choose({ ...selection, slots: { ...selection.slots, [slot]: event.target.value || null } })}><option value="">None</option>{catalog.resources.filter(r => r.slot === slot && r.fitBodies.includes(selection.body)).map(r => <option value={r.assetId} key={r.assetId}>{r.displayName}</option>)}</select></label>)}
      <label>Carry right-hand prop<select aria-label="Carry right-hand prop" value={selection.carry} onChange={event => choose({ ...selection, carry: event.target.value as "hand" | "back" })}><option value="hand">In hand</option><option value="back">On back</option></select></label>
      <button onClick={() => choose(catalog.defaults)}>Restore default appearance</button>
      <details className="appearance-definition"><summary>Keep an appearance</summary><p>Copy this preview definition to reconstruct the same registered look. It does not save an account or character.</p>
        <button onClick={() => { if (metrics?.catalogRevision !== catalog.revision) { setDefinitionStatus("Reload appearance to refresh the registered choices before exporting."); return; } setDefinition(JSON.stringify(serializeAppearance(catalog, metrics.selection), null, 2)); setDefinitionStatus("Appearance definition is ready to copy."); }}>Export appearance</button>
        <label>Appearance JSON<textarea aria-label="Appearance JSON" maxLength={65536} rows={7} value={definition} onChange={event => setDefinition(event.target.value)} spellCheck={false} /></label>
        <button onClick={() => { try { if (metrics?.catalogRevision !== catalog.revision || new TextEncoder().encode(definition).length > 65536) throw new Error(); const restored = reconstructAppearance(catalog, JSON.parse(definition)); choose(restored); setDefinitionStatus("Registered appearance requested. The current look is retained if loading fails."); } catch { setDefinitionStatus("This definition is invalid or its registered revisions are unavailable. The current look is retained."); } }}>Reconstruct appearance</button>
        {definitionStatus && <p role="status">{definitionStatus}</p>}
      </details>
    </fieldset></details>}
    <button disabled={!ready} onClick={() => { setRevision(n => n + 1); reload(); }}>Reload appearance</button>
    {status && <p role="status" className={`preview-status status-${status.state}`}>{status.message}</p>}
  </section>;
}
