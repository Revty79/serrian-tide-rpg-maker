import { readConfig } from "./config.js";
import { createFoundationServer } from "./server.js";

const config = readConfig(process.env);
const app = createFoundationServer(config);
app.server.on("error", (error) => { console.error("Game server failed:", error.message); process.exitCode = 1; });
app.server.listen(config.port, config.host, () => {
  console.log(`Serrian Tide RPG Maker server http://${config.host}:${config.port} (V0.0.1 preview; no gameplay)`);
});
let stopping = false;
const shutdown = () => {
  if (stopping) return;
  stopping = true;
  void app.close().catch(() => { process.exitCode = 1; });
};
process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
