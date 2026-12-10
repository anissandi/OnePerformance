// Shared Master KPI store (KPI Variable & KPI Format) — persisted to Supabase (pa_master_catalogs & pa_kv_state)

import {
  mergeKvMapRecord,
  safeGetLocalRaw,
  safeSetLocalJson,
  savePersistedState,
  syncToSupabase,
} from "../../../services/supabaseClient";
import {
  getMasterCompanyGroups,
  getMasterCompanyLocations,
  loadMasterCompanyCatalog,
  resolveMasterCompanyUnitName,
  resolveMasterGroupNameForUnit,
} from "./masterCompanyStore";
import { isDirectorRoleOrGrouping, loadManagedUsers } from "../../../store/authStore";

const KEY = "master_kpi_data";
export const MASTER_KPI_FORMATS_KEY = "master_kpi_formats_v1";
export const MASTER_KPI_BIZ_HISTORY_KEY = "pa_master_kpi_biz_history_v1";
export const MASTER_KPI_UPDATED_EVENT = "pa-master-kpi-updated";
export const MASTER_KPI_FORMATS_UPDATED_EVENT = "pa-master-kpi-formats-updated";
export const MASTER_KPI_BIZ_HISTORY_UPDATED_EVENT = "pa-master-kpi-biz-history-updated";

export interface MasterCodeDescItem {
  value: string;
  description: string;
}

export interface MasterKpiStore {
  // ── Variabel pada Tab Section (Add New KPI Modal) ──
  section:         string[];
  personalSection: MasterCodeDescItem[];
  sectionBobot:    string[];
  cascadingTypes:  MasterCodeDescItem[];
  // ── Variabel pada Tab Sub Section (Add New KPI Modal) ──
  perspektif:      string[];
  satuan:          string[];
  period:          string[];
  formula:         string[];
  trackingPeriod:  string[];
  scope:           string[];
  bobot:           string[];
  polaritas:       string[];
  cascading:       MasterCodeDescItem[];
  // ── Metadata pemetaan Company Group & versi katalog dinamis ──
  scopeCatalogVersion?: number;
  cascadingCatalogVersion?: number;
  scopeGroupMap?: Record<string, string[]>;
  cascadingGroupMap?: Record<string, string[]>;
  removedDefaultScopes?: string[];
  removedDefaultCascading?: string[];
}

export interface MasterKpiFormatItem {
  id: string;
  no: string;
  section: string;
  perspektif: string;
  kpi: string;
  satuan: string;
  formula: string;
  bobot: string;
  definisi: string;
  source: string;
  baseline2025: string;
  target2026: string;
  polaritas: "Maximize" | "Minimize" | "Stabilize";
  detailFormula: string;
  keterangan: string;
  monthlyTargets?: Record<string, string>;
  colorIndicator?: boolean;
  indicatorMode?: "numeric" | "color" | "ratio";
  ratioType?: "default" | "custom" | "news";
  ratioPositiveLabel?: string;
  ratioNegativeLabel?: string;
  sectionAlphabet?: string;
  sectionBobot?: string;
  sectionLabel?: string;
  scope?: string;
  trackingPeriod?: string;
  coo?: string;
  gmVgmIndustry?: string;
  gmVgmPerkebunan?: string;
  gmAsd?: string;
  gmRstm?: string;
  gmGhs?: string;
  cascading?: string;
  cascadingMap?: Record<string, string>;
}

export interface MasterKpiFormatsStore<T = MasterKpiFormatItem> {
  group: T[];
  unit: T[];
  personal: T[];
  /** Pemetaan KPI (Group) per Nama Group (mis. "RSUP Group", "Sambu Group"). Existing group masuk ke "RSUP Group". */
  groupByName?: Record<string, T[]>;
  /** Pemetaan KPI (Unit) per Nama Unit Usaha (mis. "PT RSUP (Industry)", "PT RSTM"). Existing unit masuk ke "PT RSUP (Industry)". */
  unitByCompany?: Record<string, T[]>;
  sectionCascadeGroup?: Record<string, string>;
  sectionCascadeUnit?: Record<string, string>;
  sectionCascadeGroupByName?: Record<string, Record<string, string>>;
  sectionCascadeUnitByCompany?: Record<string, Record<string, string>>;
}

export interface MasterKpiBusinessHistoryEntry {
  id: string;
  scopeKey: string;
  updatedBy: string;
  source: "Master KPI" | "KPI Setting";
  date: string;
  time: string;
  timestampIso: string;
  sectionUpdate: string;
  perspektifUpdate: string;
  kpiUpdate: string;
  columnUpdate: string;
  valueChange: string;
}

const DEFAULTS: MasterKpiStore = {
  scope: [
    "RSUP Group",
    "Sambu Group",
    "PSJ",
    "PSG",
    "PSKE",
    "RSUP IND",
    "RSUP PKB",
    "RSTM",
    "GHS",
    "RSUP ASD",
  ],
  section: [
    "Kinerja K3L Terintegrasi (SMK3/HSE)", "Finansial", "Produksi",
    "Be Employer of Choices", "Be Partner of Choices", "Regulatory Compliance",
  ],
  personalSection: [
    { value: "A", description: "Objective KPI" },
    { value: "B", description: "Functional KPI" },
  ],
  sectionBobot: [
    "0%", "1%", "2%", "3%", "4%", "5%", "6%", "7%", "8%", "9%",
    "10%", "12%", "15%", "20%", "25%", "30%", "35%", "40%", "45%",
    "50%", "55%", "60%", "65%", "80%", "100%",
  ],
  cascadingTypes: [
    { value: "FC", description: "Full Cascading" },
    { value: "PC", description: "Partial Cascading" },
    { value: "CC", description: "Contributing Cascading" },
  ],
  perspektif:    ["Proses", "Finansial", "Environment, Health & Safety", "Learning & Growth", "Customer"],
  satuan:        ["%", "Temuan", "Hari", "Kasus", "Rp Juta", "Rp Miliar", "Jumlah"],
  period:        ["Hari", "Bulan", "Semester", "Triwulan", "Quarter", "Tahun"],
  formula:       ["Jumlah", "Rata-Rata", "Nilai Akhir"],
  trackingPeriod: ["Bulan", "Triwulan", "Semester", "Quarter", "Tahun"],
  bobot: [
    "0%", "1%", "2%", "3%", "4%",
    "5%", "10%", "15%", "20%", "25%",
    "30%", "35%", "40%", "45%", "50%",
  ],
  polaritas:     ["Maximize", "Minimize", "Stabilize"],
  cascading: [
    { value: "Director", description: "Director" },
    { value: "PSJ",      description: "PSJ"      },
    { value: "PSG",      description: "PSG"      },
    { value: "PSKE",     description: "PSKE"     },
    { value: "RSUP IND", description: "RSUP IND" },
    { value: "RSUP PKB", description: "RSUP PKB" },
    { value: "RSTM",     description: "RSTM"     },
    { value: "GHS",      description: "GHS"      },
    { value: "RSUP ASD", description: "RSUP ASD" },
  ],
  scopeCatalogVersion: 2,
  cascadingCatalogVersion: 2,
};

