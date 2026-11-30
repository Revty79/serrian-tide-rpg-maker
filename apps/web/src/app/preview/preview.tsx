"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { APP_VERSION, BRIDGE_VERSION, APPEARANCE_VERSION, clientMessageSchema, hostMessageSchema, type HostMessage, type PreviewMetrics, type EnvironmentMetrics, type CharacterMetrics, type AppearanceMetrics, type AppearanceSelection, PHYSICAL_VERSION, type PhysicalMetrics } from "@serrian/contracts";
import AppearanceControls from "./appearance-controls";
import PhysicalControls from "./physical-controls";
import VillageControls from "./village-controls";
import {VILLAGE_VERSION,type VillageMetrics} from "@serrian/contracts";

type Phase = "idle" | "loading" | "ready" | "error";
type Status = { state: "loading" | "ok" | "error"; message: string };
type Action = Extract<HostMessage, { type: "host.command" }>["action"];

export default function Preview({ mode = "legacy" }: { mode?: "legacy" | "environment" | "character" | "appearance" | "physical" | "village" | "consolidation" }) {
  const environmental = mode !== "legacy";
  const physical = mode === "physical";
  const consolidation = mode === "consolidation";
  const village = mode === "village" || consolidation;
  const appearance = mode === "appearance" || physical || village;
  const character = mode === "character" || appearance;
  const [phase, setPhase] = useState<Phase>("idle");
  const [instance, setInstance] = useState<string | null>(null);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState("");
  const [metrics, setMetrics] = useState<PreviewMetrics | null>(null);
  const [environmentMetrics, setEnvironmentMetrics] = useState<EnvironmentMetrics | null>(null);
  const [characterMetrics, setCharacterMetrics] = useState<CharacterMetrics | null>(null);
  const [characterStatus, setCharacterStatus] = useState<Status | null>(null);
  const [appearanceMetrics, setAppearanceMetrics] = useState<AppearanceMetrics | null>(null);
  const [appearanceStatus, setAppearanceStatus] = useState<Status | null>(null);
  const appearanceSequence = useRef(0);
  const physicalSequence = useRef(0);
  const villageSequence = useRef(0);
  const [villageMetrics,setVillageMetrics]=useState<VillageMetrics|null>(null);
  const [villageStatus,setVillageStatus]=useState<Status|null>(null);
  const [physicalMetrics, setPhysicalMetrics] = useState<PhysicalMetrics | null>(null);
  const [physicalStatus, setPhysicalStatus] = useState<Status | null>(null);
  const [qualityPreference, setQualityPreference] = useState<"standard" | "low">("standard");
  const [launchQuality, setLaunchQuality] = useState<"standard" | "low">("standard");
  const [startupMs, setStartupMs] = useState<number | null>(null);
  const [artwork, setArtwork] = useState<Status | null>(null);
  const [server, setServer] = useState<Status | null>(null);
  const iframe = useRef<HTMLIFrameElement>(null);
  const launchButton = useRef<HTMLButtonElement>(null);
  const exitButton = useRef<HTMLButtonElement>(null);
  const currentId = useRef<string | null>(null);
  const launching = useRef(false);
  const startedAt = useRef(0);

  const post = useCallback((message: HostMessage) => {
    const validated = hostMessageSchema.parse(message);
    iframe.current?.contentWindow?.postMessage(validated, window.location.origin);
  }, []);
  const command = useCallback((action: Action) => {
    if (currentId.current) post({ type: "host.command", action, bridgeVersion: BRIDGE_VERSION, instanceId: currentId.current });
  }, [post]);
  const characterCommand = useCallback((action: Extract<HostMessage, { type: "host.character-command" }>["action"]) => {
    if (currentId.current) post({ type: "host.character-command", action, bridgeVersion: BRIDGE_VERSION, instanceId: currentId.current });
  }, [post]);
  const requestAppearance = useCallback((selection: AppearanceSelection) => {
    const sequence = ++appearanceSequence.current;
    if (currentId.current) post({ type: "host.appearance", bridgeVersion: BRIDGE_VERSION, instanceId: currentId.current, presentationVersion: APPEARANCE_VERSION, sequence, selection });
    return sequence;
  }, [post]);
  const requestPhysical = useCallback((action: "destination" | "cancel" | "door" | "reload", destination?: { x: number; z: number }) => {
    if (currentId.current) post({ type: "host.physical", bridgeVersion: BRIDGE_VERSION, instanceId: currentId.current, presentationVersion: PHYSICAL_VERSION, sequence: ++physicalSequence.current, action, ...(destination ? { destination } : {}) });
  }, [post]);
  const requestVillage=useCallback((action:Extract<HostMessage,{type:"host.village"}>["action"],payload?:{destination?:{x:number;z:number};backgrounds?:0|1|3|7|11|12|23;legacy?:boolean;refinement?:boolean})=>{if(currentId.current)post({type:"host.village",bridgeVersion:BRIDGE_VERSION,instanceId:currentId.current,presentationVersion:VILLAGE_VERSION,sequence:++villageSequence.current,action,...payload});},[post]);
  const release = useCallback(() => {
    currentId.current = null;
    setInstance(null); // Removing the browsing context destroys its WASM/GL runtime.
  }, []);
  const exit = useCallback(() => {
    command("exit");
    release();
    setPhase("idle");
    requestAnimationFrame(() => launchButton.current?.focus());
  }, [command, release]);

  useEffect(() => {
    const receive = (event: MessageEvent) => {
      if (event.origin !== window.location.origin || event.source !== iframe.current?.contentWindow || !currentId.current) return;
      const parsed = clientMessageSchema.safeParse(event.data);
      if (!parsed.success || parsed.data.instanceId !== currentId.current) return;
      const message = parsed.data;
      switch (message.type) {
        case "client.loading": setProgress(message.progress); break;
        case "client.booted": post({ type: "host.initialize", bridgeVersion: BRIDGE_VERSION, instanceId: currentId.current }); break;
        case "client.ready":
          setPhase("ready");
          setStartupMs(performance.now() - startedAt.current);
          iframe.current?.focus();
          break;
        case "client.status":
          if (message.scope === "artwork") setArtwork({ state: message.state, message: message.message });
          else if (message.scope === "character") setCharacterStatus({ state: message.state, message: message.message });
          else if (message.scope === "appearance") setAppearanceStatus({ state: message.state, message: message.message });
          else if (message.scope === "physical") setPhysicalStatus({ state: message.state, message: message.message });
          else if(message.scope==="village"||message.scope==="animation")setVillageStatus({state:message.state,message:message.message});
          else setServer({ state: message.state, message: message.message });
          break;
        case "client.village-metrics": setVillageMetrics(message.metrics); break;
        case "client.metrics": setMetrics(message.metrics); break;
        case "client.environment-metrics": setEnvironmentMetrics(message.metrics); break;
        case "client.character-metrics": setCharacterMetrics(message.metrics); break;
        case "client.appearance-metrics": setAppearanceMetrics(message.metrics); break;
        case "client.physical-metrics": setPhysicalMetrics(message.metrics); break;
        case "client.return-focus": exitButton.current?.focus(); break;
        case "client.error":
          setError(message.message);
          setPhase("error");
          release();
          break;
      }
    };
    window.addEventListener("message", receive);
    return () => { window.removeEventListener("message", receive); currentId.current = null; };
  }, [post, release]);

  useEffect(() => {
    if (!instance) return;
    const id = instance;
    const timeout = window.setTimeout(() => {
      if (currentId.current === id && !iframe.current?.dataset.ready) {
        setError("The environment took too long to start. Exit, close unused tabs, then retry.");
        setPhase("error");
        release();
      }
    }, 60000);
    return () => window.clearTimeout(timeout);
  }, [instance, release]);

  async function launch() {
    if (currentId.current || launching.current) return;
    launching.current = true;
    setError(""); setProgress(0); setMetrics(null); setEnvironmentMetrics(null); setCharacterMetrics(null); setCharacterStatus(null); setAppearanceMetrics(null); setAppearanceStatus(null); appearanceSequence.current = 0; physicalSequence.current = 0; setPhysicalMetrics(null); setPhysicalStatus(null); setStartupMs(null); setArtwork(null); setServer(null);
    setPhase("loading");
    startedAt.current = performance.now();
    try {
      if (!window.WebAssembly || !window.crypto?.randomUUID) throw new Error("This browser needs WebAssembly and a secure local connection to open the environment.");
      const probe = document.createElement("canvas");
      const gl = probe.getContext("webgl2");
      if (!gl) throw new Error("WebGL 2 is unavailable. Enable hardware acceleration or try a supported browser.");
      gl.getExtension("WEBGL_lose_context")?.loseContext();
      const response = await fetch("/game/index.html", { method: "HEAD", cache: "no-store", signal: AbortSignal.timeout(5000) });
      if (!response.ok) throw new Error("The environment export is missing. Build it with npm run godot:export, then retry.");
      const id = crypto.randomUUID();
      setLaunchQuality(qualityPreference);
      currentId.current = id;
      setInstance(id);
    } catch (problem) {
      setError(problem instanceof Error ? problem.message : "The environment could not launch. Retry when the local server is ready.");
      setPhase("error");
    } finally { launching.current = false; }
  }

  const ready = phase === "ready";
  const artBusy = !ready || artwork?.state === "loading" || (character && characterStatus?.state === "loading");
  const readings = environmental ? environmentMetrics : metrics;
  const navigate = (dx: number, dz: number) => {
    if (currentId.current && environmentMetrics) post({ type: "host.navigate", bridgeVersion: BRIDGE_VERSION, instanceId: currentId.current, x: environmentMetrics.cameraX + dx, z: environmentMetrics.cameraZ + dz });
  };
  return <main className="preview-page">
    <header className="masthead"><Link href="/" className="wordmark">SERRIAN TIDE <span>RPG MAKER</span></Link><Link className="back-link" href="/">Return to website</Link></header>
    <div className="preview-heading"><div><p className="eyebrow">{consolidation ? "Graphical performance lab" : village ? "Village and animation study" : physical ? "Physical world study" : appearance ? "Modular appearance study" : character ? "Character movement study" : environmental ? "Environmental rendering study" : "Original hybrid study"} · V{APP_VERSION}</p><h1>{consolidation ? "A world under study." : village ? "A village to wander." : physical ? "A world to move through." : appearance ? "A look of your own." : character ? "A traveler enters the clearing." : environmental ? "A clearing, coming to life." : "Illustration, with depth."}</h1><p>{consolidation ? "Explore a larger countryside and compare local graphical actor counts. These travelers are test actors; no multiplayer connection is involved." : village ? "Choose your traveler and wander the square, furnished interiors and woodland paths. Compare improved movement as you explore." : physical ? "Dress your traveler, follow the paths, climb the terrace and step inside the workshop." : appearance ? "Choose visual layers and props, then see them move in the illustrated world." : character ? "Walk among painted cottages and woodland. Follow the traveler, or step back to explore the landscape." : environmental ? "Follow the path through painted meadows, stone cottages and a changing landscape." : "A small browser study of painted surroundings and three-dimensional objects."}</p></div><span className={`preview-state state-${phase}`} data-testid="preview-state">{phase === "idle" ? "Ready to launch" : phase === "loading" ? "Loading environment" : phase === "ready" ? "Environment ready" : "Launch needs attention"}</span></div>
    <div className="preview-layout">
      <section className="preview-viewport" aria-label="Graphical environment">
        {instance && <iframe ref={iframe} key={instance} src={`/game/index.html?instanceId=${instance}&scene=${mode}&quality=${launchQuality}`} title="Serrian Tide hybrid environment" data-ready={ready ? "true" : undefined} tabIndex={0} allow="fullscreen" />}
        {!ready && <div className="preview-overlay">
          <p className="eyebrow">{village ? "Village and countryside · movement study" : environmental ? "Meadow clearing · environmental study" : "Illustrated garden · 3D space"}</p>
          <h2>{phase === "error" ? "Let’s get the environment ready." : phase === "loading" ? "Opening your environment…" : "Step into the study."}</h2>
          {phase === "loading" ? <><progress aria-label="Environment download" max={1} value={progress} /><p>The browser is preparing the scene and checking its artwork.</p></> : phase === "error" ? <p role="alert">{error}</p> : <p>{environmental ? "Explore illustrated buildings, vegetation and blended terrain from the proposed elevated view." : "Painted terrain and trees surround a three-dimensional marker. Explore the proposed elevated view."}</p>}
          <button ref={launchButton} className="primary-button" onClick={() => void launch()} disabled={phase === "loading"}>{phase === "error" ? "Retry environment" : "Launch environment"}</button>
        </div>}
      </section>
      <aside className="preview-controls" aria-label="Environment controls">
        {village && <VillageControls expanded={consolidation} ready={ready} metrics={villageMetrics} status={physicalStatus} animationStatus={villageStatus} request={requestVillage}/>}
        {physical && <PhysicalControls ready={ready} metrics={physicalMetrics} status={physicalStatus} request={requestPhysical} />}
        {appearance && <AppearanceControls key={instance ?? "idle"} ready={ready} metrics={appearanceMetrics} status={appearanceStatus} request={requestAppearance} reload={() => characterCommand("reload")} />}
        {character && <section><h2>Control the traveler</h2><p>WASD or arrow keys to walk. Hold Shift to run. Release to stand idle.</p><div className="button-row"><button disabled={!ready} onClick={() => characterCommand("walk")}>Walk mode</button><button disabled={!ready} onClick={() => characterCommand("run")}>Run mode</button></div><div className="button-row"><button disabled={!ready} aria-pressed={characterMetrics?.cameraMode === "follow"} onClick={() => characterCommand("follow")}>Control traveler</button><button disabled={!ready} aria-pressed={characterMetrics?.cameraMode === "inspect"} onClick={() => characterCommand("inspect")}>Inspect environment</button></div><p className="control-hint">{characterMetrics?.cameraMode === "inspect" ? "Inspection: WASD/arrows pan the view. Control traveler returns to following." : "Following: WASD/arrows move the traveler. Home returns to this view."} Demo speeds: walk {village ? "1.4" : "1.8"} m/s, run {village ? "3.2" : "3.6"} m/s. Canonical movement rules arrive in a later reviewed build.</p><button disabled={artBusy} onClick={() => characterCommand("reload")}>Reload character</button>{characterStatus && <p role="status" className={`preview-feedback feedback-${characterStatus.state}`}>{characterStatus.message}</p>}</section>}
        <section><h2>View the scene</h2><p>Fixed elevated camera. Zoom changes the view; the world keeps its dimensions.</p>
          <div className="button-row"><button onClick={() => command("zoom-in")} disabled={!ready}>Zoom in</button><button onClick={() => command("zoom-out")} disabled={!ready}>Zoom out</button></div>
          {environmental && <><div className="button-row"><button disabled={artBusy} onClick={() => navigate(0,-4)}>Pan north</button><button disabled={artBusy} onClick={() => navigate(0,4)}>Pan south</button></div><div className="button-row"><button disabled={artBusy} onClick={() => navigate(-4,0)}>Pan west</button><button disabled={artBusy} onClick={() => navigate(4,0)}>Pan east</button></div><button disabled={artBusy} onClick={() => character ? characterCommand("follow") : command("home")}>{character ? "Follow traveler" : "Return to clearing"}</button></>}
          <p className="control-hint">{character ? "Pan buttons or middle-mouse drag enter free inspection. Wheel to zoom. Escape releases movement and returns keyboard focus." : environmental ? "Pan with WASD/arrows or middle-mouse drag. Wheel to zoom. Escape returns keyboard focus." : "Mouse wheel to zoom. Escape returns keyboard focus to these controls."}</p>
        </section>
        <section><h2>Artwork study</h2><p>{environmental ? "Smaller prepared artwork keeps the same world-space size and placement." : "Switch the tree illustration while keeping its physical placement."}</p>
          {!environmental && <div className="button-row"><button onClick={() => command("tree-r1")} disabled={artBusy}>Green tree</button><button onClick={() => command("tree-r2")} disabled={artBusy}>Autumn tree</button></div>}
          <button onClick={() => command("reload-artwork")} disabled={artBusy}>{environmental ? "Reload environment" : "Reload active artwork"}</button>
          <label className="quality-label">{character ? "Graphical quality" : "Texture quality"}<select aria-label={character ? "Graphical quality" : "Texture quality"} disabled={environmental ? phase === "loading" || artwork?.state === "loading" || (character && characterStatus?.state === "loading") : artBusy} value={environmental ? ready ? environmentMetrics?.quality ?? qualityPreference : qualityPreference : metrics?.textureMaxDimension && metrics.textureMaxDimension <= 512 ? "low" : "standard"} onChange={event => { const quality = event.target.value === "low" ? "low" : "standard"; setQualityPreference(quality); if (ready) command(quality === "low" ? "quality-low" : "quality-standard"); }}><option value="standard">Standard detail</option><option value="low">Lower memory</option></select></label>
          {artwork && <p className={`preview-feedback feedback-${artwork.state}`} role="status">{artwork.message}</p>}
        </section>
        <section><h2>Connection</h2><p className={`preview-feedback feedback-${server?.state ?? "loading"}`} role="status">{server?.message ?? "Connection is checked after launch."}</p><button disabled={!ready || server?.state === "loading"} onClick={() => command("probe")}>Retry connection</button></section>
        <button ref={exitButton} onClick={exit} disabled={!instance} className="exit-button">Exit environment</button>
      </aside>
    </div>
    <details className="preview-diagnostics"><summary>Preview measurements</summary><div className="diagnostic-grid">
      <p>Startup <strong>{startupMs === null ? "—" : `${(startupMs / 1000).toFixed(2)} s`}</strong></p>
      <p>Frame rate <strong>{readings ? `${readings.fps.toFixed(0)} FPS` : "—"}</strong></p>
      <p>Frame time p50 / p95 <strong>{readings ? `${readings.frameP50Ms.toFixed(1)} / ${readings.frameP95Ms.toFixed(1)} ms` : "—"}</strong></p>
      <p>Engine static memory <strong>{readings?.staticMemoryBytes ? `${(readings.staticMemoryBytes / 1048576).toFixed(1)} MiB` : "Not reported"}</strong></p>
      <p>Engine texture memory <strong>{readings?.textureMemoryBytes ? `${(readings.textureMemoryBytes / 1048576).toFixed(1)} MiB` : "Not reported"}</strong></p>
      {character && <><p>Traveler / mode <strong>{characterMetrics ? `${characterMetrics.position.map(n => n.toFixed(2)).join(", ")} m · ${characterMetrics.gait} · ${characterMetrics.cameraMode}` : "—"}</strong></p><p>Rig / triangles <strong>{characterMetrics ? `${characterMetrics.bones} bones · ${characterMetrics.triangles.toLocaleString()} triangles` : "—"}</strong></p><p>Model / initialization <strong>{characterMetrics ? `${(characterMetrics.modelBytes/1048576).toFixed(2)} MiB · ${characterMetrics.initializationMs.toFixed(0)} ms` : "—"}</strong></p><p>Model requests / imports / live <strong>{characterMetrics ? `${characterMetrics.modelDownloads} / ${characterMetrics.modelImports} / ${characterMetrics.liveCharacters}` : "—"}</strong></p><p>Created / disposed <strong>{characterMetrics ? `${characterMetrics.creations} / ${characterMetrics.disposals}` : "—"}</strong></p><button disabled={!ready} onClick={() => characterCommand(characterMetrics?.animationEnabled ? "animation-off" : "animation-on")}>{characterMetrics?.animationEnabled ? "Pause skeletal animation" : "Resume skeletal animation"}</button></>}
      {village && <><p>Village travelers / rigs / players <strong>{villageMetrics ? `${villageMetrics.actors} / ${villageMetrics.actorSkeletons} / ${villageMetrics.actorPlayers}` : "—"}</strong></p><p>Animation reference / carry <strong>{villageMetrics ? `${villageMetrics.animationReference} / ${villageMetrics.carry}` : "—"}</strong></p><p>Animation CPU / physical metadata <strong>{villageMetrics ? `${villageMetrics.animationCpuUs} μs / ${villageMetrics.physicalLoadMs} ms` : "—"}</strong></p><p>Village navigation / collision <strong>{villageMetrics ? `${(villageMetrics.navigationLastUs/1000).toFixed(1)} ms / ${villageMetrics.collisionLastUs} μs` : "—"}</strong></p><p>Village adapters / disposal <strong>{villageMetrics ? `${villageMetrics.adapterCreations} / ${villageMetrics.adapterDisposals}` : "—"}</strong></p></>}
      {physical && <><p>Physical chunks / support triangles <strong>{physicalMetrics ? `${physicalMetrics.activeChunks} / ${physicalMetrics.supportTriangles}` : "—"}</strong></p><p>Collision last / peak <strong>{physicalMetrics ? `${physicalMetrics.collisionLastUs} / ${physicalMetrics.collisionPeakUs} μs` : "—"}</strong></p><p>Path search / expanded <strong>{physicalMetrics ? `${(physicalMetrics.navigationLastUs / 1000).toFixed(1)} ms / ${physicalMetrics.navigationExpanded}` : "—"}</strong></p><p>Physical adapters created / disposed <strong>{physicalMetrics ? `${physicalMetrics.adapterCreations} / ${physicalMetrics.adapterDisposals}` : "—"}</strong></p><p>Lighting <strong>{physicalMetrics?.shadowPolicy ?? "—"}</strong></p></>}
      {appearance && <><p>Appearance / draw calls <strong>{appearanceMetrics ? `${appearanceMetrics.renderedMeshes} meshes · ${appearanceMetrics.triangles.toLocaleString()} triangles · ${appearanceMetrics.drawCalls} scene draws` : "—"}</strong></p><p>Components created / disposed <strong>{appearanceMetrics ? `${appearanceMetrics.componentCreations} / ${appearanceMetrics.componentDisposals}` : "—"}</strong></p><p>Modular templates / source estimate <strong>{appearanceMetrics ? `${appearanceMetrics.templateEntries} · ${(appearanceMetrics.templateSourceBytes / 1048576).toFixed(2)} MiB` : "—"}</strong></p><p>Modular downloads / imports <strong>{appearanceMetrics ? `${appearanceMetrics.downloads} / ${appearanceMetrics.imports}` : "—"}</strong></p></>}
      {environmental ? <><p>Camera / world <strong>{environmentMetrics ? `${environmentMetrics.cameraX.toFixed(1)}, ${environmentMetrics.cameraZ.toFixed(1)} m · r${environmentMetrics.worldRevision}` : "—"}</strong></p><p>Resident chunks / instances <strong>{environmentMetrics ? `${environmentMetrics.loadedChunks} / ${environmentMetrics.loadedInstances} · ${environmentMetrics.chunkSizeM} m chunks` : "—"}</strong></p><p>Asset cache / hits <strong>{environmentMetrics ? `${environmentMetrics.cacheEntries} · ${(environmentMetrics.cacheBytes/1048576).toFixed(1)} MiB estimate · ${environmentMetrics.cacheHits} hits` : "—"}</strong></p><p>Image requests / decodes <strong>{environmentMetrics ? `${environmentMetrics.downloads} / ${environmentMetrics.decodes}` : "—"}</strong></p><p>Chunk additions / removals <strong>{environmentMetrics ? `${environmentMetrics.addedChunks} / ${environmentMetrics.removedChunks}` : "—"}</strong></p><p>Last landscape load <strong>{environmentMetrics ? `${environmentMetrics.lastLoadMs.toFixed(0)} ms` : "—"}</strong></p></> : <p>Camera size / tree revision <strong>{metrics ? `${metrics.zoom.toFixed(1)} m / r${metrics.treeRevision}` : "—"}</strong></p>}
    </div><p>Engine counters are partial observations, not total browser or GPU memory. This scene does not establish low-end hardware support.</p></details>
    <p className="preview-footnote">{village ? "V0.0.6 village and animation study. This is a noncanonical demonstration location; movement and interactions remain local presentation. Earlier previews are preserved." : physical ? "V0.0.5 physical presentation study. Collision, routes and doors are local demonstrations; canonical gameplay remains a separate reviewed milestone." : appearance ? "V0.0.4 visual appearance study. Body regions, separate clothing and props share one compatible rig. All choices are noncanonical and await owner review." : character ? "V0.0.3 local character study. One CC0-source rigged humanoid with separate test clothing; graphical approval and canonical gameplay remain future review." : environmental ? "Preserved V0.0.2 environmental study." : "Preserved V0.0.1 reference study."} Illustrated artwork, camera and visual execution await owner review. {appearance && <Link href="/character">Open movement study</Link>} {character && <Link href="/environment">Open environment study</Link>} {environmental && <Link href="/preview">Open original study</Link>}</p>
  </main>;
}
