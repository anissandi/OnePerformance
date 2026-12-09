import assert from "node:assert/strict";
import { build } from "vite";
import { resolve } from "node:path";

// Minimal browser environment shim for store modules
const memStorage = new Map();
globalThis.localStorage = {
  getItem: (k) => (memStorage.has(k) ? memStorage.get(k) : null),
  setItem: (k, v) => memStorage.set(k, String(v)),
  removeItem: (k) => memStorage.delete(k),
  clear: () => memStorage.clear(),
  key: (i) => Array.from(memStorage.keys())[i] ?? null,
  get length() {
    return memStorage.size;
  },
};
globalThis.sessionStorage = globalThis.localStorage;
const listeners = new Map();
globalThis.window = {
  location: { href: "http://localhost:8443/", origin: "http://localhost:8443", pathname: "/", search: "", hash: "" },
  localStorage: globalThis.localStorage,
  sessionStorage: globalThis.sessionStorage,
  addEventListener: (ev, fn) => {
    if (!listeners.has(ev)) listeners.set(ev, new Set());
    listeners.get(ev).add(fn);
  },
  removeEventListener: (ev, fn) => listeners.get(ev)?.delete(fn),
  dispatchEvent: (evObj) => {
    const set = listeners.get(evObj?.type);
    if (set) for (const fn of set) fn(evObj);
    return true;
  },
  requestAnimationFrame: (cb) => setTimeout(cb, 0),
  cancelAnimationFrame: (id) => clearTimeout(id),
};
globalThis.Event = class Event {
  constructor(type) {
    this.type = type;
  }
};
globalThis.CustomEvent = class CustomEvent extends globalThis.Event {
  constructor(type, init) {
    super(type);
    this.detail = init?.detail;
  }
};
globalThis.fetch = async () => ({
  ok: true,
  status: 200,
  json: async () => ({ ok: true }),
  text: async () => JSON.stringify({ ok: true }),
});

// Bundle a single barrel in memory via virtual plugin so imports share singleton state
const singleBundle = await build({
  configFile: resolve("vite.config.ts"),
  logLevel: "silent",
  plugins: [
    {
      name: "virtual-test-barrel",
      resolveId(id) {
        if (id === "virtual:approval-barrel" || id.endsWith("virtual:approval-barrel")) {
          return "\0virtual:approval-barrel";
        }
        return null;
      },
      load(id) {
        if (id === "\0virtual:approval-barrel") {
          return `
            export * from ${JSON.stringify(resolve("src/app/store/authStore.ts"))};
            export * from ${JSON.stringify(resolve("src/app/pages/shared/appraisalWorkflowStore.ts"))};
            export * from ${JSON.stringify(resolve("src/app/store/kpiBusinessWorkflowStore.ts"))};
            export * from ${JSON.stringify(resolve("src/app/store/kpiTrackingEditStore.ts"))};
            export * from ${JSON.stringify(resolve("src/app/utils/kpiSubFormat.ts"))};
            export {
              mapStoredSettingRowsToTrackingItems,
              computeCell,
              computeTotal2026,
              doesKpiSubRowRequireRca,
              resolveKpiSubRowMonthTarget,
            } from ${JSON.stringify(resolve("src/app/pages/employee/KPIPage.tsx"))};
          `;
        }
        return null;
      },
    },
  ],
  build: {
    write: false,
    lib: {
      entry: "virtual:approval-barrel",
      formats: ["es"],
    },
  },
});
const code = singleBundle[0].output[0].code;
const mod = await import(`data:text/javascript;base64,${Buffer.from(code).toString("base64")}`);