const LEGACY_V1_HARDCODED_SCOPES = new Set(
  [
    "rsup industry",
    "rmd",
    "mpd",
    "wcc",
    "pt rsup (industry)",
    "pt rsup (perkebunan)",
    "pt rstm",
    "pt ghs",
    "pt rsup asd",
    "asd",
    "pt pulau sambu (jakarta)",
    "pt pulau sambu (guntung)",
    "pt pulau sambu (kuala enok)",
  ].map((s) => s.toLowerCase()),
);

const LEGACY_V1_HARDCODED_CASCADING = new Set(
  [
    "coo",
    "gm industry",
    "vgm industry",
    "gm perkebunan",
    "vgm perkebunan",
    "gm asd",
    "gm rstm",
    "gm ghs",
    "gm psg",
    "gm pske",
    "vgm psg",
    "vgm pske",
  ].map((s) => s.toLowerCase()),
);

function isValidOrgToken(val?: string | null): boolean {
  const s = String(val ?? "").trim();
  if (!s) return false;
  const low = s.toLowerCase();
  return low !== "-" && low !== "—" && low !== "n/a" && low !== "na" && low !== "none";
}

export function sortAlphaId(a: string, b: string): number {
  return a.localeCompare(b, "id", { sensitivity: "base", numeric: true });
}

export interface DynamicMasterScopeCatalog {
  items: string[];
  groupMap: Record<string, string[]>;
  sourceMap: Record<string, "Company Group" | "Abb.Unit" | "Divisi" | "Departement">;
}

/**
 * Membangun daftar default `Scope` secara dinamis dari:
 * 1. `/settings/master/company`: `Company Group` dan `Abb.Unit`
 * 2. User Management (`loadManagedUsers()`): `Divisi` dan `Departement`
 */
export function buildDynamicDefaultScopeCatalog(): DynamicMasterScopeCatalog {
  const canonicalByLower = new Map<string, string>();
  const groupsByLower = new Map<string, Set<string>>();
  const sourceByLower = new Map<string, "Company Group" | "Abb.Unit" | "Divisi" | "Departement">();

  const register = (
    rawLabel: string | undefined | null,
    groupName: string | undefined | null,
    source: "Company Group" | "Abb.Unit" | "Divisi" | "Departement",
  ) => {
    const label = String(rawLabel ?? "").trim();
    if (!isValidOrgToken(label)) return;
    const low = label.toLowerCase();
    if (!canonicalByLower.has(low)) {
      canonicalByLower.set(low, label);
    }
    if (!sourceByLower.has(low)) {
      sourceByLower.set(low, source);
    }
    const grp = String(groupName ?? "").trim();
    if (grp) {
      let set = groupsByLower.get(low);
      if (!set) {
        set = new Set<string>();
        groupsByLower.set(low, set);
      }
      set.add(grp);
    }
  };

  const companyRows = loadMasterCompanyCatalog().rows;
  for (const row of companyRows) {
    if (row.companyGroup) {
      register(row.companyGroup, row.companyGroup, "Company Group");
    }
    if (row.abbUnit) {
      register(row.abbUnit, row.companyGroup, "Abb.Unit");
    }
  }

  const managedUsers = loadManagedUsers();
  for (const u of managedUsers) {
    if (u.status === "Inactive") continue;
    const userGroups = new Set<string>();
    if (u.company) {
      userGroups.add(resolveMasterGroupNameForUnit(u.company));
    }
    for (const mu of u.managedUnits ?? []) {
      if (mu) userGroups.add(resolveMasterGroupNameForUnit(mu));
    }
    if (userGroups.size === 0) {
      const fallbackGrp = getMasterCompanyGroups()[0]?.name;
      if (fallbackGrp) userGroups.add(fallbackGrp);
    }
    for (const grp of userGroups) {
      register(u.division, grp, "Divisi");
      register(u.department, grp, "Departement");
      for (const extraDiv of u.divisionRoleScopes ?? []) {
        register(extraDiv, grp, "Divisi");
      }
      for (const mDiv of u.managedDivisions ?? []) {
        register(mDiv, grp, "Divisi");
      }
      for (const mDept of u.managedDepartments ?? []) {
        register(mDept, grp, "Departement");
      }
    }
  }

  const items = Array.from(canonicalByLower.values()).sort(sortAlphaId);
  const groupMap: Record<string, string[]> = {};
  const sourceMap: Record<string, "Company Group" | "Abb.Unit" | "Divisi" | "Departement"> = {};
  for (const [low, canon] of canonicalByLower.entries()) {
    groupMap[canon] = Array.from(groupsByLower.get(low) ?? []);
    const src = sourceByLower.get(low);
    if (src) sourceMap[canon] = src;
  }
  return { items, groupMap, sourceMap };
}

export interface DynamicMasterCascadingCatalog {
  items: MasterCodeDescItem[];
  groupMap: Record<string, string[]>;
}

/**
 * Membangun daftar default `Cascading Role` secara dinamis dari:
 * 1. `Director` dari role `Director`
 * 2. Unit/bisnis dari `Abb.Unit` di `/settings/master/company`
 */
