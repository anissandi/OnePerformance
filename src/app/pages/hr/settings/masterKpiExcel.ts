import * as XLSX from "xlsx";
import { EXCEL_THEME, exportMultiSheetStyledXLSX, inferSystemCellStyle, type StyledExcelCell, type StyledExcelMerge } from "../../../utils/excelUtils";
import { CORP_SECTION_META, CUSTOM_SECTION_BG_PALETTE, MONTHS_LIST, formatPctNum, resolveEffectiveSectionBobotNum, resolveKpiSectionLabel, type KPISetting } from "../../supervisor/setting/KPISetting";
import { isKnownKpiColorBandValue, isMonthBlockedForKpi, parseFlexibleKpiNumber, parseKpiRatioParts, parseStabilizeRange } from "../../../utils/kpiNumberAndPeriod";
import { validateNewsRatioInput } from "../../../utils/kpiNewsRatio";
import type { MasterKpiStore } from "./masterKpiStore";

export type BusinessKind = "kpi-group" | "kpi-unit";
type Field = keyof KPISetting | "FC" | "PC" | "CC" | `month:${string}`;
type Column = { label: string; field: Field; width: number };
type ExcelVersion = "v1" | "v2";
const COLUMNS: Column[] = [
  { label: "No", field: "no", width: 11 }, { label: "Perspektif", field: "perspektif", width: 18 },
  { label: "KPI", field: "kpi", width: 38 }, { label: "Satuan", field: "satuan", width: 18 },
  { label: "Formula Setahun", field: "formula", width: 18 }, { label: "Scope", field: "scope", width: 25 },
  { label: "Bobot", field: "bobot", width: 12 }, { label: "Definisi", field: "definisi", width: 36 },
  { label: "Source", field: "source", width: 25 }, { label: "Baseline 2025", field: "baseline2025", width: 17 },
  { label: "Target 2026", field: "target2026", width: 17 }, { label: "Polaritas", field: "polaritas", width: 14 },
  { label: "Detail Formula", field: "detailFormula", width: 36 }, { label: "Keterangan", field: "keterangan", width: 28 },
  { label: "Periode Tracking", field: "trackingPeriod", width: 18 },
  { label: "FC", field: "FC", width: 24 }, { label: "PC", field: "PC", width: 24 }, { label: "CC", field: "CC", width: 24 },
];
const ROLE_FIELDS: Array<[keyof KPISetting, string]> = [["coo", "COO"], ["gmVgmIndustry", "GM Industry"], ["gmVgmPerkebunan", "GM Perkebunan"], ["gmAsd", "GM ASD"], ["gmRstm", "GM RSTM"], ["gmGhs", "GM GHS"]];
const columns = (kind: BusinessKind, version: ExcelVersion = "v2"): Column[] => {
  const base = COLUMNS.filter((c) => kind === "kpi-group" || !["scope", "FC", "PC", "CC"].includes(c.field));
  if (version === "v1") return base;
  const baselineIndex = base.findIndex((c) => c.field === "baseline2025");
  return [...base.slice(0, baselineIndex + 1), ...MONTHS_LIST.map((month): Column => ({ label: month, field: `month:${month}`, width: 15 })), ...base.slice(baselineIndex + 1)];
};
const ordered = (items: KPISetting[]) => Array.from(new Set(items.map((i) => i.section))).sort().flatMap((sec) => items.filter((i) => i.section === sec));
const fingerprint = (item: KPISetting) => JSON.stringify(item);
function cellValue(item: KPISetting, field: Field): string {
  if (field.startsWith("month:")) {
    const month = field.slice("month:".length);
    const targets = item.monthlyTargets ?? {};
    const keys = Object.keys(targets);
    const key = keys.find((k) => k.trim().toLowerCase() === month.toLowerCase() && String(targets[k] ?? "").trim())
      ?? keys.find((k) => k.trim().toLowerCase() === month.split("-")[0].toLowerCase() && String(targets[k] ?? "").trim());
    return key ? String(targets[key] ?? "") : "";
  }
  if (field === "FC" || field === "PC" || field === "CC") {
    if (item.cascadingMap && Object.values(item.cascadingMap).some(Boolean)) return Object.entries(item.cascadingMap).filter(([, code]) => code === field).map(([name]) => name).join(", ");
    return ROLE_FIELDS.filter(([key]) => item[key] === field).map(([, name]) => name).join(", ");
  }
  return String(item[field as keyof KPISetting] ?? "");
}
const banner = (item: KPISetting, items: KPISetting[]) => {
  const weight = resolveEffectiveSectionBobotNum(items, item.section, true);
  const filled = items.filter((entry) => entry.section === item.section).reduce((sum, entry) => sum + (parseFloat(String(entry.bobot).replace("%", "")) || 0), 0);
  return `${item.section}. ${resolveKpiSectionLabel(item)} — Bobot ${formatPctNum(weight)}% (Terisi ${formatPctNum(filled)}%)`;
};
export type ExcelDraftRow = { id: string; original: KPISetting; values: string[]; originalValues: string[]; excelRow: number };
export type ExcelDraft = { kind: BusinessKind; scope: string; version: ExcelVersion; rows: ExcelDraftRow[] };