const testUsers = [
  {
    id: "u-dir",
    employeeId: "EMP-900",
    regNo: "900",
    name: "Direktur Operasional",
    position: "Direktur Operasional",
    company: "PT RSUP (Industry)",
    division: "BOD",
    department: "BOD",
    bagian: "",
    grade: "DIR",
    role: "Director",
    groupings: "Direktur/Director",
    status: "Active",
    lastLogin: "",
    email: "dir@rsup.co.id",
    regNoAp1: "999",
    regNoAp2: "999",
    isKpiBusinessCreator: true,
    kpiBusinessCreateGroups: ["RSUP Group"],
    kpiBusinessCreateUnits: [],
  },
  {
    id: "u-bod",
    employeeId: "EMP-999",
    regNo: "999",
    name: "Presiden Direktur",
    position: "Presiden Direktur",
    company: "PT RSUP (Industry)",
    division: "BOD",
    department: "BOD",
    bagian: "",
    grade: "BOD",
    role: "BOD",
    groupings: "BOD",
    status: "Active",
    lastLogin: "",
    email: "bod@rsup.co.id",
  },
  {
    id: "u-gm",
    employeeId: "EMP-800",
    regNo: "800",
    name: "General Manager RSTM",
    position: "General Manager",
    company: "PT RSTM",
    division: "Management",
    department: "Management",
    bagian: "",
    grade: "GM",
    role: "GM",
    groupings: "Ka./Wa.Ka.Div ke atas",
    status: "Active",
    lastLogin: "",
    email: "gm@rstm.co.id",
    regNoAp1: "900",
    regNoAp2: "999",
    isKpiBusinessCreator: true,
    kpiBusinessCreateGroups: [],
    kpiBusinessCreateUnits: ["PT RSTM"],
  },
  {
    id: "u-vgm",
    employeeId: "EMP-810",
    regNo: "810",
    name: "Vice General Manager RSTM",
    position: "Vice General Manager",
    company: "PT RSTM",
    division: "Management",
    department: "Management",
    bagian: "",
    grade: "VGM",
    role: "VGM",
    groupings: "Ka./Wa.Ka.Div ke atas",
    status: "Active",
    lastLogin: "",
    email: "vgm@rstm.co.id",
    regNoAp1: "800",
    regNoAp2: "900",
  },
  {
    id: "u-emp",
    employeeId: "EMP-500",
    regNo: "500",
    name: "Staff Operasional",
    position: "Staff",
    company: "PT RSTM",
    division: "Operasional",
    department: "Produksi",
    bagian: "Line 1",
    grade: "S1",
    role: "Employee",
    groupings: "Operasional",
    status: "Active",
    lastLogin: "",
    email: "staff@rstm.co.id",
    regNoAp1: "810",
    regNoAp2: "800",
  },
  {
    id: "u-hrunit",
    employeeId: "EMP-600",
    regNo: "600",
    name: "HR Unit RSTM",
    position: "HR Unit",
    company: "PT RSTM",
    division: "HR",
    department: "HR",
    bagian: "",
    grade: "S2",
    role: "HR Unit",
    groupings: "Ka./Wa.Ka.Seksi",
    status: "Active",
    lastLogin: "",
    email: "hrunit@rstm.co.id",
    isHrUnitChecker: true,
    checkerUnits: ["PT RSTM"],
  },
  {
    id: "u-bizchk",
    employeeId: "EMP-650",
    regNo: "650",
    name: "Checker KPI Business",
    position: "Corporate Planning",
    company: "PT RSUP (Industry)",
    division: "Planning",
    department: "Planning",
    bagian: "",
    grade: "S3",
    role: "Supervisor",
    groupings: "Ka./Wa.Ka.Bagian",
    status: "Active",
    lastLogin: "",
    email: "bizchk@rsup.co.id",
    isKpiBusinessChecker: true,
    kpiBusinessCheckerUnits: ["PT RSTM"],
  },
  {
    id: "u-hricf",
    employeeId: "EMP-700",
    regNo: "700",
    name: "Validator HR ICF",
    position: "HR ICF",
    company: "PT RSUP (Industry)",
    division: "HR ICF",
    department: "HR ICF",
    bagian: "",
    grade: "M1",
    role: "HR ICF",
    groupings: "Ka./Wa.Ka.Dept",
    status: "Active",
    lastLogin: "",
    email: "hricf@rsup.co.id",
    isHrIcfValidator: true,
  },
];

globalThis.localStorage.setItem("pa_managed_users_v1", JSON.stringify(testUsers));

const byId = Object.fromEntries(testUsers.map((u) => [u.employeeId, u]));
const setActive = (empId) => {
  globalThis.localStorage.setItem("pa_active_user_v1", JSON.stringify(byId[empId]));
  globalThis.window.dispatchEvent(new Event("pa-auth-updated"));
};

const makeRow = (owner, type, phase, stage, roleForRow) => ({
  no: `${roleForRow === "approver2" ? "H" : ""}${phase === "setting" ? "ST" : "CI"}-LIVE-${mod.normalizeEmployeeId(owner.employeeId)}-${type}`,
  employeeId: owner.employeeId,
  name: owner.name,
  position: owner.position,
  department: owner.department,
  division: owner.division,
  companyUnit: owner.company,
  type,
  submittedDate: "10/04/2026",
  approvalDate: "-",
  status: "Pending",
  workflowStageForRow: stage,
  reviewerRoleForRow: roleForRow,
});

