import { spawnSync, spawn } from "node:child_process";
import { readFileSync, existsSync, mkdirSync } from "node:fs";
import { resolve } from "node:path";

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
if (mode === "open") {
  const child = spawn(executable, ["--path", project, "--editor"], { detached: true, stdio: "ignore", windowsHide: true });
  child.on("error", () => { process.exitCode = 1; });
  child.unref();
} else {
  const runs = mode === "check"
    ? [["--headless", "--path", project, "--editor", "--import", "--quit"], ["--headless", "--path", project, "--quit-after", "2"]]
    : mode === "export" ? [["--headless", "--path", project, "--export-release", "Web", resolve("apps/web/public/game/index.html")]] : [];
  if (runs.length === 0) throw new Error("Usage: godot.mjs check|open|export");
  mkdirSync(".local", { recursive: true });
  for (const args of runs) {
    const result = spawnSync(executable, args, { encoding: "utf8", windowsHide: true, timeout: 120000 });
    process.stdout.write(result.stdout ?? "");
    process.stderr.write(result.stderr ?? "");
    if (result.error || result.status !== 0 || /(?:SCRIPT ERROR:|ERROR:)/.test(`${result.stdout}\n${result.stderr}`)) {
      console.error("Godot validation failed. Exports require the matching 4.7.2.stable Standard templates.");
      process.exit(1);
    }
  }
}
