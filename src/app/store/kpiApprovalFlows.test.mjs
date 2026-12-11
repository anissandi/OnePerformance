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
            export * from ${JSON.stringify(resolve("src/app/store/delegationStore.ts"))};
            export * from ${JSON.stringify(resolve("src/app/store/notificationStore.ts"))};
            export * from ${JSON.stringify(resolve("src/app/utils/kpiSubFormat.ts"))};
            export {
              mapStoredSettingRowsToTrackingItems,
              computeCell,
              computeTotal2026,
              doesKpiSubRowRequireRca,
              resolveKpiSubRowMonthTarget,
            } from ${JSON.stringify(resolve("src/app/pages/employee/KPIPage.tsx"))};
            export {
              getMinimumSmartGoalsForCompanyUnit,
              normalizeSmartGoalsMinCount,
            } from ${JSON.stringify(resolve("src/app/pages/hr/ModuleActivation.tsx"))};
            export {
              addEntry,
              isUserDirectInterviewerOnActiveSchedule,
            } from ${JSON.stringify(resolve("src/app/pages/supervisor/interviewScheduleStore.ts"))};
            export {
              resolveEmployeeManagementInterviewMonitoring,
              saveInterviewerScheduleSubmission,
            } from ${JSON.stringify(resolve("src/app/pages/supervisor/managementInterviewScoreStore.ts"))};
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
  {
    id: "u-dir-grp",
    employeeId: "EMP-905",
    regNo: "905",
    name: "Direktur Grouping",
    position: "Executive Lead",
    company: "PT RSUP (Industry)",
    division: "Executive",
    department: "Executive",
    bagian: "",
    grade: "DIR",
    role: "Supervisor",
    groupings: "Direktur/Director",
    status: "Active",
    lastLogin: "",
    email: "dirgrp@rsup.co.id",
    regNoAp1: "999",
    regNoAp2: "999",
  },
  {
    id: "u-vgm-ghs",
    employeeId: "EMP-820",
    regNo: "820",
    name: "VGM GHS",
    position: "Vice General Manager",
    company: "PT GHS",
    division: "Management",
    department: "Management",
    bagian: "",
    grade: "VGM",
    role: "VGM",
    groupings: "Ka./Wa.Ka.Div ke atas",
    status: "Active",
    lastLogin: "",
    email: "vgm@ghs.co.id",
    regNoAp1: "900",
    regNoAp2: "999",
    isKpiBusinessCreator: true,
    kpiBusinessCreateGroups: [],
    kpiBusinessCreateUnits: ["PT GHS"],
  },
  {
    id: "u-bizchk-ghs",
    employeeId: "EMP-651",
    regNo: "651",
    name: "Checker KPI Business GHS",
    position: "Planning GHS",
    company: "PT GHS",
    division: "Planning",
    department: "Planning",
    bagian: "",
    grade: "S3",
    role: "Supervisor",
    groupings: "Ka./Wa.Ka.Bagian",
    status: "Active",
    lastLogin: "",
    email: "bizchk@ghs.co.id",
    isKpiBusinessChecker: true,
    kpiBusinessCheckerUnits: ["PT GHS"],
  },
  {
    id: "u-deleg",
    employeeId: "EMP-710",
    regNo: "710",
    name: "Asisten Delegasi Eksekutif",
    position: "Executive Assistant",
    company: "PT RSUP (Industry)",
    division: "BOD",
    department: "BOD",
    bagian: "",
    grade: "M2",
    role: "Supervisor",
    groupings: "Ka./Wa.Ka.Bagian",
    status: "Active",
    lastLogin: "",
    email: "deleg@rsup.co.id",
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
  assert.equal(dirSgProf.mode, "director_icf_only");
  assert.deepEqual(dirSgProf.orderedStages, ["validator"]);

  // Director by grouping (`isDirectorRoleOrGrouping`) also gets director_icf_only across KPI, RCA, & SMART Goals Setting
  const dirByGrouping = byId["EMP-905"];
  assert.equal(mod.isDirectorRoleOrGrouping(dirByGrouping), true);
  assert.equal(mod.resolvePersonalFourStepProfile(dirByGrouping, "KPI", "setting").mode, "director_icf_only");
  assert.equal(mod.resolvePersonalFourStepProfile(dirByGrouping, "KPI", "measurement").mode, "director_icf_only");
  assert.equal(mod.resolvePersonalFourStepProfile(dirByGrouping, "RCA", "measurement").mode, "director_icf_only");
  assert.equal(mod.resolvePersonalFourStepProfile(dirByGrouping, "SMART Goals", "setting").mode, "director_icf_only");
  // SMART Goals Measurement for Director STILL stays direct_ap_only (AP1 -> AP2 without Check & Validate)!
  assert.equal(mod.resolvePersonalFourStepProfile(dir, "SMART Goals", "measurement").mode, "direct_ap_only");
  assert.equal(mod.resolvePersonalFourStepProfile(dirByGrouping, "SMART Goals", "measurement").mode, "direct_ap_only");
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

  // 4B-3. Director SMART Goals Setting: Legacy In-Flight Preservation vs New/Resubmit Flow
  // Legacy pre-existing record without `flowMode` stays `standard` across pending stages & reload!
  const legacyDirSgKey = `${mod.normalizeEmployeeId(dir.employeeId)}:setting:SMART Goals:2026`;
  const wfListBefore = JSON.parse(globalThis.localStorage.getItem("appraisal_workflow_v1") ?? "[]");
  const legacyDirRec = {
    key: legacyDirSgKey,
    employeeId: mod.normalizeEmployeeId(dir.employeeId),
    module: "SMART Goals",
    phase: "setting",
    year: "2026",
    submittedDate: "01/03/2026",
    decisions: {
      checker: { status: "Checked", date: "02/03/2026", approverName: "Legacy Checker" },
    },
    assessments: {},
    revisionHistory: [{ role: "HR Unit Checker", approverName: "Legacy Checker", note: "Catatan lama", date: "28/02/2026" }],
    decisionLog: [{ stage: "checker", approverName: "Legacy Checker", status: "Checked", date: "02/03/2026" }],
  };
  globalThis.localStorage.setItem(
    "appraisal_workflow_v1",
    JSON.stringify([...wfListBefore.filter((r) => r.key !== legacyDirSgKey), legacyDirRec]),
  );
  let loadedLegacyDirSg = mod.findBestWorkflowRecordForEmployee(mod.loadWorkflowRecords(), dir.employeeId, "SMART Goals", "setting");
  let legacyEval = mod.evaluateFourStepWorkflowState(loadedLegacyDirSg, dir, testUsers);
  assert.equal(legacyEval.profile.mode, "standard");
  assert.equal(legacyEval.activeStage, "approver1");
  assert.equal(mod.deriveFourStepDisplayStatus(loadedLegacyDirSg, dir, testUsers), "Pending-Approver 1");
  assert.equal(
    mod.resolveWorkflowStageForTarget(
      bod,
      dir.employeeId,
      "SMART Goals",
      {
        checkerDone: legacyEval.checkerDone,
        a1Done: legacyEval.a1Done,
        a2Done: legacyEval.a2Done,
        validatorDone: legacyEval.validatorStepDone,
        flowMode: loadedLegacyDirSg.flowMode,
        hasRecord: true,
      },
      testUsers,
      "setting",
    ),
    "approver1",
  );

  // Request revision on legacy record -> Director re-submits -> acquires new `director_icf_only` flow while keeping revisionHistory & decisionLog!
  setActive(bod.employeeId);
  const legacyDirAp1Row = makeRow(dir, "SMART Goals", "setting", "approver1", "approver1");
  mod.registerWorkflowRows([legacyDirAp1Row], "approver1");
  mod.saveWorkflowDecision(legacyDirAp1Row.no, "Revision", "03/03/2026", "Mohon revisi indikator SMART");

  setActive(dir.employeeId);
  mod.submitWorkflowModule("SMART Goals", "setting", "04/03/2026", dir.employeeId);
  let resubDirSg = mod.findBestWorkflowRecordForEmployee(mod.loadWorkflowRecords(), dir.employeeId, "SMART Goals", "setting");
  assert.equal(resubDirSg.flowMode, "director_icf_only");
  assert.equal(resubDirSg.revisionHistory?.length, 2);
  assert.equal((resubDirSg.decisionLog?.length ?? 0) >= 2, true);
  const resubEval = mod.evaluateFourStepWorkflowState(resubDirSg, dir, testUsers);
  assert.equal(resubEval.profile.mode, "director_icf_only");
  assert.equal(resubEval.activeStage, "validator");
  assert.equal(mod.deriveFourStepDisplayStatus(resubDirSg, dir, testUsers), "Pending-Validate");
  // AP1/AP2 (BOD) & HR Unit Checker have NO stage on the new Director SMART Goals Setting record
  assert.equal(
    mod.resolveWorkflowStageForTarget(
      bod,
      dir.employeeId,
      "SMART Goals",
      { flowMode: resubDirSg.flowMode, hasRecord: true },
      testUsers,
      "setting",
    ),
    null,
  );
  assert.equal(
    mod.resolveWorkflowStageForTarget(
      hrUnit,
      dir.employeeId,
      "SMART Goals",
      { flowMode: resubDirSg.flowMode, hasRecord: true },
      testUsers,
      "setting",
    ),
    null,
  );
  assert.equal(
    mod.resolveWorkflowStageForTarget(
      hrIcf,
      dir.employeeId,
      "SMART Goals",
      { flowMode: resubDirSg.flowMode, hasRecord: true },
      testUsers,
      "setting",
    ),
    "validator",
  );

  // HR ICF validates -> immediately final Validated!
  setActive(hrIcf.employeeId);
  const dirSgValRow = makeRow(dir, "SMART Goals", "setting", "validator", "approver2");
  mod.registerWorkflowRows([dirSgValRow], "approver2");
  mod.saveWorkflowDecision(dirSgValRow.no, "Validated", "05/03/2026", "Validated Director SMART Goals Setting");
  resubDirSg = mod.findBestWorkflowRecordForEmployee(mod.loadWorkflowRecords(), dir.employeeId, "SMART Goals", "setting");
  assert.equal(mod.evaluateFourStepWorkflowState(resubDirSg, dir, testUsers).isFinalValidated, true);
  assert.equal(mod.deriveFourStepDisplayStatus(resubDirSg, dir, testUsers), "Validated");

  // 4B-4. Director RCA & KPI Tracking + GM/VGM AP edge cases (same AP1==AP2, missing AP2)
  const dirByGrp = byId["EMP-905"];
  setActive(dirByGrp.employeeId);
  mod.submitWorkflowModule("RCA", "measurement", "16/04/2026", dirByGrp.employeeId);
  let dirRcaRec = mod.findBestWorkflowRecordForEmployee(mod.loadWorkflowRecords(), dirByGrp.employeeId, "RCA", "measurement");
  assert.equal(dirRcaRec.flowMode, "director_icf_only");
  assert.equal(mod.deriveFourStepDisplayStatus(dirRcaRec, dirByGrp, testUsers), "Pending-Validate");
  setActive(hrIcf.employeeId);
  const dirRcaValRow = makeRow(dirByGrp, "RCA", "measurement", "validator", "approver2");
  mod.registerWorkflowRows([dirRcaValRow], "approver2");
  mod.saveWorkflowDecision(dirRcaValRow.no, "Validated", "17/04/2026", "Validated Director RCA");
  dirRcaRec = mod.findBestWorkflowRecordForEmployee(mod.loadWorkflowRecords(), dirByGrp.employeeId, "RCA", "measurement");
  assert.equal(mod.evaluateFourStepWorkflowState(dirRcaRec, dirByGrp, testUsers).isFinalValidated, true);

  // GM with sameAp1Ap2 vs empty AP2
  const gmSameAp = { ...gm, regNoAp1: "900", regNoAp2: "900" };
  const profSameAp = mod.resolvePersonalFourStepProfile(gmSameAp, "KPI", "setting");
  assert.equal(profSameAp.mode, "gm_vgm_icf_first");
  assert.equal(profSameAp.sameAp1Ap2, true);
  assert.deepEqual(profSameAp.orderedStages, ["validator", "approver1"]);

  const vgmNoAp2 = { ...vgm, regNoAp1: "800", regNoAp2: "" };
  const profNoAp2 = mod.resolvePersonalFourStepProfile(vgmNoAp2, "SMART Goals", "setting");
  assert.equal(profNoAp2.mode, "gm_vgm_icf_first");
  assert.equal(profNoAp2.hasAp2, false);
  assert.deepEqual(profNoAp2.orderedStages, ["validator", "approver1"]);
}