// ─── 1. KPI Personal: VGM (Submit -> HR ICF Validate -> AP1 -> AP2 -> Validated) ───
{
  const vgm = byId["EMP-810"];
  const gmAp1 = byId["EMP-800"];
  const dirAp2 = byId["EMP-900"];
  const hrUnit = byId["EMP-600"];
  const hrIcf = byId["EMP-700"];

  const prof = mod.resolvePersonalFourStepProfile(vgm, "KPI");
  assert.equal(prof.mode, "gm_vgm_icf_first");
  assert.deepEqual(prof.orderedStages, ["validator", "approver1", "approver2"]);

  // HR Unit Checker must NOT be in VGM KPI chain
  assert.equal(mod.resolveWorkflowStageForTarget(hrUnit, vgm.employeeId, "KPI", {}, testUsers, "setting"), null);

  setActive(vgm.employeeId);
  mod.submitWorkflowModule("KPI", "measurement", "10/04/2026", vgm.employeeId, ["Mar-26"]);

  let rec = mod.findBestWorkflowRecordForEmployee(mod.loadWorkflowRecords(), vgm.employeeId, "KPI", "measurement");
  assert.equal(mod.deriveFourStepDisplayStatus(rec, vgm, testUsers), "Pending-Validate");
  assert.equal(mod.evaluateFourStepWorkflowState(rec, vgm, testUsers).isFinalValidated, false);

  // Step 1: HR ICF Validate
  setActive(hrIcf.employeeId);
  const rowVal = makeRow(vgm, "KPI", "measurement", "validator", "approver2");
  mod.registerWorkflowRows([rowVal], "approver2");
  assert.equal(mod.workflowRowStatus(rowVal, "approver2")?.status, "Pending");
  mod.saveWorkflowDecision(rowVal.no, "Validated", "11/04/2026", "OK ICF");

  rec = mod.findBestWorkflowRecordForEmployee(mod.loadWorkflowRecords(), vgm.employeeId, "KPI", "measurement");
  assert.equal(rec.decisions.validator?.status, "Validated-ICF");
  assert.equal(mod.evaluateFourStepWorkflowState(rec, vgm, testUsers).isFinalValidated, false);
  assert.equal(mod.deriveFourStepDisplayStatus(rec, vgm, testUsers), "Pending-Approver 1");
  assert.equal(mod.workflowRowStatus(rowVal, "approver2")?.status, "Pending-Approver 1");
  assert.deepEqual(rec.validatedMonths ?? [], []);

  // Step 2: AP1 (GM)
  setActive(gmAp1.employeeId);
  const rowAp1 = makeRow(vgm, "KPI", "measurement", "approver1", "approver1");
  mod.registerWorkflowRows([rowAp1], "approver1");
  assert.equal(mod.workflowRowStatus(rowAp1, "approver1")?.status, "Pending");
  mod.saveWorkflowDecision(rowAp1.no, "Approved", "12/04/2026", "OK AP1");

  rec = mod.findBestWorkflowRecordForEmployee(mod.loadWorkflowRecords(), vgm.employeeId, "KPI", "measurement");
  // Validator decision MUST NOT be deleted by AP1!
  assert.equal(rec.decisions.validator?.status, "Validated-ICF");
  assert.equal(rec.decisions.approver1?.status, "Approved");
  assert.equal(mod.deriveFourStepDisplayStatus(rec, vgm, testUsers), "Pending-Approver 2");
  assert.equal(mod.evaluateFourStepWorkflowState(rec, vgm, testUsers).isFinalValidated, false);

  // Step 3: AP2 (Director) -> Finalizes to Validated!
  setActive(dirAp2.employeeId);
  const rowAp2 = makeRow(vgm, "KPI", "measurement", "approver2", "approver2");
  mod.registerWorkflowRows([rowAp2], "approver2");
  assert.equal(mod.workflowRowStatus(rowAp2, "approver2")?.status, "Pending");
  mod.saveWorkflowDecision(rowAp2.no, "Approved", "13/04/2026", "OK AP2");

  rec = mod.findBestWorkflowRecordForEmployee(mod.loadWorkflowRecords(), vgm.employeeId, "KPI", "measurement");
  assert.equal(rec.decisions.validator?.status, "Validated");
  assert.equal(rec.decisions.validator?.approverName, hrIcf.name);
  assert.equal(rec.decisions.approver2?.status, "Approved");
  assert.equal(mod.deriveFourStepDisplayStatus(rec, vgm, testUsers), "Validated");
  assert.equal(mod.workflowRowStatus(rowAp2, "approver2")?.status, "Validated");
  assert.deepEqual(rec.validatedMonths, ["Mar-26"]);
}

