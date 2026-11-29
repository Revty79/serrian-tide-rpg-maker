import assert from "node:assert/strict";
import { test } from "node:test";
import { assertLocalDatabaseTarget } from "@serrian/database";

const valid = "postgresql://serrian_rpg_maker:test-password@127.0.0.1:55439/serrian_rpg_maker_dev";
const scope = "serrian-rpg-maker-local-only";
test("dedicated local database target is accepted", () => {
  assert.equal(assertLocalDatabaseTarget(valid, scope).port, "55439");
});
test("foreign databases, ports, users, options and missing scope fail before connection", () => {
  const rejected = [
    valid.replace("55439", "5432"), valid.replace("127.0.0.1", "database.example.com"),
    valid.replace("serrian_rpg_maker_dev", "serrian_tide_dev"), valid.replace("serrian_rpg_maker:", "postgres:"),
    `${valid}?host=other-host`, `${valid}#fragment`, "malformed", valid.replace("test-password", "REPLACE_ME"),
  ];
  for (const url of rejected) assert.throws(() => assertLocalDatabaseTarget(url, scope));
  assert.throws(() => assertLocalDatabaseTarget(valid, undefined));
  assert.throws(() => assertLocalDatabaseTarget(valid, "production"));
});