export function buildBusinessKpiExcelSheets(kind: BusinessKind, scope: string, items: KPISetting[], version: ExcelVersion = "v2") {
  const cols = columns(kind, version), data = ordered(items);
  const group = kind === "kpi-group", baseCount = group ? cols.length - 3 : cols.length;
  const header = { bg: EXCEL_THEME.headerNavyBg, fg: "FFFFFF", bold: true, align: "center" as const, borderColor: "334155" };
  const rows: StyledExcelCell[][] = [cols.map((c, i) => ({ value: i < baseCount ? c.label : i === baseCount ? "CASCADING" : "", style: c.field.startsWith("month:") ? { ...header, bg: "294779" } : header })), cols.map((c, i) => ({ value: i < baseCount ? "" : c.label, style: { ...header, bg: "243860" } }))];
  const merges: StyledExcelMerge[] = cols.slice(0, baseCount).map((_, i) => ({ sRow: 0, sCol: i, eRow: 1, eCol: i }));
  if (group) merges.push({ sRow: 0, sCol: baseCount, eRow: 0, eCol: cols.length - 1 });
  const metadata: Array<Array<string | number>> = [[`OnePerformance Master KPI ${version}`, kind, scope], ["Row", "ID", "Original"]];
  let previous = "";
  data.forEach((item, index) => {
    if (item.section !== previous) {
      previous = item.section;
      const customSections = Array.from(new Set(data.map((entry) => entry.section))).filter((section) => !CORP_SECTION_META[section]);
      const color = (CORP_SECTION_META[item.section]?.bg || CUSTOM_SECTION_BG_PALETTE[customSections.indexOf(item.section) % CUSTOM_SECTION_BG_PALETTE.length]).replace("#", "");
      const row = rows.length;
      rows.push(cols.map((_, i) => ({ value: i === 0 ? banner(item, data) : "", style: { bg: color, fg: "FFFFFF", bold: true, borderColor: color } })));
      merges.push({ sRow: row, sCol: 0, eRow: row, eCol: cols.length - 1 });
    }
    metadata.push([rows.length + 1, item.id, fingerprint(item)]);
    rows.push(cols.map((c) => { const val = cellValue(item, c.field); return { value: val, style: { ...inferSystemCellStyle(c.label, val, index), ...(c.field.startsWith("month:") ? { bg: index % 2 ? "EEF6FC" : "F5FAFF" } : {}), textFormat: true } }; }));
  });
  return [
    { sheetName: "KPI", rows, merges, colWidths: cols.map((c) => c.width), rowHeights: { 0: 24, 1: 22 } },
    { sheetName: "Referensi", rows: metadata },
  ];
}

export function exportBusinessKpiExcel(kind: BusinessKind, scope: string, items: KPISetting[]) {
  const slug = scope.replace(/[^a-zA-Z0-9]+/g, "_");
  exportMultiSheetStyledXLSX(`Master_KPI_${kind === "kpi-group" ? "Group" : "Unit"}_${slug}_2026.xlsx`, buildBusinessKpiExcelSheets(kind, scope, items));
}