// ─── 2. KPI Personal: GM (Setting + RCA + Edit Request KPI Tracking + In-flight preservation) ───
{
  const gm = byId["EMP-800"];
  const dirAp1 = byId["EMP-900"];
  const bodAp2 = byId["EMP-999"];
  const hrIcf = byId["EMP-700"];

  // RCA also follows gm_vgm_icf_first
  const rcaProf = mod.resolvePersonalFourStepProfile(gm, "RCA");
  assert.equal(rcaProf.mode, "gm_vgm_icf_first");
  assert.deepEqual(rcaProf.orderedStages, ["validator", "approver1", "approver2"]);

  // SMART Goals Setting for GM & VGM follows gm_vgm_icf_first, whereas Measurement goes directly to AP1 -> AP2!
  const sgProf = mod.resolvePersonalFourStepProfile(gm, "SMART Goals", "setting");
  assert.equal(sgProf.mode, "gm_vgm_icf_first");
  assert.deepEqual(sgProf.orderedStages, ["validator", "approver1", "approver2"]);
  const sgMeasProf = mod.resolvePersonalFourStepProfile(gm, "SMART Goals", "measurement");
  assert.equal(sgMeasProf.mode, "direct_ap_only");
  assert.deepEqual(sgMeasProf.orderedStages, ["approver1", "approver2"]);

  // Simulate an IN-FLIGHT legacy KPI Setting record where AP1 had already approved before HR ICF Validate
  setActive(gm.employeeId);
  mod.submitWorkflowModule("KPI", "setting", "05/04/2026", gm.employeeId);
  const legacyList = JSON.parse(globalThis.localStorage.getItem("appraisal_workflow_v1"));
  const gmIdx = legacyList.findIndex((r) => r.key === "EMP-800:setting:KPI:2026");
  legacyList[gmIdx].decisions = {
    checker: { status: "Checked", date: "06/04/2026", approverName: "Legacy Checker" },
    approver1: { status: "Approved", date: "07/04/2026", approverName: dirAp1.name },
  };
  globalThis.localStorage.setItem("appraisal_workflow_v1", JSON.stringify(legacyList));

  let rec = mod.findBestWorkflowRecordForEmployee(mod.loadWorkflowRecords(), gm.employeeId, "KPI", "setting");
  // Routes to HR ICF Validate first while preserving AP1!
  assert.equal(mod.evaluateFourStepWorkflowState(rec, gm, testUsers).activeStage, "validator");

  setActive(hrIcf.employeeId);
  const rowVal = makeRow(gm, "KPI", "setting", "validator", "approver2");
  mod.registerWorkflowRows([rowVal], "approver2");
  mod.saveWorkflowDecision(rowVal.no, "Validated", "08/04/2026", "ICF OK");

  rec = mod.findBestWorkflowRecordForEmployee(mod.loadWorkflowRecords(), gm.employeeId, "KPI", "setting");
  // AP1 decision was preserved, so it skips AP1 and jumps directly to AP2!
  assert.equal(rec.decisions.approver1?.status, "Approved");
  assert.equal(mod.evaluateFourStepWorkflowState(rec, gm, testUsers).activeStage, "approver2");

  setActive(bodAp2.employeeId);
  const rowAp2 = makeRow(gm, "KPI", "setting", "approver2", "approver2");
  mod.registerWorkflowRows([rowAp2], "approver2");
  mod.saveWorkflowDecision(rowAp2.no, "Approved", "09/04/2026", "BOD OK");

  rec = mod.findBestWorkflowRecordForEmployee(mod.loadWorkflowRecords(), gm.employeeId, "KPI", "setting");
  assert.equal(rec.decisions.validator?.status, "Validated");
  assert.equal(mod.isEmployeeKpiSettingMarkedValidatedInTable(gm.employeeId), true);

  // Edit Request KPI Tracking for GM: pending_validator -> pending_ap1 -> pending_ap2 -> approved
  setActive(gm.employeeId);
  const editReq = mod.submitKpiTrackingEditRequest({
    ownerUser: gm,
    targets: [{ kpiNo: "1", monthId: "mar" }],
    kpiSummaries: [{ no: "1", perspektif: "Financial", kpiTitle: "Revenue" }],
    monthLabels: ["Mar-26"],
    reason: "Koreksi data audit",
  });
  assert.equal(editReq.stage, "pending_validator");
  const step1 = mod.approveKpiTrackingEditRequest(editReq.id, hrIcf, "Valid");
  assert.equal(step1?.stage, "pending_ap1");
  const step2 = mod.approveKpiTrackingEditRequest(editReq.id, dirAp1, "OK AP1");
  assert.equal(step2?.stage, "pending_ap2");
  const step3 = mod.approveKpiTrackingEditRequest(editReq.id, bodAp2, "OK AP2");
  assert.equal(step3?.stage, "approved");
}

// ─── 3. KPI Personal: Director (Submit -> HR ICF Validate -> Validated) ───
{
  const dir = byId["EMP-900"];
  const bod = byId["EMP-999"];
  const hrIcf = byId["EMP-700"];

  const dirProf = mod.resolvePersonalFourStepProfile(dir, "KPI");
  assert.equal(dirProf.mode, "director_icf_only");
  assert.deepEqual(dirProf.orderedStages, ["validator"]);
  // AP1/AP2 (BOD) must NOT get a stage for Director KPI
  assert.equal(mod.resolveWorkflowStageForTarget(bod, dir.employeeId, "KPI", {}, testUsers, "setting"), null);
  assert.equal(mod.resolveWorkflowStageForTarget(hrIcf, dir.employeeId, "KPI", {}, testUsers, "setting"), "validator");

  setActive(dir.employeeId);
  mod.submitWorkflowModule("KPI", "setting", "10/04/2026", dir.employeeId);
  let rec = mod.findBestWorkflowRecordForEmployee(mod.loadWorkflowRecords(), dir.employeeId, "KPI", "setting");
  assert.equal(mod.deriveFourStepDisplayStatus(rec, dir, testUsers), "Pending-Validate");

  setActive(hrIcf.employeeId);
  const rowVal = makeRow(dir, "KPI", "setting", "validator", "approver2");
  mod.registerWorkflowRows([rowVal], "approver2");
  mod.saveWorkflowDecision(rowVal.no, "Validated", "11/04/2026", "Validated Director KPI");

  rec = mod.findBestWorkflowRecordForEmployee(mod.loadWorkflowRecords(), dir.employeeId, "KPI", "setting");
  assert.equal(rec.decisions.validator?.status, "Validated");
  assert.equal(mod.deriveFourStepDisplayStatus(rec, dir, testUsers), "Validated");
  assert.equal(mod.isEmployeeKpiSettingMarkedValidatedInTable(dir.employeeId), true);
}

