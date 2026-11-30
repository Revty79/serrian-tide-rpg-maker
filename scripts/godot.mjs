import { spawnSync, spawn } from "node:child_process";
import { readFileSync, writeFileSync, existsSync, mkdirSync } from "node:fs";
import { resolve } from "node:path";
import { build } from "esbuild";
import { createHash } from "node:crypto";
import { homedir } from "node:os";
import { appearanceCatalogSchema, resolveAppearance } from "@serrian/contracts";

const toolchain = JSON.parse(readFileSync("toolchain.json", "utf8"));
const local = resolve(`.tools/godot/Godot_v${toolchain.godot.release}_win64_console.exe`);
const executable = process.env.GODOT_BIN ?? (process.platform === "win32" && existsSync(local) ? local : "godot");
const version = spawnSync(executable, ["--version"], { encoding: "utf8", windowsHide: true });
if (version.error || version.status !== 0 || !version.stdout.trim().startsWith(`${toolchain.godot.version}.stable.`) || version.stdout.includes("mono")) {
  console.error(`Require Godot Standard ${toolchain.godot.release}. Install it or set GODOT_BIN. Detected: ${version.stdout?.trim() || "unavailable"}`);
  process.exit(1);
}
const project = resolve("apps/godot");
const mode = process.argv[2];
if (mode === "check") {
  mkdirSync(".local", { recursive: true });
  const catalog = appearanceCatalogSchema.parse(JSON.parse(readFileSync("assets/manifests/appearance.json", "utf8")));
  writeFileSync(".local/appearance-native-plans.json", JSON.stringify({ catalog, plans: catalog.resources.filter(r => r.kind === "base").flatMap(body => catalog.presets.map(p => resolveAppearance(catalog, { ...p.selection, body: body.assetId }))) }));
}
if (mode === "export") {
  const templatesRoot = process.platform === "win32"
    ? resolve(process.env.APPDATA ?? "", "Godot/export_templates")
    : process.platform === "darwin" ? resolve(homedir(), "Library/Application Support/Godot/export_templates")
      : resolve(process.env.XDG_DATA_HOME ?? resolve(homedir(), ".local/share"), "godot/export_templates");
  const template = resolve(templatesRoot, toolchain.godot.templatesVersion, "web_nothreads_release.zip");
  if (!existsSync(template) || createHash("sha256").update(readFileSync(template)).digest("hex") !== toolchain.godot.webReleaseTemplateSha256) {
    console.error("The matching verified single-thread Web release template is missing or altered. Run npm run godot:bootstrap on Windows or install the exact pinned templates.");
    process.exit(1);
  }
}
if (mode === "open") {
  const child = spawn(executable, ["--path", project, "--editor"], { detached: true, stdio: "ignore", windowsHide: true });
  child.on("error", () => { process.exitCode = 1; });
  child.unref();
} else {
  const runs = mode === "check"
    ? [["--headless", "--path", project, "--editor", "--import", "--quit"], ["--headless", "--path", project, "--quit-after", "2"], ["--headless", "--path", project, "res://scenes/environment.tscn", "--quit-after", "2"], ["--headless", "--path", project, "res://scenes/character.tscn", "--quit-after", "2"], ["--headless", "--path", project, "res://scenes/appearance.tscn", "--quit-after", "2"], ["--headless", "--path", project, "--script", "res://scripts/character-import-check.gd", "--", resolve("assets/runtime/character/traveler-r1-standard.glb"), resolve("assets/runtime/character/traveler-r1-low.glb")]]
    : mode === "export" ? [["--headless", "--path", project, "--export-release", "Web", resolve("apps/web/public/game/index.html")]] : [];
  if (runs.length === 0) throw new Error("Usage: godot.mjs check|open|export");
  if (mode === "check") runs.push(["--headless", "--path", project, "--script", "res://scripts/appearance-import-check.gd", "--", resolve(".local/appearance-native-plans.json"), resolve("assets/runtime/appearance")]);
  if (mode === "check") {
    runs.push(["--headless", "--path", project, "res://scenes/physical.tscn", "--quit-after", "2"]);
    runs.push(["--headless", "--path", project, "--script", "res://scripts/physical-check.gd", "--", resolve("assets/scenes/physical")]);
    runs.push(["--headless", "--path", project, "--script", "res://scripts/village-lifecycle-check.gd"]);
    runs.push(["--headless", "--path", project, "--script", "res://scripts/village-check.gd", "--", resolve("assets/scenes/village")]);
    runs.push(["--headless", "--path", project, "--script", "res://scripts/consolidation-check.gd", "--", resolve("assets/scenes/consolidation")]);
    runs.push(["--headless", "--path", project, "--script", "res://scripts/consolidation-skin-check.gd", "--", resolve("assets")]);
    runs.push(["--headless", "--path", project, "--script", "res://scripts/village-animation-check.gd", "--", resolve("assets")]);
  }
  mkdirSync(".local", { recursive: true });
  for (const args of runs) {
    const result = spawnSync(executable, args, { encoding: "utf8", windowsHide: true, timeout: 120000 });
    process.stdout.write(result.stdout ?? "");
    process.stderr.write(result.stderr ?? "");
    if (result.error || result.status !== 0 || /(?:SCRIPT ERROR:|ERROR:)/.test(`${result.stdout}\n${result.stderr}`)) {
      console.error(`Godot ${mode} step failed: ${JSON.stringify(args)}; status=${result.status}; signal=${result.signal}; error=${result.error?.message ?? "none"}. Exports require matching 4.7.2.stable Standard templates.`);
      process.exit(1);
    }
  }
  if (mode === "export") {
    const htmlPath = "apps/web/public/game/index.html";
    const html = readFileSync(htmlPath, "utf8");
    const inline = html.match(/<script>(window\.PreviewEngineConfig = [\s\S]*?;)<\/script>/);
    if (!inline) throw new Error("Exported shell configuration was not found.");
    writeFileSync("apps/web/public/game/preview-config.js", inline[1]);
    writeFileSync(htmlPath, html.replace(inline[0], '<script src="./preview-config.js"></script>'));
    await build({ entryPoints: ["apps/web/src/lib/game-bridge.ts"], bundle: true, minify: true, platform: "browser", target: "es2022", outfile: "apps/web/public/game/preview-bridge.js" });
    console.log("Built the strictly versioned browser bridge alongside the Godot export.");
  }
}