export function buildDynamicDefaultCascadingCatalog(): DynamicMasterCascadingCatalog {
  const companyRows = loadMasterCompanyCatalog().rows;
  const allGroups = getMasterCompanyGroups().map((g) => g.name).filter(Boolean);
  const canonicalByLower = new Map<string, MasterCodeDescItem>();
  const groupsByLower = new Map<string, Set<string>>();

  const register = (value: string, description: string, groups: string[]) => {
    const v = String(value ?? "").trim();
    if (!v) return;
    const low = v.toLowerCase();
    if (!canonicalByLower.has(low)) {
      canonicalByLower.set(low, { value: v, description: String(description ?? v).trim() || v });
    }
    let set = groupsByLower.get(low);
    if (!set) {
      set = new Set<string>();
      groupsByLower.set(low, set);
    }
    for (const g of groups) {
      if (g) set.add(g);
    }
  };

  // 1. Director dari Role Director (berlaku untuk seluruh Company Group yang memiliki Director / seluruh Group di Master Company)
  const directorUserGroups = new Set<string>(allGroups);
  for (const u of loadManagedUsers()) {
    if (u.status !== "Inactive" && (u.role === "Director" || isDirectorRoleOrGrouping(u)) && u.company) {
      directorUserGroups.add(resolveMasterGroupNameForUnit(u.company));
    }
  }
  register("Director", "Director", directorUserGroups.size > 0 ? Array.from(directorUserGroups) : ["*"]);

  // 2. Unit/bisnis dari Abb.Unit di /settings/master/company
  for (const row of companyRows) {
    const abb = String(row.abbUnit ?? "").trim();
    if (!abb) continue;
    register(abb, abb, row.companyGroup ? [row.companyGroup] : allGroups);
  }

  const items = Array.from(canonicalByLower.values()).sort((a, b) =>
    sortAlphaId(a.description || a.value, b.description || b.value),
  );
  const groupMap: Record<string, string[]> = {};
  for (const [low, item] of canonicalByLower.entries()) {
    groupMap[item.value] = Array.from(groupsByLower.get(low) ?? []);
  }
  return { items, groupMap };
}

function normalizeGroupLookupTarget(rawGroup?: string | null): string {
  const cleaned = String(rawGroup ?? "")
    .trim()
    .replace(/^corporate-/i, "")
    .replace(/^kpi\s+/i, "")
    .trim();
  if (!cleaned) return "";
  return resolveMasterGroupNameForUnit(cleaned);
}

function inferHeuristicGroupsForLabel(label: string): string[] {
  const up = label.trim().toUpperCase();
  if (!up) return ["*"];
  // Cek apakah persis cocok dengan salah satu unit/abbUnit/group di Master Company
  for (const r of loadMasterCompanyCatalog().rows) {
    if (
      r.companyGroup.trim().toUpperCase() === up ||
      r.abbUnit.trim().toUpperCase() === up ||
      r.companyUnit.trim().toUpperCase() === up ||
      (r.aliases ?? []).some((al) => al.trim().toUpperCase() === up)
    ) {
      return [r.companyGroup];
    }
  }
  if (/\b(SAMBU|PSJ|PSG|PSKE)\b/i.test(up)) {
    return [resolveMasterGroupNameForUnit("Sambu Group")];
  }
  if (/\b(RSUP|RSTM|GHS|ASD)\b/i.test(up)) {
    return [resolveMasterGroupNameForUnit("RSUP Group")];
  }
  return ["*"];
}

function findCaseInsensitiveMapGroups(
  map: Record<string, string[]> | undefined,
  key: string,
): string[] | undefined {
  if (!map) return undefined;
  if (Array.isArray(map[key]) && map[key].length > 0) return map[key];
  const low = key.trim().toLowerCase();
  for (const [k, v] of Object.entries(map)) {
    if (k.trim().toLowerCase() === low && Array.isArray(v) && v.length > 0) {
      return v;
    }
  }
  return undefined;
}

/** Mengembalikan daftar `Company Group` tempat suatu item `Scope` terdaftar (`["*"]` = semua group). */
export function resolveScopeItemGroups(scopeValue: string, store?: MasterKpiStore): string[] {
  const eff = store ?? loadMasterKpi();
  const explicit = findCaseInsensitiveMapGroups(eff.scopeGroupMap, scopeValue);
  const dyn = findCaseInsensitiveMapGroups(buildDynamicDefaultScopeCatalog().groupMap, scopeValue);
  const merged = new Set<string>([...(explicit ?? []), ...(dyn ?? [])]);
  if (merged.size > 0) return Array.from(merged);
  return inferHeuristicGroupsForLabel(scopeValue);
}

/** Mengembalikan daftar `Company Group` tempat suatu `Cascading Role` terdaftar (`["*"]` = semua group). */
export function resolveCascadingItemGroups(roleValue: string, store?: MasterKpiStore): string[] {
  const eff = store ?? loadMasterKpi();
  const explicit = findCaseInsensitiveMapGroups(eff.cascadingGroupMap, roleValue);
  const dyn = findCaseInsensitiveMapGroups(buildDynamicDefaultCascadingCatalog().groupMap, roleValue);
  const merged = new Set<string>([...(explicit ?? []), ...(dyn ?? [])]);
  if (merged.size > 0) return Array.from(merged);
  if (roleValue.trim().toLowerCase() === "director") return ["*"];
  return inferHeuristicGroupsForLabel(roleValue);
}

function matchesTargetGroup(itemGroups: string[], targetGroup: string): boolean {
  if (!targetGroup) return true;
  const lowTarget = targetGroup.trim().toLowerCase();
  return itemGroups.some((g) => {
    const t = g.trim();
    if (!t || t === "*") return true;
    return (
      t.toLowerCase() === lowTarget ||
      resolveMasterGroupNameForUnit(t).trim().toLowerCase() === lowTarget
    );
  });
}

/**
 * Mengambil opsi `Scope` yang difilter khusus sesuai `KPI Group` yang sedang dibuat/diedit
 * dan diurutkan secara alfabetis (A–Z).
 */
export function getFilteredMasterScopesForGroup(
  groupName?: string | null,
  store?: MasterKpiStore,
): string[] {
  const eff = store ?? loadMasterKpi();
  const target = normalizeGroupLookupTarget(groupName);
  const dynScopeCat = buildDynamicDefaultScopeCatalog();
  const seen = new Set<string>();
  const out: string[] = [];
  for (const raw of eff.scope ?? []) {
    const val = String(raw ?? "").trim();
    if (!val) continue;
    const low = val.toLowerCase();
    if (seen.has(low)) continue;
    seen.add(low);
    const explicit = findCaseInsensitiveMapGroups(eff.scopeGroupMap, val);
    const dyn = findCaseInsensitiveMapGroups(dynScopeCat.groupMap, val);
    const groups =
      explicit || dyn
        ? Array.from(new Set([...(explicit ?? []), ...(dyn ?? [])]))
        : inferHeuristicGroupsForLabel(val);
    if (matchesTargetGroup(groups, target)) {
      out.push(val);
    }
  }
  return out.sort(sortAlphaId);
}