// ─── 4. KPI Personal: Non-Executive Employee stays Standard 4-step ───
{
  const emp = byId["EMP-500"];
  const empProf = mod.resolvePersonalFourStepProfile(emp, "KPI");
  assert.equal(empProf.mode, "standard");
  assert.deepEqual(empProf.orderedStages, ["checker", "approver1", "approver2", "validator"]);

  const empSgProf = mod.resolvePersonalFourStepProfile(emp, "SMART Goals", "setting");
  assert.equal(empSgProf.mode, "standard");
  assert.deepEqual(empSgProf.orderedStages, ["checker", "approver1", "approver2", "validator"]);
  const empSgMeasProf = mod.resolvePersonalFourStepProfile(emp, "SMART Goals", "measurement");
  assert.equal(empSgMeasProf.mode, "direct_ap_only");
  assert.deepEqual(empSgMeasProf.orderedStages, ["approver1", "approver2"]);

  const dir = byId["EMP-900"];
  const dirSgProf = mod.resolvePersonalFourStepProfile(dir, "SMART Goals", "setting");
  assert.equal(dirSgProf.mode, "standard");
}

// ─── 4B. SMART Goals Setting (with Validate) vs SMART Goals Measurement (Direct AP1 -> AP2 without Check & Validate) ───
{
  const vgm = byId["EMP-810"];
  const vgmLowerVariant = { ...vgm, role: "vGM" };
  const gm = byId["EMP-800"];
  const dir = byId["EMP-900"];
  const bod = byId["EMP-999"];
  const hrUnit = byId["EMP-600"];
  const hrIcf = byId["EMP-700"];
  const emp = byId["EMP-500"];

  // Both VGM and vGM resolve to gm_vgm_icf_first for SMART Goals Setting
  assert.equal(mod.resolvePersonalFourStepProfile(vgm, "SMART Goals", "setting").mode, "gm_vgm_icf_first");
  assert.equal(mod.resolvePersonalFourStepProfile(vgmLowerVariant, "SMART Goals", "setting").mode, "gm_vgm_icf_first");
  // HR Unit Checker must NOT be in VGM/GM SMART Goals chain
  assert.equal(mod.resolveWorkflowStageForTarget(hrUnit, vgm.employeeId, "SMART Goals", {}, testUsers, "setting"), null);
  assert.equal(mod.resolveWorkflowStageForTarget(hrUnit, gm.employeeId, "SMART Goals", {}, testUsers, "measurement"), null);
  // HR Unit Checker & HR ICF Validator must NOT be in Employee SMART Goals Measurement chain either!
  assert.equal(mod.resolveWorkflowStageForTarget(hrUnit, emp.employeeId, "SMART Goals", {}, testUsers, "measurement"), null);
  assert.equal(mod.resolveWorkflowStageForTarget(hrIcf, emp.employeeId, "SMART Goals", {}, testUsers, "measurement"), null);

  // 4B-1. VGM SMART Goals Setting: Submit -> HR ICF Validate -> AP1 (GM) -> AP2 (Director) -> Validated
  setActive(vgm.employeeId);
  mod.submitWorkflowModule("SMART Goals", "setting", "12/04/2026", vgm.employeeId);
  let sgSetRec = mod.findBestWorkflowRecordForEmployee(mod.loadWorkflowRecords(), vgm.employeeId, "SMART Goals", "setting");
  assert.equal(mod.deriveFourStepDisplayStatus(sgSetRec, vgm, testUsers), "Pending-Validate");
  assert.equal(mod.evaluateFourStepWorkflowState(sgSetRec, vgm, testUsers).isFinalValidated, false);

  // Step 1: HR ICF Validate -> Validated-ICF (Setting NOT yet final Validated!)
  setActive(hrIcf.employeeId);
  const vgmSetValRow = makeRow(vgm, "SMART Goals", "setting", "validator", "approver2");
  mod.registerWorkflowRows([vgmSetValRow], "approver2");
  assert.equal(mod.workflowRowStatus(vgmSetValRow, "approver2")?.status, "Pending");
  mod.saveWorkflowDecision(vgmSetValRow.no, "Validated", "13/04/2026", "ICF Validated VGM SMART Goals Setting");

  sgSetRec = mod.findBestWorkflowRecordForEmployee(mod.loadWorkflowRecords(), vgm.employeeId, "SMART Goals", "setting");
  assert.equal(sgSetRec.decisions.validator?.status, "Validated-ICF");
  assert.equal(mod.deriveFourStepDisplayStatus(sgSetRec, vgm, testUsers), "Pending-Approver 1");
  assert.equal(mod.evaluateFourStepWorkflowState(sgSetRec, vgm, testUsers).isFinalValidated, false);

  // Step 2: AP1 (GM, regNoAp1 of VGM)
  setActive(gm.employeeId);
  const vgmSetAp1Row = makeRow(vgm, "SMART Goals", "setting", "approver1", "approver1");
  mod.registerWorkflowRows([vgmSetAp1Row], "approver1");
  assert.equal(mod.workflowRowStatus(vgmSetAp1Row, "approver1")?.status, "Pending");
  mod.saveWorkflowDecision(vgmSetAp1Row.no, "Assessed-Approver 1", "14/04/2026", "Target SMART VGM disetujui AP1");

  sgSetRec = mod.findBestWorkflowRecordForEmployee(mod.loadWorkflowRecords(), vgm.employeeId, "SMART Goals", "setting");
  assert.equal(sgSetRec.decisions.validator?.status, "Validated-ICF");
  assert.equal(mod.deriveFourStepDisplayStatus(sgSetRec, vgm, testUsers), "Pending-Approver 2");

  // Step 3: AP2 (Director, regNoAp2 of VGM) -> Finalizes to Validated!
  setActive(dir.employeeId);
  const vgmSetAp2Row = makeRow(vgm, "SMART Goals", "setting", "approver2", "approver2");
  mod.registerWorkflowRows([vgmSetAp2Row], "approver2");
  assert.equal(mod.workflowRowStatus(vgmSetAp2Row, "approver2")?.status, "Pending");
  mod.saveWorkflowDecision(vgmSetAp2Row.no, "Assessed-Approver 2", "15/04/2026", "Target SMART VGM disetujui AP2");

  sgSetRec = mod.findBestWorkflowRecordForEmployee(mod.loadWorkflowRecords(), vgm.employeeId, "SMART Goals", "setting");
  assert.equal(sgSetRec.decisions.validator?.status, "Validated");
  assert.equal(mod.deriveFourStepDisplayStatus(sgSetRec, vgm, testUsers), "Validated");
  assert.equal(mod.evaluateFourStepWorkflowState(sgSetRec, vgm, testUsers).isFinalValidated, true);

  // 4B-2. SMART Goals Measurement (GM & Employee): Direct Submit -> AP1 -> AP2 -> Approved (without Check & Validate, preserving scores!)
  setActive(gm.employeeId);
  mod.submitWorkflowModule("SMART Goals", "measurement", "20/11/2026", gm.employeeId);
  let sgMeasRec = mod.findBestWorkflowRecordForEmployee(mod.loadWorkflowRecords(), gm.employeeId, "SMART Goals", "measurement");
  assert.equal(mod.deriveFourStepDisplayStatus(sgMeasRec, gm, testUsers), "Pending-Approver 1");
  assert.equal(mod.resolveWorkflowStageForTarget(hrIcf, gm.employeeId, "SMART Goals", {}, testUsers, "measurement"), null);
  assert.equal(mod.resolveWorkflowStageForTarget(dir, gm.employeeId, "SMART Goals", {}, testUsers, "measurement"), "approver1");

  // Step 1: AP1 (Director, regNoAp1 of GM) assesses scores + approves
  setActive(dir.employeeId);
  const gmMeasAp1Row = makeRow(gm, "SMART Goals", "measurement", "approver1", "approver1");
  mod.registerWorkflowRows([gmMeasAp1Row], "approver1");
  mod.saveWorkflowAssessment(gmMeasAp1Row.no, "approver1", { "sg-1": 88, "sg-2": 92, "sg-3": 90 }, { "0": "Nilai AP1 GM sangat baik" }, "22/11/2026");
  mod.saveWorkflowDecision(gmMeasAp1Row.no, "Assessed-Approver 1", "22/11/2026", "Nilai AP1 GM sangat baik");

  sgMeasRec = mod.findBestWorkflowRecordForEmployee(mod.loadWorkflowRecords(), gm.employeeId, "SMART Goals", "measurement");
  assert.equal(mod.deriveFourStepDisplayStatus(sgMeasRec, gm, testUsers), "Pending-Approver 2");
  assert.equal(mod.evaluateFourStepWorkflowState(sgMeasRec, gm, testUsers).isFinalValidated, false);

  // Step 2: AP2 (BOD, regNoAp2 of GM) assesses scores + approves -> Finalizes directly to Approved (isFinalValidated = true) without HR ICF Validate!
  setActive(bod.employeeId);
  const gmMeasAp2Row = makeRow(gm, "SMART Goals", "measurement", "approver2", "approver2");
  mod.registerWorkflowRows([gmMeasAp2Row], "approver2");
  mod.saveWorkflowAssessment(gmMeasAp2Row.no, "approver2", { "sg-1": 90, "sg-2": 94, "sg-3": 92 }, { "0": "Nilai AP2 BOD final" }, "23/11/2026");
  mod.saveWorkflowDecision(gmMeasAp2Row.no, "Assessed-Approver 2", "23/11/2026", "Nilai AP2 BOD final");

  sgMeasRec = mod.findBestWorkflowRecordForEmployee(mod.loadWorkflowRecords(), gm.employeeId, "SMART Goals", "measurement");
  assert.equal(mod.evaluateFourStepWorkflowState(sgMeasRec, gm, testUsers).isFinalValidated, true);
  assert.equal(mod.workflowRowStatus(gmMeasAp2Row, "approver2")?.status, "Approved");
  assert.equal(mod.deriveFourStepDisplayStatus(sgMeasRec, gm, testUsers), "Validated");
  assert.deepEqual(sgMeasRec.assessments.approver1?.ratings, { "sg-1": 88, "sg-2": 92, "sg-3": 90 });
  assert.deepEqual(sgMeasRec.assessments.approver2?.ratings, { "sg-1": 90, "sg-2": 94, "sg-3": 92 });

  // Standard Employee SMART Goals Measurement also goes directly AP1 (VGM) -> AP2 (GM) -> Approved!
  setActive(emp.employeeId);
  mod.submitWorkflowModule("SMART Goals", "measurement", "24/11/2026", emp.employeeId);
  let empSgMeasRec = mod.findBestWorkflowRecordForEmployee(mod.loadWorkflowRecords(), emp.employeeId, "SMART Goals", "measurement");
  assert.equal(mod.deriveFourStepDisplayStatus(empSgMeasRec, emp, testUsers), "Pending-Approver 1");
  setActive(vgm.employeeId);
  const empMeasAp1Row = makeRow(emp, "SMART Goals", "measurement", "approver1", "approver1");
  mod.registerWorkflowRows([empMeasAp1Row], "approver1");
  mod.saveWorkflowDecision(empMeasAp1Row.no, "Assessed-Approver 1", "25/11/2026", "AP1 OK");
  setActive(gm.employeeId);
  const empMeasAp2Row = makeRow(emp, "SMART Goals", "measurement", "approver2", "approver2");
  mod.registerWorkflowRows([empMeasAp2Row], "approver2");
  mod.saveWorkflowDecision(empMeasAp2Row.no, "Assessed-Approver 2", "26/11/2026", "AP2 OK");
  empSgMeasRec = mod.findBestWorkflowRecordForEmployee(mod.loadWorkflowRecords(), emp.employeeId, "SMART Goals", "measurement");
  assert.equal(mod.evaluateFourStepWorkflowState(empSgMeasRec, emp, testUsers).isFinalValidated, true);
  assert.equal(mod.workflowRowStatus(empMeasAp2Row, "approver2")?.status, "Approved");
}