export async function readBusinessKpiExcel(file: File, kind: BusinessKind, scope: string, current: KPISetting[]): Promise<ExcelDraft> {
  const wb = XLSX.read(await file.arrayBuffer(), { type: "array", cellNF: true });
  const ws = wb.Sheets.KPI, meta = wb.Sheets.Referensi;
  if (!ws || !meta || wb.SheetNames.length !== 2) throw new Error("Sheet KPI atau Referensi tidak sesuai. Gunakan file Download dari halaman ini.");
  const get = (sheet: XLSX.WorkSheet, r: number, c: number) => {
    const cell = sheet[XLSX.utils.encode_cell({ r, c })];
    return cell?.v == null ? "" : String(cell.w ?? cell.v).trim();
  };
  const marker = get(meta, 0, 0);
  const version: ExcelVersion | null = marker === "OnePerformance Master KPI v2" ? "v2" : marker === "OnePerformance Master KPI v1" ? "v1" : null;
  if (!version || get(meta, 0, 1) !== kind || get(meta, 0, 2) !== scope) throw new Error("File berasal dari format atau Group/Unit yang berbeda.");
  const cols = columns(kind, version), data = ordered(current), baseCount = kind === "kpi-group" ? cols.length - 3 : cols.length;
  cols.forEach((col, i) => {
    const expected = i < baseCount ? col.label : i === baseCount ? "CASCADING" : "";
    if (get(ws, 0, i) !== expected || get(ws, 1, i) !== (i < baseCount ? "" : col.label)) throw new Error(`Header kolom ${col.label} berubah atau tidak sesuai.`);
  });
  const expectedMerges: string[] = cols.slice(0, baseCount).map((_, i) => XLSX.utils.encode_range({ s: { r: 0, c: i }, e: { r: 1, c: i } }));
  if (kind === "kpi-group") expectedMerges.push(XLSX.utils.encode_range({ s: { r: 0, c: baseCount }, e: { r: 0, c: cols.length - 1 } }));
  const rows: ExcelDraftRow[] = [];
  let r = 2, section = "";
  data.forEach((item, index) => {
    if (item.section !== section) {
      section = item.section;
      if (get(ws, r, 0) !== banner(item, data)) throw new Error(`Section pada baris ${r + 1} berubah atau tidak sesuai.`);
      expectedMerges.push(XLSX.utils.encode_range({ s: { r, c: 0 }, e: { r, c: cols.length - 1 } }));
      r++;
    }
    if (get(meta, index + 2, 0) !== String(r + 1) || get(meta, index + 2, 1) !== item.id || get(meta, index + 2, 2) !== fingerprint(item)) throw new Error("Data KPI telah berubah sejak file diunduh, atau identitas baris tidak sesuai. Unduh ulang sebelum mengedit.");
    const values = cols.map((_, c) => {
      const cell = ws[XLSX.utils.encode_cell({ r, c })];
      if (cell?.f) throw new Error(`Rumus Excel pada baris ${r + 1}, kolom ${cols[c].label} tidak didukung. Gunakan nilai teks.`);
      return get(ws, r, c);
    });
    const originalValues = cols.map((c) => cellValue(item, c.field).trim());
    if (values[0] !== originalValues[0]) throw new Error(`Nomor KPI pada baris ${r + 1} berubah. Urutan dan identitas baris harus tetap.`);
    rows.push({ id: item.id, original: item, values, originalValues, excelRow: r + 1 });
    r++;
  });
  const range = XLSX.utils.decode_range(ws["!ref"] || "A1");
  if ((data.length ? range.e.r !== r - 1 : range.e.r > 1) || range.e.c !== cols.length - 1) throw new Error("Jumlah baris atau kolom tidak sesuai. Jangan menambah, menghapus, atau mengubah struktur tabel.");
  const actualMerges = (ws["!merges"] || []).map(XLSX.utils.encode_range).sort();
  if (JSON.stringify(actualMerges) !== JSON.stringify(expectedMerges.sort())) throw new Error("Merge header atau section berubah. Gunakan format file yang diunduh.");
  return { kind, scope, version, rows };
}

