import assert from "node:assert/strict";
import { resolve } from "node:path";
import { build } from "vite";
import * as XLSX from "xlsx";

const storage = new Map();
globalThis.localStorage = {
  getItem: (key) => storage.get(key) ?? null,
  setItem: (key, value) => storage.set(key, String(value)),
  removeItem: (key) => storage.delete(key),
};
globalThis.sessionStorage = globalThis.localStorage;
globalThis.window = {
  location: { href: "http://localhost/", origin: "http://localhost", pathname: "/", search: "", hash: "" },
  localStorage: globalThis.localStorage,
  sessionStorage: globalThis.sessionStorage,
  addEventListener() {},
  removeEventListener() {},
  dispatchEvent() { return true; },
};
globalThis.Event = class Event { constructor(type) { this.type = type; } };
globalThis.CustomEvent = class CustomEvent extends Event { constructor(type, options) { super(type); this.detail = options?.detail; } };

const bundle = await build({
  configFile: resolve("vite.config.ts"),
  logLevel: "silent",
  plugins: [{
    name: "master-kpi-excel-test",
    resolveId(id) { return id === "virtual:master-kpi-excel-test" || id.endsWith("virtual:master-kpi-excel-test") ? "\0virtual:master-kpi-excel-test" : null; },
    load(id) {
      if (id !== "\0virtual:master-kpi-excel-test") return null;
      return `
        export * from ${JSON.stringify(resolve("src/app/pages/hr/settings/masterKpiExcel.ts"))};
        export { buildMultiSheetStyledXlsxBytes } from ${JSON.stringify(resolve("src/app/utils/excelUtils.ts"))};
        export { MASTER_KPI_DEFAULTS } from ${JSON.stringify(resolve("src/app/pages/hr/settings/masterKpiStore.ts"))};
        export { mapStoredSettingRowsToTrackingItems, resolveKpiSubRowMonthTarget, computeCell, doesKpiSubRowRequireRca } from ${JSON.stringify(resolve("src/app/pages/employee/KPIPage.tsx"))};
      `;
    },
  }],
  build: { write: false, lib: { entry: "virtual:master-kpi-excel-test", formats: ["es"] } },
});
const mod = await import(`data:text/javascript;base64,${Buffer.from(bundle[0].output[0].code).toString("base64")}`);

const fixture = {
  id: "a", no: "1", section: "A", perspektif: "Finansial", kpi: "KPI",
  satuan: "%/Bulan", formula: "Rata-Rata", bobot: "10%", definisi: "Definisi",
  source: "Laporan", baseline2025: "80%", target2026: "100%", polaritas: "Maximize",
  detailFormula: "", keterangan: "", trackingPeriod: "Bulan",
  monthlyTargets: { Jan: "50%", "Feb-26": "60%", "Jan-25": "old", custom: "keep" },
  extraDraftData: { preserve: true },
};
function workbook(kind, version = "v2", items = [fixture]) {
  const specs = mod.buildBusinessKpiExcelSheets(kind, "Scope", items, version);
  return XLSX.read(mod.buildMultiSheetStyledXlsxBytes(specs), { type: "array", cellNF: true });
}
function file(wb) {
  const bytes = XLSX.write(wb, { type: "buffer", bookType: "xlsx" });
  return { arrayBuffer: async () => bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) };
}
function setCell(ws, r, c, value) {
  ws[XLSX.utils.encode_cell({ r, c })] = { t: "s", v: value };
}

