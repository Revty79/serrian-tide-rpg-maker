import { randomBytes } from "node:crypto";
import { readFile, writeFile, access } from "node:fs/promises";
import { resolve } from "node:path";

for (const directory of [".", "apps/web", "apps/server"]) {
  const target = resolve(directory, ".env.local");
  try { await access(target); console.log(`Preserved ${directory}/.env.local`); continue; } catch { /* Create only when missing. */ }
  const password = randomBytes(24).toString("hex");
  const template = await readFile(resolve(directory, ".env.example"), "utf8");
  await writeFile(target, template.replaceAll("REPLACE_WITH_GENERATED_LOCAL_PASSWORD", password), { flag: "wx", mode: 0o600 });
  console.log(`Created ${directory}/.env.local (credentials withheld)`);
}
