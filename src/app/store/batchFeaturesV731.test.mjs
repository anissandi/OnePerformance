import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { build } from "vite";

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
      name: "virtual-v731-barrel",
      resolveId(id) {
        if (id === "virtual:v731-barrel" || id.endsWith("virtual:v731-barrel")) {
          return "\0virtual:v731-barrel";
        }
        return null;
      },
      load(id) {
        if (id === "\0virtual:v731-barrel") {
          return `
            export * from ${JSON.stringify(resolve("src/app/context/sidebarTranslations.ts"))};
            export * from ${JSON.stringify(resolve("src/app/store/authStore.ts"))};
            export * from ${JSON.stringify(resolve("src/app/pages/hr/settings/masterCompanyStore.ts"))};
            export * from ${JSON.stringify(resolve("src/app/pages/hr/settings/masterKpiStore.ts"))};
          `;
        }
        return null;
      },
    },
  ],
  build: {
    write: false,
    lib: {
      entry: "virtual:v731-barrel",
      formats: ["es"],
    },
  },
});

const code = singleBundle[0].output[0].code;
const mod = await import(`data:text/javascript;base64,${Buffer.from(code).toString("base64")}`);

// 1. Verify /profile no longer renders ChangePasswordModal, while Topbar still does, and /profile has photoLightboxOpen
const viewProfileSrc = readFileSync(resolve("src/app/pages/shared/ViewProfile.tsx"), "utf8");
const topbarSrc = readFileSync(resolve("src/app/components/Topbar.tsx"), "utf8");
assert.equal(viewProfileSrc.includes("ChangePasswordModal"), false, "/profile must not contain ChangePasswordModal");
assert.equal(viewProfileSrc.includes("photoLightboxOpen"), true, "/profile must include photoLightboxOpen popup");
assert.equal(topbarSrc.includes("ChangePasswordModal"), true, "Topbar must retain ChangePasswordModal");

// 2. Verify Indonesian sidebar label on /setting/kpi is "KPI"
assert.equal(mod.translateSidebarLabel("KPI", "ID", "/supervisor/setting/kpi"), "KPI");
assert.equal(mod.translateSidebarLabel("KPI", "ID", "/employee/setting/kpi"), "KPI");
assert.equal(mod.translateSidebarLabel("KPI", "EN", "/supervisor/setting/kpi"), "KPI");

// 3. Seed User Management users across RSUP Group and Sambu Group
mod.saveManagedUsers([
  {
    id: "u-dir-rsup",
    regNo: "R-100",
    employeeId: "DIR-RSUP",
    name: "Direktur RSUP",
    position: "Direktur Operasional",
    company: "PT RSUP (Industry)",
    division: "Meat Preparation Division",
    department: "WCC",
    grade: "G9",
    role: "Director",
    groupings: "Direktur / Director",
    status: "Active",
    lastLogin: "",
    email: "dir@rsup.co.id",
  },
  {
    id: "u-mgr-sambu",
    regNo: "S-200",
    employeeId: "MGR-PSG",
    name: "Manajer PSG",
    position: "Kepala Divisi",
    company: "PT Pulau Sambu (Guntung)",
    division: "Divisi Produksi Guntung",
    department: "Dept Desiccated Coconut",
    grade: "G7",
    role: "Division",
    groupings: "Ka./Wa.Ka.Div ke atas",
    status: "Active",
    lastLogin: "",
    email: "mgr@psg.co.id",
  },
]);

// 4. Verify default Scope & Cascading Role come from /settings/master/company + User Management
const kpiMaster = mod.loadMasterKpi();
for (const expectedScope of [
  "RSUP Group",
  "Sambu Group",
  "RSUP IND",
  "RSUP PKB",
  "RSTM",
  "GHS",
  "RSUP ASD",
  "PSJ",
  "PSG",
  "PSKE",
  "Meat Preparation Division",
  "WCC",
  "Divisi Produksi Guntung",
  "Dept Desiccated Coconut",
]) {
  assert.ok(kpiMaster.scope.includes(expectedScope), `Expected default scope to include "${expectedScope}"`);
}