// ─── 5. KPI Business: Group (Director Submit -> Validate -> Done) & Unit (GM Submit -> Check -> HR ICF Validate -> AP1 -> AP2 -> Done) ───
{
  const dir = byId["EMP-900"];
  const gm = byId["EMP-800"];
  const bod = byId["EMP-999"];
  const bizChecker = byId["EMP-650"];
  const bizCheckerGhs = byId["EMP-651"];
  const vgmGhs = byId["EMP-820"];
  const deleg = byId["EMP-710"];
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

  // 5C. KPI Group (Tracking): Director Submit -> HR ICF Validate -> Validated (months finalized, checker cannot act)
  let grpTrk = mod.submitKpiBusinessWorkflow({
    phase: "measurement",
    scopeType: "group",
    scopeName: "RSUP Group",
    ownerUser: dir,
    actorUser: dir,
    actorLabel: dir.name,
    submittedMonths: ["Mar-26"],
  });
  assert.equal(mod.resolveEffectiveKpiBusinessStage("group", "RSUP Group", grpTrk, testUsers), "pending_validator");
  assert.throws(() =>
    mod.transitionKpiBusinessWorkflow({
      phase: "measurement",
      scopeType: "group",
      scopeName: "RSUP Group",
      actor: bizChecker,
      action: "check",
    }),
  );
  grpTrk = mod.transitionKpiBusinessWorkflow({
    phase: "measurement",
    scopeType: "group",
    scopeName: "RSUP Group",
    actor: hrIcf,
    action: "validate",
  });
  assert.equal(grpTrk.approved, true);
  assert.deepEqual(grpTrk.validatedMonths, ["Mar-26"]);

  // 5D. KPI Unit (Setting & Tracking) owned by VGM + Delegated Submit + Active Delegation (AP1) + Active TakeOver (AP2) + Phase Separation
  // Workspace delegation: `deleg` submits KPI Unit Setting on behalf of `vgmGhs` -> ownerUser MUST remain `vgmGhs`!
  let vgmUnitSet = mod.submitKpiBusinessWorkflow({
    phase: "setting",
    scopeType: "unit",
    scopeName: "PT GHS",
    ownerUser: vgmGhs,
    actorUser: deleg,
    actorLabel: `${deleg.name} | atas nama ${vgmGhs.name}`,
  });
  assert.equal(vgmUnitSet.submittedById, vgmGhs.employeeId);
  assert.equal(vgmUnitSet.submittedActorId, deleg.employeeId);
  const ghsChain = mod.resolveKpiUnitApproverChain("PT GHS", vgmUnitSet, testUsers);
  assert.equal(ghsChain.owner?.employeeId, vgmGhs.employeeId);
  assert.equal(ghsChain.ap1User?.employeeId, dir.employeeId);
  assert.equal(ghsChain.ap2User?.employeeId, bod.employeeId);
  assert.equal(mod.resolveEffectiveKpiBusinessStage("unit", "PT GHS", vgmUnitSet, testUsers), "pending_checker");

  // Unauthorized unit checker (`bizChecker` only has PT RSTM) & HR ICF cannot jump ahead of PT GHS checker
  assert.throws(() =>
    mod.transitionKpiBusinessWorkflow({
      phase: "setting",
      scopeType: "unit",
      scopeName: "PT GHS",
      actor: bizChecker,
      action: "check",
    }),
  );
  assert.throws(() =>
    mod.transitionKpiBusinessWorkflow({
      phase: "setting",
      scopeType: "unit",
      scopeName: "PT GHS",
      actor: hrIcf,
      action: "validate",
    }),
  );

  // Authorized PT GHS checker completes Check -> moves to pending_validator
  vgmUnitSet = mod.transitionKpiBusinessWorkflow({
    phase: "setting",
    scopeType: "unit",
    scopeName: "PT GHS",
    actor: bizCheckerGhs,
    action: "check",
  });
  assert.equal(mod.resolveEffectiveKpiBusinessStage("unit", "PT GHS", vgmUnitSet, testUsers), "pending_validator");

  // Set up phase-specific delegation: `dir` (AP1 of vgmGhs) delegates ONLY `kpiSetting` (NOT `kpiTracking`) to `deleg`
  mod.saveDelegation(
    {
      ...mod.blankDelegation(dir.employeeId),
      delegateEmployeeId: deleg.employeeId,
      kpiSetting: true,
      kpiTracking: false,
      access: { view: true, create: false, edit: false, delete: false, approve: true },
      active: true,
    },
    { employeeId: dir.employeeId, name: dir.name },
    "Activate KPI Setting delegation",
  );
  assert.equal(mod.canViewerApproveKpiUnitStage(deleg, "PT GHS", "ap1", vgmUnitSet, "setting", testUsers), true);
  assert.equal(mod.canViewerApproveKpiUnitStage(deleg, "PT GHS", "ap1", vgmUnitSet, "measurement", testUsers), false);
  assert.equal(mod.canUserAccessKpiBusinessApprovalsMenu(deleg, testUsers), true);

  // HR ICF validates -> moves to pending_ap1 (and notifies both `dir` and active delegate `deleg`)
  vgmUnitSet = mod.transitionKpiBusinessWorkflow({
    phase: "setting",
    scopeType: "unit",
    scopeName: "PT GHS",
    actor: hrIcf,
    action: "validate",
  });
  assert.equal(vgmUnitSet.approved, false);
  assert.equal(mod.resolveEffectiveKpiBusinessStage("unit", "PT GHS", vgmUnitSet, testUsers), "pending_ap1");

  // Inactive delegation cannot act; re-activating allows `deleg` to approve AP1 with proper acting label
  mod.saveDelegation(
    {
      ...mod.getDelegationFor(dir.employeeId),
      active: false,
    },
    { employeeId: dir.employeeId, name: dir.name },
    "Deactivate delegation",
  );
  assert.throws(() =>
    mod.transitionKpiBusinessWorkflow({
      phase: "setting",
      scopeType: "unit",
      scopeName: "PT GHS",
      actor: deleg,
      action: "approve",
    }),
  );
  mod.saveDelegation(
    {
      ...mod.getDelegationFor(dir.employeeId),
      active: true,
    },
    { employeeId: dir.employeeId, name: dir.name },
    "Re-activate delegation",
  );
  vgmUnitSet = mod.transitionKpiBusinessWorkflow({
    phase: "setting",
    scopeType: "unit",
    scopeName: "PT GHS",
    actor: deleg,
    action: "approve",
  });
  assert.equal(vgmUnitSet.ap1Approved, true);
  assert.equal(vgmUnitSet.ap1ApprovedBy?.includes("atas nama"), true);
  assert.equal(mod.resolveEffectiveKpiBusinessStage("unit", "PT GHS", vgmUnitSet, testUsers), "pending_ap2");

  // TakeOver test on AP2 (`bod` taken over by `dir` only when active & matching module `kpiSetting`)
  mod.saveTakeOver(
    {
      id: bod.employeeId,
      subordinateEmployeeId: bod.employeeId,
      takeOverByEmployeeId: dir.employeeId,
      modules: ["kpiTracking"], // wrong phase!
      active: true,
      updatedAt: "",
      updatedBy: dir.name,
      history: [],
    },
    { employeeId: dir.employeeId, name: dir.name },
    "TakeOver tracking only",
  );
  assert.equal(mod.canViewerApproveKpiUnitStage(dir, "PT GHS", "ap2", vgmUnitSet, "setting", testUsers), false);

  mod.saveTakeOver(
    {
      id: bod.employeeId,
      subordinateEmployeeId: bod.employeeId,
      takeOverByEmployeeId: dir.employeeId,
      modules: ["kpiSetting"],
      active: true,
      updatedAt: "",
      updatedBy: dir.name,
      history: [],
    },
    { employeeId: dir.employeeId, name: dir.name },
    "TakeOver setting",
  );
  assert.equal(mod.canViewerApproveKpiUnitStage(dir, "PT GHS", "ap2", vgmUnitSet, "setting", testUsers), true);
  vgmUnitSet = mod.transitionKpiBusinessWorkflow({
    phase: "setting",
    scopeType: "unit",
    scopeName: "PT GHS",
    actor: dir,
    action: "approve",
  });
  assert.equal(vgmUnitSet.ap2Approved, true);
  assert.equal(vgmUnitSet.ap2ApprovedBy?.includes("Take Over"), true);
  assert.equal(vgmUnitSet.approved, true);
  assert.equal(mod.resolveEffectiveKpiBusinessStage("unit", "PT GHS", vgmUnitSet, testUsers), "validated");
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

// ─── 7. Default KPI by Groupings (GM / VGM & Direktur / Director Cross-Group Checklist) + Strict Delegation Inheritance ───
{
  // 7A. Groupings GM / VGM automatically gets KPI (Unit) for own company + KPI (Personal), even without manual isKpiBusinessCreator
  const gmGroupingUser = {
    id: "u-gm-grp-only",
    employeeId: "EMP-830",
    regNo: "830",
    name: "Pejabat Grouping GM/VGM",
    position: "Plant Head",
    company: "PT RSTM",
    division: "Management",
    department: "Management",
    bagian: "",
    grade: "M3",
    role: "Supervisor",
    groupings: "GM / VGM",
    status: "Active",
    lastLogin: "",
    email: "planthead@rstm.co.id",
    regNoAp1: "900",
    regNoAp2: "999",
  };
  assert.equal(mod.isGmOrVgmGroupingOrRole(gmGroupingUser), true);
  assert.equal(mod.isGmOrVgmRole(gmGroupingUser), true);
  assert.deepEqual(mod.getAllowedKpiBusinessUnitsForUser(gmGroupingUser), ["PT RSTM"]);
  assert.deepEqual(mod.getAllowedKpiBusinessGroupsForUser(gmGroupingUser), []);
  assert.equal(mod.resolveUserAllowedModules(gmGroupingUser).includes("KPI (Setting/Measurement)"), true);

  // 7B. Groupings Direktur / Director:
  // - Default (unconfigured) gets own company's Group + KPI (Personal)
  // - When configured via User Management checklist, shows ONLY the checked KPI Group(s), even if user's unit is outside that group!
  const dirDefault = {
    id: "u-dir-default",
    employeeId: "EMP-910",
    regNo: "910",
    name: "Direktur Default",
    position: "Direktur",
    company: "PT Pulau Sambu (Jakarta)",
    division: "BOD",
    department: "BOD",
    bagian: "",
    grade: "DIR",
    role: "Supervisor",
    groupings: "Direktur / Director",
    status: "Active",
    lastLogin: "",
    email: "dir.jkt@sambu.co.id",
  };
  assert.equal(mod.isDirectorGroupingUser(dirDefault), true);
  assert.deepEqual(mod.getAllowedKpiBusinessGroupsForUser(dirDefault), ["Sambu Group"]);
  assert.equal(mod.resolveUserAllowedModules(dirDefault).includes("KPI (Setting/Measurement)"), true);

  // Cross-group Director: company is PT Pulau Sambu (Jakarta) (Sambu Group), but checked KPI Group is RSUP Group!
  const dirCrossGroup = {
    ...dirDefault,
    id: "u-dir-cross",
    employeeId: "EMP-911",
    regNo: "911",
    name: "Direktur Lintas Group",
    kpiBusinessCreateGroups: ["RSUP Group"],
    kpiBusinessGroupsConfigured: true,
  };
  assert.deepEqual(mod.getAllowedKpiBusinessGroupsForUser(dirCrossGroup), ["RSUP Group"]);
  assert.equal(mod.canUserCreateOrTrackKpiBusinessScope(dirCrossGroup, "group", "RSUP Group"), true);
  assert.equal(mod.canUserCreateOrTrackKpiBusinessScope(dirCrossGroup, "group", "Sambu Group"), false);

  // Explicitly unchecked all groups in User Management -> no KPI Group shown, only KPI Personal remains
  const dirUncheckedGroup = {
    ...dirCrossGroup,
    id: "u-dir-none",
    employeeId: "EMP-912",
    kpiBusinessCreateGroups: [],
    kpiBusinessGroupsConfigured: true,
  };
  assert.deepEqual(mod.getAllowedKpiBusinessGroupsForUser(dirUncheckedGroup), []);

  // 7C. Strict Delegation Inheritance: delegate receives exact modules, scopes, and access flags configured on delegator
  const pureStaffDelegate = {
    id: "u-pure-deleg",
    employeeId: "EMP-555",
    regNo: "555",
    name: "Staf Penerima Delegasi",
    position: "Analyst",
    company: "PT Pulau Sambu (Jakarta)",
    division: "Planning",
    department: "Planning",
    bagian: "Data",
    grade: "S2",
    role: "Employee",
    groupings: "Ka./Wa.Ka.Bagian",
    status: "Active",
    lastLogin: "",
    email: "analyst@sambu.co.id",
  };
  const extUsers = [...testUsers, gmGroupingUser, dirDefault, dirCrossGroup, dirUncheckedGroup, pureStaffDelegate];
  globalThis.localStorage.setItem("pa_managed_users_v1", JSON.stringify(extUsers));
  globalThis.window.dispatchEvent(new Event("pa-auth-updated"));

  // Case 1: Workspace-only delegation (`view: true, edit: true, create: false, delete: false, approve: false`) on `kpiSetting` ONLY
  mod.saveDelegation(
    {
      ...mod.blankDelegation(dirCrossGroup.employeeId),
      delegateEmployeeId: pureStaffDelegate.employeeId,
      kpiSetting: true,
      kpiTracking: false,
      smartGoalsSetting: false,
      smartGoalsMeasurement: false,
      access: { view: true, create: false, edit: true, delete: false, approve: false },
      active: true,
    },
    { employeeId: dirCrossGroup.employeeId, name: dirCrossGroup.name },
    "Delegate KPI Setting workspace only",
  );
  const flagsWsOnly = mod.getDelegatedModuleFlagsForUser(pureStaffDelegate.employeeId);
  assert.equal(flagsWsOnly.kpiSetting, true);
  assert.equal(flagsWsOnly.kpiTracking, false);
  assert.equal(flagsWsOnly.approveSetting, false);
  assert.equal(flagsWsOnly.approveMeasurement, false);

  const recKpiSetWs = mod.getReceivedWorkspaceDelegations(pureStaffDelegate.employeeId, "kpiSetting", extUsers);
  assert.equal(recKpiSetWs.length, 1);
  assert.equal(recKpiSetWs[0].delegator.employeeId, dirCrossGroup.employeeId);
  assert.deepEqual(recKpiSetWs[0].access, { view: true, create: false, edit: true, delete: false, approve: false });
  // Inherited KPI Group from delegator matches the cross-group checklist (`RSUP Group`)!
  assert.deepEqual(mod.getAllowedKpiBusinessGroupsForUser(recKpiSetWs[0].delegator), ["RSUP Group"]);
  // `kpiTracking` was NOT delegated -> empty!
  assert.equal(mod.getReceivedWorkspaceDelegations(pureStaffDelegate.employeeId, "kpiTracking", extUsers).length, 0);
  // `approve` is false -> cannot act as approver on behalf of `dirCrossGroup`!
  assert.equal(
    mod.resolveApproverIdentities(pureStaffDelegate, "KPI", "setting", extUsers).some(
      (u) => u.employeeId === dirCrossGroup.employeeId,
    ),
    false,
  );

  // Case 2: Approve-only delegation (`view: false, create: false, edit: false, delete: false, approve: true`) on `kpiTracking`
  mod.saveDelegation(
    {
      ...mod.blankDelegation(gmGroupingUser.employeeId),
      delegateEmployeeId: pureStaffDelegate.employeeId,
      kpiSetting: false,
      kpiTracking: true,
      smartGoalsSetting: false,
      smartGoalsMeasurement: false,
      access: { view: false, create: false, edit: false, delete: false, approve: true },
      active: true,
    },
    { employeeId: gmGroupingUser.employeeId, name: gmGroupingUser.name },
    "Delegate KPI Tracking approve only",
  );
  // Must NOT expose `gmGroupingUser`'s workspace when view/create/edit/delete are all false!
  assert.equal(
    mod
      .getReceivedWorkspaceDelegations(pureStaffDelegate.employeeId, "kpiTracking", extUsers)
      .some((d) => d.delegator.employeeId === gmGroupingUser.employeeId),
    false,
  );
  // Must grant `approve` identity for KPI measurement (tracking), NOT KPI setting!
  assert.equal(
    mod.resolveApproverIdentities(pureStaffDelegate, "KPI", "measurement", extUsers).some(
      (u) => u.employeeId === gmGroupingUser.employeeId,
    ),
    true,
  );
  assert.equal(
    mod.resolveApproverIdentities(pureStaffDelegate, "KPI", "setting", extUsers).some(
      (u) => u.employeeId === gmGroupingUser.employeeId,
    ),
    false,
  );
}

// ─── 8. Minimal SMART Goals (Sambu Group 1–5 per Unit Usaha) & Management Interview Monitoring Rules ───
{
  // 8A. Minimal SMART Goals per Unit Usaha (Sambu Group vs RSUP Group)
  assert.equal(mod.getMinimumSmartGoalsForCompanyUnit("PT RSUP (Industry)", "2026"), 3);
  assert.equal(mod.getMinimumSmartGoalsForCompanyUnit("PT Pulau Sambu (Jakarta)", "2026"), 3); // default before setup

  globalThis.localStorage.setItem(
    "pa_module_activation_by_group_2026",
    JSON.stringify({
      "Sambu Group": {
        "smart-goals-setting": {
          active: true,
          startDate: "2026-01-02",
          endDate: "2026-01-31",
          minGoalsByUnit: {
            "PT Pulau Sambu (Jakarta)": 2,
            "PT Pulau Sambu (Guntung)": 4,
            "PT Pulau Sambu (Kuala Enok)": 1,
          },
        },
      },
    }),
  );
  assert.equal(mod.getMinimumSmartGoalsForCompanyUnit("PT Pulau Sambu (Jakarta)", "2026"), 2);
  assert.equal(mod.getMinimumSmartGoalsForCompanyUnit("PT Pulau Sambu (Guntung)", "2026"), 4);
  assert.equal(mod.getMinimumSmartGoalsForCompanyUnit("PT Pulau Sambu (Kuala Enok)", "2026"), 1);
  // RSUP Group remains locked at 3 regardless of Sambu Group setup
  assert.equal(mod.getMinimumSmartGoalsForCompanyUnit("PT RSTM", "2026"), 3);

  // 8B. Management Interview Monitoring: 1 Interviewer skips Score Penilai 2; 2 Interviewers averages both; GM/VGM Interviewer detected
  const gmInterviewer = byId["EMP-800"];
  const divParticipant = {
    id: "u-div-mi",
    employeeId: "EMP-840",
    regNo: "840",
    name: "Kepala Divisi Produksi",
    position: "Division Head",
    company: "PT RSTM",
    division: "Produksi",
    department: "Produksi",
    bagian: "",
    grade: "D1",
    role: "Division",
    groupings: "Ka./Wa.Ka.Div ke atas",
    status: "Active",
    appraisalStatus: "Active",
    lastLogin: "",
    email: "div@rstm.co.id",
  };
  const divParticipantTwoIv = {
    ...divParticipant,
    id: "u-div-mi-2",
    employeeId: "EMP-841",
    regNo: "841",
    name: "Kepala Divisi Teknik",
  };
  const dir = byId["EMP-900"];
  const miUsers = [...testUsers, divParticipant, divParticipantTwoIv];

  const singleIvSched = mod.addEntry({
    companyUnit: "PT RSTM",
    addedUsers: [divParticipant.name],
    addedUserIds: [divParticipant.employeeId],
    interviewers: [gmInterviewer.name],
    interviewerIds: [gmInterviewer.employeeId],
    otherUsers: [],
    scheduledDate: "2026-10-12",
    scheduledTime: "09:00",
    location: "Meeting Room A",
    textNotifikasi: "",
    textLampiran: "",
  });
  // GM appointed as interviewer -> flagged as direct interviewer so GM is auto-hidden from /monitoring/management-interview
  assert.equal(mod.isUserDirectInterviewerOnActiveSchedule(gmInterviewer, [singleIvSched]), true);
  assert.equal(mod.isUserDirectInterviewerOnActiveSchedule(divParticipant, [singleIvSched]), false);

  // Single interviewer submits score 4, 4, 4 (avg 4/5 = 80%) -> Score Penilai 2 is skipped and status immediately Selesai with 80%!
  mod.saveInterviewerScheduleSubmission(singleIvSched, {
    order: 1,
    interviewerName: gmInterviewer.name,
    interviewerId: gmInterviewer.employeeId,
    scores: [{ name: divParticipant.name, employeeId: divParticipant.employeeId, aspectScores: [4, 4, 4], comment: "Baik" }],
  });
  const singleRes = mod.resolveEmployeeManagementInterviewMonitoring(
    divParticipant.employeeId,
    divParticipant.name,
    [singleIvSched],
    miUsers,
  );
  assert.equal(singleRes.interviewerCount, 1);
  assert.equal(singleRes.penilai2Skipped, true);
  assert.equal(singleRes.penilai1Score, 4);
  assert.equal(singleRes.penilai2Score, null);
  assert.equal(singleRes.finalScorePct, 80);
  assert.equal(singleRes.status, "Selesai");

  // Two interviewers: Interviewer 1 scores 4 (80%), Interviewer 2 scores 5 (100%) -> avg 90%
  const twoIvSched = mod.addEntry({
    companyUnit: "PT RSTM",
    addedUsers: [divParticipantTwoIv.name],
    addedUserIds: [divParticipantTwoIv.employeeId],
    interviewers: [gmInterviewer.name, dir.name],
    interviewerIds: [gmInterviewer.employeeId, dir.employeeId],
    otherUsers: [],
    scheduledDate: "2026-10-13",
    scheduledTime: "10:00",
    location: "Meeting Room B",
    textNotifikasi: "",
    textLampiran: "",
  });
  mod.saveInterviewerScheduleSubmission(twoIvSched, {
    order: 1,
    interviewerName: gmInterviewer.name,
    interviewerId: gmInterviewer.employeeId,
    scores: [{ name: divParticipantTwoIv.name, employeeId: divParticipantTwoIv.employeeId, aspectScores: [4, 4, 4], comment: "A1" }],
  });
  let twoRes = mod.resolveEmployeeManagementInterviewMonitoring(
    divParticipantTwoIv.employeeId,
    divParticipantTwoIv.name,
    [twoIvSched],
    miUsers,
  );
  assert.equal(twoRes.penilai2Skipped, false);
  assert.equal(twoRes.status, "Dijadwalkan"); // Still awaiting Interviewer 2
  assert.equal(twoRes.penilai1Score, 4);
  assert.equal(twoRes.penilai2Score, null);

  mod.saveInterviewerScheduleSubmission(twoIvSched, {
    order: 2,
    interviewerName: dir.name,
    interviewerId: dir.employeeId,
    scores: [{ name: divParticipantTwoIv.name, employeeId: divParticipantTwoIv.employeeId, aspectScores: [5, 5, 5], comment: "A2" }],
  });
  twoRes = mod.resolveEmployeeManagementInterviewMonitoring(
    divParticipantTwoIv.employeeId,
    divParticipantTwoIv.name,
    [twoIvSched],
    miUsers,
  );
  assert.equal(twoRes.status, "Selesai");
  assert.equal(twoRes.penilai1Score, 4);
  assert.equal(twoRes.penilai2Score, 5);
  assert.equal(twoRes.finalScorePct, 90);
}

{
  const first = { ...testUsers[0], id: "dup-ap-1", regNo: "DUP-REG", employeeId: "EMP-781" };
  const second = { ...testUsers[0], id: "dup-ap-2", regNo: "DUP-REG", employeeId: "EMP-782", company: "PT RSTM" };
  const peers = [first, second];
  assert.equal(mod.resolveUniqueUserByApproverRef(peers, "EMP-782")?.id, second.id);
  assert.equal(mod.doesUserMatchApproverRef(first, "EMP-782", peers), false);
  assert.equal(mod.doesUserMatchApproverRef(second, "EMP-782", peers), true);
}

console.log("ALL KPI PERSONAL (DIRECTOR/GM/VGM) & KPI BUSINESS APPROVAL FLOW TESTS PASSED!");