// ─── 5. KPI Business: Group (Director Submit -> Validate -> Done) & Unit (GM Submit -> Check -> HR ICF Validate -> AP1 -> AP2 -> Done) ───
{
  const dir = byId["EMP-900"];
  const gm = byId["EMP-800"];
  const bod = byId["EMP-999"];
  const bizChecker = byId["EMP-650"];
  const hrIcf = byId["EMP-700"];

  // Approval Check KPI Unit: never handles KPI Group, and only handles checked Company Units
  assert.equal(mod.canKpiBusinessCheckerHandleScope(bizChecker, "group"), false);
  assert.equal(mod.canKpiBusinessCheckerHandleScope(bizChecker, "unit", "PT RSTM"), true);
  assert.equal(mod.canKpiBusinessCheckerHandleScope(bizChecker, "unit", "PT GHS"), false);

  // 5A. KPI Group (Setting)
  let grpRec = mod.submitKpiBusinessWorkflow({
    phase: "setting",
    scopeType: "group",
    scopeName: "RSUP Group",
    ownerUser: dir,
    actorUser: dir,
    actorLabel: dir.name,
  });
  assert.equal(mod.resolveEffectiveKpiBusinessStage("group", "RSUP Group", grpRec, testUsers), "pending_validator");
  grpRec = mod.transitionKpiBusinessWorkflow({
    phase: "setting",
    scopeType: "group",
    scopeName: "RSUP Group",
    actor: hrIcf,
    action: "validate",
  });
  assert.equal(grpRec.approved, true);
  assert.equal(mod.resolveEffectiveKpiBusinessStage("group", "RSUP Group", grpRec, testUsers), "validated");

  // 5B. KPI Unit (Tracking): GM Submit -> Approval Check KPI Business -> HR ICF Validate -> AP1 -> AP2 -> Validated
  let unitRec = mod.submitKpiBusinessWorkflow({
    phase: "measurement",
    scopeType: "unit",
    scopeName: "PT RSTM",
    ownerUser: gm,
    actorUser: gm,
    actorLabel: gm.name,
    submittedMonths: ["Jan-26", "Feb-26"],
  });
  assert.equal(mod.resolveEffectiveKpiBusinessStage("unit", "PT RSTM", unitRec, testUsers), "pending_checker");

  // Step 1: Approval Check KPI Business
  unitRec = mod.transitionKpiBusinessWorkflow({
    phase: "measurement",
    scopeType: "unit",
    scopeName: "PT RSTM",
    actor: bizChecker,
    action: "check",
  });
  assert.equal(unitRec.checked, true);
  assert.equal(unitRec.approved, false);
  assert.equal(mod.resolveEffectiveKpiBusinessStage("unit", "PT RSTM", unitRec, testUsers), "pending_validator");

  // Step 2: HR ICF Validate (intermediate -> moves to AP1, NOT yet approved/validated!)
  unitRec = mod.transitionKpiBusinessWorkflow({
    phase: "measurement",
    scopeType: "unit",
    scopeName: "PT RSTM",
    actor: hrIcf,
    action: "validate",
  });
  assert.equal(unitRec.hrValidated, true);
  assert.equal(unitRec.approved, false);
  assert.equal(mod.resolveEffectiveKpiBusinessStage("unit", "PT RSTM", unitRec, testUsers), "pending_ap1");
  assert.deepEqual(unitRec.validatedMonths ?? [], []);

  // Step 3: AP1 (Director, regNo 900)
  unitRec = mod.transitionKpiBusinessWorkflow({
    phase: "measurement",
    scopeType: "unit",
    scopeName: "PT RSTM",
    actor: dir,
    action: "approve",
  });
  assert.equal(unitRec.ap1Approved, true);
  assert.equal(unitRec.approved, false);
  assert.equal(mod.resolveEffectiveKpiBusinessStage("unit", "PT RSTM", unitRec, testUsers), "pending_ap2");

  // Step 4: AP2 (BOD, regNo 999) -> Done (Validated) + validatedMonths finalized!
  unitRec = mod.transitionKpiBusinessWorkflow({
    phase: "measurement",
    scopeType: "unit",
    scopeName: "PT RSTM",
    actor: bod,
    action: "approve",
  });
  assert.equal(unitRec.ap2Approved, true);
  assert.equal(unitRec.approved, true);
  assert.equal(mod.resolveEffectiveKpiBusinessStage("unit", "PT RSTM", unitRec, testUsers), "validated");
  assert.deepEqual(unitRec.validatedMonths, ["Jan-26", "Feb-26"]);
}