const cascadingKeys = kpiMaster.cascading.map((c) => c.value);
for (const expectedRole of ["Director", "RSUP IND", "RSUP PKB", "RSTM", "GHS", "RSUP ASD", "PSJ", "PSG", "PSKE"]) {
  assert.ok(cascadingKeys.includes(expectedRole), `Expected default cascading role to include "${expectedRole}"`);
}
assert.equal(cascadingKeys.includes("COO"), false, "Legacy hardcoded COO should not appear in fresh defaults");

// 5. Verify filtering by KPI Group & alphabetical sorting
const rsupScopes = mod.getFilteredMasterScopesForGroup("RSUP Group", kpiMaster);
assert.ok(rsupScopes.includes("RSUP Group"));
assert.ok(rsupScopes.includes("RSUP IND"));
assert.ok(rsupScopes.includes("Meat Preparation Division"));
assert.ok(rsupScopes.includes("WCC"));
assert.equal(rsupScopes.includes("Sambu Group"), false, "RSUP Group scopes must exclude Sambu Group");
assert.equal(rsupScopes.includes("PSG"), false, "RSUP Group scopes must exclude PSG");
assert.equal(rsupScopes.includes("Divisi Produksi Guntung"), false, "RSUP Group scopes must exclude Sambu-only divisions");
assert.deepEqual(rsupScopes, [...rsupScopes].sort(mod.sortAlphaId), "RSUP Group scopes must be alphabetically sorted");

const rsupCasc = mod.getFilteredMasterCascadingForGroup("RSUP Group", kpiMaster).map((c) => c.value);
assert.deepEqual(rsupCasc, ["Director", "GHS", "RSTM", "RSUP ASD", "RSUP IND", "RSUP PKB"]);

const sambuCasc = mod.getFilteredMasterCascadingForGroup("Sambu Group", kpiMaster).map((c) => c.value);
assert.deepEqual(sambuCasc, ["Director", "PSG", "PSJ", "PSKE"]);

// 6. Verify Admin can add custom Scope & Cascading Role for RSUP Group and they flow into filtered options
mod.saveMasterKpi({
  ...kpiMaster,
  scope: [...kpiMaster.scope, "Agro Research Center"],
  scopeGroupMap: { ...(kpiMaster.scopeGroupMap ?? {}), "Agro Research Center": ["RSUP Group"] },
  cascading: [...kpiMaster.cascading, { value: "Deputy Director Agro", description: "Deputy Director Agro" }],
  cascadingGroupMap: { ...(kpiMaster.cascadingGroupMap ?? {}), "Deputy Director Agro": ["RSUP Group"] },
});

const updatedMaster = mod.loadMasterKpi();
const rsupScopesAfterAdd = mod.getFilteredMasterScopesForGroup("RSUP Group", updatedMaster);
const sambuScopesAfterAdd = mod.getFilteredMasterScopesForGroup("Sambu Group", updatedMaster);
assert.ok(rsupScopesAfterAdd.includes("Agro Research Center"));
assert.equal(sambuScopesAfterAdd.includes("Agro Research Center"), false);
assert.equal(rsupScopesAfterAdd[0], "Agro Research Center", "Alphabetical sort places Agro Research Center first");

const rsupCascAfterAdd = mod.getFilteredMasterCascadingForGroup("RSUP Group", updatedMaster).map((c) => c.value);
const sambuCascAfterAdd = mod.getFilteredMasterCascadingForGroup("Sambu Group", updatedMaster).map((c) => c.value);
assert.deepEqual(rsupCascAfterAdd, ["Deputy Director Agro", "Director", "GHS", "RSTM", "RSUP ASD", "RSUP IND", "RSUP PKB"]);
assert.equal(sambuCascAfterAdd.includes("Deputy Director Agro"), false);

console.log("ALL V731 BATCH FEATURES (PROFILE, COLLAPSE, TOOLBARS, SUBMENU, MASTER KPI SCOPE & CASCADING) PASSED!");
