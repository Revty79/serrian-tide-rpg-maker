// Deliberately restrictive V0.0.0 operator boundary. Revisit via a reviewed decision
// before introducing non-local database targets or application runtime persistence.
export function assertLocalDatabaseTarget(rawUrl: string, scope: string | undefined): URL {
  let url: URL;
  try { url = new URL(rawUrl); } catch { throw new Error("Invalid RPG Maker database URL (value redacted)."); }
  if (
    scope !== "serrian-rpg-maker-local-only" ||
    !["postgres:", "postgresql:"].includes(url.protocol) ||
    url.hostname !== "127.0.0.1" ||
    url.port !== "55439" ||
    url.pathname !== "/serrian_rpg_maker_dev" ||
    decodeURIComponent(url.username) !== "serrian_rpg_maker" ||
    !url.password || url.password.includes("REPLACE") ||
    url.search !== "" || url.hash !== ""
  ) {
    throw new Error("Refusing database target: require the dedicated RPG Maker local database, role, port and scope.");
  }
  return url;
}