/**
 * Mengambil opsi `Cascading Role` yang difilter khusus sesuai `KPI Group` yang sedang dibuat/diedit
 * dan diurutkan secara alfabetis (A–Z).
 */
export function getFilteredMasterCascadingForGroup(
  groupName?: string | null,
  store?: MasterKpiStore,
): MasterCodeDescItem[] {
  const eff = store ?? loadMasterKpi();
  const target = normalizeGroupLookupTarget(groupName);
  const dynCascCat = buildDynamicDefaultCascadingCatalog();
  const seen = new Set<string>();
  const out: MasterCodeDescItem[] = [];
  for (const item of eff.cascading ?? []) {
    const val = String(item?.value ?? "").trim();
    if (!val) continue;
    const low = val.toLowerCase();
    if (seen.has(low)) continue;
    seen.add(low);
    const explicit = findCaseInsensitiveMapGroups(eff.cascadingGroupMap, val);
    const dyn = findCaseInsensitiveMapGroups(dynCascCat.groupMap, val);
    const groups =
      explicit || dyn
        ? Array.from(new Set([...(explicit ?? []), ...(dyn ?? [])]))
        : val.toLowerCase() === "director"
        ? ["*"]
        : inferHeuristicGroupsForLabel(val);
    if (matchesTargetGroup(groups, target)) {
      out.push({
        value: val,
        description: String(item.description ?? val).trim() || val,
      });
    }
  }
  return out.sort((a, b) => sortAlphaId(a.description || a.value, b.description || b.value));
}

function normalizeMasterTrackingPeriods(list?: string[]): string[] {
  const canonMap = (raw: string): string => {
    const t = String(raw ?? "").trim();
    if (/^bulan(an)?$/i.test(t)) return "Bulan";
    if (/^triwulan(an)?$/i.test(t)) return "Triwulan";
    if (/^semester(an)?$/i.test(t)) return "Semester";
    if (/^quarter(ly)?$/i.test(t)) return "Quarter";
    if (/^tahun(an)?$/i.test(t)) return "Tahun";
    return t;
  };
  const base: string[] = [...DEFAULTS.trackingPeriod];
  if (Array.isArray(list)) {
    for (const item of list) {
      const norm = canonMap(item);
      if (norm && !base.some((b) => b.toLowerCase() === norm.toLowerCase())) {
        base.push(norm);
      }
    }
  }
  return base;
}

export function loadMasterKpi(): MasterKpiStore {
  const dynScopeCat = buildDynamicDefaultScopeCatalog();
  const dynCascCat = buildDynamicDefaultCascadingCatalog();
  try {
    const stored = safeGetLocalRaw(KEY);
    if (stored) {
      const parsed = JSON.parse(stored) as Partial<MasterKpiStore>;
      const mergedPerspektif = Array.isArray(parsed.perspektif) && parsed.perspektif.length > 0
        ? parsed.perspektif
        : DEFAULTS.perspektif;

      // 1) Merge dynamic default Scopes + custom Admin Scopes (migrasi mulus dari v1)
      const isScopeV2 = parsed.scopeCatalogVersion === 2;
      const removedScopesLower = new Set(
        (parsed.removedDefaultScopes ?? []).map((s) => String(s ?? "").trim().toLowerCase()).filter(Boolean),
      );
      const scopeByLower = new Map<string, string>();
      for (const defScope of dynScopeCat.items) {
        const low = defScope.toLowerCase();
        if (!removedScopesLower.has(low)) {
          scopeByLower.set(low, defScope);
        }
      }
      if (Array.isArray(parsed.scope)) {
        for (const rawS of parsed.scope) {
          const cleanS = String(rawS ?? "").trim();
          if (!cleanS) continue;
          const low = cleanS.toLowerCase();
          if (!isScopeV2 && LEGACY_V1_HARDCODED_SCOPES.has(low) && !scopeByLower.has(low)) {
            continue;
          }
          if (!scopeByLower.has(low)) {
            scopeByLower.set(low, cleanS);
          }
        }
      }
      const mergedScopes = Array.from(scopeByLower.values()).sort(sortAlphaId);
      const mergedScopeGroupMap: Record<string, string[]> = {
        ...dynScopeCat.groupMap,
        ...(parsed.scopeGroupMap ?? {}),
      };

      // 2) Merge dynamic default Cascading Roles (Director + Abb.Unit) + custom Admin Cascading Roles
      const isCascV2 = parsed.cascadingCatalogVersion === 2;
      const removedCascLower = new Set(
        (parsed.removedDefaultCascading ?? []).map((s) => String(s ?? "").trim().toLowerCase()).filter(Boolean),
      );
      const cascByLower = new Map<string, MasterCodeDescItem>();
      for (const defCasc of dynCascCat.items) {
        const low = defCasc.value.toLowerCase();
        if (!removedCascLower.has(low)) {
          cascByLower.set(low, defCasc);
        }
      }
      if (Array.isArray(parsed.cascading)) {
        for (const item of parsed.cascading) {
          const cleanVal = String(item?.value ?? "").trim();
          if (!cleanVal) continue;
          const low = cleanVal.toLowerCase();
          if (!isCascV2 && LEGACY_V1_HARDCODED_CASCADING.has(low) && !cascByLower.has(low)) {
            continue;
          }
          if (!cascByLower.has(low)) {
            cascByLower.set(low, {
              value: cleanVal,
              description: String(item?.description ?? cleanVal).trim() || cleanVal,
            });
          } else if (isCascV2 && item?.description) {
            cascByLower.set(low, {
              value: cleanVal,
              description: String(item.description).trim() || cleanVal,
            });
          }
        }
      }
      const mergedCascading = Array.from(cascByLower.values()).sort((a, b) =>
        sortAlphaId(a.description || a.value, b.description || b.value),
      );
      const mergedCascadingGroupMap: Record<string, string[]> = {
        ...dynCascCat.groupMap,
        ...(parsed.cascadingGroupMap ?? {}),
      };

      return {
        scope: mergedScopes,
        section: Array.isArray(parsed.section) && parsed.section.length > 0 ? parsed.section : DEFAULTS.section,
        personalSection:
          Array.isArray(parsed.personalSection) && parsed.personalSection.length > 0
            ? parsed.personalSection
            : DEFAULTS.personalSection,
        sectionBobot:
          Array.isArray(parsed.sectionBobot) && parsed.sectionBobot.length > 0
            ? parsed.sectionBobot
            : DEFAULTS.sectionBobot,
        cascadingTypes:
          Array.isArray(parsed.cascadingTypes) && parsed.cascadingTypes.length > 0
            ? parsed.cascadingTypes
            : DEFAULTS.cascadingTypes,
        perspektif: mergedPerspektif,
        satuan: Array.isArray(parsed.satuan) && parsed.satuan.length > 0 ? parsed.satuan : DEFAULTS.satuan,
        period: Array.isArray(parsed.period) && parsed.period.length > 0 ? parsed.period : DEFAULTS.period,
        formula: Array.isArray(parsed.formula) && parsed.formula.length > 0 ? parsed.formula : DEFAULTS.formula,
        trackingPeriod: normalizeMasterTrackingPeriods(parsed.trackingPeriod),
        bobot: Array.isArray(parsed.bobot) && parsed.bobot.length > 0 ? parsed.bobot : DEFAULTS.bobot,
        polaritas:
          Array.isArray(parsed.polaritas) && parsed.polaritas.length > 0
            ? parsed.polaritas
            : DEFAULTS.polaritas,
        cascading: mergedCascading,
        scopeCatalogVersion: 2,
        cascadingCatalogVersion: 2,
        scopeGroupMap: mergedScopeGroupMap,
        cascadingGroupMap: mergedCascadingGroupMap,
        removedDefaultScopes: Array.from(removedScopesLower),
        removedDefaultCascading: Array.from(removedCascLower),
      };
    }
  } catch { /* ignore */ }
  return {
    ...DEFAULTS,
    scope: dynScopeCat.items,
    cascading: dynCascCat.items,
    scopeCatalogVersion: 2,
    cascadingCatalogVersion: 2,
    scopeGroupMap: dynScopeCat.groupMap,
    cascadingGroupMap: dynCascCat.groupMap,
    removedDefaultScopes: [],
    removedDefaultCascading: [],
  };
}