for (const kind of ["kpi-group", "kpi-unit"]) {
  const cols = mod.businessExcelColumns(kind);
  const baseline = cols.findIndex((col) => col.field === "baseline2025");
  assert.deepEqual(cols.slice(baseline + 1, baseline + 13).map((col) => col.label), [
    "Jan-26", "Feb-26", "Mar-26", "Apr-26", "May-26", "Jun-26",
    "Jul-26", "Aug-26", "Sep-26", "Oct-26", "Nov-26", "Dec-26",
  ]);
  const wb = workbook(kind);
  const ws = wb.Sheets.KPI;
  const jan = baseline + 1, feb = baseline + 2;
  assert.equal(ws[XLSX.utils.encode_cell({ r: 3, c: jan })].v, "50%");
  const untouched = await mod.readBusinessKpiExcel(file(wb), kind, "Scope", [fixture]);
  assert.deepEqual(mod.applyBusinessExcelDraft(untouched)[0], fixture);
  setCell(ws, 3, jan, "100%");
  setCell(ws, 3, feb, "75%");
  const draft = await mod.readBusinessKpiExcel(file(wb), kind, "Scope", [fixture]);
  assert.deepEqual(mod.businessExcelErrors(draft.rows[0], kind, mod.MASTER_KPI_DEFAULTS, draft.version), {});
  const [item] = mod.applyBusinessExcelDraft(draft);
  assert.equal(item.monthlyTargets["Jan-26"], "100%");
  assert.equal(item.monthlyTargets["Feb-26"], "75%");
  assert.equal(item.monthlyTargets.Jan, undefined);
  assert.equal(item.monthlyTargets["Jan-25"], "old");
  assert.deepEqual(item.extraDraftData, { preserve: true });
  assert.equal(fixture.monthlyTargets.Jan, "50%");

  const tracked = mod.mapStoredSettingRowsToTrackingItems([item])[0];
  const targetIdx = tracked.subRows.findIndex((sub) => !sub.compute && sub.label.toLowerCase().startsWith("target"));
  const scoreIdx = tracked.subRows.findIndex((sub) => sub.compute?.type === "ratio");
  const target = mod.resolveKpiSubRowMonthTarget(tracked, targetIdx, "Jan-26");
  assert.equal(target, "100%");
  const spec = tracked.subRows[scoreIdx].compute;
  const getRaw = (idx) => idx === spec.targetIdx ? target : idx === spec.actualIdx ? "80%" : "";
  assert.equal(mod.computeCell(tracked.subRows, getRaw, scoreIdx, tracked.polaritas), "80.0%");
  assert.equal(mod.doesKpiSubRowRequireRca(tracked, scoreIdx, getRaw), true);

  const legacy = await mod.readBusinessKpiExcel(file(workbook(kind, "v1")), kind, "Scope", [fixture]);
  assert.equal(legacy.version, "v1");
  assert.deepEqual(mod.applyBusinessExcelDraft(legacy)[0], fixture);
  await assert.rejects(() => mod.readBusinessKpiExcel(file(wb), kind, "Wrong scope", [fixture]));
  const formulaBook = workbook(kind);
  formulaBook.Sheets.KPI[XLSX.utils.encode_cell({ r: 3, c: jan })] = { t: "n", v: 100, f: "50+50" };
  await assert.rejects(() => mod.readBusinessKpiExcel(file(formulaBook), kind, "Scope", [fixture]), /Rumus Excel/);

  const changedCell = cols.findIndex((col) => col.field === "month:Jan-26");
  const invalid = structuredClone(draft.rows[0]);
  invalid.values[changedCell] = "not a number";
  assert.ok(mod.businessExcelErrors(invalid, kind, mod.MASTER_KPI_DEFAULTS)[changedCell]);
  invalid.values[changedCell] = "100%";
  invalid.original = { ...invalid.original, hasKpiSub: true, kpiSubs: [{ id: "s", name: "Sub", monthlyTargets: {} }] };
  assert.match(mod.businessExcelErrors(invalid, kind, mod.MASTER_KPI_DEFAULTS)[changedCell], /Sub KPI/);
  invalid.original = { ...fixture, blockedMonths: [0] };
  assert.match(mod.businessExcelErrors(invalid, kind, mod.MASTER_KPI_DEFAULTS)[changedCell], /Inactive/);
}
console.log("MASTER KPI EXCEL MONTHLY TARGET ROUND-TRIP AND TRACKING TESTS PASSED");
