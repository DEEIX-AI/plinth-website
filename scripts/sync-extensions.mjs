import assert from "node:assert/strict";
import { readFileSync, writeFileSync } from "node:fs";

const file = "src/lib/extensions-catalog.json";
const url = "https://raw.githubusercontent.com/DEEIX-AI/plinth-registry/main/index.json";
const response = await fetch(url, { signal: AbortSignal.timeout(30000) });
assert.ok(response.ok, `Registry returned HTTP ${response.status}`);
const { schema, extensions } = await response.json();
assert.equal(schema, 1);
assert.ok(Array.isArray(extensions) && extensions.length);
const seen = new Set();
const entries = extensions.map(item => {
  const { id, name, version, official, repository, tag, asset, sha256, minPlinth, summary, categories, permissions } = item;
  assert.ok(id && !seen.has(id), "Missing or duplicate extension ID");
  seen.add(id);
  assert.match(repository, /^[\w.-]+\/[\w.-]+$/);
  assert.match(sha256, /^[a-f0-9]{64}$/);
  assert.ok([name, version, tag, asset, minPlinth, summary.en, summary.zh].every(s => typeof s === "string" && s.length));
  assert.ok(categories.length && categories.every(c => ["languages", "themes", "templates", "icons"].includes(c)));
  assert.deepEqual(permissions, []);
  return { id, name, version, official, repository, tag, asset, sha256, minPlinth, summary, categories, permissions };
});
const snapshot = JSON.stringify(entries, null, 2) + "\n";
if (readFileSync(file, "utf8") !== snapshot) writeFileSync(file, snapshot);
console.log(`Verified ${entries.length} registry entries`);
