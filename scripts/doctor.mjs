import { spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";

const pins = JSON.parse(readFileSync("toolchain.json", "utf8"));
console.log(`Node ${process.version}; pinned ${pins.node}`);
console.log(`npm ${process.env.npm_config_user_agent ?? "unknown"}; pinned ${pins.npm}`);
for (const binary of ["git", "docker"]) {
  const result = spawnSync(binary, ["--version"], { encoding: "utf8", windowsHide: true });
  console.log(result.status === 0 ? result.stdout.trim() : `${binary}: unavailable`);
}
for (const file of [".env.local", "apps/web/.env.local", "apps/server/.env.local"]) {
  console.log(`${file}: ${existsSync(file) ? "present (contents withheld)" : "missing; run npm run setup"}`);
}
console.log("Run npm run godot:check to verify the exact engine version and project import.");
console.log("Run npm run db:check after starting the dedicated PostgreSQL container.");
