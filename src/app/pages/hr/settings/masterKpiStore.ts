// Shared Master KPI store (KPI Variable & KPI Format) — persisted to Supabase (pa_master_catalogs & pa_kv_state)

import {
  mergeKvMapRecord,
  safeGetLocalRaw,
  safeSetLocalJson,
  savePersistedState,
  syncToSupabase,
} from "../../../services/supabaseClient";
import { getMasterCompanyGroups, getMasterCompanyLocations, resolveMasterCompanyUnitName } from "./masterCompanyStore";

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
    "RSUP Group", "RSUP Industry",
    "RMD", "MPD", "WCC",
    "PT RSUP (Industry)", "PT RSUP (Perkebunan)",
    "PT RSTM", "PT GHS", "PT RSUP ASD",
    "PT Pulau Sambu (Jakarta)", "PT Pulau Sambu (Guntung)", "PT Pulau Sambu (Kuala Enok)",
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
    { value: "COO",           description: "COO"           },
    { value: "GM Industry",   description: "GM Industry"   },
    { value: "VGM Industry",  description: "VGM Industry"  },
    { value: "GM Perkebunan", description: "GM Perkebunan" },
    { value: "VGM Perkebunan",description: "VGM Perkebunan"},
    { value: "GM ASD",        description: "GM ASD"        },
    { value: "GM RSTM",       description: "GM RSTM"       },
    { value: "GM GHS",        description: "GM GHS"        },
    { value: "GM PSG",        description: "GM PSG"        },
    { value: "GM PSKE",       description: "GM PSKE"       },
    { value: "VGM PSG",       description: "VGM PSG"       },
    { value: "VGM PSKE",      description: "VGM PSKE"      },
  ],
};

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
  try {
    const dynScopes = [
      ...getMasterCompanyGroups().map((g) => g.name),
      ...getMasterCompanyLocations().map((l) => l.company),
    ];
    const stored = safeGetLocalRaw(KEY);
    if (stored) {
      const parsed = JSON.parse(stored) as Partial<MasterKpiStore>;
      const mergedPerspektif = Array.isArray(parsed.perspektif) && parsed.perspektif.length > 0
        ? parsed.perspektif
        : DEFAULTS.perspektif;
      return {
        scope: Array.isArray(parsed.scope) && parsed.scope.length > 0
          ? Array.from(
              new Set([
                ...parsed.scope.map((s) => (s.trim().toUpperCase() === "ASD" ? "PT RSUP ASD" : s)),
                ...dynScopes,
              ]),
            )
          : Array.from(new Set([...DEFAULTS.scope, ...dynScopes])),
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
        cascading:
          Array.isArray(parsed.cascading) && parsed.cascading.length > 0
            ? parsed.cascading
            : DEFAULTS.cascading,
      };
    }
  } catch { /* ignore */ }
  const dynScopes = [
    ...getMasterCompanyGroups().map((g) => g.name),
    ...getMasterCompanyLocations().map((l) => l.company),
  ];
  return {
    ...DEFAULTS,
    scope: Array.from(new Set([...DEFAULTS.scope, ...dynScopes])),
  };
}

export function saveMasterKpi(data: MasterKpiStore): void {
  savePersistedState(KEY, data, {
    kind: "master-catalog",
    catalogKey: KEY,
    data,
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
