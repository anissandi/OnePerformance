import assert from "node:assert/strict";
import { build } from "vite";
import { resolve } from "node:path";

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

const singleBundle = await build({
  configFile: resolve("vite.config.ts"),
  logLevel: "silent",
  plugins: [
    {
      name: "virtual-v729-barrel",
      resolveId(id) {
        if (id === "virtual:v729-barrel" || id.endsWith("virtual:v729-barrel")) {
          return "\0virtual:v729-barrel";
        }
        return null;
      },
      load(id) {
        if (id === "\0virtual:v729-barrel") {
          return `
            export * from ${JSON.stringify(resolve("src/app/store/authStore.ts"))};
            export * from ${JSON.stringify(resolve("src/app/store/loginManagementStore.ts"))};
            export * from ${JSON.stringify(resolve("src/app/store/appFeedbackStore.ts"))};
            export * from ${JSON.stringify(resolve("src/app/store/notificationStore.ts"))};
            export * from ${JSON.stringify(resolve("src/app/utils/kpiSubFormat.ts"))};
            export * from ${JSON.stringify(resolve("src/app/pages/employee/KPIPage.tsx"))};
            export * from ${JSON.stringify(resolve("src/app/store/cycleStore.ts"))};
            export * from ${JSON.stringify(resolve("src/app/pages/hr/settings/masterKpiArchive.ts"))};
          `;
        }
        return null;
      },
    },
  ],
  build: {
    write: false,
    lib: {
      entry: "virtual:v729-barrel",
      formats: ["es"],
    },
  },
});
const code = singleBundle[0].output[0].code;
const mod = await import(`data:text/javascript;base64,${Buffer.from(code).toString("base64")}`);

const testUsers = [
  {
    id: "u-admin",
    employeeId: "EMP-001",
    regNo: "001",
    name: "System Admin",
    position: "Administrator",
    company: "PT RSUP (Industry)",
    division: "IT",
    department: "IT",
    bagian: "",
    grade: "M1",
    role: "Administrator",
    groupings: "Ka./Wa.Ka.Dept",
    status: "Active",
    lastLogin: "",
    email: "admin@rsup.co.id",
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
    id: "u-emp",
    employeeId: "EMP-505",
    regNo: "505",
    name: "Budi Karyawan RSTM",
    position: "Staff Produksi",
    company: "PT RSTM",
    division: "Operasional",
    department: "Produksi",
    bagian: "Line A",
    grade: "S1",
    role: "Employee",
    groupings: "Operasional",
    status: "Active",
    lastLogin: "",
    email: "budi@rstm.co.id",
    regNoAp1: "700",
    regNoAp2: "001",
  },
];

globalThis.localStorage.setItem("pa_managed_users_v1", JSON.stringify(testUsers));
const setActive = (u) => {
  globalThis.localStorage.setItem("pa_active_user_v1", JSON.stringify(u));
  globalThis.window.dispatchEvent(new Event("pa-auth-updated"));
};

// Membuka/mengedit User Management tidak boleh menghapus akun lama yang berbagi Reg No.
{
  const duplicate = { ...testUsers[2], id: "u-emp-legacy", employeeId: "EMP-506", name: "Akun lama" };
  const records = [...testUsers, duplicate];
  globalThis.localStorage.setItem("pa_managed_users_v1", JSON.stringify(records));
  const loaded = mod.loadManagedUsers();
  assert.equal(loaded.length, records.length);
  assert.equal(JSON.parse(globalThis.localStorage.getItem("pa_managed_users_v1")).length, records.length);
  assert.deepEqual(mod.deduplicateUsersByUnitAndRegNo(records).removedDuplicates, []);
  globalThis.localStorage.setItem("pa_managed_users_v1", JSON.stringify(testUsers));
}

// ─── 1. Sub KPI Numbered Tag Formatting ───
{
  assert.equal(
    mod.formatSubKpiNumberedTag({ name: "Biaya Listrik", targetPerMonth: "320", satuan: "Kwh" }, 0),
    "1. Biaya Listrik 320 Kwh/Bulan",
  );
  assert.equal(
    mod.formatSubKpiNumberedTag({ name: "Biaya Steam", targetPerMonth: "120", satuan: "Pa" }, 1),
    "2. Biaya Steam 120 Pa/Bulan",
  );
}

// ─── 2. Change Password Policy & Password Update Without Old Password ───
{
  assert.equal(mod.validateNewPasswordPolicy("short").valid, false);
  assert.equal(mod.validateNewPasswordPolicy("Sambu#2026").valid, true);
  const upd = await mod.updateEmployeeNewPasswordAsync("EMP-505", "Sambu#2026", "PT RSTM", "505");
  assert.equal(upd.ok, true);
}

