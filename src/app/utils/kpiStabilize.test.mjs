import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import ts from "typescript";

const source = await readFile(new URL("./kpiNumberAndPeriod.ts", import.meta.url), "utf8");
const code = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } }).outputText;
const { computeStabilizeAchievement: score } = await import(`data:text/javascript;base64,${Buffer.from(code).toString("base64")}`);

for (const [actual, expected] of [[0, 0], [50, 0.5], [90, 0.9], [94, 0.94], [95, 1], [98, 1], [100, 1], [103, 1], [105, 1], [110, 100 / 110], [120, 100 / 120]]) {
  assert.equal(score(actual, 100), expected);
}
assert.equal(score(0, 0), 1);
assert.equal(score(1, 0), 0);
assert.equal(score(null, 100), null);
assert.equal(score(100, null), null);
assert.equal(score(-1, 100), null);
assert.equal(score(1, -100), null);
assert.equal(score(NaN, 100), null);
assert.equal(score(Infinity, 100), null);
assert.equal(score(0.3 * 0.95, 0.3), 1);
assert.equal(score(0.3 * 1.05, 0.3), 1);
assert.ok(score(94.999, 100) < 1);
assert.ok(score(105.001, 100) < 1);
console.log("Stabilize formula tests passed");
