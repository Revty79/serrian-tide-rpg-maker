export type ServerConfig = { host: "127.0.0.1"; port: number; webOrigin: string };

export function readConfig(env: NodeJS.ProcessEnv): ServerConfig {
  const host = env.SERVER_HOST ?? "127.0.0.1";
  const port = Number(env.SERVER_PORT ?? "4100");
  const webOrigin = env.WEB_ORIGIN ?? "http://127.0.0.1:3100";
  const origin = new URL(webOrigin);
  if (host !== "127.0.0.1" || !Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error("V0.0.0 requires a loopback host and valid port.");
  }
  if (origin.protocol !== "http:" || origin.hostname !== "127.0.0.1" || origin.origin !== webOrigin) {
    throw new Error("V0.0.0 WEB_ORIGIN must be an exact loopback HTTP origin.");
  }
  return { host, port, webOrigin };
}