export function saveMasterKpi(data: MasterKpiStore): void {
  const normalized: MasterKpiStore = {
    ...data,
    scopeCatalogVersion: 2,
    cascadingCatalogVersion: 2,
  };
  savePersistedState(KEY, normalized, {
    kind: "master-catalog",
    catalogKey: KEY,
    data: normalized,
    audit: {
      action: "Update",
      module: "HR Settings",
      subModule: "Master KPI (KPI Variable)",
      description: "Updated Master KPI Variable configuration",
    },
  });
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(MASTER_KPI_UPDATED_EVENT));
  }
}

export function loadMasterKpiFormats<T = MasterKpiFormatItem>(
  fallback: MasterKpiFormatsStore<T>,
): MasterKpiFormatsStore<T> {
  try {
    const raw = safeGetLocalRaw(MASTER_KPI_FORMATS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<MasterKpiFormatsStore<T>>;
      const resolvedGroup =
        Array.isArray(parsed.group) && parsed.group.length > 0 ? parsed.group : fallback.group;
      const resolvedUnit =
        Array.isArray(parsed.unit) && parsed.unit.length > 0 ? parsed.unit : fallback.unit;
      const rawGroupByName =
        parsed.groupByName && typeof parsed.groupByName === "object" ? parsed.groupByName : {};
      const rawUnitByCompany =
        parsed.unitByCompany && typeof parsed.unitByCompany === "object" ? parsed.unitByCompany : {};
      const normUnitByCompany: Record<string, T[]> = {};
      for (const [k, arr] of Object.entries(rawUnitByCompany)) {
        if (Array.isArray(arr)) {
          normUnitByCompany[resolveMasterCompanyUnitName(k) || k] = arr;
        }
      }
      const groupByName: Record<string, T[]> = {
        ...(fallback.groupByName ?? {}),
        ...rawGroupByName,
      };
      if (!Array.isArray(groupByName["RSUP Group"])) {
        groupByName["RSUP Group"] = resolvedGroup;
      }
      const unitByCompany: Record<string, T[]> = {
        ...(fallback.unitByCompany ?? {}),
        ...normUnitByCompany,
      };
      if (!Array.isArray(unitByCompany["PT RSUP (Industry)"])) {
        unitByCompany["PT RSUP (Industry)"] = resolvedUnit;
      }
      return {
        group: groupByName["RSUP Group"] ?? resolvedGroup,
        unit: unitByCompany["PT RSUP (Industry)"] ?? resolvedUnit,
        personal: Array.isArray(parsed.personal) && parsed.personal.length > 0 ? parsed.personal : fallback.personal,
        groupByName,
        unitByCompany,
        sectionCascadeGroup: parsed.sectionCascadeGroup ?? fallback.sectionCascadeGroup ?? {},
        sectionCascadeUnit: parsed.sectionCascadeUnit ?? fallback.sectionCascadeUnit ?? {},
        sectionCascadeGroupByName: {
          "RSUP Group": parsed.sectionCascadeGroup ?? fallback.sectionCascadeGroup ?? {},
          ...(parsed.sectionCascadeGroupByName ?? fallback.sectionCascadeGroupByName ?? {}),
        },
        sectionCascadeUnitByCompany: {
          "PT RSUP (Industry)": parsed.sectionCascadeUnit ?? fallback.sectionCascadeUnit ?? {},
          ...(parsed.sectionCascadeUnitByCompany ?? fallback.sectionCascadeUnitByCompany ?? {}),
        },
      };
    }
  } catch {
    // ignore
  }
  return {
    ...fallback,
    groupByName: {
      "RSUP Group": fallback.group,
      ...(fallback.groupByName ?? {}),
    },
    unitByCompany: {
      "PT RSUP (Industry)": fallback.unit,
      ...(fallback.unitByCompany ?? {}),
    },
    sectionCascadeGroupByName: {
      "RSUP Group": fallback.sectionCascadeGroup ?? {},
      ...(fallback.sectionCascadeGroupByName ?? {}),
    },
    sectionCascadeUnitByCompany: {
      "PT RSUP (Industry)": fallback.sectionCascadeUnit ?? {},
      ...(fallback.sectionCascadeUnitByCompany ?? {}),
    },
  };
}