export function businessExcelColumns(kind: BusinessKind, version: ExcelVersion = "v2") { return columns(kind, version); }
export function businessExcelErrors(row: ExcelDraftRow, kind: BusinessKind, master: MasterKpiStore, version: ExcelVersion = "v2"): Record<number, string> {
  const errors: Record<number, string> = {};
  const cols = columns(kind, version);
  const draftValue = (field: Field) => {
    const index = cols.findIndex((col) => col.field === field);
    return index < 0 ? "" : row.values[index].trim();
  };
  cols.forEach((col, index) => {
    const value = row.values[index].trim();
    if (value === row.originalValues[index]) return;
    if (col.field.startsWith("month:")) {
      if (row.original.hasKpiSub && row.original.kpiSubs?.length) {
        errors[index] = "Monthly Target Sub KPI harus diatur per Sub KPI di sistem; kolom ini tidak mengubahnya.";
      } else if (value && isMonthBlockedForKpi({ ...row.original, trackingPeriod: draftValue("trackingPeriod") || row.original.trackingPeriod }, col.field.slice(6))) {
        errors[index] = "Bulan ini berstatus Inactive pada KPI.";
      } else if (value && (row.original.colorIndicator || row.original.indicatorMode === "color" || (row.original.indicatorMode == null && isKnownKpiColorBandValue(row.original.target2026)))) {
        if (!isKnownKpiColorBandValue(value)) errors[index] = "Gunakan warna indikator KPI yang tersedia di sistem.";
      } else if (value && row.original.indicatorMode === "ratio") {
        const ratio = parseKpiRatioParts(value);
        const error = row.original.ratioType === "news" ? validateNewsRatioInput(value) : !ratio || ratio.left < 0 || ratio.right <= 0 ? "Gunakan format rasio yang valid, dengan penyebut lebih dari 0." : null;
        if (error) errors[index] = error;
      } else if (value && parseFlexibleKpiNumber(value) === null && !(draftValue("polaritas") === "Stabilize" && parseStabilizeRange(value))) {
        errors[index] = "Gunakan angka atau rentang Stabilize yang valid.";
      }
      return;
    }
    const contains = (list: string[], val: string) => list.some((x) => x.trim().toLowerCase() === val.toLowerCase());
    if (col.field === "kpi" && !value) errors[index] = "Nama KPI wajib diisi.";
    if (col.field === "perspektif" && !contains(master.perspektif, value)) errors[index] = "Perspektif tidak sesuai master KPI.";
    if (col.field === "satuan") { const parts = value.split("/").map((x) => x.trim()); if (parts.length !== 2 || !contains(master.satuan, parts[0]) || !contains(master.period, parts[1])) errors[index] = "Gunakan Satuan/Periode sesuai master KPI."; }
    if (col.field === "formula" && !contains(master.formula, value)) errors[index] = "Formula tidak sesuai master KPI.";
    if (col.field === "scope" && value && !contains(master.scope, value)) errors[index] = "Scope tidak sesuai master KPI.";
    if (col.field === "trackingPeriod" && !contains(master.trackingPeriod, value)) errors[index] = "Periode tracking tidak sesuai master KPI.";
    if (col.field === "polaritas" && !contains(master.polaritas, value)) errors[index] = "Polaritas tidak sesuai master KPI.";
    if (col.field === "bobot" && (!/^\d+(?:\.\d+)?%$/.test(value) || Number.parseFloat(value) > 100)) errors[index] = "Bobot harus berformat 0%–100%.";
    if ((col.field === "definisi" || col.field === "target2026") && !value) errors[index] = "Nilai wajib diisi.";
    if (["FC", "PC", "CC"].includes(col.field)) {
      const roles = value.split(/[,;]/).map((x) => x.trim()).filter(Boolean);
      const allowed = [...master.cascading.flatMap((x) => [x.value, x.description]), ...ROLE_FIELDS.map(([, name]) => name)];
      if (roles.some((role) => !contains(allowed, role))) errors[index] = "Cascading role tidak sesuai master KPI.";
    }
  });
  const assigned = new Set<string>();
  if (cols.some((col, index) => ["FC", "PC", "CC"].includes(col.field) && row.values[index] !== row.originalValues[index])) {
    cols.forEach((col, index) => { if (["FC", "PC", "CC"].includes(col.field)) row.values[index].split(/[,;]/).map((x) => x.trim().toLowerCase()).filter(Boolean).forEach((role) => { if (assigned.has(role)) errors[index] = "Role tidak dapat digunakan pada lebih dari satu cascading."; assigned.add(role); }); });
  }
  return errors;
}
export function applyBusinessExcelDraft(draft: ExcelDraft): KPISetting[] {
  const cols = columns(draft.kind, draft.version);
  return draft.rows.map((row) => {
    const result = { ...row.original };
    cols.forEach((col, index) => {
      if (row.values[index] === row.originalValues[index] || ["FC", "PC", "CC"].includes(col.field)) return;
      if (col.field.startsWith("month:")) {
        const month = col.field.slice(6);
        const short = month.split("-")[0].toLowerCase();
        const targets = { ...(result.monthlyTargets ?? {}) };
        for (const key of Object.keys(targets)) {
          if ([month.toLowerCase(), short].includes(key.trim().toLowerCase())) delete targets[key];
        }
        if (row.values[index].trim()) targets[month] = row.values[index].trim();
        result.monthlyTargets = targets;
        return;
      }
      (result as unknown as Record<string, unknown>)[col.field] = row.values[index];
    });
    const cascadeChanged = cols.some((col, index) => ["FC", "PC", "CC"].includes(col.field) && row.values[index] !== row.originalValues[index]);
    if (cascadeChanged) {
      const map: Record<string, string> = {};
      cols.forEach((col, index) => { if (["FC", "PC", "CC"].includes(col.field)) row.values[index].split(/[,;]/).map((x) => x.trim()).filter(Boolean).forEach((role) => { map[role] = col.field; }); });
      result.cascadingMap = map;
      ROLE_FIELDS.forEach(([key]) => { (result as unknown as Record<string, unknown>)[key] = ""; });
    }
    return result;
  });
}
