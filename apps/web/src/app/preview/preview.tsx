"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { APP_VERSION, BRIDGE_VERSION, clientMessageSchema, hostMessageSchema, type HostMessage, type PreviewMetrics } from "@serrian/contracts";

type Phase = "idle" | "loading" | "ready" | "error";
type Status = { state: "loading" | "ok" | "error"; message: string };
type Action = Extract<HostMessage, { type: "host.command" }>["action"];

export default function Preview() {
  const [phase, setPhase] = useState<Phase>("idle");
  const [instance, setInstance] = useState<string | null>(null);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState("");
  const [metrics, setMetrics] = useState<PreviewMetrics | null>(null);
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
          else setServer({ state: message.state, message: message.message });
          break;
        case "client.metrics": setMetrics(message.metrics); break;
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
    setError(""); setProgress(0); setMetrics(null); setStartupMs(null); setArtwork(null); setServer(null);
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
      currentId.current = id;
      setInstance(id);
    } catch (problem) {
      setError(problem instanceof Error ? problem.message : "The environment could not launch. Retry when the local server is ready.");
      setPhase("error");
    } finally { launching.current = false; }
  }

  const ready = phase === "ready";
  const artBusy = !ready || artwork?.state === "loading";
  return <main className="preview-page">
    <header className="masthead"><Link href="/" className="wordmark">SERRIAN TIDE <span>RPG MAKER</span></Link><Link className="back-link" href="/">Return to website</Link></header>
    <div className="preview-heading"><div><p className="eyebrow">Hybrid environment study · V{APP_VERSION}</p><h1>Illustration, with depth.</h1><p>A small browser study of painted surroundings and three-dimensional objects.</p></div><span className={`preview-state state-${phase}`} data-testid="preview-state">{phase === "idle" ? "Ready to launch" : phase === "loading" ? "Loading environment" : phase === "ready" ? "Environment ready" : "Launch needs attention"}</span></div>
    <div className="preview-layout">
      <section className="preview-viewport" aria-label="Graphical environment">
        {instance && <iframe ref={iframe} key={instance} src={`/game/index.html?instanceId=${instance}`} title="Serrian Tide hybrid environment" data-ready={ready ? "true" : undefined} tabIndex={0} allow="fullscreen" />}
        {!ready && <div className="preview-overlay">
          <p className="eyebrow">Illustrated garden · 3D space</p>
          <h2>{phase === "error" ? "Let’s get the environment ready." : phase === "loading" ? "Opening your environment…" : "Step into the study."}</h2>
          {phase === "loading" ? <><progress aria-label="Environment download" max={1} value={progress} /><p>The browser is preparing the scene and checking its artwork.</p></> : phase === "error" ? <p role="alert">{error}</p> : <p>Painted terrain and trees surround a three-dimensional marker. Explore the proposed elevated view.</p>}
          <button ref={launchButton} className="primary-button" onClick={() => void launch()} disabled={phase === "loading"}>{phase === "error" ? "Retry environment" : "Launch environment"}</button>
        </div>}
      </section>
      <aside className="preview-controls" aria-label="Environment controls">
        <section><h2>View the scene</h2><p>Fixed elevated camera. Zoom changes the view; the world keeps its dimensions.</p>
          <div className="button-row"><button onClick={() => command("zoom-in")} disabled={!ready}>Zoom in</button><button onClick={() => command("zoom-out")} disabled={!ready}>Zoom out</button></div>
          <p className="control-hint">Mouse wheel to zoom. Escape returns keyboard focus to these controls.</p>
        </section>
        <section><h2>Artwork study</h2><p>Switch the tree illustration while keeping its physical placement.</p>
          <div className="button-row"><button onClick={() => command("tree-r1")} disabled={artBusy}>Green tree</button><button onClick={() => command("tree-r2")} disabled={artBusy}>Autumn tree</button></div>
          <button onClick={() => command("reload-artwork")} disabled={artBusy}>Reload active artwork</button>
          <label className="quality-label">Texture quality<select disabled={artBusy} value={metrics?.textureMaxDimension && metrics.textureMaxDimension <= 512 ? "low" : "standard"} onChange={event => command(event.target.value === "low" ? "quality-low" : "quality-standard")}><option value="standard">Standard detail</option><option value="low">Lower memory</option></select></label>
          {artwork && <p className={`preview-feedback feedback-${artwork.state}`} role="status">{artwork.message}</p>}
        </section>
        <section><h2>Connection</h2><p className={`preview-feedback feedback-${server?.state ?? "loading"}`} role="status">{server?.message ?? "Connection is checked after launch."}</p><button disabled={!ready || server?.state === "loading"} onClick={() => command("probe")}>Retry connection</button></section>
        <button ref={exitButton} onClick={exit} disabled={!instance} className="exit-button">Exit environment</button>
      </aside>
    </div>
    <details className="preview-diagnostics"><summary>Preview measurements</summary><div className="diagnostic-grid">
      <p>Startup <strong>{startupMs === null ? "—" : `${(startupMs / 1000).toFixed(2)} s`}</strong></p>
      <p>Frame rate <strong>{metrics ? `${metrics.fps.toFixed(0)} FPS` : "—"}</strong></p>
      <p>Frame time p50 / p95 <strong>{metrics ? `${metrics.frameP50Ms.toFixed(1)} / ${metrics.frameP95Ms.toFixed(1)} ms` : "—"}</strong></p>
      <p>Engine static memory <strong>{metrics?.staticMemoryBytes ? `${(metrics.staticMemoryBytes / 1048576).toFixed(1)} MiB` : "Not reported"}</strong></p>
      <p>Engine texture memory <strong>{metrics?.textureMemoryBytes ? `${(metrics.textureMemoryBytes / 1048576).toFixed(1)} MiB` : "Not reported"}</strong></p>
      <p>Camera size / tree revision <strong>{metrics ? `${metrics.zoom.toFixed(1)} m / r${metrics.treeRevision}` : "—"}</strong></p>
    </div><p>Engine counters are partial observations, not total browser or GPU memory. This scene does not establish low-end hardware support.</p></details>
    <p className="preview-footnote">V0.0.1 technical preview. Original AI-generated test artwork; camera and visual execution await owner review. Character animation and gameplay arrive in later builds.</p>
  </main>;
}