export function saveMasterKpiFormats<T = MasterKpiFormatItem>(
  formats: MasterKpiFormatsStore<T>,
  changedLabel = "KPI Format",
): void {
  const normalized: MasterKpiFormatsStore<T> = {
    ...formats,
    group: formats.groupByName?.["RSUP Group"] ?? formats.group,
    unit: formats.unitByCompany?.["PT RSUP (Industry)"] ?? formats.unit,
  };
  savePersistedState(MASTER_KPI_FORMATS_KEY, normalized, {
    kind: "master-catalog",
    catalogKey: MASTER_KPI_FORMATS_KEY,
    data: normalized,
    audit: {
      action: "Update",
      module: "HR Settings",
      subModule: `Master KPI (${changedLabel})`,
      description: `Updated Master KPI Format template (${changedLabel})`,
    },
  });
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(MASTER_KPI_FORMATS_UPDATED_EVENT));
  }
}

/**
 * Membaca item KPI Business kanonik untuk suatu scope (`corporate-<Group>` atau `unit-<Unit Usaha>`),
 * menggabungkan dua arah antara `pa_kpi_business_by_scope_v1` (data user) dan `master_kpi_formats_v1` (Master KPI).
 */
export function resolveSyncedBusinessKpiItems<T = MasterKpiFormatItem>(
  scopeKey: string,
  fallbackFormats: MasterKpiFormatsStore<T>,
): T[] {
  const cleanKey = String(scopeKey ?? "").trim();
  const formats = loadMasterKpiFormats<T>(fallbackFormats);
  try {
    const rawBiz = safeGetLocalRaw("pa_kpi_business_by_scope_v1");
    if (rawBiz) {
      const map = JSON.parse(rawBiz) as Record<string, T[]>;
      if (Object.prototype.hasOwnProperty.call(map, cleanKey) && Array.isArray(map[cleanKey])) {
        return map[cleanKey];
      }
      if (cleanKey === "unit-PT RSUP ASD" && Array.isArray(map["unit-ASD"])) {
        return map["unit-ASD"];
      }
    }
  } catch {
    // ignore
  }
  if (cleanKey.startsWith("corporate-")) {
    const grp = cleanKey.slice("corporate-".length);
    if (formats.groupByName && Object.prototype.hasOwnProperty.call(formats.groupByName, grp)) {
      return formats.groupByName[grp] ?? [];
    }
    return grp === "RSUP Group" ? formats.group : [];
  }
  if (cleanKey.startsWith("unit-")) {
    const unit = resolveMasterCompanyUnitName(cleanKey.slice("unit-".length)) || cleanKey.slice("unit-".length);
    if (formats.unitByCompany && Object.prototype.hasOwnProperty.call(formats.unitByCompany, unit)) {
      return formats.unitByCompany[unit] ?? [];
    }
    return unit === "PT RSUP (Industry)" ? formats.unit : [];
  }
  return [];
}

function formatDateAndTimeNow(): { date: string; time: string; iso: string } {
  const d = new Date();
  const dd = String(d.getDate()).padStart(2, "0");
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const yyyy = d.getFullYear();
  const hh = String(d.getHours()).padStart(2, "0");
  const min = String(d.getMinutes()).padStart(2, "0");
  const ss = String(d.getSeconds()).padStart(2, "0");
  return {
    date: `${dd}/${mm}/${yyyy}`,
    time: `${hh}:${min}:${ss}`,
    iso: d.toISOString(),
  };
}

const DEFAULT_SECTION_TITLES: Record<string, string> = {
  A: "Kinerja K3L Terintegrasi (SMK3/HSE)",
  B: "Finansial",
  C: "Produksi",
  D: "Be Employer of Choices",
  E: "Be Partner of Choices",
  F: "Regulatory Compliance",
};

function describeSection(item: Partial<MasterKpiFormatItem>): string {
  const code = String(item.section || "A").trim().toUpperCase();
  const lbl = String(item.sectionLabel || DEFAULT_SECTION_TITLES[code] || code).trim();
  return lbl && lbl !== code ? `${code}. ${lbl}` : code;
}

function describeKpi(item: Partial<MasterKpiFormatItem>): string {
  const no = String(item.no ?? "").trim();
  const title = String(item.kpi ?? "").trim().split("\n")[0] || "—";
  return no ? `${no}. ${title}` : title;
}

function formatVal(v: unknown): string {
  if (v === null || v === undefined) return "—";
  const s = String(v).trim();
  return s ? s : "—";
}

function summarizeCascading(item: Record<string, unknown>): string {
  const parts: string[] = [];
  const map = item.cascadingMap as Record<string, string> | undefined;
  if (map && typeof map === "object") {
    for (const [k, v] of Object.entries(map)) {
      if (v) parts.push(`${k}: ${v}`);
    }
  } else {
    const legacyKeys: Array<[string, string]> = [
      ["coo", "COO"],
      ["gmVgmIndustry", "GM Industry"],
      ["gmVgmPerkebunan", "GM Perkebunan"],
      ["gmAsd", "GM ASD"],
      ["gmRstm", "GM RSTM"],
      ["gmGhs", "GM GHS"],
    ];
    for (const [field, label] of legacyKeys) {
      const val = String(item[field] ?? "").trim();
      if (val) parts.push(`${label}: ${val}`);
    }
  }
  return parts.length > 0 ? parts.join(", ") : "—";
}

