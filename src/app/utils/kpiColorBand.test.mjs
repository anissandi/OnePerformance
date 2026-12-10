import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import ts from "typescript";

const source = await readFile(new URL("./kpiNumberAndPeriod.ts", import.meta.url), "utf8");
const code = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } }).outputText;
const { computeKpiColorBandAchievement: score, computeKpiColorBandAchievementPct: pct, normalizeKpiColorBandValue: normalize } =
  await import(`data:text/javascript;base64,${Buffer.from(code).toString("base64")}`);

const bands = [["Emas", 5], ["Hijau", 4], ["Biru", 3], ["Merah", 2], ["Hitam", 1]];
for (const [actual, a] of bands) {
  for (const [target, t] of bands) {
    assert.equal(score(actual, target), Math.min(a / t, 1));
    assert.equal(pct(actual, target), Math.min(a / t, 1) * 100);
  }
}
for (const invalid of ["", "Kuning", "100", "75", "0", "Blue", "unknown"]) {
  assert.equal(score(invalid, "Biru"), null);
  assert.equal(score("Biru", invalid), null);
  assert.equal(normalize(invalid), "");
}
assert.equal(normalize(" hIjAu "), "Hijau");
assert.equal(score("Merah", "Biru"), 2 / 3);
console.log("KPI color band tests passed");
