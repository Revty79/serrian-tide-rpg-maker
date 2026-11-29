export function previewUpstream(path: string) {
  const base = new URL(process.env.GAME_SERVER_URL ?? "http://127.0.0.1:4100");
  if (base.protocol !== "http:" || base.hostname !== "127.0.0.1" || base.username || base.password || base.port !== "4100") throw new Error("Invalid preview upstream");
  return new URL(path, base);
}