/** Menghitung detail perubahan per kolom antara `prevItems` dan `nextItems` untuk tabel History Update di Master KPI Business. */
export function computeMasterKpiBusinessHistoryDiffs<T extends Partial<MasterKpiFormatItem>>(
  scopeKey: string,
  prevItems: T[],
  nextItems: T[],
  updatedBy: string,
  source: "Master KPI" | "KPI Setting",
): MasterKpiBusinessHistoryEntry[] {
  const { date, time, iso } = formatDateAndTimeNow();
  const entries: MasterKpiBusinessHistoryEntry[] = [];
  const makeId = () => `mkbh-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

  const prevById = new Map<string, T>();
  prevItems.forEach((it, idx) => {
    const key = String(it.id || `${it.section || "A"}::${it.no || idx}::${it.kpi || ""}`);
    prevById.set(key, it);
  });
  const nextById = new Map<string, T>();
  nextItems.forEach((it, idx) => {
    const key = String(it.id || `${it.section || "A"}::${it.no || idx}::${it.kpi || ""}`);
    nextById.set(key, it);
  });

  // 1) Baris KPI yang dihapus
  for (const [idKey, oldIt] of prevById.entries()) {
    if (!nextById.has(idKey)) {
      entries.push({
        id: makeId(),
        scopeKey,
        updatedBy,
        source,
        date,
        time,
        timestampIso: iso,
        sectionUpdate: describeSection(oldIt),
        perspektifUpdate: formatVal(oldIt.perspektif),
        kpiUpdate: describeKpi(oldIt),
        columnUpdate: "Hapus KPI",
        valueChange: `${describeKpi(oldIt)} (Bobot ${formatVal(oldIt.bobot)}, Target ${formatVal(oldIt.target2026)}) → Dihapus`,
      });
    }
  }

  // 2) Baris KPI baru & kolom yang diubah
  const scalarFields: Array<{ key: keyof MasterKpiFormatItem; label: string }> = [
    { key: "no", label: "No" },
    { key: "section", label: "Kode Section" },
    { key: "sectionLabel", label: "Nama Section" },
    { key: "sectionBobot", label: "Bobot Section" },
    { key: "perspektif", label: "Perspektif" },
    { key: "kpi", label: "KPI" },
    { key: "satuan", label: "Satuan" },
    { key: "formula", label: "Formula Setahun" },
    { key: "scope", label: "Scope" },
    { key: "bobot", label: "Bobot" },
    { key: "definisi", label: "Definisi" },
    { key: "source", label: "Source" },
    { key: "baseline2025", label: "Baseline" },
    { key: "target2026", label: "Target" },
    { key: "polaritas", label: "Polaritas" },
    { key: "detailFormula", label: "Detail Formula" },
    { key: "keterangan", label: "Keterangan" },
    { key: "trackingPeriod", label: "Periode Tracking" },
    { key: "indicatorMode", label: "Mode Indikator" },
  ];

  for (const [idKey, newIt] of nextById.entries()) {
    const oldIt = prevById.get(idKey);
    if (!oldIt) {
      entries.push({
        id: makeId(),
        scopeKey,
        updatedBy,
        source,
        date,
        time,
        timestampIso: iso,
        sectionUpdate: describeSection(newIt),
        perspektifUpdate: formatVal(newIt.perspektif),
        kpiUpdate: describeKpi(newIt),
        columnUpdate: "Tambah KPI Baru",
        valueChange: `— → ${describeKpi(newIt)} (Bobot ${formatVal(newIt.bobot)}, Target ${formatVal(newIt.target2026)})`,
      });
      continue;
    }

    for (const f of scalarFields) {
      const beforeStr = formatVal((oldIt as Record<string, unknown>)[f.key]);
      const afterStr = formatVal((newIt as Record<string, unknown>)[f.key]);
      if (beforeStr !== afterStr) {
        // Skip noise when optional metadata simply goes undefined -> same default
        if (f.key === "sectionLabel" && describeSection(oldIt) === describeSection(newIt)) continue;
        entries.push({
          id: makeId(),
          scopeKey,
          updatedBy,
          source,
          date,
          time,
          timestampIso: iso,
          sectionUpdate: describeSection(newIt),
          perspektifUpdate: formatVal(newIt.perspektif),
          kpiUpdate: describeKpi(newIt),
          columnUpdate: f.label,
          valueChange: `${beforeStr} → ${afterStr}`,
        });
      }
    }

    // Monthly Targets diff
    const oldMt = (oldIt.monthlyTargets ?? {}) as Record<string, string>;
    const newMt = (newIt.monthlyTargets ?? {}) as Record<string, string>;
    const allMtKeys = Array.from(new Set([...Object.keys(oldMt), ...Object.keys(newMt)]));
    const changedMonths: string[] = [];
    for (const mk of allMtKeys) {
      const ov = formatVal(oldMt[mk]);
      const nv = formatVal(newMt[mk]);
      if (ov !== nv) {
        changedMonths.push(`${mk}: ${ov} → ${nv}`);
      }
    }
    if (changedMonths.length > 0) {
      entries.push({
        id: makeId(),
        scopeKey,
        updatedBy,
        source,
        date,
        time,
        timestampIso: iso,
        sectionUpdate: describeSection(newIt),
        perspektifUpdate: formatVal(newIt.perspektif),
        kpiUpdate: describeKpi(newIt),
        columnUpdate: "Monthly Target",
        valueChange: changedMonths.join("; "),
      });
    }

    // Blocked Months (Inactive) diff
    const oldBm = Array.isArray((oldIt as Record<string, unknown>).blockedMonths)
      ? [...((oldIt as Record<string, unknown>).blockedMonths as number[])].sort((a, b) => a - b).join(",")
      : "";
    const newBm = Array.isArray((newIt as Record<string, unknown>).blockedMonths)
      ? [...((newIt as Record<string, unknown>).blockedMonths as number[])].sort((a, b) => a - b).join(",")
      : "";
    if (oldBm !== newBm) {
      const mNames = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
      const fmtBm = (csv: string) =>
        csv
          ? csv
              .split(",")
              .map((n) => mNames[Number(n)] || n)
              .join(", ")
          : "Tidak ada";
      entries.push({
        id: makeId(),
        scopeKey,
        updatedBy,
        source,
        date,
        time,
        timestampIso: iso,
        sectionUpdate: describeSection(newIt),
        perspektifUpdate: formatVal(newIt.perspektif),
        kpiUpdate: describeKpi(newIt),
        columnUpdate: "Bulan Inactive",
        valueChange: `${fmtBm(oldBm)} → ${fmtBm(newBm)}`,
      });
    }

    // Cascading diff
    const oldCasc = summarizeCascading(oldIt as Record<string, unknown>);
    const newCasc = summarizeCascading(newIt as Record<string, unknown>);
    if (oldCasc !== newCasc) {
      entries.push({
        id: makeId(),
        scopeKey,
        updatedBy,
        source,
        date,
        time,
        timestampIso: iso,
        sectionUpdate: describeSection(newIt),
        perspektifUpdate: formatVal(newIt.perspektif),
        kpiUpdate: describeKpi(newIt),
        columnUpdate: "Cascading",
        valueChange: `${oldCasc} → ${newCasc}`,
      });
    }
  }

  return entries;
}

export function loadMasterKpiBusinessHistory(scopeKey?: string): MasterKpiBusinessHistoryEntry[] {
  try {
    const raw = safeGetLocalRaw(MASTER_KPI_BIZ_HISTORY_KEY);
    if (!raw) return [];
    const map = JSON.parse(raw) as Record<string, MasterKpiBusinessHistoryEntry[]>;
    if (!map || typeof map !== "object") return [];
    if (scopeKey) {
      return Array.isArray(map[scopeKey]) ? map[scopeKey] : [];
    }
    return Object.values(map)
      .flat()
      .sort((a, b) => String(b.timestampIso || "").localeCompare(String(a.timestampIso || "")));
  } catch {
    return [];
  }
}

export function appendMasterKpiBusinessHistory(
  scopeKey: string,
  newEntries: MasterKpiBusinessHistoryEntry[],
): void {
  if (!scopeKey || newEntries.length === 0) return;
  try {
    const raw = safeGetLocalRaw(MASTER_KPI_BIZ_HISTORY_KEY);
    const map: Record<string, MasterKpiBusinessHistoryEntry[]> = raw ? (JSON.parse(raw) ?? {}) : {};
    const existing = Array.isArray(map[scopeKey]) ? map[scopeKey] : [];
    const nextForScope = [...newEntries, ...existing].slice(0, 500);
    const nextAll = { ...map, [scopeKey]: nextForScope };
    safeSetLocalJson(MASTER_KPI_BIZ_HISTORY_KEY, nextAll);
    void syncToSupabase({
      kind: "master-kpi-biz-history",
      scopeKey,
      entries: newEntries,
    });
    if (typeof window !== "undefined") {
      window.dispatchEvent(new Event(MASTER_KPI_BIZ_HISTORY_UPDATED_EVENT));
    }
  } catch {
    // ignore
  }
}

let _isSyncingBizScope = false;

/**
 * Menyinkronkan perubahan KPI Business (`corporate-<Group>` atau `unit-<Unit Usaha>`) secara dua arah
 * antara **Master KPI** (`master_kpi_formats_v1`) dan **KPI Setting User** (`pa_kpi_business_by_scope_v1` + tabel `pa_kpi_business`),
 * sekaligus mencatat detail perubahan per kolom ke **History Update** di Master KPI Business.
 */
export function syncBidirectionalBusinessKpiScope<T extends Partial<MasterKpiFormatItem>>(params: {
  scopeKey: string;
  nextItems: T[];
  fallbackFormats: MasterKpiFormatsStore<T>;
  actorId: string;
  actorLabel: string;
  source: "Master KPI" | "KPI Setting";
  explicitStatus?: string;
}): void {
  const { scopeKey, nextItems, fallbackFormats, actorId, actorLabel, source, explicitStatus } = params;
  const cleanKey = String(scopeKey ?? "").trim();
  if (!cleanKey || _isSyncingBizScope) return;
  _isSyncingBizScope = true;
  try {
    const prevItems = resolveSyncedBusinessKpiItems<T>(cleanKey, fallbackFormats);
    const diffs = computeMasterKpiBusinessHistoryDiffs<T>(cleanKey, prevItems, nextItems, actorLabel, source);
    if (diffs.length > 0) {
      appendMasterKpiBusinessHistory(cleanKey, diffs);
    }

    // 1. Update pa_kpi_business_by_scope_v1 & tabel SQL pa_kpi_business (mempertahankan status approval yang sedang berjalan)
    try {
      const rawBiz = safeGetLocalRaw("pa_kpi_business_by_scope_v1");
      const bizMap = rawBiz ? (JSON.parse(rawBiz) as Record<string, T[]>) : {};
      bizMap[cleanKey] = nextItems;
      safeSetLocalJson("pa_kpi_business_by_scope_v1", bizMap);
    } catch {
      // ignore
    }
    void mergeKvMapRecord("pa_kpi_business_by_scope_v1", cleanKey, nextItems, actorId);

    let effectiveStatus = explicitStatus || "Draft";
    if (!explicitStatus) {
      try {
        const stRaw = safeGetLocalRaw("pa_kpi_business_status_v1");
        const stMap = stRaw ? (JSON.parse(stRaw) as Record<string, Record<string, unknown>>) : {};
        const curSt = stMap[cleanKey];
        if (curSt?.approved) effectiveStatus = "Validated";
        else if (curSt?.stage === "revision") effectiveStatus = "Revision";
        else if (curSt?.ap2Approved || curSt?.directorApproved) effectiveStatus = "Approved by Approver";
        else if (curSt?.ap1Approved) effectiveStatus = "Approved by AP1";
        else if (curSt?.checked) effectiveStatus = "Checked by Checker";
        else if (curSt?.submitted) effectiveStatus = "Submitted";
      } catch {
        // ignore
      }
    }

    void syncToSupabase({
      kind: "kpi-business",
      id: cleanKey,
      period: "2026",
      items: nextItems,
      status: effectiveStatus,
      actorId,
      audit: {
        userId: actorId,
        userName: actorLabel,
        action: explicitStatus === "Submitted" ? "Create" : "Update",
        module: source === "Master KPI" ? "Master KPI Business" : "KPI Business",
        subModule: cleanKey,
        description: `${source} synced ${nextItems.length} KPI Business items (${cleanKey}) by ${actorLabel}`,
      },
    });

    // 2. Update master_kpi_formats_v1 agar Master KPI & User KPI Setting selalu identik
    const curFormats = loadMasterKpiFormats<T>(fallbackFormats);
    const nextFormats: MasterKpiFormatsStore<T> = {
      ...curFormats,
      groupByName: { ...(curFormats.groupByName ?? {}) },
      unitByCompany: { ...(curFormats.unitByCompany ?? {}) },
    };
    if (cleanKey.startsWith("corporate-")) {
      const grp = cleanKey.slice("corporate-".length);
      nextFormats.groupByName![grp] = nextItems;
      if (grp === "RSUP Group") {
        nextFormats.group = nextItems;
      }
    } else if (cleanKey.startsWith("unit-")) {
      const unit = resolveMasterCompanyUnitName(cleanKey.slice("unit-".length)) || cleanKey.slice("unit-".length);
      nextFormats.unitByCompany![unit] = nextItems;
      if (unit === "PT RSUP (Industry)") {
        nextFormats.unit = nextItems;
      }
    }
    savePersistedState(MASTER_KPI_FORMATS_KEY, nextFormats, {
      kind: "master-catalog",
      catalogKey: MASTER_KPI_FORMATS_KEY,
      data: nextFormats,
    });

    if (typeof window !== "undefined") {
      window.dispatchEvent(new Event(MASTER_KPI_FORMATS_UPDATED_EVENT));
      window.dispatchEvent(new Event("appraisal-updated"));
    }
  } finally {
    _isSyncingBizScope = false;
  }
}

export { DEFAULTS as MASTER_KPI_DEFAULTS };