// ─── 3. Help & Feedback Notifications (Employee -> Admin/HR ICF & Follow-up -> Employee) ───
{
  setActive(testUsers[2]); // Budi Karyawan
  const created = mod.createAppFeedback({
    category: "Modul Penilaian",
    content: "Mohon cek tampilan indikator KPI bulan Maret",
    attachments: [],
  });
  let allNotifs = mod.loadAllNotifications();
  const adminNotif = allNotifs.find((n) => n.ctaRoute?.includes(`feedbackId=${created.id}`));
  assert.ok(adminNotif, "Notification for Admin & HR ICF should be created");
  assert.ok(adminNotif.targetEmployeeIds?.includes("EMP-001"));
  assert.ok(adminNotif.targetEmployeeIds?.includes("EMP-700"));
  assert.equal(
    mod.resolveNotificationRouteForUser(adminNotif.ctaRoute, testUsers[1], adminNotif),
    `/hr/help-feedback/follow-up?feedbackId=${created.id}`,
  );

  setActive(testUsers[1]); // HR ICF follows up
  mod.followUpFeedback(created.id, {
    decision: "Done",
    note: "Sudah diperbaiki dan diverifikasi, silakan cek kembali.",
    attachments: [],
  });
  allNotifs = mod.loadAllNotifications();
  const empNotif = allNotifs.find(
    (n) => n.ctaRoute === `/help-feedback/form?feedbackId=${created.id}`,
  );
  assert.ok(empNotif, "Follow-up notification for employee should be created");
  assert.deepEqual(empNotif.targetEmployeeIds, ["EMP-505"]);
  assert.equal(
    mod.resolveNotificationRouteForUser(empNotif.ctaRoute, testUsers[2], empNotif),
    `/employee/help-feedback/form?feedbackId=${created.id}`,
  );
  const broadcast = await mod.createAndBroadcastNotification({
    origin: "broadcast",
    title: "Pengumuman",
    summary: "Informasi untuk karyawan",
    body: ["Informasi untuk karyawan"],
    category: "Info",
    senderName: testUsers[1].name,
    senderRole: testUsers[1].role,
    targetAll: false,
    targetEmployeeIds: ["EMP-505"],
    channels: ["Notifikasi Sistem"],
  });
  assert.equal(mod.getNotificationsForUser(testUsers[2]).find((n) => n.id === broadcast.id)?.origin, "broadcast");
  assert.equal(mod.getNotificationsForUser(testUsers[0]).some((n) => n.id === broadcast.id), false);
  mod.markNotificationAsRead(broadcast.id, "EMP-505");
  assert.equal(mod.getNotificationsForUser(testUsers[2]).find((n) => n.id === broadcast.id)?.isRead, true);
}

// ─── 4. Group KPI Tracking (Net Profit & Fatality Accident) -> Personal Section Objective Achievement Auto-Sync ───
{
  // Seed Group KPI Setting for RSUP Group
  globalThis.localStorage.setItem(
    "pa_kpi_business_by_scope_v1",
    JSON.stringify({
      "corporate-RSUP Group": [
        {
          id: "grp-1",
          no: "1",
          section: "A",
          perspektif: "Finansial",
          kpi: "Net Profit (Miliar)",
          satuan: "Miliar/Bulan",
          formula: "Jumlah",
          bobot: "10%",
          definisi: "Laba bersih",
          source: "Lapkeu",
          baseline2025: "100",
          target2026: "120",
          polaritas: "Maximize",
          detailFormula: "Actual/Target",
          trackingPeriod: "Bulan",
          monthlyTargets: { jan: "10" },
        },
        {
          id: "grp-2",
          no: "2",
          section: "A",
          perspektif: "Environment, Health & Safety",
          kpi: "Fatality Accident",
          satuan: "Zero/Bulan",
          formula: "Nilai Akhir",
          bobot: "10%",
          definisi: "Zero fatality",
          source: "HSE",
          baseline2025: "Hijau",
          target2026: "Hijau",
          polaritas: "Maximize",
          detailFormula: "Skema warna",
          colorIndicator: true,
          indicatorMode: "color",
          trackingPeriod: "Bulan",
          monthlyTargets: { jan: "Hijau" },
        },
      ],
    }),
  );
  // Track Jan-26 on Group KPI Tracking: Net Profit = 10/10 (100%), Fatality = Hijau/Hijau (100%)
  globalThis.localStorage.setItem(
    "kpi_business_tracking_months_v1",
    JSON.stringify({
      "group:RSUP Group": [{ id: "jan26", label: "Jan-26" }],
    }),
  );
  globalThis.localStorage.setItem(
    "kpi_business_tracking_cells_v2",
    JSON.stringify({
      "group:RSUP Group": {
        jan26: {
          "1__0": "10",
          "1__1": "10",
          "2__0": "Hijau",
          "2__1": "Hijau",
        },
      },
    }),
  );

  // Seed Budi's Personal KPI Setting (Section A auto-enforced 20% + Section B Functional 80%)
  globalThis.localStorage.setItem(
    "pa_kpi_setting_by_emp_v2",
    JSON.stringify({
      "EMP-505": [
        {
          id: "b-3",
          no: "3",
          section: "B",
          sectionLabel: "Functional KPI",
          sectionBobot: "80%",
          perspektif: "Proses",
          kpi: "Output Produksi",
          satuan: "Ton/Bulan",
          formula: "Jumlah",
          bobot: "80%",
          definisi: "Output",
          source: "Laporan",
          baseline2025: "90",
          target2026: "100",
          polaritas: "Maximize",
          detailFormula: "Actual/Target",
          trackingPeriod: "Bulan",
          monthlyTargets: { jan: "100" },
        },
      ],
    }),
  );
  // Track Budi's Functional KPI at 90/100 = 90% -> 90% * 80% = 72%
  // Combined with Group Section A (100% * 10% + 100% * 10% = 20%) -> Total KPI Score = 92%!
  globalThis.localStorage.setItem(
    "kpi_tracking_v1_EMP-505",
    JSON.stringify({
      months: [{ id: "jan26", label: "Jan-26" }],
      cellsMap: {
        jan26: {
          "3__0": "90",
          "3__1": "100",
        },
      },
    }),
  );

  const evalBudi = mod.evaluateEmployeeKPITracking("EMP-505");
  assert.equal(evalBudi.ytdScore, 92);
}

