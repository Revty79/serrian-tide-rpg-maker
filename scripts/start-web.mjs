import { cp } from "node:fs/promises";
import { spawn } from "node:child_process";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

// Next standalone tracing deliberately excludes public/static assets. Assemble
// only generated output before local startup, matching the container recipe.
const root = fileURLToPath(new URL("../", import.meta.url));
const web = resolve(root, "apps/web");
const packagedWeb = resolve(web, ".next/standalone/apps/web");
await Promise.all([
  cp(resolve(web, ".next/static"), resolve(packagedWeb, ".next/static"), { recursive: true }),
  cp(resolve(web, "public"), resolve(packagedWeb, "public"), { recursive: true }),
]);
const child = spawn(process.execPath, [resolve(packagedWeb, "server.js")], {
  stdio: "inherit",
  windowsHide: true,
  env: { ...process.env, HOSTNAME: "127.0.0.1", PORT: "3100" },
});
child.on("error", (error) => { console.error(error.message); process.exitCode = 1; });
child.on("exit", (code) => { process.exitCode = code ?? 1; });
process.on("SIGINT", () => child.kill("SIGINT"));
process.on("SIGTERM", () => child.kill("SIGTERM"));
