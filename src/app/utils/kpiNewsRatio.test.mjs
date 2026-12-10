import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import ts from "typescript";

const source = await readFile(new URL("./kpiNewsRatio.ts", import.meta.url), "utf8");
const code = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } }).outputText;
const { parseNewsRatio, calculateNewsRatioAchievement: score, calculateAnnualNewsRatio: annual } =
  await import(`data:text/javascript;base64,${Buffer.from(code).toString("base64")}`);

for (const [actual, expected] of [["3:1", 0], ["5:1", 0], ["6:1", 1], ["7:1", 1], ["8:2", 0], ["12:2", 1], ["12:3", 0]]) {
  assert.equal(score("4:1", "6:1", actual), expected);
}
for (const invalid of ["", "1:0", "0:0", "-1:1", "1.5:1", "1:2:3", "1:", ":1", "1%:1"]) {
  assert.equal(parseNewsRatio(invalid), null);
}
assert.equal(score("", "6:1", "6:1"), null);
assert.deepEqual(annual("4:1", "6:1", ["5:1", "7:1", "6:1", "4:1", ""]), { positive: 22, negative: 4, achievement: 0 });
assert.equal(annual("4:1", "6:1", ["", null]), null);
assert.equal(annual("4:1", "6:1", ["6:1", "1:0"]), null);
console.log("News ratio tests passed");