// ─── 5. Cycle Management: Live Overview -> Close & Archive 2026 -> Initialize 2027 -> Year Filter & History ───
{
  setActive(testUsers[0]); // Admin
  const liveBefore = mod.computeLiveCycleOverview();
  assert.equal(liveBefore.activeYear, "2026");
  assert.ok(liveBefore.totalEligibleEmployees >= 1);

  const masterGroup = [{ id: "historic-master", kpi: "Archived group" }];
  const masterUnit = [{ id: "historic-unit", kpi: "Archived unit" }];
  globalThis.localStorage.setItem("master_kpi_formats_v1", JSON.stringify({
    group: masterGroup,
    unit: masterUnit,
    personal: [],
    groupByName: { "RSUP Group": masterGroup },
    unitByCompany: { "PT RSUP (Industry)": masterUnit },
  }));
  const { state: closedSt, archive } = mod.closeCurrentAppraisalCycle();
  assert.equal(closedSt.isCycleClosed, true);
  assert.equal(archive.year, "2026");
  assert.ok(archive.employeesByNormId["EMP-505"], "Archived snapshot preserves employee record");
  assert.ok(archive.employeesByNormId["EMP-505"].kpiSettingItems.length > 0);
  assert.deepEqual(archive.masterKpiFormats.group, masterGroup);
  assert.deepEqual(mod.resolveArchivedBusinessFormat(archive, "unit-PT RSUP (Industry)").items, masterUnit);
  assert.deepEqual(mod.resolveArchivedBusinessFormat(undefined, "corporate-RSUP Group"), { items: [], available: false });
  const legacy = { kpiBusinessSettingByScope: { "corporate-Legacy": [{ id: "legacy" }] } };
  assert.deepEqual(mod.resolveArchivedBusinessFormat(legacy, "corporate-Legacy").items, [{ id: "legacy" }]);
  assert.equal(mod.resolveArchivedBusinessFormat(legacy, "corporate-Missing").available, false);

  globalThis.localStorage.setItem("master_kpi_formats_v1", JSON.stringify({ group: [], unit: [], personal: [] }));
  globalThis.localStorage.setItem("pa_kpi_business_by_scope_v1", JSON.stringify({}));
  const nextSt = mod.initializeNextAppraisalCycle({
    cycleStartDate: "2027-02-01",
    settingEnd: "2027-03-31",
    measurementEnd: "2027-11-16",
    evaluationEnd: "2028-01-16",
    dialogueEnd: "2028-02-16",
    selectedUnits: { "PT RSTM": true, "PT RSUP (Industry)": true },
  });
  assert.equal(nextSt.activeCycleYear, "2027");
  assert.deepEqual(mod.loadCycleArchiveSnapshot("2026").masterKpiFormats.group, masterGroup);
  assert.equal(mod.resolveArchivedBusinessFormat(mod.loadCycleArchiveSnapshot("2026"), "corporate-RSUP Group").items[0].id, "grp-1");
  assert.equal(nextSt.isCycleClosed, false);
  assert.deepEqual(mod.getAvailableAppraisalYears(), ["2027", "2026"]);

  const budiHist2026 = mod.loadEmployeeCycleArchive("2026", "EMP-505");
  assert.ok(budiHist2026);
  assert.equal(budiHist2026.name, "Budi Karyawan RSTM");
}

console.log("ALL V729 BATCH FEATURES (PASSWORD, FEEDBACK NOTIF, SUB KPI, GROUP OBJECTIVE SYNC, CYCLE & MULTI-YEAR) PASSED!");
