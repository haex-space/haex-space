import { test } from "node:test";
import assert from "node:assert/strict";
import { restoreImportMeta } from "../app/utils/importMeta.ts";

test("undoes the rewriting of the server build and leaves other text alone", () => {
  assert.equal(
    restoreImportMeta("debug: globalThis._importMeta_.env.DEV\nglobalThis._importMeta_.glob('./*.sql')"),
    "debug: import.meta.env.DEV\nimport.meta.glob('./*.sql')",
  );
  assert.equal(restoreImportMeta("debug: import.meta.env.DEV"), "debug: import.meta.env.DEV");
});
