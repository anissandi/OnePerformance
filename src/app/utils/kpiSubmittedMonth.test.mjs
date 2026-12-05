import assert from "node:assert/strict";
import { build } from "vite";
import { resolve } from "node:path";

const result = await build({
  configFile: false,
  logLevel: "silent",
  build: { write: false, lib: { entry: resolve("src/app/utils/kpiSubmittedMonth.ts"), formats: ["es"] } },
});
const code = result[0].output[0].code;
const { latestSubmittedActiveMonth: latest } = await import(`data:text/javascript;base64,${Buffer.from(code).toString("base64")}`);
const months = [{ id: "jul", label: "Jul-26" }, { id: "apr", label: "Apr-26" }, { id: "jun", label: "Jun-26" }, { id: "jan", label: "Jan-27" }];
assert.equal(latest(months, new Set(["Apr-26", "Jun-26"]), 2026, {})?.id, "jun");
assert.equal(latest(months, new Set(["Jul-26", "Jun-26"]), 2026, { blockedMonths: [6] })?.id, "jun");
assert.equal(latest(months, new Set(["Jan-27"]), 2026, {}), undefined);
assert.equal(latest(months, new Set(), 2026, {}), undefined);
assert.equal(latest(months, new Set(["Jul-26"]), 2026, {})?.id, "jul");
console.log("Submitted KPI month resolver tests passed");