// ─── 6. Sub KPI Personal: Per-Sub Polaritas (Maximize & Minimize) + RCA Trigger ───
{
  const settingRow = {
    id: "sub-mix-1",
    no: "3",
    section: "B",
    perspektif: "Proses",
    kpi: "Efisiensi & Biaya Energi",
    satuan: "%",
    formula: "Rata-Rata",
    bobot: "20%",
    definisi: "Gabungan efisiensi output (Maximize) dan pemakaian listrik (Minimize)",
    source: "Laporan Produksi",
    baseline2025: "95%",
    target2026: "100%",
    polaritas: "Maximize",
    detailFormula: "Rata-rata % Pencapaian Sub KPI",
    trackingPeriod: "Bulan",
    hasKpiSub: true,
    kpiSubCount: 2,
    kpiSubs: [
      {
        id: "s1",
        name: "Output Efisiensi",
        targetPerMonth: "100",
        satuan: "Ton",
        polaritas: "Maximize",
        monthlyTargets: { "Jan-26": "100", "Feb-26": "100" },
      },
      {
        id: "s2",
        name: "Biaya Listrik",
        targetPerMonth: "300",
        satuan: "Kwh",
        polaritas: "Minimize",
        monthlyTargets: { "Jan-26": "300", "Feb-26": "300" },
      },
    ],
  };
  assert.equal(
    mod.formatSubKpiNumberedTag(settingRow.kpiSubs[1], 1, "Bulan"),
    "2. Biaya Listrik 300 Kwh/Bulan · Minimize",
  );
  const [trkItem] = mod.mapStoredSettingRowsToTrackingItems([settingRow]);
  assert.equal(trkItem.subRows[2].compute?.subPolaritas, "Maximize");
  assert.equal(trkItem.subRows[5].compute?.subPolaritas, "Minimize");

  // Month 1 (Jan-26): Sub 1 (Maximize) actual 100 vs target 100 => 100% (no RCA);
  //                   Sub 2 (Minimize) actual 360 vs target 300 => 83.3% (triggers RCA!)
  const janRaw = {
    "3__0": "100",
    "3__1": "100",
    "3__3": "360",
    "3__4": "300",
  };
  const getJan = (idx) => janRaw[`3__${idx}`] ?? "";
  const janPctSub1 = mod.computeCell(trkItem.subRows, getJan, 2, trkItem.polaritas);
  const janPctSub2 = mod.computeCell(trkItem.subRows, getJan, 5, trkItem.polaritas);
  assert.equal(janPctSub1, "100.0%");
  assert.equal(janPctSub2, "83.3%");
  assert.equal(mod.doesKpiSubRowRequireRca(trkItem, 2, getJan, janPctSub1), false);
  assert.equal(mod.doesKpiSubRowRequireRca(trkItem, 5, getJan, janPctSub2), true);

  // Month 2 (Feb-26): Sub 1 (Maximize) actual 80 vs target 100 => 80.0% (triggers RCA!);
  //                   Sub 2 (Minimize) actual 250 vs target 300 => 100.0% (no RCA!)
  const febRaw = {
    "3__0": "80",
    "3__1": "100",
    "3__3": "250",
    "3__4": "300",
  };
  const getFeb = (idx) => febRaw[`3__${idx}`] ?? "";
  const febPctSub1 = mod.computeCell(trkItem.subRows, getFeb, 2, trkItem.polaritas);
  const febPctSub2 = mod.computeCell(trkItem.subRows, getFeb, 5, trkItem.polaritas);
  assert.equal(febPctSub1, "80.0%");
  assert.equal(febPctSub2, "100.0%");
  assert.equal(mod.doesKpiSubRowRequireRca(trkItem, 2, getFeb, febPctSub1), true);
  assert.equal(mod.doesKpiSubRowRequireRca(trkItem, 5, getFeb, febPctSub2), false);
}

console.log("ALL KPI PERSONAL (DIRECTOR/GM/VGM) & KPI BUSINESS APPROVAL FLOW TESTS PASSED!");
