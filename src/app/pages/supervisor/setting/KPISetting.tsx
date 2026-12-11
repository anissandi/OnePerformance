// @refresh reset
import React, { useState, useEffect, useRef } from "react";
import { useBlocker } from "react-router";
import { useRouteTab } from "../../../utils/useRouteTab";
import {
  getFilteredMasterCascadingForGroup,
  getFilteredMasterScopesForGroup,
  loadMasterKpi,
  loadMasterKpiFormats,
  MASTER_KPI_FORMATS_KEY,
  MASTER_KPI_FORMATS_UPDATED_EVENT,
  MASTER_KPI_UPDATED_EVENT,
  resolveSyncedBusinessKpiItems,
  sortAlphaId,
  syncBidirectionalBusinessKpiScope,
  type MasterKpiStore,
} from "../../hr/settings/masterKpiStore";
import {
  MASTER_COMPANY_UPDATED_EVENT,
  resolveMasterGroupNameForUnit,
} from "../../hr/settings/masterCompanyStore";
import { useSelectedAppraisalYear } from "../../../components/appraisalYearContext";
import {
  canEditOrTrackRsupSectionA,
  canViewerSeeConfidentialNetProfit,
  enforceRsupPersonalSectionA,
  isRsupGroupCompanyUnit,
  isRsupOperationalDirectorUser,
  isSectionANetProfitRow,
  syncRsupDirectorSectionAFromBackend,
} from "../../../store/rsupPersonalSectionAStore";
import {
  getActiveUser,
  getAllowedKpiBusinessGroupsForUser,
  getAllowedKpiBusinessUnitsForUser,
  getGroupCompaniesForUnit,
  getGroupNameForUnit,
  isDirectorRoleOrGrouping,
  loadManagedUsers,
  resolveEffectiveUserGrouping,
  resolveUserAuthorityLevel,
  useAuthStore,
  usesDemoSampleData,
  type ManagedUser,
} from "../../../store/authStore";
import {
  deriveFourStepDisplayStatus,
  findBestWorkflowRecordForEmployee,
  isEmployeeKpiSettingMarkedValidatedInTable,
  loadWorkflowRecords,
  normalizeEmployeeId,
  submitWorkflowModule,
} from "../../shared/appraisalWorkflowStore";
import {
  buildEmployeeIdMatchSet,
  deleteUploadedEvidenceById,
  fetchBusinessKpiLive,
  fetchEmployeeKpiSettingsLive,
  fetchEmployeeWorkflowRecordsLive,
  fetchKpiAttachmentsForEmployee,
  mergeKvMapRecord,
  readEmployeeKpiSettingSlice,
  refreshKvKeysFromBackend,
  safeGetLocalRaw,
  safeSetLocalJson,
  saveEmployeeKpiSettingSlice,
  syncToSupabase,
  uploadEvidenceFileToSupabase,
} from "../../../services/supabaseClient";
import { pushEmployeeNotification } from "../../../store/notificationStore";
import { cancelTargetEditPhase1, getTargetEditRequestForEmployee, KPI_TARGET_EDIT_EVENT, submitTargetEditPhase1, submitTargetEditPhase2, resolveEditRequestApprovers, resolveTargetEditPhase1Approver, resolveTargetEditPhase2Chain, type TargetEditAttachment } from "../../../store/kpiTargetEditStore";
import { DELEGATION_EVENT, getReceivedWorkspaceDelegations, type DelegationAccess } from "../../../store/delegationStore";
import { DelegatedWorkspaceBanner } from "../../../components/approval/DelegatedWorkspaceBanner";
import {
  cancelSubmittedKpiBusinessWorkflow,
  loadKpiBusinessStatus,
  parseKpiBusinessSettingScopeKey,
  resolveEffectiveKpiBusinessStage,
  resolveKpiUnitApproverChain,
  submitKpiBusinessWorkflow,
  type KpiBusinessStatusRecord,
} from "../../../store/kpiBusinessWorkflowStore";
import { ModuleApprovalStatusBar } from "../../../components/ModuleApprovalStatusBar";
import { KpiMonthlyTargetDrawer, KpiTargetText } from "../../../components/KpiMonthlyTargetDrawer";
import { RevisionNoteText } from "../../../components/RevisionNoteText";
import { ApproverNotesHistory } from "../../../components/ApproverNotesHistory";
import { formatTodayDDMMYYYY } from "../../../utils/dateFormat";
import { AlertCircle, Eye, Send, CheckCircle2, Edit3, Plus, Trash2, X, FileEdit, UserCircle2, Paperclip, Lock, Layers, Download, FileSpreadsheet, FileText, ArrowUp, ArrowDown, RotateCcw, Search } from "lucide-react";
import { toast } from "sonner";
import { CopyKpiFromSourceModal } from "./CopyKpiFromSourceModal";
import { EmbeddedPdfPreview, EvidenceViewerModal, triggerReliableFileDownload } from "../../../components/EvidenceViewerModal";
import ExportImportButton from "../../../components/ExportImportButton";
import { DualScrollTableContainer } from "../../../components/DualScrollTableContainer";
import {
  dispatchTableFullscreen,
  getKpiTableScaleClasses,
  KpiTableDisplayControls,
  type KpiTableScale,
} from "../../../components/KpiTableDisplayControls";
import { EXCEL_THEME, exportMultiSheetStyledXLSX, exportStyledXLSX, inferSystemCellStyle, parseXLSXMatrix, type StyledExcelCell, type StyledExcelMerge } from "../../../utils/excelUtils";
import { Tooltip, TooltipContent, TooltipTrigger } from "../../../components/ui/tooltip";
import { formatSubKpiNumberedTag } from "../../../utils/kpiSubFormat";
import {
  KPI_COLOR_BAND_OPTIONS,
  STANDARD_TRACKING_PERIODS,
  applyAutoPercentInput,
  formatBlockedMonthsBadgeText,
  formatComputedKpiNumber,
  getActiveMonthIndicesForKpi,
  getActiveMonthIndicesForPeriod,
  isKnownKpiColorBandValue,
  isMonthBlockedForKpi,
  isPercentSatuan,
  isPeriodicTrackingType,
  kpiColorBandRank,
  normalizeBlockedMonths,
  normalizeKpiColorBandValue,
  normalizeTrackingPeriod,
  parseFlexibleKpiNumber,
  parseKpiRatioParts,
  parseStabilizeRange,
  resolveEffectiveBlockedMonthSet,
  resolveKpiColorBandMeta,
  sanitizeCustomRatioInput,
  sanitizeKpiNumericInput,
  syncPercentSuffixOnValue,
} from "../../../utils/kpiNumberAndPeriod";
import {
  parseNewsRatio,
  sanitizeNewsRatioInput,
  validateNewsRatioInput,
} from "../../../utils/kpiNewsRatio";

export const MONTHS_LIST = ["Jan-26","Feb-26","Mar-26","Apr-26","May-26","Jun-26","Jul-26","Aug-26","Sep-26","Oct-26","Nov-26","Dec-26"];
const MONTHS_SHORT = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
const KPI_CYCLE_YEAR = "2026";

// ─── Color Indicator constants ────────────────────────────────────────────────

const MONTHLY_FLAG_OPTIONS = KPI_COLOR_BAND_OPTIONS;
const COLOR_BAND_OPTIONS = KPI_COLOR_BAND_OPTIONS;
const BASELINE_COLOR_OPTIONS = KPI_COLOR_BAND_OPTIONS;

function colorBandMeta(v: string) {
  return resolveKpiColorBandMeta(v);
}
function baselineColorMeta(v: string) {
  return resolveKpiColorBandMeta(v);
}

function computeColorTarget2026(
  mt: Record<string, string>,
  formula: string,
  opts?: { trackingPeriod?: string; periodicTargetBlock?: boolean; blockedMonths?: number[] },
): string {
  const activeIndices = getActiveMonthIndicesForKpi({
    trackingPeriod: opts?.trackingPeriod,
    periodicTargetBlock: opts?.periodicTargetBlock,
    blockedMonths: opts?.blockedMonths,
    monthlyTargets: mt,
  });
  const activeKeys = activeIndices.map((idx) => MONTHS_LIST[idx]).filter(Boolean);
  if (formula === "Nilai Akhir") {
    const lastKey = activeKeys[activeKeys.length - 1] ?? "Dec-26";
    return normalizeKpiColorBandValue(mt[lastKey]) || "";
  }
  const vals = activeKeys
    .map((m) => normalizeKpiColorBandValue(mt[m]))
    .filter((v) => Boolean(v));
  if (vals.length === 0) return "";
  if (formula === "Rata-Rata") {
    const counts: Record<string, number> = {};
    vals.forEach((v) => { counts[v] = (counts[v] ?? 0) + 1; });
    return Object.entries(counts).sort((a, b) => b[1] - a[1] || kpiColorBandRank(b[0]) - kpiColorBandRank(a[0]))[0][0];
  }
  if (formula === "Jumlah") {
    return vals.reduce((lowest, value) => kpiColorBandRank(value) < kpiColorBandRank(lowest) ? value : lowest);
  }
  return "";
}

function computeTarget2026(
  mt: Record<string, string>,
  formula: string,
  opts?: {
    trackingPeriod?: string;
    periodicTargetBlock?: boolean;
    blockedMonths?: number[];
    baselineSample?: string;
    satuan?: string;
    polaritas?: string;
  },
): string {
  const forcePct = isPercentSatuan(opts?.satuan);
  const blockedSet = resolveEffectiveBlockedMonthSet({
    trackingPeriod: opts?.trackingPeriod,
    periodicTargetBlock: opts?.periodicTargetBlock,
    blockedMonths: opts?.blockedMonths,
    monthlyTargets: mt,
  });
  const blockedCount = blockedSet.size;
  const activeIndices = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].filter((i) => !blockedSet.has(i));
  const activeKeys = activeIndices.map((idx) => MONTHS_LIST[idx]).filter(Boolean);
  if (formula === "Nilai Akhir") {
    if (blockedSet.has(11)) {
      const anyActiveRaw = activeKeys.map((m) => String(mt[m] ?? "").trim()).filter(Boolean);
      if (anyActiveRaw.length === 0) return "";
      const wantPct = forcePct || anyActiveRaw.some((s) => s.endsWith("%"));
      return wantPct ? "0%" : "0";
    }
    const lastKey = activeKeys[activeKeys.length - 1] ?? "Dec-26";
    const rawLast = String(mt[lastKey] ?? "").trim();
    if (!rawLast) return "";
    return forcePct || rawLast.includes("%") ? syncPercentSuffixOnValue(rawLast, forcePct || rawLast.endsWith("%")) : rawLast;
  }
  const rawInputs = activeKeys.map((m) => String(mt[m] ?? "").trim()).filter(Boolean);
  if (rawInputs.length === 0) return "";

  // Penanganan khusus rentang bawah-atas (min-max) untuk Polaritas Stabilize (contoh: "15-25", "85-90", "1.5%-2.5%")
  // Bulan Inactive tetap dihitung sebagai penjumlah (0) dan pembagi (+1 dengan nilai 0)
  const parsedRanges = rawInputs.map((s) => parseStabilizeRange(s));
  if (parsedRanges.every((r): r is NonNullable<typeof r> => r !== null)) {
    const anyPct = forcePct || parsedRanges.some((r) => r.hasPercent);
    // Jika tidak ada bulan Inactive dan seluruh bulan memiliki rentang yang persis sama, pertahankan untuk Rata-Rata
    const firstNorm = syncPercentSuffixOnValue(rawInputs[0], anyPct);
    const allIdentical = rawInputs.every((s) => syncPercentSuffixOnValue(s, anyPct) === firstNorm);
    if (formula === "Rata-Rata" && blockedCount === 0 && allIdentical) {
      return firstNorm;
    }
    const loSamples = parsedRanges.map((r) => r.rawLo);
    const hiSamples = parsedRanges.map((r) => r.rawHi);
    const sumLo = parsedRanges.reduce((acc, r) => acc + r.lo, 0);
    const sumHi = parsedRanges.reduce((acc, r) => acc + r.hi, 0);
    if (formula === "Jumlah") {
      const fmtLo = formatComputedKpiNumber(sumLo, loSamples, { forcePercent: anyPct });
      const fmtHi = formatComputedKpiNumber(sumHi, hiSamples, { forcePercent: anyPct });
      return fmtLo && fmtHi ? `${fmtLo}-${fmtHi}` : "";
    }
    if (formula === "Rata-Rata") {
      const totalMonths = parsedRanges.length + blockedCount;
      const avgLo = sumLo / totalMonths;
      const avgHi = sumHi / totalMonths;
      const fmtLo = formatComputedKpiNumber(avgLo, loSamples, { forcePercent: anyPct });
      const fmtHi = formatComputedKpiNumber(avgHi, hiSamples, { forcePercent: anyPct });
      return fmtLo && fmtHi ? `${fmtLo}-${fmtHi}` : "";
    }
  }

  const vals = rawInputs
    .map((s) => parseFlexibleKpiNumber(s))
    .filter((v): v is number => v !== null);
  if (vals.length === 0) return "";
  // Bulan yang di-set Inactive dihitung bernilai 0 baik pada penjumlahan (Jumlah) maupun pembagi (Rata-Rata)
  const sum = vals.reduce((s, v) => s + v, 0);
  const anyInputHasPct = forcePct || rawInputs.some((s) => s.endsWith("%"));
  const samples = opts?.baselineSample ? [...rawInputs, opts.baselineSample] : rawInputs;
  if (formula === "Jumlah") return formatComputedKpiNumber(sum, samples, { forcePercent: anyInputHasPct });
  if (formula === "Rata-Rata") {
    const totalCount = vals.length + blockedCount;
    const avg = sum / totalCount;
    return formatComputedKpiNumber(avg, samples, { forcePercent: anyInputHasPct });
  }
  return "";
}

type IndicatorMode = "numeric" | "color" | "ratio";
type RatioSubType = "default" | "custom" | "news";

const RATIO_OPTIONS = ["10:1", "6:1", "5:1", "4:1", "3:1", "2:1"] as const;

function detectRatioSubType(item?: { ratioType?: RatioSubType; target2026?: string; baseline2025?: string; monthlyTargets?: Record<string, string> }): RatioSubType {
  if (item?.ratioType === "news") return "news";
  if (item?.ratioType === "custom") return "custom";
  if (item?.ratioType === "default") return "default";
  const samples = [item?.target2026, item?.baseline2025, ...Object.values(item?.monthlyTargets ?? {})]
    .map((s) => String(s ?? "").trim())
    .filter(Boolean);
  if (samples.length === 0) return "default";
  const defaultSet = new Set<string>(RATIO_OPTIONS as unknown as string[]);
  return samples.some((s) => s.includes(":") && !defaultSet.has(s)) ? "custom" : "default";
}

function parseRatioParts(val: string): { pos: number; neg: number } {
  const parsed = parseKpiRatioParts(val);
  if (parsed) {
    return { pos: Math.round(parsed.left * 100) / 100, neg: Math.round(parsed.right * 100) / 100 };
  }
  const parts = val.split(":");
  const pos = parseInt(parts[0] ?? "0", 10);
  const neg = parseInt(parts[1] ?? "0", 10);
  return { pos: isNaN(pos) ? 0 : pos, neg: isNaN(neg) ? 0 : neg };
}

function computeRatioTarget2026(
  mt: Record<string, string>,
  opts?: { trackingPeriod?: string; periodicTargetBlock?: boolean; blockedMonths?: number[] },
): string {
  const activeIndices = opts
    ? getActiveMonthIndicesForKpi({
        trackingPeriod: opts.trackingPeriod,
        periodicTargetBlock: opts.periodicTargetBlock,
        blockedMonths: opts.blockedMonths,
        monthlyTargets: mt,
      })
    : [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
  const activeKeys = activeIndices.map((idx) => MONTHS_LIST[idx]).filter(Boolean);
  const firstVal = activeKeys.map((k) => mt[k] ?? "").find((v) => v !== "");
  return firstVal ?? "";
}

function computeRatioSumDisplay(mt: Record<string, string>): { totalP: number; totalN: number } {
  let totalP = 0, totalN = 0;
  MONTHS_LIST.forEach((key) => {
    const val = mt[key] ?? "";
    if (!val) return;
    const { pos, neg } = parseRatioParts(val);
    totalP += pos; totalN += neg;
  });
  return { totalP, totalN };
}


// ─── Types ────────────────────────────────────────────────────────────────────

export type Polaritas = "Maximize" | "Minimize" | "Stabilize";
type PageView = "input" | "preview";
type KPITab = "personal" | "department" | "division" | "corporate" | "pak-anton" | "corporate-unit";

export interface KPISetting {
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
  polaritas: Polaritas;
  detailFormula: string;
  keterangan: string;
  monthlyTargets?: Record<string, string>;
  colorIndicator?: boolean;
  indicatorMode?: IndicatorMode;
  ratioType?: RatioSubType;
  ratioPositiveLabel?: string;
  ratioNegativeLabel?: string;
  sectionAlphabet?: string;
  sectionBobot?: string;
  sectionLabel?: string;
  // Corporate KPI extra fields
  scope?: string;
  trackingPeriod?: string;
  /** Aktif jika tag "Tracking per {{tipe}}" diklik sehingga hanya bulan akhir periode yang aktif */
  periodicTargetBlock?: boolean;
  /** Daftar indeks bulan (0 = Jan .. 11 = Dec) yang diblok via tag "Inactive" pada KPI Setting */
  blockedMonths?: number[];
  coo?: string;
  gmVgmIndustry?: string;
  gmVgmPerkebunan?: string;
  gmAsd?: string;
  gmRstm?: string;
  gmGhs?: string;
  // Row-level cascading type shown in the All KPI table
  cascading?: string;
  // Dynamic cascading map from master (role label → FC/PC/CC)
  cascadingMap?: Record<string, string>;
  // Injected when KPI is cascaded from a parent layer (FC/PC/CC determines editability)
  _cascadeType?: "FC" | "PC" | "CC";
  /** ID baris sumber bila KPI ini hasil copy dari KPI (Group) / KPI (Unit) */
  copiedFromId?: string;
  /** Penanda bahwa baris berasal dari Upload Excel sehingga divalidasi kesesuaian format standarnya secara live */
  _uploadedCheck?: boolean;
  /** Referensi nilai Target dari file Upload Excel sebelum disesuaikan ke Monthly Target */
  uploadedExcelTargetRef?: string;
  /** Referensi nilai Target {{tahun}} hasil edit pada kolom Target tabel KPI Business */
  tableTargetRef?: string;
  /** Penanda baris hasil Upload Excel yang wajib disesuaikan Monthly Target-nya sebelum Submit KPI */
  needsUploadTargetAdjustment?: boolean;
  /** Aktif apabila indikator memiliki beberapa Sub KPI (2–6 sub) dengan rata-rata pencapaian */
  hasKpiSub?: boolean;
  kpiSubCount?: number;
  kpiSubs?: Array<{
    id: string;
    name: string;
    targetPerMonth?: string;
    satuan?: string;
    polaritas?: "Maximize" | "Minimize";
    monthlyTargets: Record<string, string>;
    blockedMonths?: number[];
    periodicTargetBlock?: boolean;
  }>;
}

// ─── Personal KPI data (existing SettingKPIPage data) ─────────────────────────

export const PERSONAL_KPI: KPISetting[] = [
  {
    id: "1", no: "1", section: "A", perspektif: "Finansial",
    kpi: "Net Profit (dalam miliar)",
    satuan: "Rp Miliar /bulan", formula: "Jumlah", bobot: "10%",
    definisi: "Laba Bersih Perusahaan setelah dikurangi pengeluaraan biaya, bunga dan pajak RSUP Group",
    source: "Laporan Keuangan RSUP Industry", baseline2025: "687", target2026: "750", polaritas: "Maximize",
    detailFormula: "Jumlah laba bersih perusahaan\n\n*Pencapaian = Realisasi / Target", keterangan: "",
    trackingPeriod: "Bulanan",
  },
  {
    id: "2", no: "2", section: "A", perspektif: "Proses",
    kpi: "Fatality Accident",
    satuan: "Kasus /bulan", formula: "Jumlah", bobot: "10%",
    definisi: "Jumlah kecelakaan kerja yang mengakibatkan kematian pekerja",
    source: "Laporan Komite K3", baseline2025: "1", target2026: "0", polaritas: "Minimize",
    detailFormula: "= Jumlah kasus Kecelakaan kerja yang menyebabkan kematian (RSUP IND + RSUP PKB + ASD + RSTM + GHS)", keterangan: "",
    trackingPeriod: "Bulanan",
  },
  {
    id: "3", no: "3", section: "B", perspektif: "Finansial",
    kpi: "HPP Produksi Energy:\na. Listrik (target: 1.920 Rp/kwh)\nb. Steam (target: 294 Rp/kg)",
    satuan: "% /bulan", formula: "Rata-Rata", bobot: "20%",
    definisi: "Upaya sistematis untuk menekan biaya bahan baku, tenaga kerja, overhead, dan distribusi agar harga pokok produksi tetap rendah, margin keuntungan terjaga, dan daya saing produk meningkat",
    source: "Laporan Keuangan RSUP Industry", baseline2025: "100%", target2026: "100%", polaritas: "Minimize",
    detailFormula: "= (Realisasi pencapaian listrik + Realisasi pencapaian steam) / 2",
    keterangan: "Baseline:\nListrik: 1,799.77\nSteam: 273.99",
    trackingPeriod: "Bulanan",
  },
  {
    id: "4a", no: "4a", section: "B", perspektif: "Proses",
    kpi: "Efisiensi pemakaian energi dan material:\na. Bahan Bakar - Produksi Steam (Target: 3,22 kg steam/kg bb)\nb. Bahan Bakar - Produksi Listrik (Target: 0,64 kwh/kg bb)\nc. Konsumsi HCL - Proses Demineralisasi (Target: 0,23 Kg/M3)\nd. Konsumsi NaOH - Proses Demineralisasi (Target: 0,11 Kg/M3)",
    satuan: "% /bulan", formula: "Rata-Rata", bobot: "20%",
    definisi: "Meningkatkan rata-rata efisiensi dalam pemakaian energi dan material berlebih",
    source: "Laporan PWP", baseline2025: "97%", target2026: "100%", polaritas: "Maximize",
    detailFormula: "= (Eff BB Steam + Eff BB Listrik + Penggunaan HCL + Penggunaan NaOH) / 4\n\n*Pemakaian BB (steam) = kg steam/kg bahan bakar (batubara+tempurung)\n**Pemakaian BB (listrik) = kWh/kg bahan bakar\n***Penggunaan HCL = Total HCL (kg) / Volume air (m3)\n****Penggunaan NaOH = Total NaOH (kg)/Volume air (m3)",
    keterangan: "Baseline:\nSteam: —\nListrik: —\nHCL: —\nNaOH: —",
    trackingPeriod: "Bulanan",
  },
  {
    id: "4b", no: "4b", section: "B", perspektif: "Proses",
    kpi: "Pencapaian Index Produktivitas Karyawan:\na. Karyawan Power Plant (PWP) - Steam (Target: 22,43 ton steam/orang)\nb. Karyawan Power Plant (PWP) - Listrik (Target: 2.999 kwh/orang)",
    satuan: "% /bulan", formula: "Rata-Rata", bobot: "15%",
    definisi: "Meningkatkan produktivitas dengan menggunakan kapasitas maksimum sumberdaya dan output bulanan",
    source: "Laporan PWP", baseline2025: "198%", target2026: "100%", polaritas: "Maximize",
    detailFormula: "= (Index produktivitas karyawan PWP - Steam + Index produktivitas karyawan PWP - Listrik) / 2\n\n*Indeks Produktivitas = Total output pekerjaan / Jumlah manday",
    keterangan: "Baseline:\nSteam: 22.3\nListrik: 2,830",
    trackingPeriod: "Bulanan",
  },
  {
    id: "5a", no: "5a", section: "B", perspektif: "Environment, Health & Safety",
    kpi: "Pencapaian Kinerja Terintegrasi: LTI",
    satuan: "hari/tahun", formula: "Nilai Akhir", bobot: "5%",
    definisi: "Rata-rata nilai parameter keselamatan, kesehatan kerja, keamanan pangan, mutu dan lingkungan",
    source: "Laporan Komite K3", baseline2025: "17", target2026: "17", polaritas: "Maximize",
    detailFormula: "Nilai poin LTI", keterangan: "",
    trackingPeriod: "Tahunan",
  },
  {
    id: "5b", no: "5b", section: "B", perspektif: "Environment, Health & Safety",
    kpi: "Regulatory Compliance - Audit Eksternal",
    satuan: "temuan/tahun", formula: "Nilai Akhir", bobot: "5%",
    definisi: "Memenuhi kepatuhan organisasi terhadap regulasi, perizinan, dan persyaratan hukum yang berlaku",
    source: "Laporan QA", baseline2025: "0", target2026: "0", polaritas: "Maximize",
    detailFormula: "Jumlah temuan yang terdapat pada audit eksternal dept PWP (NC)", keterangan: "",
    trackingPeriod: "Tahunan",
  },
  {
    id: "6", no: "6", section: "B", perspektif: "Customer",
    kpi: "Meminimalisasi Risiko Proses\nJumlah Kasus Turbin Trip",
    satuan: "kasus/bulan", formula: "Jumlah", bobot: "10%",
    definisi: "Meminimalisir tingkat risiko untuk seluruh proses yang berada pada scope pekerjaan Dept PWP",
    source: "Laporan PWP", baseline2025: "2", target2026: "2", polaritas: "Minimize",
    detailFormula: "Total kejadian turbin trip per tahun", keterangan: "",
    trackingPeriod: "Bulanan",
  },
  {
    id: "7", no: "7", section: "B", perspektif: "Learning & Growth",
    kpi: "Hard & Softskill Training",
    satuan: "Jumlah", formula: "Nilai Akhir", bobot: "5%",
    definisi: "Mengukur sejauh mana organisasi menjadi tempat kerja yang diminati, dengan menciptakan lingkungan kerja yang mendukung keterlibatan karyawan",
    source: "Laporan HRD", baseline2025: "25", target2026: "25", polaritas: "Maximize",
    detailFormula: "Jumlah pelaksanaan Hard & Softskill Training di dept BLR", keterangan: "",
    trackingPeriod: "Tahunan",
  },
];

// ─── Department KPI (same as HR Setting — Department tab) ─────────────────────


// ─── Division KPI (same as HR Setting — Division tab) ─────────────────────────


// ─── Corporate KPI — KPI Bisnis RSUP Group 2026 ───────────────────────────────

export const CORPORATE_KPI: KPISetting[] = [
  // ── A. Kinerja K3L Terintegrasi (SMK3/HSE) — 15% ─────────────────────────
  {
    id: "c1a", no: "1a", section: "A", perspektif: "Proses",
    kpi: "Fatality Accident",
    satuan: "Kasus/bulan", formula: "Jumlah", bobot: "5%",
    definisi: "Jumlah kecelakaan kerja yang mengakibatkan kematian pekerja",
    source: "Laporan Komite K3", baseline2025: "1", target2026: "0", polaritas: "Minimize",
    detailFormula: "Jumlah kasus kecelakaan kerja (RSUP IND + RSUP PKB + ASD + RSTM + GHS)",
    keterangan: "",
    scope: "RSUP Group", trackingPeriod: "Bulanan",
    coo: "FC", gmVgmIndustry: "PC", gmVgmPerkebunan: "PC", gmAsd: "PC", gmRstm: "PC", gmGhs: "PC",
  },
  {
    id: "c1b", no: "1b", section: "A", perspektif: "Proses",
    kpi: "Lost Time Injury",
    satuan: "Hari/bulan", formula: "Rata-Rata", bobot: "4%",
    definisi: "Cedera akibat kecelakaan kerja yang menyebabkan pekerja tidak dapat bekerja setidaknya satu shift penuh setelah kejadian tersebut",
    source: "Laporan Komite K3", baseline2025: "5.873", target2026: "6.948", polaritas: "Minimize",
    detailFormula: "Jumlah hari hilang akibat LTI (RSUP IND + RSUP PKB + ASD + RSTM + GHS)",
    keterangan: "",
    scope: "RSUP Group", trackingPeriod: "Bulanan",
    coo: "FC", gmVgmIndustry: "PC", gmVgmPerkebunan: "PC", gmAsd: "PC", gmRstm: "PC", gmGhs: "PC",
  },
  {
    id: "c1c", no: "1c", section: "A", perspektif: "Proses",
    kpi: "Fire Accident",
    satuan: "Kasus/bulan", formula: "Jumlah", bobot: "2%",
    definisi: "Jumlah kebakaran bangunan",
    source: "Laporan Komite K3", baseline2025: "0", target2026: "0", polaritas: "Minimize",
    detailFormula: "Jumlah kasus kebakaran bangunan (RSUP IND + RSUP PKB + ASD + RSTM + GHS)",
    keterangan: "",
    scope: "RSUP Group", trackingPeriod: "Bulanan",
    coo: "FC", gmVgmIndustry: "PC", gmVgmPerkebunan: "PC", gmAsd: "PC", gmRstm: "PC", gmGhs: "PC",
  },
  {
    id: "c1d", no: "1d", section: "A", perspektif: "Proses",
    kpi: "Karhutla",
    satuan: "Kasus/bulan", formula: "Jumlah", bobot: "2%",
    definisi: "Jumlah kebakaran hutan",
    source: "Laporan Komite K3", baseline2025: "0", target2026: "0", polaritas: "Minimize",
    detailFormula: "Jumlah kasus kebakaran hutan (RSUP PKB + ASD + RSTM + GHS)",
    keterangan: "",
    scope: "RSUP Perkebunan, ASD, RSTM, GHS", trackingPeriod: "Bulanan",
    coo: "FC", gmVgmIndustry: "PC", gmVgmPerkebunan: "PC", gmAsd: "PC", gmRstm: "PC", gmGhs: "PC",
  },
  {
    id: "c1e", no: "1e", section: "A", perspektif: "Proses",
    kpi: "Proper Result",
    satuan: "%/Kategori", formula: "Nilai Akhir", bobot: "2%",
    definisi: "Hasil penilaian PROPER (Program Penilaian Peringkat Kinerja Perusahaan dalam Pengelolaan Lingkungan Hidup) yang dikeluarkan oleh KLHK",
    source: "Laporan LH", baseline2025: "Biru", target2026: "Biru", polaritas: "Maximize",
    detailFormula: "Pencapaian nilai PROPER di RSUP perkebunan + RSTM + GHS; Biru=100%, Merah=75%, Hitam=0%",
    keterangan: "",
    scope: "RSUP Perkebunan, RSTM, GHS", trackingPeriod: "Tahunan",
    coo: "FC", gmVgmIndustry: "PC", gmVgmPerkebunan: "PC", gmAsd: "PC", gmRstm: "PC", gmGhs: "PC",
  },
  {
    id: "c1f", no: "1f", section: "A", perspektif: "Proses",
    kpi: "GHG Reduction",
    satuan: "tonCo2-eq/bulan", formula: "Rata-Rata", bobot: "0%",
    definisi: "Pengurangan emisi gas rumah kaca yang diukur sebagai indikator kinerja organisasi",
    source: "Laporan Komite Energy", baseline2025: "230.973", target2026: "219.652", polaritas: "Minimize",
    detailFormula: "Jumlah Emisi Gas Rumah Kaca (Boiler Biomasa + PLTD + PLTU + Dapur Arang + Alat Berat + Freon)",
    keterangan: "",
    scope: "RSUP Industry", trackingPeriod: "Bulanan",
    coo: "FC", gmVgmIndustry: "PC", gmVgmPerkebunan: "PC", gmAsd: "PC", gmRstm: "PC", gmGhs: "PC",
  },
  {
    id: "c1g", no: "1g", section: "A", perspektif: "Proses",
    kpi: "SIMATAG - 0.4m Report",
    satuan: "%/bulan", formula: "Rata-rata", bobot: "0%",
    definisi: "Tingkat kepatuhan unit kerja dalam menyusun dan menyampaikan laporan pemantauan muka air tanah gambut dengan ambang batas 0,4 meter sesuai standar format dan jadwal yang ditetapkan",
    source: "Laporan LH", baseline2025: "100%", target2026: "100%", polaritas: "Minimize",
    detailFormula: "Rata-rata pencapaian tingkat kepatuhan laporan RSUP Perkebunan + RSTM + GHS",
    keterangan: "",
    scope: "RSUP Perkebunan, RSTM, GHS", trackingPeriod: "Bulanan",
    coo: "FC", gmVgmIndustry: "PC", gmVgmPerkebunan: "PC", gmAsd: "PC", gmRstm: "PC", gmGhs: "PC",
  },
  // ── B. Finansial — 40% (Sub: Finansial & Cost 25% + Cost Control 15%) ─────
  {
    id: "c2a", no: "2a", section: "B", perspektif: "Finansial",
    kpi: "Net Profit (Miliar)",
    satuan: "Rp/bulan", formula: "Jumlah", bobot: "10%",
    definisi: "Laba Bersih Perusahaan setelah dikurangi pengeluaran biaya, bunga dan pajak RSUP Group",
    source: "Laporan Keuangan RSUP Group", baseline2025: "687,3", target2026: "750,0", polaritas: "Maximize",
    detailFormula: "Jumlah laba bersih perusahaan",
    keterangan: "",
    scope: "RSUP Industry", trackingPeriod: "Bulanan",
    coo: "FC", gmVgmIndustry: "FC", gmVgmPerkebunan: "FC", gmAsd: "FC", gmRstm: "FC", gmGhs: "FC",
  },
  {
    id: "c2b", no: "2b", section: "B", perspektif: "Finansial",
    kpi: "ROA (Return on Assets)",
    satuan: "%/bulan", formula: "Rata-Rata", bobot: "5%",
    definisi: "Rasio keuangan yang mengukur kemampuan perusahaan menghasilkan laba bersih dari total aset yang dimiliki",
    source: "Laporan Keuangan RSUP Industry", baseline2025: "17,17%", target2026: "15%", polaritas: "Maximize",
    detailFormula: "Laba bersih / Total Asset x 100%",
    keterangan: "",
    scope: "RSUP Industry", trackingPeriod: "Bulanan",
    coo: "FC", gmVgmIndustry: "PC", gmVgmPerkebunan: "PC", gmAsd: "PC", gmRstm: "PC", gmGhs: "PC",
  },
  {
    id: "c2c", no: "2c", section: "B", perspektif: "Finansial",
    kpi: "EBITDA (Miliar)",
    satuan: "Rp/bulan", formula: "Jumlah", bobot: "10%",
    definisi: "Laba Bersih Perusahaan sebelum dikurangi pengeluaran biaya, bunga dan pajak RSUP Group",
    source: "Laporan Keuangan RSUP Group", baseline2025: "1.017", target2026: "1.050", polaritas: "Maximize",
    detailFormula: "Total EBITDA perusahaan",
    keterangan: "",
    scope: "RSUP Industry", trackingPeriod: "Bulanan",
    coo: "FC", gmVgmIndustry: "PC", gmVgmPerkebunan: "PC", gmAsd: "PC", gmRstm: "PC", gmGhs: "PC",
  },
  {
    id: "c3a", no: "3a", section: "B", perspektif: "Finansial",
    kpi: "Overhead Cost (000)",
    satuan: "Rp/bulan", formula: "Rata-rata", bobot: "3%",
    definisi: "Biaya tidak langsung yang diperlukan untuk menjalankan operasi perusahaan, tetapi tidak dapat ditelusuri langsung ke produk, layanan, atau aktivitas tertentu",
    source: "Laporan Keuangan RSUP Group", baseline2025: "142.854.218", target2026: "191.286.313", polaritas: "Minimize",
    detailFormula: "Jumlah Overhead cost (RSUP IND + RSUP PKB + RSUP ASD + RSTM + GHS)",
    keterangan: "",
    scope: "RSUP Group", trackingPeriod: "Bulanan",
    coo: "FC", gmVgmIndustry: "PC", gmVgmPerkebunan: "PC", gmAsd: "PC", gmRstm: "PC", gmGhs: "PC",
  },
  {
    id: "c3b", no: "3b", section: "B", perspektif: "Finansial",
    kpi: "Cost Meat Preparation",
    satuan: "Rp/kg WM/bulan", formula: "Rata-rata", bobot: "2%",
    definisi: "Total biaya yang dikeluarkan untuk mempersiapkan daging kepala (meat preparation) sebelum digunakan dalam proses produksi",
    source: "Laporan Keuangan RSUP Industry (ACC/MPD)", baseline2025: "1.452", target2026: "1.500", polaritas: "Minimize",
    detailFormula: "Rata-rata cost Meat Preparation per bulan",
    keterangan: "",
    scope: "RSUP Industry", trackingPeriod: "Bulanan",
    coo: "FC", gmVgmIndustry: "FC", gmVgmPerkebunan: "", gmAsd: "", gmRstm: "", gmGhs: "",
  },
  {
    id: "c3c", no: "3c", section: "B", perspektif: "Finansial",
    kpi: "Cost Utility",
    satuan: "Rp/kg Kelapa/bulan", formula: "Rata-rata", bobot: "2%",
    definisi: "Biaya operasional seperti biaya listrik, air, gas, energi lainnya (solar), serta biaya perawatan lainnya",
    source: "Laporan Keuangan RSUP Industry (ACC/Utility)", baseline2025: "430", target2026: "472", polaritas: "Minimize",
    detailFormula: "Jumlah cost Utility",
    keterangan: "",
    scope: "RSUP Industry", trackingPeriod: "Bulanan",
    coo: "FC", gmVgmIndustry: "PC", gmVgmPerkebunan: "PC", gmAsd: "PC", gmRstm: "PC", gmGhs: "PC",
  },
  {
    id: "c3d", no: "3d", section: "B", perspektif: "Finansial",
    kpi: "Reject Non Process (Kb-A to B)",
    satuan: "%/bulan", formula: "Rata-rata", bobot: "2%",
    definisi: "Jumlah kelapa downgrade bukan karena proses produksi, melainkan karena faktor-faktor non-proses seperti kualitas awal, kerusakan fisik, kontaminasi atau kriteria reject lainnya",
    source: "Laporan MPD + RMD", baseline2025: "13,80%", target2026: "7,50%", polaritas: "Minimize",
    detailFormula: "Rata-rata jumlah kelapa reject dari Kb-A ke Kb-B",
    keterangan: "",
    scope: "RSUP Industry", trackingPeriod: "Bulanan",
    coo: "FC", gmVgmIndustry: "PC", gmVgmPerkebunan: "PC", gmAsd: "PC", gmRstm: "PC", gmGhs: "PC",
  },
  {
    id: "c3e", no: "3e", section: "B", perspektif: "Finansial",
    kpi: "HPP Kelapa RSUP Group - Gabungan",
    satuan: "Rp/kg/bulan", formula: "Rata-rata", bobot: "2%",
    definisi: "Total biaya yang dikeluarkan untuk menghasilkan produk berbasis kelapa, mulai dari bahan baku, tenaga kerja, utilitas, hingga overhead",
    source: "Laporan Keuangan RSUP Perkebunan", baseline2025: "2.849", target2026: "6.794", polaritas: "Minimize",
    detailFormula: "Nilai HPP Kelapa (RSUP PKB + RSTM + GHS)",
    keterangan: "",
    scope: "RSUP Perkebunan, RSTM, GHS", trackingPeriod: "Bulanan",
    coo: "FC", gmVgmIndustry: "PC", gmVgmPerkebunan: "PC", gmAsd: "PC", gmRstm: "PC", gmGhs: "PC",
  },
  {
    id: "c3f", no: "3f", section: "B", perspektif: "Finansial",
    kpi: "HPP Nenas RSUP",
    satuan: "Rp/butir/bulan", formula: "Rata-rata", bobot: "2%",
    definisi: "Total biaya yang dikeluarkan untuk menghasilkan produk berbasis nenas, mulai dari bahan baku, tenaga kerja, utilitas hingga overhead",
    source: "Laporan Keuangan RSUP Perkebunan", baseline2025: "1.776", target2026: "3.804", polaritas: "Minimize",
    detailFormula: "Nilai HPP Nenas selama periode satu bulan",
    keterangan: "",
    scope: "RSUP Perkebunan", trackingPeriod: "Bulanan",
    coo: "FC", gmVgmIndustry: "", gmVgmPerkebunan: "PC", gmAsd: "PC", gmRstm: "", gmGhs: "",
  },
  {
    id: "c3g", no: "3g", section: "B", perspektif: "Finansial",
    kpi: "HPP Bibit",
    satuan: "Rp/bibit/bulan", formula: "Rata-rata", bobot: "2%",
    definisi: "Total biaya yang dikeluarkan untuk menghasilkan bibit, mulai dari bahan baku, tenaga kerja, utilitas, hingga overhead",
    source: "Laporan Keuangan RSUP Perkebunan", baseline2025: "41.764", target2026: "45.000", polaritas: "Minimize",
    detailFormula: "Nilai HPP Bibit selama periode satu bulan",
    keterangan: "",
    scope: "RSUP ASD", trackingPeriod: "Bulanan",
    coo: "", gmVgmIndustry: "", gmVgmPerkebunan: "", gmAsd: "", gmRstm: "", gmGhs: "",
  },
  // ── C. Produksi — 30% ─────────────────────────────────────────────────────
  {
    id: "c4a", no: "4a", section: "C", perspektif: "Proses",
    kpi: "Coconut Process",
    satuan: "Butir/bulan", formula: "Jumlah", bobot: "3%",
    definisi: "Jumlah kelapa utuh yang berhasil diterima selama periode tertentu",
    source: "Laporan PIC/RMD", baseline2025: "409.930.558", target2026: "460.000.000", polaritas: "Maximize",
    detailFormula: "Total kelapa yang berhasil diterima dalam setiap periode",
    keterangan: "",
    scope: "RSUP Industry", trackingPeriod: "Bulanan",
    coo: "FC", gmVgmIndustry: "FC", gmVgmPerkebunan: "CC", gmAsd: "CC", gmRstm: "CC", gmGhs: "CC",
  },
  {
    id: "c4b", no: "4b", section: "C", perspektif: "Proses",
    kpi: "Efficiency White Meat",
    satuan: "%/bulan", formula: "Rata-Rata", bobot: "3%",
    definisi: "Efisiensi hasil white meat yang diperoleh dari proses pengolahan kelapa dibandingkan dengan total input kelapa",
    source: "Laporan MPD", baseline2025: "0,31", target2026: "0,31", polaritas: "Maximize",
    detailFormula: "Total output white meat / Total olah kelapa utuh",
    keterangan: "",
    scope: "MPD", trackingPeriod: "Bulanan",
    coo: "FC", gmVgmIndustry: "FC", gmVgmPerkebunan: "", gmAsd: "", gmRstm: "", gmGhs: "",
  },
  {
    id: "c4c", no: "4c", section: "C", perspektif: "Proses",
    kpi: "Efficiency Coconut Water",
    satuan: "%/bulan", formula: "Rata-Rata", bobot: "3%",
    definisi: "Efisiensi perolehan coconut water dari proses pengolahan kelapa",
    source: "Laporan MPD", baseline2025: "0,23", target2026: "0,26", polaritas: "Maximize",
    detailFormula: "Total output coconut water / Total olah kelapa utuh",
    keterangan: "",
    scope: "MPD", trackingPeriod: "Bulanan",
    coo: "FC", gmVgmIndustry: "FC", gmVgmPerkebunan: "", gmAsd: "", gmRstm: "", gmGhs: "",
  },
  {
    id: "c4d", no: "4d", section: "C", perspektif: "Proses",
    kpi: "Efficiency Santan",
    satuan: "%/bulan", formula: "Rata-Rata", bobot: "3%",
    definisi: "Tingkat efisiensi proses produksi santan dibandingkan dengan target atau standar hasil yang ditetapkan",
    source: "Laporan WCC", baseline2025: "79,28", target2026: "79,28", polaritas: "Maximize",
    detailFormula: "Total actual produksi santan / Target",
    keterangan: "",
    scope: "WCC", trackingPeriod: "Bulanan",
    coo: "FC", gmVgmIndustry: "FC", gmVgmPerkebunan: "", gmAsd: "", gmRstm: "", gmGhs: "",
  },
  {
    id: "c5a", no: "5a", section: "C", perspektif: "Proses",
    kpi: "Pineapple Process",
    satuan: "pcs/bulan", formula: "Jumlah", bobot: "3%",
    definisi: "Jumlah buah nanas (butir) yang berhasil diterima selama periode tertentu",
    source: "Laporan PJD/RMR", baseline2025: "12.952.614", target2026: "17.270.906", polaritas: "Maximize",
    detailFormula: "Total nenas yang berhasil diterima dalam setiap periode",
    keterangan: "",
    scope: "RSUP Industry", trackingPeriod: "Bulanan",
    coo: "FC", gmVgmIndustry: "FC", gmVgmPerkebunan: "CC", gmAsd: "CC", gmRstm: "", gmGhs: "",
  },
  {
    id: "c5b", no: "5b", section: "C", perspektif: "Proses",
    kpi: "Efficiency Pineapple Meat (PSP+PJC)",
    satuan: "%/bulan", formula: "Rata-Rata", bobot: "3%",
    definisi: "Tingkat efisiensi proses produksi santan dibandingkan dengan target atau standar hasil yang ditetapkan",
    source: "Laporan PSP + PJC", baseline2025: "52,76", target2026: "52,95", polaritas: "Maximize",
    detailFormula: "Rata-rata efficiency pineapple meat (PSP & PJC)",
    keterangan: "",
    scope: "RSUP Industry", trackingPeriod: "Bulanan",
    coo: "FC", gmVgmIndustry: "FC", gmVgmPerkebunan: "", gmAsd: "", gmRstm: "", gmGhs: "",
  },
  {
    id: "c6a", no: "6a", section: "C", perspektif: "Proses",
    kpi: "Coconut Production (Grade A+B)",
    satuan: "kg/Bulan", formula: "Jumlah", bobot: "3%",
    definisi: "Total produksi atau panen kelapa Grade A dan B sesuai target yang direncanakan",
    source: "Laporan Grade", baseline2025: "15.552.425", target2026: "19.868.034", polaritas: "Maximize",
    detailFormula: "Jumlah panen kelapa Grade A dan B / Target panen kelapa",
    keterangan: "",
    scope: "RSUP Perkebunan, GHS, RSTM", trackingPeriod: "Bulanan",
    coo: "FC", gmVgmIndustry: "FC", gmVgmPerkebunan: "", gmAsd: "", gmRstm: "", gmGhs: "",
  },
  {
    id: "c6b", no: "6b", section: "C", perspektif: "Proses",
    kpi: "Pineapple Production (Grade N1-N5)",
    satuan: "butir/Bulan", formula: "Jumlah", bobot: "3%",
    definisi: "Total produksi atau panen nanas Grade N1 sampai N5 sesuai target yang direncanakan",
    source: "Laporan Penjualan", baseline2025: "10.659.453", target2026: "13.168.567", polaritas: "Maximize",
    detailFormula: "Jumlah Panen Nanas Grade N1-N5 / target panen nenas",
    keterangan: "",
    scope: "RSUP Perkebunan", trackingPeriod: "Bulanan",
    coo: "FC", gmVgmIndustry: "FC", gmVgmPerkebunan: "", gmAsd: "", gmRstm: "", gmGhs: "",
  },
  {
    id: "c7", no: "7", section: "C", perspektif: "Proses",
    kpi: "Replanting RSUP PKB, ASD dan GHS",
    satuan: "ha/bulan", formula: "Rata-Rata", bobot: "3%",
    definisi: "Luas area kelapa yang telah di replanting sesuai target yang direncanakan",
    source: "Laporan RSUP PKB, ASD, GHS", baseline2025: "1.226,50", target2026: "2.473,20", polaritas: "Maximize",
    detailFormula: "Realisasi luas area yang telah di replanting / Target area replanting",
    keterangan: "",
    scope: "RSUP Perkebunan, RSUP ASD, GHS", trackingPeriod: "Bulanan",
    coo: "FC", gmVgmIndustry: "", gmVgmPerkebunan: "CC", gmAsd: "CC", gmRstm: "CC", gmGhs: "CC",
  },
  {
    id: "c8", no: "8", section: "C", perspektif: "Proses",
    kpi: "Coconut Fertilizer Application (TM & TBM)",
    satuan: "kg/Bulan", formula: "Rata-rata", bobot: "3%",
    definisi: "Tingkat realisasi pemupukan kelapa sesuai standar direkomendasikan oleh ASD",
    source: "Laporan ASD", baseline2025: "N/A", target2026: "4.610.094", polaritas: "Maximize",
    detailFormula: "Realisasi area pemupukan kelapa yang berhasil dilakukan / Target rekomendasi dari ASD",
    keterangan: "",
    scope: "RSUP Perkebunan", trackingPeriod: "Bulanan",
    coo: "FC", gmVgmIndustry: "FC", gmVgmPerkebunan: "", gmAsd: "", gmRstm: "", gmGhs: "",
  },
  // ── D. Be Employer of Choices — 9% ────────────────────────────────────────
  {
    id: "c9a", no: "9a", section: "D", perspektif: "Learning & Growth",
    kpi: "Employee Turn Over",
    satuan: "Jumlah", formula: "Nilai Akhir", bobot: "3%",
    definisi: "Jumlah karyawan keluar dibandingkan total karyawan aktif dalam periode tertentu",
    source: "Laporan HRD", baseline2025: "937", target2026: "837", polaritas: "Minimize",
    detailFormula: "Jumlah karyawan keluar pada periode tertentu",
    keterangan: "",
    scope: "RSUP Group", trackingPeriod: "Bulanan",
    coo: "FC", gmVgmIndustry: "FC", gmVgmPerkebunan: "FC", gmAsd: "FC", gmRstm: "FC", gmGhs: "FC",
  },
  {
    id: "c9b", no: "9b", section: "D", perspektif: "Learning & Growth",
    kpi: "Employee Engagement Score",
    satuan: "%/Tahun", formula: "Nilai Akhir", bobot: "2%",
    definisi: "Mengukur tingkat keterikatan emosional, komitmen, motivasi, dan kepuasan karyawan terhadap pekerjaan dan organisasi",
    source: "Laporan HRD", baseline2025: "83%", target2026: "84%", polaritas: "Maximize",
    detailFormula: "(Jumlah skor aktual / jumlah skor maksimal) x 100%; Jumlah skor maksimal = jumlah pertanyaan x skor tertinggi x jumlah responden",
    keterangan: "",
    scope: "RSUP Group", trackingPeriod: "Tahunan",
    coo: "FC", gmVgmIndustry: "PC", gmVgmPerkebunan: "PC", gmAsd: "PC", gmRstm: "PC", gmGhs: "PC",
  },
  {
    id: "c9c", no: "9c", section: "D", perspektif: "Learning & Growth",
    kpi: "MT For Industry & Plantations",
    satuan: "Batch", formula: "Nilai Akhir", bobot: "2%",
    definisi: "Jumlah Batch TMT yang berhasil dijalankan dalam satu tahun",
    source: "Laporan HRD", baseline2025: "5", target2026: "6", polaritas: "Maximize",
    detailFormula: "Jumlah MT Perkebunan + Jumlah MT Industri",
    keterangan: "",
    scope: "RSUP Group", trackingPeriod: "Tahunan",
    coo: "FC", gmVgmIndustry: "PC", gmVgmPerkebunan: "PC", gmAsd: "PC", gmRstm: "PC", gmGhs: "PC",
  },
  {
    id: "c9d", no: "9d", section: "D", perspektif: "Learning & Growth",
    kpi: "Hard & Soft Skill Training",
    satuan: "Jumlah", formula: "Nilai Akhir", bobot: "2%",
    definisi: "Jumlah training yang dilaksanakan dalam satu tahun",
    source: "Laporan HRD", baseline2025: "1.758", target2026: "1.722", polaritas: "Maximize",
    detailFormula: "Jumlah Training Perkebunan + Jumlah Training Industri",
    keterangan: "",
    scope: "RSUP Group", trackingPeriod: "Tahunan",
    coo: "FC", gmVgmIndustry: "PC", gmVgmPerkebunan: "PC", gmAsd: "PC", gmRstm: "PC", gmGhs: "PC",
  },
  // ── E. Be Partner of Choices — 6% ─────────────────────────────────────────
  {
    id: "c10a", no: "10a", section: "E", perspektif: "Customer",
    kpi: "Customer Complain",
    satuan: "Kasus/bulan", formula: "Jumlah", bobot: "2%",
    definisi: "Jumlah kasus ketidakpuasan pelanggan terhadap produk, layanan, atau pengalaman yang diterima konsumen",
    source: "Laporan QA", baseline2025: "11", target2026: "8", polaritas: "Minimize",
    detailFormula: "Jumlah complaint dari pelanggan yang diterima perusahaan",
    keterangan: "",
    scope: "RSUP Industry", trackingPeriod: "Bulanan",
    coo: "FC", gmVgmIndustry: "FC", gmVgmPerkebunan: "", gmAsd: "", gmRstm: "", gmGhs: "",
  },
  {
    id: "c10b", no: "10b", section: "E", perspektif: "Customer",
    kpi: "Customer Incidents >50jt",
    satuan: "Jumlah", formula: "Jumlah", bobot: "2%",
    definisi: "Jumlah insiden pelanggan yang berdampak finansial besar (di atas Rp50 juta) dalam periode tertentu",
    source: "Laporan QA", baseline2025: "1", target2026: "0", polaritas: "Minimize",
    detailFormula: "Jumlah Customer Incidents dengan nilai kerugian > Rp50.000.000",
    keterangan: "",
    scope: "RSUP Industry", trackingPeriod: "Bulanan",
    coo: "FC", gmVgmIndustry: "PC", gmVgmPerkebunan: "", gmAsd: "", gmRstm: "", gmGhs: "",
  },
  {
    id: "c11", no: "11", section: "E", perspektif: "Customer",
    kpi: "3rd Party Certification",
    satuan: "Nilai Akhir", formula: "Nilai Akhir", bobot: "2%",
    definisi: "Tingkat kepatuhan dan keberlangsungan sertifikasi dari pihak ketiga yang relevan dengan bisnis perusahaan (seperti ISO, dll)",
    source: "Laporan QS", baseline2025: "100%", target2026: "100%", polaritas: "Maximize",
    detailFormula: "Jumlah sertifikasi Perusahaan ≥ Jumlah sertifikasi Industri; Pencapaian = Jumlah Sertifikasi aktif / Jumlah Sertifikasi yang Dipersyaratkan",
    keterangan: "",
    scope: "RSUP Group", trackingPeriod: "Tahunan",
    coo: "FC", gmVgmIndustry: "PC", gmVgmPerkebunan: "PC", gmAsd: "PC", gmRstm: "PC", gmGhs: "PC",
  },
  {
    id: "c12a", no: "12a", section: "E", perspektif: "Customer",
    kpi: "Pro-Active CSR Program linked to Business Growth",
    satuan: "Jumlah", formula: "Nilai Akhir", bobot: "0%",
    definisi: "Persentase program CSR yang secara langsung mendukung pertumbuhan bisnis perusahaan (branding, market access, revenue, dll)",
    source: "Laporan TRRA", baseline2025: "5", target2026: "4", polaritas: "Maximize",
    detailFormula: "Jumlah Perusahaan ≥ Jumlah Program CSR yang Terkait Business Growth / Total Program CSR",
    keterangan: "",
    scope: "RSUP Perkebunan, GHS, RSTM", trackingPeriod: "Tahunan",
    coo: "FC", gmVgmIndustry: "PC", gmVgmPerkebunan: "PC", gmAsd: "PC", gmRstm: "PC", gmGhs: "PC",
  },
  {
    id: "c12b", no: "12b", section: "E", perspektif: "Customer",
    kpi: "10:1 Ratio Positive Over Negative Media",
    satuan: "Konten/Berita", formula: "Jumlah", bobot: "0%",
    definisi: "Perbandingan jumlah pemberitaan media positif dibandingkan pemberitaan negatif tentang perusahaan",
    source: "Laporan Comcom", baseline2025: "6:1", target2026: "6:1", polaritas: "Maximize",
    detailFormula: "Jumlah Perusahaan ≥ Jumlah Berita Positif / Jumlah Berita Negatif",
    keterangan: "",
    scope: "RSUP Group, RSTM", trackingPeriod: "Bulanan",
    coo: "FC", gmVgmIndustry: "PC", gmVgmPerkebunan: "PC", gmAsd: "PC", gmRstm: "PC", gmGhs: "PC",
  },
  // ── F. Regulatory Compliance — 0% ─────────────────────────────────────────
  {
    id: "c13a", no: "13a", section: "F", perspektif: "Proses",
    kpi: "Completed Process HGU RSUP PKB",
    satuan: "%/Tahun", formula: "Rata Rata", bobot: "0%",
    definisi: "Persentase penyelesaian proses HGU RSUP PKB sesuai tahapan dan target yang ditentukan dalam satu tahun",
    source: "Laporan Legal", baseline2025: "100%", target2026: "100%", polaritas: "Minimize",
    detailFormula: "Total tahapan HGU RSUP PKB yang selesai / Total tahapan HGU RSUP PKB yang Ditargetkan",
    keterangan: "",
    scope: "RSUP PKB", trackingPeriod: "Bulanan",
    coo: "FC", gmVgmIndustry: "", gmVgmPerkebunan: "PC", gmAsd: "", gmRstm: "", gmGhs: "",
  },
  {
    id: "c13b", no: "13b", section: "F", perspektif: "Proses",
    kpi: "Completed Process HGU RSTM",
    satuan: "%/Tahun", formula: "Rata Rata", bobot: "0%",
    definisi: "Persentase penyelesaian proses pengerjaan HGU RSTM 03 sampai tahap akhir dalam periode satu tahun",
    source: "Laporan Legal", baseline2025: "100%", target2026: "100%", polaritas: "Minimize",
    detailFormula: "Total tahapan HGU RSTM 03 yang selesai / Total tahapan HGU RSTM 03 yang Ditargetkan",
    keterangan: "",
    scope: "RSTM", trackingPeriod: "Bulanan",
    coo: "FC", gmVgmIndustry: "", gmVgmPerkebunan: "", gmAsd: "", gmRstm: "PC", gmGhs: "",
  },
  {
    id: "c14", no: "14", section: "F", perspektif: "Proses",
    kpi: "SIA/SIO/SILO Compliance",
    satuan: "%/Tahun", formula: "Jumlah", bobot: "0%",
    definisi: "Tingkat kepatuhan kepemilikan dan keaktifan SIA, SIO, dan SILO yang wajib dimiliki perusahaan selama satu tahun",
    source: "Laporan SAP", baseline2025: "51%", target2026: "85%", polaritas: "Minimize",
    detailFormula: "Jumlah SIA/SIO/SILO yang valid dan aktif / Total SIA/SIO/SILO yang Ditargetkan",
    keterangan: "",
    scope: "RSUP Group", trackingPeriod: "Bulanan",
    coo: "FC", gmVgmIndustry: "PC", gmVgmPerkebunan: "PC", gmAsd: "PC", gmRstm: "PC", gmGhs: "PC",
  },
  {
    id: "c15a", no: "15a", section: "F", perspektif: "Proses",
    kpi: "Completed Proses Pelepasan HGU GHS 1",
    satuan: "%/Tahun", formula: "Nilai Akhir", bobot: "0%",
    definisi: "Persentase penyelesaian pelepasan HGU GHS 01 sesuai target dan rencana tahunan",
    source: "Laporan Pertanahan IUP", baseline2025: "75%", target2026: "75%", polaritas: "Minimize",
    detailFormula: "Tahapan pelepasan HGU GHS 01 yang selesai / Total tahapan pelepasan HGU GHS 01",
    keterangan: "",
    scope: "GHS", trackingPeriod: "Tahunan",
    coo: "FC", gmVgmIndustry: "", gmVgmPerkebunan: "", gmAsd: "", gmRstm: "", gmGhs: "PC",
  },
  {
    id: "c15b", no: "15b", section: "F", perspektif: "Proses",
    kpi: "Completed Proses HGU IUP",
    satuan: "%/Tahun", formula: "Nilai Akhir", bobot: "0%",
    definisi: "Persentase penyelesaian pengurusan IUP dalam lingkup RSUP Perkebunan",
    source: "Laporan Pertanahan IUP", baseline2025: "0%", target2026: "100%", polaritas: "Minimize",
    detailFormula: "Total IUP yang Wajib dimiliki / Total IUP Wajib",
    keterangan: "",
    scope: "RSUP Perkebunan", trackingPeriod: "Bulanan",
    coo: "FC", gmVgmIndustry: "", gmVgmPerkebunan: "PC", gmAsd: "", gmRstm: "", gmGhs: "",
  },
  {
    id: "c15c", no: "15c", section: "F", perspektif: "Proses",
    kpi: "Completed Proses Hak Guna Usaha seluas 12.946 Ha",
    satuan: "%/Tahun", formula: "Rata Rata", bobot: "0%",
    definisi: "Persentase penyelesaian pengurusan Hak Guna Usaha seluas 12.946 Ha",
    source: "Laporan Legal", baseline2025: "40%", target2026: "100%", polaritas: "Minimize",
    detailFormula: "Realisasi proses / progress penyelesaian permohonan HGU",
    keterangan: "",
    scope: "RSTM", trackingPeriod: "Bulanan",
    coo: "FC", gmVgmIndustry: "", gmVgmPerkebunan: "", gmAsd: "", gmRstm: "PC", gmGhs: "",
  },
];

// ─── Constants ────────────────────────────────────────────────────────────────

// ─── Master KPI hook ─────────────────────────────────────────────────────────

function useMasterKpi(): MasterKpiStore {
  const [master, setMaster] = useState<MasterKpiStore>(() => loadMasterKpi());
  useEffect(() => {
    const refresh = () => setMaster(loadMasterKpi());
    window.addEventListener("storage", refresh);
    window.addEventListener(MASTER_KPI_UPDATED_EVENT, refresh);
    window.addEventListener(MASTER_COMPANY_UPDATED_EVENT, refresh);
    window.addEventListener("pa-auth-updated", refresh);
    window.addEventListener("pa-db-hydrated", refresh);
    return () => {
      window.removeEventListener("storage", refresh);
      window.removeEventListener(MASTER_KPI_UPDATED_EVENT, refresh);
      window.removeEventListener(MASTER_COMPANY_UPDATED_EVENT, refresh);
      window.removeEventListener("pa-auth-updated", refresh);
      window.removeEventListener("pa-db-hydrated", refresh);
    };
  }, []);
  return master;
}

// ─── Section alphabet options (A – L) ────────────────────────────────────────


const PERSPEKTIF_OPTIONS = ["Finansial", "Proses", "Environment, Health & Safety", "Customer", "Learning & Growth"];
const FORMULA_OPTIONS = ["Jumlah", "Rata-Rata", "Nilai Akhir"];

const SATUAN_UNIT_OPTIONS = ["%", "Temuan", "Hari", "Kasus", "Rp Juta", "Rp Miliar", "Jumlah"];
const SATUAN_PERIODE_OPTIONS = ["Bulan", "Triwulan", "Tahun"];

const BOBOT_OPTIONS = [
  "0%", "1%", "2%", "3%", "4%",
  "5%", "10%", "15%", "20%", "25%",
  "30%", "35%", "40%", "45%", "50%",
];

const SECTION_BOBOT_OPTIONS = ["0%","1%","2%","3%","4%","5%","6%","7%","8%","9%","10%","12%","15%","20%","25%","30%","35%","40%","45%","50%","55%","60%","65%"];

const POLARITAS_OPTIONS: { value: Polaritas; label: string }[] = [
  { value: "Maximize",  label: "Maximize"  },
  { value: "Minimize",  label: "Minimize"  },
  { value: "Stabilize", label: "Stabilize" },
];

const PERSP_COLOR: Record<string, string> = {
  Finansial: "text-blue-700",
  Proses: "text-purple-700",
  "Environment, Health & Safety": "text-green-700",
  Customer: "text-orange-700",
  "Learning & Growth": "text-pink-700",
};

const W_NO = 84;
const W_PERSP = 140;
const W_KPI = 270;
const W_AKSI = 128;
const inputCls = "text-sm bg-white border border-slate-200/90 rounded-lg px-3 py-2 outline-none focus:border-[#1A284F] focus:ring-2 focus:ring-[#1A284F]/10 w-full shadow-2xs transition-all";

// ─── Shared field wrapper ─────────────────────────────────────────────────────

type FieldTone = "indigo" | "sky" | "violet" | "emerald" | "amber" | "teal" | "rose";

const FIELD_TONE_STYLES: Record<FieldTone, { wrap: string; dot: string; label: string }> = {
  indigo:  { wrap: "bg-gradient-to-br from-indigo-50/70 via-white to-indigo-50/30 border-indigo-200/80 focus-within:border-indigo-400 focus-within:ring-2 focus-within:ring-indigo-500/10", dot: "bg-indigo-500", label: "text-indigo-950/85" },
  sky:     { wrap: "bg-gradient-to-br from-sky-50/70 via-white to-sky-50/30 border-sky-200/80 focus-within:border-sky-400 focus-within:ring-2 focus-within:ring-sky-500/10", dot: "bg-sky-500", label: "text-sky-950/85" },
  violet:  { wrap: "bg-gradient-to-br from-violet-50/65 via-white to-violet-50/25 border-violet-200/80 focus-within:border-violet-400 focus-within:ring-2 focus-within:ring-violet-500/10", dot: "bg-violet-500", label: "text-violet-950/85" },
  emerald: { wrap: "bg-gradient-to-br from-emerald-50/70 via-white to-emerald-50/25 border-emerald-200/80 focus-within:border-emerald-400 focus-within:ring-2 focus-within:ring-emerald-500/10", dot: "bg-emerald-500", label: "text-emerald-950/85" },
  amber:   { wrap: "bg-gradient-to-br from-amber-50/70 via-white to-amber-50/25 border-amber-200/80 focus-within:border-amber-400 focus-within:ring-2 focus-within:ring-amber-500/10", dot: "bg-amber-500", label: "text-amber-950/85" },
  teal:    { wrap: "bg-gradient-to-br from-teal-50/70 via-white to-teal-50/25 border-teal-200/80 focus-within:border-teal-400 focus-within:ring-2 focus-within:ring-teal-500/10", dot: "bg-teal-500", label: "text-teal-950/85" },
  rose:    { wrap: "bg-gradient-to-br from-rose-50/60 via-white to-rose-50/20 border-rose-200/80 focus-within:border-rose-400 focus-within:ring-2 focus-within:ring-rose-500/10", dot: "bg-rose-500", label: "text-rose-950/85" },
};

function inferFieldTone(label: string): FieldTone {
  const l = label.toLowerCase();
  if (l.includes("bobot")) return "emerald";
  if (l.includes("baseline") || l.includes("target")) return "amber";
  if (l.includes("formula") || l.includes("polaritas") || l.includes("periode")) return "violet";
  if (l.includes("source") || l.includes("keterangan") || l.includes("cascad") || l.includes("scope")) return "teal";
  if (l.includes("kpi") || l.includes("definisi")) return "sky";
  return "indigo";
}

export const SUB_KPI_SOFT_TAG_CLASSES = [
  "bg-sky-50 text-sky-800 border-sky-200",
  "bg-teal-50 text-teal-800 border-teal-200",
  "bg-amber-50 text-amber-800 border-amber-200",
  "bg-emerald-50 text-emerald-800 border-emerald-200",
  "bg-cyan-50 text-cyan-800 border-cyan-200",
  "bg-slate-100 text-slate-700 border-slate-200",
] as const;

function Field({ label, tone, errorText, children }: { label: string; tone?: FieldTone; errorText?: string; children: React.ReactNode }) {
  const t = FIELD_TONE_STYLES[tone ?? inferFieldTone(label)];
  const hasErr = Boolean(errorText);
  return (
    <div className={`flex flex-col gap-1.5 rounded-xl p-3.5 transition-all shadow-2xs ${hasErr ? "bg-rose-50/75 border border-rose-300 ring-1 ring-rose-100" : `border ${t.wrap}`}`}>
      <label className={`inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide ${hasErr ? "text-rose-800" : t.label}`}>
        <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${hasErr ? "bg-rose-500" : t.dot}`} />
        <span>{label}</span>
      </label>
      {children}
      {hasErr && (
        <p className="text-[11px] font-medium text-rose-700 leading-snug mt-0.5">{errorText}</p>
      )}
    </div>
  );
}

function sortSatuanUnitOptions(opts: string[]): string[] {
  const unique = Array.from(new Set(opts.map((s) => String(s ?? "").trim()).filter(Boolean)));
  const rest = unique.filter((s) => s !== "%").sort((a, b) => a.localeCompare(b, "id"));
  return ["%", ...rest];
}

function sortSatuanPeriodeOptions(opts: string[]): string[] {
  const unique = Array.from(
    new Set(
      opts
        .map((p) => String(p ?? "").trim())
        .filter((p) => p && p.toLowerCase() !== "hari"),
    ),
  );
  if (!unique.some((p) => p.toLowerCase() === "bulan")) unique.push("Bulan");
  return unique.sort((a, b) => a.localeCompare(b, "id"));
}

function SatuanField({ value, onChange, unitOptions, periodeOptions, errorText }: {
  value: string; onChange: (v: string) => void;
  unitOptions?: string[]; periodeOptions?: string[];
  errorText?: string;
}) {
  const sep = value.indexOf("/");
  const unit   = sep >= 0 ? value.slice(0, sep).trim() : value.trim();
  const rawPeriode = sep >= 0 ? value.slice(sep + 1).trim() : "";
  const periode = rawPeriode || "Bulan";

  const combine = (u: string, p: string) => onChange(u && p ? `${u}/${p}` : u ? u : p ? `/${p}` : "");
  const baseUOpts = sortSatuanUnitOptions(unitOptions ?? SATUAN_UNIT_OPTIONS);
  const uOpts = unit && !baseUOpts.includes(unit) ? [unit, ...baseUOpts] : baseUOpts;
  const basePOpts = sortSatuanPeriodeOptions(periodeOptions ?? SATUAN_PERIODE_OPTIONS);
  const pOpts = periode && !basePOpts.includes(periode) ? [periode, ...basePOpts] : basePOpts;
  const hasErr = Boolean(errorText);

  return (
    <div className={`flex flex-col gap-1.5 rounded-xl p-3.5 transition-all shadow-2xs ${hasErr ? "bg-rose-50/75 border border-rose-300 ring-1 ring-rose-100" : `border ${FIELD_TONE_STYLES.violet.wrap}`}`}>
      <label className={`inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide ${hasErr ? "text-rose-800" : FIELD_TONE_STYLES.violet.label}`}>
        <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${hasErr ? "bg-rose-500" : FIELD_TONE_STYLES.violet.dot}`} />
        <span>Satuan / Periode *</span>
      </label>
      <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2">
        <select
          value={unit}
          onChange={(e) => combine(e.target.value, e.target.value ? (periode || "Bulan") : "")}
          className={`${inputCls} ${hasErr ? "border-rose-300 bg-white text-rose-900" : ""}`}
        >
          <option value="">— Satuan —</option>
          {uOpts.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
        <span className="text-sm font-black text-violet-700 px-0.5 select-none">/</span>
        <select
          value={periode}
          onChange={(e) => {
            if (unit) combine(unit, e.target.value);
            else onChange(`/${e.target.value}`);
          }}
          className={`${inputCls} ${hasErr ? "border-rose-300 bg-white text-rose-900" : ""}`}
        >
          {pOpts.map((p) => <option key={p} value={p}>{p}</option>)}
        </select>
      </div>
      {hasErr && (
        <p className="text-[11px] font-medium text-rose-700 leading-snug mt-0.5">{errorText}</p>
      )}
    </div>
  );
}

function moveKpiItemAcrossSections(
  list: KPISetting[],
  itemId: string,
  dir: "up" | "down",
): KPISetting[] {
  const sections = Array.from(new Set(list.map((i) => i.section || "A"))).sort();
  const grouped: Record<string, KPISetting[]> = {};
  sections.forEach((s) => {
    grouped[s] = list.filter((i) => (i.section || "A") === s).map((i) => ({ ...i }));
  });
  let foundSecIdx = -1;
  let foundRowIdx = -1;
  sections.forEach((s, si) => {
    const ri = grouped[s].findIndex((r) => r.id === itemId);
    if (ri >= 0) {
      foundSecIdx = si;
      foundRowIdx = ri;
    }
  });
  if (foundSecIdx < 0 || foundRowIdx < 0) return list;

  const curSec = sections[foundSecIdx];
  const curRows = grouped[curSec];
  if (dir === "up") {
    if (foundRowIdx > 0) {
      const tmp = curRows[foundRowIdx - 1];
      curRows[foundRowIdx - 1] = curRows[foundRowIdx];
      curRows[foundRowIdx] = tmp;
    } else if (foundSecIdx > 0) {
      const prevSec = sections[foundSecIdx - 1];
      const prevRows = grouped[prevSec];
      const refRow = prevRows[0];
      const [moved] = curRows.splice(foundRowIdx, 1);
      moved.section = prevSec;
      moved.sectionAlphabet = `${prevSec}.`;
      if (refRow?.sectionLabel) moved.sectionLabel = refRow.sectionLabel;
      if (refRow?.sectionBobot) moved.sectionBobot = refRow.sectionBobot;
      prevRows.push(moved);
    } else {
      return list;
    }
  } else {
    if (foundRowIdx < curRows.length - 1) {
      const tmp = curRows[foundRowIdx + 1];
      curRows[foundRowIdx + 1] = curRows[foundRowIdx];
      curRows[foundRowIdx] = tmp;
    } else if (foundSecIdx < sections.length - 1) {
      const nextSec = sections[foundSecIdx + 1];
      const nextRows = grouped[nextSec];
      const refRow = nextRows[0];
      const [moved] = curRows.splice(foundRowIdx, 1);
      moved.section = nextSec;
      moved.sectionAlphabet = `${nextSec}.`;
      if (refRow?.sectionLabel) moved.sectionLabel = refRow.sectionLabel;
      if (refRow?.sectionBobot) moved.sectionBobot = refRow.sectionBobot;
      nextRows.unshift(moved);
    } else {
      return list;
    }
  }

  const usesAlphaPrefix = list.some((r) => /^[A-Z]+\.\d+/i.test(String(r.no ?? "").trim()));
  let globalCounter = 1;
  const flattened: KPISetting[] = [];
  for (const s of sections) {
    grouped[s].forEach((row, idx) => {
      const nextNo = usesAlphaPrefix ? `${s}.${idx + 1}` : String(globalCounter++);
      flattened.push({ ...row, no: nextNo });
    });
  }
  return flattened;
}

// ─── Bobot validation ────────────────────────────────────────────────────────

const SECTION_BOBOT_LIMIT: Record<string, number> = { A: 20, B: 80 };

function parsePctNum(val?: string | number | null): number {
  if (typeof val === "number") return Number.isFinite(val) ? val : 0;
  const cleaned = String(val ?? "").replace("%", "").replace(",", ".").trim();
  const parsed = parseFloat(cleaned);
  return Number.isFinite(parsed) ? parsed : 0;
}

export function formatPctNum(val: number): string {
  const rounded = Math.round(val * 100) / 100;
  return Number.isInteger(rounded) ? String(rounded) : String(rounded);
}

/**
 * Membangun daftar pilihan dropdown bobot ("1%", "2%", ... s/d batas sisa kuota `maxPct`)
 * sehingga hanya memunculkan angka sisa yang valid dan tidak melebihi batas kuota.
 */
function buildRemainingBobotOptions(
  minPct: number,
  maxPct: number,
  currentVal?: string,
  allowZero = false,
): string[] {
  const safeMax = Math.max(0, Math.floor(maxPct + 1e-6));
  const safeMin = Math.max(allowZero ? 0 : 1, Math.ceil(minPct - 1e-6));
  const numSet = new Set<number>();
  if (allowZero && minPct <= 1e-6) {
    numSet.add(0);
  }
  for (let v = safeMin; v <= safeMax; v += 1) {
    if (v >= 0 && v <= safeMax) numSet.add(v);
  }
  // Jika maxPct memiliki pecahan desimal (mis. 7.5%), sertakan nilai batas sisa persisnya
  const roundedMax = Math.round(maxPct * 100) / 100;
  if (roundedMax > 0 && roundedMax >= minPct - 1e-6) {
    numSet.add(roundedMax);
  }
  if (currentVal !== undefined && currentVal !== "") {
    const curNum = Math.round(parsePctNum(currentVal) * 100) / 100;
    if (curNum >= (allowZero ? 0 : Math.min(safeMin, curNum)) && curNum <= roundedMax + 1e-6) {
      numSet.add(curNum);
    }
  }
  return Array.from(numSet)
    .sort((a, b) => a - b)
    .map((n) => `${formatPctNum(n)}%`);
}

export function resolveEffectiveSectionBobotNum(
  items: KPISetting[],
  sec: string,
  isCorporate: boolean,
  editedSectionBobots?: Record<string, string>,
): number {
  const edited = editedSectionBobots?.[sec];
  if (edited !== undefined && edited !== "") {
    return parsePctNum(edited);
  }
  const secRows = items.filter((i) => i.section === sec);
  const explicit = secRows.find((i) => i.sectionBobot !== undefined && i.sectionBobot !== "")?.sectionBobot;
  if (explicit !== undefined && explicit !== "") {
    return parsePctNum(explicit);
  }
  if (isCorporate) {
    const metaBobot = (CORP_SECTION_META as Record<string, { bobot?: string }>)[sec]?.bobot;
    if (metaBobot !== undefined && metaBobot !== "") {
      return parsePctNum(metaBobot);
    }
  } else if (SECTION_BOBOT_LIMIT[sec] !== undefined) {
    return SECTION_BOBOT_LIMIT[sec];
  }
  return secRows.reduce((sum, i) => sum + parsePctNum(i.bobot), 0);
}

function calcAllSectionsBobotSum(
  items: KPISetting[],
  isCorporate: boolean,
  editedSectionBobots?: Record<string, string>,
  excludeSection?: string,
): number {
  const uniqueSecs = Array.from(new Set(items.map((i) => i.section).filter(Boolean)));
  let sum = 0;
  for (const sec of uniqueSecs) {
    if (excludeSection && sec === excludeSection) continue;
    sum += resolveEffectiveSectionBobotNum(items, sec, isCorporate, editedSectionBobots);
  }
  return Math.round(sum * 100) / 100;
}

function normalizeKpiTitleKey(kpiText?: string): string {
  return String(kpiText ?? "")
    .trim()
    .replace(/\s+/g, " ")
    .toLowerCase();
}

function normalizeKpiNoKey(raw?: string): string {
  return String(raw ?? "")
    .trim()
    .replace(/\s+/g, "")
    .replace(/\.+$/, "")
    .toLowerCase();
}

function findDuplicateKpiNoIds(items: KPISetting[]): Set<string> {
  const byNo = new Map<string, string[]>();
  for (const item of items) {
    const key = normalizeKpiNoKey(item.no);
    if (!key) continue;
    const list = byNo.get(key) ?? [];
    list.push(item.id);
    byNo.set(key, list);
  }
  const dupIds = new Set<string>();
  for (const ids of byNo.values()) {
    if (ids.length > 1) {
      ids.forEach((id) => dupIds.add(id));
    }
  }
  return dupIds;
}

function findDuplicateKpiTitleIds(items: KPISetting[]): Set<string> {
  const byTitle = new Map<string, string[]>();
  for (const item of items) {
    const key = normalizeKpiTitleKey(item.kpi);
    if (!key) continue;
    const list = byTitle.get(key) ?? [];
    list.push(item.id);
    byTitle.set(key, list);
  }
  const dupIds = new Set<string>();
  for (const ids of byTitle.values()) {
    if (ids.length > 1) {
      ids.forEach((id) => dupIds.add(id));
    }
  }
  return dupIds;
}

function evaluateKpiSettingSubmitStatus(
  items: KPISetting[],
  isCorporate: boolean,
  editedSectionBobots?: Record<string, string>,
  options?: { requireAttachment?: boolean; attachmentCount?: number },
): { canSubmit: boolean; isBobotValid: boolean; totalSectionBobot: number; totalItemBobot: number; reasons: string[] } {
  if (items.length === 0) {
    const emptyReasons = ["Belum ada KPI. Tambahkan KPI terlebih dahulu hingga Total Bobot mencapai 100%."];
    if (options?.requireAttachment && (options.attachmentCount ?? 0) === 0) {
      emptyReasons.push("Lampiran KPI wajib diunggah (format Excel atau PDF) sebelum Submit KPI.");
    }
    return {
      canSubmit: false,
      isBobotValid: false,
      totalSectionBobot: 0,
      totalItemBobot: 0,
      reasons: emptyReasons,
    };
  }
  const reasons: string[] = [];
  const bobotReasons: string[] = [];
  const dupNoIds = findDuplicateKpiNoIds(items);
  if (dupNoIds.size > 0) {
    reasons.push("No KPI sama, pastikan tidak ada No KPI yang sama");
  }
  const dupIds = findDuplicateKpiTitleIds(items);
  if (dupIds.size > 0) {
    reasons.push("judul KPI sama, pastikan tidak ada judul KPI yang sama");
  }
  const totalSectionBobot = calcAllSectionsBobotSum(items, isCorporate, editedSectionBobots);
  const totalItemBobot = Math.round(items.reduce((s, i) => s + parsePctNum(i.bobot), 0) * 100) / 100;

  if (Math.round(totalSectionBobot * 100) !== 10000) {
    const diff = Math.abs(100 - totalSectionBobot);
    const msg =
      totalSectionBobot < 100
        ? `Total bobot semua Section saat ini ${formatPctNum(totalSectionBobot)}% (kurang ${formatPctNum(diff)}% dari 100%).`
        : `Total bobot semua Section saat ini ${formatPctNum(totalSectionBobot)}% (melebihi 100% sebesar ${formatPctNum(diff)}%).`;
    bobotReasons.push(msg);
    reasons.push(msg);
  }

  const uniqueSecs = Array.from(new Set(items.map((i) => i.section).filter(Boolean))).sort();
  for (const sec of uniqueSecs) {
    const secLimit = resolveEffectiveSectionBobotNum(items, sec, isCorporate, editedSectionBobots);
    const subSum = Math.round(calcSubSectionBobot(items, sec) * 100) / 100;
    if (Math.round(subSum * 100) !== Math.round(secLimit * 100)) {
      const msg = `Section ${sec}: total bobot Sub Section ${formatPctNum(subSum)}% belum tepat sama dengan bobot Section ${formatPctNum(secLimit)}%.`;
      bobotReasons.push(msg);
      reasons.push(msg);
    }
  }

  if (Math.round(totalItemBobot * 100) !== 10000) {
    const msg = `Total Bobot seluruh KPI saat ini ${formatPctNum(totalItemBobot)}% — wajib tepat 100% sebelum Submit KPI.`;
    bobotReasons.push(msg);
    reasons.push(msg);
  }

  const emptyTargetRows = items.filter((i) => !String(i.target2026 ?? "").trim());
  if (emptyTargetRows.length > 0) {
    reasons.push(
      `Target ${KPI_CYCLE_YEAR} belum dilengkapi pada KPI No. ${emptyTargetRows.map((r) => r.no || "—").join(", ")}.`,
    );
  }

  const unadjustedUploadRows = items.filter((i) => Boolean(i.needsUploadTargetAdjustment));
  if (unadjustedUploadRows.length > 0) {
    reasons.push(
      `Wajib penyesuaian target untuk tracking bulanan pada KPI hasil Upload Excel (No. ${unadjustedUploadRows.map((r) => r.no || "—").join(", ")} — ditandai kuning pada tabel). Klik ikon Edit di kolom Target.`,
    );
  }

  if (options?.requireAttachment && (options.attachmentCount ?? 0) === 0) {
    reasons.push("Lampiran KPI wajib diunggah (format Excel atau PDF) sebelum Submit KPI.");
  }

  return {
    canSubmit: reasons.length === 0,
    isBobotValid: bobotReasons.length === 0,
    totalSectionBobot,
    totalItemBobot,
    reasons,
  };
}

function SubmitKpiGateButton({
  canSubmit,
  reasons,
  onConfirmSubmit,
  size = "md",
}: {
  canSubmit: boolean;
  reasons: string[];
  onConfirmSubmit: () => void;
  size?: "sm" | "md";
}) {
  const [tipOpen, setTipOpen] = useState(false);
  const isSm = size === "sm";

  if (canSubmit) {
    return (
      <button
        type="button"
        onClick={onConfirmSubmit}
        className={`flex items-center gap-1.5 rounded-lg font-semibold bg-[#1A284F] text-white hover:bg-[#131d3b] transition-colors ${
          isSm ? "px-3.5 py-1.5 text-xs" : "px-4 py-2 text-sm"
        }`}
      >
        <Send className={isSm ? "w-3.5 h-3.5" : "w-4 h-4"} /> Submit KPI
      </button>
    );
  }

  return (
    <Tooltip open={tipOpen} onOpenChange={setTipOpen}>
      <TooltipTrigger asChild>
        <span
          tabIndex={0}
          role="button"
          aria-disabled="true"
          onMouseEnter={() => setTipOpen(true)}
          onMouseLeave={() => setTipOpen(false)}
          onClick={(e) => {
            e.preventDefault();
            setTipOpen((prev) => !prev);
          }}
          className="inline-flex outline-none"
        >
          <span
            className={`flex items-center gap-1.5 rounded-lg font-semibold bg-[#1A284F] text-white opacity-45 cursor-not-allowed select-none ${
              isSm ? "px-3.5 py-1.5 text-xs" : "px-4 py-2 text-sm"
            }`}
          >
            <Send className={isSm ? "w-3.5 h-3.5" : "w-4 h-4"} /> Submit KPI
          </span>
        </span>
      </TooltipTrigger>
      <TooltipContent side="top" align="end" className="max-w-sm bg-[#1A284F] text-white p-3.5 rounded-xl shadow-xl z-[70]">
        <p className="text-xs font-bold mb-1.5 text-amber-300">Belum dapat Submit KPI Setting:</p>
        <ul className="list-disc pl-4 space-y-1 text-[11px] leading-relaxed text-white/95">
          {reasons.map((r, idx) => (
            <li key={idx}>{r}</li>
          ))}
        </ul>
      </TooltipContent>
    </Tooltip>
  );
}

function calcSectionBobot(items: KPISetting[], section: string, excludeId?: string): number {
  return items
    .filter((i) => i.section === section && i.id !== excludeId)
    .reduce((sum, i) => sum + parsePctNum(i.bobot), 0);
}

function calcTotalBobot(items: KPISetting[], excludeId?: string): number {
  return items
    .filter((i) => i.id !== excludeId)
    .reduce((sum, i) => sum + parsePctNum(i.bobot), 0);
}

// Sum of unique sectionBobots across all sections (for corporate/division KPIs)
function calcTotalSectionBobot(items: KPISetting[], excludeSection?: string): number {
  return calcAllSectionsBobotSum(items, true, undefined, excludeSection);
}

// Sum of KPI bobots within a section (for sub-section validation)
function calcSubSectionBobot(items: KPISetting[], section: string, excludeId?: string): number {
  return items
    .filter((i) => i.section === section && i.id !== excludeId)
    .reduce((sum, i) => sum + parsePctNum(i.bobot), 0);
}

type BobotConflictItem = { no: string; label: string; bobot: string };

type BobotViolation =
  | { kind: "global";          totalUsed: number; remaining: number; conflictItems?: BobotConflictItem[] }
  | { kind: "section";         section: string;   remaining: number; conflictItems?: BobotConflictItem[] }
  | { kind: "section_bobot";   totalUsed: number; remaining: number; conflictItems?: BobotConflictItem[] }
  | { kind: "sub_section_bobot"; sectionLabel: string; sectionLimit: number; remaining: number; conflictItems?: BobotConflictItem[] };

function BobotExceededModal({ violation, onClose }: { violation: BobotViolation; onClose: () => void }) {
  const remaining = violation.remaining;

  let headline: React.ReactNode;
  let directionLabel: string;

  if (violation.kind === "global") {
    headline = (
      <>
        <p className="text-gray-700 text-sm font-medium">
          Total bobot seluruh KPI tidak boleh melebihi <span className="text-[#1A284F] font-bold">100%</span>.
        </p>
        <p className="text-gray-500 text-sm mt-1">
          Sudah terpakai: <span className="font-bold text-red-600">{violation.totalUsed.toFixed(0)}%</span>
          {" — "}Sisa tersedia:{" "}
          <span className={`font-bold ${remaining <= 0 ? "text-red-600" : "text-green-600"}`}>{remaining.toFixed(0)}%</span>
        </p>
      </>
    );
    directionLabel = "Kurangi bobot pada salah satu KPI berikut:";
  } else if (violation.kind === "section") {
    const label = violation.section === "A" ? "Objective KPI (Section A)" : violation.section === "B" ? "Functional KPI (Section B)" : `Section ${violation.section}`;
    const limit = SECTION_BOBOT_LIMIT[violation.section] ?? 100;
    headline = (
      <>
        <p className="text-gray-700 text-sm font-medium">
          Bobot melebihi batas <span className="text-[#1A284F] font-bold">{label}</span> (maks. {limit}%).
        </p>
        <p className="text-gray-500 text-sm mt-1">
          Sisa tersedia:{" "}
          <span className={`font-bold ${remaining <= 0 ? "text-red-600" : "text-green-600"}`}>{remaining.toFixed(0)}%</span>
        </p>
      </>
    );
    directionLabel = "Kurangi bobot pada salah satu KPI berikut:";
  } else if (violation.kind === "section_bobot") {
    headline = (
      <>
        <p className="text-gray-700 text-sm font-medium">
          Total <span className="text-[#1A284F] font-bold">Section Bobot</span> tidak boleh melebihi <span className="font-bold">100%</span>.
        </p>
        <p className="text-gray-500 text-sm mt-1">
          Sudah terpakai: <span className="font-bold text-red-600">{violation.totalUsed.toFixed(0)}%</span>
          {" — "}Sisa tersedia:{" "}
          <span className={`font-bold ${remaining <= 0 ? "text-red-600" : "text-green-600"}`}>{remaining.toFixed(0)}%</span>
        </p>
      </>
    );
    directionLabel = "Kurangi Section Bobot pada section berikut:";
  } else {
    headline = (
      <>
        <p className="text-gray-700 text-sm font-medium">
          Total bobot KPI <span className="text-[#1A284F] font-bold">{violation.sectionLabel}</span> tidak boleh melebihi Section Bobot ({violation.sectionLimit}%).
        </p>
        <p className="text-gray-500 text-sm mt-1">
          Sisa tersedia:{" "}
          <span className={`font-bold ${remaining <= 0 ? "text-red-600" : "text-green-600"}`}>{remaining.toFixed(0)}%</span>
        </p>
      </>
    );
    directionLabel = "Kurangi bobot pada salah satu KPI berikut:";
  }

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 px-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md">
        {/* Header */}
        <div className="flex flex-col items-center px-6 pt-7 pb-5 border-b border-gray-100 text-center">
          <div className="w-14 h-14 rounded-full bg-red-50 flex items-center justify-center mb-4">
            <svg className="w-7 h-7 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v4m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
            </svg>
          </div>
          <h3 className="font-bold text-gray-900 text-lg mb-3">Bobot Melebihi Batas</h3>
          <div className="text-left w-full">{headline}</div>
        </div>

        {/* Conflict items + directions */}
        {violation.conflictItems && violation.conflictItems.length > 0 && (
          <div className="px-6 py-4 border-b border-gray-100">
            <p className="text-[11px] font-bold text-gray-500 uppercase tracking-wide mb-2">{directionLabel}</p>
            <div className="flex flex-col gap-1.5 max-h-44 overflow-y-auto">
              {violation.conflictItems.map((item, i) => (
                <div key={i} className="flex items-center justify-between gap-3 px-3 py-2 rounded-lg bg-red-50 border border-red-100">
                  <div className="min-w-0 flex-1">
                    <span className="text-[10px] font-bold text-red-500 mr-1.5">No.{item.no}</span>
                    <span className="text-xs text-gray-700 break-words">{item.label}</span>
                  </div>
                  <span className="text-xs font-bold text-red-700 bg-red-100 px-2 py-0.5 rounded-full shrink-0">{item.bobot}</span>
                </div>
              ))}
            </div>
            <p className="text-[11px] text-gray-400 mt-3 leading-relaxed">
              Buka <span className="font-semibold text-gray-600">Edit</span> pada KPI yang ingin dikurangi bobotnya, kemudian simpan perubahan.
            </p>
          </div>
        )}

        <div className="px-6 py-4 flex justify-center">
          <button
            onClick={onClose}
            className="px-8 py-2.5 rounded-full bg-[#1A284F] text-white text-sm font-semibold hover:bg-[#131d3b] transition-colors"
          >
            OK, Koreksi Bobot
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Modals ───────────────────────────────────────────────────────────────────

function ConfirmModal({ onCancel, onConfirm, validateMode = false }: { onCancel: () => void; onConfirm: () => void; validateMode?: boolean }) {
  void validateMode;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 backdrop-blur-xs">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-100 p-7 max-w-md w-full mx-4 text-center">
        <div className="w-14 h-14 rounded-2xl bg-[#1A284F]/10 border border-[#1A284F]/15 flex items-center justify-center mx-auto mb-4">
          <Send className="w-6 h-6 text-[#1A284F]" />
        </div>
        <h3 className="font-bold text-[#1A284F] text-lg mb-2">Konfirmasi Submit KPI Setting</h3>
        <p className="text-slate-600 text-sm leading-relaxed mb-6">
          Apakah Anda yakin mengirimkan data KPI setting ini?
        </p>
        <div className="flex gap-3 justify-center">
          <button
            type="button"
            onClick={onCancel}
            className="px-5 py-2.5 rounded-xl border border-rose-200 bg-rose-50/70 text-sm font-semibold text-rose-700 hover:bg-rose-100 transition-colors cursor-pointer"
          >
            Batalkan
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="px-5 py-2.5 rounded-xl bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700 shadow-xs transition-colors cursor-pointer"
          >
            Ya, Yakin
          </button>
        </div>
      </div>
    </div>
  );
}

function SuccessModal({ onClose, validateMode = false }: { onClose: () => void; validateMode?: boolean }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div className="bg-white rounded-2xl shadow-xl p-8 max-w-sm w-full mx-4 text-center">
        <div className="w-14 h-14 rounded-full bg-green-50 flex items-center justify-center mx-auto mb-4">
          <CheckCircle2 className="w-7 h-7 text-green-600" />
        </div>
        <h3 className="font-bold text-gray-900 text-lg mb-2">Submitted Successfully</h3>
        <p className="text-gray-500 text-sm mb-6">
          {validateMode
            ? "KPI Setting has been submitted for validation."
            : "KPI Setting has been submitted for approval."}
        </p>
        <button onClick={onClose} className="px-8 py-2 rounded-full bg-[#1A284F] text-white text-sm font-semibold hover:bg-[#131d3b] transition-colors">Done</button>
      </div>
    </div>
  );
}

// ─── Edit Request Modals ─────────────────────────────────────────────────────


function EditRequestModal({ onCancel, onConfirm, owner }: { onCancel: () => void; onConfirm: (reason: string) => void; owner?: ManagedUser }) {
  const resolvedEditApprovers = resolveEditRequestApprovers(owner);
  const EDIT_APPROVERS = resolvedEditApprovers.length > 0 ? resolvedEditApprovers : [{ label: "Approver", name: "Belum ada approver terdaftar", role: "Reg No AP1/AP2 kosong — hubungi HR ICF" }];
  const [reason, setReason] = useState("");
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-amber-50 flex items-center justify-center">
              <FileEdit className="w-4.5 h-4.5 text-amber-600" style={{ width: 18, height: 18 }} />
            </div>
            <div>
              <h3 className="font-bold text-[#1A284F] text-base leading-tight">Request Edit KPI</h3>
              <p className="text-[11px] text-gray-400">Kirim permintaan edit ke approver</p>
            </div>
          </div>
          <button onClick={onCancel} className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors">
            <X className="w-4 h-4 text-gray-400" />
          </button>
        </div>

        <div className="px-6 py-5 flex flex-col gap-4">
          {/* Approvers */}
          <div className="flex flex-col gap-2">
            <p className="text-[11px] font-bold uppercase tracking-wide text-gray-400">Request akan dikirim ke</p>
            <div className="flex flex-col gap-2">
              {EDIT_APPROVERS.map((a) => (
                <div key={a.label} className="flex items-center gap-3 px-3 py-2.5 rounded-xl bg-[#1A284F]/5 border border-[#1A284F]/10">
                  <div className="w-8 h-8 rounded-full bg-[#1A284F] flex items-center justify-center shrink-0">
                    <UserCircle2 className="w-4 h-4 text-white" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-[#1A284F]">{a.name}</p>
                    <p className="text-[10px] text-gray-500">{a.label} · {a.role}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Reason */}
          <div className="flex flex-col gap-1.5">
            <label className="text-[11px] font-bold uppercase tracking-wide text-gray-400">
              Alasan Permintaan Edit <span className="text-red-500 normal-case font-normal">*wajib diisi</span>
            </label>
            <textarea
              rows={4}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Tuliskan alasan Anda meminta perubahan pada KPI yang telah disubmit…"
              className="text-sm border border-gray-200 rounded-xl px-4 py-3 outline-none focus:border-[#1A284F] resize-none leading-relaxed placeholder:text-gray-400 transition-colors"
            />
            <p className="text-[10px] text-gray-400 text-right">{reason.length} karakter</p>
          </div>
        </div>

        {/* Footer */}
        <div className="flex gap-3 justify-end px-6 py-4 border-t border-gray-100">
          <button
            onClick={onCancel}
            className="px-5 py-2 rounded-full border border-gray-200 text-sm font-semibold text-gray-600 hover:bg-gray-50 transition-colors"
          >
            Batal
          </button>
          <button
            onClick={() => reason.trim() && onConfirm(reason)}
            disabled={!reason.trim()}
            className="flex items-center gap-2 px-5 py-2 rounded-full bg-amber-500 text-white text-sm font-semibold hover:bg-amber-600 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            <Send className="w-3.5 h-3.5" /> Kirim Request
          </button>
        </div>
      </div>
    </div>
  );
}

function EditRequestSuccessModal({ onClose, owner }: { onClose: () => void; owner?: ManagedUser }) {
  const resolvedEditApprovers = resolveEditRequestApprovers(owner);
  const EDIT_APPROVERS = resolvedEditApprovers.length > 0 ? resolvedEditApprovers : [{ label: "Approver", name: "Belum ada approver terdaftar", role: "Reg No AP1/AP2 kosong — hubungi HR ICF" }];
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
      <div className="bg-white rounded-2xl shadow-2xl p-8 max-w-sm w-full text-center">
        <div className="w-14 h-14 rounded-full bg-amber-50 flex items-center justify-center mx-auto mb-4">
          <CheckCircle2 className="w-7 h-7 text-amber-500" />
        </div>
        <h3 className="font-bold text-gray-900 text-lg mb-2">Request Terkirim</h3>
        <p className="text-gray-500 text-sm mb-1">Permintaan edit KPI telah dikirimkan ke</p>
        <div className="flex flex-col gap-1 mb-6">
          {EDIT_APPROVERS.map((a) => (
            <p key={a.label} className="text-[#1A284F] font-semibold text-sm">{a.name} <span className="text-gray-400 font-normal text-xs">({a.label})</span></p>
          ))}
        </div>
        <button onClick={onClose} className="px-8 py-2 rounded-full bg-[#1A284F] text-white text-sm font-semibold hover:bg-[#131d3b] transition-colors">
          Done
        </button>
      </div>
    </div>
  );
}

// ─── Edit Target Request ──────────────────────────────────────────────────────

const CURRENT_MONTH_IDX = new Date().getMonth(); // 6 = July 2026



const TARGET_EDIT_CATEGORIES = ["Faktor Internal", "Faktor Eksternal", "Other"] as const;

// section label for KPI picker
function kpiSectionLabel(section: string): string {
  if (section === "A") return "Objective KPI";
  if (section === "B") return "Functional KPI";
  const meta = (CORP_SECTION_META as Record<string, { label: string } | undefined>)[section];
  return meta?.label ?? `Section ${section}`;
}
function kpiSectionBg(section: string): string {
  if (section === "A") return "bg-blue-50";
  if (section === "B") return "bg-indigo-50";
  const palette = ["bg-violet-50","bg-teal-50","bg-sky-50","bg-cyan-50","bg-fuchsia-50"];
  const idx = section.charCodeAt(0) % palette.length;
  return palette[idx];
}
function kpiSectionText(section: string): string {
  if (section === "A") return "text-blue-700";
  if (section === "B") return "text-indigo-700";
  const palette = ["text-violet-700","text-teal-700","text-sky-700","text-cyan-700","text-fuchsia-700"];
  const idx = section.charCodeAt(0) % palette.length;
  return palette[idx];
}

function EditTargetRequestModal({ items, onCancel, onConfirm, owner }: {
  owner?: ManagedUser;
  items: KPISetting[];

  onCancel: () => void;
  onConfirm: (category: string, reason: string, files: File[], selectedKpis: string[]) => void;
}) {
  const TARGET_EDIT_REQUEST_APPROVER = resolveTargetEditPhase1Approver();
  const TARGET_EDIT_APPROVERS = resolveTargetEditPhase2Chain(owner);
  const [selectedKpis, setSelectedKpis] = useState<string[]>([]);
  const [category, setCategory] = useState("");
  const [reason, setReason] = useState("");
  const [files, setFiles] = useState<File[]>([]);
  const fileRef = useRef<HTMLInputElement>(null);

  const toggleKpi = (id: string) =>
    setSelectedKpis((prev) => prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]);

  const canSubmit = selectedKpis.length > 0 && category.length > 0 && reason.trim().length > 0;
  const showCategorySection = selectedKpis.length > 0;
  const sampleText = category ? `[${category}] karena ada kendala mesin.` : "";

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFiles((prev) => [...prev, ...Array.from(e.target.files ?? [])]);
    e.target.value = "";
  };

  const sections = Array.from(new Set(items.map((i) => i.section))).sort();

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-xl max-h-[92vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-amber-50 flex items-center justify-center">
              <FileEdit style={{ width: 18, height: 18 }} className="text-amber-600" />
            </div>
            <div>
              <h3 className="font-bold text-[#1A284F] text-base leading-tight">Edit [Target] Request</h3>
              <p className="text-[11px] text-gray-400">Pilih KPI, kategori alasan, lalu kirim ke approver</p>
            </div>
          </div>
          <button onClick={onCancel} className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors">
            <X className="w-4 h-4 text-gray-400" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5 flex flex-col gap-5">

          {/* 1 — Approval Flow */}
          <div className="flex flex-col gap-3">
            <p className="text-[11px] font-bold uppercase tracking-wide text-gray-400">Alur Approval</p>

            {/* Phase 1 — Edit Request */}
            <div className="rounded-xl border border-amber-200 bg-amber-50/60 overflow-hidden">
              <div className="px-3 py-1.5 bg-amber-100/70 border-b border-amber-200">
                <p className="text-[10px] font-bold uppercase tracking-wide text-amber-700">Fase 1 — Edit Request</p>
                <p className="text-[10px] text-amber-600 mt-0.5">Request dikirim ke 1 approver untuk mendapat izin edit target</p>
              </div>
              <div className="px-3 py-2.5 flex items-center gap-3">
                <div className="w-7 h-7 rounded-full bg-amber-500 flex items-center justify-center shrink-0">
                  <UserCircle2 className="w-3.5 h-3.5 text-white" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-[11px] font-bold text-[#1A284F]">{TARGET_EDIT_REQUEST_APPROVER.name}</p>
                  <p className="text-[10px] text-gray-500">{TARGET_EDIT_REQUEST_APPROVER.label} · {TARGET_EDIT_REQUEST_APPROVER.role}</p>
                </div>
                <span className="text-[9px] font-bold px-2 py-0.5 rounded-full bg-amber-200 text-amber-800">1 Approver</span>
              </div>
            </div>

            {/* Arrow */}
            <div className="flex items-center gap-2 px-2">
              <div className="flex-1 h-px bg-gray-200" />
              <span className="text-[9px] font-semibold text-gray-400 whitespace-nowrap">Setelah disetujui → edit target</span>
              <div className="flex-1 h-px bg-gray-200" />
            </div>

            {/* Phase 2 — Approval chain detail */}
            <div className="rounded-xl border border-blue-200 bg-blue-50/40 overflow-hidden">
              <div className="px-3 py-1.5 bg-blue-100/60 border-b border-blue-200">
                <p className="text-[10px] font-bold uppercase tracking-wide text-blue-800">Fase 2 — Submit Target yang Diedit</p>
                <p className="text-[10px] text-blue-600 mt-0.5">
                  Approver: {TARGET_EDIT_APPROVERS.map((a) => a.label).join(" → ")}
                </p>
              </div>
              <div className="p-2.5 grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                {TARGET_EDIT_APPROVERS.map((a, i) => {
                  const isVal = a.label.startsWith("Validate");
                  return (
                    <div
                      key={`${a.label}-${i}`}
                      className={`flex items-center gap-2 rounded-lg border px-2.5 py-1.5 ${
                        isVal ? "bg-emerald-50/90 border-emerald-200" : "bg-white border-blue-100"
                      }`}
                    >
                      <div
                        className={`w-5 h-5 rounded-full flex items-center justify-center text-[9px] font-bold text-white shrink-0 ${
                          isVal ? "bg-emerald-600" : "bg-[#1A284F]"
                        }`}
                      >
                        {isVal ? "✓" : i + 1}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-[10px] font-bold text-[#1A284F] truncate">{a.name}</p>
                        <p className="text-[9px] text-gray-500 truncate">{a.label}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Info note */}
            <div className="flex items-start gap-2 px-3 py-2.5 rounded-xl border border-amber-200 bg-amber-50/60">
              <div className="w-4 h-4 rounded-full bg-amber-100 flex items-center justify-center shrink-0 mt-0.5">
                <Paperclip className="w-2.5 h-2.5 text-amber-600" />
              </div>
              <p className="text-[10px] text-amber-700 font-semibold leading-relaxed">
                Siapkan memo dan file pendukung untuk di upload setelah permintaan Edit Target di setujui oleh HR.
              </p>
            </div>
          </div>

          {/* 2 — KPI Picker */}
          <div className="flex flex-col gap-2">
            <p className="text-[11px] font-bold uppercase tracking-wide text-gray-400">
              Pilih KPI yang ingin diedit{" "}
              <span className="text-red-500 normal-case font-normal">* wajib pilih</span>
            </p>
            <div className="rounded-xl border border-gray-200 overflow-hidden">
              {sections.map((sec) => {
                const secItems = items.filter((i) => i.section === sec);
                const bg = kpiSectionBg(sec);
                const tc = kpiSectionText(sec);
                return (
                  <React.Fragment key={sec}>
                    <div className={`px-3 py-2 ${bg} border-b border-gray-100`}>
                      <span className={`text-[10px] font-bold uppercase tracking-wider ${tc}`}>
                        {sec}. {kpiSectionLabel(sec)}
                      </span>
                    </div>
                    {secItems.map((kpi) => {
                      const checked = selectedKpis.includes(kpi.id);
                      return (
                        <label key={kpi.id}
                          className="flex items-start gap-3 px-3 py-2 hover:bg-gray-50 cursor-pointer border-b border-gray-50 last:border-0 select-none"
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleKpi(kpi.id)}
                            className="mt-0.5 accent-[#1A284F] w-3.5 h-3.5 shrink-0"
                          />
                          <div className="flex-1 min-w-0">
                            <span className="text-[11px] font-bold text-[#1A284F] mr-1.5">{kpi.no}</span>
                            <span className="text-[11px] text-gray-700">{kpi.kpi.split("\n")[0]}</span>
                          </div>
                        </label>
                      );
                    })}
                  </React.Fragment>
                );
              })}
            </div>
            {selectedKpis.length > 0 && (
              <p className="text-[10px] text-[#1A284F] font-semibold">{selectedKpis.length} KPI dipilih</p>
            )}
          </div>

          {/* 3 — Category + Reason — revealed after KPI selected */}
          {showCategorySection && (
            <>
              <div className="flex flex-col gap-2">
                <p className="text-[11px] font-bold uppercase tracking-wide text-gray-400">
                  Kategori Alasan <span className="text-red-500 normal-case font-normal">* wajib pilih</span>
                </p>
                <div className="flex gap-2 flex-wrap">
                  {TARGET_EDIT_CATEGORIES.map((cat) => (
                    <button
                      key={cat}
                      onClick={() => setCategory(cat)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                        category === cat
                          ? "bg-[#1A284F] text-white border-[#1A284F]"
                          : "bg-white text-gray-600 border-gray-200 hover:border-[#1A284F] hover:text-[#1A284F]"
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
                {category && (
                  <div className="px-3 py-2 rounded-lg bg-blue-50 border border-blue-200 mt-0.5">
                    <p className="text-[10px] text-blue-600 font-medium mb-0.5">Contoh format alasan:</p>
                    <p className="text-[11px] text-blue-900 font-bold italic">{sampleText}</p>
                  </div>
                )}
              </div>

              {category && (
                <div className="flex flex-col gap-1.5">
                  <label className="text-[11px] font-bold uppercase tracking-wide text-gray-400">
                    Alasan Permintaan Edit <span className="text-red-500 normal-case font-normal">* wajib diisi</span>
                  </label>
                  <div className="flex items-start rounded-xl border border-gray-200 focus-within:border-[#1A284F] transition-colors overflow-hidden">
                    <span className="shrink-0 text-[11px] font-bold text-[#1A284F] bg-[#1A284F]/5 px-3 py-3 border-r border-gray-200 select-none whitespace-nowrap">
                      [{category}]
                    </span>
                    <textarea
                      rows={3}
                      value={reason}
                      onChange={(e) => setReason(e.target.value)}
                      placeholder="karena ada kendala mesin..."
                      className="flex-1 text-sm px-3 py-3 outline-none resize-none leading-relaxed placeholder:text-gray-400 bg-white"
                    />
                  </div>
                  <p className="text-[10px] text-gray-400 text-right">{reason.length} karakter</p>
                </div>
              )}
            </>
          )}
        </div>

        <div className="flex gap-3 justify-end px-6 py-4 border-t border-gray-100 shrink-0">
          <button onClick={onCancel} className="px-5 py-2 rounded-full border border-gray-200 text-sm font-semibold text-gray-600 hover:bg-gray-50 transition-colors">
            Batal
          </button>
          <button
            onClick={() => canSubmit && onConfirm(category, reason, files, selectedKpis)}
            disabled={!canSubmit}
            className="flex items-center gap-2 px-5 py-2 rounded-full bg-amber-500 text-white text-sm font-semibold hover:bg-amber-600 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            <Send className="w-3.5 h-3.5" /> Kirim Request
          </button>
        </div>
      </div>
    </div>
  );
}

function EditTargetSuccessModal({ onClose }: { onClose: () => void }) {
  const TARGET_EDIT_REQUEST_APPROVER = resolveTargetEditPhase1Approver();
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
      <div className="bg-white rounded-2xl shadow-2xl p-8 max-w-sm w-full text-center">
        <div className="w-14 h-14 rounded-full bg-amber-50 flex items-center justify-center mx-auto mb-4">
          <CheckCircle2 className="w-7 h-7 text-amber-500" />
        </div>
        <h3 className="font-bold text-gray-900 text-lg mb-2">Request Terkirim</h3>
        <p className="text-gray-500 text-sm mb-3">Permintaan edit target KPI telah dikirimkan ke</p>
        <div className="flex items-center gap-2.5 px-4 py-3 rounded-xl bg-amber-50 border border-amber-200 mb-2 text-left">
          <div className="w-8 h-8 rounded-full bg-amber-500 flex items-center justify-center shrink-0">
            <UserCircle2 className="w-4 h-4 text-white" />
          </div>
          <div>
            <p className="text-sm font-bold text-[#1A284F]">{TARGET_EDIT_REQUEST_APPROVER.name}</p>
            <p className="text-[11px] text-gray-500">{TARGET_EDIT_REQUEST_APPROVER.label} · {TARGET_EDIT_REQUEST_APPROVER.role}</p>
          </div>
        </div>
        <p className="text-[11px] text-gray-400 mb-6">Setelah disetujui, Anda dapat mengubah target dan submit ulang melalui 4 layer approval.</p>
        <button onClick={onClose} className="px-8 py-2 rounded-full bg-[#1A284F] text-white text-sm font-semibold hover:bg-[#131d3b] transition-colors">
          Done
        </button>
      </div>
    </div>
  );
}

// ─── Monthly Target Edit Modal ────────────────────────────────────────────────

/**
 * Auto-generate sample monthly targets from a KPI's target2026 and formula,
 * so the edit table always has meaningful data to display.
 *
 * Jumlah  → distribute target evenly across 12 months
 * Rata-Rata → repeat target every month (avg = target)
 * Nilai Akhir → place target in Dec only
 * color / ratio → repeat target value every month
 */
function generateSampleMonthlyTargets(item: KPISetting): Record<string, string> {
  const { target2026: t, formula, indicatorMode } = item;
  const mode = indicatorMode ?? "numeric";
  const fLower = formula.toLowerCase();
  const mt: Record<string, string> = {};

  if (mode === "color") {
    if (t) MONTHS_LIST.forEach((m) => { mt[m] = t; });
  } else if (mode === "ratio") {
    if (t) MONTHS_LIST.forEach((m) => { mt[m] = t; });
  } else {
    if (fLower === "nilai akhir") {
      if (t) mt["Dec-26"] = t;
    } else if (fLower.startsWith("rata")) {
      // Rata-Rata: same value every month so avg = target
      if (t) MONTHS_LIST.forEach((m) => { mt[m] = t; });
    } else {
      // Jumlah: distribute evenly (target / 12)
      const num = parseFloat(t);
      if (!isNaN(num)) {
        const monthly = +(num / 12).toFixed(2);
        MONTHS_LIST.forEach((m) => { mt[m] = String(monthly); });
      }
    }
  }
  return mt;
}

function MonthlyTargetEditModal({ items, selectedKpiIds, phase1Category, phase1Reason, ownerUser, onClose, onSubmitted }: {
  items: KPISetting[];
  selectedKpiIds?: string[];
  phase1Category?: string;
  phase1Reason?: string;
  ownerUser: ManagedUser;
  onClose: () => void;
  onSubmitted?: () => void;
}) {
  const TARGET_EDIT_APPROVERS = resolveTargetEditPhase2Chain(ownerUser);
  // Show only selected KPIs when a selection exists; otherwise show all
  const visibleItems = selectedKpiIds && selectedKpiIds.length > 0
    ? items.filter((i) => selectedKpiIds.includes(i.id))
    : items;

  const [editItems, setEditItems] = useState<KPISetting[]>(() =>
    visibleItems.map((item) => {
      const hasData = Object.values(item.monthlyTargets ?? {}).some((v) => v && v.length > 0);
      const mt = hasData ? { ...(item.monthlyTargets ?? {}) } : generateSampleMonthlyTargets(item);
      // Compute Target 2026 from the (possibly generated) monthly targets
      const mode = item.indicatorMode ?? "numeric";
      const computed =
        mode === "color" ? computeColorTarget2026(mt, item.formula, { trackingPeriod: item.trackingPeriod, periodicTargetBlock: item.periodicTargetBlock, blockedMonths: item.blockedMonths }) :
        mode === "ratio" ? computeRatioTarget2026(mt, { trackingPeriod: item.trackingPeriod, periodicTargetBlock: item.periodicTargetBlock, blockedMonths: item.blockedMonths }) :
        computeTarget2026(mt, item.formula, {
          trackingPeriod: item.trackingPeriod,
          periodicTargetBlock: item.periodicTargetBlock,
          blockedMonths: item.blockedMonths,
          baselineSample: item.baseline2025,
          satuan: item.satuan,
          polaritas: item.polaritas,
        });
      return { ...item, monthlyTargets: mt, target2026: computed || item.target2026 };
    })
  );

  const [showSubmitConfirm, setShowSubmitConfirm] = useState(false);
  const [showSubmittedPopup, setShowSubmittedPopup] = useState(false);
  const [submitting, setSubmitting]               = useState(false);
  const [targetSubmitted, setTargetSubmitted]     = useState(false);
  const [ownerComment, setOwnerComment]           = useState("");
  const [supportFiles, setSupportFiles]           = useState<File[]>([]);
  const supportFileRef                            = useRef<HTMLInputElement>(null);

  // Derive sections from visible items
  const sections = Array.from(new Set(editItems.map((i) => i.section))).sort();

  const setMonthTarget = (itemId: string, month: string, val: string) => {
    setEditItems((prev) =>
      prev.map((item) => {
        if (item.id !== itemId) return item;
        const mode = item.indicatorMode ?? "numeric";
        const prevVal = item.monthlyTargets?.[month] ?? "";
        const cleanVal =
          mode === "numeric"
            ? isPercentSatuan(item.satuan)
              ? applyAutoPercentInput(val, prevVal)
              : sanitizeKpiNumericInput(val)
            : val;
        const mt = { ...item.monthlyTargets, [month]: cleanVal };
        const t2026 =
          mode === "color" ? computeColorTarget2026(mt, item.formula, { trackingPeriod: item.trackingPeriod, periodicTargetBlock: item.periodicTargetBlock, blockedMonths: item.blockedMonths }) :
          mode === "ratio" ? computeRatioTarget2026(mt, { trackingPeriod: item.trackingPeriod, periodicTargetBlock: item.periodicTargetBlock, blockedMonths: item.blockedMonths }) :
          computeTarget2026(mt, item.formula, {
            trackingPeriod: item.trackingPeriod,
            periodicTargetBlock: item.periodicTargetBlock,
            blockedMonths: item.blockedMonths,
            baselineSample: item.baseline2025,
            satuan: item.satuan,
            polaritas: item.polaritas,
          });
        return { ...item, monthlyTargets: mt, target2026: t2026 || item.target2026 };
      })
    );
  };

  const pastMonths = MONTHS_LIST.filter((_, i) => i < CURRENT_MONTH_IDX);
  const editableMonths = MONTHS_LIST.filter((_, i) => i >= CURRENT_MONTH_IDX);

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/40 px-4 py-8 overflow-y-auto">
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-[95vw] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-blue-50 flex items-center justify-center">
              <Edit3 style={{ width: 18, height: 18 }} className="text-blue-600" />
            </div>
            <div>
              <h3 className="font-bold text-[#1A284F] text-base leading-tight">Edit Monthly Target</h3>
              <p className="text-[11px] text-gray-400">
                Bulan Jan–{MONTHS_SHORT[CURRENT_MONTH_IDX - 1]} terkunci (masa lalu). Hanya{" "}
                <span className="font-semibold text-blue-600">{MONTHS_SHORT[CURRENT_MONTH_IDX]}–Des</span> yang dapat diedit. Target 2026 otomatis diperbarui.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-3 text-[10px] text-gray-500">
              <span className="flex items-center gap-1"><Lock className="w-3 h-3 text-gray-400" /> Terkunci</span>
              <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-blue-500 inline-block" /> Bulan ini</span>
              <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-green-500 inline-block" /> Berikutnya</span>
            </div>
            <button onClick={onClose} className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors">
              <X className="w-4 h-4 text-gray-400" />
            </button>
          </div>
        </div>

        <div className="overflow-x-auto px-4 py-4">
          <table className="border-collapse text-xs" style={{ minWidth: "1300px" }}>
            <thead>
              <tr className="bg-[#1A284F] text-white">
                <th className="border border-[#1A284F]/30 py-2.5 px-2 text-center font-semibold text-[11px]" style={{ minWidth: 38 }}>No</th>
                <th className="border border-[#1A284F]/30 py-2.5 px-2 font-semibold text-[11px]" style={{ minWidth: 210 }}>KPI</th>
                <th className="border border-[#1A284F]/30 py-2.5 px-2 text-center font-semibold text-[11px]" style={{ minWidth: 68 }}>Formula</th>
                {MONTHS_LIST.map((m, idx) => {
                  const isPast = idx < CURRENT_MONTH_IDX;
                  const isCur = idx === CURRENT_MONTH_IDX;
                  return (
                    <th key={m}
                      className="border border-[#1A284F]/30 py-2 px-1 text-center font-semibold text-[11px]"
                      style={{ minWidth: 72, background: isPast ? "#4b5563" : isCur ? "#1d4ed8" : "#1A284F" }}
                    >
                      <div className="flex items-center justify-center gap-0.5">
                        {isPast && <Lock className="w-2.5 h-2.5 opacity-70" />}
                        {m}
                      </div>
                    </th>
                  );
                })}
                <th className="border border-[#1A284F]/30 py-2.5 px-2 text-center font-semibold text-[11px]" style={{ minWidth: 88, background: "#b45309" }}>
                  Target 2026
                </th>
              </tr>
            </thead>
            <tbody>
              {editItems.length === 0 ? (
                <tr>
                  <td colSpan={3 + MONTHS_LIST.length + 1} className="py-8 text-center text-gray-400 text-sm">Tidak ada KPI dipilih</td>
                </tr>
              ) : sections.map((sec) => {
                const secItems = editItems.filter((i) => i.section === sec);
                const secBg = sec === "A" ? "#dbeafe" : sec === "B" ? "#e0e7ff" : "#f0fdf4";
                const secColor = sec === "A" ? "#1d4ed8" : sec === "B" ? "#4338ca" : "#166534";
                const totalCols = 3 + MONTHS_LIST.length + 1;
                return (
                  <React.Fragment key={sec}>
                    {/* Section header row */}
                    <tr>
                      <td colSpan={totalCols} className="py-1.5 px-3 text-[10px] font-bold uppercase tracking-wider border border-gray-200"
                        style={{ background: secBg, color: secColor }}>
                        {sec}. {kpiSectionLabel(sec)}
                      </td>
                    </tr>
                    {secItems.map((item, ridx) => {
                      const mt = item.monthlyTargets ?? {};
                      const mode = item.indicatorMode ?? "numeric";
                      const rowBg = ridx % 2 === 0 ? "#ffffff" : "#f9fafb";
                      return (
                        <tr key={item.id} style={{ background: rowBg }}>
                          <td className="border border-gray-200 py-2 px-1.5 text-center font-bold text-gray-500 text-[11px]">{item.no}</td>
                          <td className="border border-gray-200 py-2 px-2">
                            <p className="text-[11px] font-medium text-gray-800 leading-snug">{item.kpi.split("\n")[0]}</p>
                          </td>
                          <td className="border border-gray-200 py-2 px-1.5 text-center">
                            <span className="text-[10px] text-gray-500">{item.formula}</span>
                          </td>
                          {MONTHS_LIST.map((month, idx) => {
                            const isPast = idx < CURRENT_MONTH_IDX;
                            const isCur = idx === CURRENT_MONTH_IDX;
                            const isPeriodicBlocked = isMonthBlockedForKpi(item, month);
                            const val = mt[month] ?? "";
                            const cellBg = isPeriodicBlocked ? "#f1f5f9" : isPast ? "#f3f4f6" : isCur ? "#eff6ff" : "#f0fdf4";
                            return (
                              <td key={month} className="border border-gray-200 py-1 px-1 text-center" style={{ background: cellBg }}>
                                {isPeriodicBlocked ? (
                                  <div className="flex items-center justify-center gap-1 text-slate-400">
                                    <Lock className="w-2.5 h-2.5 text-slate-400 shrink-0" />
                                    <span className="text-[10px] font-medium">0 · Inactive</span>
                                  </div>
                                ) : isPast || targetSubmitted ? (
                                  <div className="flex items-center justify-center gap-1">
                                    {isPast && <Lock className="w-2.5 h-2.5 text-gray-300 shrink-0" />}
                                    <span className="text-[10px] text-gray-400">{val || "—"}</span>
                                  </div>
                                ) : mode === "color" ? (
                                  <select value={val} onChange={(e) => setMonthTarget(item.id, month, e.target.value)}
                                    className="w-full text-[10px] border border-gray-200 rounded px-1 py-0.5 outline-none focus:border-blue-400 bg-white">
                                    <option value="">—</option>
                                    {COLOR_BAND_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                                  </select>
                                ) : mode === "ratio" ? (
                                  detectRatioSubType(item) === "custom" ? (
                                    <input
                                      type="text"
                                      value={val}
                                      onChange={(e) => setMonthTarget(item.id, month, sanitizeCustomRatioInput(e.target.value))}
                                      placeholder="2%:10% / 100:200"
                                      className="w-full text-[10px] font-semibold border border-purple-200 rounded px-1 py-0.5 outline-none focus:border-purple-500 bg-white text-purple-700 text-center"
                                    />
                                  ) : (
                                  <select value={val} onChange={(e) => setMonthTarget(item.id, month, e.target.value)}
                                    className="w-full text-[10px] border border-gray-200 rounded px-1 py-0.5 outline-none focus:border-blue-400 bg-white">
                                    <option value="">—</option>
                                    {RATIO_OPTIONS.map((o) => <option key={o} value={o}>{o}</option>)}
                                  </select>
                                  )
                                ) : (
                                  <input type="text" inputMode="decimal" value={val}
                                    onChange={(e) => setMonthTarget(item.id, month, e.target.value)}
                                    placeholder="—"
                                    className={`w-full text-[10px] border rounded px-1 py-0.5 outline-none text-center ${isCur ? "border-blue-300 focus:border-blue-500" : "border-gray-200 focus:border-green-400"}`}
                                    style={{ background: "transparent" }}
                                  />
                                )}
                              </td>
                            );
                          })}
                          <td className="border border-gray-200 py-2 px-1.5 text-center bg-amber-50">
                            <span className="text-[11px] font-bold text-[#1A284F]">{item.target2026 || "—"}</span>
                          </td>
                        </tr>
                      );
                    })}
                  </React.Fragment>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Upload + Approval Info */}
        <div className="flex flex-col gap-4 px-6 py-4 border-t border-gray-100">
          {/* Fase 1 reason — read only */}
          {(phase1Category || phase1Reason) && (
            <div className="flex flex-col gap-1.5">
              <p className="text-[10px] font-bold uppercase tracking-wide text-gray-400">Alasan Permintaan Edit (Fase 1)</p>
              <div className="flex items-start rounded-xl border border-gray-200 bg-gray-50 overflow-hidden">
                {phase1Category && (
                  <span className="shrink-0 text-[11px] font-bold text-[#1A284F] bg-[#1A284F]/5 px-3 py-2.5 border-r border-gray-200 select-none whitespace-nowrap">
                    [{phase1Category}]
                  </span>
                )}
                <p className="flex-1 text-sm px-3 py-2.5 text-gray-600 leading-relaxed">{phase1Reason || "—"}</p>
              </div>
            </div>
          )}

          {/* Komentar / Note Wajib */}
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-bold uppercase tracking-wide text-gray-600">Komentar / Note Perubahan Target</span>
              <span className="text-[10px] text-red-500 font-semibold">* wajib</span>
            </div>
            <textarea
              rows={3}
              value={ownerComment}
              onChange={(e) => setOwnerComment(e.target.value)}
              placeholder="Tuliskan penjelasan detail perubahan target KPI beserta dasar perhitungannya..."
              className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-xs text-gray-800 outline-none focus:border-[#1A284F] resize-none"
            />
          </div>

          {/* File Upload (multiple jpg, pdf) */}
          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-2">
              <Paperclip className="w-3.5 h-3.5 text-gray-400" />
              <span className="text-[11px] font-bold uppercase tracking-wide text-gray-600">Upload Memo &amp; File Pendukung</span>
              <span className="text-[10px] text-gray-400 font-normal normal-case">(multiple file: jpg, pdf)</span>
              <span className="text-[10px] text-red-500 font-semibold">* wajib</span>
            </div>
            <input
              ref={supportFileRef}
              type="file"
              multiple
              accept=".jpg,.jpeg,.pdf"
              onChange={(e) => { setSupportFiles((p) => [...p, ...Array.from(e.target.files ?? [])]); e.target.value = ""; }}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => supportFileRef.current?.click()}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border border-dashed text-xs font-semibold transition-colors w-full justify-center ${
                supportFiles.length === 0
                  ? "border-red-300 text-red-400 hover:border-red-400 hover:bg-red-50"
                  : "border-green-300 text-green-600 hover:border-green-400 hover:bg-green-50"
              }`}
            >
              <Paperclip className="w-3.5 h-3.5" />
              {supportFiles.length === 0 ? "Upload memo dan file pendukung" : `${supportFiles.length} file terlampir — klik untuk tambah`}
              <span className="font-normal opacity-70">jpg · png · pdf</span>
            </button>
            {supportFiles.length > 0 && (
              <div className="flex flex-col gap-1">
                {supportFiles.map((f, i) => (
                  <div key={i} className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-gray-50 border border-gray-200">
                    <Paperclip className="w-3 h-3 text-gray-400 shrink-0" />
                    <span className="text-[11px] text-gray-700 flex-1 truncate">{f.name}</span>
                    <button onClick={() => setSupportFiles((p) => p.filter((_, j) => j !== i))} className="text-gray-400 hover:text-red-500 transition-colors">
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Fase 2 Approval Info — horizontal */}
          <div className="flex flex-col gap-1.5">
            <p className="text-[10px] font-bold uppercase tracking-wide text-gray-400">Approval setelah submit (Fase 2)</p>
            <div className="flex items-center gap-1.5 flex-wrap">
              {TARGET_EDIT_APPROVERS.map((a, i) => {
                const isValidate = a.label.startsWith("Validate");
                return (
                  <React.Fragment key={a.label}>
                    {i > 0 && <span className="text-gray-300 text-xs">→</span>}
                    <div className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-[10px] font-semibold ${isValidate ? "bg-emerald-50 border-emerald-200 text-emerald-700" : "bg-[#1A284F]/5 border-[#1A284F]/10 text-[#1A284F]"}`}>
                      <div className={`w-4 h-4 rounded-full flex items-center justify-center text-[8px] font-bold text-white shrink-0 ${isValidate ? "bg-emerald-500" : "bg-[#1A284F]"}`}>
                        {isValidate ? "✓" : i + 1}
                      </div>
                      <span>{a.label} ({a.name})</span>
                    </div>
                  </React.Fragment>
                );
              })}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between gap-3 px-6 py-4 border-t border-gray-100 shrink-0">
          {/* Pending Approval tag — shown after submit */}
          <div className="min-w-0">
            {targetSubmitted && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-amber-50 border border-amber-300 text-amber-700">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse shrink-0" />
                Pending Approval
              </span>
            )}
          </div>
          <div className="flex gap-3 shrink-0">
            <button onClick={onClose} className="px-5 py-2 rounded-full border border-gray-200 text-sm font-semibold text-gray-600 hover:bg-gray-50 transition-colors">
              {targetSubmitted ? "Tutup" : "Batal"}
            </button>
            {!targetSubmitted && (
              <button
                onClick={() => setShowSubmitConfirm(true)}
                disabled={supportFiles.length === 0 || !ownerComment.trim() || submitting}
                className="flex items-center gap-2 px-5 py-2 rounded-full text-sm font-semibold transition-colors disabled:opacity-40 disabled:cursor-not-allowed bg-[#1A284F] text-white hover:bg-[#131d3b]"
              >
                <Send className="w-3.5 h-3.5" /> Submit Target
              </button>
            )}
          </div>
        </div>

        {/* Confirmation dialog */}
        {showSubmitConfirm && (
          <div className="absolute inset-0 z-10 flex items-center justify-center bg-black/30 rounded-2xl">
            <div className="bg-white rounded-2xl shadow-xl p-7 max-w-sm w-full mx-4 text-center">
              <div className="w-12 h-12 rounded-full bg-[#1A284F]/10 flex items-center justify-center mx-auto mb-3">
                <Send className="w-5 h-5 text-[#1A284F]" />
              </div>
              <h4 className="font-bold text-gray-900 text-base mb-1">Konfirmasi Submit Target</h4>
              <p className="text-gray-500 text-sm mb-5">
                Monthly target yang telah diisi akan dikirimkan ke approver untuk mendapatkan persetujuan. Lanjutkan?
              </p>
              <div className="flex gap-3 justify-center">
                <button
                  onClick={() => setShowSubmitConfirm(false)}
                  className="px-5 py-2 rounded-full border border-gray-200 text-sm font-semibold text-gray-600 hover:bg-gray-50 transition-colors"
                >
                  Batal
                </button>
                <button
                  disabled={submitting}
                  onClick={async () => {
                    setSubmitting(true);
                    try {
                      const uploadedMemo: TargetEditAttachment[] = [];
                      for (const f of supportFiles) {
                        let fileUrl = "";
                        try {
                          const up = await uploadEvidenceFileToSupabase(f, {
                            employeeId: ownerUser.employeeId,
                            employeeName: ownerUser.name,
                            companyUnit: ownerUser.company,
                            division: ownerUser.division || "-",
                            department: ownerUser.department || "-",
                            position: ownerUser.position || "-",
                            moduleType: "KPI Edit Target Memo",
                            period: "2026",
                            month: "All",
                          });
                          fileUrl = up?.url || "";
                        } catch {
                          fileUrl = "";
                        }
                        if (!fileUrl) {
                          fileUrl = await new Promise<string>((resolve) => {
                            const r = new FileReader();
                            r.onload = () => resolve(String(r.result ?? ""));
                            r.onerror = () => resolve("");
                            r.readAsDataURL(f);
                          });
                        }
                        uploadedMemo.push({ name: f.name, size: f.size, type: f.type || "application/octet-stream", url: fileUrl });
                      }
                      const editMap = new Map(editItems.map((i) => [i.id, i]));
                      const merged = items.map((i) => editMap.get(i.id) ?? i);
                      submitTargetEditPhase2({
                        owner: ownerUser,
                        comment: ownerComment.trim(),
                        memoFiles: uploadedMemo,
                        originalItems: items,
                        proposedItems: merged,
                      });
                      setShowSubmitConfirm(false);
                      setTargetSubmitted(true);
                      setShowSubmittedPopup(true);
                    } finally {
                      setSubmitting(false);
                    }
                  }}
                  className="flex items-center gap-2 px-5 py-2 rounded-full bg-[#1A284F] text-white text-sm font-semibold hover:bg-[#131d3b] disabled:opacity-50 transition-colors"
                >
                  <Send className="w-3.5 h-3.5" /> {submitting ? "Mengirim..." : "Ya, Submit"}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Popup Notifikasi Sukses Submit Fase 2 */}
        {showSubmittedPopup && (
          <div className="absolute inset-0 z-20 flex items-center justify-center bg-black/40 rounded-2xl">
            <div className="bg-white rounded-2xl shadow-2xl p-7 max-w-md w-full mx-4 text-center space-y-3">
              <div className="w-14 h-14 rounded-full bg-emerald-50 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-7 h-7 text-emerald-600" />
              </div>
              <h4 className="font-bold text-gray-900 text-lg">Perubahan Target KPI Terkirim</h4>
              <p className="text-xs text-gray-600 leading-relaxed">
                Perubahan target KPI beserta komentar dan <strong>{supportFiles.length} lampiran memo pendukung</strong> berhasil dikirim ke alur persetujuan berjenjang:
              </p>
              <div className="rounded-xl bg-indigo-50/70 border border-indigo-200 px-3.5 py-2.5 text-[11px] font-semibold text-[#1A284F]">
                Approver 1 → Approver 2 → GM ({ownerUser.company}) → Validate (HR ICF)
              </div>
              <button
                type="button"
                onClick={() => {
                  setShowSubmittedPopup(false);
                  onSubmitted?.();
                }}
                className="w-full py-2.5 rounded-full bg-[#1A284F] text-white text-sm font-semibold hover:bg-[#131d3b] transition-colors"
              >
                Selesai
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────


function ColorIndicatorRadio({
  value,
  ratioType = "default",
  onChange,
}: {
  value: IndicatorMode;
  ratioType?: RatioSubType;
  onChange: (mode: IndicatorMode, chosenRatioType?: RatioSubType) => void;
}) {
  const [showRatioTypeModal, setShowRatioTypeModal] = useState(false);
  const options: { mode: IndicatorMode; label: string; desc: string }[] = [
    { mode: "numeric", label: "Numeric",  desc: "Input target as numbers" },
    { mode: "color",   label: "Color",    desc: "Emas / Hijau / Biru / Merah / Hitam" },
    { mode: "ratio",   label: "Ratio",    desc: "Default Rasio, Custom Ratio, atau Rasio Berita (Single Field)" },
  ];
  return (
    <div className={`flex flex-col gap-1.5 rounded-xl border p-3.5 transition-all shadow-2xs ${FIELD_TONE_STYLES.amber.wrap}`}>
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <label className={`inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide ${FIELD_TONE_STYLES.amber.label}`}>
          <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${FIELD_TONE_STYLES.amber.dot}`} />
          <span>Indicator Mode</span>
        </label>
        {value === "ratio" && (
          <button
            type="button"
            onClick={() => setShowRatioTypeModal(true)}
            className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-purple-100 text-purple-800 border border-purple-300 hover:bg-purple-200 transition-colors cursor-pointer"
          >
            <span>
              {ratioType === "news"
                ? "Mode: Rasio Berita (Single Field)"
                : ratioType === "custom"
                ? "Mode: Custom Ratio"
                : "Mode: Default Rasio"}
            </span>
            <span className="underline">Ubah</span>
          </button>
        )}
      </div>
      <div className="flex items-center gap-4 px-4 py-2.5 rounded-xl border border-amber-200/70 bg-white/90">
        {options.map(({ mode, label, desc }) => (
          <label
            key={mode}
            onClick={(e) => {
              if (mode === "ratio") {
                e.preventDefault();
                setShowRatioTypeModal(true);
              }
            }}
            className="flex items-start gap-2.5 cursor-pointer flex-1"
          >
            <input
              type="radio"
              name="indicatorMode"
              checked={value === mode}
              onChange={() => {
                if (mode === "ratio") {
                  setShowRatioTypeModal(true);
                } else {
                  onChange(mode);
                }
              }}
              className="mt-0.5 accent-[#1A284F] w-4 h-4 shrink-0"
            />
            <span className="flex flex-col">
              <span className={`text-xs font-bold ${value === mode ? "text-[#1A284F]" : "text-gray-600"}`}>{label}</span>
              <span className="text-[10px] text-gray-400">{desc}</span>
            </span>
          </label>
        ))}
      </div>
      {showRatioTypeModal && (
        <div
          className="fixed inset-0 z-[90] flex items-center justify-center bg-black/45 p-4"
          onClick={() => setShowRatioTypeModal(false)}
        >
          <div
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl border border-purple-100 flex flex-col gap-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h4 className="text-base font-bold text-[#1A284F]">Pilih Tipe Indicator Ratio</h4>
                <p className="text-xs text-gray-500 mt-0.5">
                  Tentukan format pengisian rasio untuk Baseline dan Monthly Target KPI ini.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowRatioTypeModal(false)}
                className="p-1 rounded-lg text-gray-400 hover:bg-gray-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-1 gap-3">
              <button
                type="button"
                onClick={() => {
                  onChange("ratio", "default");
                  setShowRatioTypeModal(false);
                }}
                className={`text-left rounded-xl border-2 p-4 transition-all cursor-pointer ${
                  value === "ratio" && ratioType === "default"
                    ? "border-purple-500 bg-purple-50/70 ring-2 ring-purple-100"
                    : "border-gray-200 bg-white hover:border-purple-300 hover:bg-purple-50/30"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-[#1A284F]">Default Rasio</span>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-purple-100 text-purple-700">
                    10:1 · 6:1 · 5:1 · 4:1 · 3:1 · 2:1
                  </span>
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  Menggunakan pilihan rasio standar yang sudah tersedia pada dropdown sistem.
                </p>
              </button>
              <button
                type="button"
                onClick={() => {
                  onChange("ratio", "custom");
                  setShowRatioTypeModal(false);
                }}
                className={`text-left rounded-xl border-2 p-4 transition-all cursor-pointer ${
                  value === "ratio" && ratioType === "custom"
                    ? "border-indigo-500 bg-indigo-50/70 ring-2 ring-indigo-100"
                    : "border-gray-200 bg-white hover:border-indigo-300 hover:bg-indigo-50/30"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-[#1A284F]">Custom Ratio</span>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-100 text-indigo-700">
                    Bebas (% / Numerik)
                  </span>
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  Penulisan rasio bebas (persen atau numerik), contoh persen: <strong>2%:10%</strong>, contoh numerik: <strong>100:200</strong>.
                </p>
              </button>
              <button
                type="button"
                onClick={() => {
                  onChange("ratio", "news");
                  setShowRatioTypeModal(false);
                }}
                className={`text-left rounded-xl border-2 p-4 transition-all cursor-pointer ${
                  value === "ratio" && ratioType === "news"
                    ? "border-teal-500 bg-teal-50/70 ring-2 ring-teal-100"
                    : "border-gray-200 bg-white hover:border-teal-300 hover:bg-teal-50/30"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-[#1A284F]">Rasio Berita Positif &amp; Negatif (Single Field)</span>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-teal-100 text-teal-800">
                    POSITIF:NEGATIF
                  </span>
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  Input rasio satu field bilangan bulat (contoh Baseline <strong>4:1</strong>, Target <strong>6:1</strong>, Actual <strong>7:1</strong>). Pencapaian tahunan dihitung dari akumulasi berita positif : berita negatif.
                </p>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function BaselineColorField({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const meta = baselineColorMeta(value);
  const normalizedValue = normalizeKpiColorBandValue(value);
  return (
    <div className={`flex flex-col gap-1.5 rounded-xl border p-3.5 transition-all shadow-2xs ${FIELD_TONE_STYLES.amber.wrap}`}>
      <label className={`inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide ${FIELD_TONE_STYLES.amber.label}`}>
        <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${FIELD_TONE_STYLES.amber.dot}`} />
        <span>{`Baseline ${Number(KPI_CYCLE_YEAR) - 1}`}</span>
      </label>
      <div className="relative">
        <select
          value={normalizedValue || value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full text-sm border rounded-lg px-3 py-2 outline-none appearance-none cursor-pointer font-semibold"
          style={{
            borderColor: meta ? meta.border : "#e5e7eb",
            background: meta ? meta.bg : "white",
            color: meta ? meta.color : "#6b7280",
          }}
        >
          <option value="">— Pilih Warna —</option>
          {value && !normalizedValue && <option value={value}>{value} (tidak valid)</option>}
          {BASELINE_COLOR_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>{o.label}</option>
          ))}
        </select>
        {meta && (
          <span className="absolute right-8 top-1/2 -translate-y-1/2 w-3 h-3 rounded-full pointer-events-none" style={{ background: meta.dot }} />
        )}
      </div>
    </div>
  );
}

function Target2026Field({
  value,
  colorMode,
  ratioMode,
  ratioType = "default",
  monthlyTargets,
  satuan,
  onChange,
  softOrangeHighlight = false,
  softYellowHighlight = false,
  softYellowSourceLabel,
}: {
  value: string; colorMode: boolean; ratioMode?: boolean;
  ratioType?: RatioSubType;
  monthlyTargets?: Record<string, string>;
  satuan?: string;
  onChange?: (val: string) => void;
  softOrangeHighlight?: boolean;
  softYellowHighlight?: boolean;
  softYellowSourceLabel?: string;
}) {
  const meta = colorMode ? resolveKpiColorBandMeta(value) : null;
  const pctSatuan = isPercentSatuan(satuan);
  const orangeWrapCls = softOrangeHighlight
    ? "border-2 border-orange-300 bg-orange-50/50 ring-2 ring-orange-100"
    : "";
  const yellowWrapCls = softYellowHighlight
    ? "border border-amber-200/90 bg-amber-50/45 ring-1 ring-amber-100/70"
    : "";
  const activeHighlightWrap = softYellowHighlight ? yellowWrapCls : softOrangeHighlight ? orangeWrapCls : "";
  const targetYearLabel = `Target ${KPI_CYCLE_YEAR}`;

  if (ratioMode) {
    const hasValue = !!value;
    const { totalP, totalN } = monthlyTargets ? computeRatioSumDisplay(monthlyTargets) : { totalP: 0, totalN: 0 };
    const newsTargetErr = ratioType === "news" ? validateNewsRatioInput(value) : null;
    return (
      <div className={`flex flex-col gap-1.5 rounded-xl p-3.5 transition-all ${activeHighlightWrap}`}>
        <div className="flex items-center justify-between gap-2">
          <label className={`text-[11px] font-bold uppercase tracking-wide ${softYellowHighlight ? "text-amber-800" : "text-gray-500"}`}>{targetYearLabel}</label>
          {softYellowHighlight && !hasValue && (
            <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200">
              Belum diisi · Wajib dilengkapi
            </span>
          )}
        </div>
        <div className={`flex items-center gap-3 px-4 py-2.5 rounded-xl border ${newsTargetErr ? "border-rose-300 bg-rose-50/60" : softYellowHighlight ? (hasValue ? "border-amber-200 bg-white" : "border-amber-200 bg-amber-50/45") : softOrangeHighlight ? "border-orange-300 bg-white" : "border-purple-200 bg-purple-50/40"}`}>
          <span className="text-xl font-black text-purple-700 tracking-tight">
            {hasValue ? value : "—:—"}
          </span>
          {hasValue && ratioType !== "news" && (
            <span className="text-[10px] text-purple-400 font-medium">
              (kumulatif: {totalP}:{totalN})
            </span>
          )}
          {hasValue && ratioType === "news" && (
            <span className="text-[10px] text-teal-700 font-medium">
              (Target Rasio Minimal POSITIF:NEGATIF)
            </span>
          )}
          <span className="ml-auto text-[10px] text-purple-400 font-medium">auto</span>
        </div>
        {newsTargetErr && (
          <p className="text-[11px] font-medium text-rose-700 leading-snug mt-0.5">{newsTargetErr}</p>
        )}
        {softYellowHighlight && (
          <p className="text-[11px] font-medium text-amber-800 bg-amber-50/60 border border-amber-200/80 rounded-lg px-2.5 py-1.5 flex items-center gap-1.5 mt-0.5">
            <AlertCircle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
            Silakan lengkapi Monthly Target agar {targetYearLabel} terisi otomatis.
          </p>
        )}
        {!softYellowHighlight && softOrangeHighlight && (
          <p className="text-[11px] font-medium text-orange-700 flex items-center gap-1.5 mt-0.5">
            <AlertCircle className="w-3.5 h-3.5 text-orange-500 shrink-0" />
            Pastikan sudah sesuai dengan tracking bulanan &amp; target setahun Anda
          </p>
        )}
      </div>
    );
  }

  return (
    <div className={`flex flex-col gap-1.5 rounded-xl p-3.5 transition-all shadow-2xs ${activeHighlightWrap || `border ${FIELD_TONE_STYLES.amber.wrap}`}`}>
      <div className="flex items-center justify-between gap-2">
        <label className={`inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide ${softYellowHighlight ? "text-amber-800" : FIELD_TONE_STYLES.amber.label}`}>
          <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${softYellowHighlight ? "bg-yellow-500" : FIELD_TONE_STYLES.amber.dot}`} />
          <span>{targetYearLabel}</span>
        </label>
        {softYellowHighlight && !value.trim() && (
          <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200">
            Belum diisi · Wajib dilengkapi
          </span>
        )}
      </div>
      {colorMode ? (
        <div
          className="flex items-center gap-2.5 px-4 py-2.5 rounded-lg border text-sm font-bold"
          style={{
            background: meta ? meta.bg : softYellowHighlight ? "#fefce8" : "#f9fafb",
            borderColor: softYellowHighlight ? "#fde047" : softOrangeHighlight ? "#fdba74" : (meta ? meta.border : "#e5e7eb"),
            color: meta ? meta.color : "#9ca3af",
          }}
        >
          {meta ? (
            <>
              <span className="w-3 h-3 rounded-full shrink-0" style={{ background: meta.dot }} />
              {meta.label}
            </>
          ) : (
            <span className="text-gray-400 font-normal italic">Auto-filled from December</span>
          )}
          <span className="ml-auto text-[10px] font-semibold text-gray-400">auto</span>
        </div>
      ) : (
        <div className="relative">
          <input
            type="text"
            inputMode="decimal"
            value={value}
            readOnly={!onChange}
            onChange={
              onChange
                ? (e) => {
                    const el = e.currentTarget;
                    const formatted = pctSatuan
                      ? applyAutoPercentInput(el.value, value)
                      : sanitizeKpiNumericInput(el.value);
                    onChange(formatted);
                    if (pctSatuan && formatted.endsWith("%")) {
                      const pos = Math.max(0, formatted.length - 1);
                      window.requestAnimationFrame(() => {
                        try { el.setSelectionRange(pos, pos); } catch { /* ignore */ }
                      });
                    }
                  }
                : undefined
            }
            className={`text-sm rounded-lg px-3 py-2 pr-14 outline-none w-full text-[#1A284F] font-bold ${onChange ? "focus:border-[#1A284F]" : "cursor-default"} ${
              softYellowHighlight
                ? value.trim()
                  ? "border border-amber-200 bg-white"
                  : "border border-amber-200 bg-amber-50/45"
                : softOrangeHighlight
                ? "border-2 border-orange-300 bg-white"
                : "border border-gray-200 bg-gray-50"
            }`}
            placeholder="Otomatis dari Monthly Target (mendukung . dan ,)"
          />
          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-gray-400 font-medium pointer-events-none">auto</span>
        </div>
      )}
      {softYellowHighlight && (
        <p className="text-[11px] font-medium text-amber-800 bg-amber-50/60 border border-amber-200/80 rounded-lg px-2.5 py-1.5 flex items-center gap-1.5 mt-0.5">
          <AlertCircle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
          Silakan lengkapi Monthly Target agar {targetYearLabel} terisi otomatis.
        </p>
      )}
      {!softYellowHighlight && softOrangeHighlight && (
        <p className="text-[11px] font-medium text-orange-700 flex items-center gap-1.5 mt-0.5">
          <AlertCircle className="w-3.5 h-3.5 text-orange-500 shrink-0" />
          Pastikan sudah sesuai dengan tracking bulanan &amp; target setahun Anda
        </p>
      )}
    </div>
  );
}

function MonthlyTargetTable({
  monthlyTargets,
  formula,
  colorMode,
  ratioMode,
  ratioType = "default",
  onChange,
  trackingPeriod,
  periodicTargetBlock = false,
  blockedMonths,
  onTogglePeriodicBlock,
  onBlockedMonthsChange,
  baselineSample,
  satuan,
  polaritas,
  softOrangeHighlight = false,
  softYellowHighlight = false,
  softYellowSourceLabel,
  targetReferenceValue,
  targetReferenceLabel,
}: {
  monthlyTargets: Record<string, string>;
  formula: string;
  colorMode: boolean;
  ratioMode?: boolean;
  ratioType?: RatioSubType;
  onChange: (mt: Record<string, string>, computed2026: string) => void;
  trackingPeriod?: string;
  periodicTargetBlock?: boolean;
  blockedMonths?: number[];
  onTogglePeriodicBlock?: (nextBlocked: boolean, nextMt: Record<string, string>, computed2026: string) => void;
  onBlockedMonthsChange?: (
    nextBlockedMonths: number[],
    nextPeriodicBlock: boolean,
    nextMt: Record<string, string>,
    computed2026: string,
  ) => void;
  baselineSample?: string;
  satuan?: string;
  polaritas?: Polaritas | string;
  softOrangeHighlight?: boolean;
  softYellowHighlight?: boolean;
  softYellowSourceLabel?: string;
  targetReferenceValue?: string;
  targetReferenceLabel?: string;
}) {
  const pctSatuan = isPercentSatuan(satuan);
  const isStabilize = polaritas === "Stabilize";
  // Melacak kunci bulan pertama yang diisi saat semua bulan aktif sebelumnya masih kosong,
  // sehingga pengetikan berlanjut ("3" -> "32" -> "320") tetap mengisi seluruh bulan aktif,
  // namun begitu user mengedit bulan lain secara spesifik, hanya bulan tersebut yang berubah.
  const autoMirrorSourceKeyRef = useRef<string | null>(null);
  const normPeriod = normalizeTrackingPeriod(trackingPeriod);
  const isPeriodic = isPeriodicTrackingType(normPeriod);
  const blockedIdxSet = resolveEffectiveBlockedMonthSet({
    trackingPeriod: normPeriod,
    periodicTargetBlock,
    blockedMonths,
    monthlyTargets,
  });
  const activeIndices = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].filter((i) => !blockedIdxSet.has(i));
  const activeIdxSet = new Set<number>(activeIndices);
  const firstActiveIdx = activeIndices[0] ?? 0;
  const lastActiveIdx = activeIndices[activeIndices.length - 1] ?? 11;
  const firstActiveKey = MONTHS_LIST[firstActiveIdx] ?? MONTHS_LIST[0];
  const effectiveBlockedArr = Array.from(blockedIdxSet).sort((a, b) => a - b);
  const presetBlockedArr = (() => {
    if (!isPeriodic) return [] as number[];
    const pSet = new Set(getActiveMonthIndicesForPeriod(normPeriod));
    return [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].filter((i) => !pSet.has(i));
  })();
  const hasPresetPeriodRule = presetBlockedArr.length > 0 && presetBlockedArr.length < 12;
  const matchesStandardPreset =
    hasPresetPeriodRule &&
    effectiveBlockedArr.length === presetBlockedArr.length &&
    effectiveBlockedArr.every((v, idx) => v === presetBlockedArr[idx]);

  const computeForTargets = (
    mt: Record<string, string>,
    nextBlockedList: number[],
    nextPeriodicFlag: boolean,
  ): string => {
    const opts = {
      trackingPeriod: normPeriod,
      periodicTargetBlock: nextPeriodicFlag,
      blockedMonths: nextBlockedList,
    };
    if (ratioMode) return computeRatioTarget2026(mt, opts);
    if (colorMode) return computeColorTarget2026(mt, formula, opts);
    return computeTarget2026(mt, formula, {
      ...opts,
      baselineSample,
      satuan,
      polaritas,
    });
  };

  const handleChange = (key: string, val: string) => {
    const prevCellVal = monthlyTargets[key] ?? "";
    const cleanVal =
      ratioMode && ratioType === "news"
        ? sanitizeNewsRatioInput(val)
        : ratioMode && ratioType === "custom"
        ? sanitizeCustomRatioInput(val)
        :
      !colorMode && !ratioMode
        ? pctSatuan
          ? applyAutoPercentInput(val, prevCellVal)
          : sanitizeKpiNumericInput(val)
        : val;
    const otherActiveKeysEmpty = activeIndices
      .map((idx) => MONTHS_LIST[idx])
      .filter((k) => k !== key)
      .every((k) => !String(monthlyTargets[k] ?? "").trim());
    let shouldAutoFill = false;
    if (otherActiveKeysEmpty && cleanVal.trim() !== "") {
      autoMirrorSourceKeyRef.current = key;
      shouldAutoFill = true;
    } else if (autoMirrorSourceKeyRef.current === key) {
      shouldAutoFill = true;
      if (cleanVal.trim() === "") {
        autoMirrorSourceKeyRef.current = null;
      }
    } else {
      autoMirrorSourceKeyRef.current = null;
      if (key === firstActiveKey && (ratioMode || colorMode) && otherActiveKeysEmpty) {
        shouldAutoFill = true;
      }
    }
    const updated = shouldAutoFill
      ? MONTHS_LIST.reduce(
          (acc, k, idx) => ({ ...acc, [k]: activeIdxSet.has(idx) ? cleanVal : "" }),
          { ...monthlyTargets },
        )
      : { ...monthlyTargets, [key]: cleanVal };
    const computed = computeForTargets(updated, effectiveBlockedArr, isPeriodic && matchesStandardPreset);
    onChange(updated, computed);
  };

  const hasAnyFilledMonth = MONTHS_LIST.some((k) => Boolean(String(monthlyTargets[k] ?? "").trim()));
  const handleClearAllMonths = () => {
    autoMirrorSourceKeyRef.current = null;
    const cleared = MONTHS_LIST.reduce<Record<string, string>>((acc, k) => {
      acc[k] = "";
      return acc;
    }, {});
    const computed = computeForTargets(cleared, effectiveBlockedArr, isPeriodic && matchesStandardPreset);
    onChange(cleared, computed);
  };

  const handleToggleSingleMonthInactive = (monthIdx: number) => {
    const nextSet = new Set(blockedIdxSet);
    if (nextSet.has(monthIdx)) {
      nextSet.delete(monthIdx);
    } else {
      if (nextSet.size >= 11) {
        toast.warning("Minimal 1 bulan harus tetap aktif untuk pengisian target dan tracking KPI.");
        return;
      }
      nextSet.add(monthIdx);
    }
    const nextBlockedList = Array.from(nextSet).sort((a, b) => a - b);
    const nextMatchesPreset =
      hasPresetPeriodRule &&
      nextBlockedList.length === presetBlockedArr.length &&
      nextBlockedList.every((v, idx) => v === presetBlockedArr[idx]);
    const cleanedMt: Record<string, string> = {};
    MONTHS_LIST.forEach((mKey, idx) => {
      cleanedMt[mKey] = nextSet.has(idx) ? "" : (monthlyTargets[mKey] ?? "");
    });
    const computed = computeForTargets(cleanedMt, nextBlockedList, nextMatchesPreset);
    if (onBlockedMonthsChange) {
      onBlockedMonthsChange(nextBlockedList, nextMatchesPreset, cleanedMt, computed);
    } else if (onTogglePeriodicBlock) {
      onTogglePeriodicBlock(nextBlockedList.length > 0, cleanedMt, computed);
    } else {
      onChange(cleanedMt, computed);
    }
  };

  const handleTogglePeriodicTag = () => {
    if (!isPeriodic) return;
    const nextBlocked = !matchesStandardPreset;
    const nextActiveSet = new Set<number>(
      nextBlocked ? getActiveMonthIndicesForPeriod(normPeriod) : [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11],
    );
    const nextBlockedList = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].filter((i) => !nextActiveSet.has(i));
    const cleanedMt: Record<string, string> = {};
    MONTHS_LIST.forEach((mKey, idx) => {
      cleanedMt[mKey] = nextActiveSet.has(idx) ? (monthlyTargets[mKey] ?? "") : "";
    });
    const computed = computeForTargets(cleanedMt, nextBlockedList, nextBlocked);
    if (onBlockedMonthsChange) {
      onBlockedMonthsChange(nextBlockedList, nextBlocked, cleanedMt, computed);
    } else if (onTogglePeriodicBlock) {
      onTogglePeriodicBlock(nextBlocked, cleanedMt, computed);
    } else {
      onChange(cleanedMt, computed);
    }
  };

  const firstActiveShort = MONTHS_SHORT[firstActiveIdx] ?? "Jan";
  const lastActiveShort = MONTHS_SHORT[lastActiveIdx] ?? "Dec";
  const hasAnyBlockedMonth = blockedIdxSet.size > 0;
  const ruleHint = ratioMode
    ? `Pilih ${firstActiveShort} → auto isi bulan aktif`
    : colorMode
    ? `Pilih ${firstActiveShort} → auto isi bulan aktif`
    : formula === "Jumlah"      ? `Target ${KPI_CYCLE_YEAR} = Sum (${hasAnyBlockedMonth ? "Jan–Dec · Inactive = 0" : "Jan–Dec"})`
    : formula === "Rata-Rata"   ? `Target ${KPI_CYCLE_YEAR} = Average (${hasAnyBlockedMonth ? "12 Bulan · Inactive = 0" : "Jan–Dec"})`
    : formula === "Nilai Akhir" ? `Target ${KPI_CYCLE_YEAR} = ${blockedIdxSet.has(11) ? "0 (Des Inactive)" : `${lastActiveShort} value`}`
    : "";
  const hasAnyEmptyMonth = activeIndices.some((idx) => !(monthlyTargets[MONTHS_LIST[idx]] ?? "").trim());

  return (
    <div className={`flex flex-col gap-1.5 ${softYellowHighlight ? "rounded-xl border border-amber-200/90 bg-amber-50/45 ring-1 ring-amber-100/70 p-3.5" : softOrangeHighlight ? "rounded-xl border-2 border-orange-300 bg-orange-50/50 ring-2 ring-orange-100 p-3.5" : ""}`}>
      {Boolean(targetReferenceValue && String(targetReferenceValue).trim()) && (
        <div className="flex items-center justify-between gap-2 flex-wrap px-3 py-2 rounded-lg bg-indigo-50/80 border border-indigo-200/90 text-xs mb-0.5">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-bold text-[#1A284F]">
              {targetReferenceLabel || `Referensi Target ${KPI_CYCLE_YEAR}`}:
            </span>
            {isKnownKpiColorBandValue(String(targetReferenceValue)) ? (
              <ColorValueBadge value={String(targetReferenceValue)} />
            ) : (
              <span
                className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-extrabold border shadow-2xs ${
                  ratioMode
                    ? "bg-purple-100 text-purple-800 border-purple-300"
                    : "bg-[#1A284F] text-white border-[#1A284F]"
                }`}
              >
                {targetReferenceValue}
              </span>
            )}
          </div>
          <span className="text-[11px] text-indigo-700 font-medium">
            Acuan pengisian Monthly Target dari kolom Target {KPI_CYCLE_YEAR}
          </span>
        </div>
      )}
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-2 flex-wrap">
          <label className={`text-[11px] font-bold uppercase tracking-wide ${softYellowHighlight ? "text-amber-800" : softOrangeHighlight ? "text-orange-800" : "text-gray-500"}`}>Monthly Target</label>
          {isStabilize && !colorMode && !ratioMode && (
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-800 border border-emerald-200">
              Polaritas Stabilize: isi rentang bawah–atas (contoh: {pctSatuan ? "1.5%-2.5% atau 15%-25%" : "15-25 atau 85-90"})
            </span>
          )}
          {isPeriodic && hasPresetPeriodRule && (
              <button
                type="button"
                onClick={handleTogglePeriodicTag}
                className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border transition-all cursor-pointer ${
                  matchesStandardPreset
                    ? "bg-teal-50 text-teal-800 border-teal-300 ring-2 ring-teal-100 shadow-2xs"
                    : "bg-sky-50/90 text-sky-700 border-sky-200 hover:bg-sky-100"
                }`}
                title={`Klik untuk ${matchesStandardPreset ? "membuka kembali semua bulan" : `mengaktifkan hanya bulan akhir setiap ${normPeriod}`}`}
              >
                <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${matchesStandardPreset ? "bg-teal-600" : "bg-sky-500"}`} />
                <span>Tracking per {normPeriod}</span>
                {matchesStandardPreset && <CheckCircle2 className="w-3 h-3 text-teal-600 shrink-0" />}
              </button>
          )}
          <span className="text-[11px] text-slate-600 font-medium">
            Klik tag <strong className="text-emerald-700">Active</strong> / <strong className="text-rose-700">Inactive</strong> di atas kolom bulan untuk mengatur bulan aktif (bulan Inactive bernilai 0 pada rumus Target, read-only &amp; tidak memicu RCA saat tracking)
          </span>
          {softYellowHighlight && hasAnyEmptyMonth && (
            <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200">
              Belum diisi · Wajib dilengkapi
            </span>
          )}
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          {ruleHint && (
            <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${
              ratioMode ? "text-purple-700 bg-purple-50 border-purple-200"
              : colorMode ? "text-emerald-700 bg-emerald-50 border-emerald-200"
              : "text-blue-600 bg-blue-50 border-blue-100"
            }`}>
              {ruleHint}
            </span>
          )}
          <button
            type="button"
            disabled={!hasAnyFilledMonth}
            onClick={handleClearAllMonths}
            title="Kosongkan seluruh field bulan pada Monthly Target"
            className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold border border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
          >
            <RotateCcw className="w-2.5 h-2.5" />
            <span>Clear</span>
          </button>
        </div>
      </div>
      <div className={`overflow-x-auto rounded-xl ${softYellowHighlight ? "border border-amber-200 bg-white" : softOrangeHighlight ? "border-2 border-orange-300 bg-white" : "border border-gray-200"}`}>
        <table className="border-collapse w-full text-xs" style={{ minWidth: 680 }}>
          <thead>
              <tr className="bg-slate-50/90 border-b border-gray-200">
                {MONTHS_SHORT.map((m, i) => {
                  const isBlockedMonth = blockedIdxSet.has(i);
                  return (
                    <th key={`inactive-tag-${m}`} className="border border-gray-200 py-1.5 px-1 text-center">
                      <button
                        type="button"
                        onClick={() => handleToggleSingleMonthInactive(i)}
                        title={
                          isBlockedMonth
                            ? `Bulan ${m} Inactive (dihitung bernilai 0 · read-only & tidak memicu RCA saat tracking) — Klik untuk mengubah menjadi Active`
                            : `Bulan ${m} Active — Klik untuk mengubah menjadi Inactive (bernilai 0 · read-only & tidak memicu RCA saat tracking)`
                        }
                        className={`inline-flex items-center justify-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border transition-all cursor-pointer select-none ${
                          isBlockedMonth
                            ? "bg-rose-600 text-white border-rose-600 shadow-2xs ring-2 ring-rose-100 hover:bg-rose-700"
                            : "bg-emerald-50 text-emerald-700 border-emerald-300 hover:bg-rose-50 hover:text-rose-700 hover:border-rose-300"
                        }`}
                      >
                        {isBlockedMonth ? (
                          <Lock className="w-2.5 h-2.5 shrink-0" />
                        ) : (
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
                        )}
                        <span>{isBlockedMonth ? "Inactive" : "Active"}</span>
                      </button>
                    </th>
                  );
                })}
              </tr>
            <tr className="bg-[#1A284F]/5">
              {MONTHS_SHORT.map((m, i) => {
                const isBlockedMonth = blockedIdxSet.has(i);
                const isActivePeriodicMonth = hasAnyBlockedMonth && activeIdxSet.has(i);
                return (
                  <th
                    key={m}
                    className={`border border-gray-200 py-2 px-1 text-center font-bold text-[11px] ${
                      isBlockedMonth
                        ? "bg-slate-100 text-slate-400 line-through"
                        : isActivePeriodicMonth
                        ? "bg-teal-50/80 text-teal-900"
                        : !colorMode && !ratioMode && i === 11
                        ? "bg-amber-50 text-[#1A284F]"
                        : "text-[#1A284F]"
                    } ${(ratioMode || colorMode) && i === firstActiveIdx && !isBlockedMonth ? "bg-[#1A284F]/10" : ""}`}
                  >
                    <span className="inline-flex items-center justify-center gap-0.5">
                      {m}
                      {isBlockedMonth && <Lock className="w-2.5 h-2.5 text-slate-400 shrink-0" />}
                      {(ratioMode || colorMode) && i === firstActiveIdx && !isBlockedMonth ? " *" : ""}
                    </span>
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            <tr>
              {MONTHS_LIST.map((key, i) => {
                const isBlockedMonth = blockedIdxSet.has(i);
                if (isBlockedMonth) {
                  return (
                    <td key={key} className="border border-gray-200 p-1 bg-slate-100/85 text-center select-none" title={`Bulan ${MONTHS_SHORT[i]} Inactive (dihitung bernilai 0 dalam Target · read-only & tidak memicu RCA saat tracking)`}>
                      <div className="w-full text-[10px] font-semibold text-slate-500 border border-slate-200/80 bg-slate-100 rounded-md px-1 py-1.5 flex items-center justify-center gap-0.5 cursor-not-allowed">
                        <Lock className="w-2.5 h-2.5 text-slate-400 shrink-0" />
                        <span>0 · Inactive</span>
                      </div>
                    </td>
                  );
                }
                if (ratioMode) {
                  const selected = monthlyTargets[key] ?? "";
                  const isLocked = ratioType === "default" && i !== firstActiveIdx && !!monthlyTargets[firstActiveKey];
                  if (ratioType === "news") {
                    const cellNewsErr = validateNewsRatioInput(selected);
                    return (
                      <td key={key} className={`border border-gray-200 p-1 ${cellNewsErr ? "bg-rose-50/75" : softYellowHighlight && !selected ? "bg-amber-50/45" : "bg-teal-50/25"}`}>
                        <input
                          type="text"
                          value={selected}
                          onChange={(e) => handleChange(key, e.target.value)}
                          placeholder="6:1"
                          title={cellNewsErr ?? "Format bilangan bulat POSITIF:NEGATIF (contoh: 6:1)"}
                          className={`w-full text-[10px] font-semibold border rounded-md px-1 py-1.5 outline-none text-center text-teal-900 focus:border-teal-600 ${
                            cellNewsErr
                              ? "border-rose-400 bg-rose-50 text-rose-800"
                              : softYellowHighlight && !selected
                              ? "border-amber-200 bg-amber-50/40"
                              : "border-teal-200 bg-white"
                          }`}
                        />
                      </td>
                    );
                  }
                  if (ratioType === "custom") {
                    return (
                      <td key={key} className={`border border-gray-200 p-1 ${softYellowHighlight && !selected ? "bg-amber-50/45" : "bg-indigo-50/25"}`}>
                        <input
                          type="text"
                          value={selected}
                          onChange={(e) => handleChange(key, e.target.value)}
                          placeholder="2%:10%"
                          className={`w-full text-[10px] font-semibold border rounded-md px-1 py-1.5 outline-none text-center text-indigo-800 focus:border-indigo-500 ${
                            softYellowHighlight && !selected ? "border-amber-200 bg-amber-50/40" : "border-indigo-200 bg-white"
                          }`}
                        />
                      </td>
                    );
                  }
                  return (
                    <td key={key} className={`border border-gray-200 p-1 ${softYellowHighlight && !selected ? "bg-amber-50/45" : isLocked ? "bg-purple-50/10" : "bg-purple-50/20"}`}>
                      <select
                        value={selected}
                        onChange={(e) => handleChange(key, e.target.value)}
                        disabled={isLocked}
                        className={`w-full text-[10px] font-semibold border rounded-md px-0.5 py-1.5 outline-none cursor-pointer text-purple-700 focus:border-purple-400 ${softYellowHighlight && !selected ? "border-amber-200 bg-amber-50/40" : "border-purple-200 bg-white"} ${isLocked ? "opacity-70 cursor-not-allowed" : ""}`}
                      >
                        <option value="">—</option>
                        {RATIO_OPTIONS.map((r) => <option key={r} value={r}>{r}</option>)}
                      </select>
                    </td>
                  );
                }
                if (colorMode) {
                  const rawColor = monthlyTargets[key] ?? "";
                  const selected = normalizeKpiColorBandValue(rawColor) || rawColor;
                  const flagMeta = resolveKpiColorBandMeta(selected);
                  const isLocked = i !== firstActiveIdx && !!monthlyTargets[firstActiveKey];
                  return (
                    <td key={key} className="border border-gray-200 p-1" style={{ background: flagMeta ? flagMeta.bg : softYellowHighlight ? "#fefce8" : "white" }}>
                      <select
                        value={selected}
                        onChange={(e) => handleChange(key, e.target.value)}
                        disabled={isLocked}
                        className={`w-full text-[10px] font-semibold border rounded-md px-0.5 py-1.5 outline-none cursor-pointer ${isLocked ? "opacity-70 cursor-not-allowed" : ""}`}
                        style={{ borderColor: flagMeta ? flagMeta.border : softYellowHighlight ? "#fde047" : "#e5e7eb", color: flagMeta ? flagMeta.color : "#6b7280", background: "transparent" }}
                      >
                        <option value="">— Warna —</option>
                        {rawColor && !normalizeKpiColorBandValue(rawColor) && <option value={rawColor}>{rawColor} (tidak valid)</option>}
                        {MONTHLY_FLAG_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                      </select>
                      {flagMeta && <div className="flex justify-center mt-0.5"><span className="inline-block w-2 h-2 rounded-full" style={{ background: flagMeta.dot }} /></div>}
                    </td>
                  );
                }
                const cellVal = monthlyTargets[key] ?? "";
                const isCellEmptyYellow = softYellowHighlight && !cellVal.trim();
                const isActivePeriodicCell = hasAnyBlockedMonth && activeIdxSet.has(i);
                return (
                  <td key={key} className={`border border-gray-200 p-1 ${isCellEmptyYellow ? "bg-amber-50/45" : isActivePeriodicCell ? "bg-teal-50/35" : i === 11 ? "bg-amber-50/40" : "bg-white"}`}>
                    <input
                      type="text"
                      inputMode="decimal"
                      value={cellVal}
                      onChange={(e) => {
                        const el = e.currentTarget;
                        const rawNext = el.value;
                        handleChange(key, rawNext);
                        if (pctSatuan) {
                          const nextPreview = applyAutoPercentInput(rawNext, cellVal);
                          if (nextPreview.endsWith("%-")) {
                            const pos = nextPreview.length;
                            window.requestAnimationFrame(() => {
                              try { el.setSelectionRange(pos, pos); } catch { /* ignore */ }
                            });
                          } else if (nextPreview.endsWith("%")) {
                            const pos = Math.max(0, nextPreview.length - 1);
                            window.requestAnimationFrame(() => {
                              try { el.setSelectionRange(pos, pos); } catch { /* ignore */ }
                            });
                          }
                        }
                      }}
                      placeholder={isStabilize ? (pctSatuan ? "min%-max%" : "min-max") : pctSatuan ? "—%" : "—"}
                      className={`w-full text-xs text-center border rounded-md px-1 py-1.5 outline-none focus:border-[#1A284F] ${isCellEmptyYellow ? "border-amber-200 bg-amber-50/40" : isActivePeriodicCell ? "border-teal-300 bg-white font-semibold text-[#1A284F]" : i === 11 ? "border-amber-200 bg-amber-50/60" : "border-gray-200 bg-white"}`}
                    />
                  </td>
                );
              })}
            </tr>
          </tbody>
        </table>
      </div>
      {!colorMode && !ratioMode && (
        <p className="text-[10px] text-slate-500">
          Mendukung operator titik (<code className="font-bold text-slate-700">.</code>) untuk pemisah angka (mis. <code className="font-semibold">10.000</code>), koma (<code className="font-bold text-slate-700">,</code>) untuk pecahan, atau gabungan seperti <code className="font-semibold">10.00,01</code>.
        </p>
      )}
      {!colorMode && !ratioMode && formula === "Nilai Akhir" && (
        <p className="text-[10px] text-amber-700 font-medium">December (highlighted) is used as the final target value.</p>
      )}
      {softYellowHighlight && (
        <p className="text-[11px] font-medium text-amber-800 bg-amber-50/60 border border-amber-200/80 rounded-lg px-2.5 py-1.5 flex items-center gap-1.5 mt-0.5">
          <AlertCircle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
          Silakan isi target bulanan sesuai rencana pencapaian Anda.
        </p>
      )}
      {!softYellowHighlight && softOrangeHighlight && (
        <p className="text-[11px] font-medium text-orange-700 flex items-center gap-1.5 mt-0.5">
          <AlertCircle className="w-3.5 h-3.5 text-orange-500 shrink-0" />
          Pastikan sudah sesuai dengan tracking bulanan &amp; target setahun Anda
        </p>
      )}
    </div>
  );
}

type KpiSubItemDraft = NonNullable<KPISetting["kpiSubs"]>[number];

function ensurePercentValueOrDefault(raw?: string | null, fallback = "100%"): string {
  const clean = String(raw ?? "").trim();
  if (!clean) return fallback;
  const numPart = clean.replace(/%/g, "").trim();
  if (!numPart) return fallback;
  return `${sanitizeKpiNumericInput(numPart) || "100"}%`;
}

function validateKpiSubDraftFields(form: Pick<KPISetting, "hasKpiSub" | "kpiSubCount" | "kpiSubs" | "target2026" | "trackingPeriod" | "periodicTargetBlock" | "blockedMonths" | "satuan">): string[] {
  if (!form.hasKpiSub) return [];
  const errs: string[] = [];
  if (form.satuan !== undefined && !isPercentSatuan(form.satuan)) {
    errs.push("Sub KPI hanya berlaku untuk Satuan Persentase (%)");
    return errs;
  }
  const count = Number(form.kpiSubCount ?? 0);
  if (!count || count < 2 || count > 6) {
    errs.push("Jumlah Sub KPI (pilih 2–6)");
    return errs;
  }
  const subs = (form.kpiSubs ?? []).slice(0, count);
  if (subs.length < count) {
    errs.push("Konfigurasi Sub KPI belum lengkap");
    return errs;
  }
  subs.forEach((sub, idx) => {
    const nm = String(sub.name ?? "").trim();
    if (!nm) {
      errs.push(`Nama Sub KPI ${idx + 1} (Target:)`);
    }
    if (sub.targetPerMonth !== undefined && !String(sub.targetPerMonth).trim()) {
      errs.push(`Target/Bulan Sub KPI ${idx + 1}`);
    }
    if (sub.satuan !== undefined && !String(sub.satuan).trim()) {
      errs.push(`Satuan Sub KPI ${idx + 1}`);
    }
    if (sub.polaritas !== undefined && sub.polaritas !== "Maximize" && sub.polaritas !== "Minimize") {
      errs.push(`Polaritas Sub KPI ${idx + 1} (Maximize / Minimize)`);
    }
    const activeIdx = getActiveMonthIndicesForKpi({
      trackingPeriod: form.trackingPeriod,
      periodicTargetBlock: sub.periodicTargetBlock ?? form.periodicTargetBlock,
      blockedMonths: sub.blockedMonths ?? form.blockedMonths,
      monthlyTargets: sub.monthlyTargets,
    });
    const hasAnyTarget = activeIdx.some((mIdx) => Boolean(String(sub.monthlyTargets?.[MONTHS_LIST[mIdx]] ?? "").trim()));
    if (!hasAnyTarget) {
      errs.push(`Monthly Target untuk ${nm || `Sub KPI ${idx + 1}`}`);
    }
  });
  const tgt = String(form.target2026 ?? "").trim();
  if (!tgt || !tgt.endsWith("%") || parseFlexibleKpiNumber(tgt) === null) {
    errs.push(`Target ${KPI_CYCLE_YEAR} (wajib persentase %)`);
  }
  return errs;
}

function hasFilledActiveMonthlyTargets(item: Pick<KPISetting, "hasKpiSub" | "kpiSubCount" | "kpiSubs" | "monthlyTargets" | "trackingPeriod" | "periodicTargetBlock" | "blockedMonths" | "target2026" | "satuan">): boolean {
  if (item.hasKpiSub) {
    return validateKpiSubDraftFields(item).length === 0;
  }
  const activeIdx = getActiveMonthIndicesForKpi({
    trackingPeriod: item.trackingPeriod,
    periodicTargetBlock: item.periodicTargetBlock,
    blockedMonths: item.blockedMonths,
    monthlyTargets: item.monthlyTargets,
  });
  return (
    Boolean(String(item.target2026 ?? "").trim()) &&
    activeIdx.some((mIdx) => Boolean(String(item.monthlyTargets?.[MONTHS_LIST[mIdx]] ?? "").trim()))
  );
}

function PeriodeTrackingAndSubTargetBlock({
  anchorRef,
  trackingPeriod,
  trackingPeriodOpts,
  onTrackingPeriodChange,
  colorMode,
  ratioMode,
  ratioType = "default",
  formula,
  periodicTargetBlock,
  blockedMonths,
  baseline2025,
  satuan,
  polaritas,
  monthlyTargets,
  target2026,
  hasKpiSub = false,
  kpiSubCount = 0,
  kpiSubs = [],
  softOrangeHighlight = false,
  softYellowHighlight = false,
  softYellowSourceLabel,
  uploadedExcelTargetRef,
  tableTargetRef,
  satuanUnitOptions,
  onUpdateFields,
}: {
  anchorRef?: React.RefObject<HTMLDivElement | null>;
  trackingPeriod?: string;
  trackingPeriodOpts: string[];
  onTrackingPeriodChange: (nextPeriod: string) => void;
  colorMode: boolean;
  ratioMode: boolean;
  ratioType?: RatioSubType;
  formula: string;
  periodicTargetBlock?: boolean;
  blockedMonths?: number[];
  baseline2025: string;
  satuan: string;
  polaritas: Polaritas | string;
  monthlyTargets: Record<string, string>;
  target2026: string;
  hasKpiSub?: boolean;
  kpiSubCount?: number;
  kpiSubs?: KpiSubItemDraft[];
  softOrangeHighlight?: boolean;
  softYellowHighlight?: boolean;
  softYellowSourceLabel?: string;
  uploadedExcelTargetRef?: string;
  tableTargetRef?: string;
  satuanUnitOptions?: string[];
  onUpdateFields: (patch: Partial<KPISetting>) => void;
}) {
  const masterForSub = useMasterKpi();
  const resolvedSatuanUnitOpts = sortSatuanUnitOptions(
    satuanUnitOptions && satuanUnitOptions.length > 0
      ? satuanUnitOptions
      : masterForSub.satuan.length > 0
      ? masterForSub.satuan
      : SATUAN_UNIT_OPTIONS,
  );
  const allowSubKpi = !colorMode && !ratioMode && isPercentSatuan(satuan);
  const rawCountNum = Number(kpiSubCount ?? 0);
  const effectiveCount = hasKpiSub && allowSubKpi && rawCountNum >= 2 ? Math.min(6, rawCountNum) : 0;
  const visibleSubs = (kpiSubs ?? []).slice(0, effectiveCount);

  const handleToggleHasKpiSub = (checked: boolean) => {
    if (!checked || !allowSubKpi) {
      const recomputed = computeTarget2026(monthlyTargets, formula, {
        trackingPeriod,
        periodicTargetBlock,
        blockedMonths,
        baselineSample: baseline2025,
        satuan,
        polaritas,
      });
      onUpdateFields({
        hasKpiSub: false,
        target2026: recomputed,
      });
      return;
    }
    onUpdateFields({
      hasKpiSub: true,
      kpiSubCount: kpiSubCount && kpiSubCount >= 2 && kpiSubCount <= 6 ? kpiSubCount : 0,
      kpiSubs: kpiSubs ?? [],
      target2026: ensurePercentValueOrDefault(target2026, "100%"),
    });
  };

  const handleSubCountChange = (nextCount: number) => {
    const clamped = nextCount >= 2 ? Math.min(6, nextCount) : 0;
    const defaultSubPol: "Maximize" | "Minimize" = polaritas === "Minimize" ? "Minimize" : "Maximize";
    const nextSubs: KpiSubItemDraft[] = [];
    for (let i = 0; i < clamped; i++) {
      const prev = kpiSubs?.[i];
      nextSubs.push(
        prev
          ? {
              ...prev,
              polaritas:
                prev.polaritas === "Minimize" || prev.polaritas === "Maximize"
                  ? prev.polaritas
                  : defaultSubPol,
              monthlyTargets: { ...(prev.monthlyTargets ?? {}) },
            }
          : {
              id: `sub-${Date.now()}-${i + 1}`,
              name: "",
              targetPerMonth: "",
              satuan: "",
              polaritas: defaultSubPol,
              monthlyTargets: {},
            },
      );
    }
    onUpdateFields({
      hasKpiSub: true,
      kpiSubCount: clamped,
      kpiSubs: nextSubs,
      target2026: ensurePercentValueOrDefault(target2026, "100%"),
    });
  };

  const updateSingleSub = (idx: number, patch: Partial<KpiSubItemDraft>) => {
    const nextSubs = [...visibleSubs];
    nextSubs[idx] = { ...nextSubs[idx], ...patch };
    onUpdateFields({ kpiSubs: nextSubs });
  };

  const handleSubTargetPerMonthChange = (idx: number, rawVal: string, currentSub: KpiSubItemDraft) => {
    const isSubPct = String(currentSub.satuan ?? "").trim() === "%";
    const cleanedTarget = isSubPct
      ? applyAutoPercentInput(rawVal, currentSub.targetPerMonth ?? "")
      : sanitizeKpiNumericInput(rawVal);
    const subBlockedSet = resolveEffectiveBlockedMonthSet({
      trackingPeriod: normalizeTrackingPeriod(trackingPeriod),
      periodicTargetBlock: Boolean(currentSub.periodicTargetBlock ?? periodicTargetBlock),
      blockedMonths: currentSub.blockedMonths ?? blockedMonths,
      monthlyTargets: currentSub.monthlyTargets,
    });
    const nextMt: Record<string, string> = {};
    MONTHS_LIST.forEach((mKey, mIdx) => {
      nextMt[mKey] = subBlockedSet.has(mIdx) ? "" : cleanedTarget;
    });
    updateSingleSub(idx, {
      targetPerMonth: cleanedTarget,
      monthlyTargets: nextMt,
    });
  };

  const handleSubSatuanChange = (idx: number, nextUnit: string, currentSub: KpiSubItemDraft) => {
    let adjustedTarget = String(currentSub.targetPerMonth ?? "");
    if (adjustedTarget) {
      if (nextUnit === "%" && !adjustedTarget.endsWith("%")) {
        adjustedTarget = `${adjustedTarget.replace(/%/g, "").trim()}%`;
      } else if (nextUnit !== "%" && adjustedTarget.endsWith("%")) {
        adjustedTarget = adjustedTarget.replace(/%/g, "").trim();
      }
    }
    if (adjustedTarget !== String(currentSub.targetPerMonth ?? "")) {
      const subBlockedSet = resolveEffectiveBlockedMonthSet({
        trackingPeriod: normalizeTrackingPeriod(trackingPeriod),
        periodicTargetBlock: Boolean(currentSub.periodicTargetBlock ?? periodicTargetBlock),
        blockedMonths: currentSub.blockedMonths ?? blockedMonths,
        monthlyTargets: currentSub.monthlyTargets,
      });
      const nextMt: Record<string, string> = {};
      MONTHS_LIST.forEach((mKey, mIdx) => {
        nextMt[mKey] = subBlockedSet.has(mIdx) ? "" : adjustedTarget;
      });
      updateSingleSub(idx, { satuan: nextUnit, targetPerMonth: adjustedTarget, monthlyTargets: nextMt });
    } else {
      updateSingleSub(idx, { satuan: nextUnit });
    }
  };

  return (
    <div ref={anchorRef} className="flex flex-col gap-4 scroll-mt-6">
      {uploadedExcelTargetRef && (
        <div className="flex items-start gap-2.5 px-3.5 py-2.5 rounded-xl bg-amber-50/70 border border-amber-200 text-amber-900 text-xs">
          <AlertCircle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
          <div className="leading-relaxed">
            <span className="font-bold">Referensi Target dari File Upload Excel:</span>{" "}
            <span className="inline-flex items-center px-2 py-0.5 rounded bg-white border border-amber-200 font-extrabold text-[#1A284F] mx-1">
              {uploadedExcelTargetRef}
            </span>
            — gunakan nilai ini sebagai acuan untuk menentukan <strong>Periode Tracking</strong> &amp; <strong>Monthly Target</strong> bulanan Anda.
          </div>
        </div>
      )}

      {/* 1 Line: Periode Tracking (diperkecil) + Ceklist Sub KPI (hanya bila Satuan %) */}
      <div className="flex items-end gap-3 flex-wrap sm:flex-nowrap">
        <div className="flex-1 min-w-[180px]">
          <Field label="Periode Tracking *">
            <select
              value={normalizeTrackingPeriod(trackingPeriod)}
              onChange={(e) => onTrackingPeriodChange(e.target.value)}
              className={inputCls}
            >
              {trackingPeriodOpts.map((tp) => (
                <option key={tp} value={tp}>{tp}</option>
              ))}
            </select>
          </Field>
        </div>
        {allowSubKpi && (
          <label
            className={`inline-flex items-center gap-2.5 px-3.5 py-2 rounded-lg border text-xs font-bold cursor-pointer select-none transition-colors shrink-0 h-[38px] ${
              hasKpiSub
                ? "bg-sky-50 border-sky-400 text-[#1A284F] ring-2 ring-sky-100"
                : "bg-white border-gray-200 text-gray-700 hover:bg-gray-50"
            }`}
          >
            <input
              type="checkbox"
              checked={Boolean(hasKpiSub)}
              onChange={(e) => handleToggleHasKpiSub(e.target.checked)}
              className="w-4 h-4 rounded accent-[#1A284F] cursor-pointer"
            />
            <span>Sub KPI</span>
          </label>
        )}
      </div>

      {hasKpiSub && allowSubKpi ? (
        <div className="flex flex-col gap-4 rounded-xl border border-sky-200 bg-sky-50/35 p-4">
          <div className="max-w-xs">
            <Field label="Jumlah Sub KPI *">
              <select
                value={effectiveCount > 0 ? String(effectiveCount) : ""}
                onChange={(e) => handleSubCountChange(Number(e.target.value) || 0)}
                className={inputCls}
              >
                <option value="">— Pilih Jumlah Sub KPI (2–6) —</option>
                {[2, 3, 4, 5, 6].map((n) => (
                  <option key={n} value={n}>{n} Sub KPI</option>
                ))}
              </select>
            </Field>
          </div>

          {effectiveCount > 0 && (
            <div className="flex flex-col gap-4">
              {visibleSubs.map((sub, idx) => (
                <div key={sub.id || idx} className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-3.5 shadow-2xs">
                  <div className="flex flex-col gap-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-bold uppercase tracking-wide text-[#1A284F]">
                        Sub KPI {idx + 1} *
                      </span>
                      <span className="text-[10px] font-semibold text-sky-700 bg-sky-50 border border-sky-200 px-2 py-0.5 rounded-full">
                        % Pencapaian {sub.name.trim() || `Sub ${idx + 1}`} (auto)
                      </span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-[minmax(0,1.5fr)_minmax(115px,0.8fr)_minmax(115px,0.8fr)_minmax(125px,0.85fr)] gap-2 items-center">
                      <div className="flex items-center rounded-lg border border-gray-200 bg-white overflow-hidden focus-within:border-[#1A284F] focus-within:ring-2 focus-within:ring-[#1A284F]/15">
                        <span className="px-3 py-2 bg-slate-100 text-[#1A284F] text-xs font-bold border-r border-gray-200 whitespace-nowrap select-none">
                          Target:
                        </span>
                        <input
                          type="text"
                          value={sub.name}
                          onChange={(e) => updateSingleSub(idx, { name: e.target.value })}
                          placeholder={idx === 0 ? "Contoh: Biaya Listrik" : idx === 1 ? "Contoh: Biaya Steam" : `Nama Sub KPI ${idx + 1}`}
                          className="flex-1 min-w-0 text-sm px-3 py-2 outline-none text-gray-800 bg-white"
                        />
                      </div>
                      <input
                        type="text"
                        inputMode="decimal"
                        value={sub.targetPerMonth ?? ""}
                        onChange={(e) => handleSubTargetPerMonthChange(idx, e.target.value, sub)}
                        placeholder={idx === 0 ? "Target/Bulan (mis: 320)" : idx === 1 ? "Target/Bulan (mis: 120)" : "Target/Bulan"}
                        title="Target/Bulan — otomatis mengisi seluruh bulan aktif pada Monthly Target"
                        className={inputCls}
                      />
                      <select
                        value={sub.satuan ?? ""}
                        onChange={(e) => handleSubSatuanChange(idx, e.target.value, sub)}
                        title="Pilih Satuan Sub KPI (mengacu pada Master Satuan)"
                        className={inputCls}
                      >
                        <option value="">— Satuan —</option>
                        {resolvedSatuanUnitOpts.map((u) => (
                          <option key={u} value={u}>{u}</option>
                        ))}
                      </select>
                      <select
                        value={sub.polaritas ?? (polaritas === "Minimize" ? "Minimize" : "Maximize")}
                        onChange={(e) =>
                          updateSingleSub(idx, {
                            polaritas: e.target.value === "Minimize" ? "Minimize" : "Maximize",
                          })
                        }
                        title="Pilih Polaritas Sub KPI (Maximize / Minimize) untuk penentuan ketercapaian target & pemicu RCA"
                        className={inputCls}
                      >
                        <option value="Maximize">Polaritas: Maximize</option>
                        <option value="Minimize">Polaritas: Minimize</option>
                      </select>
                    </div>
                    {(sub.name.trim() || (sub.targetPerMonth ?? "").trim() || (sub.satuan ?? "").trim()) && (
                      <div className="flex items-center gap-1.5 flex-wrap text-[11px] text-slate-600 pt-0.5">
                        <span className="font-semibold text-slate-500">Output:</span>
                        <span className="inline-flex items-center px-2 py-0.5 rounded border border-sky-200 bg-sky-50 text-[#1A284F] font-semibold">
                          Target: {sub.name.trim() || `Sub KPI ${idx + 1}`}
                          {(sub.targetPerMonth ?? "").trim() ? ` ${(sub.targetPerMonth ?? "").trim()}` : ""}
                          {(sub.satuan ?? "").trim() ? ` ${(sub.satuan ?? "").trim()}` : ""}
                        </span>
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                            (sub.polaritas ?? (polaritas === "Minimize" ? "Minimize" : "Maximize")) === "Minimize"
                              ? "bg-orange-50 text-orange-700 border-orange-200"
                              : "bg-blue-50 text-blue-700 border-blue-200"
                          }`}
                        >
                          {sub.polaritas ?? (polaritas === "Minimize" ? "Minimize" : "Maximize")}
                        </span>
                      </div>
                    )}
                  </div>

                  <MonthlyTargetTable
                    monthlyTargets={sub.monthlyTargets ?? {}}
                    formula={formula}
                    colorMode={false}
                    ratioMode={false}
                    trackingPeriod={trackingPeriod}
                    periodicTargetBlock={Boolean(sub.periodicTargetBlock ?? periodicTargetBlock)}
                    blockedMonths={sub.blockedMonths ?? blockedMonths}
                    baselineSample={baseline2025}
                    satuan={sub.satuan ?? ""}
                    polaritas={sub.polaritas ?? (polaritas === "Minimize" ? "Minimize" : "Maximize")}
                    softYellowHighlight={softYellowHighlight}
                    softYellowSourceLabel={softYellowSourceLabel}
                    onTogglePeriodicBlock={(nextBlocked, nextMt) =>
                      updateSingleSub(idx, { periodicTargetBlock: nextBlocked, monthlyTargets: nextMt })
                    }
                    onBlockedMonthsChange={(nextBlockedMonths, nextPeriodicBlock, nextMt) =>
                      updateSingleSub(idx, {
                        blockedMonths: nextBlockedMonths,
                        periodicTargetBlock: nextPeriodicBlock,
                        monthlyTargets: nextMt,
                      })
                    }
                    onChange={(mt) => updateSingleSub(idx, { monthlyTargets: mt })}
                  />
                </div>
              ))}

              {/* Target {{tahun}} bisa diedit (wajib persentase %) dengan default 100% */}
              <div className={`flex flex-col gap-1.5 rounded-xl p-3.5 border ${softYellowHighlight ? "border-amber-200 bg-amber-50/45" : "border-amber-200 bg-amber-50/40"}`}>
                <div className="flex items-center justify-between gap-2">
                  <label className="text-[11px] font-bold uppercase tracking-wide text-amber-900">
                    Target {KPI_CYCLE_YEAR} * (Wajib Persentase %)
                  </label>
                  <span className="text-[10px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
                    Formula Skor: Rata-rata % Pencapaian seluruh Sub KPI
                  </span>
                </div>
                <input
                  type="text"
                  inputMode="decimal"
                  value={target2026 || "100%"}
                  onChange={(e) => {
                    const el = e.currentTarget;
                    const formatted = applyAutoPercentInput(el.value, target2026 || "100%");
                    onUpdateFields({ target2026: formatted || "100%" });
                    if (formatted.endsWith("%")) {
                      const pos = Math.max(0, formatted.length - 1);
                      window.requestAnimationFrame(() => {
                        try { el.setSelectionRange(pos, pos); } catch { /* ignore */ }
                      });
                    }
                  }}
                  onBlur={() => {
                    onUpdateFields({ target2026: ensurePercentValueOrDefault(target2026, "100%") });
                  }}
                  placeholder="100%"
                  className="text-sm rounded-lg px-3 py-2 outline-none w-full text-[#1A284F] font-bold border border-amber-300 bg-white focus:border-[#1A284F]"
                />
              </div>
            </div>
          )}
        </div>
      ) : (
        <>
          <MonthlyTargetTable
            monthlyTargets={monthlyTargets}
            formula={formula}
            colorMode={colorMode}
            ratioMode={ratioMode}
            ratioType={ratioType}
            trackingPeriod={trackingPeriod}
            periodicTargetBlock={Boolean(periodicTargetBlock)}
            blockedMonths={blockedMonths}
            baselineSample={baseline2025}
            satuan={satuan}
            polaritas={polaritas}
            onTogglePeriodicBlock={(nextBlocked, nextMt, computed) =>
              onUpdateFields({
                periodicTargetBlock: nextBlocked,
                monthlyTargets: nextMt,
                target2026: computed,
              })
            }
            onBlockedMonthsChange={(nextBlockedMonths, nextPeriodicBlock, nextMt, computed) =>
              onUpdateFields({
                blockedMonths: nextBlockedMonths,
                periodicTargetBlock: nextPeriodicBlock,
                monthlyTargets: nextMt,
                target2026: computed,
              })
            }
            softOrangeHighlight={softOrangeHighlight}
            softYellowHighlight={softYellowHighlight}
            softYellowSourceLabel={softYellowSourceLabel}
            targetReferenceValue={tableTargetRef}
            targetReferenceLabel={`Target ${KPI_CYCLE_YEAR} (Kolom Tabel)`}
            onChange={(mt, computed) => onUpdateFields({ monthlyTargets: mt, target2026: computed })}
          />

          <Target2026Field
            value={target2026}
            colorMode={colorMode}
            ratioMode={ratioMode}
            ratioType={ratioType}
            monthlyTargets={monthlyTargets}
            satuan={satuan}
            onChange={(val) => onUpdateFields({ target2026: val })}
            softOrangeHighlight={softOrangeHighlight}
            softYellowHighlight={softYellowHighlight}
            softYellowSourceLabel={softYellowSourceLabel}
          />
        </>
      )}
    </div>
  );
}


// Section options for Division and Personal modals
const DIVISION_SECTION_OPTIONS = [
  { value: "A", label: "A — K3L Terintegrasi (SMK3/HSE)" },
  { value: "B", label: "B — Finansial" },
  { value: "C", label: "C — Produksi" },
  { value: "D", label: "D — Be Employer of Choices" },
  { value: "E", label: "E — Be Partner of Choices" },
  { value: "F", label: "F — Regulatory Compliance" },
];
const PERSONAL_SECTION_OPTIONS = [
  { value: "A", label: "A — Objective KPI", bobot: "20%"  },
  { value: "B", label: "B — Functional KPI", bobot: "80%" },
];

const LIHAT_KPI_ATASAN_ROLES = new Set([
  "VGM",
  "vGM",
  "Coordinator",
  "Division",
  "Departement",
  "HR Unit",
  "Supervisor",
  "Employee",
  "Administrator",
  "HR ICF",
]);

function resolveApproverKpiSnapshot(approverUser: ManagedUser | undefined): {
  statusKind: "validated" | "not_submitted" | "in_approval";
  statusText: string;
  items: KPISetting[];
} {
  if (!approverUser) {
    return { statusKind: "not_submitted", statusText: "KPI Belum di Submit", items: [] };
  }
  const normId = normalizeEmployeeId(approverUser.employeeId);
  const wfRec = loadWorkflowRecords().find(
    (r) =>
      r.year === "2026" &&
      r.module === "KPI" &&
      r.phase === "setting" &&
      (r.employeeId === normId || r.employeeId.toLowerCase() === approverUser.employeeId.toLowerCase()),
  );
  const storedItems = readStoredPersonalKpiItems(approverUser.employeeId) ?? [];
  if (!wfRec) {
    return { statusKind: "not_submitted", statusText: "KPI Belum di Submit", items: [] };
  }
  const chk = wfRec.decisions.checker?.status ?? "";
  const a1 = wfRec.decisions.approver1?.status ?? "";
  const a2 = wfRec.decisions.approver2?.status ?? "";
  const val = wfRec.decisions.validator?.status ?? "";
  if (val === "Validated" || a2 === "Validated") {
    return { statusKind: "validated", statusText: "Validated", items: storedItems };
  }
  if (chk === "Revision" || a1 === "Revision" || a2 === "Revision" || val === "Revision") {
    return { statusKind: "in_approval", statusText: "Revision", items: [] };
  }
  const disp = deriveFourStepDisplayStatus(wfRec);
  const stageLabel =
    disp === "Pending-Validate"
      ? "Pending Validate (HR ICF)"
      : disp === "Pending-Approver 2"
      ? "Pending Approver 2"
      : disp === "Pending-Approver 1"
      ? "Pending Approver 1"
      : "Pending Check HR Unit";
  return { statusKind: "in_approval", statusText: stageLabel, items: [] };
}

function LihatKpiAtasanModal({
  ownerUser,
  targetSectionCode,
  targetSectionLabel,
  remainingSectionBobot,
  onSelectKpi,
  onClose,
}: {
  ownerUser: ManagedUser;
  targetSectionCode: string;
  targetSectionLabel: string;
  remainingSectionBobot: number;
  onSelectKpi: (item: KPISetting) => void;
  onClose: () => void;
}) {
  const allUsers = loadManagedUsers();
  const [remoteTick, setRemoteTick] = useState(0);
  const findUserByRegOrId = (key?: string): ManagedUser | undefined => {
    const k = (key ?? "").trim().toLowerCase();
    if (!k) return undefined;
    return allUsers.find(
      (u) =>
        (u.regNo ?? "").trim().toLowerCase() === k ||
        u.employeeId.trim().toLowerCase() === k ||
        u.name.trim().toLowerCase() === k,
    );
  };
  const ap1User = findUserByRegOrId(ownerUser.regNoAp1);
  const ap2User = findUserByRegOrId(ownerUser.regNoAp2);
  const isSameApprover =
    Boolean(ap1User && ap2User && ap1User.employeeId.toLowerCase() === ap2User.employeeId.toLowerCase()) ||
    (!ap2User && Boolean(ap1User));

  const tabs = React.useMemo(() => {
    const list: Array<{ id: "ap1" | "ap2"; label: string; user?: ManagedUser }> = [];
    if (ap1User) {
      list.push({ id: "ap1", label: `Approver 1 · ${ap1User.name}`, user: ap1User });
    } else {
      list.push({ id: "ap1", label: "Approver 1 · Belum Ditentukan", user: undefined });
    }
    if (!isSameApprover && ap2User) {
      list.push({ id: "ap2", label: `Approver 2 · ${ap2User.name}`, user: ap2User });
    }
    return list;
  }, [ap1User, ap2User, isSameApprover]);

  const [activeTab, setActiveTab] = useState<"ap1" | "ap2">(tabs[0]?.id ?? "ap1");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const currentTab = tabs.find((t) => t.id === activeTab) ?? tabs[0];

  useEffect(() => {
    const supUser = currentTab?.user;
    if (!supUser?.employeeId) return;
    let cancelled = false;
    void fetchEmployeeKpiSettingsLive<KPISetting>(supUser.employeeId)
      .then((remote) => {
        if (!cancelled && remote.length > 0) {
          setRemoteTick((t) => t + 1);
        }
      })
      .catch(() => {});
    const onHydrated = () => {
      if (!cancelled) setRemoteTick((t) => t + 1);
    };
    window.addEventListener("pa-db-hydrated", onHydrated);
    return () => {
      cancelled = true;
      window.removeEventListener("pa-db-hydrated", onHydrated);
    };
  }, [currentTab?.user?.employeeId]);

  void remoteTick;
  const snapshot = resolveApproverKpiSnapshot(currentTab?.user);
  const selectedItem = snapshot.items.find((i) => i.id === selectedId) ?? null;
  const sections = Array.from(new Set(snapshot.items.map((k) => k.section || "A"))).sort();
  const sectionBannerPalette = ["#1565C0", "#1976D2", "#1E88E5", "#2196F3", "#00838F", "#6A1B9A"];
  const hasAnyCascading = snapshot.items.some((k) => Boolean(k.cascading));
  const colSpanCount = hasAnyCascading ? 16 : 15;

  const selectedBobotNum = selectedItem ? parsePctNum(selectedItem.bobot) : 0;
  const bobotMismatch =
    selectedItem !== null && Math.abs(selectedBobotNum - remainingSectionBobot) > 1e-6;

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/50 p-3 sm:p-5">
      <div
        className="bg-white rounded-2xl shadow-2xl w-[96vw] max-w-[96vw] h-[90vh] max-h-[90vh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 shrink-0">
          <div>
            <h3 className="font-bold text-[#1A284F] text-lg">Lihat KPI Atasan</h3>
            <p className="text-xs text-gray-500 mt-0.5">
              Pilih maksimal 1 baris KPI atasan (berstatus Validated) lalu klik Add untuk menyalin ke form Add New KPI.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 hover:bg-gray-100 rounded-lg text-gray-500"
            title="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex border-b border-gray-100 px-6 pt-3 gap-2 shrink-0">
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                setActiveTab(t.id);
                setSelectedId(null);
              }}
              className={`px-4 py-2 text-xs sm:text-sm font-semibold rounded-t-lg border-b-2 transition-colors ${
                activeTab === t.id
                  ? "border-[#1A284F] bg-sky-50/70 text-[#1A284F]"
                  : "border-transparent text-gray-500 hover:text-[#1A284F] hover:bg-gray-50"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {snapshot.statusKind === "not_submitted" ? (
            <div className="rounded-xl border border-dashed border-gray-200 bg-gray-50/60 py-16 text-center">
              <p className="text-sm font-bold text-gray-600">KPI Belum di Submit</p>
              <p className="text-xs text-gray-400 mt-1">Atasan belum melakukan submit KPI Setting 2026.</p>
            </div>
          ) : snapshot.statusKind === "in_approval" ? (
            <div className="rounded-xl border border-amber-200 bg-amber-50/60 py-16 text-center px-6">
              <p className="text-sm font-bold text-amber-800">
                KPI dalam status Approval {snapshot.statusText}
              </p>
              <p className="text-xs text-amber-700 mt-1">
                KPI Atasan hanya dapat dipilih setelah berstatus Validated.
              </p>
            </div>
          ) : snapshot.items.length === 0 ? (
            <div className="rounded-xl border border-dashed border-gray-200 bg-gray-50/60 py-16 text-center">
              <p className="text-sm font-bold text-gray-500">Belum ada data KPI pada atasan ini.</p>
            </div>
          ) : (
            <DualScrollTableContainer className="rounded-xl border border-gray-200 shadow-sm bg-white">
              <table className="border-collapse text-xs w-full" style={{ minWidth: 1850 }}>
                <thead>
                  <tr className="bg-[#1A284F] text-white">
                    <th className="border border-[#1A284F]/30 py-3 px-2 text-center font-semibold" style={{ position: "sticky", left: 0, zIndex: 26, background: "#1A284F", minWidth: 54, maxWidth: 54 }}>Pilih</th>
                    <th className="border border-[#1A284F]/30 py-3 px-2 text-center font-semibold" style={{ position: "sticky", left: 54, zIndex: 25, background: "#1A284F", minWidth: 52, maxWidth: 52 }}>No</th>
                    <th className="border border-[#1A284F]/30 py-3 px-3 text-left font-semibold" style={{ position: "sticky", left: 106, zIndex: 25, background: "#1A284F", minWidth: 125, maxWidth: 125 }}>Perspektif</th>
                    <th className="border border-[#1A284F]/30 py-3 px-3 text-left font-semibold" style={{ position: "sticky", left: 231, zIndex: 25, background: "#1A284F", minWidth: 250, maxWidth: 250, boxShadow: "2px 0 5px -2px rgba(15,23,42,0.28)" }}>KPI</th>
                    <th className="border border-[#1A284F]/30 py-3 px-3 text-left font-semibold min-w-[130px]">Satuan</th>
                    <th className="border border-[#1A284F]/30 py-3 px-3 text-center font-semibold min-w-[110px]">Formula Setahun</th>
                    <th className="border border-[#1A284F]/30 py-3 px-2 text-center font-semibold w-20">Bobot</th>
                    <th className="border border-[#1A284F]/30 py-3 px-3 text-left font-semibold min-w-[240px]">Definisi</th>
                    <th className="border border-[#1A284F]/30 py-3 px-3 text-left font-semibold min-w-[155px]">Source</th>
                    <th className="border border-[#1A284F]/30 py-3 px-3 text-center font-semibold min-w-[96px]">Baseline 2025</th>
                    <th className="border border-[#1A284F]/30 py-3 px-3 text-center font-semibold min-w-[96px]">Target 2026</th>
                    <th className="border border-[#1A284F]/30 py-3 px-3 text-center font-semibold min-w-[96px]">Polaritas</th>
                    <th className="border border-[#1A284F]/30 py-3 px-3 text-left font-semibold min-w-[240px]">Detail Formula</th>
                    <th className="border border-[#1A284F]/30 py-3 px-3 text-left font-semibold min-w-[170px]">Keterangan</th>
                    <th className="border border-[#1A284F]/30 py-3 px-3 text-center font-semibold min-w-[120px]">Periode Tracking</th>
                    {hasAnyCascading && (
                      <th className="border border-[#1A284F]/30 py-3 px-3 text-center font-semibold min-w-[110px]">CASCADING (FC; PC; CC)</th>
                    )}
                  </tr>
                </thead>
                <tbody>
                  {sections.map((sec, sIdx) => {
                    const secRows = snapshot.items.filter((k) => (k.section || "A") === sec);
                    const first = secRows[0];
                    const fallbackLabel =
                      sec === "A"
                        ? "Objective KPI"
                        : sec === "B"
                          ? "Functional KPI"
                          : resolvePersonalSectionLabel(first);
                    const secLabel = first?.sectionLabel || fallbackLabel;
                    const secBobotVal =
                      first?.sectionBobot ||
                      `${formatPctNum(secRows.reduce((s, r) => s + parsePctNum(r.bobot), 0))}%`;
                    const bannerBg =
                      (CORP_SECTION_META as Record<string, { bg?: string }>)[sec]?.bg ||
                      sectionBannerPalette[sIdx % sectionBannerPalette.length];
                    return (
                      <React.Fragment key={sec}>
                        {/* Section Header Banner — TANPA checkbox (Section tidak dapat dipilih) */}
                        <tr className="select-none">
                          <td
                            colSpan={colSpanCount}
                            className="p-0 text-white text-xs font-bold uppercase tracking-widest border"
                            style={{ background: bannerBg, borderColor: bannerBg }}
                          >
                            <div
                              className="py-2.5 px-4 inline-flex items-center gap-2 whitespace-nowrap"
                              style={{ position: "sticky", left: 0, zIndex: 15, background: bannerBg }}
                            >
                              <span>{sec}. {secLabel}</span>
                              <span className="px-2 py-0.5 rounded-full bg-white/20 text-[10px] font-bold tracking-normal">
                                Bobot {secBobotVal}
                              </span>
                            </div>
                          </td>
                        </tr>
                        {secRows.map((it, idx) => {
                          const checked = selectedId === it.id;
                          const stickyBg = checked ? "#f0f9ff" : idx % 2 === 0 ? "#ffffff" : "#f8fafc";
                          return (
                            <tr
                              key={it.id}
                              onClick={() => setSelectedId(checked ? null : it.id)}
                              className={`cursor-pointer border-t border-gray-200 transition-colors ${
                                checked ? "bg-sky-50 ring-1 ring-inset ring-sky-300" : idx % 2 === 0 ? "bg-white hover:bg-gray-50" : "bg-slate-50/60 hover:bg-gray-50"
                              }`}
                            >
                              <td
                                className="border border-gray-200 py-2.5 px-2 text-center"
                                style={{ position: "sticky", left: 0, zIndex: 13, background: stickyBg, minWidth: 54, maxWidth: 54 }}
                              >
                                <input
                                  type="checkbox"
                                  checked={checked}
                                  onChange={() => setSelectedId(checked ? null : it.id)}
                                  onClick={(e) => e.stopPropagation()}
                                  className="w-4 h-4 accent-[#1A284F] cursor-pointer"
                                />
                              </td>
                              <td
                                className="border border-gray-200 py-2.5 px-2 text-center font-semibold text-gray-600"
                                style={{ position: "sticky", left: 54, zIndex: 12, background: stickyBg, minWidth: 52, maxWidth: 52 }}
                              >
                                {it.no}
                              </td>
                              <td
                                className="border border-gray-200 py-2.5 px-3 font-semibold text-gray-700"
                                style={{ position: "sticky", left: 106, zIndex: 12, background: stickyBg, minWidth: 125, maxWidth: 125 }}
                              >
                                <span className={PERSP_COLOR[it.perspektif] ?? "text-gray-700"}>{it.perspektif}</span>
                              </td>
                              <td
                                className="border border-gray-200 py-2.5 px-3 font-medium text-gray-800 whitespace-pre-line"
                                style={{ position: "sticky", left: 231, zIndex: 12, background: stickyBg, minWidth: 250, maxWidth: 250, boxShadow: "2px 0 5px -2px rgba(15,23,42,0.12)" }}
                              >
                                {it.kpi}
                              </td>
                              <td className="border border-gray-200 py-2.5 px-3 text-gray-600">{it.satuan}</td>
                              <td className="border border-gray-200 py-2.5 px-3 text-center text-gray-600">{it.formula}</td>
                              <td className="border border-gray-200 py-2.5 px-2 text-center">
                                <span className="px-2 py-0.5 rounded-full bg-[#1A284F] text-white text-[10px] font-bold">{it.bobot}</span>
                              </td>
                              <td className="border border-gray-200 py-2.5 px-3 text-gray-600 leading-relaxed">{it.definisi || "—"}</td>
                              <td className="border border-gray-200 py-2.5 px-3 text-gray-600">{it.source || "—"}</td>
                              <td className="border border-gray-200 py-2.5 px-3 text-center text-gray-700">
                                {it.colorIndicator ? <ColorValueBadge value={it.baseline2025} isBaseline /> : (it.baseline2025 || "—")}
                              </td>
                              <td className="border border-gray-200 py-2.5 px-3 text-center font-bold text-[#1A284F]">
                                <KpiMonthlyTargetDrawer item={it} year={KPI_CYCLE_YEAR}>
                                  <KpiTargetText value={it.target2026} />
                                </KpiMonthlyTargetDrawer>
                              </td>
                              <td className="border border-gray-200 py-2.5 px-3 text-center">
                                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${it.polaritas === "Maximize" ? "bg-blue-50 text-blue-700" : it.polaritas === "Minimize" ? "bg-orange-50 text-orange-700" : "bg-emerald-50 text-emerald-700"}`}>
                                  {it.polaritas}
                                </span>
                              </td>
                              <td className="border border-gray-200 py-2.5 px-3 text-gray-600 whitespace-pre-line leading-relaxed">{it.detailFormula || "—"}</td>
                              <td className="border border-gray-200 py-2.5 px-3 text-gray-600 whitespace-pre-line leading-relaxed">{it.keterangan || "—"}</td>
                              <td className="border border-gray-200 py-2.5 px-3 text-center text-gray-600">
                                {derivePeriodeTrackingFromSatuan(it.satuan, it.trackingPeriod)}
                              </td>
                              {hasAnyCascading && (
                                <td className="border border-gray-200 py-2.5 px-2 text-center">
                                  {it.cascading ? (
                                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-50 text-indigo-700">{it.cascading}</span>
                                  ) : (
                                    <span className="text-gray-300">—</span>
                                  )}
                                </td>
                              )}
                            </tr>
                          );
                        })}
                      </React.Fragment>
                    );
                  })}
                </tbody>
              </table>
            </DualScrollTableContainer>
          )}
        </div>

        <div className="flex flex-col gap-2.5 px-6 py-4 border-t border-gray-100 bg-gray-50/40 shrink-0">
          {selectedItem && bobotMismatch && (
            <div className="flex items-start gap-2 px-3.5 py-2.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800">
              <AlertCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
              <span>
                Bobot KPI Atasan (<strong>{selectedItem.bobot}</strong>) tidak sesuai dengan sisa bobot pada{" "}
                <strong>Section {targetSectionCode} — {targetSectionLabel}</strong> Anda saat ini (sisa bobot:{" "}
                <strong>{formatPctNum(remainingSectionBobot)}%</strong>).{" "}
                <strong>Sisa bobot perlu disesuaikan setelah KPI Atasan ditambahkan ke form.</strong>
              </span>
            </div>
          )}
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <span className="text-xs text-gray-500">
              {selectedItem ? (
                <>Terpilih: <strong className="text-[#1A284F]">{selectedItem.kpi}</strong> (Bobot {selectedItem.bobot})</>
              ) : (
                "Pilih 1 baris KPI (hanya baris KPI yang dapat dipilih, Section tidak memiliki checkbox)."
              )}
            </span>
            <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2 rounded-lg text-sm font-semibold border border-gray-200 bg-white text-gray-600 hover:bg-gray-50"
            >
              Close
            </button>
            {selectedItem && (
              <button
                type="button"
                onClick={() => {
                  onSelectKpi(selectedItem);
                  onClose();
                }}
                className="flex items-center gap-1.5 px-5 py-2 rounded-lg text-sm font-semibold bg-[#1A284F] text-white hover:bg-[#131d3b]"
              >
                <Plus className="w-4 h-4" /> Add
              </button>
            )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function adaptBusinessKpiToPersonalItem(src: KPISetting): KPISetting {
  const rawSatuan = String(src.satuan ?? "").trim();
  const sep = rawSatuan.indexOf("/");
  const rawUnit = sep >= 0 ? rawSatuan.slice(0, sep).trim() : rawSatuan;
  const rawPeriode = sep >= 0 ? rawSatuan.slice(sep + 1).trim() : "";
  const rawTrack = String(src.trackingPeriod ?? "").trim();
  let normPeriode = "Bulan";
  if (/^bulan(an)?$/i.test(rawPeriode)) normPeriode = "Bulan";
  else if (/^triwulan$/i.test(rawPeriode)) normPeriode = "Triwulan";
  else if (/^semester(an)?$/i.test(rawPeriode)) normPeriode = "Semester";
  else if (/^tahun(an)?$/i.test(rawPeriode)) normPeriode = "Tahun";
  else if (/^tahun(an)?$/i.test(rawTrack)) normPeriode = "Tahun";
  else if (/^triwulan$/i.test(rawTrack)) normPeriode = "Triwulan";
  else if (/^semester(an)?$/i.test(rawTrack)) normPeriode = "Semester";
  else if (rawPeriode && !/^kategori$/i.test(rawPeriode)) normPeriode = rawPeriode;
  const adaptedSatuan = rawUnit ? `${rawUnit}/${normPeriode}` : `%/Bulan`;

  const rawFormula = String(src.formula ?? "").trim();
  const adaptedFormula = /^rata[- ]?rata$/i.test(rawFormula)
    ? "Rata-Rata"
    : /^nilai akhir$/i.test(rawFormula)
    ? "Nilai Akhir"
    : /^jumlah$/i.test(rawFormula)
    ? "Jumlah"
    : rawFormula || "Jumlah";

  const resolvedMode: IndicatorMode = src.indicatorMode ?? (src.colorIndicator ? "color" : "numeric");
  let adaptedBaseline = String(src.baseline2025 ?? "").trim();
  if (resolvedMode === "color") {
    adaptedBaseline = normalizeKpiColorBandValue(adaptedBaseline) || adaptedBaseline;
  }

  return {
    ...src,
    satuan: adaptedSatuan,
    formula: adaptedFormula,
    baseline2025: adaptedBaseline,
    target2026: "",
    monthlyTargets: {},
    colorIndicator: resolvedMode === "color",
    indicatorMode: resolvedMode,
    trackingPeriod: normalizeTrackingPeriod(src.trackingPeriod, adaptedSatuan),
    periodicTargetBlock: src.periodicTargetBlock,
    blockedMonths: src.blockedMonths ? [...normalizeBlockedMonths(src.blockedMonths)] : undefined,
    scope: "",
    coo: "",
    gmVgmIndustry: "",
    gmVgmPerkebunan: "",
    gmAsd: "",
    gmRstm: "",
    gmGhs: "",
    cascading: "",
    cascadingMap: undefined,
  };
}

function LihatKpiBusinessSourceModal({
  ownerUser,
  sourceKind,
  targetSectionCode,
  targetSectionLabel,
  remainingSectionBobot,
  onSelectKpi,
  onClose,
}: {
  ownerUser: ManagedUser;
  sourceKind: "group" | "unit";
  targetSectionCode: string;
  targetSectionLabel: string;
  remainingSectionBobot: number;
  onSelectKpi: (item: KPISetting) => void;
  onClose: () => void;
}) {
  const [remoteTick, setRemoteTick] = useState(0);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const groupName = getGroupNameForUnit(ownerUser.company);
  const scopeKey = sourceKind === "group" ? `corporate-${groupName}` : `unit-${ownerUser.company}`;
  const modalTitle = sourceKind === "group" ? "Lihat KPI (Group)" : "Lihat KPI (Unit)";
  const scopeDisplayLabel =
    sourceKind === "group"
      ? `KPI (Group) · ${groupName}`
      : `KPI (Unit) · ${ownerUser.company}`;

  useEffect(() => {
    let cancelled = false;
    void fetchBusinessKpiLive<KPISetting>(scopeKey)
      .then((remote) => {
        if (!cancelled && remote.length > 0) {
          setRemoteTick((t) => t + 1);
        }
      })
      .catch(() => {});
    const onHydrated = () => {
      if (!cancelled) setRemoteTick((t) => t + 1);
    };
    window.addEventListener("pa-db-hydrated", onHydrated);
    window.addEventListener(MASTER_KPI_FORMATS_UPDATED_EVENT, onHydrated);
    return () => {
      cancelled = true;
      window.removeEventListener("pa-db-hydrated", onHydrated);
      window.removeEventListener(MASTER_KPI_FORMATS_UPDATED_EVENT, onHydrated);
    };
  }, [scopeKey]);

  void remoteTick;
  const fmt = loadMasterKpiFormats<KPISetting>({
    group: CORPORATE_KPI,
    unit: CORPORATE_KPI,
    personal: PERSONAL_KPI,
  });
  const rawItems =
    sourceKind === "group"
      ? readStoredBusinessKpiItems(scopeKey) ?? fmt.group
      : readStoredBusinessKpiItems(scopeKey) ?? (usesDemoSampleData(ownerUser) ? fmt.unit : []);
  const adaptedItems = React.useMemo(
    () =>
      rawItems.map((raw) => ({
        rawTarget: raw.target2026,
        adapted: adaptBusinessKpiToPersonalItem(raw),
      })),
    [rawItems],
  );
  const businessSt = readStoredBusinessKpiStatus(scopeKey);
  const statusBadgeLabel = businessSt.approved
    ? "Validated"
    : businessSt.submitted
    ? "Pending Approval"
    : "Draft / Format Dasar";

  const selectedPair = adaptedItems.find((p) => p.adapted.id === selectedId) ?? null;
  const selectedItem = selectedPair?.adapted ?? null;
  const sections = Array.from(new Set(adaptedItems.map((p) => p.adapted.section || "A"))).sort();
  const sectionBannerPalette = ["#1565C0", "#1976D2", "#1E88E5", "#2196F3", "#00838F", "#6A1B9A"];
  const colSpanCount = 15;

  const selectedBobotNum = selectedItem ? parsePctNum(selectedItem.bobot) : 0;
  const bobotMismatch =
    selectedItem !== null && Math.abs(selectedBobotNum - remainingSectionBobot) > 1e-6;

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/50 p-3 sm:p-5">
      <div
        className="bg-white rounded-2xl shadow-2xl w-[96vw] max-w-[96vw] h-[90vh] max-h-[90vh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 shrink-0">
          <div>
            <div className="flex items-center gap-2.5 flex-wrap">
              <h3 className="font-bold text-[#1A284F] text-lg">{modalTitle}</h3>
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-sky-50 text-sky-700 border border-sky-200">
                {scopeDisplayLabel}
              </span>
              <span
                className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                  businessSt.approved
                    ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                    : businessSt.submitted
                    ? "bg-amber-50 text-amber-700 border-amber-200"
                    : "bg-slate-50 text-slate-600 border-slate-200"
                }`}
              >
                {statusBadgeLabel}
              </span>
            </div>
            <p className="text-xs text-gray-500 mt-0.5">
              Pilih maksimal 1 baris {sourceKind === "group" ? "KPI (Group)" : "KPI (Unit)"} (telah disesuaikan ke format Sub Section KPI Personal) lalu klik Add. Monthly Target &amp; Target {KPI_CYCLE_YEAR} akan dikosongkan untuk Anda isi.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 hover:bg-gray-100 rounded-lg text-gray-500"
            title="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {adaptedItems.length === 0 ? (
            <div className="rounded-xl border border-dashed border-gray-200 bg-gray-50/60 py-16 text-center px-6">
              <p className="text-sm font-bold text-gray-600">
                Belum ada data pada {scopeDisplayLabel}
              </p>
              <p className="text-xs text-gray-400 mt-1">
                Silakan buat atau isi terlebih dahulu {sourceKind === "group" ? "KPI (Group)" : `KPI (Unit) ${ownerUser.company}`}.
              </p>
            </div>
          ) : (
            <DualScrollTableContainer className="rounded-xl border border-gray-200 shadow-sm bg-white">
              <table className="border-collapse text-xs w-full" style={{ minWidth: 1850 }}>
                <thead>
                  <tr className="bg-[#1A284F] text-white">
                    <th className="border border-[#1A284F]/30 py-3 px-2 text-center font-semibold" style={{ position: "sticky", left: 0, zIndex: 26, background: "#1A284F", minWidth: 54, maxWidth: 54 }}>Pilih</th>
                    <th className="border border-[#1A284F]/30 py-3 px-2 text-center font-semibold" style={{ position: "sticky", left: 54, zIndex: 25, background: "#1A284F", minWidth: 52, maxWidth: 52 }}>No</th>
                    <th className="border border-[#1A284F]/30 py-3 px-3 text-left font-semibold" style={{ position: "sticky", left: 106, zIndex: 25, background: "#1A284F", minWidth: 125, maxWidth: 125 }}>Perspektif</th>
                    <th className="border border-[#1A284F]/30 py-3 px-3 text-left font-semibold" style={{ position: "sticky", left: 231, zIndex: 25, background: "#1A284F", minWidth: 250, maxWidth: 250, boxShadow: "2px 0 5px -2px rgba(15,23,42,0.28)" }}>KPI</th>
                    <th className="border border-[#1A284F]/30 py-3 px-3 text-left font-semibold min-w-[130px]">Satuan</th>
                    <th className="border border-[#1A284F]/30 py-3 px-3 text-center font-semibold min-w-[110px]">Formula Pencapaian</th>
                    <th className="border border-[#1A284F]/30 py-3 px-2 text-center font-semibold w-20">Bobot</th>
                    <th className="border border-[#1A284F]/30 py-3 px-3 text-left font-semibold min-w-[240px]">Definisi / Deskripsi</th>
                    <th className="border border-[#1A284F]/30 py-3 px-3 text-left font-semibold min-w-[155px]">Source</th>
                    <th className="border border-[#1A284F]/30 py-3 px-3 text-center font-semibold min-w-[96px]">Baseline 2025</th>
                    <th className="border border-[#1A284F]/30 py-3 px-3 text-center font-semibold min-w-[130px]">Target {KPI_CYCLE_YEAR} (Sumber)</th>
                    <th className="border border-[#1A284F]/30 py-3 px-3 text-center font-semibold min-w-[96px]">Polaritas</th>
                    <th className="border border-[#1A284F]/30 py-3 px-3 text-left font-semibold min-w-[240px]">Detail Formula Pencapaian</th>
                    <th className="border border-[#1A284F]/30 py-3 px-3 text-left font-semibold min-w-[170px]">Keterangan</th>
                    <th className="border border-[#1A284F]/30 py-3 px-3 text-center font-semibold min-w-[120px]">Periode Tracking</th>
                  </tr>
                </thead>
                <tbody>
                  {sections.map((sec, sIdx) => {
                    const secPairs = adaptedItems.filter((p) => (p.adapted.section || "A") === sec);
                    const first = secPairs[0]?.adapted;
                    const secLabel = resolveKpiSectionLabel(first);
                    const secBobotVal =
                      first?.sectionBobot ||
                      (CORP_SECTION_META as Record<string, { bobot?: string }>)[sec]?.bobot ||
                      `${formatPctNum(secPairs.reduce((s, r) => s + parsePctNum(r.adapted.bobot), 0))}%`;
                    const bannerBg =
                      (CORP_SECTION_META as Record<string, { bg?: string }>)[sec]?.bg ||
                      sectionBannerPalette[sIdx % sectionBannerPalette.length];
                    return (
                      <React.Fragment key={sec}>
                        <tr className="select-none">
                          <td
                            colSpan={colSpanCount}
                            className="p-0 text-white text-xs font-bold uppercase tracking-widest border"
                            style={{ background: bannerBg, borderColor: bannerBg }}
                          >
                            <div
                              className="py-2.5 px-4 inline-flex items-center gap-2 whitespace-nowrap"
                              style={{ position: "sticky", left: 0, zIndex: 15, background: bannerBg }}
                            >
                              <span>{sec}. {secLabel}</span>
                              <span className="px-2 py-0.5 rounded-full bg-white/20 text-[10px] font-bold tracking-normal">
                                Bobot {secBobotVal}
                              </span>
                            </div>
                          </td>
                        </tr>
                        {secPairs.map(({ adapted: it, rawTarget }, idx) => {
                          const checked = selectedId === it.id;
                          const stickyBg = checked ? "#f0f9ff" : idx % 2 === 0 ? "#ffffff" : "#f8fafc";
                          return (
                            <tr
                              key={it.id}
                              onClick={() => setSelectedId(checked ? null : it.id)}
                              className={`cursor-pointer border-t border-gray-200 transition-colors ${
                                checked ? "bg-sky-50 ring-1 ring-inset ring-sky-300" : idx % 2 === 0 ? "bg-white hover:bg-gray-50" : "bg-slate-50/60 hover:bg-gray-50"
                              }`}
                            >
                              <td
                                className="border border-gray-200 py-2.5 px-2 text-center"
                                style={{ position: "sticky", left: 0, zIndex: 13, background: stickyBg, minWidth: 54, maxWidth: 54 }}
                              >
                                <input
                                  type="checkbox"
                                  checked={checked}
                                  onChange={() => setSelectedId(checked ? null : it.id)}
                                  onClick={(e) => e.stopPropagation()}
                                  className="w-4 h-4 accent-[#1A284F] cursor-pointer"
                                />
                              </td>
                              <td
                                className="border border-gray-200 py-2.5 px-2 text-center font-semibold text-gray-600"
                                style={{ position: "sticky", left: 54, zIndex: 12, background: stickyBg, minWidth: 52, maxWidth: 52 }}
                              >
                                {it.no}
                              </td>
                              <td
                                className="border border-gray-200 py-2.5 px-3 font-semibold text-gray-700"
                                style={{ position: "sticky", left: 106, zIndex: 12, background: stickyBg, minWidth: 125, maxWidth: 125 }}
                              >
                                <span className={PERSP_COLOR[it.perspektif] ?? "text-gray-700"}>{it.perspektif}</span>
                              </td>
                              <td
                                className="border border-gray-200 py-2.5 px-3 font-medium text-gray-800 whitespace-pre-line"
                                style={{ position: "sticky", left: 231, zIndex: 12, background: stickyBg, minWidth: 250, maxWidth: 250, boxShadow: "2px 0 5px -2px rgba(15,23,42,0.12)" }}
                              >
                                {it.kpi}
                              </td>
                              <td className="border border-gray-200 py-2.5 px-3 text-gray-600">{it.satuan}</td>
                              <td className="border border-gray-200 py-2.5 px-3 text-center text-gray-600">{it.formula}</td>
                              <td className="border border-gray-200 py-2.5 px-2 text-center">
                                <span className="px-2 py-0.5 rounded-full bg-[#1A284F] text-white text-[10px] font-bold">{it.bobot}</span>
                              </td>
                              <td className="border border-gray-200 py-2.5 px-3 text-gray-600 leading-relaxed">{it.definisi || "—"}</td>
                              <td className="border border-gray-200 py-2.5 px-3 text-gray-600">{it.source || "—"}</td>
                              <td className="border border-gray-200 py-2.5 px-3 text-center text-gray-700">
                                {it.colorIndicator ? <ColorValueBadge value={it.baseline2025} isBaseline /> : (it.baseline2025 || "—")}
                              </td>
                              <td className="border border-gray-200 py-2.5 px-3 text-center bg-yellow-50/70">
                                <div className="flex flex-col items-center gap-0.5">
                                  <span className="text-[11px] font-semibold text-gray-600">{rawTarget || "—"}</span>
                                  <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-yellow-100 text-amber-800 border border-yellow-300 whitespace-nowrap">
                                    Kosong saat Add
                                  </span>
                                </div>
                              </td>
                              <td className="border border-gray-200 py-2.5 px-3 text-center">
                                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${it.polaritas === "Maximize" ? "bg-blue-50 text-blue-700" : it.polaritas === "Minimize" ? "bg-orange-50 text-orange-700" : "bg-emerald-50 text-emerald-700"}`}>
                                  {it.polaritas}
                                </span>
                              </td>
                              <td className="border border-gray-200 py-2.5 px-3 text-gray-600 whitespace-pre-line leading-relaxed">{it.detailFormula || "—"}</td>
                              <td className="border border-gray-200 py-2.5 px-3 text-gray-600 whitespace-pre-line leading-relaxed">{it.keterangan || "—"}</td>
                              <td className="border border-gray-200 py-2.5 px-3 text-center text-gray-600">
                                {it.trackingPeriod}
                              </td>
                            </tr>
                          );
                        })}
                      </React.Fragment>
                    );
                  })}
                </tbody>
              </table>
            </DualScrollTableContainer>
          )}
        </div>

        <div className="flex flex-col gap-2.5 px-6 py-4 border-t border-gray-100 bg-gray-50/40 shrink-0">
          {selectedItem && bobotMismatch && (
            <div className="flex items-start gap-2 px-3.5 py-2.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800">
              <AlertCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
              <span>
                Bobot {sourceKind === "group" ? "KPI (Group)" : "KPI (Unit)"} (<strong>{selectedItem.bobot}</strong>) tidak sesuai dengan sisa bobot pada{" "}
                <strong>Section {targetSectionCode} — {targetSectionLabel}</strong> Anda saat ini (sisa bobot:{" "}
                <strong>{formatPctNum(remainingSectionBobot)}%</strong>).{" "}
                <strong>Sisa bobot perlu disesuaikan setelah KPI ditambahkan ke form.</strong>
              </span>
            </div>
          )}
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <span className="text-xs text-gray-500">
              {selectedItem ? (
                <>Terpilih: <strong className="text-[#1A284F]">{selectedItem.kpi}</strong> (Bobot {selectedItem.bobot} · Monthly Target &amp; Target {KPI_CYCLE_YEAR} akan dikosongkan)</>
              ) : (
                "Pilih 1 baris KPI (hanya baris KPI yang dapat dipilih, Section tidak memiliki checkbox)."
              )}
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2 rounded-lg text-sm font-semibold border border-gray-200 bg-white text-gray-600 hover:bg-gray-50"
              >
                Close
              </button>
              {selectedItem && (
                <button
                  type="button"
                  onClick={() => {
                    onSelectKpi(selectedItem);
                    onClose();
                  }}
                  className="flex items-center gap-1.5 px-5 py-2 rounded-lg text-sm font-semibold bg-[#1A284F] text-white hover:bg-[#131d3b]"
                >
                  <Plus className="w-4 h-4" /> Add
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function AddKPIModal({
  existingItems,
  onAdd,
  onClose,
  forDivision,
  hideCascading,
  onSectionCascade,
  ownerUser,
  editingItem,
  focusTargetAdjustment = false,
  onSaveEdit,
}: {
  existingItems: KPISetting[];
  onAdd: (item: KPISetting) => void;
  onClose: () => void;
  forDivision?: boolean;
  hideCascading?: boolean;
  onSectionCascade?: (section: string, type: string) => void;
  ownerUser?: ManagedUser;
  editingItem?: KPISetting | null;
  focusTargetAdjustment?: boolean;
  onSaveEdit?: (updated: KPISetting) => void;
}) {
  const isEditMode = Boolean(editingItem);
  const isUploadTargetAdjustMode = Boolean(focusTargetAdjustment || editingItem?.needsUploadTargetAdjustment);
  const periodeTrackingAnchorRef = useRef<HTMLDivElement | null>(null);
  const [showLihatAtasan, setShowLihatAtasan] = useState(false);
  const [showLihatBusinessSource, setShowLihatBusinessSource] = useState<"group" | "unit" | null>(null);
  const [atasanBobotWarning, setAtasanBobotWarning] = useState<string | null>(null);
  const [fromAtasanKpi, setFromAtasanKpi] = useState(false);
  const [fromBusinessKpiSource, setFromBusinessKpiSource] = useState<"KPI (Group)" | "KPI (Unit)" | null>(null);
  const [atasanBobotNeedsAdjust, setAtasanBobotNeedsAdjust] = useState(false);
  const [addTipOpen, setAddTipOpen] = useState(false);
  const activeActor = getActiveUser();
  const targetOwner = ownerUser ?? activeActor;
  const targetOwnerAuthLevel = resolveUserAuthorityLevel(targetOwner);
  const canLihatKpiGroup =
    !forDivision &&
    (targetOwner.role === "BOD" || isDirectorRoleOrGrouping(targetOwner));
  const canLihatKpiUnit =
    !forDivision &&
    !canLihatKpiGroup &&
    (targetOwner.role === "GM" ||
      targetOwner.role === "VGM" ||
      targetOwner.role === "vGM" ||
      targetOwnerAuthLevel === "gm_unit" ||
      targetOwnerAuthLevel === "vgm_unit");
  const canLihatKpiAtasan =
    !forDivision &&
    !canLihatKpiGroup &&
    LIHAT_KPI_ATASAN_ROLES.has(targetOwner.role) &&
    Boolean(targetOwner);
  const master = useMasterKpi();
  const dynamicPersonalSections = (master.personalSection?.length ? master.personalSection : PERSONAL_SECTION_OPTIONS.map((p) => ({
    value: p.value,
    description: p.label.replace(/^[A-Z]+\s*—\s*/, ""),
  }))).map((s) => ({
    value: s.value,
    label: `${s.value} — ${s.description || s.value}`,
    bobot: s.value === "A" ? "20%" : s.value === "B" ? "80%" : "",
  }));
  const dynamicDivisionSections = (master.section?.length ? master.section : DIVISION_SECTION_OPTIONS.map((d) => d.label.replace(/^[A-Z]+\s*—\s*/, ""))).map((lbl, idx) => {
    const code = SECTION_LABEL_TO_CODE[lbl] || String.fromCharCode("A".charCodeAt(0) + idx);
    return { value: code, label: `${code} — ${lbl}` };
  });
  const isRsupPersonalLockA = !forDivision && isRsupGroupCompanyUnit(targetOwner.company);
  const defaultPersonalSectionOpt = isRsupPersonalLockA
    ? (dynamicPersonalSections.find((s) => s.value === "B") ?? {
        value: "B",
        label: "B — Functional KPI",
        bobot: "80%",
      })
    : (dynamicPersonalSections[0] ?? { value: "A", label: "A — Objective KPI", bobot: "20%" });
  const firstDivision = dynamicDivisionSections[0] ?? { value: "A", label: "A — K3L Terintegrasi (SMK3/HSE)" };
  const existingBSectionRow = !forDivision ? existingItems.find((i) => i.section === defaultPersonalSectionOpt.value) : undefined;
  const initialPersonalBobot = (() => {
    if (forDivision) return "";
    if (existingBSectionRow) {
      const lim = resolveEffectiveSectionBobotNum(existingItems, defaultPersonalSectionOpt.value, false);
      return `${formatPctNum(lim)}%`;
    }
    const usedOthers = calcAllSectionsBobotSum(existingItems, false, undefined, defaultPersonalSectionOpt.value);
    const rem = Math.max(0, Math.round((100 - usedOthers) * 100) / 100);
    return rem > 0 ? `${formatPctNum(rem)}%` : defaultPersonalSectionOpt.bobot;
  })();
  const [tab, setTab] = useState<"section" | "subsection">(() => (editingItem ? "subsection" : "section"));
  const [form, setForm] = useState<Omit<KPISetting, "id">>(() =>
    editingItem
      ? {
          ...editingItem,
          sectionAlphabet: editingItem.sectionAlphabet || `${editingItem.section || "A"}.`,
          sectionLabel:
            editingItem.sectionLabel ||
            (forDivision ? firstDivision.label : defaultPersonalSectionOpt.label).replace(/^[A-Z]+\s*—\s*/, ""),
          sectionBobot: editingItem.sectionBobot || initialPersonalBobot,
          monthlyTargets: { ...(editingItem.monthlyTargets ?? {}) },
          hasKpiSub: Boolean(editingItem.hasKpiSub),
          kpiSubCount: editingItem.kpiSubCount ?? (editingItem.kpiSubs?.length || 0),
          kpiSubs: editingItem.kpiSubs ? editingItem.kpiSubs.map((s) => ({ ...s, monthlyTargets: { ...(s.monthlyTargets ?? {}) } })) : [],
          target2026:
            editingItem.hasKpiSub
              ? ensurePercentValueOrDefault(editingItem.target2026, "100%")
              : editingItem.needsUploadTargetAdjustment && Object.keys(editingItem.monthlyTargets ?? {}).length === 0
              ? ""
              : editingItem.target2026,
        }
      : {
    no: "",
    sectionAlphabet: `${forDivision ? firstDivision.value : defaultPersonalSectionOpt.value}.`,
    section: forDivision ? firstDivision.value : defaultPersonalSectionOpt.value,
    sectionLabel: (forDivision ? firstDivision.label : defaultPersonalSectionOpt.label).replace(/^[A-Z]+\s*—\s*/, ""),
    sectionBobot: forDivision ? "" : initialPersonalBobot,
    perspektif: "Proses", kpi: "", satuan: "", formula: "Jumlah",
    bobot: "", definisi: "", source: "", baseline2025: "", target2026: "", polaritas: "Maximize",
    detailFormula: "", keterangan: "", monthlyTargets: {}, colorIndicator: false, indicatorMode: "numeric",
    trackingPeriod: "Bulan", periodicTargetBlock: false, blockedMonths: [] as number[],
    hasKpiSub: false, kpiSubCount: 0, kpiSubs: [],
  });

  useEffect(() => {
    if (!isUploadTargetAdjustMode || tab !== "subsection") return;
    const timer = window.setTimeout(() => {
      periodeTrackingAnchorRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    }, 120);
    return () => window.clearTimeout(timer);
  }, [isUploadTargetAdjustMode, tab]);
  const [bobotError, setBobotError] = useState<BobotViolation | null>(null);
  const [sectionCascadeType, setSectionCascadeType] = useState<string>("FC");
  const indicatorMode: IndicatorMode = form.indicatorMode ?? "numeric";
  const colorMode = indicatorMode === "color";
  const ratioMode = indicatorMode === "ratio";
  const trackingPeriodOpts = master.trackingPeriod?.length ? master.trackingPeriod : [...STANDARD_TRACKING_PERIODS];
  const isCopiedPersonalKpi = fromAtasanKpi || Boolean(fromBusinessKpiSource);

  const set = (key: keyof typeof form, val: string) => setForm((p) => {
    const next = { ...p, [key]: val } as typeof form;
    if ((key === "formula" || key === "polaritas") && !p.hasKpiSub) {
      next.target2026 = computeTarget2026(p.monthlyTargets ?? {}, key === "formula" ? val : p.formula, {
        trackingPeriod: p.trackingPeriod,
        periodicTargetBlock: p.periodicTargetBlock,
        blockedMonths: p.blockedMonths,
        baselineSample: p.baseline2025,
        satuan: p.satuan,
        polaritas: key === "polaritas" ? val : p.polaritas,
      });
    }
    return next;
  });

  const handlePersonalTrackingPeriodChange = (nextPeriodRaw: string) => {
    const nextPeriod = normalizeTrackingPeriod(nextPeriodRaw);
    setForm((p) => {
      const stillPeriodic = isPeriodicTrackingType(nextPeriod);
      const prevBlocked = stillPeriodic ? normalizeBlockedMonths(p.blockedMonths) : [];
      const nextBlock = stillPeriodic && prevBlocked.length === 0 ? Boolean(p.periodicTargetBlock) : false;
      const nextBlockedList = stillPeriodic
        ? prevBlocked.length > 0
          ? prevBlocked
          : nextBlock
          ? [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].filter((i) => !getActiveMonthIndicesForPeriod(nextPeriod).includes(i))
          : []
        : [];
      const blockedSet = new Set<number>(nextBlockedList);
      const nextMt: Record<string, string> = {};
      MONTHS_LIST.forEach((mKey, idx) => {
        nextMt[mKey] = blockedSet.has(idx) ? "" : (p.monthlyTargets?.[mKey] ?? "");
      });
      const nextTarget =
        (p.indicatorMode ?? "numeric") === "ratio"
          ? computeRatioTarget2026(nextMt, {
              trackingPeriod: nextPeriod,
              periodicTargetBlock: nextBlock,
              blockedMonths: nextBlockedList,
            })
          : (p.indicatorMode ?? "numeric") === "color"
          ? computeColorTarget2026(nextMt, p.formula, {
              trackingPeriod: nextPeriod,
              periodicTargetBlock: nextBlock,
              blockedMonths: nextBlockedList,
            })
          : computeTarget2026(nextMt, p.formula, {
              trackingPeriod: nextPeriod,
              periodicTargetBlock: nextBlock,
              blockedMonths: nextBlockedList,
              baselineSample: p.baseline2025,
              satuan: p.satuan,
              polaritas: p.polaritas,
            });
      return {
        ...p,
        trackingPeriod: nextPeriod,
        periodicTargetBlock: nextBlock,
        blockedMonths: nextBlockedList,
        monthlyTargets: nextMt,
        target2026: nextTarget,
      };
    });
  };

  // When section changes, auto-fill sectionLabel, sectionAlphabet, and sectionBobot
  const [manualSection, setManualSection] = useState(false);

  const computeSectionStateForCode = (code: string) => {
    const existingRows = existingItems.filter((i) => i.section === code);
    const isExisting = existingRows.length > 0;
    const usedOtherSections = calcAllSectionsBobotSum(existingItems, Boolean(forDivision), undefined, code);
    const remainingForSection = Math.max(0, Math.round((100 - usedOtherSections) * 100) / 100);
    if (isExisting) {
      const lockedNum = resolveEffectiveSectionBobotNum(existingItems, code, Boolean(forDivision));
      return {
        isExisting: true,
        sectionBobotStr: `${formatPctNum(lockedNum)}%`,
        remainingForSection,
      };
    }
    // Section baru: sesuaikan default bobot ke dalam batas sisa dari 100%
    let suggestedNum = remainingForSection;
    if (forDivision) {
      const metaStr = (CORP_SECTION_META as Record<string, { bobot: string }>)[code]?.bobot ?? "";
      const metaNum = parsePctNum(metaStr);
      if (metaNum > 0 && metaNum <= remainingForSection) suggestedNum = metaNum;
    } else {
      const optStr = dynamicPersonalSections.find((o) => o.value === code)?.bobot ?? "";
      const optNum = parsePctNum(optStr);
      if (optNum > 0 && optNum <= remainingForSection) suggestedNum = optNum;
    }
    return {
      isExisting: false,
      sectionBobotStr: remainingForSection > 0 ? `${formatPctNum(suggestedNum)}%` : "",
      remainingForSection,
    };
  };

  const setSection = (code: string) => {
    if (isRsupPersonalLockA && code === "A") {
      return;
    }
    if (code === "__manual__") {
      const used = new Set(existingItems.map((i) => i.section));
      if (isRsupPersonalLockA) used.add("A");
      const nextCode = SECTION_LETTERS.find((l) => !used.has(l)) ?? "Z";
      const st = computeSectionStateForCode(nextCode);
      setManualSection(true);
      setForm((p) => ({
        ...p,
        section: nextCode,
        sectionLabel: "",
        sectionAlphabet: nextCode + ".",
        sectionBobot: st.sectionBobotStr,
        bobot: "",
      }));
      return;
    }
    setManualSection(false);
    const st = computeSectionStateForCode(code);
    const existingRow = existingItems.find((i) => i.section === code);
    if (existingRow) {
      const lbl = forDivision ? resolveKpiSectionLabel(existingRow) : resolvePersonalSectionLabel(existingRow);
      setForm((p) => ({
        ...p,
        section: code,
        sectionLabel: lbl,
        sectionAlphabet: code + ".",
        sectionBobot: st.sectionBobotStr,
        bobot: "",
      }));
      return;
    }
    if (forDivision) {
      const opt = dynamicDivisionSections.find((o) => o.value === code);
      setForm((p) => ({
        ...p,
        section: code,
        sectionLabel: opt?.label.replace(/^[A-Z] — /, "") ?? code,
        sectionAlphabet: code + ".",
        sectionBobot: st.sectionBobotStr,
        bobot: "",
      }));
    } else {
      const opt = dynamicPersonalSections.find((o) => o.value === code);
      setForm((p) => ({
        ...p,
        section: code,
        sectionLabel: opt?.label.replace(/^[A-Z] — /, "") ?? code,
        sectionAlphabet: code + ".",
        sectionBobot: st.sectionBobotStr,
        bobot: "",
      }));
    }
  };

  const setIndicatorMode = (mode: IndicatorMode, chosenRatioType?: RatioSubType) => setForm((p) => ({
    ...p,
    indicatorMode: mode,
    ratioType: mode === "ratio" ? (chosenRatioType ?? p.ratioType ?? "default") : undefined,
    colorIndicator: mode === "color",
    hasKpiSub: mode === "numeric" && isPercentSatuan(p.satuan) ? p.hasKpiSub : false,
    monthlyTargets: {},
    baseline2025: "",
    target2026: "",
    ...(mode === "color" ? { formula: "Nilai Akhir" } : mode === "ratio" ? { formula: "Jumlah" } : {}),
  }));

  const peerItems = isEditMode && editingItem ? existingItems.filter((i) => i.id !== editingItem.id) : existingItems;
  const isExistingSection = peerItems.some((i) => i.section === form.section) || Boolean(isEditMode && editingItem?.section === form.section);
  const usedOtherSectionsBobot = calcAllSectionsBobotSum(peerItems, Boolean(forDivision), undefined, form.section);
  const remainingSectionFrom100 = Math.max(0, Math.round((100 - usedOtherSectionsBobot) * 100) / 100);
  const activeSectionLimitNum = isExistingSection
    ? resolveEffectiveSectionBobotNum(existingItems, form.section, Boolean(forDivision))
    : parsePctNum(form.sectionBobot);
  const subUsedInSection = Math.round(calcSubSectionBobot(peerItems, form.section) * 100) / 100;
  const subRemainingInSection = Math.max(0, Math.round((activeSectionLimitNum - subUsedInSection) * 100) / 100);
  const isSectionQuotaFull = activeSectionLimitNum > 0 && subRemainingInSection <= 1e-6;
  const isNewSectionBlockedBy100 = !isExistingSection && remainingSectionFrom100 <= 1e-6;

  const availableSectionBobotOpts = buildRemainingBobotOptions(1, remainingSectionFrom100);
  const availableSubBobotOpts = buildRemainingBobotOptions(
    activeSectionLimitNum === 0 ? 0 : 1,
    subRemainingInSection,
    form.bobot || undefined,
    activeSectionLimitNum === 0,
  );

  const handleNextToSubSection = () => {
    if (!form.sectionBobot || isNewSectionBlockedBy100 || isSectionQuotaFull) return;
    const secNum = parsePctNum(form.sectionBobot);
    if (!isExistingSection && usedOtherSectionsBobot + secNum > 100 + 1e-6) {
      const conflictItems = Array.from(
        new Map(existingItems.map((i) => [i.section, i])).values(),
      ).map((i) => ({
        no: i.section,
        label: i.sectionLabel || `Section ${i.section}`,
        bobot: `${formatPctNum(resolveEffectiveSectionBobotNum(existingItems, i.section, Boolean(forDivision)))}%`,
      }));
      setBobotError({
        kind: "section_bobot",
        totalUsed: usedOtherSectionsBobot,
        remaining: remainingSectionFrom100,
        conflictItems,
      });
      return;
    }
    setTab("subsection");
  };

  const uploadFormatIssues = isEditMode && editingItem?._uploadedCheck
    ? validateKpiRowStandard(
        {
          ...form,
          id: editingItem.id,
          _uploadedCheck: true,
          target2026: form.hasKpiSub ? ensurePercentValueOrDefault(form.target2026, "100%") : form.target2026,
        } as KPISetting,
        master,
      )
    : [];
  const findUploadIssue = (prefix: string) => uploadFormatIssues.find((msg) => msg.toLowerCase().includes(prefix.toLowerCase()));
  const missingSubFields: string[] = (() => {
    const miss: string[] = [];
    if (!form.no.trim()) miss.push("No");
    if (!form.perspektif.trim()) miss.push("Perspektif");
    if (!form.kpi.trim()) miss.push("KPI");
    const sep = form.satuan.indexOf("/");
    const uPart = sep >= 0 ? form.satuan.slice(0, sep).trim() : form.satuan.trim();
    const pPart = sep >= 0 ? form.satuan.slice(sep + 1).trim() : "";
    if (!uPart || !pPart) miss.push("Satuan & Periode");
    if (!form.formula.trim()) miss.push("Formula Pencapaian");
    if (!form.bobot.trim()) miss.push("Bobot");
    if (!form.polaritas.trim()) miss.push("Polaritas");
    if (!form.definisi.trim()) miss.push("Definisi / Deskripsi");
    if (!form.source.trim()) miss.push("Source");
    if (!form.baseline2025.trim()) miss.push("Baseline 2025");
    if (ratioMode && form.ratioType === "news") {
      const bErr = validateNewsRatioInput(form.baseline2025);
      if (bErr) miss.push(`Baseline Rasio Berita (${bErr})`);
      const tErr = validateNewsRatioInput(form.target2026);
      if (form.target2026.trim() && tErr) miss.push(`Target Rasio Berita (${tErr})`);
      else if (!parseNewsRatio(form.target2026)) miss.push("Target Rasio Berita wajib format POSITIF:NEGATIF valid (penyebut > 0)");
      const invalidMonth = Object.entries(form.monthlyTargets ?? {}).find(([, v]) => Boolean(String(v ?? "").trim()) && Boolean(validateNewsRatioInput(v)));
      if (invalidMonth) miss.push(`Monthly Target ${invalidMonth[0]} tidak valid`);
    }
    if (!String(form.trackingPeriod ?? "").trim()) miss.push("Periode Tracking");
    if (form.hasKpiSub) {
      miss.push(...validateKpiSubDraftFields(form));
    } else if (!fromBusinessKpiSource && !form.target2026.trim()) {
      miss.push(`Target ${KPI_CYCLE_YEAR} (isi Target Bulanan)`);
    } else if (isUploadTargetAdjustMode && !hasFilledActiveMonthlyTargets(form)) {
      miss.push("Monthly Target bulanan wajib dilengkapi");
    }
    if (!form.detailFormula.trim()) miss.push("Detail Formula Pencapaian");
    uploadFormatIssues.forEach((iss) => {
      if (!miss.includes(iss)) miss.push(iss);
    });
    return miss;
  })();
  const hasPersonalDupNo = Boolean(
    normalizeKpiNoKey(form.no) &&
      peerItems.some((x) => normalizeKpiNoKey(x.no) === normalizeKpiNoKey(form.no)),
  );
  const canClickAddPersonal =
    missingSubFields.length === 0 &&
    uploadFormatIssues.length === 0 &&
    !hasPersonalDupNo &&
    !isSectionQuotaFull &&
    (subUsedInSection + parsePctNum(form.bobot) <= activeSectionLimitNum + 1e-6);

  const handleAdd = () => {
    if (!canClickAddPersonal) {
      setAddTipOpen(true);
      if (uploadFormatIssues.length > 0) {
        toast.error(`Perbaiki field yang belum sesuai standar Master KPI: ${uploadFormatIssues.join(", ")}`);
      }
      return;
    }
    const bobot = parsePctNum(form.bobot);
    const sectionLimit = activeSectionLimitNum;
    const sectionUsed = calcSubSectionBobot(peerItems, form.section);
    if (sectionLimit > 0 && sectionUsed >= sectionLimit - 1e-6) {
      setBobotError({
        kind: "sub_section_bobot",
        sectionLabel: form.sectionLabel || `Section ${form.section}`,
        sectionLimit,
        remaining: Math.max(0, sectionLimit - sectionUsed),
        conflictItems: peerItems
          .filter((i) => i.section === form.section)
          .map((i) => ({ no: i.no, label: i.kpi.split("\n")[0], bobot: i.bobot })),
      });
      return;
    }
    if (sectionUsed + bobot > sectionLimit + 1e-6) {
      setBobotError({
        kind: "sub_section_bobot",
        sectionLabel: form.sectionLabel || `Section ${form.section}`,
        sectionLimit,
        remaining: Math.max(0, sectionLimit - sectionUsed),
        conflictItems: peerItems
          .filter((i) => i.section === form.section)
          .map((i) => ({ no: i.no, label: i.kpi.split("\n")[0], bobot: i.bobot })),
      });
      return;
    }
    const totalUsed = calcTotalBobot(peerItems);
    if (totalUsed + bobot > 100 + 1e-6) {
      setBobotError({ kind: "global", totalUsed, remaining: 100 - totalUsed,
        conflictItems: peerItems.map((i) => ({ no: i.no, label: i.kpi.split("\n")[0], bobot: i.bobot })) });
      return;
    }
    if (!hideCascading && sectionCascadeType) onSectionCascade?.(form.section, sectionCascadeType);
    const derivedTracking = normalizeTrackingPeriod(form.trackingPeriod, form.satuan);
    const pinnedSectionBobot = `${formatPctNum(sectionLimit)}%`;
    const effectiveBlocked = Array.from(
      resolveEffectiveBlockedMonthSet({
        trackingPeriod: derivedTracking,
        periodicTargetBlock: isPeriodicTrackingType(derivedTracking) ? form.periodicTargetBlock : false,
        blockedMonths: form.blockedMonths,
        monthlyTargets: form.monthlyTargets,
      }),
    ).sort((a, b) => a - b);
    const effectiveHasSub = Boolean(form.hasKpiSub) && isPercentSatuan(form.satuan) && (form.indicatorMode ?? "numeric") === "numeric";
    const normalizedSubs = effectiveHasSub
      ? (form.kpiSubs ?? [])
          .slice(0, Math.min(6, Math.max(2, Number(form.kpiSubCount ?? 2))))
          .map((s) => ({
            ...s,
            polaritas:
              s.polaritas === "Minimize"
                ? ("Minimize" as const)
                : s.polaritas === "Maximize"
                ? ("Maximize" as const)
                : form.polaritas === "Minimize"
                ? ("Minimize" as const)
                : ("Maximize" as const),
          }))
      : undefined;
    const finalItem: KPISetting = {
      ...form,
      target2026: effectiveHasSub ? ensurePercentValueOrDefault(form.target2026, "100%") : form.target2026,
      hasKpiSub: effectiveHasSub,
      kpiSubCount: effectiveHasSub ? normalizedSubs?.length : undefined,
      kpiSubs: normalizedSubs,
      needsUploadTargetAdjustment: false,
      sectionBobot: pinnedSectionBobot,
      trackingPeriod: derivedTracking,
      periodicTargetBlock: isPeriodicTrackingType(derivedTracking) ? Boolean(form.periodicTargetBlock) : false,
      blockedMonths: effectiveBlocked,
      id: editingItem?.id ?? `kpi-${Date.now()}`,
    };
    if (isEditMode && onSaveEdit) {
      onSaveEdit(finalItem);
    } else {
      onAdd(finalItem);
    }
    onClose();
  };

  // Sinkronkan section awal saat modal dibuka agar status read-only & sisa kuota langsung akurat
  useEffect(() => {
    if (isEditMode) return;
    if (existingItems.length > 0) {
      const sortedSecs = Array.from(new Set(existingItems.map((i) => i.section)))
        .filter((sec) => !(isRsupPersonalLockA && sec === "A"))
        .sort();
      if (sortedSecs.length === 0) {
        setSection(forDivision ? firstDivision.value : defaultPersonalSectionOpt.value);
        return;
      }
      // Utamakan section yang kuota sub-section-nya masih belum penuh, atau section pertama
      const openSec = sortedSecs.find((sec) => {
        const lim = resolveEffectiveSectionBobotNum(existingItems, sec, Boolean(forDivision));
        const used = calcSubSectionBobot(existingItems, sec);
        return lim > 0 && used < lim - 1e-6;
      });
      setSection(openSec ?? sortedSecs[0]);
    } else {
      setSection(forDivision ? firstDivision.value : defaultPersonalSectionOpt.value);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Section dari baris yang sudah ada (termasuk hasil copy KPI (Group)/(Unit)) + section manual
  const labelOf = (i: KPISetting) => (forDivision ? resolveKpiSectionLabel(i) : resolvePersonalSectionLabel(i));
  const existingSectionOpts = Array.from(new Map(existingItems.map((i) => [i.section, i])).values())
    .map((i) => ({ value: i.section, label: `${i.section} — ${labelOf(i)}`, bobot: i.sectionBobot ?? "" }));
  const baseSectionOptions = forDivision ? dynamicDivisionSections : dynamicPersonalSections;
  const sectionOptions = [
    ...existingSectionOpts,
    ...baseSectionOptions.filter((o) => !existingSectionOpts.some((e) => e.value === o.value)),
  ].sort((a, b) => a.value.localeCompare(b.value));
  const cascTypeOpts = master.cascadingTypes?.length
    ? master.cascadingTypes
    : [
        { value: "FC", description: "Full Cascading" },
        { value: "PC", description: "Partial Cascading" },
        { value: "CC", description: "Contributing Cascading" },
      ];
  const formulaOpts = master.formula?.length ? master.formula : FORMULA_OPTIONS;
  const polaritasOpts = master.polaritas?.length
    ? master.polaritas.map((v) => ({ value: v as Polaritas, label: v }))
    : POLARITAS_OPTIONS;
  const modalTitle = forDivision ? "Add New KPI — Division" : "Add New KPI — Personal";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-3 sm:p-5">
      <div
        className="bg-white rounded-2xl shadow-2xl w-[96vw] max-w-[96vw] h-[93vh] max-h-[93vh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 sm:px-8 py-4 bg-gradient-to-r from-[#1A284F] via-[#233566] to-[#2B417A] text-white shrink-0">
          <div>
            <h3 className="font-bold text-white text-lg">{modalTitle}</h3>
            <p className="text-xs text-sky-200/90 mt-0.5">{forDivision ? "KPI Divisi 2026" : "KPI Personal 2026"}</p>
          </div>
          <button type="button" onClick={onClose} className="p-1.5 hover:bg-white/15 rounded-lg transition-colors" title="Close"><X className="w-4 h-4 text-white/80" /></button>
        </div>

        {/* Tabs */}
        <div className="flex items-center border-b border-slate-200/80 bg-slate-50/70 px-6 sm:px-8 pt-3 gap-1 shrink-0 flex-wrap">
          {([{ id: "section", label: "Section" }, { id: "subsection", label: "Sub Section" }] as const).map(t => (
            <button
              key={t.id}
              type="button"
              disabled={t.id === "subsection" && (!form.sectionBobot || isNewSectionBlockedBy100 || isSectionQuotaFull)}
              onClick={() => {
                if (t.id === "subsection") handleNextToSubSection();
                else setTab("section");
              }}
              className={`px-4 py-2 text-sm font-semibold rounded-t-lg transition-colors disabled:opacity-40 disabled:cursor-not-allowed ${tab === t.id ? "bg-[#1A284F] text-white" : "text-gray-500 hover:text-[#1A284F] hover:bg-gray-50"}`}>
              {t.label}
            </button>
          ))}
          {canLihatKpiGroup && tab === "subsection" && (
            <button
              type="button"
              onClick={() => setShowLihatBusinessSource("group")}
              className="ml-2 mb-1 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-sky-50 text-sky-700 border border-sky-200 hover:bg-sky-100 transition-colors"
            >
              <Layers className="w-3.5 h-3.5" />
              Lihat KPI (Group)
            </button>
          )}
          {canLihatKpiUnit && tab === "subsection" && (
            <button
              type="button"
              onClick={() => setShowLihatBusinessSource("unit")}
              className="ml-2 mb-1 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-sky-50 text-sky-700 border border-sky-200 hover:bg-sky-100 transition-colors"
            >
              <Layers className="w-3.5 h-3.5" />
              Lihat KPI (Unit)
            </button>
          )}
          {canLihatKpiAtasan && tab === "subsection" && (
            <button
              type="button"
              onClick={() => setShowLihatAtasan(true)}
              className={`${canLihatKpiUnit ? "ml-1" : "ml-2"} mb-1 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-sky-50 text-sky-700 border border-sky-200 hover:bg-sky-100 transition-colors`}
            >
              <Layers className="w-3.5 h-3.5" />
              Lihat KPI Atasan
            </button>
          )}
        </div>

        <div className="px-6 sm:px-8 py-5 flex flex-col gap-4 flex-1 overflow-y-auto">

          {/* ══ SECTION TAB ══ */}
          {tab === "section" && (
            <>
              <Field label="Section">
                <select value={manualSection ? "__manual__" : form.section} onChange={(e) => setSection(e.target.value)} className={inputCls}>
                  {sectionOptions.map(({ value, label }) => {
                    const disabledOpt = isRsupPersonalLockA && value === "A";
                    return (
                      <option key={value} value={value} disabled={disabledOpt}>
                        {disabledOpt ? `${label} (20% · Default Terkunci)` : label}
                      </option>
                    );
                  })}
                  <option value="__manual__">+ Tambah Section Manual…</option>
                </select>
                {manualSection && (
                  <div className="mt-2 grid grid-cols-[90px_1fr] gap-2">
                    <select
                      value={form.section}
                      onChange={(e) => {
                        const code = e.target.value;
                        const st = computeSectionStateForCode(code);
                        setForm((p) => ({
                          ...p,
                          section: code,
                          sectionAlphabet: code + ".",
                          sectionBobot: st.sectionBobotStr,
                          bobot: "",
                        }));
                      }}
                      className={inputCls}
                      aria-label="Kode Section"
                    >
                      {SECTION_LETTERS.filter(
                        (l) =>
                          !(isRsupPersonalLockA && l === "A") &&
                          (!existingItems.some((i) => i.section === l) || l === form.section),
                      ).map((l) => (
                        <option key={l} value={l}>{l}</option>
                      ))}
                    </select>
                    <input
                      value={form.sectionLabel ?? ""}
                      onChange={(e) => setForm(p => ({ ...p, sectionLabel: e.target.value }))}
                      placeholder="Nama section baru…"
                      className={inputCls}
                    />
                  </div>
                )}
                <p className="text-[10px] text-gray-400 mt-1">Pilih section (termasuk section hasil copy) atau tambahkan section manual.</p>
              </Field>

              {/* Preview badge */}
              {form.section && (
                <div className="flex items-center gap-3 px-3 py-2.5 rounded-lg bg-[#1A284F]/5 border border-[#1A284F]/15">
                  <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg text-white text-xs font-bold shrink-0"
                    style={{ background: (CORP_SECTION_META as Record<string, { bg: string }>)[form.section]?.bg ?? "#1A284F" }}>
                    {form.section}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-bold text-[#1A284F] truncate">{form.sectionLabel}</p>
                    <p className="text-[10px] text-gray-400 mt-0.5">Alphabet: <span className="font-semibold text-gray-600">{form.sectionAlphabet}</span></p>
                  </div>
                </div>
              )}

              {/* Section Bobot */}
              <Field label="Section Bobot">
                {isExistingSection ? (
                  <>
                    <div className={`${inputCls} bg-gray-100 text-[#1A284F] font-bold flex items-center justify-between cursor-not-allowed select-none`}>
                      <span>{`${formatPctNum(activeSectionLimitNum)}%`}</span>
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-gray-500">
                        <Lock className="w-3.5 h-3.5" /> Read-only
                      </span>
                    </div>
                    <p className="text-[11px] text-blue-700 mt-1 flex items-center gap-1.5">
                      <Lock className="w-3 h-3 shrink-0" />
                      Section ini sudah memiliki Sub Section sehingga bobot Section bersifat read-only di modal (dapat disesuaikan langsung pada dropdown tabel).
                    </p>
                  </>
                ) : isNewSectionBlockedBy100 ? (
                  <div className="px-3.5 py-2.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-800 font-medium">
                    Total bobot seluruh Section yang ada sudah mencapai <strong>{formatPctNum(usedOtherSectionsBobot)}%</strong> (100%). Untuk membuat Section baru, kurangi terlebih dahulu bobot salah satu Section pada tabel.
                  </div>
                ) : (
                  <>
                    <select
                      value={form.sectionBobot ?? ""}
                      onChange={(e) => set("sectionBobot" as keyof typeof form, e.target.value)}
                      className={inputCls}
                    >
                      <option value="">— Pilih Section Bobot (Maks. Sisa {formatPctNum(remainingSectionFrom100)}%) —</option>
                      {availableSectionBobotOpts.map((b) => (
                        <option key={b} value={b}>
                          {b}{parsePctNum(b) === remainingSectionFrom100 ? " (Sisa penuh dari 100%)" : ""}
                        </option>
                      ))}
                    </select>
                    <p className="text-[11px] text-emerald-700 mt-1">
                      Bobot Section terpakai saat ini: <strong>{formatPctNum(usedOtherSectionsBobot)}%</strong> · Sisa kuota dari 100%: <strong>{formatPctNum(remainingSectionFrom100)}%</strong>.
                    </p>
                  </>
                )}
              </Field>

              {/* Info Sisa Kuota Sub Section pada Section terpilih */}
              {isExistingSection && (
                isSectionQuotaFull ? (
                  <div className="px-4 py-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 font-medium leading-relaxed">
                    Total bobot Sub Section pada <strong>Section {form.section} ({form.sectionLabel})</strong> sudah terpenuhi <strong>{formatPctNum(subUsedInSection)}%</strong> dari batas <strong>{formatPctNum(activeSectionLimitNum)}%</strong>. Anda tidak dapat menambahkan Sub Section baru pada section ini kecuali mengurangi bobot Sub Section sebelumnya atau menaikkan bobot Section di tabel.
                  </div>
                ) : (
                  <div className="px-4 py-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 flex items-center justify-between flex-wrap gap-2">
                    <span>
                      Kuota Sub Section pada <strong>Section {form.section}</strong>: terpakai <strong>{formatPctNum(subUsedInSection)}%</strong> dari <strong>{formatPctNum(activeSectionLimitNum)}%</strong>
                    </span>
                    <span className="font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                      Sisa tersedia: {formatPctNum(subRemainingInSection)}%
                    </span>
                  </div>
                )
              )}

              {/* Cascading */}
              {!hideCascading && (
              <Field label="Cascading">
                <select
                  value={sectionCascadeType}
                  onChange={(e) => setSectionCascadeType(e.target.value)}
                  className={inputCls}
                  style={{
                    background: CASCADING_CELL_BG[sectionCascadeType] ?? "#f9fafb",
                    borderColor: CASCADING_CELL_BORDER[sectionCascadeType] ?? "#e5e7eb",
                    color: CASCADING_CELL_COLOR[sectionCascadeType] ?? "#374151",
                    fontWeight: 700,
                  }}
                >
                  {cascTypeOpts.map((ct) => (
                    <option key={ct.value} value={ct.value} style={{ background: "#fff", color: "#1A284F" }}>
                      {ct.value} — {ct.description || ct.value}
                    </option>
                  ))}
                </select>
                <div className="mt-2 px-3 py-2 rounded-lg bg-gray-50 border border-gray-100 text-[10px] text-gray-500 leading-relaxed">
                  {sectionCascadeType === "FC" && <><span className="font-bold text-indigo-700">FC — Full Cascading:</span> Level di bawah tidak dapat mengubah Section Bobot maupun nama section.</>}
                  {sectionCascadeType === "PC" && <><span className="font-bold text-amber-700">PC — Partial Cascading:</span> Level di bawah dapat mengubah Section Bobot, namun nama section tetap read-only.</>}
                  {sectionCascadeType === "CC" && <><span className="font-bold text-teal-700">CC — Contributing Cascading:</span> Level di bawah dapat mengubah Section Bobot dan Section Name.</>}
                </div>
              </Field>
              )}

              <div className="flex items-center justify-between pt-2">
                {!form.sectionBobot && !isNewSectionBlockedBy100 && (
                  <p className="text-[11px] text-amber-600 font-medium">Choose Section Bobot to continue.</p>
                )}
                <div className="ml-auto">
                  <button
                    type="button"
                    onClick={handleNextToSubSection}
                    disabled={!form.sectionBobot || isNewSectionBlockedBy100 || isSectionQuotaFull || (manualSection && !form.sectionLabel?.trim())}
                    className="flex items-center gap-2 px-5 py-2 rounded-lg text-sm font-semibold bg-[#1A284F] text-white hover:bg-[#131d3b] disabled:opacity-40 disabled:cursor-not-allowed">
                    Next: Sub Section →
                  </button>
                </div>
              </div>
            </>
          )}

          {/* ══ SUB SECTION TAB ══ */}
          {tab === "subsection" && (
            <>
              {atasanBobotWarning && (
                <div
                  className={`flex items-start gap-2 px-4 py-2.5 rounded-xl border text-xs font-medium ${
                    parsePctNum(form.bobot) > subRemainingInSection + 1e-6
                      ? "bg-rose-50 border-rose-200 text-rose-800"
                      : "bg-yellow-50/90 border-yellow-300 text-amber-900"
                  }`}
                >
                  <AlertCircle
                    className={`w-4 h-4 shrink-0 mt-0.5 ${
                      parsePctNum(form.bobot) > subRemainingInSection + 1e-6 ? "text-rose-500" : "text-amber-600"
                    }`}
                  />
                  <span>{atasanBobotWarning}</span>
                </div>
              )}
              <div className="flex items-center justify-between gap-3 px-4 py-2.5 rounded-xl bg-[#1A284F]/5 border border-[#1A284F]/15 text-xs flex-wrap">
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded bg-[#1A284F] text-white font-bold">{form.section}</span>
                  <span className="font-bold text-[#1A284F]">{form.sectionLabel}</span>
                  <span className="text-gray-500">· Bobot Section: <strong>{formatPctNum(activeSectionLimitNum)}%</strong></span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-gray-600">Terpakai: <strong>{formatPctNum(subUsedInSection)}%</strong></span>
                  <span className={`px-2.5 py-0.5 rounded-full font-bold ${isSectionQuotaFull ? "bg-red-100 text-red-700" : "bg-emerald-100 text-emerald-700"}`}>
                    Sisa Bobot Sub Section: {formatPctNum(subRemainingInSection)}%
                  </span>
                </div>
              </div>

              {isSectionQuotaFull && (
                <div className="px-4 py-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 font-semibold">
                  Kuota bobot pada section ini sudah penuh ({formatPctNum(activeSectionLimitNum)}%). Tidak dapat menambahkan Sub Section baru.
                </div>
              )}

              {uploadFormatIssues.length > 0 && (
                <div className="flex items-start gap-2.5 px-3.5 py-2.5 rounded-xl bg-rose-50/85 border border-rose-200 text-rose-800 text-xs">
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                  <div className="leading-relaxed">
                    <span className="font-bold text-rose-900">Format belum sesuai standar Master KPI (wajib diperbaiki sebelum menyimpan):</span>{" "}
                    {uploadFormatIssues.join(" · ")}
                  </div>
                </div>
              )}
              <div className="grid grid-cols-2 gap-3">
                {(() => {
                  const hasDupNo = hasPersonalDupNo;
                  const showSoftYellowNo = !hasDupNo && isCopiedPersonalKpi && Boolean(form.no.trim());
                  return (
                    <div
                      className={`flex flex-col gap-1.5 rounded-xl p-3.5 transition-all shadow-2xs ${
                        hasDupNo
                          ? "bg-rose-50/90 border-2 border-rose-300 ring-2 ring-rose-100"
                          : showSoftYellowNo
                          ? "bg-yellow-50/85 border-2 border-yellow-300 ring-2 ring-yellow-100/90"
                          : `border ${FIELD_TONE_STYLES.indigo.wrap}`
                      }`}
                    >
                      <label
                        className={`inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide ${
                          hasDupNo
                            ? "text-rose-800"
                            : showSoftYellowNo
                            ? "text-amber-800"
                            : FIELD_TONE_STYLES.indigo.label
                        }`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                            hasDupNo
                              ? "bg-rose-500"
                              : showSoftYellowNo
                              ? "bg-yellow-500"
                              : FIELD_TONE_STYLES.indigo.dot
                          }`}
                        />
                        <span>No *</span>
                      </label>
                      <input
                        value={form.no}
                        onChange={(e) => set("no", e.target.value)}
                        placeholder="e.g. 8"
                        className={`${inputCls} ${
                          hasDupNo
                            ? "border-rose-300 bg-rose-50/70 focus:border-rose-400"
                            : showSoftYellowNo
                            ? "border-yellow-300 bg-yellow-50/60 text-amber-950 font-semibold focus:border-amber-500"
                            : ""
                        }`}
                      />
                      {hasDupNo ? (
                        <p className="mt-0.5 text-[10px] font-semibold text-rose-700">
                          No KPI sama, pastikan tidak ada No KPI yang sama
                        </p>
                      ) : showSoftYellowNo ? (
                        <p className="mt-0.5 text-[11px] font-medium text-amber-800 flex items-center gap-1">
                          <AlertCircle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                          <span>Pastikan nomor Perspektif KPI sudah sesuai</span>
                        </p>
                      ) : null}
                    </div>
                  );
                })()}
                <Field label="Perspektif" errorText={findUploadIssue("perspektif")}>
                  <select value={form.perspektif} onChange={(e) => set("perspektif", e.target.value)} className={`${inputCls} ${findUploadIssue("perspektif") ? "border-rose-300 bg-white text-rose-900" : ""}`}>
                    <option value="">— Perspektif —</option>
                    {form.perspektif && !master.perspektif.includes(form.perspektif) && (
                      <option value={form.perspektif}>{form.perspektif}</option>
                    )}
                    {master.perspektif.map((p) => <option key={p}>{p}</option>)}
                  </select>
                </Field>
              </div>

              <Field label="KPI *" errorText={findUploadIssue("nama kpi")}>
                <textarea rows={3} value={form.kpi} onChange={(e) => set("kpi", e.target.value)} placeholder="KPI name / description" className={`${inputCls} resize-none ${findUploadIssue("nama kpi") ? "border-rose-300 bg-white text-rose-900" : ""}`} />
              </Field>
              <SatuanField
                value={form.satuan}
                errorText={findUploadIssue("satuan")}
                onChange={(v) =>
                  setForm((p) => {
                    if ((p.indicatorMode ?? "numeric") !== "numeric") return { ...p, satuan: v };
                    const wantPct = isPercentSatuan(v);
                    const nextHasSub = wantPct ? Boolean(p.hasKpiSub) : false;
                    const nextMt: Record<string, string> = {};
                    Object.entries(p.monthlyTargets ?? {}).forEach(([mk, mv]) => {
                      nextMt[mk] = syncPercentSuffixOnValue(mv, wantPct);
                    });
                    const nextBase = syncPercentSuffixOnValue(p.baseline2025, wantPct);
                    const nextTgt = computeTarget2026(nextMt, p.formula, {
                      trackingPeriod: p.trackingPeriod,
                      periodicTargetBlock: p.periodicTargetBlock,
                      blockedMonths: p.blockedMonths,
                      baselineSample: nextBase,
                      satuan: v,
                      polaritas: p.polaritas,
                    });
                    return {
                      ...p,
                      satuan: v,
                      hasKpiSub: nextHasSub,
                      baseline2025: nextBase,
                      monthlyTargets: nextMt,
                      target2026: nextHasSub
                        ? ensurePercentValueOrDefault(p.target2026, "100%")
                        : (nextTgt || syncPercentSuffixOnValue(p.target2026, wantPct)),
                    };
                  })
                }
                unitOptions={master.satuan}
                periodeOptions={master.period}
              />

              <Field label="Formula Pencapaian" errorText={findUploadIssue("formula")}>
                {colorMode || ratioMode
                  ? <div className={inputCls + " bg-gray-50 text-[#1A284F] font-semibold cursor-default select-none"}>{form.formula}</div>
                  : <select value={form.formula} onChange={(e) => set("formula", e.target.value)} className={`${inputCls} ${findUploadIssue("formula") ? "border-rose-300 bg-white text-rose-900" : ""}`}>
                      <option value="">— Pilih Formula —</option>
                      {form.formula && !formulaOpts.includes(form.formula) && (
                        <option value={form.formula}>{form.formula}</option>
                      )}
                      {formulaOpts.map((f) => <option key={f}>{f}</option>)}
                    </select>}
              </Field>

              <div className="grid grid-cols-2 gap-4">
                {(() => {
                  const bobotExceedsRemaining = parsePctNum(form.bobot) > subRemainingInSection + 1e-6;
                  const bobotFmtIssue = findUploadIssue("bobot");
                  const showSoftRedBobot = bobotExceedsRemaining || Boolean(bobotFmtIssue);
                  const showSoftYellowBobot = !showSoftRedBobot && isCopiedPersonalKpi && Boolean(form.bobot);
                  return (
                    <div
                      className={`flex flex-col gap-1.5 rounded-xl p-3.5 transition-all shadow-2xs ${
                        showSoftRedBobot
                          ? "bg-rose-50/75 border border-rose-300 ring-1 ring-rose-100"
                          : showSoftYellowBobot
                          ? "bg-amber-50/45 border border-amber-200 ring-1 ring-amber-100/70"
                          : `border ${FIELD_TONE_STYLES.emerald.wrap}`
                      }`}
                    >
                      <label
                        className={`inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide ${
                          showSoftRedBobot
                            ? "text-rose-800"
                            : showSoftYellowBobot
                            ? "text-amber-800"
                            : FIELD_TONE_STYLES.emerald.label
                        }`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                            showSoftRedBobot
                              ? "bg-rose-500"
                              : showSoftYellowBobot
                              ? "bg-yellow-500"
                              : FIELD_TONE_STYLES.emerald.dot
                          }`}
                        />
                        <span>{`Bobot * (Maks. Sisa Section: ${formatPctNum(subRemainingInSection)}%)`}</span>
                      </label>
                      <select
                        value={form.bobot}
                        disabled={isSectionQuotaFull}
                        onChange={(e) => {
                          const nextVal = e.target.value;
                          set("bobot", nextVal);
                          const nextNum = parsePctNum(nextVal);
                          if (nextVal && nextNum <= subRemainingInSection + 1e-6) {
                            setAtasanBobotNeedsAdjust(false);
                            setAtasanBobotWarning(null);
                          }
                        }}
                        className={`${inputCls} disabled:bg-gray-100 disabled:cursor-not-allowed ${
                          showSoftRedBobot
                            ? "border-2 border-rose-300 bg-white text-rose-900 font-semibold"
                            : showSoftYellowBobot
                            ? "border-2 border-yellow-300 bg-yellow-50/60 text-amber-950 font-semibold"
                            : ""
                        }`}
                      >
                        <option value="">— Pilih Bobot (Sisa {formatPctNum(subRemainingInSection)}%) —</option>
                        {form.bobot && !availableSubBobotOpts.includes(form.bobot) && (
                          <option value={form.bobot}>{form.bobot}</option>
                        )}
                        {availableSubBobotOpts.map((b) => {
                          const bNum = parsePctNum(b);
                          return (
                            <option key={b} value={b}>
                              {b}
                              {bNum > subRemainingInSection + 1e-6
                                ? ` (Melebihi sisa ${formatPctNum(subRemainingInSection)}% — wajib disesuaikan)`
                                : bNum === subRemainingInSection && subRemainingInSection > 0
                                  ? " (Gunakan seluruh sisa section)"
                                  : ""}
                            </option>
                          );
                        })}
                      </select>
                      {showSoftRedBobot && (
                        <p className="text-[11px] font-medium text-rose-700 leading-snug mt-0.5">
                          {bobotExceedsRemaining
                            ? `Bobot (${form.bobot}) melebihi sisa bobot Section ${form.section} (${formatPctNum(subRemainingInSection)}%). Sesuaikan bobot agar tidak melebihi sisa kuota.`
                            : bobotFmtIssue}
                        </p>
                      )}
                      {showSoftYellowBobot && (
                        <p className="text-[11px] font-medium text-amber-800 leading-snug mt-0.5 flex items-start gap-1">
                          <AlertCircle className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
                          <span>
                            {atasanBobotNeedsAdjust
                              ? `Bobot ${fromBusinessKpiSource || "KPI Atasan"} (${form.bobot}) belum sama dengan sisa bobot Section ${form.section} (${formatPctNum(subRemainingInSection)}%). Pastikan sisa bobot disesuaikan.`
                              : `Bobot berasal dari ${fromBusinessKpiSource || "KPI yang di-copy"} (${form.bobot}) — pastikan bobot KPI sudah sesuai.`}
                          </span>
                        </p>
                      )}
                    </div>
                  );
                })()}
                <Field label="Polaritas" errorText={findUploadIssue("polaritas")}>
                  <select value={form.polaritas} onChange={(e) => set("polaritas", e.target.value as Polaritas)} className={`${inputCls} ${findUploadIssue("polaritas") ? "border-rose-300 bg-white text-rose-900" : ""}`}>
                    <option value="">— Pilih Polaritas —</option>
                    {form.polaritas && !polaritasOpts.some((p) => p.value === form.polaritas) && (
                      <option value={form.polaritas}>{form.polaritas}</option>
                    )}
                    {polaritasOpts.map((p) => <option key={p.value} value={p.value}>{p.label}</option>)}
                  </select>
                </Field>
              </div>

              <Field label="Definisi / Deskripsi" errorText={findUploadIssue("definisi")}>
                <textarea rows={3} value={form.definisi} onChange={(e) => set("definisi", e.target.value)} className={`${inputCls} resize-none ${findUploadIssue("definisi") ? "border-rose-300 bg-white text-rose-900" : ""}`} />
              </Field>
              <Field label="Source"><input value={form.source} onChange={(e) => set("source", e.target.value)} placeholder="e.g. Laporan HRD" className={inputCls} /></Field>

              <ColorIndicatorRadio value={indicatorMode} ratioType={form.ratioType ?? "default"} onChange={setIndicatorMode} />

              <div
                className={
                  isUploadTargetAdjustMode
                    ? "rounded-2xl border border-amber-200/90 bg-amber-50/45 ring-1 ring-amber-100/70 p-4 flex flex-col gap-4"
                    : "flex flex-col gap-4"
                }
              >
              {colorMode ? (
                <BaselineColorField value={form.baseline2025} onChange={(v) => set("baseline2025", v)} />
              ) : ratioMode ? (
                <Field
                  label={`Baseline ${Number(KPI_CYCLE_YEAR) - 1}`}
                  errorText={form.ratioType === "news" ? (validateNewsRatioInput(form.baseline2025) ?? undefined) : undefined}
                >
                  {form.ratioType === "news" ? (
                    <input
                      type="text"
                      value={form.baseline2025}
                      onChange={(e) => set("baseline2025", sanitizeNewsRatioInput(e.target.value))}
                      placeholder="Contoh: 4:1 (Positif:Negatif)"
                      className={`${inputCls} ${validateNewsRatioInput(form.baseline2025) ? "border-rose-300 bg-rose-50/70 text-rose-900" : ""}`}
                    />
                  ) : (form.ratioType ?? "default") === "custom" ? (
                    <input
                      type="text"
                      value={form.baseline2025}
                      onChange={(e) => set("baseline2025", sanitizeCustomRatioInput(e.target.value))}
                      placeholder="Contoh persen: 2%:10% · Contoh numerik: 100:200"
                      className={inputCls}
                    />
                  ) : (
                    <select value={form.baseline2025} onChange={(e) => set("baseline2025", e.target.value)} className={inputCls}>
                      <option value="">— Pilih Ratio —</option>
                      {RATIO_OPTIONS.map((r) => <option key={r} value={r}>{r}</option>)}
                    </select>
                  )}
                </Field>
              ) : (
                <Field label={`Baseline ${Number(KPI_CYCLE_YEAR) - 1}`} errorText={findUploadIssue("pemisah ribuan")}>
                  <input
                    type="text"
                    inputMode="decimal"
                    value={form.baseline2025}
                    onChange={(e) => {
                      const el = e.currentTarget;
                      const pct = isPercentSatuan(form.satuan);
                      const formatted = pct
                        ? applyAutoPercentInput(el.value, form.baseline2025)
                        : sanitizeKpiNumericInput(el.value);
                      set("baseline2025", formatted);
                      if (pct && formatted.endsWith("%")) {
                        const pos = Math.max(0, formatted.length - 1);
                        window.requestAnimationFrame(() => {
                          try { el.setSelectionRange(pos, pos); } catch { /* ignore */ }
                        });
                      }
                    }}
                    placeholder="Contoh: 10.000 / 10,5 / 10.00,01"
                    className={findUploadIssue("pemisah ribuan") ? `${inputCls} border-rose-300 bg-white text-rose-900` : isUploadTargetAdjustMode ? `${inputCls} border-amber-200 bg-white` : inputCls}
                  />
                </Field>
              )}

              <PeriodeTrackingAndSubTargetBlock
                anchorRef={periodeTrackingAnchorRef}
                trackingPeriod={form.trackingPeriod}
                trackingPeriodOpts={trackingPeriodOpts}
                onTrackingPeriodChange={handlePersonalTrackingPeriodChange}
                colorMode={colorMode}
                ratioMode={ratioMode}
                ratioType={form.ratioType ?? "default"}
                formula={form.formula}
                periodicTargetBlock={Boolean(form.periodicTargetBlock)}
                blockedMonths={form.blockedMonths}
                baseline2025={form.baseline2025}
                satuan={form.satuan}
                polaritas={form.polaritas}
                monthlyTargets={form.monthlyTargets ?? {}}
                target2026={form.target2026}
                hasKpiSub={Boolean(form.hasKpiSub)}
                kpiSubCount={form.kpiSubCount}
                kpiSubs={form.kpiSubs}
                softOrangeHighlight={fromAtasanKpi}
                softYellowHighlight={Boolean(fromBusinessKpiSource) || isUploadTargetAdjustMode}
                softYellowSourceLabel={
                  isUploadTargetAdjustMode
                    ? "File Upload Excel"
                    : (fromBusinessKpiSource ?? undefined)
                }
                uploadedExcelTargetRef={
                  isUploadTargetAdjustMode
                    ? (editingItem?.uploadedExcelTargetRef || editingItem?.target2026 || undefined)
                    : undefined
                }
                tableTargetRef={
                  editingItem?.tableTargetRef ||
                  form.tableTargetRef ||
                  (isEditMode && editingItem?.target2026 ? editingItem.target2026 : undefined)
                }
                onUpdateFields={(patch) => setForm((p) => ({ ...p, ...patch }))}
              />
              </div>

              <Field label="Detail Formula Pencapaian"><textarea rows={4} value={form.detailFormula} onChange={(e) => set("detailFormula", e.target.value)} className={inputCls + " resize-none"} /></Field>
              <Field label="Keterangan"><textarea rows={3} value={form.keterangan} onChange={(e) => set("keterangan", e.target.value)} className={inputCls + " resize-none"} /></Field>
            </>
          )}
        </div>

        <div className="flex justify-end gap-3 px-6 sm:px-8 py-4 border-t border-gray-100 shrink-0 bg-gray-50/40">
          <button type="button" onClick={onClose} className="px-5 py-2 rounded-lg text-sm font-semibold border border-gray-200 bg-white text-gray-600 hover:bg-gray-50">Cancel</button>
          {tab === "subsection" && (
            <Tooltip open={!canClickAddPersonal && addTipOpen} onOpenChange={setAddTipOpen}>
              <TooltipTrigger asChild>
                <span
                  tabIndex={0}
                  className="inline-flex"
                  onMouseEnter={() => { if (!canClickAddPersonal) setAddTipOpen(true); }}
                  onMouseLeave={() => setAddTipOpen(false)}
                  onClick={() => { if (!canClickAddPersonal) setAddTipOpen((o) => !o); }}
                >
                  <button
                    type="button"
                    onClick={handleAdd}
                    disabled={!canClickAddPersonal}
                    className="flex items-center gap-2 px-5 py-2 rounded-lg text-sm font-semibold bg-[#1A284F] text-white hover:bg-[#131d3b] disabled:opacity-40 disabled:cursor-not-allowed disabled:pointer-events-none"
                  >
                    {isEditMode ? <><CheckCircle2 className="w-4 h-4" /> Simpan Perubahan</> : <><Plus className="w-4 h-4" /> Add KPI</>}
                  </button>
                </span>
              </TooltipTrigger>
              {!canClickAddPersonal && (
                <TooltipContent side="top" align="end" className="max-w-sm bg-[#1A284F] text-white p-3 rounded-xl shadow-xl z-[80]">
                  <p className="text-xs font-bold text-amber-300 mb-1">
                    {uploadFormatIssues.length > 0 ? "Perbaiki field yang belum sesuai standar / mandatory:" : "Lengkapi field mandatory berikut:"}
                  </p>
                  <p className="text-[11px] leading-relaxed text-white/95">{missingSubFields.join(", ") || "Periksa kuota bobot Section."}</p>
                </TooltipContent>
              )}
            </Tooltip>
          )}
        </div>
      </div>
      {bobotError && <BobotExceededModal violation={bobotError} onClose={() => setBobotError(null)} />}
      {showLihatAtasan && (
        <LihatKpiAtasanModal
          ownerUser={targetOwner}
          targetSectionCode={form.section}
          targetSectionLabel={form.sectionLabel || `Section ${form.section}`}
          remainingSectionBobot={subRemainingInSection}
          onSelectKpi={(picked) => {
            const pickedBobotNum = parsePctNum(picked.bobot);
            const exceeds = pickedBobotNum > subRemainingInSection + 1e-6;
            const mismatch = Math.abs(pickedBobotNum - subRemainingInSection) > 1e-6;
            setFromBusinessKpiSource(null);
            setFromAtasanKpi(true);
            setAtasanBobotNeedsAdjust(mismatch);
            if (exceeds) {
              setAtasanBobotWarning(
                `Bobot KPI Atasan (${picked.bobot}) melebihi sisa bobot Section ${form.section} (${formatPctNum(subRemainingInSection)}%). Sisa bobot wajib disesuaikan pada field Bobot bertanda merah muda sebelum menyimpan.`,
              );
            } else if (mismatch) {
              setAtasanBobotWarning(
                `Bobot KPI Atasan (${picked.bobot}) belum menutup seluruh sisa bobot Section ${form.section} (${formatPctNum(subRemainingInSection)}%). Pastikan sisa bobot disesuaikan setelah KPI ditambahkan.`,
              );
            } else {
              setAtasanBobotWarning(null);
            }
            // Pastikan seluruh 12 bulan Monthly Target & Target 2026 terisi penuh dari KPI Atasan
            const normalizedMonthly: Record<string, string> = {};
            const srcMt = picked.monthlyTargets ?? {};
            MONTHS_LIST.forEach((mKey, mIdx) => {
              const shortKey = MONTHS_SHORT[mIdx];
              const val = srcMt[mKey] ?? srcMt[shortKey] ?? "";
              if (val !== "") normalizedMonthly[mKey] = String(val);
            });
            if (Object.keys(normalizedMonthly).length === 0 && picked.target2026) {
              const pickedMode = picked.indicatorMode ?? (picked.colorIndicator ? "color" : "numeric");
              if (pickedMode === "color" || pickedMode === "ratio" || picked.formula === "Nilai Akhir" || picked.formula === "Rata-Rata") {
                MONTHS_LIST.forEach((mKey) => {
                  normalizedMonthly[mKey] = String(picked.target2026);
                });
              } else {
                const cleanTargetNum = parseFloat(String(picked.target2026).replace(/[^0-9.-]/g, ""));
                if (Number.isFinite(cleanTargetNum)) {
                  const perMonth = Math.round((cleanTargetNum / 12) * 100) / 100;
                  MONTHS_LIST.forEach((mKey) => {
                    normalizedMonthly[mKey] = String(perMonth);
                  });
                }
              }
            }
            const resolvedMode: IndicatorMode =
              picked.indicatorMode ?? (picked.colorIndicator ? "color" : "numeric");
            const resolvedFormula =
              picked.formula ||
              (resolvedMode === "color" ? "Nilai Akhir" : resolvedMode === "ratio" ? "Jumlah" : form.formula);
            const resolvedTarget2026 =
              picked.target2026 ||
              (resolvedMode === "ratio"
                ? computeRatioTarget2026(normalizedMonthly, {
                    trackingPeriod: picked.trackingPeriod,
                    periodicTargetBlock: picked.periodicTargetBlock,
                    blockedMonths: picked.blockedMonths,
                  })
                : computeTarget2026(normalizedMonthly, resolvedFormula, {
                    trackingPeriod: picked.trackingPeriod,
                    periodicTargetBlock: picked.periodicTargetBlock,
                    blockedMonths: picked.blockedMonths,
                    baselineSample: picked.baseline2025,
                    satuan: picked.satuan || form.satuan,
                    polaritas: picked.polaritas || form.polaritas,
                  }));
            const nextSeqNo = existingItems.some((x) => x.no === picked.no)
              ? String(existingItems.length + 1)
              : picked.no || String(existingItems.length + 1);
            setForm((p) => ({
              ...p,
              no: p.no.trim() || nextSeqNo,
              perspektif: picked.perspektif || p.perspektif,
              kpi: picked.kpi || p.kpi,
              satuan: picked.satuan || p.satuan,
              formula: resolvedFormula,
              bobot: picked.bobot || p.bobot,
              definisi: picked.definisi || "",
              source: picked.source || "",
              baseline2025: picked.baseline2025 || "",
              target2026: resolvedTarget2026,
              polaritas: picked.polaritas || "Maximize",
              detailFormula: picked.detailFormula || "",
              keterangan: picked.keterangan || "",
              monthlyTargets: normalizedMonthly,
              colorIndicator: resolvedMode === "color",
              indicatorMode: resolvedMode,
              ratioPositiveLabel: picked.ratioPositiveLabel,
              ratioNegativeLabel: picked.ratioNegativeLabel,
              cascading: picked.cascading ?? p.cascading,
              copiedFromId: picked.id,
              trackingPeriod: normalizeTrackingPeriod(picked.trackingPeriod, picked.satuan || p.satuan),
              periodicTargetBlock: Boolean(picked.periodicTargetBlock),
              blockedMonths: picked.blockedMonths ? normalizeBlockedMonths(picked.blockedMonths) : [],
            }));
          }}
          onClose={() => setShowLihatAtasan(false)}
        />
      )}
      {showLihatBusinessSource && (
        <LihatKpiBusinessSourceModal
          ownerUser={targetOwner}
          sourceKind={showLihatBusinessSource}
          targetSectionCode={form.section}
          targetSectionLabel={form.sectionLabel || `Section ${form.section}`}
          remainingSectionBobot={subRemainingInSection}
          onSelectKpi={(picked) => {
            const srcLabel = showLihatBusinessSource === "group" ? "KPI (Group)" : "KPI (Unit)";
            const pickedBobotNum = parsePctNum(picked.bobot);
            const validPickedBobot = pickedBobotNum > 0 ? picked.bobot : "";
            const exceeds = pickedBobotNum > 0 && pickedBobotNum > subRemainingInSection + 1e-6;
            const mismatch = pickedBobotNum > 0 && Math.abs(pickedBobotNum - subRemainingInSection) > 1e-6;
            setFromAtasanKpi(false);
            setFromBusinessKpiSource(srcLabel);
            setAtasanBobotNeedsAdjust(mismatch);
            if (exceeds) {
              setAtasanBobotWarning(
                `Bobot ${srcLabel} (${picked.bobot}) melebihi sisa bobot Section ${form.section} (${formatPctNum(subRemainingInSection)}%). Sisa bobot wajib disesuaikan pada field Bobot bertanda merah muda sebelum menyimpan.`,
              );
            } else if (mismatch) {
              setAtasanBobotWarning(
                `Bobot ${srcLabel} (${picked.bobot}) belum menutup seluruh sisa bobot Section ${form.section} (${formatPctNum(subRemainingInSection)}%). Pastikan sisa bobot disesuaikan setelah KPI ditambahkan.`,
              );
            } else {
              setAtasanBobotWarning(null);
            }
            const resolvedMode: IndicatorMode =
              picked.indicatorMode ?? (picked.colorIndicator ? "color" : "numeric");
            const nextSeqNo = existingItems.some((x) => normalizeKpiNoKey(x.no) === normalizeKpiNoKey(picked.no))
              ? String(existingItems.length + 1)
              : picked.no || String(existingItems.length + 1);
            setForm((p) => ({
              ...p,
              no: p.no.trim() || nextSeqNo,
              perspektif: picked.perspektif || p.perspektif,
              kpi: picked.kpi || p.kpi,
              satuan: picked.satuan || p.satuan,
              formula: picked.formula || p.formula,
              bobot: validPickedBobot || p.bobot,
              definisi: picked.definisi || "",
              source: picked.source || "",
              baseline2025: picked.baseline2025 || "",
              target2026: "",
              polaritas: picked.polaritas || "Maximize",
              detailFormula: picked.detailFormula || "",
              keterangan: picked.keterangan || "",
              monthlyTargets: {},
              colorIndicator: resolvedMode === "color",
              indicatorMode: resolvedMode,
              ratioPositiveLabel: picked.ratioPositiveLabel,
              ratioNegativeLabel: picked.ratioNegativeLabel,
              cascading: "",
              copiedFromId: picked.id,
              trackingPeriod: normalizeTrackingPeriod(picked.trackingPeriod, picked.satuan || p.satuan),
              periodicTargetBlock: Boolean(picked.periodicTargetBlock),
              blockedMonths: picked.blockedMonths ? normalizeBlockedMonths(picked.blockedMonths) : [],
            }));
          }}
          onClose={() => setShowLihatBusinessSource(null)}
        />
      )}
    </div>
  );
}

// ─── Add Corporate KPI Modal ─────────────────────────────────────────────────


// Reverse-lookup: master section label → single-letter code (A–F for known sections)
const SECTION_LABEL_TO_CODE: Record<string, string> = {
  "Kinerja K3L Terintegrasi (SMK3/HSE)": "A",
  "Finansial": "B",
  "Produksi": "C",
  "Be Employer of Choices": "D",
  "Be Partner of Choices": "E",
  "Regulatory Compliance": "F",
};

// Palette for custom sections (G, H, …) added via master data
export const CUSTOM_SECTION_BG_PALETTE = [
  "#4527A0", // deep purple
  "#00695C", // teal
  "#5D4037", // brown
  "#0277BD", // ocean blue
  "#E65100", // deep orange
  "#2E7D32", // forest green
  "#6A1B9A", // violet
  "#BF360C", // deep red
];

// Returns the letter code for a master section label
// Returns the letter code for a section label.
// usedCodes = letter codes already present in the table (so new custom sections get the next free letter).
function getMasterSectionCode(label: string, allMasterLabels: string[], usedCodes: string[] = []): string {
  if (SECTION_LABEL_TO_CODE[label]) return SECTION_LABEL_TO_CODE[label];
  // Start from G and skip letters already in use
  let charCode = "G".charCodeAt(0);
  while (usedCodes.includes(String.fromCharCode(charCode))) charCode++;
  return String.fromCharCode(charCode);
}

const TRACKING_PERIOD_OPTIONS = [...STANDARD_TRACKING_PERIODS];

type CorporateKPIForm = Omit<KPISetting, "id"> & {
  sectionAlphabet: string;
  sectionBobot: string;
  scope: string; trackingPeriod: string;
  coo: string; gmVgmIndustry: string; gmVgmPerkebunan: string;
  gmAsd: string; gmRstm: string; gmGhs: string;
  cascadingMap: Record<string, string>;
};


// ─── Scope multi-checkbox dropdown ───────────────────────────────────────────

function ScopeCheckboxField({ options, value, onChange, hideLabel }: {
  options: string[];
  value: string[];
  onChange: (vals: string[]) => void;
  hideLabel?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const ref = React.useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
        setSearch("");
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [open]);

  const mergedSortedOptions = React.useMemo(() => {
    const byLower = new Map<string, string>();
    for (const opt of options) {
      const clean = String(opt ?? "").trim();
      if (clean && !byLower.has(clean.toLowerCase())) {
        byLower.set(clean.toLowerCase(), clean);
      }
    }
    for (const sel of value) {
      const clean = String(sel ?? "").trim();
      if (clean && !byLower.has(clean.toLowerCase())) {
        byLower.set(clean.toLowerCase(), clean);
      }
    }
    return Array.from(byLower.values()).sort(sortAlphaId);
  }, [options, value]);

  const filteredOptions = React.useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return mergedSortedOptions;
    return mergedSortedOptions.filter((opt) => opt.toLowerCase().includes(q));
  }, [mergedSortedOptions, search]);

  const toggle = (opt: string) => {
    const next = value.includes(opt) ? value.filter(v => v !== opt) : [...value, opt];
    onChange([...next].sort(sortAlphaId));
  };

  const displayLabel = value.length === 0
    ? "— Scope —"
    : value.length === 1
      ? value[0]
      : `${value.length} selected`;

  return (
    <div className="flex flex-col gap-1 relative" ref={ref}>
      {!hideLabel && <label className="text-[11px] font-bold uppercase tracking-wide text-gray-500">Scope</label>}
      <button
        type="button"
        onClick={() => setOpen(o => !o)}
        className={`${inputCls} text-left flex items-center justify-between gap-1 ${value.length === 0 ? "text-gray-400" : "text-gray-800"}`}
      >
        <span className="truncate text-sm">{displayLabel}</span>
        <svg className={`w-3.5 h-3.5 shrink-0 text-gray-400 transition-transform ${open ? "rotate-180" : ""}`} viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M5.23 7.21a.75.75 0 011.06.02L10 10.94l3.71-3.71a.75.75 0 111.06 1.06l-4.24 4.24a.75.75 0 01-1.06 0L5.21 8.27a.75.75 0 01.02-1.06z" clipRule="evenodd"/></svg>
      </button>
      {open && (
        <div className="absolute top-full left-0 right-0 z-50 mt-1 bg-white border border-gray-200 rounded-xl shadow-lg overflow-hidden min-w-[200px]">
          <div className="px-2.5 py-2 border-b border-gray-100 bg-slate-50/50">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-gray-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                autoFocus
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari scope..."
                className="w-full text-xs pl-7 pr-2.5 py-1.5 border border-gray-200 rounded-lg bg-white outline-none focus:border-blue-400"
              />
            </div>
          </div>
          <div className="max-h-48 overflow-y-auto py-1">
            {filteredOptions.length === 0 ? (
              <p className="text-xs text-gray-400 text-center py-3">Scope tidak ditemukan</p>
            ) : (
              filteredOptions.map((opt) => (
                <label key={opt} className="flex items-center gap-2.5 px-3 py-2 hover:bg-blue-50 cursor-pointer text-sm text-gray-700 select-none">
                  <input
                    type="checkbox"
                    checked={value.includes(opt)}
                    onChange={() => toggle(opt)}
                    className="w-3.5 h-3.5 rounded accent-[#1A284F] cursor-pointer shrink-0"
                  />
                  <span className="leading-tight">{opt}</span>
                </label>
              ))
            )}
          </div>
        </div>
      )}
      {value.length > 0 && (
        <div className="flex flex-wrap gap-1 mt-0.5">
          {value.map(v => (
            <span key={v} className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-blue-50 text-blue-700 text-[10px] font-medium">
              {v}
              <button type="button" onClick={() => toggle(v)} className="hover:text-blue-900 leading-none">×</button>
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── Cascading Dropdown Row ───────────────────────────────────────────────────

function CascadingDropdownRow({
  type, desc, style, allRoles, cascadingMap, selectedInType, onChange,
}: {
  type: string;
  desc: string;
  style: { bg: string; border: string; color: string; pill: string; pillText: string };
  allRoles: { key: string; label: string }[];
  cascadingMap: Record<string, string>;
  selectedInType: { key: string; label: string }[];
  onChange: (key: string, currentlyChecked: boolean) => void;
}) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const ref = React.useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
        setSearch("");
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [open]);

  const filtered = allRoles.filter(r =>
    r.label.toLowerCase().includes(search.toLowerCase())
  ).sort((a, b) => sortAlphaId(a.label, b.label));

  return (
    <div className="flex items-start gap-2" ref={ref}>
      {/* Type badge */}
      <div className="flex items-center gap-1.5 pt-1.5 shrink-0 w-36">
        <span className="text-[11px] font-black px-2 py-0.5 rounded-md"
          style={{ background: style.bg, border: `1px solid ${style.border}`, color: style.color }}>
          {type}
        </span>
        <span className="text-[10px] font-medium text-gray-500 leading-tight">{desc}</span>
      </div>

      {/* Dropdown trigger + pills */}
      <div className="flex-1 relative">
        <button
          type="button"
          onClick={() => setOpen(o => !o)}
          className="w-full flex items-center flex-wrap gap-1 min-h-[32px] px-2 py-1 border rounded-lg text-left cursor-pointer transition-colors"
          style={{
            borderColor: open ? style.border : "#e5e7eb",
            background: open ? style.bg + "33" : "white",
          }}
        >
          {selectedInType.length === 0 ? (
            <span className="text-[11px] text-gray-400 flex-1">— Pilih role —</span>
          ) : (
            selectedInType.map(r => (
              <span key={r.key} className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full text-[10px] font-semibold"
                style={{ background: style.pill, color: style.pillText }}>
                {r.label}
                <span
                  role="button"
                  onClick={(e) => { e.stopPropagation(); onChange(r.key, true); }}
                  className="ml-0.5 leading-none cursor-pointer hover:opacity-70"
                >×</span>
              </span>
            ))
          )}
          <svg className={`w-3 h-3 text-gray-400 ml-auto shrink-0 transition-transform ${open ? "rotate-180" : ""}`}
            viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M5.23 7.21a.75.75 0 011.06.02L10 10.94l3.71-3.71a.75.75 0 111.06 1.06l-4.24 4.24a.75.75 0 01-1.06 0L5.21 8.27a.75.75 0 01.02-1.06z" clipRule="evenodd" />
          </svg>
        </button>

        {open && (
          <div className="absolute top-full left-0 right-0 z-50 mt-1 bg-white border border-gray-200 rounded-xl shadow-lg overflow-hidden">
            {/* Search */}
            <div className="px-2.5 py-2 border-b border-gray-100">
              <input
                autoFocus
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Cari role..."
                className="w-full text-[11px] px-2.5 py-1.5 border border-gray-200 rounded-lg outline-none focus:border-blue-400"
              />
            </div>
            {/* Options */}
            <div className="max-h-44 overflow-y-auto py-1">
              {filtered.length === 0 ? (
                <p className="text-[11px] text-gray-400 text-center py-3">Tidak ditemukan</p>
              ) : filtered.map(r => {
                const assignedTo = cascadingMap[r.key] ?? "";
                const isChecked = assignedTo === type;
                const isOther = assignedTo !== "" && assignedTo !== type;
                const CASC_STYLE_MAP: Record<string, { bg: string; color: string }> = {
                  FC: { bg: "#e0e7ff", color: "#312e81" },
                  PC: { bg: "#fef3c7", color: "#78350f" },
                  CC: { bg: "#ccfbf1", color: "#134e4a" },
                };
                return (
                  <label key={r.key}
                    className={`flex items-center gap-2.5 px-3 py-1.5 cursor-pointer select-none transition-colors ${
                      isChecked ? "bg-blue-50/60" : "hover:bg-gray-50"
                    }`}>
                    <input
                      type="checkbox"
                      checked={isChecked}
                      onChange={() => onChange(r.key, isChecked)}
                      className="w-3.5 h-3.5 rounded cursor-pointer shrink-0"
                      style={{ accentColor: style.color }}
                    />
                    <span className={`text-[11px] flex-1 leading-tight ${isChecked ? "font-semibold" : "text-gray-700"}`}
                      style={isChecked ? { color: style.color } : {}}>
                      {r.label}
                    </span>
                    {isOther && (
                      <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full shrink-0"
                        style={{ background: CASC_STYLE_MAP[assignedTo]?.bg, color: CASC_STYLE_MAP[assignedTo]?.color }}>
                        {assignedTo}
                      </span>
                    )}
                  </label>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export function AddCorporateKPIModal({
  onAdd,
  onClose,
  existingItems = [],
  sectionLabel = "Business",
  companyGroup,
  hideScope = false,
  hideCascading = false,
  editingItem,
  focusTargetAdjustment = false,
  onSaveEdit,
}: {
  onAdd: (item: KPISetting) => void;
  onClose: () => void;
  existingItems?: KPISetting[];
  sectionLabel?: string;
  companyGroup?: string;
  hideScope?: boolean;
  hideCascading?: boolean;
  editingItem?: KPISetting | null;
  focusTargetAdjustment?: boolean;
  onSaveEdit?: (updated: KPISetting) => void;
}) {
  const isEditMode = Boolean(editingItem);
  const isUploadTargetAdjustMode = Boolean(focusTargetAdjustment || editingItem?.needsUploadTargetAdjustment);
  const corpPeriodeTrackingRef = useRef<HTMLDivElement | null>(null);
  const master = useMasterKpi();
  const activeActor = getActiveUser();
  const effectiveCompanyGroup = React.useMemo(
    () =>
      companyGroup
        ? resolveMasterGroupNameForUnit(companyGroup)
        : resolveMasterGroupNameForUnit(activeActor.company),
    [companyGroup, activeActor.company],
  );
  const groupScopeOptions = React.useMemo(
    () => getFilteredMasterScopesForGroup(effectiveCompanyGroup, master),
    [effectiveCompanyGroup, master],
  );
  const groupCascadingRoles = React.useMemo(
    () => getFilteredMasterCascadingForGroup(effectiveCompanyGroup, master),
    [effectiveCompanyGroup, master],
  );
  const corpFormulaOpts = master.formula?.length ? master.formula : FORMULA_OPTIONS;
  const corpPolaritasOpts = master.polaritas?.length
    ? master.polaritas.map((v) => ({ value: v as Polaritas, label: v }))
    : POLARITAS_OPTIONS;
  const corpTrackingPeriodOpts = master.trackingPeriod?.length ? master.trackingPeriod : TRACKING_PERIOD_OPTIONS;
  const corpCascTypeOpts = master.cascadingTypes?.length
    ? master.cascadingTypes
    : [
        { value: "FC", description: "Full Cascading" },
        { value: "PC", description: "Partial Cascading" },
        { value: "CC", description: "Contributing Cascading" },
      ];
  const [tab, setTab] = useState<"section" | "subsection">(() => (editingItem ? "subsection" : "section"));
  const [manualCustomSection, setManualCustomSection] = useState(false);
  const [showLihatGroupInCorp, setShowLihatGroupInCorp] = useState(false);
  const [fromCopiedCorpKpi, setFromCopiedCorpKpi] = useState(false);
  const [copiedCorpBobotMismatch, setCopiedCorpBobotMismatch] = useState(false);
  const canLihatGroupFromCorpUnit = sectionLabel.toLowerCase().includes("unit");
  const [form, setForm] = useState<CorporateKPIForm>(() =>
    editingItem
      ? {
          ...editingItem,
          sectionAlphabet: editingItem.sectionAlphabet || `${editingItem.section || "A"}.`,
          sectionLabel: editingItem.sectionLabel || resolveKpiSectionLabel(editingItem),
          sectionBobot:
            editingItem.sectionBobot ||
            `${formatPctNum(resolveEffectiveSectionBobotNum(existingItems, editingItem.section || "A", true))}%`,
          scope: editingItem.scope ?? "",
          trackingPeriod: editingItem.trackingPeriod || "Bulan",
          coo: editingItem.coo ?? "",
          gmVgmIndustry: editingItem.gmVgmIndustry ?? "",
          gmVgmPerkebunan: editingItem.gmVgmPerkebunan ?? "",
          gmAsd: editingItem.gmAsd ?? "",
          gmRstm: editingItem.gmRstm ?? "",
          gmGhs: editingItem.gmGhs ?? "",
          cascadingMap: { ...(editingItem.cascadingMap ?? {}) },
          monthlyTargets: { ...(editingItem.monthlyTargets ?? {}) },
          hasKpiSub: Boolean(editingItem.hasKpiSub),
          kpiSubCount: editingItem.kpiSubCount ?? (editingItem.kpiSubs?.length || 0),
          kpiSubs: editingItem.kpiSubs ? editingItem.kpiSubs.map((s) => ({ ...s, monthlyTargets: { ...(s.monthlyTargets ?? {}) } })) : [],
          target2026:
            editingItem.hasKpiSub
              ? ensurePercentValueOrDefault(editingItem.target2026, "100%")
              : editingItem.needsUploadTargetAdjustment && Object.keys(editingItem.monthlyTargets ?? {}).length === 0
              ? ""
              : editingItem.target2026,
        }
      : {
    no: "", sectionAlphabet: "", sectionBobot: "", section: "",
    sectionLabel: "",
    perspektif: "", kpi: "", satuan: "", formula: "Jumlah",
    bobot: "", definisi: "", source: "", baseline2025: "", target2026: "", polaritas: "Maximize",
    detailFormula: "", keterangan: "", monthlyTargets: {}, colorIndicator: false, indicatorMode: "numeric" as IndicatorMode,
    scope: "", trackingPeriod: "Bulan", periodicTargetBlock: false, blockedMonths: [] as number[],
    coo: "", gmVgmIndustry: "", gmVgmPerkebunan: "", gmAsd: "", gmRstm: "", gmGhs: "",
    cascadingMap: {},
    hasKpiSub: false, kpiSubCount: 0, kpiSubs: [],
  });

  useEffect(() => {
    if (!isUploadTargetAdjustMode || tab !== "subsection") return;
    const timer = window.setTimeout(() => {
      corpPeriodeTrackingRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    }, 120);
    return () => window.clearTimeout(timer);
  }, [isUploadTargetAdjustMode, tab]);
  const indicatorMode: IndicatorMode = form.indicatorMode ?? "numeric";
  const colorMode = indicatorMode === "color";
  const ratioMode = indicatorMode === "ratio";

  const set = (key: keyof CorporateKPIForm, val: string) => setForm((p) => {
    const next = { ...p, [key]: val } as CorporateKPIForm;
    if ((key === "formula" || key === "polaritas") && !p.hasKpiSub) {
      next.target2026 = computeTarget2026(p.monthlyTargets ?? {}, key === "formula" ? val : p.formula, {
        trackingPeriod: p.trackingPeriod,
        periodicTargetBlock: p.periodicTargetBlock,
        blockedMonths: p.blockedMonths,
        baselineSample: p.baseline2025,
        satuan: p.satuan,
        polaritas: key === "polaritas" ? val : p.polaritas,
      });
    }
    return next;
  });

  const handleCorpTrackingPeriodChange = (nextPeriodRaw: string) => {
    const nextPeriod = normalizeTrackingPeriod(nextPeriodRaw);
    setForm((p) => {
      const stillPeriodic = isPeriodicTrackingType(nextPeriod);
      const prevBlocked = stillPeriodic ? normalizeBlockedMonths(p.blockedMonths) : [];
      const nextBlock = stillPeriodic && prevBlocked.length === 0 ? Boolean(p.periodicTargetBlock) : false;
      const nextBlockedList = stillPeriodic
        ? prevBlocked.length > 0
          ? prevBlocked
          : nextBlock
          ? [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].filter((i) => !getActiveMonthIndicesForPeriod(nextPeriod).includes(i))
          : []
        : [];
      const blockedSet = new Set<number>(nextBlockedList);
      const nextMt: Record<string, string> = {};
      MONTHS_LIST.forEach((mKey, idx) => {
        nextMt[mKey] = blockedSet.has(idx) ? "" : (p.monthlyTargets?.[mKey] ?? "");
      });
      const nextTarget =
        (p.indicatorMode ?? "numeric") === "ratio"
          ? computeRatioTarget2026(nextMt, {
              trackingPeriod: nextPeriod,
              periodicTargetBlock: nextBlock,
              blockedMonths: nextBlockedList,
            })
          : (p.indicatorMode ?? "numeric") === "color"
          ? computeColorTarget2026(nextMt, p.formula, {
              trackingPeriod: nextPeriod,
              periodicTargetBlock: nextBlock,
              blockedMonths: nextBlockedList,
            })
          : computeTarget2026(nextMt, p.formula, {
              trackingPeriod: nextPeriod,
              periodicTargetBlock: nextBlock,
              blockedMonths: nextBlockedList,
              baselineSample: p.baseline2025,
              satuan: p.satuan,
              polaritas: p.polaritas,
            });
      return {
        ...p,
        trackingPeriod: nextPeriod,
        periodicTargetBlock: nextBlock,
        blockedMonths: nextBlockedList,
        monthlyTargets: nextMt,
        target2026: nextTarget,
      };
    });
  };

  const computeCorpSectionState = (code: string, label: string) => {
    const existingRows = existingItems.filter((i) => i.section === code);
    const isExisting = existingRows.length > 0;
    const usedOther = calcAllSectionsBobotSum(existingItems, true, undefined, code);
    const remainingFrom100 = Math.max(0, Math.round((100 - usedOther) * 100) / 100);
    if (isExisting) {
      const lockedNum = resolveEffectiveSectionBobotNum(existingItems, code, true);
      return {
        isExisting: true,
        sectionBobotStr: `${formatPctNum(lockedNum)}%`,
        remainingFrom100,
        resolvedLabel: resolveKpiSectionLabel(existingRows[0]) || label,
      };
    }
    const metaBobotStr = (CORP_SECTION_META as Record<string, { label: string; bobot: string; bg: string }>)[code]?.bobot ?? "";
    const metaNum = parsePctNum(metaBobotStr);
    const suggestedNum = metaNum > 0 && metaNum <= remainingFrom100 ? metaNum : remainingFrom100;
    return {
      isExisting: false,
      sectionBobotStr: remainingFrom100 > 0 ? `${formatPctNum(suggestedNum)}%` : "",
      remainingFrom100,
      resolvedLabel: label,
    };
  };

  const selectSectionByCodeOrManual = (choice: string) => {
    const usedCodes = Array.from(new Set(existingItems.map((i) => i.section).filter(Boolean)));
    if (choice === "__manual__") {
      const nextFree = SECTION_LETTERS.find((l) => !usedCodes.includes(l)) ?? "G";
      const st = computeCorpSectionState(nextFree, "");
      setManualCustomSection(true);
      setForm((p) => ({
        ...p,
        section: nextFree,
        sectionAlphabet: `${nextFree}.`,
        sectionLabel: "",
        sectionBobot: st.sectionBobotStr,
        bobot: "",
      }));
      return;
    }
    setManualCustomSection(false);
    const sepIdx = choice.indexOf("::");
    const code = sepIdx >= 0 ? choice.slice(0, sepIdx) : choice;
    const lbl = sepIdx >= 0 ? choice.slice(sepIdx + 2) : choice;
    const st = computeCorpSectionState(code, lbl);
    setForm((p) => ({
      ...p,
      section: code,
      sectionAlphabet: `${code}.`,
      sectionLabel: st.resolvedLabel,
      sectionBobot: st.sectionBobotStr,
      bobot: "",
    }));
  };

  const setSection = (label: string) => {
    const usedCodes = Array.from(new Set(existingItems.map(i => i.section).filter(Boolean)));
    const existingMatch = existingItems.find((i) => resolveKpiSectionLabel(i).trim().toLowerCase() === label.trim().toLowerCase());
    const code = existingMatch?.section ?? getMasterSectionCode(label.trim(), master.section, usedCodes);
    const st = computeCorpSectionState(code, label);
    setForm(p => ({
      ...p,
      sectionLabel: label,
      section: code,
      sectionAlphabet: code + ".",
      sectionBobot: st.sectionBobotStr,
      bobot: "",
    }));
  };

  useEffect(() => {
    const existingSecMap = new Map<string, KPISetting>();
    existingItems.forEach((i) => {
      if (i.section && !existingSecMap.has(i.section)) existingSecMap.set(i.section, i);
    });
    if (existingSecMap.size > 0) {
      const sortedCodes = Array.from(existingSecMap.keys()).sort();
      const openCode = sortedCodes.find((c) => {
        const lim = resolveEffectiveSectionBobotNum(existingItems, c, true);
        const used = calcSubSectionBobot(existingItems, c);
        return lim > 0 && used < lim - 1e-6;
      });
      const chosenCode = openCode ?? sortedCodes[0];
      const chosenLbl = resolveKpiSectionLabel(existingSecMap.get(chosenCode));
      selectSectionByCodeOrManual(`${chosenCode}::${chosenLbl}`);
    } else {
      const firstLbl = master.section[0] || "Kinerja K3L Terintegrasi (SMK3/HSE)";
      const firstCode = getMasterSectionCode(firstLbl, master.section, []);
      selectSectionByCodeOrManual(`${firstCode}::${firstLbl}`);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const setIndicatorMode = (mode: IndicatorMode, chosenRatioType?: RatioSubType) => setForm((p) => ({
    ...p,
    indicatorMode: mode,
    ratioType: mode === "ratio" ? (chosenRatioType ?? p.ratioType ?? "default") : undefined,
    colorIndicator: mode === "color",
    hasKpiSub: mode === "numeric" && isPercentSatuan(p.satuan) ? p.hasKpiSub : false,
    monthlyTargets: {},
    baseline2025: "",
    target2026: "",
    ...(mode === "color" ? { formula: "Nilai Akhir" } : mode === "ratio" ? { formula: "Jumlah" } : {}),
  }));

  const [bobotError, setBobotError] = useState<BobotViolation | null>(null);
  const [corpSaveTipOpen, setCorpSaveTipOpen] = useState(false);

  const corpPeerItems = isEditMode && editingItem ? existingItems.filter((i) => i.id !== editingItem.id) : existingItems;
  const isExistingSection = Boolean(form.section && (corpPeerItems.some((i) => i.section === form.section) || (isEditMode && editingItem?.section === form.section)));
  const usedOtherSectionsBobot = calcAllSectionsBobotSum(corpPeerItems, true, undefined, form.section || undefined);
  const remainingSectionFrom100 = Math.max(0, Math.round((100 - usedOtherSectionsBobot) * 100) / 100);
  const activeSectionLimitNum = isExistingSection
    ? resolveEffectiveSectionBobotNum(existingItems, form.section, true)
    : parsePctNum(form.sectionBobot);
  const subUsedInSection = form.section ? Math.round(calcSubSectionBobot(corpPeerItems, form.section) * 100) / 100 : 0;
  const subRemainingInSection = Math.max(0, Math.round((activeSectionLimitNum - subUsedInSection) * 100) / 100);
  const isSectionQuotaFull = activeSectionLimitNum > 0 && subRemainingInSection <= 1e-6;
  const isNewSectionBlockedBy100 = !isExistingSection && remainingSectionFrom100 <= 1e-6;

  const availableCorpSectionBobotOpts = buildRemainingBobotOptions(1, remainingSectionFrom100);
  const availableCorpSubBobotOpts = buildRemainingBobotOptions(
    activeSectionLimitNum === 0 ? 0 : 1,
    subRemainingInSection,
    form.bobot || undefined,
    activeSectionLimitNum === 0,
  );

  const corpSectionDropdownOpts = (() => {
    const map = new Map<string, { code: string; label: string; isExisting: boolean }>();
    existingItems.forEach((i) => {
      if (i.section && !map.has(i.section)) {
        map.set(i.section, { code: i.section, label: resolveKpiSectionLabel(i), isExisting: true });
      }
    });
    const usedCodes = Array.from(map.keys());
    master.section.forEach((lbl) => {
      const alreadyByLabel = Array.from(map.values()).some((v) => v.label.trim().toLowerCase() === lbl.trim().toLowerCase());
      if (alreadyByLabel) return;
      const c = getMasterSectionCode(lbl, master.section, usedCodes);
      if (!map.has(c)) {
        usedCodes.push(c);
        map.set(c, { code: c, label: lbl, isExisting: false });
      }
    });
    return Array.from(map.values()).sort((a, b) => a.code.localeCompare(b.code));
  })();

  const handleNextToSubSection = () => {
    if (!form.sectionLabel?.trim() || !form.sectionBobot || isNewSectionBlockedBy100 || isSectionQuotaFull) return;
    const newSectionBobot = parsePctNum(form.sectionBobot);
    if (!isExistingSection && usedOtherSectionsBobot + newSectionBobot > 100 + 1e-6) {
      const conflictItems = Array.from(
        new Map(existingItems.map(i => [i.section, i])).values()
      ).map(i => ({
        no: i.section,
        label: resolveKpiSectionLabel(i),
        bobot: `${formatPctNum(resolveEffectiveSectionBobotNum(existingItems, i.section, true))}%`,
      }));
      setBobotError({ kind: "section_bobot", totalUsed: usedOtherSectionsBobot, remaining: remainingSectionFrom100, conflictItems });
      return;
    }
    setTab("subsection");
  };

  const corpUploadFormatIssues = isEditMode && editingItem?._uploadedCheck
    ? validateKpiRowStandard(
        {
          ...form,
          id: editingItem.id,
          _uploadedCheck: true,
          target2026: form.hasKpiSub ? ensurePercentValueOrDefault(form.target2026, "100%") : form.target2026,
        } as KPISetting,
        master,
      )
    : [];
  const findCorpUploadIssue = (prefix: string) => corpUploadFormatIssues.find((msg) => msg.toLowerCase().includes(prefix.toLowerCase()));
  const hasCorpDupNo = Boolean(
    normalizeKpiNoKey(form.no) &&
      corpPeerItems.some((x) => normalizeKpiNoKey(x.no) === normalizeKpiNoKey(form.no)),
  );
  const corpBlockingReasons = (() => {
    const errs: string[] = [];
    if (!form.no.trim()) errs.push("No");
    if (hasCorpDupNo) errs.push("No KPI duplikat");
    if (!form.kpi.trim()) errs.push("KPI");
    if (!form.bobot) errs.push("Bobot");
    if (ratioMode && form.ratioType === "news") {
      if (!form.baseline2025.trim() || !parseNewsRatio(form.baseline2025)) {
        errs.push(validateNewsRatioInput(form.baseline2025) || "Baseline Rasio Berita wajib format POSITIF:NEGATIF");
      }
      if (!form.target2026.trim() || !parseNewsRatio(form.target2026)) {
        errs.push(validateNewsRatioInput(form.target2026) || "Target Rasio Berita wajib format POSITIF:NEGATIF");
      }
      const invalidCorpMonth = Object.entries(form.monthlyTargets ?? {}).find(([, v]) => Boolean(String(v ?? "").trim()) && Boolean(validateNewsRatioInput(v)));
      if (invalidCorpMonth) errs.push(`Monthly Target ${invalidCorpMonth[0]} tidak valid`);
    }
    if (form.hasKpiSub) {
      errs.push(...validateKpiSubDraftFields(form));
    } else if (isUploadTargetAdjustMode && !hasFilledActiveMonthlyTargets(form)) {
      errs.push("Monthly Target bulanan wajib dilengkapi");
    }
    corpUploadFormatIssues.forEach((iss) => {
      if (!errs.includes(iss)) errs.push(iss);
    });
    return errs;
  })();
  const canClickSaveCorp =
    corpBlockingReasons.length === 0 &&
    !isSectionQuotaFull &&
    (subUsedInSection + parsePctNum(form.bobot) <= activeSectionLimitNum + 1e-6);

  const handleAdd = () => {
    if (!canClickSaveCorp) {
      setCorpSaveTipOpen(true);
      if (corpUploadFormatIssues.length > 0) {
        toast.error(`Perbaiki field yang belum sesuai standar Master KPI: ${corpUploadFormatIssues.join(", ")}`);
      } else if (corpBlockingReasons.length > 0) {
        toast.error(`Lengkapi field berikut: ${corpBlockingReasons.join(", ")}`);
      }
      return;
    }
    if (form.hasKpiSub) {
      const subErrs = validateKpiSubDraftFields(form);
      if (subErrs.length > 0) {
        toast.error(`Lengkapi konfigurasi Sub KPI: ${subErrs.join(", ")}`);
        return;
      }
    } else if (isUploadTargetAdjustMode && !hasFilledActiveMonthlyTargets(form)) {
      toast.error("Silakan lengkapi Monthly Target terlebih dahulu sebelum menyimpan.");
      return;
    }
    const kpiBobot = parsePctNum(form.bobot);
    const sectionLimit = activeSectionLimitNum;
    const subUsed = calcSubSectionBobot(corpPeerItems, form.section);
    if ((sectionLimit > 0 && subUsed >= sectionLimit - 1e-6) || subUsed + kpiBobot > sectionLimit + 1e-6) {
      const conflictItems = corpPeerItems
        .filter(i => i.section === form.section)
        .map(i => ({ no: i.no, label: i.kpi.split("\n")[0], bobot: i.bobot }));
      setBobotError({ kind: "sub_section_bobot", sectionLabel: form.sectionLabel || `Section ${form.section}`, sectionLimit, remaining: Math.max(0, sectionLimit - subUsed), conflictItems });
      return;
    }
    const derivedTracking = normalizeTrackingPeriod(form.trackingPeriod, form.satuan);
    const effectiveCorpBlocked = Array.from(
      resolveEffectiveBlockedMonthSet({
        trackingPeriod: derivedTracking,
        periodicTargetBlock: isPeriodicTrackingType(derivedTracking) ? form.periodicTargetBlock : false,
        blockedMonths: form.blockedMonths,
        monthlyTargets: form.monthlyTargets,
      }),
    ).sort((a, b) => a - b);
    const effectiveCorpHasSub = Boolean(form.hasKpiSub) && isPercentSatuan(form.satuan) && (form.indicatorMode ?? "numeric") === "numeric";
    const normalizedSubs = effectiveCorpHasSub
      ? (form.kpiSubs ?? [])
          .slice(0, Math.min(6, Math.max(2, Number(form.kpiSubCount ?? 2))))
          .map((s) => ({
            ...s,
            polaritas:
              s.polaritas === "Minimize"
                ? ("Minimize" as const)
                : s.polaritas === "Maximize"
                ? ("Maximize" as const)
                : form.polaritas === "Minimize"
                ? ("Minimize" as const)
                : ("Maximize" as const),
          }))
      : undefined;
    const finalCorpItem: KPISetting = {
      ...form,
      target2026: effectiveCorpHasSub ? ensurePercentValueOrDefault(form.target2026, "100%") : form.target2026,
      hasKpiSub: effectiveCorpHasSub,
      kpiSubCount: effectiveCorpHasSub ? normalizedSubs?.length : undefined,
      kpiSubs: normalizedSubs,
      needsUploadTargetAdjustment: false,
      sectionBobot: `${formatPctNum(sectionLimit)}%`,
      trackingPeriod: derivedTracking,
      periodicTargetBlock: isPeriodicTrackingType(derivedTracking) ? Boolean(form.periodicTargetBlock) : false,
      blockedMonths: effectiveCorpBlocked,
      id: editingItem?.id ?? `corp-kpi-${Date.now()}`,
    };
    if (isEditMode && onSaveEdit) {
      onSaveEdit(finalCorpItem);
    } else {
      onAdd(finalCorpItem);
    }
    onClose();
  };

  const TABS = [
    { id: "section" as const,    label: "Section" },
    { id: "subsection" as const, label: "Sub Section" },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-3 sm:p-5">
      <div
        className="bg-white rounded-2xl shadow-2xl w-[96vw] max-w-[96vw] h-[93vh] max-h-[93vh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 sm:px-8 py-4 bg-gradient-to-r from-[#1A284F] via-[#233566] to-[#2B417A] text-white shrink-0">
          <div>
            <h3 className="font-bold text-white text-lg">Add New KPI — {sectionLabel}</h3>
            <p className="text-xs text-sky-200/90 mt-0.5">{sectionLabel === "Division" ? "KPI Divisi 2026" : "KPI Bisnis RSUP Group 2026"}</p>
          </div>
          <button type="button" onClick={onClose} className="p-1.5 hover:bg-white/15 rounded-lg transition-colors" title="Close"><X className="w-4 h-4 text-white/80" /></button>
        </div>

        {/* Tabs */}
        <div className="flex items-center border-b border-slate-200/80 bg-slate-50/70 px-6 sm:px-8 pt-3 gap-1 shrink-0 flex-wrap">
          {TABS.map(t => (
            <button
              key={t.id}
              type="button"
              disabled={t.id === "subsection" && (!form.sectionLabel?.trim() || !form.sectionBobot || isNewSectionBlockedBy100 || isSectionQuotaFull)}
              onClick={() => {
                if (t.id === "subsection") handleNextToSubSection();
                else setTab("section");
              }}
              className={`px-4 py-2 text-sm font-semibold rounded-t-lg transition-colors disabled:opacity-40 disabled:cursor-not-allowed ${
                tab === t.id
                  ? "bg-[#1A284F] text-white"
                  : "text-gray-500 hover:text-[#1A284F] hover:bg-gray-50"
              }`}
            >
              {t.label}
            </button>
          ))}
          {canLihatGroupFromCorpUnit && tab === "subsection" && (
            <button
              type="button"
              onClick={() => setShowLihatGroupInCorp(true)}
              className="ml-2 mb-1 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-sky-50 text-sky-700 border border-sky-200 hover:bg-sky-100 transition-colors"
            >
              <Layers className="w-3.5 h-3.5" />
              Lihat KPI (Group)
            </button>
          )}
        </div>

        <div className="px-6 sm:px-8 py-5 flex flex-col gap-4 flex-1 overflow-y-auto">

          {/* ══ SECTION TAB ══ */}
          {tab === "section" && (
            <>
              <Field label="Section">
                <select
                  value={
                    manualCustomSection
                      ? "__manual__"
                      : corpSectionDropdownOpts.some((o) => o.code === form.section)
                      ? `${form.section}::${corpSectionDropdownOpts.find((o) => o.code === form.section)?.label ?? form.sectionLabel}`
                      : "__manual__"
                  }
                  onChange={(e) => selectSectionByCodeOrManual(e.target.value)}
                  className={inputCls}
                >
                  {corpSectionDropdownOpts.map((o) => (
                    <option key={o.code} value={`${o.code}::${o.label}`}>
                      {o.code} — {o.label}{o.isExisting ? ` (Sudah ada · Bobot ${formatPctNum(resolveEffectiveSectionBobotNum(existingItems, o.code, true))}%)` : ""}
                    </option>
                  ))}
                  <option value="__manual__">+ Tambah Section Baru…</option>
                </select>
                {manualCustomSection && (
                  <div className="mt-2 grid grid-cols-[90px_1fr] gap-2">
                    <select
                      value={form.section}
                      onChange={(e) => {
                        const nextCode = e.target.value;
                        const st = computeCorpSectionState(nextCode, form.sectionLabel ?? "");
                        setForm((p) => ({
                          ...p,
                          section: nextCode,
                          sectionAlphabet: `${nextCode}.`,
                          sectionBobot: st.sectionBobotStr,
                          bobot: "",
                        }));
                      }}
                      className={inputCls}
                      aria-label="Kode Section"
                    >
                      {SECTION_LETTERS.filter((l) => !existingItems.some((i) => i.section === l) || l === form.section).map((l) => (
                        <option key={l} value={l}>{l}</option>
                      ))}
                    </select>
                    <input
                      value={form.sectionLabel ?? ""}
                      onChange={(e) => setForm((p) => ({ ...p, sectionLabel: e.target.value }))}
                      placeholder="Ketik nama section baru…"
                      className={inputCls}
                    />
                  </div>
                )}
                <p className="text-[10px] text-gray-400 mt-1">
                  Pilih dari section yang sudah ada / master section, atau tambahkan section baru.
                </p>
              </Field>

              {/* Preview badge — shows auto-derived alphabet + section color */}
              {form.sectionLabel?.trim() && (
                <div className="flex items-center gap-3 px-3 py-2.5 rounded-lg bg-[#1A284F]/5 border border-[#1A284F]/15">
                  <span
                    className="inline-flex items-center justify-center w-8 h-8 rounded-lg text-white text-xs font-bold shrink-0"
                    style={{ background: CORP_SECTION_META[form.section]?.bg ?? CUSTOM_SECTION_BG_PALETTE[0] }}
                  >
                    {form.section}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-bold text-[#1A284F] truncate">{form.sectionLabel}</p>
                    <p className="text-[10px] text-gray-400 mt-0.5">
                      Alphabet: <span className="font-semibold text-gray-600">{form.sectionAlphabet}</span>
                      {!SECTION_LABEL_TO_CODE[form.sectionLabel] && (
                        <span className="ml-2 text-purple-600 font-semibold">· New custom section</span>
                      )}
                    </p>
                  </div>
                </div>
              )}

              {/* Section Bobot — auto-filled when existing section is selected */}
              <Field label="Section Bobot">
                {isExistingSection ? (
                  <>
                    <div className={`${inputCls} bg-gray-100 text-[#1A284F] font-bold flex items-center justify-between cursor-not-allowed select-none`}>
                      <span>{`${formatPctNum(activeSectionLimitNum)}%`}</span>
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-gray-500">
                        <Lock className="w-3.5 h-3.5" /> Read-only
                      </span>
                    </div>
                    <p className="text-[11px] text-blue-700 mt-1 flex items-center gap-1.5">
                      <Lock className="w-3 h-3 shrink-0" />
                      Section ini sudah memiliki Sub Section sehingga bobot Section bersifat read-only di modal (dapat diubah melalui dropdown pada baris Section di tabel).
                    </p>
                  </>
                ) : isNewSectionBlockedBy100 ? (
                  <div className="px-3.5 py-2.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-800 font-medium">
                    Total bobot seluruh Section yang ada sudah mencapai <strong>{formatPctNum(usedOtherSectionsBobot)}%</strong> (100%). Kurangi bobot salah satu Section pada tabel terlebih dahulu jika ingin membuat Section baru.
                  </div>
                ) : (
                  <>
                    <select value={form.sectionBobot} onChange={(e) => set("sectionBobot", e.target.value)} className={inputCls}>
                      <option value="">— Pilih Section Bobot (Maks. Sisa {formatPctNum(remainingSectionFrom100)}%) —</option>
                      {availableCorpSectionBobotOpts.map((b) => (
                        <option key={b} value={b}>
                          {b}{parsePctNum(b) === remainingSectionFrom100 ? " (Sisa penuh dari 100%)" : ""}
                        </option>
                      ))}
                    </select>
                    <p className="text-[11px] text-emerald-700 mt-1">
                      Bobot Section terpakai saat ini: <strong>{formatPctNum(usedOtherSectionsBobot)}%</strong> · Sisa kuota dari 100%: <strong>{formatPctNum(remainingSectionFrom100)}%</strong>.
                    </p>
                  </>
                )}
              </Field>

              {isExistingSection && (
                isSectionQuotaFull ? (
                  <div className="px-4 py-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 font-medium leading-relaxed">
                    Total bobot Sub Section pada <strong>Section {form.section} ({form.sectionLabel})</strong> sudah terpenuhi <strong>{formatPctNum(subUsedInSection)}%</strong> dari batas <strong>{formatPctNum(activeSectionLimitNum)}%</strong>. Tidak dapat menambahkan Sub Section baru pada section ini kecuali mengurangi bobot Sub Section sebelumnya atau menaikkan bobot Section di tabel.
                  </div>
                ) : (
                  <div className="px-4 py-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 flex items-center justify-between flex-wrap gap-2">
                    <span>
                      Kuota Sub Section pada <strong>Section {form.section}</strong>: terpakai <strong>{formatPctNum(subUsedInSection)}%</strong> dari <strong>{formatPctNum(activeSectionLimitNum)}%</strong>
                    </span>
                    <span className="font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                      Sisa tersedia: {formatPctNum(subRemainingInSection)}%
                    </span>
                  </div>
                )
              )}

              <div className="flex items-center justify-between pt-2">
                {(!form.sectionLabel?.trim() || !form.sectionBobot) && !isNewSectionBlockedBy100 && (
                  <p className="text-[11px] text-amber-600 font-medium">
                    {!form.sectionLabel?.trim() ? "Enter a section name." : "Choose Section Bobot to continue."}
                  </p>
                )}
                <div className="ml-auto">
                  <button
                    type="button"
                    onClick={handleNextToSubSection}
                    disabled={!form.sectionLabel?.trim() || !form.sectionBobot || isNewSectionBlockedBy100 || isSectionQuotaFull}
                    className="flex items-center gap-2 px-5 py-2 rounded-lg text-sm font-semibold bg-[#1A284F] text-white hover:bg-[#131d3b] disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    Next: Sub Section →
                  </button>
                </div>
              </div>
            </>
          )}

          {/* ══ SUB SECTION TAB ══ */}
          {tab === "subsection" && (
            <>
              <div className="flex items-center justify-between gap-3 px-4 py-2.5 rounded-xl bg-[#1A284F]/5 border border-[#1A284F]/15 text-xs flex-wrap">
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded bg-[#1A284F] text-white font-bold">{form.section}</span>
                  <span className="font-bold text-[#1A284F]">{form.sectionLabel}</span>
                  <span className="text-gray-500">· Bobot Section: <strong>{formatPctNum(activeSectionLimitNum)}%</strong></span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-gray-600">Terpakai: <strong>{formatPctNum(subUsedInSection)}%</strong></span>
                  <span className={`px-2.5 py-0.5 rounded-full font-bold ${isSectionQuotaFull ? "bg-red-100 text-red-700" : "bg-emerald-100 text-emerald-700"}`}>
                    Sisa Bobot Sub Section: {formatPctNum(subRemainingInSection)}%
                  </span>
                </div>
              </div>

              {isSectionQuotaFull && (
                <div className="px-4 py-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 font-semibold">
                  Kuota bobot pada section ini sudah penuh ({formatPctNum(activeSectionLimitNum)}%). Tidak dapat menambahkan Sub Section baru.
                </div>
              )}
              {corpUploadFormatIssues.length > 0 && (
                <div className="flex items-start gap-2.5 px-3.5 py-2.5 rounded-xl bg-rose-50/85 border border-rose-200 text-rose-800 text-xs">
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                  <div className="leading-relaxed">
                    <span className="font-bold text-rose-900">Format belum sesuai standar Master KPI (wajib diperbaiki sebelum menyimpan):</span>{" "}
                    {corpUploadFormatIssues.join(" · ")}
                  </div>
                </div>
              )}

              {/* No (narrow) + Perspektif */}
              <div className="grid grid-cols-2 gap-3">
                {(() => {
                  const hasDupNo = hasCorpDupNo;
                  const showSoftYellowNo = !hasDupNo && fromCopiedCorpKpi && Boolean(form.no.trim());
                  return (
                    <div
                      className={`flex flex-col gap-1.5 rounded-xl p-3.5 transition-all shadow-2xs ${
                        hasDupNo
                          ? "bg-rose-50/90 border-2 border-rose-300 ring-2 ring-rose-100"
                          : showSoftYellowNo
                          ? "bg-yellow-50/85 border-2 border-yellow-300 ring-2 ring-yellow-100/90"
                          : `border ${FIELD_TONE_STYLES.indigo.wrap}`
                      }`}
                    >
                      <label
                        className={`inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide ${
                          hasDupNo
                            ? "text-rose-800"
                            : showSoftYellowNo
                            ? "text-amber-800"
                            : FIELD_TONE_STYLES.indigo.label
                        }`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                            hasDupNo ? "bg-rose-500" : showSoftYellowNo ? "bg-yellow-500" : FIELD_TONE_STYLES.indigo.dot
                          }`}
                        />
                        <span>No *</span>
                      </label>
                      <input
                        value={form.no}
                        onChange={(e) => set("no", e.target.value)}
                        placeholder="e.g. 1a"
                        className={`${inputCls} ${
                          hasDupNo
                            ? "border-rose-300 bg-rose-50/70 focus:border-rose-400"
                            : showSoftYellowNo
                            ? "border-yellow-300 bg-yellow-50/60 text-amber-950 font-semibold focus:border-amber-500"
                            : ""
                        }`}
                      />
                      {hasDupNo ? (
                        <p className="mt-0.5 text-[10px] font-semibold text-rose-700">
                          No KPI sama, pastikan tidak ada No KPI yang sama
                        </p>
                      ) : showSoftYellowNo ? (
                        <p className="mt-0.5 text-[11px] font-medium text-amber-800 flex items-center gap-1">
                          <AlertCircle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                          <span>Pastikan nomor Perspektif KPI sudah sesuai</span>
                        </p>
                      ) : null}
                    </div>
                  );
                })()}
                <Field label="Perspektif" errorText={findCorpUploadIssue("perspektif")}>
                  <select value={form.perspektif} onChange={(e) => set("perspektif", e.target.value)} className={`${inputCls} ${findCorpUploadIssue("perspektif") ? "border-rose-300 bg-white text-rose-900" : ""}`}>
                    <option value="">— Perspektif —</option>
                    {form.perspektif && !master.perspektif.includes(form.perspektif) && (
                      <option value={form.perspektif}>{form.perspektif}</option>
                    )}
                    {master.perspektif.map((p) => <option key={p}>{p}</option>)}
                  </select>
                </Field>
              </div>

              <Field label="KPI *" errorText={findCorpUploadIssue("nama kpi")}>
                <textarea rows={3} value={form.kpi} onChange={(e) => set("kpi", e.target.value)} placeholder="KPI name / description" className={`${inputCls} resize-none ${findCorpUploadIssue("nama kpi") ? "border-rose-300 bg-white text-rose-900" : ""}`} />
              </Field>

              <SatuanField
                value={form.satuan}
                errorText={findCorpUploadIssue("satuan")}
                onChange={(v) =>
                  setForm((p) => {
                    if ((p.indicatorMode ?? "numeric") !== "numeric") return { ...p, satuan: v };
                    const wantPct = isPercentSatuan(v);
                    const nextHasSub = wantPct ? Boolean(p.hasKpiSub) : false;
                    const nextMt: Record<string, string> = {};
                    Object.entries(p.monthlyTargets ?? {}).forEach(([mk, mv]) => {
                      nextMt[mk] = syncPercentSuffixOnValue(mv, wantPct);
                    });
                    const nextBase = syncPercentSuffixOnValue(p.baseline2025, wantPct);
                    const nextTgt = computeTarget2026(nextMt, p.formula, {
                      trackingPeriod: p.trackingPeriod,
                      periodicTargetBlock: p.periodicTargetBlock,
                      blockedMonths: p.blockedMonths,
                      baselineSample: nextBase,
                      satuan: v,
                      polaritas: p.polaritas,
                    });
                    return {
                      ...p,
                      satuan: v,
                      hasKpiSub: nextHasSub,
                      baseline2025: nextBase,
                      monthlyTargets: nextMt,
                      target2026: nextHasSub
                        ? ensurePercentValueOrDefault(p.target2026, "100%")
                        : (nextTgt || syncPercentSuffixOnValue(p.target2026, wantPct)),
                    };
                  })
                }
                unitOptions={master.satuan}
                periodeOptions={master.period}
              />

              {/* Formula Setahun | Scope */}
              <div className={`grid gap-3 ${hideScope ? "grid-cols-1" : "grid-cols-2"}`}>
                <Field label="Formula Setahun" errorText={findCorpUploadIssue("formula")}>
                  {colorMode || ratioMode
                    ? <div className={inputCls + " bg-gray-50 text-[#1A284F] font-semibold cursor-default select-none"}>{form.formula}</div>
                    : <select value={form.formula} onChange={(e) => set("formula", e.target.value)} className={`${inputCls} ${findCorpUploadIssue("formula") ? "border-rose-300 bg-white text-rose-900" : ""}`}>
                        <option value="">— Pilih Formula —</option>
                        {form.formula && !corpFormulaOpts.includes(form.formula) && (
                          <option value={form.formula}>{form.formula}</option>
                        )}
                        {corpFormulaOpts.map((f) => <option key={f}>{f}</option>)}
                      </select>}
                </Field>
                {!hideScope && (
                  <ScopeCheckboxField
                    options={groupScopeOptions}
                    value={form.scope ? form.scope.split(", ").filter(Boolean) : []}
                    onChange={(vals) => set("scope", vals.join(", "))}
                  />
                )}
              </div>

              <div className="grid grid-cols-2 gap-4">
                {(() => {
                  const bobotExceedsRemaining = parsePctNum(form.bobot) > subRemainingInSection + 1e-6;
                  const bobotFmtIssue = findCorpUploadIssue("bobot");
                  const showSoftRedBobot = bobotExceedsRemaining || Boolean(bobotFmtIssue);
                  const showSoftYellowBobot = !showSoftRedBobot && fromCopiedCorpKpi && Boolean(form.bobot);
                  return (
                    <div
                      className={`flex flex-col gap-1.5 rounded-xl p-3.5 transition-all shadow-2xs ${
                        showSoftRedBobot
                          ? "bg-rose-50/75 border border-rose-300 ring-1 ring-rose-100"
                          : showSoftYellowBobot
                          ? "bg-amber-50/45 border border-amber-200 ring-1 ring-amber-100/70"
                          : `border ${FIELD_TONE_STYLES.emerald.wrap}`
                      }`}
                    >
                      <label
                        className={`inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide ${
                          showSoftRedBobot
                            ? "text-rose-800"
                            : showSoftYellowBobot
                            ? "text-amber-800"
                            : FIELD_TONE_STYLES.emerald.label
                        }`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                            showSoftRedBobot ? "bg-rose-500" : showSoftYellowBobot ? "bg-yellow-500" : FIELD_TONE_STYLES.emerald.dot
                          }`}
                        />
                        <span>{`Bobot * (Maks. Sisa Section: ${formatPctNum(subRemainingInSection)}%)`}</span>
                      </label>
                      <select
                        value={form.bobot}
                        disabled={isSectionQuotaFull}
                        onChange={(e) => {
                          const nextVal = e.target.value;
                          set("bobot", nextVal);
                          if (nextVal && parsePctNum(nextVal) <= subRemainingInSection + 1e-6) {
                            setCopiedCorpBobotMismatch(false);
                          }
                        }}
                        className={`${inputCls} disabled:bg-gray-100 disabled:cursor-not-allowed ${
                          showSoftRedBobot
                            ? "border-2 border-rose-300 bg-white text-rose-900 font-semibold"
                            : showSoftYellowBobot
                            ? "border-2 border-yellow-300 bg-yellow-50/60 text-amber-950 font-semibold"
                            : ""
                        }`}
                      >
                        <option value="">— Pilih Bobot (Sisa {formatPctNum(subRemainingInSection)}%) —</option>
                        {form.bobot && !availableCorpSubBobotOpts.includes(form.bobot) && (
                          <option value={form.bobot}>{form.bobot}</option>
                        )}
                        {availableCorpSubBobotOpts.map((b) => {
                          const bNum = parsePctNum(b);
                          return (
                            <option key={b} value={b}>
                              {b}
                              {bNum > subRemainingInSection + 1e-6
                                ? ` (Melebihi sisa ${formatPctNum(subRemainingInSection)}% — wajib disesuaikan)`
                                : bNum === subRemainingInSection && subRemainingInSection > 0
                                ? " (Gunakan seluruh sisa section)"
                                : ""}
                            </option>
                          );
                        })}
                      </select>
                      {showSoftRedBobot && (
                        <p className="text-[11px] font-medium text-rose-700 leading-snug mt-0.5">
                          {bobotExceedsRemaining
                            ? `Bobot (${form.bobot}) melebihi sisa bobot Section ${form.section} (${formatPctNum(subRemainingInSection)}%). Sesuaikan bobot agar tidak melebihi sisa kuota.`
                            : bobotFmtIssue}
                        </p>
                      )}
                      {showSoftYellowBobot && (
                        <p className="text-[11px] font-medium text-amber-800 leading-snug mt-0.5 flex items-start gap-1">
                          <AlertCircle className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
                          <span>
                            {copiedCorpBobotMismatch
                              ? `Bobot KPI yang di-copy (${form.bobot}) belum sama dengan sisa bobot Section ${form.section} (${formatPctNum(subRemainingInSection)}%). Pastikan sisa bobot disesuaikan.`
                              : `Bobot berasal dari KPI yang di-copy (${form.bobot}) — pastikan bobot KPI sudah sesuai.`}
                          </span>
                        </p>
                      )}
                    </div>
                  );
                })()}
                <Field label="Polaritas" errorText={findCorpUploadIssue("polaritas")}>
                  <select value={form.polaritas} onChange={(e) => set("polaritas", e.target.value as Polaritas)} className={`${inputCls} ${findCorpUploadIssue("polaritas") ? "border-rose-300 bg-white text-rose-900" : ""}`}>
                    <option value="">— Pilih Polaritas —</option>
                    {form.polaritas && !corpPolaritasOpts.some((p) => p.value === form.polaritas) && (
                      <option value={form.polaritas}>{form.polaritas}</option>
                    )}
                    {corpPolaritasOpts.map((p) => <option key={p.value} value={p.value}>{p.label}</option>)}
                  </select>
                </Field>
              </div>

              <Field label="Definisi / Deskripsi" errorText={findCorpUploadIssue("definisi")}>
                <textarea rows={3} value={form.definisi} onChange={(e) => set("definisi", e.target.value)} className={`${inputCls} resize-none ${findCorpUploadIssue("definisi") ? "border-rose-300 bg-white text-rose-900" : ""}`} />
              </Field>

              <Field label="Source">
                <input value={form.source} onChange={(e) => set("source", e.target.value)} placeholder="e.g. Laporan Komite K3" className={inputCls} />
              </Field>

              {/* Indicator & targets */}
              <ColorIndicatorRadio value={indicatorMode} ratioType={form.ratioType ?? "default"} onChange={setIndicatorMode} />

              <div
                className={
                  isUploadTargetAdjustMode
                    ? "rounded-2xl border border-amber-200/90 bg-amber-50/45 ring-1 ring-amber-100/70 p-4 flex flex-col gap-4"
                    : "flex flex-col gap-4"
                }
              >
              {colorMode
                ? <BaselineColorField value={form.baseline2025} onChange={(v) => set("baseline2025", v)} />
                : ratioMode
                ? <Field
                    label={`Baseline ${Number(KPI_CYCLE_YEAR) - 1}`}
                    errorText={form.ratioType === "news" ? (validateNewsRatioInput(form.baseline2025) ?? undefined) : undefined}
                  >
                    {form.ratioType === "news" ? (
                      <input
                        type="text"
                        value={form.baseline2025}
                        onChange={(e) => set("baseline2025", sanitizeNewsRatioInput(e.target.value))}
                        placeholder="Contoh: 4:1 (Positif:Negatif)"
                        className={`${inputCls} ${validateNewsRatioInput(form.baseline2025) ? "border-rose-300 bg-rose-50/70 text-rose-900" : ""}`}
                      />
                    ) : (form.ratioType ?? "default") === "custom" ? (
                      <input
                        type="text"
                        value={form.baseline2025}
                        onChange={(e) => set("baseline2025", sanitizeCustomRatioInput(e.target.value))}
                        placeholder="Contoh persen: 2%:10% · Contoh numerik: 100:200"
                        className={inputCls}
                      />
                    ) : (
                      <select value={form.baseline2025} onChange={(e) => set("baseline2025", e.target.value)} className={inputCls}>
                        <option value="">— Pilih Ratio —</option>
                        {RATIO_OPTIONS.map((r) => <option key={r} value={r}>{r}</option>)}
                      </select>
                    )}
                  </Field>
                : <Field label={`Baseline ${Number(KPI_CYCLE_YEAR) - 1}`} errorText={findCorpUploadIssue("pemisah ribuan")}>
                    <input
                      type="text"
                      inputMode="decimal"
                      value={form.baseline2025}
                      onChange={(e) => {
                        const el = e.currentTarget;
                        const pct = isPercentSatuan(form.satuan);
                        const formatted = pct
                          ? applyAutoPercentInput(el.value, form.baseline2025)
                          : sanitizeKpiNumericInput(el.value);
                        set("baseline2025", formatted);
                        if (pct && formatted.endsWith("%")) {
                          const pos = Math.max(0, formatted.length - 1);
                          window.requestAnimationFrame(() => {
                            try { el.setSelectionRange(pos, pos); } catch { /* ignore */ }
                          });
                        }
                      }}
                      placeholder="Contoh: 10.000 / 10,5 / 10.00,01"
                      className={findCorpUploadIssue("pemisah ribuan") ? `${inputCls} border-rose-300 bg-white text-rose-900` : isUploadTargetAdjustMode ? `${inputCls} border-amber-200 bg-white` : inputCls}
                    />
                  </Field>}

              <PeriodeTrackingAndSubTargetBlock
                anchorRef={corpPeriodeTrackingRef}
                trackingPeriod={form.trackingPeriod}
                trackingPeriodOpts={corpTrackingPeriodOpts}
                onTrackingPeriodChange={handleCorpTrackingPeriodChange}
                colorMode={colorMode}
                ratioMode={ratioMode}
                ratioType={form.ratioType ?? "default"}
                formula={form.formula}
                periodicTargetBlock={Boolean(form.periodicTargetBlock)}
                blockedMonths={form.blockedMonths}
                baseline2025={form.baseline2025}
                satuan={form.satuan}
                polaritas={form.polaritas}
                monthlyTargets={form.monthlyTargets ?? {}}
                target2026={form.target2026}
                hasKpiSub={Boolean(form.hasKpiSub)}
                kpiSubCount={form.kpiSubCount}
                kpiSubs={form.kpiSubs}
                softYellowHighlight={fromCopiedCorpKpi || isUploadTargetAdjustMode}
                softYellowSourceLabel={isUploadTargetAdjustMode ? "File Upload Excel" : "KPI (Group)"}
                uploadedExcelTargetRef={
                  isUploadTargetAdjustMode
                    ? (editingItem?.uploadedExcelTargetRef || editingItem?.target2026 || undefined)
                    : undefined
                }
                onUpdateFields={(patch) => setForm((p) => ({ ...p, ...patch }))}
              />
              </div>

              <Field label="Detail Formula Pencapaian">
                <textarea rows={4} value={form.detailFormula} onChange={(e) => set("detailFormula", e.target.value)} className={inputCls + " resize-none"} />
              </Field>

              <Field label="Keterangan">
                <textarea rows={2} value={form.keterangan} onChange={(e) => set("keterangan", e.target.value)} className={inputCls + " resize-none"} />
              </Field>

              {/* CASCADING — compact searchable dropdown per type (hanya pada KPI Group) */}
              {!hideCascading && (() => {
                const CASC_STYLE: Record<string, { bg: string; border: string; color: string; pill: string; pillText: string }> = {
                  FC: { bg: "#e0e7ff", border: "#a5b4fc", color: "#312e81", pill: "#c7d2fe", pillText: "#312e81" },
                  PC: { bg: "#fef3c7", border: "#fcd34d", color: "#78350f", pill: "#fde68a", pillText: "#78350f" },
                  CC: { bg: "#ccfbf1", border: "#5eead4", color: "#134e4a", pill: "#99f6e4", pillText: "#134e4a" },
                };
                const DESC: Record<string, string> = { FC: "Full Cascading", PC: "Partial Cascading", CC: "Contributing Cascading" };
                const cmap = form.cascadingMap ?? {};
                const cascRoleMap = new Map<string, { key: string; label: string }>();
                for (const c of groupCascadingRoles) {
                  cascRoleMap.set(c.value, { key: c.value, label: c.description || c.value });
                }
                for (const [k, v] of Object.entries(cmap)) {
                  if (v && !cascRoleMap.has(k)) {
                    cascRoleMap.set(k, { key: k, label: k });
                  }
                }
                const cascRoles = Array.from(cascRoleMap.values()).sort((a, b) => sortAlphaId(a.label, b.label));

                return (
                  <div className="flex flex-col gap-2 pt-1">
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] font-bold uppercase tracking-wide text-gray-500">CASCADING</span>
                      {effectiveCompanyGroup && (
                        <span className="px-2 py-0.5 rounded-full bg-indigo-50 border border-indigo-200 text-[10px] font-semibold text-indigo-700">
                          {effectiveCompanyGroup}
                        </span>
                      )}
                      <div className="flex-1 h-px bg-gray-200" />
                    </div>
                    <p className="text-[11px] text-gray-400 -mt-0.5">Pilih Cascading type untuk setiap role. Satu role hanya bisa memiliki satu type.</p>
                    <div className="flex flex-col gap-2">
                      {corpCascTypeOpts.map((ct) => {
                        const type = ct.value;
                        const s = CASC_STYLE[type] ?? { bg: "#f1f5f9", border: "#cbd5e1", color: "#1e293b", pill: "#e2e8f0", pillText: "#1e293b" };
                        const selectedInType = cascRoles.filter(r => cmap[r.key] === type);
                        return (
                          <CascadingDropdownRow
                            key={type}
                            type={type}
                            desc={ct.description || DESC[type] || type}
                            style={s}
                            allRoles={cascRoles}
                            cascadingMap={cmap}
                            selectedInType={selectedInType}
                            onChange={(key, checked) => {
                              const next = { ...cmap, [key]: checked ? "" : type };
                              setForm(p => ({ ...p, cascadingMap: next }));
                            }}
                          />
                        );
                      })}
                    </div>
                  </div>
                );
              })()}
            </>
          )}
        </div>

        <div className="flex justify-end gap-3 px-6 sm:px-8 py-4 border-t border-gray-100 shrink-0 bg-gray-50/40">
          <button type="button" onClick={onClose} className="px-5 py-2 rounded-lg text-sm font-semibold border border-gray-200 bg-white text-gray-600 hover:bg-gray-50">
            Cancel
          </button>
          {tab === "subsection" && (
            <Tooltip open={!canClickSaveCorp && corpSaveTipOpen} onOpenChange={setCorpSaveTipOpen}>
              <TooltipTrigger asChild>
                <span
                  tabIndex={0}
                  className="inline-flex"
                  onMouseEnter={() => { if (!canClickSaveCorp) setCorpSaveTipOpen(true); }}
                  onMouseLeave={() => setCorpSaveTipOpen(false)}
                  onClick={() => { if (!canClickSaveCorp) setCorpSaveTipOpen((o) => !o); }}
                >
                  <button
                    type="button"
                    onClick={handleAdd}
                    disabled={!canClickSaveCorp}
                    className="flex items-center gap-2 px-5 py-2 rounded-lg text-sm font-semibold bg-[#1A284F] text-white hover:bg-[#131d3b] disabled:opacity-40 disabled:cursor-not-allowed disabled:pointer-events-none"
                  >
                    {isEditMode ? <><CheckCircle2 className="w-4 h-4" /> Simpan Perubahan</> : <><Plus className="w-4 h-4" /> Add KPI</>}
                  </button>
                </span>
              </TooltipTrigger>
              {!canClickSaveCorp && (
                <TooltipContent side="top" align="end" className="max-w-sm bg-[#1A284F] text-white p-3 rounded-xl shadow-xl z-[80]">
                  <p className="text-xs font-bold text-amber-300 mb-1">
                    {corpUploadFormatIssues.length > 0 ? "Perbaiki field yang belum sesuai standar / mandatory:" : "Lengkapi field berikut:"}
                  </p>
                  <p className="text-[11px] leading-relaxed text-white/95">{corpBlockingReasons.join(", ") || "Periksa kuota bobot Section."}</p>
                </TooltipContent>
              )}
            </Tooltip>
          )}
        </div>
      </div>
      {bobotError && <BobotExceededModal violation={bobotError} onClose={() => setBobotError(null)} />}
      {showLihatGroupInCorp && (
        <LihatKpiBusinessSourceModal
          ownerUser={activeActor}
          sourceKind="group"
          targetSectionCode={form.section}
          targetSectionLabel={form.sectionLabel || `Section ${form.section}`}
          remainingSectionBobot={subRemainingInSection}
          onSelectKpi={(picked) => {
            const pickedBobotNum = parsePctNum(picked.bobot);
            const validPickedBobot = pickedBobotNum > 0 ? picked.bobot : "";
            const mismatch = pickedBobotNum > 0 && Math.abs(pickedBobotNum - subRemainingInSection) > 1e-6;
            setFromCopiedCorpKpi(true);
            setCopiedCorpBobotMismatch(mismatch);
            const resolvedMode: IndicatorMode =
              picked.indicatorMode ?? (picked.colorIndicator ? "color" : "numeric");
            const nextSeqNo = existingItems.some((x) => normalizeKpiNoKey(x.no) === normalizeKpiNoKey(picked.no))
              ? String(existingItems.length + 1)
              : picked.no || String(existingItems.length + 1);
            setForm((p) => ({
              ...p,
              no: p.no.trim() || nextSeqNo,
              perspektif: picked.perspektif || p.perspektif,
              kpi: picked.kpi || p.kpi,
              satuan: picked.satuan || p.satuan,
              formula: picked.formula || p.formula,
              bobot: validPickedBobot || p.bobot,
              definisi: picked.definisi || "",
              source: picked.source || "",
              baseline2025: picked.baseline2025 || "",
              target2026: "",
              polaritas: picked.polaritas || "Maximize",
              detailFormula: picked.detailFormula || "",
              keterangan: picked.keterangan || "",
              monthlyTargets: {},
              colorIndicator: resolvedMode === "color",
              indicatorMode: resolvedMode,
              ratioPositiveLabel: picked.ratioPositiveLabel,
              ratioNegativeLabel: picked.ratioNegativeLabel,
              trackingPeriod: normalizeTrackingPeriod(picked.trackingPeriod, picked.satuan || p.satuan),
              periodicTargetBlock: Boolean(picked.periodicTargetBlock),
              blockedMonths: picked.blockedMonths ? normalizeBlockedMonths(picked.blockedMonths) : [],
              copiedFromId: picked.id,
            }));
          }}
          onClose={() => setShowLihatGroupInCorp(false)}
        />
      )}
    </div>
  );
}

// ─── Color badge for Setting table ───────────────────────────────────────────

function ColorValueBadge({ value }: { value: string; isBaseline?: boolean }) {
  const meta = resolveKpiColorBandMeta(value);
  if (!meta) return <span className="text-gray-400 italic text-[11px]">{value || "—"}</span>;
  return (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold border"
      style={{ background: meta.bg, borderColor: meta.border, color: meta.color }}>
      <span className="w-2 h-2 rounded-full shrink-0" style={{ background: meta.dot }} />
      {meta.label}
    </span>
  );
}

// ─── Target Edit Mini Modal ───────────────────────────────────────────────────

function TargetEditMiniModal({ item, isBusinessTable = false, onSave, onClose }: {
  item: KPISetting;
  isBusinessTable?: boolean;
  onSave: (updates: Partial<KPISetting>) => void;
  onClose: () => void;
}) {
  const master = useMasterKpi();
  const periodOpts = master.trackingPeriod?.length ? master.trackingPeriod : [...STANDARD_TRACKING_PERIODS];
  const initMode: IndicatorMode = item.indicatorMode ?? (item.colorIndicator ? "color" : "numeric");
  const [indicatorMode, setIndicatorMode] = useState<IndicatorMode>(initMode);
  const [ratioType, setRatioType] = useState<RatioSubType>(() => detectRatioSubType(item));
  const colorMode = indicatorMode === "color";
  const ratioMode = indicatorMode === "ratio";
  const [formula, setFormula] = useState(item.formula || "Jumlah");
  const [trackingPeriod, setTrackingPeriod] = useState<string>(
    normalizeTrackingPeriod(item.trackingPeriod, item.satuan),
  );
  const [periodicTargetBlock, setPeriodicTargetBlock] = useState<boolean>(Boolean(item.periodicTargetBlock));
  const [blockedMonths, setBlockedMonths] = useState<number[] | undefined>(() =>
    Array.isArray(item.blockedMonths) ? normalizeBlockedMonths(item.blockedMonths) : undefined,
  );
  const [monthlyTargets, setMonthlyTargets] = useState<Record<string, string>>(item.monthlyTargets ?? {});
  const [target2026, setTarget2026] = useState(item.target2026);
  const [baseline2025, setBaseline2025] = useState(item.baseline2025);

  const handleModeChange = (mode: IndicatorMode, chosenRatioType?: RatioSubType) => {
    setIndicatorMode(mode);
    if (mode === "ratio") setRatioType(chosenRatioType ?? "default");
    setMonthlyTargets({});
    setTarget2026("");
    setBaseline2025("");
    if (mode === "color") setFormula("Nilai Akhir");
    else if (mode === "ratio") setFormula("Jumlah");
  };

  return (
    <div data-kpi-modal="true" className="fixed inset-0 z-[70] flex items-center justify-center bg-black/50 px-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl max-h-[85vh] overflow-y-auto">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <div>
            <h3 className="font-bold text-[#1A284F] text-base">Edit Target — No. {item.no}</h3>
            <p className="text-[11px] text-gray-400 mt-0.5 truncate max-w-lg">{item.kpi.split("\n")[0]}</p>
          </div>
          <button onClick={onClose} className="p-1.5 hover:bg-gray-100 rounded-lg"><X className="w-4 h-4 text-gray-500" /></button>
        </div>
        <div className="px-6 py-5 flex flex-col gap-4">
          <Field label="Formula Pencapaian">
            {colorMode || ratioMode
              ? <div className={inputCls + " bg-gray-50 text-[#1A284F] font-semibold pointer-events-none"}>{formula}</div>
              : <select
                  value={formula}
                  onChange={(e) => {
                    const nextF = e.target.value;
                    setFormula(nextF);
                    setTarget2026(
                      computeTarget2026(monthlyTargets, nextF, {
                        trackingPeriod,
                        periodicTargetBlock,
                        blockedMonths,
                        baselineSample: baseline2025,
                        satuan: item.satuan,
                        polaritas: item.polaritas,
                      }),
                    );
                  }}
                  className={inputCls}
                >
                  {FORMULA_OPTIONS.map((f) => <option key={f}>{f}</option>)}
                </select>}
          </Field>
          <ColorIndicatorRadio value={indicatorMode} ratioType={ratioType} onChange={handleModeChange} />
          {colorMode
            ? <BaselineColorField value={baseline2025} onChange={setBaseline2025} />
            : ratioMode
            ? <Field
                label={`Baseline ${Number(KPI_CYCLE_YEAR) - 1}`}
                errorText={ratioType === "news" ? (validateNewsRatioInput(baseline2025) ?? undefined) : undefined}
              >
                {ratioType === "news" ? (
                  <input
                    type="text"
                    value={baseline2025}
                    onChange={(e) => setBaseline2025(sanitizeNewsRatioInput(e.target.value))}
                    placeholder="Contoh: 4:1 (Positif:Negatif)"
                    className={inputCls}
                  />
                ) : ratioType === "custom" ? (
                  <input
                    type="text"
                    value={baseline2025}
                    onChange={(e) => setBaseline2025(sanitizeCustomRatioInput(e.target.value))}
                    placeholder="Contoh persen: 2%:10% · Contoh numerik: 100:200"
                    className={inputCls}
                  />
                ) : (
                  <select value={baseline2025} onChange={(e) => setBaseline2025(e.target.value)} className={inputCls}>
                    <option value="">— Pilih Ratio —</option>
                    {RATIO_OPTIONS.map((r) => <option key={r} value={r}>{r}</option>)}
                  </select>
                )}
              </Field>
            : <Field label={`Baseline ${Number(KPI_CYCLE_YEAR) - 1}`}>
                <input
                  type="text"
                  inputMode="decimal"
                  value={baseline2025}
                  onChange={(e) => {
                    const el = e.currentTarget;
                    const pct = isPercentSatuan(item.satuan);
                    const formatted = pct
                      ? applyAutoPercentInput(el.value, baseline2025)
                      : sanitizeKpiNumericInput(el.value);
                    setBaseline2025(formatted);
                    if (pct && formatted.endsWith("%")) {
                      const pos = Math.max(0, formatted.length - 1);
                      window.requestAnimationFrame(() => {
                        try { el.setSelectionRange(pos, pos); } catch { /* ignore */ }
                      });
                    }
                  }}
                  className={inputCls}
                  placeholder="Contoh: 10.000 / 10,5 / 10.00,01"
                />
              </Field>}
          <Field label="Periode Tracking *">
            <select
              value={normalizeTrackingPeriod(trackingPeriod)}
              onChange={(e) => {
                const nextPeriod = normalizeTrackingPeriod(e.target.value);
                const stillPeriodic = isPeriodicTrackingType(nextPeriod);
                const prevBlockedArr = stillPeriodic && Array.isArray(blockedMonths) ? normalizeBlockedMonths(blockedMonths) : [];
                const nextBlock = stillPeriodic && prevBlockedArr.length === 0 ? periodicTargetBlock : false;
                const nextBlockedList = stillPeriodic
                  ? prevBlockedArr.length > 0
                    ? prevBlockedArr
                    : nextBlock
                    ? [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].filter((i) => !getActiveMonthIndicesForPeriod(nextPeriod).includes(i))
                    : []
                  : [];
                const blockedSet = new Set<number>(nextBlockedList);
                const nextMt: Record<string, string> = {};
                MONTHS_LIST.forEach((mKey, idx) => {
                  nextMt[mKey] = blockedSet.has(idx) ? "" : (monthlyTargets[mKey] ?? "");
                });
                const nextTgt = ratioMode
                  ? computeRatioTarget2026(nextMt, {
                      trackingPeriod: nextPeriod,
                      periodicTargetBlock: nextBlock,
                      blockedMonths: nextBlockedList,
                    })
                  : colorMode
                  ? computeColorTarget2026(nextMt, formula, {
                      trackingPeriod: nextPeriod,
                      periodicTargetBlock: nextBlock,
                      blockedMonths: nextBlockedList,
                    })
                  : computeTarget2026(nextMt, formula, {
                      trackingPeriod: nextPeriod,
                      periodicTargetBlock: nextBlock,
                      blockedMonths: nextBlockedList,
                      baselineSample: baseline2025,
                      satuan: item.satuan,
                      polaritas: item.polaritas,
                    });
                setTrackingPeriod(nextPeriod);
                setPeriodicTargetBlock(nextBlock);
                setBlockedMonths(nextBlockedList);
                setMonthlyTargets(nextMt);
                setTarget2026(nextTgt);
              }}
              className={inputCls}
            >
              {periodOpts.map((tp) => (
                <option key={tp} value={tp}>{tp}</option>
              ))}
            </select>
          </Field>
          <MonthlyTargetTable
            monthlyTargets={monthlyTargets}
            formula={formula}
            colorMode={colorMode}
            ratioMode={ratioMode}
            ratioType={ratioType}
            trackingPeriod={trackingPeriod}
            periodicTargetBlock={periodicTargetBlock}
            blockedMonths={blockedMonths}
            baselineSample={baseline2025}
            satuan={item.satuan}
            polaritas={item.polaritas}
            onTogglePeriodicBlock={(nextBlocked, nextMt, computed) => {
              setPeriodicTargetBlock(nextBlocked);
              setMonthlyTargets(nextMt);
              setTarget2026(computed);
            }}
            onBlockedMonthsChange={(nextBlockedMonths, nextPeriodicBlock, nextMt, computed) => {
              setBlockedMonths(nextBlockedMonths);
              setPeriodicTargetBlock(nextPeriodicBlock);
              setMonthlyTargets(nextMt);
              setTarget2026(computed);
            }}
            softYellowHighlight={!String(target2026 ?? "").trim()}
            targetReferenceValue={
              isBusinessTable
                ? (item.tableTargetRef || item.target2026 || undefined)
                : undefined
            }
            targetReferenceLabel={`Target ${KPI_CYCLE_YEAR} (Kolom Tabel)`}
            onChange={(mt, computed) => { setMonthlyTargets(mt); setTarget2026(computed); }}
          />
          <Target2026Field
            value={target2026}
            colorMode={colorMode}
            ratioMode={ratioMode}
            ratioType={ratioType}
            monthlyTargets={monthlyTargets}
            satuan={item.satuan}
            onChange={(val) => setTarget2026(val)}
            softYellowHighlight={!String(target2026 ?? "").trim()}
          />
        </div>
        <div className="flex justify-end gap-3 px-6 py-4 border-t border-gray-100">
          <button onClick={onClose} className="px-5 py-2 rounded-lg text-sm font-semibold border border-gray-200 text-gray-600 hover:bg-gray-50">Cancel</button>
          <button
            onClick={() => {
              if (ratioMode && ratioType === "news") {
                const bErr = validateNewsRatioInput(baseline2025);
                const tErr = validateNewsRatioInput(target2026);
                if (!parseNewsRatio(baseline2025) || !parseNewsRatio(target2026) || bErr || tErr) {
                  toast.error(bErr || tErr || "Baseline dan Target Rasio Berita wajib format bilangan bulat POSITIF:NEGATIF (penyebut > 0).");
                  return;
                }
              }
              onSave({
                indicatorMode,
                ratioType: ratioMode ? ratioType : undefined,
                colorIndicator: colorMode,
                monthlyTargets,
                target2026,
                baseline2025,
                formula,
                trackingPeriod: normalizeTrackingPeriod(trackingPeriod),
                periodicTargetBlock: isPeriodicTrackingType(trackingPeriod) ? periodicTargetBlock : false,
                blockedMonths: Array.from(
                  resolveEffectiveBlockedMonthSet({
                    trackingPeriod,
                    periodicTargetBlock,
                    blockedMonths,
                    monthlyTargets,
                  }),
                ).sort((a, b) => a - b),
              });
              onClose();
            }}
            className="px-5 py-2 rounded-lg text-sm font-semibold bg-[#1A284F] text-white hover:bg-[#131d3b]">
            Save Target
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── KPI Table ────────────────────────────────────────────────────────────────

function isKpiDraftDirty(draft: KPISetting | null, original: KPISetting | undefined): boolean {
  if (!draft || !original) return false;
  const keys: (keyof KPISetting)[] = [
    "no", "section", "perspektif", "kpi", "satuan", "formula", "scope",
    "bobot", "definisi", "source", "baseline2025", "target2026",
    "polaritas", "detailFormula", "keterangan", "trackingPeriod", "cascading",
    "coo", "gmVgmIndustry", "gmVgmPerkebunan", "gmAsd", "gmRstm", "gmGhs",
  ];
  for (const k of keys) {
    if (String(draft[k] ?? "") !== String(original[k] ?? "")) return true;
  }
  if (Boolean(draft.periodicTargetBlock) !== Boolean(original.periodicTargetBlock)) return true;
  if (JSON.stringify(normalizeBlockedMonths(draft.blockedMonths)) !== JSON.stringify(normalizeBlockedMonths(original.blockedMonths))) return true;
  if (JSON.stringify(draft.monthlyTargets ?? {}) !== JSON.stringify(original.monthlyTargets ?? {})) return true;
  if (JSON.stringify(draft.cascadingMap ?? {}) !== JSON.stringify(original.cascadingMap ?? {})) return true;
  return false;
}

function detectNumSepStyle(raw: string): "id" | "en" | "plain" {
  const s = String(raw ?? "").replace(/%/g, "").trim();
  if (!s) return "plain";
  if (/\d+\.\d{3}(?:\D|$)/.test(s) || /,\d+$/.test(s)) return "id";
  if (/\d+,\d{3}(?:\D|$)/.test(s) || /\.\d+$/.test(s)) return "en";
  return "plain";
}

/**
 * Validasi kesesuaian format penulisan baris KPI terhadap standar sistem (aktif untuk baris hasil Upload Excel).
 * Begitu baris diedit hingga sesuai standar, array alasan otomatis kosong -> mark merah lembut hilang.
 */
export function validateKpiRowStandard(item: KPISetting, master: MasterKpiStore): string[] {
  if (!item._uploadedCheck) return [];
  const issues: string[] = [];
  const validPersp = master.perspektif?.length ? master.perspektif : PERSPEKTIF_OPTIONS;
  const validUnits = master.satuan?.length ? master.satuan : SATUAN_UNIT_OPTIONS;
  const validPeriodes = (master.period?.length ? master.period : SATUAN_PERIODE_OPTIONS).filter((p) => p.toLowerCase() !== "hari");
  const validFormulas = master.formula?.length ? master.formula : FORMULA_OPTIONS;
  const validPolaritas = master.polaritas?.length ? master.polaritas : ["Maximize", "Minimize", "Stabilize"];

  if (!item.kpi?.trim()) issues.push("Nama KPI kosong");
  if (!item.perspektif?.trim() || !validPersp.includes(item.perspektif.trim())) {
    issues.push(`Perspektif "${item.perspektif || "—"}" tidak sesuai master`);
  }
  const satRaw = (item.satuan ?? "").trim();
  if (!satRaw) {
    issues.push("Satuan kosong");
  } else {
    const sep = satRaw.indexOf("/");
    const uPart = sep >= 0 ? satRaw.slice(0, sep).trim() : satRaw;
    const pPart = sep >= 0 ? satRaw.slice(sep + 1).trim() : "";
    const unitOk = validUnits.some((u) => u.trim().toLowerCase() === uPart.toLowerCase());
    const perOk = !pPart || validPeriodes.some((p) => p.trim().toLowerCase() === pPart.toLowerCase());
    if (!unitOk || !perOk || sep < 0) {
      issues.push(`Satuan "${satRaw}" wajib format Satuan/Periode standar`);
    }
  }
  if (!item.formula?.trim() || !validFormulas.includes(item.formula.trim())) {
    issues.push(`Formula "${item.formula || "—"}" tidak sesuai standar`);
  }
  const bobotTrim = (item.bobot ?? "").trim();
  const bobotNum = parsePctNum(bobotTrim);
  if (!/^\d+(?:\.\d+)?%$/.test(bobotTrim) || bobotNum <= 0 || bobotNum > 100) {
    issues.push(`Bobot "${bobotTrim || "—"}" wajib format % (1%–100%)`);
  }
  if (!item.polaritas || !validPolaritas.includes(item.polaritas)) {
    issues.push(`Polaritas "${item.polaritas || "—"}" tidak sesuai standar`);
  }
  if (!item.definisi?.trim()) {
    issues.push("Definisi belum diisi");
  }
  if (!item.target2026?.trim()) {
    issues.push("Target 2026 belum diisi");
  }
  const bStyle = detectNumSepStyle(item.baseline2025);
  const tStyle = detectNumSepStyle(item.target2026);
  if (bStyle !== "plain" && tStyle !== "plain" && bStyle !== tStyle) {
    issues.push("Pemisah ribuan/desimal Baseline & Target tidak konsisten");
  }
  return issues;
}

function DeleteKpiRowConfirmModal({
  item,
  onCancel,
  onConfirm,
}: {
  item: KPISetting;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  return (
    <div data-kpi-modal="true" className="fixed inset-0 z-[70] flex items-center justify-center bg-black/45 backdrop-blur-xs p-4" onClick={onCancel}>
      <div className="bg-white rounded-2xl shadow-2xl border border-rose-100 max-w-sm w-full p-6 text-center" onClick={(e) => e.stopPropagation()}>
        <div className="w-12 h-12 rounded-full bg-rose-50 border border-rose-200 flex items-center justify-center mx-auto mb-3.5">
          <Trash2 className="w-5 h-5 text-rose-600" />
        </div>
        <h4 className="font-bold text-gray-900 text-base mb-1.5">Konfirmasi Hapus KPI</h4>
        <p className="text-xs text-gray-500 leading-relaxed mb-5">
          Apakah Anda yakin ingin menghapus baris KPI <strong className="text-[#1A284F]">No. {item.no} — {item.kpi.split("\n")[0]}</strong>? Tindakan ini akan menghapus baris dari daftar KPI.
        </p>
        <div className="flex items-center justify-center gap-2.5">
          <button type="button" onClick={onCancel} className="px-4 py-2 rounded-xl border border-gray-200 text-xs font-semibold text-gray-600 hover:bg-gray-50 transition-colors">
            Batal
          </button>
          <button type="button" onClick={onConfirm} className="px-4 py-2 rounded-xl bg-rose-600 text-white text-xs font-semibold hover:bg-rose-700 transition-colors">
            Ya, Hapus
          </button>
        </div>
      </div>
    </div>
  );
}

function UnsavedRowEditPopup({
  kpiNo,
  onSave,
  onDiscard,
  onContinueEdit,
}: {
  kpiNo: string;
  onSave: () => void;
  onDiscard: () => void;
  onContinueEdit: () => void;
}) {
  return (
    <div data-kpi-modal="true" className="fixed inset-0 z-[70] flex items-center justify-center bg-black/35 backdrop-blur-xs p-4" onClick={onContinueEdit}>
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-xs w-full p-5" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-start gap-3 mb-3.5">
          <div className="w-9 h-9 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-center shrink-0">
            <Edit3 className="w-4 h-4 text-amber-600" />
          </div>
          <div>
            <h4 className="font-bold text-[#1A284F] text-sm leading-snug">Simpan Perubahan Baris?</h4>
            <p className="text-[11px] text-gray-500 mt-0.5 leading-relaxed">
              Terdapat perubahan belum disimpan pada <strong>KPI No. {kpiNo}</strong>.
            </p>
          </div>
        </div>
        <div className="flex items-center justify-end gap-2 pt-1">
          <button type="button" onClick={onContinueEdit} className="px-3 py-1.5 rounded-lg text-[11px] font-semibold text-gray-500 hover:bg-gray-100 transition-colors">
            Kembali
          </button>
          <button type="button" onClick={onDiscard} className="px-3 py-1.5 rounded-lg border border-rose-200 text-[11px] font-semibold text-rose-600 hover:bg-rose-50 transition-colors">
            Buang
          </button>
          <button type="button" onClick={onSave} className="px-3.5 py-1.5 rounded-lg bg-[#1A284F] text-white text-[11px] font-bold hover:bg-[#131d3b] transition-colors">
            Simpan
          </button>
        </div>
      </div>
    </div>
  );
}

function GlobalEditUnsavedModal({
  onSaveAll,
  onDiscardAll,
  onContinueEdit,
}: {
  onSaveAll: () => void;
  onDiscardAll: () => void;
  onContinueEdit: () => void;
}) {
  return (
    <div data-kpi-modal="true" className="fixed inset-0 z-[70] flex items-center justify-center bg-black/40 backdrop-blur-xs p-4" onClick={onContinueEdit}>
      <div className="bg-white rounded-2xl shadow-2xl border border-indigo-100 max-w-md w-full p-6" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-start gap-3.5 mb-4">
          <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-200 flex items-center justify-center shrink-0">
            <Edit3 className="w-5 h-5 text-[#1A284F]" />
          </div>
          <div>
            <h4 className="font-bold text-[#1A284F] text-base">Konfirmasi Perubahan Global Edit</h4>
            <p className="text-xs text-gray-500 mt-1 leading-relaxed">
              Anda mengklik di luar tabel saat terdapat perubahan pada mode <strong>Global Edit</strong>. Apakah Anda ingin menyimpan perubahan tersebut?
            </p>
          </div>
        </div>
        <div className="flex items-center justify-end gap-2 pt-2">
          <button type="button" onClick={onContinueEdit} className="px-3.5 py-2 rounded-xl border border-gray-200 text-xs font-semibold text-gray-600 hover:bg-gray-50 transition-colors">
            Lanjut Edit
          </button>
          <button type="button" onClick={onDiscardAll} className="px-3.5 py-2 rounded-xl border border-rose-200 text-xs font-semibold text-rose-600 hover:bg-rose-50 transition-colors">
            Buang Perubahan
          </button>
          <button type="button" onClick={onSaveAll} className="px-4 py-2 rounded-xl bg-[#1A284F] text-white text-xs font-bold hover:bg-[#131d3b] transition-colors">
            Simpan Perubahan
          </button>
        </div>
      </div>
    </div>
  );
}

export function KPISettingTable({
  items,
  editable,
  onDelete,
  onUpdateItem,
  onBatchUpdateItems,
  hideCascading = false,
  onRenameSection,
  onUpdateSectionMeta,
  displayControls,
  toolbarExtra,
  toolbarRightExtra,
  isPreviewMode = false,
  lockSectionADefault = false,
  directorSectionATargetOnly = false,
  maskConfidentialNetProfit = false,
  onOpenSubSectionModal,
  showMonthlyTargetDetails = true,
}: {
  items: KPISetting[]; editable: boolean;
  onRenameSection?: (oldSec: string, newSec: string) => void;
  onUpdateSectionMeta?: (sec: string, patch: { sectionLabel?: string; sectionBobot?: string }) => void;
  onDelete?: (id: string) => void;
  onUpdateItem?: (id: string, updates: Partial<KPISetting>) => void;
  onBatchUpdateItems?: (nextItems: KPISetting[]) => void;
  hideCascading?: boolean;
  displayControls?: React.ReactNode;
  toolbarExtra?: React.ReactNode;
  toolbarRightExtra?: React.ReactNode;
  isPreviewMode?: boolean;
  lockSectionADefault?: boolean;
  directorSectionATargetOnly?: boolean;
  maskConfidentialNetProfit?: boolean;
  onOpenSubSectionModal?: (item: KPISetting, focusTargetAdjustment?: boolean) => void;
  showMonthlyTargetDetails?: boolean;
}) {
  const master = useMasterKpi();
  const tablePerspektifOpts = master.perspektif?.length ? master.perspektif : PERSPEKTIF_OPTIONS;
  const tablePeriodeOpts = sortSatuanPeriodeOptions(master.period?.length ? master.period : SATUAN_PERIODE_OPTIONS);
  const tableFormulaOpts = master.formula?.length ? master.formula : FORMULA_OPTIONS;
  const tablePolaritasOpts = master.polaritas?.length
    ? master.polaritas.map((v) => ({ value: v as Polaritas, label: v }))
    : POLARITAS_OPTIONS;
  const tableTrackingPeriodOpts = master.trackingPeriod?.length
    ? master.trackingPeriod
    : ["Bulanan", "Triwulan", "Semesteran", "Tahunan"];
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draft, setDraft] = useState<KPISetting | null>(null);
  const [deleteConfirmItem, setDeleteConfirmItem] = useState<KPISetting | null>(null);
  const [pendingSwitchRow, setPendingSwitchRow] = useState<KPISetting | null>(null);
  const [showUnsavedRowPopup, setShowUnsavedRowPopup] = useState(false);
  const [globalEdit, setGlobalEdit] = useState(false);
  const [globalDrafts, setGlobalDrafts] = useState<Record<string, KPISetting>>({});
  const [showGlobalExitConfirm, setShowGlobalExitConfirm] = useState(false);
  const tableWrapRef = useRef<HTMLDivElement>(null);
  const [targetEditItem, setTargetEditItem] = useState<KPISetting | null>(null);
  const [sectionLabelOverrides, setSectionLabelOverrides] = useState<Record<string, string>>({});
  const [editingSection, setEditingSection] = useState<string | null>(null);
  const [editingSectionDraftName, setEditingSectionDraftName] = useState<string>("");
  const [bobotOverErrorPersonal, setBobotOverErrorPersonal] = useState<{ sectionLabel: string; sectionBobot: number; totalBobot: number; kind: "section" | "total" } | null>(null);

  useEffect(() => {
    if (!editable && globalEdit) {
      setGlobalEdit(false);
      setGlobalDrafts({});
    }
  }, [editable, globalEdit]);

  const enterGlobalEdit = () => {
    if (!editable || !onUpdateItem) return;
    setEditingId(null);
    setDraft(null);
    const nextMap: Record<string, KPISetting> = {};
    items.forEach((it) => { nextMap[it.id] = { ...it }; });
    setGlobalDrafts(nextMap);
    setGlobalEdit(true);
  };

  const isGlobalDirty = items.some((it) => isKpiDraftDirty(globalDrafts[it.id] ?? null, it));

  const commitGlobalEdit = (): boolean => {
    const mergedList = items.map((it) => {
      const d = globalDrafts[it.id];
      if (!d) return it;
      const cleared = validateKpiRowStandard(d, master).length === 0 ? { ...d, _uploadedCheck: false } : d;
      return cleared;
    });
    const uniqueSecs = Array.from(new Set(mergedList.map((i) => i.section)));
    for (const sec of uniqueSecs) {
      const secLim = resolveEffectiveSectionBobotNum(mergedList, sec, false);
      const secSum = mergedList.filter((i) => i.section === sec).reduce((s, i) => s + parsePctNum(i.bobot), 0);
      if (secSum > secLim + 1e-6) {
        const lbl = mergedList.find((i) => i.section === sec)?.sectionLabel ?? `Section ${sec}`;
        setBobotOverErrorPersonal({ sectionLabel: lbl, sectionBobot: secLim, totalBobot: secSum, kind: "section" });
        return false;
      }
    }
    const allSum = mergedList.reduce((s, i) => s + parsePctNum(i.bobot), 0);
    if (allSum > 100 + 1e-6) {
      setBobotOverErrorPersonal({ sectionLabel: "Semua Section", sectionBobot: 100, totalBobot: allSum, kind: "total" });
      return false;
    }
    if (onBatchUpdateItems) {
      onBatchUpdateItems(mergedList);
    } else if (onUpdateItem) {
      mergedList.forEach((m) => onUpdateItem(m.id, m));
    }
    setGlobalEdit(false);
    setGlobalDrafts({});
    setShowGlobalExitConfirm(false);
    toast.success("Perubahan Global Edit berhasil disimpan.");
    return true;
  };

  const discardGlobalEdit = () => {
    setGlobalEdit(false);
    setGlobalDrafts({});
    setShowGlobalExitConfirm(false);
  };

  const sections = Array.from(new Set(items.map((k) => k.section))).sort();
  const secItems = (sec: string) => items.filter((k) => k.section === sec);
  const leftActionOffset = editable ? W_AKSI : 0;
  const headerDefs = [
    ...(editable ? [{ label: "Aksi", style: { position: "sticky" as const, left: 0, zIndex: 26, background: "#1A284F", minWidth: W_AKSI, maxWidth: W_AKSI } }] : []),
    { label: "No",                       style: { position: "sticky" as const, left: leftActionOffset,                   zIndex: 25, background: "#1A284F", minWidth: W_NO,    maxWidth: W_NO    } },
    { label: "Perspektif",               style: { position: "sticky" as const, left: leftActionOffset + W_NO,            zIndex: 25, background: "#1A284F", minWidth: W_PERSP, maxWidth: W_PERSP } },
    { label: "KPI",                      style: { position: "sticky" as const, left: leftActionOffset + W_NO + W_PERSP,  zIndex: 25, background: "#1A284F", minWidth: W_KPI,   maxWidth: W_KPI, boxShadow: "2px 0 5px -2px rgba(15,23,42,0.28)" } },
    { label: "Satuan",                   style: { minWidth: 180  } },
    { label: "Formula Setahun",          style: { minWidth: 100  } },
    { label: "Bobot",                    style: { minWidth: 72   } },
    { label: "Definisi",                 style: { minWidth: 240  } },
    { label: "Source",                   style: { minWidth: 160  } },
    { label: "Baseline 2025",            style: { minWidth: 96   } },
    { label: "Target 2026",              style: { minWidth: 96   } },
    { label: "Polaritas",                style: { minWidth: 96   } },
    { label: "Detail Formula",           style: { minWidth: 260  } },
    { label: "Keterangan",               style: { minWidth: 180  } },
    { label: "Periode Tracking",         style: { minWidth: 120  } },
    ...(!hideCascading ? [{ label: "CASCADING (FC; PC; CC)", style: { minWidth: 100 } }] : []),
  ];
  const totalCols = headerDefs.length;

  const startEdit = (item: KPISetting) => { setEditingId(item.id); setDraft({ ...item }); };
  const cancelEdit = () => { setEditingId(null); setDraft(null); setPendingSwitchRow(null); setShowUnsavedRowPopup(false); };
  const saveEdit = (): boolean => {
    if (draft) {
      const sec = draft.section;
      // Rule 6: KPI item bobots in section must not exceed section bobot
      const sectionBobot = resolveEffectiveSectionBobotNum(items, sec, false);
      const secTotal = items
        .filter(i => i.section === sec && i.id !== draft.id)
        .reduce((s, i) => s + parsePctNum(i.bobot), 0)
        + parsePctNum(draft.bobot);
      if (secTotal > sectionBobot + 1e-6) {
        const lbl = items.find(i => i.section === sec)?.sectionLabel ?? `Section ${sec}`;
        setBobotOverErrorPersonal({ sectionLabel: lbl, sectionBobot, totalBobot: secTotal, kind: "section" });
        return false;
      }
      // Rule 7: Total all KPI item bobots must not exceed 100%
      const allTotal = items
        .filter(i => i.id !== draft.id)
        .reduce((s, i) => s + parsePctNum(i.bobot), 0)
        + parsePctNum(draft.bobot);
      if (allTotal > 100 + 1e-6) {
        setBobotOverErrorPersonal({ sectionLabel: "Semua Section", sectionBobot: 100, totalBobot: allTotal, kind: "total" });
        return false;
      }
      const cleaned = validateKpiRowStandard(draft, master).length === 0 ? { ...draft, _uploadedCheck: false } : draft;
      onUpdateItem?.(draft.id, cleaned);
    }
    setEditingId(null);
    setDraft(null);
    return true;
  };
  const setRowPatch = (rowId: string, patch: Partial<KPISetting>) => {
    if (globalEdit) {
      setGlobalDrafts((prev) => {
        const base = prev[rowId] ?? items.find((i) => i.id === rowId);
        if (!base) return prev;
        return { ...prev, [rowId]: { ...base, ...patch } };
      });
    } else {
      setDraft((d) => (d ? { ...d, ...patch } : d));
    }
  };

  // Deteksi klik di luar tabel (untuk Global Edit) & klik pindah baris/luar baris (untuk Edit per Baris)
  useEffect(() => {
    const onDocMouseDown = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;
      if (target.closest('[data-kpi-modal="true"]') || target.closest("[data-radix-popper-content-wrapper]")) return;
      if (targetEditItem || bobotOverErrorPersonal || deleteConfirmItem || showUnsavedRowPopup || showGlobalExitConfirm) return;

      if (globalEdit) {
        if (tableWrapRef.current && !tableWrapRef.current.contains(target)) {
          if (isGlobalDirty) {
            setShowGlobalExitConfirm(true);
          } else {
            setGlobalEdit(false);
            setGlobalDrafts({});
          }
        }
        return;
      }

      if (editingId && draft) {
        const activeTr = target.closest('[data-kpi-editing-row="true"]');
        if (!activeTr) {
          const orig = items.find((i) => i.id === editingId);
          if (isKpiDraftDirty(draft, orig)) {
            setShowUnsavedRowPopup(true);
          } else {
            setEditingId(null);
            setDraft(null);
          }
        }
      }
    };
    document.addEventListener("mousedown", onDocMouseDown);
    return () => document.removeEventListener("mousedown", onDocMouseDown);
  }, [globalEdit, isGlobalDirty, editingId, draft, items, targetEditItem, bobotOverErrorPersonal, deleteConfirmItem, showUnsavedRowPopup, showGlobalExitConfirm]);

  const ci = "w-full text-[11px] border border-gray-200 rounded px-1.5 py-1 outline-none focus:border-[#1A284F] bg-white resize-none leading-relaxed";
  const activeDisplayItems = globalEdit ? items.map((it) => globalDrafts[it.id] ?? it) : items;

  const renderRows = (sec: string) =>
    secItems(sec).map((item, rowIdx) => {
      const isLockedDefaultSecA = lockSectionADefault && sec === "A";
      const isDirectorSecATargetOnly = !isLockedDefaultSecA && directorSectionATargetOnly && sec === "A";
      const isConfidentialNetProfit = maskConfidentialNetProfit && isSectionANetProfitRow(item);
      const isEditing = !isLockedDefaultSecA && (globalEdit || editingId === item.id);
      const isFullFieldEditing = isEditing && !isDirectorSecATargetOnly;
      const row = globalEdit ? (globalDrafts[item.id] ?? item) : (editingId === item.id && draft ? draft : item);
      const duplicateNoIds = findDuplicateKpiNoIds(activeDisplayItems);
      const isDuplicateNo = duplicateNoIds.has(item.id);
      const duplicateKpiIds = findDuplicateKpiTitleIds(activeDisplayItems);
      const isDuplicateKpi = duplicateKpiIds.has(item.id);
      const formatIssues = (isLockedDefaultSecA || isDirectorSecATargetOnly) ? [] : validateKpiRowStandard(row, master);
      const hasFormatIssue = formatIssues.length > 0;
      const hasRowRedAlert = hasFormatIssue || isDuplicateKpi || isDuplicateNo;
      const stickyBg = hasRowRedAlert ? "#fff1f2" : isEditing ? "#f0f7ff" : rowIdx % 2 === 0 ? "#ffffff" : "#f8fafc";
      const secLimitNum = resolveEffectiveSectionBobotNum(activeDisplayItems, sec, false);
      const otherSubBobot = calcSubSectionBobot(activeDisplayItems, sec, item.id);
      const maxAllowedSubBobot = Math.max(0, Math.round((secLimitNum - otherSubBobot) * 100) / 100);
      const curItemBobotNum = parsePctNum(row.bobot);
      const isBobotOverflow = curItemBobotNum > maxAllowedSubBobot + 1e-6;
      const rowSubBobotOpts = buildRemainingBobotOptions(
        secLimitNum === 0 ? 0 : 1,
        maxAllowedSubBobot,
        row.bobot,
        true,
      );
      const setD = (patch: Partial<KPISetting>) => setRowPatch(item.id, patch);
      const secIdx = sections.indexOf(sec);
      const prevSecCode = secIdx > 0 ? sections[secIdx - 1] : null;
      const prevSecLocked = Boolean(prevSecCode === "A" && (lockSectionADefault || directorSectionATargetOnly));
      const canMoveUp = !isLockedDefaultSecA && !isDirectorSecATargetOnly && (rowIdx > 0 || (secIdx > 0 && !prevSecLocked));
      const canMoveDown = !isLockedDefaultSecA && !isDirectorSecATargetOnly && (rowIdx < secItems(sec).length - 1 || secIdx < sections.length - 1);
      return (
        <tr
          key={item.id}
          data-kpi-editing-row={!globalEdit && editingId === item.id ? "true" : undefined}
          className={`border-t border-gray-200 transition-colors ${
            hasRowRedAlert || isBobotOverflow
              ? "bg-rose-50/80 ring-1 ring-inset ring-rose-300/70"
              : isEditing
              ? "bg-blue-50/20 ring-1 ring-inset ring-[#1A284F]/20"
              : rowIdx % 2 === 0
              ? "bg-white hover:bg-gray-50/50"
              : "bg-slate-50/60 hover:bg-gray-50"
          }`}
        >
          {/* Aksi — Paling Kiri */}
          {editable && (
            <td
              className="border border-gray-200 py-3 px-2 text-center"
              style={{ position: "sticky", left: 0, zIndex: 13, background: stickyBg, minWidth: W_AKSI, maxWidth: W_AKSI }}
            >
              {isLockedDefaultSecA ? (
                <span
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-slate-100 text-slate-500 border border-slate-200 text-[10px] font-semibold select-none"
                  title="Section A Objective KPI merupakan template default RSUP Group (Read-only)"
                >
                  <Lock className="w-2.5 h-2.5 shrink-0" />
                  Default
                </span>
              ) : globalEdit ? (
                <div className="flex items-center justify-center">
                  {onDelete && !isDirectorSecATargetOnly && (
                    <button type="button" onClick={() => setDeleteConfirmItem(item)} className="p-1.5 rounded-lg hover:bg-rose-100 text-rose-500 hover:text-rose-700 transition-colors" title="Hapus KPI">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              ) : editingId === item.id ? (
                <div className="flex flex-col gap-1">
                  <button type="button" onClick={() => { void saveEdit(); }} className="w-full px-2 py-1 rounded text-[10px] font-bold bg-[#1A284F] text-white hover:bg-[#131d3b] transition-colors">Save</button>
                  <button type="button" onClick={cancelEdit} className="w-full px-2 py-1 rounded text-[10px] font-semibold border border-gray-200 bg-white text-gray-500 hover:bg-gray-50 transition-colors">Cancel</button>
                </div>
              ) : (
                <div className="flex items-center justify-center gap-0.5">
                  {onBatchUpdateItems && !isDirectorSecATargetOnly && (
                    <>
                      <button
                        type="button"
                        disabled={!canMoveUp}
                        onClick={() => onBatchUpdateItems(moveKpiItemAcrossSections(items, item.id, "up"))}
                        className="p-1 rounded hover:bg-slate-100 text-slate-600 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                        title="Pindah ke atas (dapat berpindah antar Section)"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={!canMoveDown}
                        onClick={() => onBatchUpdateItems(moveKpiItemAcrossSections(items, item.id, "down"))}
                        className="p-1 rounded hover:bg-slate-100 text-slate-600 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                        title="Pindah ke bawah (dapat berpindah antar Section)"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                    </>
                  )}
                  {onUpdateItem && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        if (onOpenSubSectionModal && !isDirectorSecATargetOnly) {
                          onOpenSubSectionModal(item, Boolean(item.needsUploadTargetAdjustment));
                          return;
                        }
                        if (editingId && editingId !== item.id && draft) {
                          const orig = items.find((i) => i.id === editingId);
                          if (isKpiDraftDirty(draft, orig)) {
                            setPendingSwitchRow(item);
                            setShowUnsavedRowPopup(true);
                          } else {
                            startEdit(item);
                          }
                        } else {
                          startEdit(item);
                        }
                      }}
                      className="p-1.5 rounded-lg hover:bg-[#1A284F]/10 text-[#1A284F]"
                      title="Edit KPI (Drawer Sub Section / Sub KPI)"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                  )}
                  {onDelete && !isDirectorSecATargetOnly && (
                    <button type="button" onClick={() => setDeleteConfirmItem(item)} className="p-1.5 rounded-lg hover:bg-red-50 text-red-400 hover:text-red-600" title="Hapus KPI">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              )}
            </td>
          )}
          {/* No */}
          <td className={`border text-center text-xs font-semibold py-3 px-1.5 ${isDuplicateNo ? "border-rose-300 bg-rose-50/95 text-rose-800" : "border-gray-200 text-gray-600"}`}
            style={{ position: "sticky", left: leftActionOffset, zIndex: 12, background: isDuplicateNo ? "#ffe4e6" : stickyBg, minWidth: W_NO, maxWidth: W_NO }}>
            {isFullFieldEditing
              ? <input value={row.no} onChange={(e) => setD({ no: e.target.value })} className={ci + " text-center font-bold"} />
              : item.no}
            {isDuplicateNo && (
              <div className="mt-1 px-1 py-0.5 rounded bg-rose-100/95 border border-rose-300 text-[9px] text-rose-800 font-semibold leading-tight">
                No KPI sama, pastikan tidak ada No KPI yang sama
              </div>
            )}
          </td>
          {/* Perspektif */}
          <td className="border border-gray-200 py-3 px-3"
            style={{ position: "sticky", left: leftActionOffset + W_NO, zIndex: 12, background: stickyBg, minWidth: W_PERSP, maxWidth: W_PERSP }}>
            {isFullFieldEditing
              ? <select value={row.perspektif} onChange={(e) => setD({ perspektif: e.target.value })} className={ci}>
                  <option value="">— Pilih Perspektif —</option>
                  {tablePerspektifOpts.map((p) => <option key={p}>{p}</option>)}
                </select>
              : <span className={`text-xs font-bold ${PERSP_COLOR[item.perspektif] ?? "text-gray-700"}`}>{item.perspektif}</span>}
          </td>
          {/* KPI */}
          <td className={`border py-3 px-3 ${isDuplicateKpi ? "border-rose-300 bg-rose-50/95" : item.needsUploadTargetAdjustment ? "border-amber-200 bg-amber-50/45" : "border-gray-200"}`}
            style={{ position: "sticky", left: leftActionOffset + W_NO + W_PERSP, zIndex: 12, background: isDuplicateKpi ? "#ffe4e6" : item.needsUploadTargetAdjustment ? "#fefce8" : stickyBg, minWidth: W_KPI, maxWidth: W_KPI, boxShadow: "2px 0 5px -2px rgba(15,23,42,0.12)" }}>
            {isFullFieldEditing
              ? (item._cascadeType === "FC" || item._cascadeType === "PC")
                ? <div className="flex flex-col gap-1">
                    <p className="text-xs font-medium text-gray-600 whitespace-pre-line leading-relaxed bg-gray-100 rounded px-2 py-1.5 select-none">{row.kpi}</p>
                    <span className="text-[10px] text-amber-600 font-semibold">{item._cascadeType} — Read only</span>
                  </div>
                : <textarea rows={3} value={row.kpi} onChange={(e) => setD({ kpi: e.target.value })} className={ci} />
              : <p className="text-xs font-medium text-gray-800 whitespace-pre-line leading-relaxed">{item.kpi}</p>}
            {Boolean(item.hasKpiSub && item.kpiSubs && item.kpiSubs.length > 0) && (
              <div className="mt-1.5 flex flex-col items-start gap-1">
                {item.kpiSubs!.map((sub, sIdx) => (
                  <span
                    key={sub.id || sIdx}
                    className={`inline-flex items-center px-1.5 py-0.5 rounded border text-[10px] font-semibold ${SUB_KPI_SOFT_TAG_CLASSES[sIdx % SUB_KPI_SOFT_TAG_CLASSES.length]}`}
                  >
                    {formatSubKpiNumberedTag(sub, sIdx)}
                  </span>
                ))}
              </div>
            )}
            {item.needsUploadTargetAdjustment && (
              <div className="mt-1.5 px-2 py-1 rounded-md bg-amber-50/80 border border-amber-200 text-[10px] text-amber-800 font-semibold leading-snug">
                Wajib penyesuaian target bulanan — klik ikon Edit di kolom Target
              </div>
            )}
            {isDuplicateKpi && (
              <div className="mt-1.5 px-2 py-1 rounded-md bg-rose-100/90 border border-rose-300 text-[10px] text-rose-800 font-semibold leading-snug">
                judul KPI sama, pastikan tidak ada judul KPI yang sama
              </div>
            )}
            {hasFormatIssue && (
              <div className="mt-1.5 px-2 py-1 rounded-md bg-rose-100/80 border border-rose-200 text-[10px] text-rose-700 font-medium leading-snug">
                Format belum sesuai: {formatIssues.join(" · ")}
              </div>
            )}
          </td>
          {/* Satuan */}
          <td className="border border-gray-200 py-3 px-3 text-xs text-gray-600" style={{ minWidth: 180 }}>
            {isFullFieldEditing
              ? (() => {
                  const sep = row.satuan.indexOf("/");
                  const unit = sep >= 0 ? row.satuan.slice(0, sep).trim() : row.satuan.trim();
                  const periode = (sep >= 0 ? row.satuan.slice(sep + 1).trim() : "") || "Bulan";
                  const combine = (u: string, p: string) => setD({ satuan: u && p ? `${u}/${p}` : u });
                  return (
                    <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-1">
                      <select value={unit} onChange={(e) => combine(e.target.value, periode)} className={ci}>
                        <option value="">— Satuan —</option>
                        {sortSatuanUnitOptions(master.satuan.length ? master.satuan : SATUAN_UNIT_OPTIONS).map((s) => <option key={s} value={s}>{s}</option>)}
                      </select>
                      <span className="text-xs font-bold text-slate-500">/</span>
                      <select value={periode} onChange={(e) => combine(unit, e.target.value)} className={ci}>
                        {tablePeriodeOpts.map((p) => <option key={p} value={p}>{p}</option>)}
                      </select>
                    </div>
                  );
                })()
              : item.satuan}
          </td>
          {/* Formula Setahun */}
          <td className="border border-gray-200 py-3 px-3 text-xs text-gray-600 text-center" style={{ minWidth: 100 }}>
            {isFullFieldEditing
              ? <select value={row.formula} onChange={(e) => setD({ formula: e.target.value })} className={ci}>
                  <option value="">— Formula —</option>
                  {tableFormulaOpts.map((f) => <option key={f}>{f}</option>)}
                </select>
              : item.formula}
          </td>
          {/* Bobot */}
          <td className={`border py-3 px-2 text-center ${isBobotOverflow ? "border-rose-400 bg-rose-50/95" : "border-gray-200"}`} style={{ minWidth: 96 }}>
            {isFullFieldEditing
              ? <select value={row.bobot} onChange={(e) => setD({ bobot: e.target.value })} className={`${ci} ${isBobotOverflow ? "border-rose-500 bg-rose-50 text-rose-700 font-bold" : ""}`}>
                  {rowSubBobotOpts.map((b) => <option key={b} value={b}>{b}</option>)}
                </select>
              : editable && onUpdateItem && item._cascadeType !== "FC" && !isLockedDefaultSecA && !isDirectorSecATargetOnly
              ? <select
                  value={item.bobot}
                  title={`Pilih bobot Sub Section (Maks. sisa Section ${sec}: ${formatPctNum(maxAllowedSubBobot)}%)`}
                  onChange={(e) => onUpdateItem(item.id, { bobot: e.target.value })}
                  className={`px-2 py-1 rounded-full text-[10px] font-bold outline-none cursor-pointer transition-colors ${
                    isBobotOverflow
                      ? "bg-rose-600 text-white ring-2 ring-rose-200 hover:bg-rose-700"
                      : "bg-[#1A284F] text-white hover:bg-[#243869]"
                  }`}
                >
                  {rowSubBobotOpts.map((b) => (
                    <option key={b} value={b} style={{ background: "#ffffff", color: "#1A284F" }}>{b}</option>
                  ))}
                </select>
              : <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${isBobotOverflow ? "bg-rose-600 text-white" : "bg-[#1A284F] text-white"}`}>{item.bobot}</span>}
            {isBobotOverflow && (
              <div className="mt-1 px-1.5 py-0.5 rounded bg-rose-100 border border-rose-300 text-[9px] font-bold text-rose-800 leading-tight">
                Melebihi Section {sec} (Sisa maks {formatPctNum(maxAllowedSubBobot)}%)
              </div>
            )}
          </td>
          {/* Definisi */}
          <td className="border border-gray-200 py-3 px-3 text-xs text-gray-600 leading-relaxed" style={{ minWidth: 240 }}>
            {isFullFieldEditing
              ? <textarea rows={3} value={row.definisi} onChange={(e) => setD({ definisi: e.target.value })} className={ci} />
              : item.definisi}
          </td>
          {/* Source */}
          <td className="border border-gray-200 py-3 px-3 text-xs text-gray-600" style={{ minWidth: 160 }}>
            {isFullFieldEditing
              ? <input value={row.source} onChange={(e) => setD({ source: e.target.value })} className={ci} />
              : item.source}
          </td>
          {/* Baseline 2025 */}
          <td className="border border-gray-200 py-3 px-3 text-xs text-gray-700 font-medium text-center" style={{ minWidth: 96 }}>
            {isConfidentialNetProfit ? (
              <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-amber-50 text-amber-700 border border-amber-200 text-[10px] font-semibold select-none">
                confidential
              </span>
            ) : isEditing
              ? (row.colorIndicator || row.indicatorMode === "color")
                ? (
                  <select
                    value={normalizeKpiColorBandValue(row.baseline2025)}
                    onChange={(e) => setD({ baseline2025: e.target.value })}
                    className={ci + " text-center font-semibold"}
                  >
                    <option value="">— Warna —</option>
                    {BASELINE_COLOR_OPTIONS.map((o) => (
                      <option key={o.value} value={o.value}>{o.label}</option>
                    ))}
                  </select>
                )
                : <input value={row.baseline2025} onChange={(e) => setD({ baseline2025: e.target.value })} className={ci + " text-center"} />
              : (item.colorIndicator || item.indicatorMode === "color" || isKnownKpiColorBandValue(item.baseline2025))
                ? <ColorValueBadge value={item.baseline2025} isBaseline />
                : item.baseline2025}
          </td>
          {/* Target 2026 */}
          <td
            className={`border py-3 px-2 text-xs font-bold text-[#1A284F] text-center ${
              !isConfidentialNetProfit && (Boolean(item.needsUploadTargetAdjustment) || !String((isEditing ? row.target2026 : item.target2026) ?? "").trim())
                ? "border-yellow-300 bg-yellow-50/85"
                : "border-gray-200"
            }`}
            style={{ minWidth: 96 }}
          >
            {isConfidentialNetProfit ? (
              <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-amber-50 text-amber-700 border border-amber-200 text-[10px] font-semibold select-none">
                confidential
              </span>
            ) : item.needsUploadTargetAdjustment && editable && onOpenSubSectionModal ? (
              <button
                type="button"
                onClick={() => onOpenSubSectionModal(item, true)}
                title={`Sesuaikan Target Bulanan (Referensi Excel: ${item.uploadedExcelTargetRef || item.target2026 || "—"})`}
                className="inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-lg border-2 border-yellow-400 bg-yellow-100 hover:bg-yellow-200 text-amber-950 font-bold text-[11px] shadow-2xs transition-colors cursor-pointer"
              >
                <Edit3 className="w-3.5 h-3.5 text-amber-800 shrink-0" />
              </button>
            ) : isEditing
              ? <button
                  onClick={() => setTargetEditItem({ ...row })}
                  className={`w-full flex items-center justify-between gap-1 px-2 py-1.5 rounded border transition-colors ${
                    !String(row.target2026 ?? "").trim()
                      ? "border-yellow-400 bg-yellow-100/80 hover:bg-yellow-100 text-amber-900"
                      : "border-[#1A284F]/30 bg-[#1A284F]/5 hover:bg-[#1A284F]/10"
                  }`}
                >
                  <span className="text-[11px] font-bold truncate">{row.target2026 || "— Isi Target"}</span>
                  <Edit3 className="w-3 h-3 text-[#1A284F] shrink-0" />
                </button>
              : showMonthlyTargetDetails
              ? <KpiMonthlyTargetDrawer item={item} year={KPI_CYCLE_YEAR}>
                  <KpiTargetText value={item.target2026} />
                </KpiMonthlyTargetDrawer>
              : !String(item.target2026 ?? "").trim()
              ? <span className="inline-flex items-center px-2 py-0.5 rounded bg-yellow-100 text-amber-800 border border-yellow-300 text-[10px] font-bold">Belum diisi</span>
              : (item.colorIndicator || item.indicatorMode === "color" || isKnownKpiColorBandValue(item.target2026))
                ? <ColorValueBadge value={item.target2026} />
                : item.target2026}
          </td>
          {/* Polaritas */}
          <td className="border border-gray-200 py-3 px-2 text-center" style={{ minWidth: 96 }}>
            {isFullFieldEditing
              ? <select value={row.polaritas} onChange={(e) => setD({ polaritas: e.target.value as Polaritas })} className={ci}>
                  <option value="">— Polaritas —</option>
                  {tablePolaritasOpts.map((p) => <option key={p.value} value={p.value}>{p.label}</option>)}
                </select>
              : <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${item.polaritas === "Maximize" ? "bg-blue-50 text-blue-700" : item.polaritas === "Minimize" ? "bg-orange-50 text-orange-700" : "bg-emerald-50 text-emerald-700"}`}>
                  {item.polaritas}
                </span>}
          </td>
          {/* Detail Formula */}
          <td className="border border-gray-200 py-3 px-3 text-xs text-gray-600 whitespace-pre-line leading-relaxed" style={{ minWidth: 260 }}>
            {isFullFieldEditing
              ? <textarea rows={3} value={row.detailFormula} onChange={(e) => setD({ detailFormula: e.target.value })} className={ci} />
              : item.detailFormula}
          </td>
          {/* Keterangan */}
          <td className="border border-gray-200 py-3 px-3 text-xs text-gray-600 whitespace-pre-line leading-relaxed" style={{ minWidth: 180 }}>
            {isFullFieldEditing
              ? <textarea rows={3} value={row.keterangan ?? ""} onChange={(e) => setD({ keterangan: e.target.value })} className={ci} />
              : item.keterangan || "—"}
          </td>
          {/* Periode Tracking (otomatis dari Satuan / Periode) */}
          <td className="border border-gray-200 py-3 px-3 text-xs text-gray-600 text-center" style={{ minWidth: 120 }}>
            {isFullFieldEditing ? (
              <select
                value={normalizeTrackingPeriod(row.trackingPeriod, row.satuan)}
                onChange={(e) => {
                  const nextP = normalizeTrackingPeriod(e.target.value);
                  if (!isPeriodicTrackingType(nextP)) {
                    setD({ trackingPeriod: nextP, periodicTargetBlock: false, blockedMonths: [] });
                  } else {
                    setD({ trackingPeriod: nextP });
                  }
                }}
                className={ci + " text-center"}
              >
                {tableTrackingPeriodOpts.map((tp) => (
                  <option key={tp} value={tp}>{tp}</option>
                ))}
              </select>
            ) : (
              <div className="flex flex-col items-center gap-1">
                <span>{normalizeTrackingPeriod(item.trackingPeriod, item.satuan)}</span>
                {(() => {
                  const badgeText = formatBlockedMonthsBadgeText(item);
                  return badgeText ? (
                    <span className="inline-flex items-center px-1.5 py-0.5 rounded bg-rose-50 text-rose-700 border border-rose-200 text-[9px] font-semibold leading-tight" title={badgeText}>
                      {badgeText}
                    </span>
                  ) : null;
                })()}
              </div>
            )}
          </td>
          {/* CASCADING */}
          {!hideCascading && (
          <td className="border border-gray-200 py-3 px-2 text-center" style={{ minWidth: 100 }}>
            {isFullFieldEditing
              ? <select value={row.cascading ?? ""} onChange={(e) => setD({ cascading: e.target.value })} className={ci}>
                  <option value="">—</option>
                  <option value="FC">FC</option>
                  <option value="PC">PC</option>
                  <option value="CC">CC</option>
                </select>
              : item.cascading
                ? <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${item.cascading === "FC" ? "bg-indigo-50 text-indigo-700" : item.cascading === "PC" ? "bg-amber-50 text-amber-700" : "bg-teal-50 text-teal-700"}`}>
                    {item.cascading}
                  </span>
                : <span className="text-gray-300">—</span>}
          </td>
          )}
        </tr>
      );
    });

  return (
    <>
    <div ref={tableWrapRef} className="flex flex-col rounded-xl border border-gray-200 shadow-sm overflow-hidden bg-white">
      {(displayControls || toolbarExtra || toolbarRightExtra || (editable && onUpdateItem)) && (
        <div className="flex items-center justify-between gap-3 px-4 py-2 bg-gray-50 border-b border-gray-200 flex-wrap">
          <div className="flex items-center gap-2 flex-wrap">
            {editable && onUpdateItem ? (
              <>
                <button
                  type="button"
                  onClick={() => {
                    if (globalEdit) {
                      if (isGlobalDirty) setShowGlobalExitConfirm(true);
                      else discardGlobalEdit();
                    } else {
                      enterGlobalEdit();
                    }
                  }}
                  className={`flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full border transition-colors ${
                    globalEdit
                      ? "bg-[#1A284F] text-white border-[#1A284F] shadow-xs"
                      : "text-[#1A284F] bg-white hover:bg-[#1A284F]/10 border-[#1A284F]/25"
                  }`}
                  title="Klik untuk membuka/menutup edit seluruh baris, kolom, dan section sekaligus"
                >
                  <Edit3 className="w-3.5 h-3.5" /> Global Edit
                </button>
                {globalEdit && (
                  <div className="inline-flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => { commitGlobalEdit(); }}
                      className="px-3 py-1 rounded-full text-[11px] font-bold bg-emerald-600 text-white hover:bg-emerald-700 transition-colors"
                    >
                      Simpan Semua
                    </button>
                    <button
                      type="button"
                      onClick={discardGlobalEdit}
                      className="px-2.5 py-1 rounded-full text-[11px] font-semibold border border-gray-300 bg-white text-gray-600 hover:bg-gray-100 transition-colors"
                    >
                      Batal
                    </button>
                  </div>
                )}
              </>
            ) : isPreviewMode ? (
              <span className="flex items-center gap-1.5 text-xs font-semibold text-amber-700 bg-amber-50 border border-amber-200 px-2.5 py-1 rounded-full">
                <Eye className="w-3.5 h-3.5" /> Preview Mode
              </span>
            ) : (
              <span className="flex items-center gap-1.5 text-xs font-semibold text-gray-600 bg-gray-100 border border-gray-200 px-2.5 py-1 rounded-full">
                <Eye className="w-3.5 h-3.5" /> View Mode
              </span>
            )}
            {displayControls}
            {toolbarExtra}
          </div>
          {toolbarRightExtra && (
            <div className="flex items-center gap-2 flex-wrap ml-auto">
              {toolbarRightExtra}
            </div>
          )}
        </div>
      )}
    <DualScrollTableContainer className="border-0 rounded-none shadow-none bg-white">
      <table className="border-collapse text-xs" style={{ minWidth: `${W_NO + W_PERSP + W_KPI + 1840 + (editable ? W_AKSI : 0)}px` }}>
        <thead>
          <tr className="bg-[#1A284F] text-white">
            {headerDefs.map(({ label, style }) => (
              <th key={label} className="border border-[#1A284F]/30 py-3 px-3 text-left font-semibold" style={style}>{label}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {sections.map((sec, si) => {
            const isCorp = sections.some((s) => ["C","D","E","F"].includes(s)) && !items.some((i) => i.copiedFromId);
            const DEFAULT_PURE_SEC_NAMES: Record<string, string> = isCorp ? {
              A: "K3L Terintegrasi",
              B: "Finansial & Cost",
              C: "Produksi",
              D: "Be Employer of Choices",
              E: "Be Partner of Choices",
              F: "Regulatory Compliance",
            } : {
              A: "Objective KPI",
              B: "Functional KPI",
            };
            const bgColors = ["#1565C0","#1976D2","#1E88E5","#2196F3","#42A5F5","#64B5F6"];
            const bg = bgColors[si % bgColors.length];
            const firstSecItem = items.find((k) => k.section === sec);
            const pureSecName = sectionLabelOverrides[sec] ?? firstSecItem?.sectionLabel ?? DEFAULT_PURE_SEC_NAMES[sec] ?? `Section ${sec}`;
            const secBobotNum = resolveEffectiveSectionBobotNum(items, sec, isCorp);
            const secBobotStr = `${formatPctNum(secBobotNum)}%`;
            const otherSecTotal = calcAllSectionsBobotSum(items, isCorp, undefined, sec);
            const maxSecAllowed = Math.max(0, Math.round((100 - otherSecTotal) * 100) / 100);
            const currentSubSum = Math.round(calcSubSectionBobot(items, sec) * 100) / 100;
            const minSecAllowed = Math.ceil(currentSubSum - 1e-6);
            const secDropdownOpts = buildRemainingBobotOptions(
              minSecAllowed,
              maxSecAllowed,
              secBobotNum <= maxSecAllowed + 1e-6 ? secBobotStr : undefined,
              currentSubSum === 0,
            );
            const isEditingThisSection = editingSection === sec;
            const isSecHeaderLocked = (lockSectionADefault || directorSectionATargetOnly) && sec === "A";
            const commitRenameSectionLabel = () => {
              const nextName = editingSectionDraftName.trim();
              if (nextName) {
                setSectionLabelOverrides((p) => ({ ...p, [sec]: nextName }));
                onUpdateSectionMeta?.(sec, { sectionLabel: nextName });
              }
              setEditingSection(null);
            };
            return (
              <React.Fragment key={sec}>
                <tr>
                  <td colSpan={totalCols} className="p-0 border" style={{ background: bg, borderColor: bg }}>
                    <div
                      className="px-4 py-2 inline-flex items-center gap-2.5 flex-wrap"
                      style={{ position: "sticky", left: 0, zIndex: 15, background: bg }}
                    >
                      {editable && onRenameSection && !isSecHeaderLocked ? (
                        <select
                          value={sec}
                          onChange={(e) => onRenameSection(sec, e.target.value)}
                          title="Ubah urutan kode section (mis. Section C menjadi Section D)"
                          className="text-[11px] font-bold bg-white/20 text-white border border-white/30 rounded px-1.5 py-0.5 outline-none cursor-pointer"
                        >
                          {SECTION_LETTERS.slice(0, Math.max(10, sections.length + 2))
                            .filter((l) => !((lockSectionADefault || directorSectionATargetOnly) && l === "A"))
                            .map((l) => (
                            <option key={l} value={l} style={{ color: "#1A284F", background: "#fff" }}>{l}.</option>
                          ))}
                        </select>
                      ) : (
                        <span className="text-white text-xs font-bold uppercase tracking-wider">{sec}.</span>
                      )}

                      {editable && isEditingThisSection && !isSecHeaderLocked ? (
                        <span className="inline-flex items-center gap-1.5">
                          <input
                            autoFocus
                            value={editingSectionDraftName}
                            onChange={(e) => setEditingSectionDraftName(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === "Enter") commitRenameSectionLabel();
                              if (e.key === "Escape") setEditingSection(null);
                            }}
                            placeholder="Nama section…"
                            className="text-xs font-bold bg-white/20 text-white placeholder-white/60 border border-white/40 rounded px-2 py-0.5 outline-none min-w-[180px]"
                          />
                          <button
                            type="button"
                            onClick={commitRenameSectionLabel}
                            className="text-white text-[10px] font-bold px-2 py-0.5 rounded bg-white/25 hover:bg-white/35"
                          >
                            Simpan
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingSection(null)}
                            className="text-white/80 hover:text-white text-[10px] font-semibold px-1.5 py-0.5 rounded hover:bg-white/15"
                          >
                            Batal
                          </button>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5">
                          <span className="text-white text-xs font-bold uppercase tracking-wider">{pureSecName}</span>
                          {editable && !isSecHeaderLocked && (onUpdateSectionMeta || onUpdateItem) && (
                            <button
                              type="button"
                              onClick={() => {
                                setEditingSectionDraftName(pureSecName);
                                setEditingSection(sec);
                              }}
                              className="p-1 rounded hover:bg-white/20 text-white/80 hover:text-white transition-colors"
                              title="Rename nama section"
                            >
                              <Edit3 className="w-3 h-3" />
                            </button>
                          )}
                        </span>
                      )}

                      <span className="inline-flex items-center gap-1.5 text-white/90 text-[11px] font-semibold">
                        <span>— Bobot</span>
                        {editable && onUpdateSectionMeta && !isSecHeaderLocked ? (
                          <select
                            value={secBobotStr}
                            title={`Pilih bobot Section ${sec} (Min. isi Sub Section ${formatPctNum(currentSubSum)}% · Maks. sisa gabungan Section ${formatPctNum(maxSecAllowed)}%)`}
                            onChange={(e) => onUpdateSectionMeta(sec, { sectionBobot: e.target.value })}
                            className="text-[11px] font-bold bg-white/20 text-white border border-white/35 rounded px-1.5 py-0.5 outline-none cursor-pointer hover:bg-white/30"
                          >
                            {secDropdownOpts.map((opt) => (
                              <option key={opt} value={opt} style={{ color: "#1A284F", background: "#fff" }}>
                                {opt}
                              </option>
                            ))}
                          </select>
                        ) : (
                          <span className="font-bold text-white">{secBobotStr}</span>
                        )}
                        <span className="text-[10px] text-white/75 font-normal">
                          (Terisi {formatPctNum(currentSubSum)}%)
                        </span>
                        {isSecHeaderLocked && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white/15 text-white text-[10px] font-semibold">
                            <Lock className="w-2.5 h-2.5" /> Default RSUP Group
                          </span>
                        )}
                      </span>
                    </div>
                  </td>
                </tr>
                {renderRows(sec)}
              </React.Fragment>
            );
          })}
        </tbody>
      </table>
    </DualScrollTableContainer>
    </div>

    {targetEditItem && (
      <TargetEditMiniModal
        item={targetEditItem}
        onSave={(updates) => { setRowPatch(targetEditItem.id, updates); setTargetEditItem(null); }}
        onClose={() => setTargetEditItem(null)}
      />
    )}
    {deleteConfirmItem && (
      <DeleteKpiRowConfirmModal
        item={deleteConfirmItem}
        onCancel={() => setDeleteConfirmItem(null)}
        onConfirm={() => {
          onDelete?.(deleteConfirmItem.id);
          if (editingId === deleteConfirmItem.id) cancelEdit();
          setDeleteConfirmItem(null);
        }}
      />
    )}
    {showUnsavedRowPopup && draft && (
      <UnsavedRowEditPopup
        kpiNo={draft.no || "—"}
        onContinueEdit={() => {
          setShowUnsavedRowPopup(false);
          setPendingSwitchRow(null);
        }}
        onDiscard={() => {
          const nextTarget = pendingSwitchRow;
          cancelEdit();
          if (nextTarget) startEdit(nextTarget);
        }}
        onSave={() => {
          const nextTarget = pendingSwitchRow;
          const ok = saveEdit();
          setShowUnsavedRowPopup(false);
          setPendingSwitchRow(null);
          if (ok && nextTarget) startEdit(nextTarget);
        }}
      />
    )}
    {showGlobalExitConfirm && (
      <GlobalEditUnsavedModal
        onContinueEdit={() => setShowGlobalExitConfirm(false)}
        onDiscardAll={discardGlobalEdit}
        onSaveAll={() => { commitGlobalEdit(); }}
      />
    )}
    {bobotOverErrorPersonal && (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
        <div className="bg-white rounded-2xl shadow-2xl border border-red-200 w-full max-w-md mx-4 overflow-hidden">
          <div className="flex items-center gap-3 px-6 py-4 bg-red-50 border-b border-red-200">
            <div className="w-9 h-9 rounded-full bg-red-100 flex items-center justify-center shrink-0">
              <svg className="w-5 h-5 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
              </svg>
            </div>
            <div>
              <p className="font-bold text-red-800 text-sm">
                {bobotOverErrorPersonal.kind === "total" ? "Total Bobot Seluruh KPI Melebihi 100%" : "Total Bobot Melebihi Batas Section"}
              </p>
              <p className="text-red-600 text-xs mt-0.5">Revisi diperlukan sebelum menyimpan</p>
            </div>
          </div>
          <div className="px-6 py-5">
            <div className="bg-red-50 rounded-xl border border-red-100 px-4 py-3 mb-4">
              <p className="text-xs text-gray-600 mb-2">
                {bobotOverErrorPersonal.kind === "total" ? "Total bobot dari semua KPI di seluruh section" : <><strong>{bobotOverErrorPersonal.sectionLabel}</strong></>}
              </p>
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-500">Batas Bobot:</span>
                <span className="font-bold text-gray-800">{bobotOverErrorPersonal.sectionBobot}%</span>
              </div>
              <div className="flex items-center justify-between text-sm mt-1">
                <span className="text-red-600">Total Bobot KPI:</span>
                <span className="font-bold text-red-700">{bobotOverErrorPersonal.totalBobot}%</span>
              </div>
              <div className="flex items-center justify-between text-sm mt-1">
                <span className="text-red-600">Kelebihan:</span>
                <span className="font-bold text-red-700">+{(bobotOverErrorPersonal.totalBobot - bobotOverErrorPersonal.sectionBobot).toFixed(1)}%</span>
              </div>
            </div>
            <p className="text-xs text-gray-500 mb-5">
              {bobotOverErrorPersonal.kind === "total"
                ? "Total akumulasi bobot semua KPI tidak boleh melebihi 100%. Silakan sesuaikan nilai bobot KPI sebelum menyimpan."
                : "Total bobot semua KPI dalam satu section tidak boleh melebihi bobot section. Silakan sesuaikan nilai bobot KPI sebelum menyimpan."}
            </p>
            <div className="flex justify-end">
              <button onClick={() => setBobotOverErrorPersonal(null)} className="px-4 py-2 rounded-lg text-sm font-semibold bg-red-600 text-white hover:bg-red-700 transition-colors">
                Revisi Bobot
              </button>
            </div>
          </div>
        </div>
      </div>
    )}
    </>
  );
}

// ─── Edit KPI Cascade Modal ───────────────────────────────────────────────────


// ─── Corporate KPI Table (PDF column format) ─────────────────────────────────

export const CORP_SECTION_META: Record<string, { label: string; bobot: string; bg: string }> = {
  A: { label: "Kinerja K3L Terintegrasi (SMK3/HSE)", bobot: "15%", bg: "#1B5E20" },
  B: { label: "Finansial",                            bobot: "40%", bg: "#0D47A1" },
  C: { label: "Produksi",                             bobot: "30%", bg: "#4A148C" },
  D: { label: "Be Employer of Choices",               bobot: "9%",  bg: "#BF360C" },
  E: { label: "Be Partner of Choices",                bobot: "6%",  bg: "#006064" },
  F: { label: "Regulatory Compliance",                bobot: "0%",  bg: "#37474F" },
};


const CASCADING_CELL_BG: Record<string, string> = {
  FC: "#e0e7ff",
  PC: "#fef3c7",
  CC: "#ccfbf1",
};
const CASCADING_CELL_BORDER: Record<string, string> = {
  FC: "#a5b4fc",
  PC: "#fcd34d",
  CC: "#5eead4",
};
const CASCADING_CELL_COLOR: Record<string, string> = {
  FC: "#312e81",
  PC: "#78350f",
  CC: "#134e4a",
};


function CascadingTypePanel({
  type, roles, getValue, onToggle,
}: {
  type: "FC" | "PC" | "CC";
  roles: { key: string; label: string }[];
  getValue: (key: string) => string;
  onToggle: (key: string, checked: boolean) => void;
}) {
  const [search, setSearch] = React.useState("");
  const filtered = roles
    .filter((r) => r.label.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => sortAlphaId(a.label, b.label));
  return (
    <div className="flex flex-col gap-1 min-w-0">
      <input
        placeholder="Cari role..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="w-full text-[10px] border border-blue-300 rounded px-2 py-1 outline-none focus:border-[#1A284F] bg-white"
      />
      <div className="flex flex-col gap-0.5 max-h-28 overflow-y-auto pr-0.5">
        {filtered.map((r) => {
          const current = getValue(r.key);
          const checked = current === type;
          const elsewhere = !!current && current !== type;
          return (
            <label
              key={r.key}
              className={`flex items-center gap-1.5 cursor-pointer select-none ${elsewhere ? "opacity-40 cursor-not-allowed" : ""}`}
            >
              <input
                type="checkbox"
                checked={checked}
                disabled={elsewhere}
                onChange={(e) => onToggle(r.key, e.target.checked)}
                className="w-3 h-3 accent-[#1A284F] shrink-0"
              />
              <span className="text-[10px] text-gray-700 leading-tight truncate">{r.label}</span>
            </label>
          );
        })}
        {filtered.length === 0 && (
          <span className="text-[10px] text-gray-300 italic">Tidak ditemukan</span>
        )}
      </div>
    </div>
  );
}

export function CorporateKPITable({ items, onUpdateItem, onBatchUpdateItems, onDeleteItem, onAddClick, onSubmit, onExport, onDownloadTemplate, onImport, submitted = false, hideCascading = false, hideScope = false, companyGroup, kpiApproved = false, targetEditApproved = false, onEditTargetRequest, sectionCascadeMap, onSectionCascadeChange, parentSectionCascadeMap, editedSectionBobots, onSectionBobotChange, toolbarExtra, toolbarRightExtra, onRenameSection, onUpdateSectionMeta, canSubmitKpi, submitBlockReasons, displayControls, onOpenSubSectionModal, showMonthlyTargetDetails = true, targetYear = KPI_CYCLE_YEAR, onEditingChange }: {
  hideScope?: boolean;
  companyGroup?: string;
  toolbarExtra?: React.ReactNode;
  toolbarRightExtra?: React.ReactNode;
  onRenameSection?: (oldSec: string, newSec: string) => void;
  onUpdateSectionMeta?: (sec: string, patch: { sectionLabel?: string; sectionBobot?: string }) => void;
  canSubmitKpi?: boolean;
  submitBlockReasons?: string[];
  displayControls?: React.ReactNode;
  items: KPISetting[];
  onUpdateItem?: (id: string, updates: Partial<KPISetting>) => void;
  onBatchUpdateItems?: (nextItems: KPISetting[]) => void;
  onDeleteItem?: (id: string) => void;
  onAddClick?: () => void;
  onSubmit?: () => void;
  onExport?: () => void;
  onDownloadTemplate?: () => void;
  onImport?: (file: File) => void;
  submitted?: boolean;
  hideCascading?: boolean;
  kpiApproved?: boolean;
  targetEditApproved?: boolean;
  onEditTargetRequest?: () => void;
  sectionCascadeMap?: Record<string, string>;
  onSectionCascadeChange?: (sec: string, val: string) => void;
  parentSectionCascadeMap?: Record<string, string>;
  editedSectionBobots?: Record<string, string>;
  onSectionBobotChange?: (sec: string, val: string) => void;
  onOpenSubSectionModal?: (item: KPISetting, focusTargetAdjustment?: boolean) => void;
  showMonthlyTargetDetails?: boolean;
  targetYear?: string | number;
  onEditingChange?: (editing: boolean) => void;
}) {
  const master = useMasterKpi();
  const [editingRowId, setEditingRowId] = useState<string | null>(null);
  const [draft, setDraft] = useState<KPISetting | null>(null);
  const [corpDeleteItem, setCorpDeleteItem] = useState<KPISetting | null>(null);
  const [corpPendingSwitch, setCorpPendingSwitch] = useState<KPISetting | null>(null);
  const [corpUnsavedPopup, setCorpUnsavedPopup] = useState(false);
  const [corpGlobalEdit, setCorpGlobalEdit] = useState(false);
  const [corpGlobalDrafts, setCorpGlobalDrafts] = useState<Record<string, KPISetting>>({});
  const [corpGlobalExitConfirm, setCorpGlobalExitConfirm] = useState(false);
  const corpWrapRef = useRef<HTMLDivElement>(null);
  const [previewMode, setPreviewMode] = useState(false);
  const [bobotOverError, setBobotOverError] = useState<{ section: string; sectionLabel: string; sectionBobot: number; totalBobot: number; kind?: "section" | "total" } | null>(null);
  const [corpTargetEdit, setCorpTargetEdit] = useState<KPISetting | null>(null);
  // Local editable section names for CC cascade type (pak-anton view)
  const [editedSectionLabels, setEditedSectionLabels] = useState<Record<string, string>>({});
  const [renamingSecCode, setRenamingSecCode] = useState<string | null>(null);
  const [renamingSecDraft, setRenamingSecDraft] = useState<string>("");

  useEffect(() => {
    onEditingChange?.(Boolean(editingRowId || corpGlobalEdit || corpTargetEdit || renamingSecCode));
  }, [onEditingChange, editingRowId, corpGlobalEdit, corpTargetEdit, renamingSecCode]);

  const startEdit = (item: KPISetting) => { if (submitted || kpiApproved) return; setEditingRowId(item.id); setDraft({ ...item }); };
  const cancelEdit = () => { setEditingRowId(null); setDraft(null); setCorpPendingSwitch(null); setCorpUnsavedPopup(false); };
  const saveEdit = (): boolean => {
    if (draft) {
      const sec = draft.section;
      // Rule 6: total KPI bobot in section must not exceed section bobot
      const sectionBobot = resolveEffectiveSectionBobotNum(items, sec, true, editedSectionBobots);
      const sectionTotal = items
        .filter((i) => i.section === sec && i.id !== draft.id)
        .reduce((s, i) => s + parsePctNum(i.bobot), 0)
        + parsePctNum(draft.bobot);
      if (sectionTotal > sectionBobot + 1e-6) {
        const secMeta = CORP_SECTION_META[sec];
        setBobotOverError({
          section: sec,
          sectionLabel: items.find((i) => i.section === sec)?.sectionLabel || secMeta?.label || `Section ${sec}`,
          sectionBobot,
          totalBobot: sectionTotal,
          kind: "section",
        });
        return false;
      }
      // Rule 7: total of all KPI item bobots across all sections must not exceed 100%
      const allTotal = items
        .filter((i) => i.id !== draft.id)
        .reduce((s, i) => s + parsePctNum(i.bobot), 0)
        + parsePctNum(draft.bobot);
      if (allTotal > 100 + 1e-6) {
        setBobotOverError({
          section: sec,
          sectionLabel: "Semua Section",
          sectionBobot: 100,
          totalBobot: allTotal,
          kind: "total",
        });
        return false;
      }
      const cleaned = validateKpiRowStandard(draft, master).length === 0 ? { ...draft, _uploadedCheck: false } : draft;
      onUpdateItem?.(draft.id, cleaned);
    }
    setEditingRowId(null);
    setDraft(null);
    return true;
  };
  const setCorpRowPatch = (rowId: string, updates: Partial<KPISetting>) => {
    if (corpGlobalEdit) {
      setCorpGlobalDrafts((prev) => {
        const base = prev[rowId] ?? items.find((i) => i.id === rowId);
        if (!base) return prev;
        return { ...prev, [rowId]: { ...base, ...updates } };
      });
    } else {
      setDraft((d) => (d ? { ...d, ...updates } : d));
    }
  };

  const isCorpGlobalDirty = items.some((it) => isKpiDraftDirty(corpGlobalDrafts[it.id] ?? null, it));

  const enterCorpGlobalEdit = () => {
    if (submitted || kpiApproved || previewMode || !onUpdateItem) return;
    setEditingRowId(null);
    setDraft(null);
    const nextMap: Record<string, KPISetting> = {};
    items.forEach((it) => { nextMap[it.id] = { ...it }; });
    setCorpGlobalDrafts(nextMap);
    setCorpGlobalEdit(true);
  };

  const discardCorpGlobalEdit = () => {
    setCorpGlobalEdit(false);
    setCorpGlobalDrafts({});
    setCorpGlobalExitConfirm(false);
  };

  const commitCorpGlobalEdit = (): boolean => {
    const mergedList = items.map((it) => {
      const d = corpGlobalDrafts[it.id];
      if (!d) return it;
      return validateKpiRowStandard(d, master).length === 0 ? { ...d, _uploadedCheck: false } : d;
    });
    const uniqueSecs = Array.from(new Set(mergedList.map((i) => i.section)));
    for (const sec of uniqueSecs) {
      const secLim = resolveEffectiveSectionBobotNum(mergedList, sec, true, editedSectionBobots);
      const secSum = mergedList.filter((i) => i.section === sec).reduce((s, i) => s + parsePctNum(i.bobot), 0);
      if (secSum > secLim + 1e-6) {
        const secMeta = CORP_SECTION_META[sec];
        setBobotOverError({
          section: sec,
          sectionLabel: mergedList.find((i) => i.section === sec)?.sectionLabel || secMeta?.label || `Section ${sec}`,
          sectionBobot: secLim,
          totalBobot: secSum,
          kind: "section",
        });
        return false;
      }
    }
    const allSum = mergedList.reduce((s, i) => s + parsePctNum(i.bobot), 0);
    if (allSum > 100 + 1e-6) {
      setBobotOverError({
        section: uniqueSecs[0] ?? "A",
        sectionLabel: "Semua Section",
        sectionBobot: 100,
        totalBobot: allSum,
        kind: "total",
      });
      return false;
    }
    if (onBatchUpdateItems) {
      onBatchUpdateItems(mergedList);
    } else if (onUpdateItem) {
      mergedList.forEach((m) => onUpdateItem(m.id, m));
    }
    setCorpGlobalEdit(false);
    setCorpGlobalDrafts({});
    setCorpGlobalExitConfirm(false);
    toast.success("Perubahan Global Edit berhasil disimpan.");
    return true;
  };

  useEffect(() => {
    if ((submitted || kpiApproved || previewMode) && corpGlobalEdit) {
      setCorpGlobalEdit(false);
      setCorpGlobalDrafts({});
    }
  }, [submitted, kpiApproved, previewMode, corpGlobalEdit]);

  useEffect(() => {
    const onDocMouseDown = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;
      if (target.closest('[data-kpi-modal="true"]') || target.closest("[data-radix-popper-content-wrapper]")) return;
      if (corpTargetEdit || bobotOverError || corpDeleteItem || corpUnsavedPopup || corpGlobalExitConfirm) return;

      if (corpGlobalEdit) {
        if (corpWrapRef.current && !corpWrapRef.current.contains(target)) {
          if (isCorpGlobalDirty) {
            setCorpGlobalExitConfirm(true);
          } else {
            setCorpGlobalEdit(false);
            setCorpGlobalDrafts({});
          }
        }
        return;
      }

      if (editingRowId && draft) {
        const activeTr = target.closest('[data-kpi-editing-row="true"]');
        if (!activeTr) {
          const orig = items.find((i) => i.id === editingRowId);
          if (isKpiDraftDirty(draft, orig)) {
            setCorpUnsavedPopup(true);
          } else {
            setEditingRowId(null);
            setDraft(null);
          }
        }
      }
    };
    document.addEventListener("mousedown", onDocMouseDown);
    return () => document.removeEventListener("mousedown", onDocMouseDown);
  }, [corpGlobalEdit, isCorpGlobalDirty, editingRowId, draft, items, corpTargetEdit, bobotOverError, corpDeleteItem, corpUnsavedPopup, corpGlobalExitConfirm]);

  // FC/PC/CC editability rules applied to the row currently being edited
  const isRowFieldEditable = (r: KPISetting, field: string): boolean => {
    const ct = r._cascadeType;
    if (!ct) return true;           // custom row — all editable
    if (ct === "CC") return true;   // Contributing — fully editable
    if (field === "no") return true; // No column always editable for all cascade types
    if (ct === "PC") return field === "bobot" || field === "target2026";
    return false;                   // FC — all other data fields read-only
  };

  const activeCorpItems = corpGlobalEdit ? items.map((it) => corpGlobalDrafts[it.id] ?? it) : items;
  const sections = Array.from(new Set(items.map((k) => k.section))).sort();
  const corpPerspOpts = master.perspektif?.length ? master.perspektif : PERSPEKTIF_OPTIONS;
  const corpPolaritasOpts = master.polaritas?.length
    ? master.polaritas.map((v) => ({ value: v as Polaritas, label: v }))
    : POLARITAS_OPTIONS;
  const W_CORP_AKSI = 124;
  const W_CORP_CASC = 62;
  const W_CORP_NO = 80;
  const W_CORP_PERSP = 120;
  const W_CORP_KPI = 260;
  const COLS = [
    { label: "No",                w: W_CORP_NO    },
    { label: "Perspektif",        w: W_CORP_PERSP },
    { label: "KPI",               w: W_CORP_KPI   },
    { label: "Satuan",            w: 120 },
    { label: "Formula Setahun",   w: 110 },
    { label: "Scope",             w: 180 },
    { label: "Bobot",             w: 82  },
    { label: "Definisi",          w: 240 },
    { label: "Source",            w: 180 },
    { label: `Baseline ${Number(targetYear) - 1}`, w: 100 },
    { label: `Target ${targetYear}`, w: 100 },
    { label: "Polaritas",         w: 80  },
    { label: "Detail Formula",    w: 240 },
    { label: "Keterangan",        w: 180 },
    { label: "Periode Tracking",  w: 90  },
    { label: "FC",                w: 150 },
    { label: "PC",                w: 170 },
    { label: "CC",                w: 130 },
  ];
  // Role fields for legacy typed-key KPIs (CORPORATE_KPI static data)
  const LEGACY_CASC_ROLE_FIELDS: { key: keyof KPISetting; label: string }[] = [
    { key: "coo",             label: "COO"           },
    { key: "gmVgmIndustry",   label: "GM Industry"   },
    { key: "gmVgmPerkebunan", label: "GM Perkebunan" },
    { key: "gmAsd",           label: "GM ASD"        },
    { key: "gmRstm",          label: "GM RSTM"       },
    { key: "gmGhs",           label: "GM GHS"        },
  ];
  // Dynamic roles from master KPI cascading (for KPIs added via modal)
  const filteredScopesForTable = React.useMemo(
    () => getFilteredMasterScopesForGroup(companyGroup, master),
    [companyGroup, master],
  );
  const masterCascRoles = React.useMemo(
    () =>
      getFilteredMasterCascadingForGroup(companyGroup, master).map((c) => ({
        key: c.value,
        label: c.description || c.value,
      })),
    [companyGroup, master],
  );
  const allMasterCascRoleLabelMap = React.useMemo(() => {
    const m = new Map<string, string>();
    for (const c of master.cascading) {
      m.set(c.value, c.description || c.value);
    }
    return m;
  }, [master.cascading]);
  const hasCascadedRows = items.some(i => !!i._cascadeType);
  const cascadingWidth = COLS.slice(15).reduce((s, c) => s + c.w, 0) + 80;
  const showAksi = !previewMode && !kpiApproved && !submitted && Boolean(onUpdateItem || onDeleteItem);
  const visibleMainCols = hideScope ? COLS.slice(0, 15).filter((c) => c.label !== "Scope") : COLS.slice(0, 15);
  const showCascadeCol = hasCascadedRows && !previewMode;
  const aksiOffset = showAksi ? W_CORP_AKSI : 0;
  const leftOffsetBase = aksiOffset + (showCascadeCol ? W_CORP_CASC : 0);
  const totalWidth = COLS.reduce((s, c) => s + c.w, 0) + (showAksi ? W_CORP_AKSI : 0) - (hideCascading ? cascadingWidth : 0) - (hideScope ? 180 : 0) + (showCascadeCol ? W_CORP_CASC : 0);
  const totalCols = visibleMainCols.length
    + (showAksi ? 1 : 0)
    + (showCascadeCol ? 1 : 0)
    + (!previewMode && !hideCascading ? 3 : 0);
  const cellInput = "w-full text-[11px] border border-gray-200 rounded px-1.5 py-1 outline-none focus:border-[#1A284F] bg-white resize-none leading-relaxed";
  const computedSubmitEval = evaluateKpiSettingSubmitStatus(items, true, editedSectionBobots);
  const effectiveCanSubmit = canSubmitKpi ?? computedSubmitEval.canSubmit;
  const effectiveSubmitReasons = submitBlockReasons ?? computedSubmitEval.reasons;

  const getCorpMainHdrStyle = (label: string, w: number): React.CSSProperties => {
    if (label === "No") return { position: "sticky", left: leftOffsetBase, zIndex: 25, background: "#1A284F", minWidth: w, maxWidth: w };
    if (label === "Perspektif") return { position: "sticky", left: leftOffsetBase + W_CORP_NO, zIndex: 25, background: "#1A284F", minWidth: w, maxWidth: w };
    if (label === "KPI") return { position: "sticky", left: leftOffsetBase + W_CORP_NO + W_CORP_PERSP, zIndex: 25, background: "#1A284F", minWidth: w, maxWidth: w, boxShadow: "2px 0 5px -2px rgba(15,23,42,0.28)" };
    return { minWidth: w };
  };

  return (
    <>
    <div ref={corpWrapRef} className="flex flex-col rounded-xl border border-gray-200 shadow-sm overflow-hidden bg-white">
      {/* ── Toolbar ── */}
      <div className="flex items-center justify-between gap-3 px-4 py-2.5 bg-gray-50 border-b border-gray-200 flex-wrap">
        <div className="flex items-center gap-1.5 flex-wrap">
          {previewMode
            ? <span className="flex items-center gap-1.5 text-xs font-semibold text-amber-700 bg-amber-50 border border-amber-200 px-2.5 py-1 rounded-full">
                <Eye className="w-3.5 h-3.5" /> {hideCascading ? "Preview Mode" : "Preview Mode — CASCADING columns hidden"}
              </span>
            : (!kpiApproved && !submitted) && (
              onUpdateItem ? (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      if (corpGlobalEdit) {
                        if (isCorpGlobalDirty) setCorpGlobalExitConfirm(true);
                        else discardCorpGlobalEdit();
                      } else {
                        enterCorpGlobalEdit();
                      }
                    }}
                    className={`flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full border transition-colors ${
                      corpGlobalEdit
                        ? "bg-[#1A284F] text-white border-[#1A284F] shadow-xs"
                        : "text-[#1A284F] bg-white hover:bg-[#1A284F]/10 border-[#1A284F]/25"
                    }`}
                    title="Klik untuk membuka/menutup edit seluruh baris, kolom, dan section sekaligus"
                  >
                    <Edit3 className="w-3.5 h-3.5" /> Global Edit
                  </button>
                  {corpGlobalEdit && (
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => { commitCorpGlobalEdit(); }}
                        className="px-3 py-1 rounded-full text-[11px] font-bold bg-emerald-600 text-white hover:bg-emerald-700 transition-colors"
                      >
                        Simpan Semua
                      </button>
                      <button
                        type="button"
                        onClick={discardCorpGlobalEdit}
                        className="px-2.5 py-1 rounded-full text-[11px] font-semibold border border-gray-300 bg-white text-gray-600 hover:bg-gray-100 transition-colors"
                      >
                        Batal
                      </button>
                    </div>
                  )}
                </>
              ) : (
                <span className="flex items-center gap-1.5 text-xs font-semibold text-[#1A284F] bg-[#1A284F]/5 border border-[#1A284F]/15 px-2.5 py-1 rounded-full">
                  <Eye className="w-3.5 h-3.5" /> View Mode
                </span>
              )
            )}
          {displayControls}
          {toolbarExtra}
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          {!submitted && !kpiApproved && onAddClick && (
            <button onClick={onAddClick}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-blue-600 text-white border border-blue-600 hover:bg-blue-700 shadow-2xs transition-colors">
              <Plus className="w-3.5 h-3.5" /> Add KPI
            </button>
          )}
          {kpiApproved && !targetEditApproved && onEditTargetRequest && (
            <button
              onClick={onEditTargetRequest}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border bg-amber-50 text-amber-800 border-amber-300 hover:bg-amber-100 transition-colors whitespace-nowrap"
              title="Ajukan Edit [Target] Request">
              <FileEdit className="w-3.5 h-3.5 shrink-0" />
              <span>Edit [Target] Request</span>
            </button>
          )}
          {toolbarRightExtra}
          <button
            type="button"
            onClick={() => { setPreviewMode((p) => !p); if (!previewMode) { setEditingRowId(null); setDraft(null); } }}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
              previewMode
                ? "bg-slate-700 text-white border border-slate-700 hover:bg-slate-800 shadow-2xs"
                : "bg-amber-50 border border-amber-300 text-amber-700 hover:bg-amber-100"
            }`}>
            <Eye className="w-3.5 h-3.5" />
            {previewMode ? (submitted || kpiApproved ? "Back" : "Back to Edit") : "Preview"}
          </button>
          {!submitted && onSubmit && (
            <SubmitKpiGateButton
              canSubmit={effectiveCanSubmit}
              reasons={effectiveSubmitReasons}
              onConfirmSubmit={onSubmit}
              size="sm"
            />
          )}
          {onExport && <ExportImportButton onExport={onExport} onDownloadTemplate={onDownloadTemplate} onImport={onImport} size="sm" />}
        </div>
      </div>
    <DualScrollTableContainer className="border-0 rounded-none shadow-none bg-white">
      <table className="border-collapse text-xs" style={{ minWidth: totalWidth + "px" }}>
        <thead>
          <tr className="bg-[#1A284F] text-white">
            {showAksi && (
              <th rowSpan={2} className="border border-[#1A284F]/30 py-2.5 px-2 text-center font-semibold text-[11px] align-middle"
                style={{ position: "sticky", left: 0, zIndex: 26, background: "#1A284F", minWidth: W_CORP_AKSI, maxWidth: W_CORP_AKSI }}>Aksi</th>
            )}
            {showCascadeCol && (
              <th rowSpan={2} className="border border-[#1A284F]/30 py-2.5 px-1.5 text-center font-semibold text-[10px] align-middle"
                style={{ position: "sticky", left: aksiOffset, zIndex: 25, background: "#1A284F", minWidth: W_CORP_CASC, maxWidth: W_CORP_CASC }}>
                Cascade
              </th>
            )}
            {visibleMainCols.map(({ label, w }) => (
              <th key={label} rowSpan={2} className="border border-[#1A284F]/30 py-2.5 px-2 text-center font-semibold text-[11px] align-middle"
                style={getCorpMainHdrStyle(label, w)}>{label}</th>
            ))}
            {!previewMode && !hideCascading && (
              <th colSpan={3} className="border border-[#1A284F]/30 py-2 px-2 text-center font-semibold text-[11px]">
                CASCADING
              </th>
            )}
          </tr>
          <tr className="bg-[#243860] text-white">
            {!previewMode && !hideCascading && COLS.slice(15).map(({ label, w }) => (
              <th key={label} className="border border-[#1A284F]/30 py-2 px-1.5 text-center font-semibold text-[10px]"
                style={{ minWidth: w }}>{label}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {sections.map((sec) => {
            const staticMeta = CORP_SECTION_META[sec];
            const secRows = items.filter((k) => k.section === sec);
            // For KPIs added via the new modal, derive header from item fields
            const firstItem = secRows[0];
            const alphabet  = `${sec}.`;
            const secLabel  = editedSectionLabels[sec] ?? firstItem?.sectionLabel ?? staticMeta?.label ?? sec;
            const secBobotNum = resolveEffectiveSectionBobotNum(items, sec, true, editedSectionBobots);
            const bobot     = `${formatPctNum(secBobotNum)}%`;
            const canRename = Boolean(onRenameSection) && !previewMode && !submitted && !kpiApproved;
            const parentCasc = parentSectionCascadeMap?.[sec];
            const canEditSecName = !previewMode && !submitted && !kpiApproved && Boolean(onUpdateSectionMeta || onUpdateItem) && (!parentCasc || parentCasc === "CC");
            const canEditSecBobot = !previewMode && !submitted && !kpiApproved && Boolean(onUpdateSectionMeta || onSectionBobotChange) && parentCasc !== "FC";
            const otherSecTotal = calcAllSectionsBobotSum(items, true, editedSectionBobots, sec);
            const maxAllowedSecBobot = Math.max(0, Math.round((100 - otherSecTotal) * 100) / 100);
            const subSumInSec = Math.round(calcSubSectionBobot(items, sec) * 100) / 100;
            const minAllowedSecBobot = Math.ceil(subSumInSec - 1e-6);
            const corpSecDropdownOpts = buildRemainingBobotOptions(
              minAllowedSecBobot,
              maxAllowedSecBobot,
              secBobotNum <= maxAllowedSecBobot + 1e-6 ? bobot : undefined,
              subSumInSec === 0,
            );
            const customIdx = sections.filter(s => !CORP_SECTION_META[s]).indexOf(sec);
            const bg        = staticMeta ? staticMeta.bg : CUSTOM_SECTION_BG_PALETTE[customIdx % CUSTOM_SECTION_BG_PALETTE.length];
            const commitCorpSectionRename = () => {
              const nextLbl = renamingSecDraft.trim();
              if (nextLbl) {
                setEditedSectionLabels((p) => ({ ...p, [sec]: nextLbl }));
                onUpdateSectionMeta?.(sec, { sectionLabel: nextLbl });
              }
              setRenamingSecCode(null);
            };
            return (
              <React.Fragment key={sec}>
                <tr>
                  <td colSpan={totalCols} className="p-0 text-white text-[11px] font-bold uppercase tracking-wider border"
                    style={{ background: bg, borderColor: bg }}>
                    <div
                      className="py-2 px-4 inline-flex items-center gap-3 flex-wrap"
                      style={{ position: "sticky", left: 0, zIndex: 15, background: bg }}
                    >
                      <span className="inline-flex items-center gap-1.5">
                        {canRename ? (
                          <select
                            value={sec}
                            onChange={(e) => onRenameSection?.(sec, e.target.value)}
                            onClick={(e) => e.stopPropagation()}
                            title="Ubah urutan section (mis. Section C menjadi Section D)"
                            className="text-[11px] font-bold bg-white/20 text-white border border-white/30 rounded px-1.5 py-0.5 outline-none cursor-pointer"
                          >
                            {SECTION_LETTERS.slice(0, Math.max(10, sections.length + 2)).map((l) => <option key={l} value={l} style={{ color: "#1A284F", background: "#fff" }}>{l}.</option>)}
                          </select>
                        ) : (
                          <span>{alphabet}</span>
                        )}

                        {canEditSecName && renamingSecCode === sec ? (
                          <span className="inline-flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
                            <input
                              autoFocus
                              value={renamingSecDraft}
                              onChange={(e) => setRenamingSecDraft(e.target.value)}
                              onKeyDown={(e) => {
                                if (e.key === "Enter") commitCorpSectionRename();
                                if (e.key === "Escape") setRenamingSecCode(null);
                              }}
                              placeholder="Nama section…"
                              className="text-[11px] font-bold bg-white/20 text-white placeholder-white/60 border border-white/40 rounded px-2 py-0.5 outline-none min-w-[200px]"
                            />
                            <button
                              type="button"
                              onClick={commitCorpSectionRename}
                              className="text-white text-[10px] font-bold px-2 py-0.5 rounded bg-white/25 hover:bg-white/35 normal-case tracking-normal"
                            >
                              Simpan
                            </button>
                            <button
                              type="button"
                              onClick={() => setRenamingSecCode(null)}
                              className="text-white/80 hover:text-white text-[10px] font-semibold px-1.5 py-0.5 rounded hover:bg-white/15 normal-case tracking-normal"
                            >
                              Batal
                            </button>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5">
                            <span>{secLabel}</span>
                            {canEditSecName && (
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setRenamingSecDraft(secLabel);
                                  setRenamingSecCode(sec);
                                }}
                                title="Rename nama section"
                                className="p-1 rounded hover:bg-white/20 text-white/80 hover:text-white transition-colors"
                              >
                                <Edit3 className="w-3 h-3" />
                              </button>
                            )}
                          </span>
                        )}
                      </span>

                      {parentCasc === "FC" ? (
                        <span className="opacity-85 font-normal normal-case tracking-normal text-[11px] flex items-center gap-1">
                          — Bobot {bobot}
                          <Lock className="w-3 h-3 opacity-70" />
                        </span>
                      ) : canEditSecBobot ? (
                        <span className="font-normal normal-case tracking-normal text-[11px] inline-flex items-center gap-1.5 opacity-95">
                          <span>— Bobot</span>
                          <select
                            value={bobot}
                            title={`Pilih bobot Section ${sec} (Min. isi Sub Section ${formatPctNum(subSumInSec)}% · Maks. sisa gabungan Section ${formatPctNum(maxAllowedSecBobot)}%)`}
                            onChange={(e) => {
                              const val = e.target.value;
                              onSectionBobotChange?.(sec, val);
                              onUpdateSectionMeta?.(sec, { sectionBobot: val });
                            }}
                            onClick={(e) => e.stopPropagation()}
                            className="text-[11px] font-bold bg-white/20 text-white border border-white/35 rounded px-1.5 py-0.5 outline-none cursor-pointer hover:bg-white/30"
                          >
                            {corpSecDropdownOpts.map((o) => (
                              <option key={o} value={o} style={{ color: "#1A284F", background: "#fff" }}>{o}</option>
                            ))}
                          </select>
                          <span className="text-[10px] text-white/75">(Terisi {formatPctNum(subSumInSec)}%)</span>
                          {parentCasc && (
                            <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full" style={{ background: CASCADING_CELL_BG[parentCasc], color: CASCADING_CELL_COLOR[parentCasc], border: `1px solid ${CASCADING_CELL_BORDER[parentCasc]}` }}>
                              {parentCasc}
                            </span>
                          )}
                        </span>
                      ) : (
                        <span className="opacity-85 font-normal normal-case tracking-normal text-[11px]">— Bobot {bobot}</span>
                      )}

                      {/* Section-level cascade selector (corporate tab only, not in preview) */}
                      {!previewMode && !hideCascading && sectionCascadeMap !== undefined && (
                        <span className="font-normal normal-case tracking-normal text-[11px] inline-flex items-center gap-1.5 opacity-90">
                          <span className="text-white/70">Cascade:</span>
                          <select
                            value={sectionCascadeMap?.[sec] ?? "FC"}
                            onChange={(e) => onSectionCascadeChange?.(sec, e.target.value)}
                            disabled={submitted || kpiApproved}
                            className="text-[10px] font-bold rounded border px-1.5 py-0.5 outline-none cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
                            style={{
                              background: CASCADING_CELL_BG[sectionCascadeMap?.[sec] ?? "FC"] ?? "#f9fafb",
                              borderColor: CASCADING_CELL_BORDER[sectionCascadeMap?.[sec] ?? "FC"] ?? "#d1d5db",
                              color: CASCADING_CELL_COLOR[sectionCascadeMap?.[sec] ?? "FC"] ?? "#6b7280",
                            }}
                            onClick={(e) => e.stopPropagation()}
                          >
                            <option value="" style={{ color: "#6b7280", background: "#f9fafb" }}>— No Cascade</option>
                            <option value="FC" style={{ color: "#312e81", background: "#e0e7ff" }}>FC — Full Cascading</option>
                            <option value="PC" style={{ color: "#78350f", background: "#fef3c7" }}>PC — Partial Cascading</option>
                            <option value="CC" style={{ color: "#134e4a", background: "#ccfbf1" }}>CC — Contributing Cascading</option>
                          </select>
                        </span>
                      )}
                    </div>
                  </td>
                </tr>
                {secRows.map((item, idx) => {
                  const isEditing = corpGlobalEdit || editingRowId === item.id;
                  const row = corpGlobalEdit ? (corpGlobalDrafts[item.id] ?? item) : (editingRowId === item.id && draft ? draft : item);
                  const corpDupNoIds = findDuplicateKpiNoIds(activeCorpItems);
                  const isCorpDuplicateNo = corpDupNoIds.has(item.id);
                  const corpDupIds = findDuplicateKpiTitleIds(activeCorpItems);
                  const isCorpDuplicateKpi = corpDupIds.has(item.id);
                  const formatIssues = validateKpiRowStandard(row, master);
                  const hasFormatIssue = formatIssues.length > 0;
                  const hasCorpRedAlert = hasFormatIssue || isCorpDuplicateKpi || isCorpDuplicateNo;
                  const rowBg = idx % 2 === 0 ? "bg-white" : "bg-slate-50/70";
                  const stickyBg = hasCorpRedAlert ? "#fff1f2" : isEditing ? "#f0f7ff" : idx % 2 === 0 ? "#ffffff" : "#f8fafc";
                  const ct = item._cascadeType;
                  const otherSubUsed = calcSubSectionBobot(activeCorpItems, sec, item.id);
                  const maxAllowedRowSubBobot = Math.max(0, Math.round((secBobotNum - otherSubUsed) * 100) / 100);
                  const curCorpBobotNum = parsePctNum(row.bobot);
                  const isCorpBobotOverflow = curCorpBobotNum > maxAllowedRowSubBobot + 1e-6;
                  const corpRowSubBobotOpts = buildRemainingBobotOptions(
                    secBobotNum === 0 ? 0 : 1,
                    maxAllowedRowSubBobot,
                    row.bobot,
                    true,
                  );
                  const canQuickEditBobot = showAksi && Boolean(onUpdateItem) && (!ct || ct === "PC" || ct === "CC");
                  const corpSecIdx = sections.indexOf(sec);
                  const corpCanMoveUp = idx > 0 || corpSecIdx > 0;
                  const corpCanMoveDown = idx < secRows.length - 1 || corpSecIdx < sections.length - 1;
                  const setDraftField = (updates: Partial<KPISetting>) => setCorpRowPatch(item.id, updates);
                  const isFieldEditable = (field: string) => isRowFieldEditable(row, field);
                  const CASCADE_BADGE: Record<string, { label: string; cls: string }> = {
                    FC: { label: "FC", cls: "bg-indigo-100 text-indigo-800 border border-indigo-300" },
                    PC: { label: "PC", cls: "bg-amber-100 text-amber-800 border border-amber-300" },
                    CC: { label: "CC", cls: "bg-teal-100 text-teal-800 border border-teal-300" },
                  };
                  return (
                    <tr
                      key={item.id}
                      data-kpi-editing-row={!corpGlobalEdit && editingRowId === item.id ? "true" : undefined}
                      className={`border-t border-gray-100 ${
                        hasCorpRedAlert || isCorpBobotOverflow
                          ? "bg-rose-50/80 ring-1 ring-inset ring-rose-300/70"
                          : isEditing
                          ? "ring-1 ring-inset ring-[#1A284F]/20 bg-blue-50/10"
                          : `${rowBg} hover:bg-blue-50/20`
                      } transition-colors`}
                    >
                      {/* Aksi — Paling Kiri */}
                      {showAksi && (
                        <td
                          className="border border-gray-200 py-2 px-1.5 text-center"
                          style={{ position: "sticky", left: 0, zIndex: 13, background: stickyBg, minWidth: W_CORP_AKSI, maxWidth: W_CORP_AKSI }}
                        >
                          {corpGlobalEdit ? (
                            <div className="flex items-center justify-center">
                              {(!ct || ct === "CC") && onDeleteItem && (
                                <button type="button" onClick={() => setCorpDeleteItem(item)} title="Hapus KPI"
                                  className="p-1.5 rounded-lg hover:bg-rose-100 text-rose-500 hover:text-rose-700 transition-colors">
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              )}
                            </div>
                          ) : editingRowId === item.id ? (
                            <div className="flex flex-col gap-1 items-center">
                              <button type="button" onClick={() => { void saveEdit(); }} className="w-full px-2 py-1 rounded text-[10px] font-bold bg-[#1A284F] text-white hover:bg-[#131d3b] transition-colors">Save</button>
                              <button type="button" onClick={cancelEdit} className="w-full px-2 py-1 rounded text-[10px] font-semibold border border-gray-200 bg-white text-gray-500 hover:bg-gray-50 transition-colors">Cancel</button>
                            </div>
                          ) : (
                            <div className="flex items-center justify-center gap-0.5">
                              {onBatchUpdateItems && (
                                <>
                                  <button
                                    type="button"
                                    disabled={!corpCanMoveUp}
                                    onClick={() => onBatchUpdateItems(moveKpiItemAcrossSections(items, item.id, "up"))}
                                    className="p-1 rounded hover:bg-slate-100 text-slate-600 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                                    title="Pindah ke atas (dapat berpindah antar Section)"
                                  >
                                    <ArrowUp className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    type="button"
                                    disabled={!corpCanMoveDown}
                                    onClick={() => onBatchUpdateItems(moveKpiItemAcrossSections(items, item.id, "down"))}
                                    className="p-1 rounded hover:bg-slate-100 text-slate-600 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                                    title="Pindah ke bawah (dapat berpindah antar Section)"
                                  >
                                    <ArrowDown className="w-3.5 h-3.5" />
                                  </button>
                                </>
                              )}
                              {onUpdateItem && (
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    if (onOpenSubSectionModal && !ct) {
                                      onOpenSubSectionModal(item, Boolean(item.needsUploadTargetAdjustment));
                                      return;
                                    }
                                    if (editingRowId && editingRowId !== item.id && draft) {
                                      const orig = items.find((i) => i.id === editingRowId);
                                      if (isKpiDraftDirty(draft, orig)) {
                                        setCorpPendingSwitch(item);
                                        setCorpUnsavedPopup(true);
                                      } else {
                                        startEdit(item);
                                      }
                                    } else {
                                      startEdit(item);
                                    }
                                  }}
                                  title={ct === "FC" ? "Edit Cascading (FC — data fields read-only)" : ct ? "Edit Cascading" : "Edit Baris"}
                                  className="p-1.5 rounded-lg hover:bg-[#1A284F]/10 text-[#1A284F] transition-colors">
                                  <Edit3 className="w-3.5 h-3.5" />
                                </button>
                              )}
                              {(!ct || ct === "CC") && onDeleteItem && (
                                <button type="button" onClick={() => setCorpDeleteItem(item)} title="Hapus KPI"
                                  className="p-1.5 rounded-lg hover:bg-red-50 text-red-400 hover:text-red-600 transition-colors">
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              )}
                            </div>
                          )}
                        </td>
                      )}
                      {/* Cascade badge column */}
                      {showCascadeCol && (
                        <td className="border border-gray-200 py-2 px-1 text-center"
                          style={{ position: "sticky", left: aksiOffset, zIndex: 12, background: stickyBg, minWidth: W_CORP_CASC, maxWidth: W_CORP_CASC }}>
                          {ct ? (
                            <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded-full ${CASCADE_BADGE[ct]?.cls}`}>
                              {CASCADE_BADGE[ct]?.label}
                            </span>
                          ) : (
                            <span className="text-[9px] text-gray-300">—</span>
                          )}
                        </td>
                      )}
                      {/* No */}
                      <td className={`border py-2 px-1.5 text-center ${isCorpDuplicateNo ? "border-rose-300 bg-rose-50/95" : "border-gray-200"}`}
                        style={{ position: "sticky", left: leftOffsetBase, zIndex: 12, background: isCorpDuplicateNo ? "#ffe4e6" : stickyBg, minWidth: W_CORP_NO, maxWidth: W_CORP_NO }}>
                        {isEditing && isFieldEditable("no")
                          ? <input value={row.no} onChange={(e) => setDraftField({ no: e.target.value })} className={cellInput + " text-center font-bold text-gray-600"} />
                          : <span className={`font-bold text-[11px] ${isCorpDuplicateNo ? "text-rose-800" : "text-gray-500"}`}>{row.no}</span>}
                        {isCorpDuplicateNo && (
                          <div className="mt-1 px-1 py-0.5 rounded bg-rose-100/95 border border-rose-300 text-[9px] text-rose-800 font-semibold leading-tight">
                            No KPI sama, pastikan tidak ada No KPI yang sama
                          </div>
                        )}
                      </td>
                      {/* Perspektif */}
                      <td className="border border-gray-200 py-2 px-2"
                        style={{ position: "sticky", left: leftOffsetBase + W_CORP_NO, zIndex: 12, background: stickyBg, minWidth: W_CORP_PERSP, maxWidth: W_CORP_PERSP }}>
                        {isEditing && isFieldEditable("perspektif")
                          ? <select value={row.perspektif} onChange={(e) => setDraftField({ perspektif: e.target.value })} className={cellInput}>
                              <option value="">— Perspektif —</option>
                              {corpPerspOpts.map((p) => <option key={p}>{p}</option>)}
                            </select>
                          : <span className={`text-[11px] font-semibold ${PERSP_COLOR[row.perspektif] ?? "text-gray-700"}`}>{row.perspektif}</span>}
                      </td>
                      {/* KPI */}
                      <td className={`border py-2 px-2 ${isCorpDuplicateKpi ? "border-rose-300 bg-rose-50/95" : row.needsUploadTargetAdjustment ? "border-amber-200 bg-amber-50/45" : "border-gray-200"}`}
                        style={{ position: "sticky", left: leftOffsetBase + W_CORP_NO + W_CORP_PERSP, zIndex: 12, background: isCorpDuplicateKpi ? "#ffe4e6" : row.needsUploadTargetAdjustment ? "#fefce8" : stickyBg, minWidth: W_CORP_KPI, maxWidth: W_CORP_KPI, boxShadow: "2px 0 5px -2px rgba(15,23,42,0.12)" }}>
                        {isEditing && isFieldEditable("kpi")
                          ? <textarea rows={3} value={row.kpi} onChange={(e) => setDraftField({ kpi: e.target.value })} className={cellInput} />
                          : <p className="text-[11px] font-medium text-gray-800 leading-relaxed">{row.kpi}</p>}
                        {Boolean(row.hasKpiSub && row.kpiSubs && row.kpiSubs.length > 0) && (
                          <div className="mt-1.5 flex flex-col items-start gap-1">
                            {row.kpiSubs!.map((sub, sIdx) => (
                              <span
                                key={sub.id || sIdx}
                                className={`inline-flex items-center px-1.5 py-0.5 rounded border text-[10px] font-semibold ${SUB_KPI_SOFT_TAG_CLASSES[sIdx % SUB_KPI_SOFT_TAG_CLASSES.length]}`}
                              >
                                {formatSubKpiNumberedTag(sub, sIdx)}
                              </span>
                            ))}
                          </div>
                        )}
                        {row.needsUploadTargetAdjustment && (
                          <div className="mt-1.5 px-2 py-1 rounded-md bg-amber-50/80 border border-amber-200 text-[10px] text-amber-800 font-semibold leading-snug">
                            Wajib penyesuaian target bulanan — klik ikon Edit di kolom Target
                          </div>
                        )}
                        {isCorpDuplicateKpi && (
                          <div className="mt-1.5 px-2 py-1 rounded-md bg-rose-100/90 border border-rose-300 text-[10px] text-rose-800 font-semibold leading-snug">
                            judul KPI sama, pastikan tidak ada judul KPI yang sama
                          </div>
                        )}
                        {hasFormatIssue && (
                          <div className="mt-1.5 px-2 py-1 rounded-md bg-rose-100/80 border border-rose-200 text-[10px] text-rose-700 font-medium leading-snug">
                            Format belum sesuai: {formatIssues.join(" · ")}
                          </div>
                        )}
                      </td>
                      {/* Satuan */}
                      <td className="border border-gray-200 py-2 px-1.5">
                        {isEditing && isFieldEditable("satuan")
                          ? (() => {
                              const sep = row.satuan.indexOf("/");
                              const unit = sep >= 0 ? row.satuan.slice(0, sep).trim() : row.satuan.trim();
                              const periode = (sep >= 0 ? row.satuan.slice(sep + 1).trim() : "") || "Bulan";
                              const combine = (u: string, p: string) => setDraftField({ satuan: u && p ? `${u}/${p}` : u });
                              return (
                                <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-1">
                                  <select value={unit} onChange={(e) => combine(e.target.value, periode)} className={cellInput}>
                                    <option value="">— Satuan —</option>
                                    {sortSatuanUnitOptions(master.satuan.length ? master.satuan : SATUAN_UNIT_OPTIONS).map((s) => <option key={s} value={s}>{s}</option>)}
                                  </select>
                                  <span className="text-[11px] font-bold text-slate-500">/</span>
                                  <select value={periode} onChange={(e) => combine(unit, e.target.value)} className={cellInput}>
                                    {sortSatuanPeriodeOptions(SATUAN_PERIODE_OPTIONS).map((p) => <option key={p} value={p}>{p}</option>)}
                                  </select>
                                </div>
                              );
                            })()
                          : <span className="text-[11px] text-gray-600">{row.satuan || "—"}</span>}
                      </td>
                      {/* Formula */}
                      <td className="border border-gray-200 py-2 px-1.5 text-center">
                        {isEditing && isFieldEditable("formula")
                          ? <select value={row.formula} onChange={(e) => setDraftField({ formula: e.target.value })} className={cellInput}>
                              <option value="">— Formula —</option>
                              {FORMULA_OPTIONS.map((f) => <option key={f}>{f}</option>)}
                            </select>
                          : <span className="text-[11px] text-gray-600">{row.formula || "—"}</span>}
                      </td>
                      {/* Scope */}
                      {!hideScope && (
                      <td className="border border-gray-200 py-2 px-1.5">
                        {isEditing && isFieldEditable("scope")
                          ? <ScopeCheckboxField
                              hideLabel
                              options={filteredScopesForTable}
                              value={row.scope ? row.scope.split(", ").filter(Boolean) : []}
                              onChange={(vals) => setDraftField({ scope: vals.join(", ") })}
                            />
                          : <span className="text-[11px] text-gray-500 italic">{row.scope || "—"}</span>}
                      </td>
                      )}
                      {/* Bobot */}
                      <td className={`border py-2 px-1.5 text-center ${isCorpBobotOverflow ? "border-rose-400 bg-rose-50/95" : "border-gray-200"}`}>
                        {isEditing && isFieldEditable("bobot")
                          ? <select value={row.bobot} onChange={(e) => setDraftField({ bobot: e.target.value })} className={`${cellInput} text-center font-bold ${isCorpBobotOverflow ? "border-rose-500 bg-rose-50 text-rose-700" : "text-[#1A284F]"}`}>
                              {corpRowSubBobotOpts.map((b) => <option key={b} value={b}>{b}</option>)}
                            </select>
                          : canQuickEditBobot
                          ? <select
                              value={row.bobot}
                              title={`Pilih bobot Sub Section (Maks. sisa Section ${sec}: ${formatPctNum(maxAllowedRowSubBobot)}%)`}
                              onChange={(e) => onUpdateItem?.(item.id, { bobot: e.target.value })}
                              className={`px-2 py-0.5 rounded-full text-[10px] font-bold outline-none cursor-pointer transition-colors ${
                                isCorpBobotOverflow
                                  ? "bg-rose-600 text-white ring-2 ring-rose-200 hover:bg-rose-700"
                                  : "bg-[#1A284F] text-white hover:bg-[#243869]"
                              }`}
                            >
                              {corpRowSubBobotOpts.map((b) => (
                                <option key={b} value={b} style={{ background: "#ffffff", color: "#1A284F" }}>{b}</option>
                              ))}
                            </select>
                          : <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${isCorpBobotOverflow ? "bg-rose-600 text-white" : "bg-[#1A284F] text-white"}`}>{row.bobot}</span>}
                        {isCorpBobotOverflow && (
                          <div className="mt-1 px-1 py-0.5 rounded bg-rose-100 border border-rose-300 text-[9px] font-bold text-rose-800 leading-tight">
                            Melebihi Section {sec} (Sisa maks {formatPctNum(maxAllowedRowSubBobot)}%)
                          </div>
                        )}
                      </td>
                      {/* Definisi */}
                      <td className="border border-gray-200 py-2 px-1.5">
                        {isEditing && isFieldEditable("definisi")
                          ? <textarea rows={3} value={row.definisi} onChange={(e) => setDraftField({ definisi: e.target.value })} className={cellInput} />
                          : <span className="text-[11px] text-gray-600 leading-relaxed">{row.definisi || "—"}</span>}
                      </td>
                      {/* Source */}
                      <td className="border border-gray-200 py-2 px-1.5">
                        {isEditing && isFieldEditable("source")
                          ? <input value={row.source} onChange={(e) => setDraftField({ source: e.target.value })} className={cellInput} />
                          : <span className="text-[11px] text-gray-500">{row.source || "—"}</span>}
                      </td>
                      {/* Baseline 2025 */}
                      <td className="border border-gray-200 py-2 px-1.5 text-center">
                        {isEditing && isFieldEditable("baseline2025")
                          ? (row.colorIndicator || row.indicatorMode === "color")
                            ? (
                              <select
                                value={normalizeKpiColorBandValue(row.baseline2025)}
                                onChange={(e) => setDraftField({ baseline2025: e.target.value })}
                                className={cellInput + " text-center font-semibold"}
                              >
                                <option value="">— Warna —</option>
                                {BASELINE_COLOR_OPTIONS.map((o) => (
                                  <option key={o.value} value={o.value}>{o.label}</option>
                                ))}
                              </select>
                            )
                            : <input value={row.baseline2025} onChange={(e) => setDraftField({ baseline2025: e.target.value })} className={cellInput + " text-center"} />
                          : (row.colorIndicator || row.indicatorMode === "color" || isKnownKpiColorBandValue(row.baseline2025))
                            ? <ColorValueBadge value={row.baseline2025} isBaseline />
                            : <span className="text-[11px] text-gray-700 font-medium">{row.baseline2025 || "—"}</span>}
                      </td>
                      {/* Target 2026 — button opens TargetEditMiniModal when editing */}
                      <td className={`border py-2 px-1.5 text-center ${row.needsUploadTargetAdjustment ? "border-amber-200 bg-amber-50/50" : "border-gray-200"}`}>
                        {row.needsUploadTargetAdjustment && !submitted && !kpiApproved && onOpenSubSectionModal ? (
                          <button
                            type="button"
                            onClick={() => onOpenSubSectionModal(item, true)}
                            title={`Sesuaikan Target Bulanan (Referensi Excel: ${row.uploadedExcelTargetRef || row.target2026 || "—"})`}
                            className="inline-flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-lg border-2 border-yellow-400 bg-yellow-100 hover:bg-yellow-200 text-amber-950 font-bold text-[11px] shadow-2xs transition-colors cursor-pointer"
                          >
                            <Edit3 className="w-3.5 h-3.5 text-amber-800 shrink-0" />
                          </button>
                        ) : isEditing && isFieldEditable("target2026")
                          ? (
                            <div className="flex items-center gap-1">
                              {(row.colorIndicator || row.indicatorMode === "color") ? (
                                <select
                                  value={normalizeKpiColorBandValue(row.target2026)}
                                  onChange={(e) => setDraftField({ target2026: e.target.value, tableTargetRef: e.target.value })}
                                  className={cellInput + " text-center font-semibold flex-1 min-w-[74px]"}
                                >
                                  <option value="">— Warna —</option>
                                  {KPI_COLOR_BAND_OPTIONS.map((o) => (
                                    <option key={o.value} value={o.value}>{o.label}</option>
                                  ))}
                                </select>
                              ) : (
                                <input
                                  value={row.target2026}
                                  onChange={(e) => setDraftField({ target2026: e.target.value, tableTargetRef: e.target.value })}
                                  placeholder="Target"
                                  className={cellInput + " text-center font-bold text-[#1A284F] flex-1 min-w-[68px]"}
                                />
                              )}
                              <button
                                type="button"
                                onClick={() => setCorpTargetEdit({ ...row, tableTargetRef: row.tableTargetRef || row.target2026 })}
                                title="Atur Monthly Target (dengan referensi Target kolom ini)"
                                className="p-1.5 rounded border border-[#1A284F]/30 bg-[#1A284F]/5 hover:bg-[#1A284F]/15 text-[#1A284F] transition-colors shrink-0 cursor-pointer"
                              >
                                <Edit3 className="w-3 h-3" />
                              </button>
                            </div>
                          )
                          : showMonthlyTargetDetails
                            ? <KpiMonthlyTargetDrawer item={row} year={targetYear}>
                                <span className="text-[11px] font-bold"><KpiTargetText value={row.target2026} /></span>
                              </KpiMonthlyTargetDrawer>
                          : (row.colorIndicator || row.indicatorMode === "color" || isKnownKpiColorBandValue(row.target2026))
                            ? <ColorValueBadge value={row.target2026} />
                            : <span className="text-[11px] font-bold text-[#1A284F]">{row.target2026 || "—"}</span>}
                      </td>
                      {/* Polaritas */}
                      <td className="border border-gray-200 py-2 px-1.5 text-center">
                        {isEditing && isFieldEditable("polaritas")
                          ? <select value={row.polaritas} onChange={(e) => setDraftField({ polaritas: e.target.value as Polaritas })} className={cellInput}>
                              <option value="">— Polaritas —</option>
                              {corpPolaritasOpts.map((p) => <option key={p.value} value={p.value}>{p.label}</option>)}
                            </select>
                          : <span className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold ${
                              row.polaritas === "Maximize" ? "bg-blue-50 text-blue-700"
                              : row.polaritas === "Minimize" ? "bg-orange-50 text-orange-700"
                              : "bg-emerald-50 text-emerald-700"
                            }`}>{row.polaritas}</span>}
                      </td>
                      {/* Detail Formula */}
                      <td className="border border-gray-200 py-2 px-1.5">
                        {isEditing && isFieldEditable("detailFormula")
                          ? <textarea rows={3} value={row.detailFormula} onChange={(e) => setDraftField({ detailFormula: e.target.value })} className={cellInput} />
                          : <span className="text-[11px] text-gray-600 leading-relaxed">{row.detailFormula || "—"}</span>}
                      </td>
                      {/* Keterangan */}
                      <td className="border border-gray-200 py-2 px-1.5">
                        {isEditing && isFieldEditable("keterangan")
                          ? <textarea rows={3} value={row.keterangan ?? ""} onChange={(e) => setDraftField({ keterangan: e.target.value })} className={cellInput} />
                          : <span className="text-[11px] text-gray-600 whitespace-pre-line leading-relaxed">{row.keterangan || "—"}</span>}
                      </td>
                      {/* Tracking Period */}
                      <td className="border border-gray-200 py-2 px-1.5 text-center">
                        {isEditing && isFieldEditable("trackingPeriod")
                          ? <select
                              value={normalizeTrackingPeriod(row.trackingPeriod, row.satuan)}
                              onChange={(e) => {
                                const nextP = normalizeTrackingPeriod(e.target.value);
                                if (!isPeriodicTrackingType(nextP)) {
                                  setDraftField({ trackingPeriod: nextP, periodicTargetBlock: false, blockedMonths: [] });
                                } else {
                                  setDraftField({ trackingPeriod: nextP });
                                }
                              }}
                              className={cellInput + " text-center"}
                            >
                              <option value="">— Period —</option>
                              {(master.trackingPeriod.length ? master.trackingPeriod : TRACKING_PERIOD_OPTIONS).map((t) => <option key={t}>{t}</option>)}
                            </select>
                          : (
                            <div className="flex flex-col items-center gap-1">
                              <span className="text-[11px] text-gray-500">{normalizeTrackingPeriod(row.trackingPeriod, row.satuan) || "—"}</span>
                              {(() => {
                                const badgeText = formatBlockedMonthsBadgeText(row);
                                return badgeText ? (
                                  <span className="inline-flex items-center px-1.5 py-0.5 rounded bg-rose-50 text-rose-700 border border-rose-200 text-[9px] font-semibold leading-tight" title={badgeText}>
                                    {badgeText}
                                  </span>
                                ) : null;
                              })()}
                            </div>
                          )}
                      </td>
                      {/* Cascading columns — inverted: sub-columns = type (FC/PC/CC), cells = role names */}
                      {!previewMode && !hideCascading && (() => {
                        const rawCmap = row.cascadingMap ?? {};
                        const hasCascMapEntries = Object.values(rawCmap).some((v) => Boolean(v));
                        const editRoleMap = new Map<string, { key: string; label: string }>();
                        for (const r of masterCascRoles) {
                          editRoleMap.set(r.key, r);
                        }
                        for (const [k, v] of Object.entries(rawCmap)) {
                          if (v && !editRoleMap.has(k)) {
                            editRoleMap.set(k, { key: k, label: allMasterCascRoleLabelMap.get(k) || k });
                          }
                        }
                        const editableRoles = Array.from(editRoleMap.values()).sort((a, b) => sortAlphaId(a.label, b.label));
                        const getRoleValue = (key: string) => rawCmap[key] ?? "";
                        return isEditing ? (
                          // Edit mode: one cell per type (FC/PC/CC) with search + checkbox list
                          <>
                            {(["FC", "PC", "CC"] as const).map((type) => (
                              <td key={type} className="border border-gray-200 py-2 px-1.5 align-top bg-blue-50/20" style={{ minWidth: 130 }}>
                                <CascadingTypePanel
                                  type={type}
                                  roles={editableRoles}
                                  getValue={getRoleValue}
                                  onToggle={(key, checked) => {
                                    const newVal = checked ? type : "";
                                    setDraftField({ cascadingMap: { ...rawCmap, [key]: newVal } });
                                  }}
                                />
                              </td>
                            ))}
                          </>
                        ) : (
                          // Read mode: one cell per cascading type, roles as comma-separated text
                          <>
                            {(["FC", "PC", "CC"] as const).map((type) => {
                              const roleLabels = hasCascMapEntries
                                ? Object.entries(rawCmap)
                                    .filter(([, v]) => v === type)
                                    .map(([k]) => allMasterCascRoleLabelMap.get(k) || k)
                                    .sort(sortAlphaId)
                                : LEGACY_CASC_ROLE_FIELDS
                                    .filter((rf) => (((row as unknown as Record<string, unknown>)[rf.key] as string) ?? "") === type)
                                    .map((rf) => rf.label);
                              const typeCls = type === "FC"
                                ? "text-[#1A284F]"
                                : type === "PC"
                                ? "text-amber-800"
                                : "text-teal-800";
                              return (
                                <td key={type} className="border border-gray-200 py-2 px-2">
                                  {roleLabels.length > 0 ? (
                                    <span className={`text-[10px] font-medium leading-snug ${typeCls}`}>
                                      {roleLabels.join(", ")}
                                    </span>
                                  ) : (
                                    <span className="text-gray-300 text-[10px]">—</span>
                                  )}
                                </td>
                              );
                            })}
                          </>
                        );
                      })()}
                    </tr>
                  );
                })}
              </React.Fragment>
            );
          })}
        </tbody>
      </table>
    </DualScrollTableContainer>
    </div>

    {/* Target Edit Mini Modal — opens from Target 2026 cell in edit mode */}
    {corpTargetEdit && (
      <TargetEditMiniModal
        item={corpTargetEdit}
        isBusinessTable
        onSave={(updates) => { setCorpRowPatch(corpTargetEdit.id, updates); setCorpTargetEdit(null); }}
        onClose={() => setCorpTargetEdit(null)}
      />
    )}
    {corpDeleteItem && (
      <DeleteKpiRowConfirmModal
        item={corpDeleteItem}
        onCancel={() => setCorpDeleteItem(null)}
        onConfirm={() => {
          onDeleteItem?.(corpDeleteItem.id);
          if (editingRowId === corpDeleteItem.id) cancelEdit();
          setCorpDeleteItem(null);
        }}
      />
    )}
    {corpUnsavedPopup && draft && (
      <UnsavedRowEditPopup
        kpiNo={draft.no || "—"}
        onContinueEdit={() => {
          setCorpUnsavedPopup(false);
          setCorpPendingSwitch(null);
        }}
        onDiscard={() => {
          const nextTarget = corpPendingSwitch;
          cancelEdit();
          if (nextTarget) startEdit(nextTarget);
        }}
        onSave={() => {
          const nextTarget = corpPendingSwitch;
          const ok = saveEdit();
          setCorpUnsavedPopup(false);
          setCorpPendingSwitch(null);
          if (ok && nextTarget) startEdit(nextTarget);
        }}
      />
    )}
    {corpGlobalExitConfirm && (
      <GlobalEditUnsavedModal
        onContinueEdit={() => setCorpGlobalExitConfirm(false)}
        onDiscardAll={discardCorpGlobalEdit}
        onSaveAll={() => { commitCorpGlobalEdit(); }}
      />
    )}

    {/* Bobot Over-Limit Popup */}
    {bobotOverError && (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
        <div className="bg-white rounded-2xl shadow-2xl border border-red-200 w-full max-w-md mx-4 overflow-hidden">
          <div className="flex items-center gap-3 px-6 py-4 bg-red-50 border-b border-red-200">
            <div className="w-9 h-9 rounded-full bg-red-100 flex items-center justify-center shrink-0">
              <svg className="w-5 h-5 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
              </svg>
            </div>
            <div>
              <p className="font-bold text-red-800 text-sm">
                {bobotOverError.kind === "total" ? "Total Bobot Seluruh KPI Melebihi 100%" : "Total Bobot Melebihi Batas Section"}
              </p>
              <p className="text-red-600 text-xs mt-0.5">Revisi diperlukan sebelum menyimpan</p>
            </div>
          </div>
          <div className="px-6 py-5">
            <div className="bg-red-50 rounded-xl border border-red-100 px-4 py-3 mb-4">
              {bobotOverError.kind === "total" ? (
                <p className="text-xs text-gray-600 mb-2">Total bobot dari <strong>semua KPI</strong> di seluruh section</p>
              ) : (
                <p className="text-xs text-gray-600 mb-2">
                  Section <strong>{bobotOverError.section}. {bobotOverError.sectionLabel}</strong>
                </p>
              )}
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-500">{bobotOverError.kind === "total" ? "Batas Total Bobot:" : "Batas Bobot Section:"}</span>
                <span className="font-bold text-gray-800">{bobotOverError.sectionBobot}%</span>
              </div>
              <div className="flex items-center justify-between text-sm mt-1">
                <span className="text-red-600">Total Bobot KPI:</span>
                <span className="font-bold text-red-700">{bobotOverError.totalBobot}%</span>
              </div>
              <div className="flex items-center justify-between text-sm mt-1">
                <span className="text-red-600">Kelebihan:</span>
                <span className="font-bold text-red-700">+{(bobotOverError.totalBobot - bobotOverError.sectionBobot).toFixed(1)}%</span>
              </div>
            </div>
            <p className="text-xs text-gray-500 mb-5">
              {bobotOverError.kind === "total"
                ? "Total akumulasi bobot semua KPI tidak boleh melebihi 100%. Silakan sesuaikan nilai bobot KPI sebelum menyimpan."
                : "Total bobot semua KPI dalam satu section tidak boleh melebihi bobot section. Silakan sesuaikan nilai bobot KPI sebelum menyimpan."}
            </p>
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setBobotOverError(null)}
                className="px-4 py-2 rounded-lg text-sm font-semibold bg-red-600 text-white hover:bg-red-700 transition-colors"
              >
                Revisi Bobot
              </button>
            </div>
          </div>
        </div>
      </div>
    )}
    </>
  );
}

// ─── Supervisor unit config ───────────────────────────────────────────────────


// ─── Division KPI Section (cascaded from Business) ────────────────────────────

interface DivisionRow extends KPISetting {
  cascadingType: "FC" | "PC" | "CC" | "CUSTOM";
}


type TabStatus = "idle" | "pending" | "approved" | "pending-target";


// ─── KPI Section per tab ──────────────────────────────────────────────────────

function readStoredPersonalKpiItems(employeeId: string): KPISetting[] | null {
  try {
    const candidates = buildEmployeeIdMatchSet(employeeId);
    candidates.add(normalizeEmployeeId(employeeId));
    const raw = safeGetLocalRaw("pa_kpi_setting_by_emp_v2");
    const map = raw ? (JSON.parse(raw) as Record<string, KPISetting[]>) : {};
    for (const k of candidates) {
      if (k && Object.prototype.hasOwnProperty.call(map, k) && Array.isArray(map[k]) && map[k].length > 0) {
        return map[k];
      }
    }
    const lowerSet = new Set(Array.from(candidates).map((c) => c.toLowerCase()));
    for (const [k, v] of Object.entries(map)) {
      if (lowerSet.has(k.toLowerCase()) && Array.isArray(v) && v.length > 0) {
        return v;
      }
    }
    const slice = readEmployeeKpiSettingSlice<KPISetting>(employeeId);
    if (slice && Array.isArray(slice.items) && slice.items.length > 0) {
      return slice.items;
    }
  } catch {
    // ignore
  }
  return null;
}

function readStoredBusinessKpiItems(scopeKey: string): KPISetting[] | null {
  const synced = resolveSyncedBusinessKpiItems<KPISetting>(scopeKey, {
    group: CORPORATE_KPI,
    unit: CORPORATE_KPI,
    personal: PERSONAL_KPI,
  });
  return Array.isArray(synced) ? synced : null;
}

export function derivePeriodeTrackingFromSatuan(satuan?: string, fallback?: string): string {
  return normalizeTrackingPeriod(fallback, satuan);
}

const SECTION_LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");

/** Nama section sebuah baris KPI (label tersimpan pada item → metadata statis KPI Group → kode). */
export function resolveKpiSectionLabel(item?: Pick<KPISetting, "section" | "sectionLabel">): string {
  if (!item) return "";
  return item.sectionLabel || CORP_SECTION_META[item.section]?.label || `Section ${item.section}`;
}

/**
 * Menyalin baris KPI sumber (KPI (Group) / KPI (Unit)) ke format tujuan:
 * - Section: memakai section tujuan dengan nama sama, atau kode asli bila belum dipakai, atau huruf berikutnya.
 * - Kolom yang tidak ada di format tujuan dikosongkan (mis. kolom Cascading untuk KPI (Personal)).
 */
/** Nama section untuk tabel KPI (Personal): label item → default Objective/Functional → kode. */
export function resolvePersonalSectionLabel(item?: Pick<KPISetting, "section" | "sectionLabel">): string {
  if (!item) return "";
  const def = PERSONAL_SECTION_OPTIONS.find((o) => o.value === item.section)?.label.replace(/^[A-Z]+\s*—\s*/, "");
  return item.sectionLabel || def || `Section ${item.section}`;
}

export function mapCopiedKpiRows(source: KPISetting[], target: KPISetting[], toPersonal: boolean): KPISetting[] {
  const targetLabel = (t: KPISetting) => (toPersonal ? resolvePersonalSectionLabel(t) : resolveKpiSectionLabel(t));
  const usedCodes = new Set(target.map((t) => t.section));
  const codeByKey = new Map<string, string>();
  const takeCode = (src: KPISetting): string => {
    const label = resolveKpiSectionLabel(src);
    const key = `${src.section}__${label}`;
    const cached = codeByKey.get(key);
    if (cached) return cached;
    const sameLabel = target.find((t) => targetLabel(t).trim().toLowerCase() === label.trim().toLowerCase());
    let code = sameLabel?.section;
    if (!code) {
      code = !usedCodes.has(src.section) ? src.section : SECTION_LETTERS.find((l) => !usedCodes.has(l)) ?? src.section;
    }
    usedCodes.add(code);
    codeByKey.set(key, code);
    return code;
  };
  const maxNo = target.reduce((m, t) => Math.max(m, parseInt(String(t.no), 10) || 0), 0);
  const stamp = Date.now();
  return source.map((src, idx) => {
    const code = takeCode(src);
    const base: KPISetting = {
      id: `copy-${stamp}-${idx}`,
      no: String(maxNo + idx + 1),
      section: code,
      sectionAlphabet: `${code}.`,
      sectionLabel: resolveKpiSectionLabel(src),
      sectionBobot: src.sectionBobot || CORP_SECTION_META[src.section]?.bobot || "",
      perspektif: src.perspektif ?? "",
      kpi: src.kpi ?? "",
      satuan: src.satuan ?? "",
      formula: src.formula ?? "",
      bobot: src.bobot ?? "",
      definisi: src.definisi ?? "",
      source: src.source ?? "",
      baseline2025: src.baseline2025 ?? "",
      target2026: src.target2026 ?? "",
      polaritas: src.polaritas ?? "Maximize",
      detailFormula: src.detailFormula ?? "",
      keterangan: src.keterangan ?? "",
      monthlyTargets: src.monthlyTargets ? { ...src.monthlyTargets } : {},
      colorIndicator: src.colorIndicator ?? false,
      indicatorMode: src.indicatorMode ?? "numeric",
      ratioPositiveLabel: src.ratioPositiveLabel,
      ratioNegativeLabel: src.ratioNegativeLabel,
      scope: "",
      trackingPeriod: src.trackingPeriod ?? "",
      periodicTargetBlock: src.periodicTargetBlock,
      blockedMonths: Array.isArray(src.blockedMonths) ? normalizeBlockedMonths(src.blockedMonths) : undefined,
      copiedFromId: src.id,
    };
    if (toPersonal) return base;
    return { ...base, coo: "", gmVgmIndustry: "", gmVgmPerkebunan: "", gmAsd: "", gmRstm: "", gmGhs: "", cascadingMap: {} };
  });
}

/** Ubah urutan section (mis. C → D). Bila kode tujuan sudah dipakai, kedua section ditukar. */
export function renameKpiSection(items: KPISetting[], oldSec: string, newSec: string, personal = false): KPISetting[] {
  if (!newSec || oldSec === newSec) return items;
  const personalBobot = (sec: string) => PERSONAL_SECTION_OPTIONS.find((o) => o.value === sec)?.bobot ?? "";
  const pin = (i: KPISetting): KPISetting => ({
    ...i,
    sectionLabel: personal ? resolvePersonalSectionLabel(i) : resolveKpiSectionLabel(i),
    sectionBobot: i.sectionBobot || (personal ? personalBobot(i.section) : CORP_SECTION_META[i.section]?.bobot) || "",
  });
  return items.map((i) => {
    if (i.section === oldSec) return { ...pin(i), section: newSec, sectionAlphabet: `${newSec}.` };
    if (i.section === newSec) return { ...pin(i), section: oldSec, sectionAlphabet: `${oldSec}.` };
    return i;
  });
}

/** Sumber copy KPI (Group) / KPI (Unit) berdasarkan profil pemilik KPI (data tersimpan di backend, fallback format Master KPI). */
function buildKpiCopySources(owner: ManagedUser, explicitCompanyOrGroup?: string): { group: KpiCopySource; unit: KpiCopySource } {
  const fmt = () => loadMasterKpiFormats<KPISetting>({ group: CORPORATE_KPI, unit: CORPORATE_KPI, personal: PERSONAL_KPI });
  const targetUnit = explicitCompanyOrGroup || owner.company;
  const grpName = getGroupNameForUnit(targetUnit);
  return {
    group: {
      label: "KPI (Group)",
      load: () => readStoredBusinessKpiItems(`corporate-${grpName}`) ?? (grpName === "RSUP Group" ? fmt().group : []),
    },
    unit: {
      label: "KPI (Unit)",
      load: () => readStoredBusinessKpiItems(`unit-${targetUnit}`) ?? (usesDemoSampleData(owner) && targetUnit === "PT RSUP (Industry)" ? fmt().unit : []),
    },
  };
}

function readStoredBusinessKpiStatus(scopeKey: string): KpiBusinessStatusRecord & {
  submitted: boolean;
  approved: boolean;
} {
  const entry = loadKpiBusinessStatus("setting", scopeKey);
  return {
    ...entry,
    submitted: Boolean(entry?.submitted),
    approved: Boolean(entry?.approved),
  };
}

interface KpiCopySource {
  /** Label tag & sumber, mis. "KPI (Group)" atau "KPI (Unit)" */
  label: string;
  load: () => KPISetting[];
}

function KPISection({ initialItems, isPersonal, isCorporate, hideCascading, divisionApproved = true, useValidateTerms = false, onTabStatusChange, onItemsChange, sectionCascadeMap, onSectionCascadeChange, parentSectionCascadeMap, editedSectionBobots, onSectionBobotChange, ownerUser, businessScopeKey, delegationAccess, actorName, workspaceLabel, copySource }: {
  copySource?: KpiCopySource;
  initialItems: KPISetting[]; isPersonal: boolean; isCorporate?: boolean; hideCascading?: boolean; divisionApproved?: boolean; useValidateTerms?: boolean;
  onTabStatusChange?: (s: TabStatus) => void;
  onItemsChange?: (items: KPISetting[]) => void;
  sectionCascadeMap?: Record<string, string>;
  onSectionCascadeChange?: (sec: string, val: string) => void;
  parentSectionCascadeMap?: Record<string, string>;
  editedSectionBobots?: Record<string, string>;
  onSectionBobotChange?: (sec: string, val: string) => void;
  ownerUser?: ManagedUser;
  businessScopeKey?: string;
  delegationAccess?: DelegationAccess;
  actorName?: string;
  workspaceLabel?: string;
}) {
  const effectiveOwner = ownerUser ?? getActiveUser();
  const { isHeaderCollapsed } = useSelectedAppraisalYear();
  const actorUser = getActiveUser();
  const isDelegated = normalizeEmployeeId(effectiveOwner.employeeId) !== normalizeEmployeeId(actorUser.employeeId);
  const actorLabel = isDelegated ? `${actorName || actorUser.name} | atas nama ${effectiveOwner.name}` : (actorName || actorUser.name);

  const canCreate = !delegationAccess || Boolean(delegationAccess.create);
  const canEdit = !delegationAccess || Boolean(delegationAccess.edit);
  const canDelete = !delegationAccess || Boolean(delegationAccess.delete);
  const canSubmit = canCreate || canEdit;
  const isViewOnly = Boolean(delegationAccess && !canCreate && !canEdit && !canDelete);
  const effectiveScopeKey = businessScopeKey || (isCorporate ? `corporate-${getGroupNameForUnit(effectiveOwner.company)}` : "");
  const resolvedKpiCompanyGroup = React.useMemo(() => {
    if (isCorporate && effectiveScopeKey) {
      const parsed = parseKpiBusinessSettingScopeKey(effectiveScopeKey);
      return resolveMasterGroupNameForUnit(parsed.scopeName || effectiveOwner.company);
    }
    return resolveMasterGroupNameForUnit(effectiveOwner.company);
  }, [isCorporate, effectiveScopeKey, effectiveOwner.company]);
  const masterForSection = useMasterKpi();
  // Pin owner & scope key pada saat mount agar perpindahan akun login tidak pernah menyimpan draft user lama ke user baru
  const pinnedOwnerRef = useRef<ManagedUser>(effectiveOwner);
  const pinnedScopeKeyRef = useRef<string>(effectiveScopeKey);
  useEffect(() => {
    pinnedOwnerRef.current = effectiveOwner;
    pinnedScopeKeyRef.current = effectiveScopeKey;
  }, [effectiveOwner.employeeId, effectiveScopeKey]);

  const readAttachmentsForCurrentScope = () => {
    try {
      const raw = safeGetLocalRaw("pa_kpi_attachments_v1");
      const map = raw ? (JSON.parse(raw) as Record<string, Array<{ id: string; name: string; size: number; mimeType?: string; url: string; uploadedAt: string }>>) : {};
      const key = isCorporate ? effectiveScopeKey : normalizeEmployeeId(effectiveOwner.employeeId);
      const direct = map[key] ?? (!isCorporate ? map[effectiveOwner.employeeId] : undefined);
      return Array.isArray(direct) ? direct : [];
    } catch {
      return [];
    }
  };
  const [kpiAttachments, setKpiAttachments] = useState<Array<{ id: string; name: string; size: number; mimeType?: string; url: string; uploadedAt: string }>>(
    () => readAttachmentsForCurrentScope(),
  );
  const [previewKpiAtt, setPreviewKpiAtt] = useState<{ id: string; name: string; size: number; mimeType?: string; url: string; uploadedAt: string } | null>(null);
  const [embeddedKpiPdfId, setEmbeddedKpiPdfId] = useState<string | null>(null);
  const [attachTipOpen, setAttachTipOpen] = useState(false);
  const [uploadingAttachment, setUploadingAttachment] = useState(false);
  const kpiAttachInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setKpiAttachments(readAttachmentsForCurrentScope());
    if (!isCorporate && effectiveOwner.employeeId) {
      let cancelled = false;
      void fetchKpiAttachmentsForEmployee(effectiveOwner.employeeId)
        .then((remote) => {
          if (!cancelled && remote.length > 0) {
            setKpiAttachments(remote);
          }
        })
        .catch(() => {});
      return () => {
        cancelled = true;
      };
    }
    return undefined;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isCorporate, effectiveScopeKey, effectiveOwner.employeeId]);

  const handleUploadKpiAttachments = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const validFiles: File[] = [];
    let rejectedInvalid = false;
    for (const f of Array.from(files)) {
      const ext = (f.name.split(".").pop() || "").toLowerCase();
      const mime = (f.type || "").toLowerCase();
      const allowed =
        ext === "pdf" ||
        ext === "xlsx" ||
        ext === "xls" ||
        mime === "application/pdf" ||
        mime === "application/vnd.ms-excel" ||
        mime === "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";
      if (allowed) {
        validFiles.push(f);
      } else {
        rejectedInvalid = true;
      }
    }
    if (rejectedInvalid) {
      toast.error("Format file Lampiran KPI hanya diperbolehkan Excel (.xlsx, .xls) atau PDF (.pdf).");
    }
    if (validFiles.length === 0) return;

    const MAX_TOTAL_KPI_ATTACH_BYTES = 10 * 1024 * 1024;
    const existingTotalBytes = kpiAttachments.reduce((sum, item) => sum + (Number(item.size) || 0), 0);
    const incomingBytes = validFiles.reduce((sum, item) => sum + (Number(item.size) || 0), 0);
    if (existingTotalBytes + incomingBytes > MAX_TOTAL_KPI_ATTACH_BYTES) {
      toast.error("Total ukuran Lampiran KPI melebihi batas maksimal 10 MB.");
      return;
    }

    setUploadingAttachment(true);
    const key = isCorporate ? effectiveScopeKey : normalizeEmployeeId(effectiveOwner.employeeId);
    const added: Array<{ id: string; name: string; size: number; mimeType?: string; url: string; uploadedAt: string }> = [];
    for (const f of validFiles) {
      let url = "";
      let uploadedId = "";
      let uploadedMime =
        f.type ||
        (/\.pdf$/i.test(f.name)
          ? "application/pdf"
          : /\.xlsx$/i.test(f.name)
          ? "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
          : "application/vnd.ms-excel");
      try {
        const up = await uploadEvidenceFileToSupabase(f, {
          employeeId: effectiveOwner.employeeId,
          employeeName: effectiveOwner.name,
          companyUnit: effectiveOwner.company,
          division: effectiveOwner.division || "-",
          department: effectiveOwner.department || "-",
          position: effectiveOwner.position || "-",
          moduleType: "Lampiran KPI Setting",
          period: "2026",
          month: "All",
        });
        url = up?.url || "";
        uploadedId = up?.id || "";
        uploadedMime = up?.mimeType || uploadedMime;
      } catch {
        url = "";
      }
      if (!url) {
        url = await new Promise<string>((resolve) => {
          const reader = new FileReader();
          reader.onload = () => resolve(typeof reader.result === "string" ? reader.result : "");
          reader.onerror = () => resolve("");
          reader.readAsDataURL(f);
        });
      }
      added.push({
        id: uploadedId || `att-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        name: f.name,
        size: f.size,
        mimeType: uploadedMime || undefined,
        url,
        uploadedAt: formatTodayDDMMYYYY(),
      });
    }
    setKpiAttachments((prev) => {
      const next = [...prev, ...added];
      try {
        const raw = safeGetLocalRaw("pa_kpi_attachments_v1");
        const map = raw ? (JSON.parse(raw) as Record<string, typeof next>) : {};
        map[key] = next;
        safeSetLocalJson("pa_kpi_attachments_v1", map);
      } catch {
        // ignore
      }
      // Simpan metadata ringan di pa_kv_state (URL Storage tetap utuh; Data URL besar sudah tersimpan di pa_evidence_files)
      const kvLight = next.map((item) =>
        item.url && item.url.startsWith("data:") && item.url.length > 150_000
          ? { ...item, url: "" }
          : item,
      );
      void mergeKvMapRecord("pa_kpi_attachments_v1", key, kvLight);
      return next;
    });
    setUploadingAttachment(false);
    toast.success(`${added.length} file lampiran KPI berhasil diunggah.`);
  };

  const handleRemoveKpiAttachment = (attId: string) => {
    const key = isCorporate ? effectiveScopeKey : normalizeEmployeeId(effectiveOwner.employeeId);
    void deleteUploadedEvidenceById(attId);
    setEmbeddedKpiPdfId((prev) => (prev === attId ? null : prev));
    setKpiAttachments((prev) => {
      const next = prev.filter((a) => a.id !== attId);
      try {
        const raw = safeGetLocalRaw("pa_kpi_attachments_v1");
        const map = raw ? (JSON.parse(raw) as Record<string, typeof next>) : {};
        map[key] = next;
        safeSetLocalJson("pa_kpi_attachments_v1", map);
      } catch {
        // ignore
      }
      void mergeKvMapRecord("pa_kpi_attachments_v1", key, next);
      return next;
    });
  };


  const [view, setView]               = useState<PageView>(() => (isViewOnly ? "preview" : "input"));
  const isRsupPersonalWorkspace = !isCorporate && isRsupGroupCompanyUnit(effectiveOwner.company);
  const canActorEditRsupSectionA =
    isRsupPersonalWorkspace && canEditOrTrackRsupSectionA(effectiveOwner, actorUser, "setting");
  const maskConfidentialNetProfit =
    isRsupPersonalWorkspace && !canViewerSeeConfidentialNetProfit(actorUser, "setting");

  const [items, setItems_]            = useState<KPISetting[]>(() => {
    if (isCorporate) {
      return readStoredBusinessKpiItems(effectiveScopeKey) ?? initialItems;
    }
    if (isRsupGroupCompanyUnit(effectiveOwner.company)) {
      const stored = readStoredPersonalKpiItems(effectiveOwner.employeeId);
      return enforceRsupPersonalSectionA(stored ?? initialItems, effectiveOwner, PERSONAL_KPI);
    }
    if (
      (effectiveOwner.role === "BOD" || isDirectorRoleOrGrouping(effectiveOwner)) &&
      safeGetLocalRaw("pa_bod_personal_kpi_cleared_v1") !== "true"
    ) {
      return [];
    }
    return readStoredPersonalKpiItems(effectiveOwner.employeeId) ?? initialItems;
  });

  const persistKpiItemsToBackend = (
    nextItems: KPISetting[],
    statusLabel: string,
    ownerOverride?: ManagedUser,
    scopeKeyOverride?: string,
  ) => {
    const targetOwner = ownerOverride ?? pinnedOwnerRef.current;
    const targetScopeKey = scopeKeyOverride ?? pinnedScopeKeyRef.current;
    if (isCorporate) {
      // Sinkronisasi dua arah ke Master KPI Business + tabel pa_kpi_business + pencatatan History Update
      syncBidirectionalBusinessKpiScope<KPISetting>({
        scopeKey: targetScopeKey,
        nextItems,
        fallbackFormats: {
          group: CORPORATE_KPI,
          unit: CORPORATE_KPI,
          personal: PERSONAL_KPI,
        },
        actorId: actorUser.employeeId,
        actorLabel,
        source: "KPI Setting",
        explicitStatus: statusLabel === "Submitted" ? "Submitted" : undefined,
      });
    } else {
      const normId = normalizeEmployeeId(targetOwner.employeeId);
      saveEmployeeKpiSettingSlice(targetOwner.employeeId, nextItems);
      try {
        const raw = safeGetLocalRaw("pa_kpi_setting_by_emp_v2");
        const map = raw ? (JSON.parse(raw) as Record<string, KPISetting[]>) : {};
        map[normId] = nextItems;
        safeSetLocalJson("pa_kpi_setting_by_emp_v2", map);
      } catch {
        // ignore
      }
      void mergeKvMapRecord("pa_kpi_setting_by_emp_v2", normId, nextItems);
      void syncToSupabase({
        kind: "kpi-setting",
        docKey: `${targetOwner.employeeId}:personal:2026`,
        employeeId: targetOwner.employeeId,
        companyUnit: targetOwner.company,
        tab: "personal",
        period: "2026",
        items: nextItems,
        status: statusLabel,
        audit: {
          userId: actorUser.employeeId,
          userName: actorLabel,
          action: statusLabel === "Submitted" ? "Create" : "Update",
          module: "KPI",
          subModule: "KPI Setting (Personal)",
          description: `${statusLabel === "Submitted" ? "Submitted" : "Updated"} ${nextItems.length} KPI Setting Personal (${targetOwner.employeeId}) by ${actorLabel}`,
        },
      });
    }
  };

  const [draftDirtyInSession, setDraftDirtyInSession] = useState(false);
  const latestItemsRef = useRef<KPISetting[]>(items);
  useEffect(() => {
    latestItemsRef.current = items;
  }, [items]);

  const setItems = (updater: KPISetting[] | ((prev: KPISetting[]) => KPISetting[])) => {
    setDraftDirtyInSession(true);
    const prevSnap = latestItemsRef.current;
    const computedNext = typeof updater === "function" ? updater(prevSnap) : updater;
    const prevNoDups = findDuplicateKpiNoIds(prevSnap);
    const nextNoDups = findDuplicateKpiNoIds(computedNext);
    if (
      nextNoDups.size > 0 &&
      (computedNext.length > prevSnap.length || Array.from(nextNoDups).some((id) => !prevNoDups.has(id)))
    ) {
      toast.error("No KPI sama, pastikan tidak ada No KPI yang sama");
    }
    const prevDups = findDuplicateKpiTitleIds(prevSnap);
    const nextDups = findDuplicateKpiTitleIds(computedNext);
    if (
      nextDups.size > 0 &&
      (computedNext.length > prevSnap.length || Array.from(nextDups).some((id) => !prevDups.has(id)))
    ) {
      toast.error("judul KPI sama, pastikan tidak ada judul KPI yang sama");
    }
    setItems_((prev) => {
      const rawNext = typeof updater === "function" ? updater(prev) : updater;
      const next = !isCorporate && isRsupGroupCompanyUnit(effectiveOwner.company)
        ? enforceRsupPersonalSectionA(rawNext, effectiveOwner, PERSONAL_KPI)
        : rawNext;
      persistKpiItemsToBackend(next, "Draft");
      if (!isCorporate && isRsupOperationalDirectorUser(effectiveOwner)) {
        window.dispatchEvent(new Event("appraisal-updated"));
      }
      return next;
    });
  };

  const handleUpdateSectionMeta = (sec: string, patch: { sectionLabel?: string; sectionBobot?: string }) => {
    if (patch.sectionBobot !== undefined) {
      onSectionBobotChange?.(sec, patch.sectionBobot);
    }
    setItems((prev) => {
      const secRows = prev.filter((i) => i.section === sec);
      const fallbackLabel = !isCorporate
        ? resolvePersonalSectionLabel(secRows[0])
        : resolveKpiSectionLabel(secRows[0]);
      const fallbackBobot = `${formatPctNum(resolveEffectiveSectionBobotNum(prev, sec, Boolean(isCorporate), editedSectionBobots))}%`;
      return prev.map((i) => {
        if (i.section !== sec) return i;
        return {
          ...i,
          sectionLabel: patch.sectionLabel !== undefined ? patch.sectionLabel : (i.sectionLabel || fallbackLabel),
          sectionBobot: patch.sectionBobot !== undefined ? patch.sectionBobot : (i.sectionBobot || fallbackBobot),
        };
      });
    });
  };

  useEffect(() => {
    onItemsChange?.(items);
  }, [items]);
  const [editingItem, setEditingItem] = useState<KPISetting | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingSubSectionModal, setEditingSubSectionModal] = useState<{
    item: KPISetting;
    focusTargetAdjustment: boolean;
  } | null>(null);
  const [showCopyModal, setShowCopyModal] = useState(false);
  const [copySourceItems, setCopySourceItems] = useState<KPISetting[]>([]);
  const handleRenameSection = (oldSec: string, newSec: string) =>
    setItems((prev) => renameKpiSection(prev, oldSec, newSec, !isCorporate));
  const [showConfirm, setShowConfirm] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [isTableFullscreen, setIsTableFullscreen] = useState(false);
  const isTableFullscreenRef = useRef(false);
  const [tableScale, setTableScale] = useState<KpiTableScale>("md");

  const toggleTableFullscreen = () => {
    setIsTableFullscreen((prev) => {
      const next = !prev;
      isTableFullscreenRef.current = next;
      dispatchTableFullscreen(next);
      return next;
    });
  };

  const cycleTableScale = () => {
    setTableScale((prev) => (prev === "md" ? "sm" : prev === "sm" ? "lg" : "md"));
  };

  useEffect(() => {
    return () => {
      if (isTableFullscreenRef.current) {
        dispatchTableFullscreen(false);
      }
    };
  }, []);
  const readPersonalWorkflowState = () => {
    if (isCorporate) {
      const st = readStoredBusinessKpiStatus(effectiveScopeKey);
      return {
        isSub: st.submitted,
        isApp: st.approved,
        rec: undefined as ReturnType<typeof loadWorkflowRecords>[number] | undefined,
        storedItems: readStoredBusinessKpiItems(effectiveScopeKey),
      };
    }
    const storedItems = readStoredPersonalKpiItems(effectiveOwner.employeeId);
    const rec = findBestWorkflowRecordForEmployee(loadWorkflowRecords(), effectiveOwner.employeeId, "KPI", "setting", "2026");
    const tableValidated = isEmployeeKpiSettingMarkedValidatedInTable(effectiveOwner.employeeId);
    if (!rec) return { isSub: tableValidated, isApp: tableValidated, rec: undefined, storedItems };
    const chk = rec.decisions.checker?.status ?? "";
    const a1 = rec.decisions.approver1?.status ?? "";
    const a2 = rec.decisions.approver2?.status ?? "";
    const val = rec.decisions.validator?.status ?? "";
    const isRev = chk === "Revision" || a1 === "Revision" || a2 === "Revision" || val === "Revision";
    const isApp = val === "Validated" || a2 === "Validated" || (!isRev && tableValidated);
    return { isSub: !isRev, isApp, rec, storedItems };
  };
  const [submitted, setSubmitted]     = useState(() => readPersonalWorkflowState().isSub);
  const [wfRecState, setWfRecState]   = useState(() => readPersonalWorkflowState().rec);
  const [showEditRequest, setShowEditRequest]             = useState(false);
  const [showEditRequestSuccess, setShowEditRequestSuccess] = useState(false);
  const [pendingEditRequest, setPendingEditRequest]       = useState(false);
  const [kpiApproved, setKpiApproved]                   = useState(() => readPersonalWorkflowState().isApp);
  const readTargetEditState = () => {
    const req = getTargetEditRequestForEmployee<KPISetting>(effectiveOwner.employeeId);
    return {
      pendingPhase1: req?.stage === "pending_phase1_hricf",
      phase1Approved: req?.stage === "phase1_approved",
      phase2Pending:
        req?.stage === "pending_ap1" ||
        req?.stage === "pending_ap2" ||
        req?.stage === "pending_gm" ||
        req?.stage === "pending_validate",
      selectedIds: req?.selectedKpiIds ?? [],
      cat: req?.phase1Category ?? "",
      reason: req?.phase1Reason ?? "",
    };
  };
  const initTe = readTargetEditState();
  const [showTargetEditRequest, setShowTargetEditRequest] = useState(false);
  const [showTargetEditSuccess, setShowTargetEditSuccess] = useState(false);
  const [pendingTargetEditRequest, setPendingTargetEditRequest] = useState(initTe.pendingPhase1);
  const [targetEditApproved, setTargetEditApproved]     = useState(initTe.phase1Approved);
  const [monthlyTargetPending, setMonthlyTargetPending] = useState(initTe.phase2Pending);
  const [showMonthlyTargetEdit, setShowMonthlyTargetEdit] = useState(false);
  const [selectedTargetKpis, setSelectedTargetKpis]     = useState<string[]>(initTe.selectedIds);
  const [targetEditCategory, setTargetEditCategory]     = useState(initTe.cat);
  const [targetEditReason, setTargetEditReason]         = useState(initTe.reason);

  useEffect(() => {
    if (
      !isCorporate &&
      !isRsupGroupCompanyUnit(effectiveOwner.company) &&
      (effectiveOwner.role === "BOD" || isDirectorRoleOrGrouping(effectiveOwner)) &&
      safeGetLocalRaw("pa_bod_personal_kpi_cleared_v1") !== "true"
    ) {
      const normId = normalizeEmployeeId(effectiveOwner.employeeId);
      let nextByEmp: Record<string, unknown> = {};
      try {
        nextByEmp = JSON.parse(safeGetLocalRaw("pa_kpi_setting_by_emp_v2") ?? "{}") ?? {};
        delete nextByEmp[normId];
        delete nextByEmp[effectiveOwner.employeeId];
        safeSetLocalJson("pa_kpi_setting_by_emp_v2", nextByEmp);
      } catch {
        nextByEmp = {};
      }
      let nextWorkflows: Array<Record<string, unknown>> = [];
      try {
        const wfArr: Array<Record<string, unknown>> = JSON.parse(safeGetLocalRaw("appraisal_workflow_v1") ?? "[]") ?? [];
        nextWorkflows = wfArr.filter((rec) => {
          const mod = String(rec?.module ?? "");
          const ph = String(rec?.phase ?? "");
          const eid = String(rec?.employeeId ?? "").trim().toLowerCase();
          return !(mod === "KPI" && ph === "setting" && (eid === normId.toLowerCase() || eid === effectiveOwner.employeeId.trim().toLowerCase()));
        });
        safeSetLocalJson("appraisal_workflow_v1", nextWorkflows);
      } catch {
        nextWorkflows = [];
      }
      safeSetLocalJson("pa_bod_personal_kpi_cleared_v1", true);
      setItems_([]);
      setSubmitted(false);
      setKpiApproved(false);
      setWfRecState(undefined);
      void syncToSupabase({
        kind: "bod-personal-kpi-clear",
        employeeIds: [effectiveOwner.employeeId, normId],
        nextByEmp,
        nextWorkflows,
      });
    }
    const init = readPersonalWorkflowState();
    setItems_(
      !isCorporate && isRsupGroupCompanyUnit(effectiveOwner.company)
        ? enforceRsupPersonalSectionA(init.storedItems ?? initialItems, effectiveOwner, PERSONAL_KPI)
        : (init.storedItems ?? initialItems),
    );
    setKpiAttachments(readAttachmentsForCurrentScope());
    if (isCorporate && effectiveScopeKey) {
      void Promise.all([
        fetchBusinessKpiLive<KPISetting>(effectiveScopeKey),
        refreshKvKeysFromBackend([
          "pa_kpi_business_status_v1",
          "pa_kpi_business_by_scope_v1",
          "pa_kpi_attachments_v1",
          MASTER_KPI_FORMATS_KEY,
        ]),
      ]);
    } else if (!isCorporate && effectiveOwner.employeeId) {
      void Promise.all([
        fetchEmployeeWorkflowRecordsLive(effectiveOwner.employeeId),
        fetchEmployeeKpiSettingsLive<KPISetting>(effectiveOwner.employeeId),
        ...(isRsupGroupCompanyUnit(effectiveOwner.company) ? [syncRsupDirectorSectionAFromBackend()] : []),
      ]);
    }
    const onSync = () => {
      const st = readPersonalWorkflowState();
      setSubmitted(st.isSub);
      setKpiApproved(st.isApp);
      setWfRecState(st.rec);
      const te = readTargetEditState();
      setPendingTargetEditRequest(te.pendingPhase1);
      setTargetEditApproved(te.phase1Approved);
      setMonthlyTargetPending(te.phase2Pending);
      setSelectedTargetKpis(te.selectedIds);
      setTargetEditCategory(te.cat);
      setTargetEditReason(te.reason);
      setItems_(
        !isCorporate && isRsupGroupCompanyUnit(effectiveOwner.company)
          ? enforceRsupPersonalSectionA(st.storedItems ?? initialItems, effectiveOwner, PERSONAL_KPI)
          : (st.storedItems ?? initialItems),
      );
      setKpiAttachments(readAttachmentsForCurrentScope());
      if (st.rec && !st.isSub && !isViewOnly) {
        setView("input");
      }
      if (isViewOnly) {
        setView("preview");
      }
    };
    window.addEventListener("pa-auth-updated", onSync);
    window.addEventListener("appraisal-updated", onSync);
    window.addEventListener(KPI_TARGET_EDIT_EVENT, onSync);
    window.addEventListener(MASTER_KPI_FORMATS_UPDATED_EVENT, onSync);
    window.addEventListener("pa-db-hydrated", onSync);
    window.addEventListener("storage", onSync);
    return () => {
      window.removeEventListener("pa-auth-updated", onSync);
      window.removeEventListener("appraisal-updated", onSync);
      window.removeEventListener(KPI_TARGET_EDIT_EVENT, onSync);
      window.removeEventListener(MASTER_KPI_FORMATS_UPDATED_EVENT, onSync);
      window.removeEventListener("pa-db-hydrated", onSync);
      window.removeEventListener("storage", onSync);
    };
  }, [isCorporate, effectiveOwner.employeeId, effectiveScopeKey, isViewOnly]);

  useEffect(() => {
    let ts: TabStatus = "idle";
    if (submitted && !kpiApproved) ts = "pending";
    else if (kpiApproved) {
      if (pendingTargetEditRequest || monthlyTargetPending) ts = "pending-target";
      else ts = "approved";
    }
    onTabStatusChange?.(ts);
  }, [submitted, kpiApproved, pendingTargetEditRequest, monthlyTargetPending]);

  const submitStatus = evaluateKpiSettingSubmitStatus(items, Boolean(isCorporate), editedSectionBobots, {
    requireAttachment: true,
    attachmentCount: kpiAttachments.length,
  });
  const totalBobot = submitStatus.totalItemBobot;
  const totalSectionBobot = submitStatus.totalSectionBobot;
  const isBobotExact100 = submitStatus.isBobotValid;

  const hasUnsubmittedCreatedDraft =
    !submitted &&
    !kpiApproved &&
    !isViewOnly &&
    items.length > 0 &&
    draftDirtyInSession;

  const draftBlocker = useBlocker(
    ({ currentLocation, nextLocation }) =>
      hasUnsubmittedCreatedDraft &&
      currentLocation.pathname !== nextLocation.pathname &&
      normalizeEmployeeId(getActiveUser().employeeId) === normalizeEmployeeId(pinnedOwnerRef.current.employeeId),
  );

  useEffect(() => {
    if (draftBlocker.state === "blocked") {
      persistKpiItemsToBackend(latestItemsRef.current, "Draft", pinnedOwnerRef.current, pinnedScopeKeyRef.current);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [draftBlocker.state]);

  useEffect(() => {
    const onBeforeUnload = () => {
      if (!submitted && !kpiApproved && !isViewOnly && latestItemsRef.current.length > 0 && draftDirtyInSession) {
        persistKpiItemsToBackend(latestItemsRef.current, "Draft", pinnedOwnerRef.current, pinnedScopeKeyRef.current);
      }
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [submitted, kpiApproved, isViewOnly, draftDirtyInSession]);

  const handleConfirm = () => { setShowConfirm(false); setShowSuccess(true); };
  const handleSuccessClose = () => {
    setShowSuccess(false);
    setDraftDirtyInSession(false);
    setSubmitted(true);
    setView("preview");
    const todayStr = formatTodayDDMMYYYY();
    persistKpiItemsToBackend(items, "Submitted");
    if (isCorporate) {
      const parsedScope = parseKpiBusinessSettingScopeKey(effectiveScopeKey);
      submitKpiBusinessWorkflow({
        phase: "setting",
        scopeType: parsedScope.scopeType,
        scopeName: parsedScope.scopeName,
        ownerUser: effectiveOwner,
        actorUser,
        actorLabel,
        settingItems: items,
      });
    } else {
      submitWorkflowModule("KPI", "setting", todayStr, effectiveOwner.employeeId);
    }
    setWfRecState(readPersonalWorkflowState().rec);
  };

  const isUnitWorkspace = isCorporate && (workspaceLabel?.includes("Unit") || effectiveScopeKey.startsWith("unit") || effectiveScopeKey.startsWith("corporate-unit"));

  const handleExport = () => {
    const isGroupTable = Boolean(isCorporate && !isUnitWorkspace);
    const monthExportCols = MONTHS_SHORT.map((m) => `${m}-${String(KPI_CYCLE_YEAR).slice(-2)}`);
    const baseCols = isGroupTable
      ? ["No","Perspektif","KPI","Satuan","Formula Setahun","Scope","Bobot","Definisi","Source","Baseline 2025","Target 2026","Polaritas","Detail Formula","Keterangan","Periode Tracking","Mode Indikator",...monthExportCols]
      : isCorporate
      ? ["No","Perspektif","KPI","Satuan","Formula Setahun","Bobot","Definisi","Source","Baseline 2025","Target 2026","Polaritas","Detail Formula","Keterangan","Periode Tracking","Mode Indikator",...monthExportCols]
      : ["No","Perspektif","KPI","Satuan","Formula Setahun","Bobot","Definisi","Source","Baseline 2025","Target 2026","Polaritas","Detail Formula","Keterangan","Periode Tracking"];
    const totalColCount = isGroupTable ? baseCols.length + 3 : baseCols.length;
    const colWidths = isGroupTable
      ? [7, 16, 34, 15, 16, 22, 10, 32, 22, 14, 14, 13, 32, 24, 16, 15, ...monthExportCols.map(() => 11), 22, 22, 22]
      : isCorporate
      ? [7, 16, 34, 15, 16, 10, 32, 22, 14, 14, 13, 32, 24, 16, 15, ...monthExportCols.map(() => 11)]
      : [7, 16, 34, 15, 16, 10, 32, 22, 14, 14, 13, 32, 24, 16];

    const rowsOut: StyledExcelCell[][] = [];
    const merges: StyledExcelMerge[] = [];
    const rowHeights: Record<number, number> = {};

    const hdrStyle = { bg: EXCEL_THEME.headerNavyBg, fg: EXCEL_THEME.white, bold: true, align: "center" as const, vAlign: "center" as const, borderColor: "334155" };
    const subHdrStyle = { bg: EXCEL_THEME.headerSubNavyBg, fg: EXCEL_THEME.white, bold: true, align: "center" as const, vAlign: "center" as const, borderColor: "334155" };

    if (isGroupTable) {
      // Baris header 2 tingkat persis seperti CorporateKPITable (CASCADING -> FC | PC | CC)
      const row0: StyledExcelCell[] = [
        ...baseCols.map((lbl) => ({ value: lbl, style: hdrStyle })),
        { value: "CASCADING (FC; PC; CC)", style: hdrStyle },
        { value: "", style: hdrStyle },
        { value: "", style: hdrStyle },
      ];
      const row1: StyledExcelCell[] = [
        ...baseCols.map(() => ({ value: "", style: hdrStyle })),
        { value: "FC", style: subHdrStyle },
        { value: "PC", style: subHdrStyle },
        { value: "CC", style: subHdrStyle },
      ];
      rowsOut.push(row0, row1);
      rowHeights[0] = 24;
      rowHeights[1] = 22;
      baseCols.forEach((_, ci) => merges.push({ sRow: 0, sCol: ci, eRow: 1, eCol: ci }));
      merges.push({ sRow: 0, sCol: baseCols.length, eRow: 0, eCol: baseCols.length + 2 });
    } else {
      rowsOut.push(baseCols.map((lbl) => ({ value: lbl, style: hdrStyle })));
      rowHeights[0] = 28;
    }

    const exportSource: KPISetting[] =
      items.length > 0
        ? items
        : [
            {
              id: "tpl-1",
              no: "1",
              section: "A",
              sectionLabel: isCorporate ? "Kinerja K3L Terintegrasi (SMK3/HSE)" : "Objective KPI",
              sectionBobot: isCorporate ? "15%" : "20%",
              perspektif: "Proses",
              kpi: "",
              satuan: "%/Bulan",
              formula: "Rata-Rata",
              scope: "",
              bobot: "20%",
              definisi: "",
              source: "",
              baseline2025: "",
              target2026: "",
              polaritas: "Maximize",
              detailFormula: "",
              keterangan: "",
              trackingPeriod: "Bulan",
            },
          ];

    const sections = Array.from(new Set(exportSource.map((k) => k.section || "A"))).sort();
    const roleFields: Array<[keyof KPISetting, string]> = [
      ["coo", "COO"],
      ["gmVgmIndustry", "GM Industry"],
      ["gmVgmPerkebunan", "GM Perkebunan"],
      ["gmAsd", "GM ASD"],
      ["gmRstm", "GM RSTM"],
      ["gmGhs", "GM GHS"],
    ];

    const collectRolesForType = (it: KPISetting, code: "FC" | "PC" | "CC"): string => {
      if (it.cascadingMap && Object.keys(it.cascadingMap).length > 0) {
        return Object.entries(it.cascadingMap)
          .filter(([, v]) => v === code)
          .map(([k]) => k)
          .join(", ");
      }
      return roleFields
        .filter(([k]) => it[k] === code)
        .map(([, lbl]) => lbl)
        .join(", ");
    };

    sections.forEach((sec, sIdx) => {
      const secRows = exportSource.filter((k) => (k.section || "A") === sec);
      const first = secRows[0];
      const staticMeta = CORP_SECTION_META[sec];
      const secName = !isCorporate
        ? resolvePersonalSectionLabel(first)
        : (first?.sectionLabel || staticMeta?.label || `Section ${sec}`);
      const secBobot = first?.sectionBobot || (isCorporate ? staticMeta?.bobot : (sec === "A" ? "20%" : sec === "B" ? "80%" : "")) || "";
      const bannerBg = (isCorporate && staticMeta?.bg ? staticMeta.bg.replace("#", "") : EXCEL_THEME.sectionPalette[sIdx % EXCEL_THEME.sectionPalette.length]);
      const bannerText = `${sec}. ${secName}${secBobot ? ` — Bobot ${secBobot}` : ""}`;

      const bannerRowIdx = rowsOut.length;
      const bannerRow: StyledExcelCell[] = Array.from({ length: totalColCount }, (_, ci) => ({
        value: ci === 0 ? bannerText : "",
        style: { bg: bannerBg, fg: EXCEL_THEME.white, bold: true, align: "left", vAlign: "center", borderColor: bannerBg },
      }));
      rowsOut.push(bannerRow);
      rowHeights[bannerRowIdx] = 24;
      merges.push({ sRow: bannerRowIdx, sCol: 0, eRow: bannerRowIdx, eCol: totalColCount - 1 });

      secRows.forEach((it, rIdx) => {
        const pTrack = derivePeriodeTrackingFromSatuan(it.satuan, it.trackingPeriod);
        const maskedBase = maskConfidentialNetProfit && isSectionANetProfitRow(it) ? "confidential" : it.baseline2025;
        const maskedTgt = maskConfidentialNetProfit && isSectionANetProfitRow(it) ? "confidential" : it.target2026;
        const modeLabel =
          it.indicatorMode === "color" || it.colorIndicator
            ? "Warna"
            : it.indicatorMode === "ratio"
            ? it.ratioType === "news"
              ? "Rasio Berita"
              : it.ratioType === "custom"
              ? "Rasio Custom"
              : "Rasio"
            : "Numeric";
        const rowBlockedSet = resolveEffectiveBlockedMonthSet({
          trackingPeriod: normalizeTrackingPeriod(it.trackingPeriod, it.satuan),
          periodicTargetBlock: Boolean(it.periodicTargetBlock),
          blockedMonths: it.blockedMonths,
          monthlyTargets: it.monthlyTargets,
        });
        const monthTargetVals = MONTHS_LIST.map((mKey, mIdx) => {
          if (rowBlockedSet.has(mIdx)) return "Inactive";
          return it.monthlyTargets?.[mKey] ?? "";
        });
        const vals = isGroupTable
          ? [it.no, it.perspektif, it.kpi, it.satuan, it.formula, it.scope ?? "", it.bobot, it.definisi, it.source, it.baseline2025, it.target2026, it.polaritas, it.detailFormula, it.keterangan ?? "", pTrack, modeLabel, ...monthTargetVals]
          : isCorporate
          ? [it.no, it.perspektif, it.kpi, it.satuan, it.formula, it.bobot, it.definisi, it.source, it.baseline2025, it.target2026, it.polaritas, it.detailFormula, it.keterangan ?? "", pTrack, modeLabel, ...monthTargetVals]
          : [it.no, it.perspektif, it.kpi, it.satuan, it.formula, it.bobot, it.definisi, it.source, maskedBase, maskedTgt, it.polaritas, it.detailFormula, it.keterangan ?? "", pTrack];

        const styledCells: StyledExcelCell[] = vals.map((v, ci) => ({
          value: v ?? "",
          style: inferSystemCellStyle(baseCols[ci], v ?? "", rIdx),
        }));

        if (isGroupTable) {
          const fcStr = collectRolesForType(it, "FC");
          const pcStr = collectRolesForType(it, "PC");
          const ccStr = collectRolesForType(it, "CC");
          const baseZebra = rIdx % 2 === 0 ? EXCEL_THEME.zebraEven : EXCEL_THEME.zebraOdd;
          styledCells.push(
            { value: fcStr, style: fcStr ? { bg: EXCEL_THEME.cascading.FC.bg, fg: EXCEL_THEME.cascading.FC.fg, bold: true, align: "left" } : { bg: baseZebra, fg: EXCEL_THEME.textMuted } },
            { value: pcStr, style: pcStr ? { bg: EXCEL_THEME.cascading.PC.bg, fg: EXCEL_THEME.cascading.PC.fg, bold: true, align: "left" } : { bg: baseZebra, fg: EXCEL_THEME.textMuted } },
            { value: ccStr, style: ccStr ? { bg: EXCEL_THEME.cascading.CC.bg, fg: EXCEL_THEME.cascading.CC.fg, bold: true, align: "left" } : { bg: baseZebra, fg: EXCEL_THEME.textMuted } },
          );
        }
        const curRowIdx = rowsOut.length;
        rowsOut.push(styledCells);
        rowHeights[curRowIdx] = 28;
      });
    });

    const fname = isGroupTable
      ? "KPI_Group_2026.xlsx"
      : isUnitWorkspace
      ? `KPI_Unit_${effectiveOwner.company.replace(/[^A-Za-z0-9]+/g, "_")}_2026.xlsx`
      : `KPI_Personal_${effectiveOwner.employeeId}_2026.xlsx`;
    const instrRows: StyledExcelCell[][] = [
      [
        { value: "PETUNJUK PENGISIAN & UPLOAD EXCEL KPI SETTING", style: { bg: EXCEL_THEME.headerNavyBg, fg: EXCEL_THEME.white, bold: true, fontSize: 11, align: "left" as const, vAlign: "center" as const, borderColor: "334155" } },
        { value: "", style: { bg: EXCEL_THEME.headerNavyBg, fg: EXCEL_THEME.white, bold: true, borderColor: "334155" } },
      ],
      [
        { value: "No", style: { bg: "243860", fg: EXCEL_THEME.white, bold: true, align: "center" as const, vAlign: "center" as const, borderColor: "334155" } },
        { value: "Ketentuan & Rekomendasi", style: { bg: "243860", fg: EXCEL_THEME.white, bold: true, align: "left" as const, vAlign: "center" as const, borderColor: "334155" } },
      ],
      [
        { value: "1", style: { bg: "FFFBEB", fg: "92400E", bold: true, align: "center" as const, vAlign: "top" as const } },
        { value: "Apabila terdapat KPI yang memiliki Sub KPI dan dilakukan tracking bulanan per Sub KPI (contoh: KPI HPP Produksi Energy dengan Sub KPI Biaya Listrik & Biaya Steam), maka konfigurasi Sub KPI wajib diinput secara manual di dalam sistem. Silakan upload KPI terlebih dahulu tanpa Sub KPI, kemudian tambahkan Sub KPI secara manual di sistem setelah proses Upload Excel selesai.", style: { bg: "FFFBEB", fg: EXCEL_THEME.textDark, align: "left" as const, wrap: true } },
      ],
      [
        { value: "2", style: { bg: "FFFBEB", fg: "92400E", bold: true, align: "center" as const, vAlign: "top" as const } },
        { value: "Direkomendasikan untuk tidak melakukan tracking KPI dengan Sub KPI per sub indikator apabila tidak mutlak diperlukan, karena pencapaian tiap Sub KPI di bawah 100% berpotensi menimbulkan kewajiban pengisian RCA yang lebih banyak.", style: { bg: "FFFBEB", fg: EXCEL_THEME.textDark, align: "left" as const, wrap: true } },
      ],
      [
        { value: "3", style: { bg: "F8FAFC", fg: EXCEL_THEME.headerNavyBg, bold: true, align: "center" as const, vAlign: "top" as const } },
        { value: "Setelah file Excel di-upload ke KPI Setting, klik tombol ikon Edit di kolom Target pada setiap baris untuk menyesuaikan Periode Tracking dan Monthly Target bulanan sebelum melakukan Submit KPI.", style: { bg: "F8FAFC", fg: EXCEL_THEME.textDark, align: "left" as const, wrap: true } },
      ],
    ];
    exportMultiSheetStyledXLSX(fname, [
      {
        sheetName: isGroupTable ? "KPI (Group)" : isUnitWorkspace ? "KPI (Unit)" : "KPI (Personal)",
        colWidths,
        rowHeights,
        rows: rowsOut,
        merges,
      },
      {
        sheetName: "Petunjuk Pengisian",
        colWidths: [8, 95],
        rowHeights: { 0: 28, 1: 24, 2: 44, 3: 38, 4: 34 },
        rows: instrRows,
        merges: [{ sRow: 0, sCol: 0, eRow: 0, eCol: 1 }],
      },
    ]);
  };

  const handleDownloadPersonalTemplate = async () => {
    // Tarik data Master Variable terbaru dari backend (/settings/master/kpi/kpi-variable) sebelum membangun template
    try {
      await Promise.race([
        refreshKvKeysFromBackend(["master_kpi_data"]),
        new Promise((resolve) => setTimeout(resolve, 2500)),
      ]);
    } catch {
      // fallback ke cache lokal terbaru bila jaringan sedang tidak tersedia
    }
    const latestMaster = loadMasterKpi();

    const cols = [
      "No",
      "Perspektif",
      "KPI",
      "Satuan",
      "Formula Setahun",
      "Bobot",
      "Definisi",
      "Source",
      "Baseline 2025",
      "Target 2026",
      "Polaritas",
      "Detail Formula",
      "Keterangan",
      "Periode Tracking",
      "Indicator Mode",
    ];
    const colWidths = [7, 22, 34, 18, 18, 10, 34, 24, 15, 15, 13, 34, 24, 16, 16];
    const hdrStyle = {
      bg: EXCEL_THEME.headerNavyBg,
      fg: EXCEL_THEME.white,
      bold: true,
      align: "center" as const,
      vAlign: "center" as const,
      borderColor: "334155",
    };

    const rowsOut: StyledExcelCell[][] = [];
    const merges: StyledExcelMerge[] = [];
    const rowHeights: Record<number, number> = { 0: 28 };
    rowsOut.push(cols.map((lbl) => ({ value: lbl, style: hdrStyle })));

    const pushSectionBanner = (letter: string, label: string, bobotStr: string, colorHex: string) => {
      const idx = rowsOut.length;
      const text = `${letter}. ${label}${bobotStr ? ` — Bobot ${bobotStr}` : ""}`;
      rowsOut.push(
        Array.from({ length: cols.length }, (_, ci) => ({
          value: ci === 0 ? text : "",
          style: { bg: colorHex, fg: EXCEL_THEME.white, bold: true, align: "left" as const, vAlign: "center" as const, borderColor: colorHex },
        })),
      );
      rowHeights[idx] = 24;
      merges.push({ sRow: idx, sCol: 0, eRow: idx, eCol: cols.length - 1 });
    };

    const pushDataRow = (vals: string[], rIdx: number) => {
      const curIdx = rowsOut.length;
      rowsOut.push(
        vals.map((v, ci) => ({
          value: v,
          style: inferSystemCellStyle(cols[ci], v, rIdx),
        })),
      );
      rowHeights[curIdx] = 28;
    };

    const isRsupUnit = isRsupGroupCompanyUnit(effectiveOwner.company);
    if (isRsupUnit) {
      pushSectionBanner("A", "Objective KPI", "20%", EXCEL_THEME.sectionPalette[0]);
      const secAItems = items.filter((it) => (it.section || "A").toUpperCase() === "A");
      const secASource = secAItems.length > 0 ? secAItems : [
        {
          no: "1",
          perspektif: "Finansial",
          kpi: "Net Profit (dalam miliar)",
          satuan: "Rp Miliar /bulan",
          formula: "Jumlah",
          bobot: "10%",
          definisi: "Laba Bersih Perusahaan setelah dikurangi pengeluaran biaya, bunga dan pajak RSUP Group",
          source: "Laporan Keuangan RSUP Industry",
          baseline2025: maskConfidentialNetProfit ? "confidential" : "687",
          target2026: maskConfidentialNetProfit ? "confidential" : "750",
          polaritas: "Maximize",
          detailFormula: "Jumlah laba bersih perusahaan",
          keterangan: "Wajib RSUP Group (otomatis terkunci sistem)",
          trackingPeriod: "Bulan",
          indicatorMode: "numeric" as const,
        },
        {
          no: "2",
          perspektif: "Proses",
          kpi: "Fatality Accident",
          satuan: "Kasus /bulan",
          formula: "Jumlah",
          bobot: "10%",
          definisi: "Jumlah kecelakaan kerja yang mengakibatkan kematian pekerja",
          source: "Laporan K3L / HSE",
          baseline2025: "0",
          target2026: "0",
          polaritas: "Minimize",
          detailFormula: "Jumlah kasus fatality accident",
          keterangan: "Wajib RSUP Group (otomatis terkunci sistem)",
          trackingPeriod: "Bulan",
          indicatorMode: "numeric" as const,
        },
      ];
      secASource.forEach((it, idx) => {
        const isMasked = maskConfidentialNetProfit && isSectionANetProfitRow(it);
        pushDataRow(
          [
            it.no || String(idx + 1),
            it.perspektif || "Finansial",
            it.kpi || "",
            it.satuan || "%/Bulan",
            it.formula || "Jumlah",
            it.bobot || "10%",
            it.definisi || "",
            it.source || "",
            isMasked ? "confidential" : (it.baseline2025 || ""),
            isMasked ? "confidential" : (it.target2026 || ""),
            it.polaritas || "Maximize",
            it.detailFormula || "",
            it.keterangan || "",
            derivePeriodeTrackingFromSatuan(it.satuan, it.trackingPeriod),
            it.indicatorMode || "numeric",
          ],
          idx,
        );
      });

      pushSectionBanner("B", "Functional KPI", "80%", EXCEL_THEME.sectionPalette[1]);
      const sampleStartNo = secASource.length + 1;
      pushDataRow(
        [
          String(sampleStartNo),
          "Proses",
          "Contoh: Ketepatan Waktu Penyelesaian Laporan Bulanan",
          "%/Bulan",
          "Rata-Rata",
          "20%",
          "Persentase laporan bulanan yang diselesaikan sesuai SLA setiap bulan",
          "Laporan Operasional Departemen",
          "90%",
          "95%",
          "Maximize",
          "(Jumlah Laporan Tepat Waktu / Total Laporan) x 100%",
          "Ganti contoh ini dengan KPI Anda; tambah baris sesuai kebutuhan hingga total bobot Section B = 80%",
          "Bulan",
          "numeric",
        ],
        0,
      );
      for (let k = 1; k <= 4; k++) {
        pushDataRow([String(sampleStartNo + k), "", "", "", "", "", "", "", "", "", "", "", "", "", ""], k);
      }
    } else {
      pushSectionBanner("A", "KPI Individu", "100%", EXCEL_THEME.sectionPalette[0]);
      pushDataRow(
        [
          "1",
          "Proses",
          "Contoh: Ketepatan Waktu Penyelesaian Laporan Bulanan",
          "%/Bulan",
          "Rata-Rata",
          "20%",
          "Persentase laporan bulanan yang diselesaikan sesuai SLA setiap bulan",
          "Laporan Operasional Departemen",
          "90%",
          "95%",
          "Maximize",
          "(Jumlah Laporan Tepat Waktu / Total Laporan) x 100%",
          "Ganti contoh ini dengan KPI Anda; tambah baris sesuai kebutuhan hingga total bobot = 100%",
          "Bulan",
          "numeric",
        ],
        0,
      );
      for (let k = 1; k <= 5; k++) {
        pushDataRow([String(k + 1), "", "", "", "", "", "", "", "", "", "", "", "", "", ""], k);
      }
    }

    // Catatan Penting Sub KPI & RCA di bagian bawah Sheet 1 (otomatis diabaikan saat Upload)
    const spacerSettingIdx = rowsOut.length;
    rowsOut.push(Array.from({ length: cols.length }, () => ({ value: "" })));
    rowHeights[spacerSettingIdx] = 12;
    const settingGuideNotes = [
      "Catatan Penting Upload Excel KPI Setting & Sub KPI:",
      "1. Apabila terdapat KPI yang memiliki Sub KPI dan dilakukan tracking bulanan per Sub KPI (contoh: HPP Produksi Energy dengan Listrik & Steam), wajib diinput secara manual di sistem: silakan upload KPI terlebih dahulu tanpa Sub KPI, kemudian tambahkan Sub KPI secara manual setelah Upload Excel selesai.",
      "2. Direkomendasikan untuk tidak melakukan tracking KPI dengan Sub KPI per sub indikator karena pencapaian per sub < 100% dapat memicu pembuatan RCA yang lebih banyak.",
    ];
    settingGuideNotes.forEach((txt, nIdx) => {
      const rI = rowsOut.length;
      rowsOut.push(
        Array.from({ length: cols.length }, (_, ci) => ({
          value: ci === 0 ? txt : "",
          style: {
            bg: nIdx === 0 ? "FEF3C7" : "FFFBEB",
            fg: "92400E",
            bold: nIdx === 0,
            align: "left" as const,
            vAlign: "center" as const,
            wrap: true,
            borderColor: "FDE68A",
          },
        })),
      );
      rowHeights[rI] = nIdx === 0 ? 22 : 30;
      merges.push({ sRow: rI, sCol: 0, eRow: rI, eCol: cols.length - 1 });
    });

    // ── Sheet 2: Master Variable (Selalu sinkron dengan data terbaru di /settings/master/kpi/kpi-variable) ──
    const validPersp = latestMaster.perspektif?.length ? latestMaster.perspektif : PERSPEKTIF_OPTIONS;
    const validUnits = latestMaster.satuan?.length ? latestMaster.satuan : SATUAN_UNIT_OPTIONS;
    const validPeriodes = (latestMaster.period?.length ? latestMaster.period : SATUAN_PERIODE_OPTIONS).filter(
      (p) => p.toLowerCase() !== "hari",
    );
    const validFormulas = latestMaster.formula?.length ? latestMaster.formula : FORMULA_OPTIONS;
    const validPolaritas = latestMaster.polaritas?.length ? latestMaster.polaritas : ["Maximize", "Minimize", "Stabilize"];
    const validTrackingPeriods = latestMaster.trackingPeriod?.length
      ? latestMaster.trackingPeriod
      : ["Bulan", "Triwulan", "Semester", "Tahun"];
    const validBobotList = latestMaster.bobot?.length ? latestMaster.bobot : [];

    const mvRows: StyledExcelCell[][] = [];
    const mvMerges: StyledExcelMerge[] = [];
    const mvHeights: Record<number, number> = {};
    const mvTitleStyle = { bg: EXCEL_THEME.headerNavyBg, fg: EXCEL_THEME.white, bold: true, fontSize: 11, align: "left" as const, vAlign: "center" as const, borderColor: "334155" };
    const mvSubHdrStyle = { bg: "243860", fg: EXCEL_THEME.white, bold: true, align: "center" as const, vAlign: "center" as const, borderColor: "334155" };

    mvRows.push([
      { value: "MASTER VARIABLE — RUJUKAN PENGISIAN TEMPLATE KPI SETTING PERSONAL", style: mvTitleStyle },
      { value: "", style: mvTitleStyle },
      { value: "", style: mvTitleStyle },
      { value: "", style: mvTitleStyle },
    ]);
    mvHeights[0] = 28;
    mvMerges.push({ sRow: 0, sCol: 0, eRow: 0, eCol: 3 });

    mvRows.push([
      { value: "Kategori Variabel", style: mvSubHdrStyle },
      { value: "Nilai Standar Sistem", style: mvSubHdrStyle },
      { value: "Kolom pada Template", style: mvSubHdrStyle },
      { value: "Keterangan & Aturan Pengisian", style: mvSubHdrStyle },
    ]);
    mvHeights[1] = 24;

    const mvEntries: Array<[string, string, string, string]> = [
      ["Nama Section", "A. Objective KPI — Bobot 20%", "Baris Banner Section", "Section wajib untuk seluruh karyawan RSUP Group (otomatis disinkronkan sistem)."],
      ["Nama Section", "B. Functional KPI — Bobot 80%", "Baris Banner Section", "Section utama KPI Personal karyawan (total bobot baris = 80%)."],
      ...validPersp.map((p): [string, string, string, string] => [
        "Perspektif",
        p,
        "Perspektif",
        "Pilih persis sesuai penulisan Master Perspektif sistem.",
      ]),
      ...validUnits.map((u): [string, string, string, string] => [
        "Satuan (Bagian Depan)",
        u,
        "Satuan",
        "Gabungkan dengan Periode memakai garis miring '/', contoh: %/Bulan, Jam/Bulan, Kasus/Bulan.",
      ]),
      ...validPeriodes.map((pr): [string, string, string, string] => [
        "Periode (Bagian Belakang Satuan)",
        pr,
        "Satuan & Periode Tracking",
        "Periode pengukuran untuk format Satuan/Periode dan kolom Periode Tracking.",
      ]),
      ...validFormulas.map((fm): [string, string, string, string] => [
        "Formula Pencapaian",
        fm,
        "Formula Setahun",
        "Metode agregasi pencapaian tahunan (Rata-Rata / Jumlah / Nilai Akhir / dll).",
      ]),
      ...validPolaritas.map((pol): [string, string, string, string] => [
        "Polaritas",
        pol,
        "Polaritas",
        pol === "Maximize"
          ? "Semakin besar realisasi semakin baik."
          : pol === "Minimize"
          ? "Semakin kecil realisasi semakin baik."
          : "Realisasi berada dalam rentang stabil (Stabilize).",
      ]),
      ...(validBobotList.length > 0
        ? validBobotList.map((b): [string, string, string, string] => [
            "Bobot",
            b,
            "Bobot",
            "Gunakan format persentase (%). Total bobot seluruh KPI wajib = 100%.",
          ])
        : [["Bobot", "1% – 100% (contoh: 10%, 15%, 20%)", "Bobot", "Gunakan format persentase (%). Total bobot seluruh KPI wajib = 100%."] as [string, string, string, string]]),
      ["Indicator Mode", "numeric", "Indicator Mode", "Mode angka standar (default bila kolom dikosongkan)."],
      ["Indicator Mode", "color", "Indicator Mode", "Mode indikator warna (Emas / Hijau / Biru / Merah / Hitam)."],
      ["Indicator Mode", "ratio", "Indicator Mode", "Mode rasio (misal 6:1 (6 berita positif : 1 berita negatif))."],
      ...validTrackingPeriods.map((tp): [string, string, string, string] => [
        "Periode Tracking",
        tp,
        "Periode Tracking",
        "Otomatis mengikuti bagian periode pada kolom Satuan jika dikosongkan.",
      ]),
      ["Baseline & Target", "Angka / Persentase (konsisten pemisah)", "Baseline 2025 & Target 2026", "Gunakan pemisah desimal/ribuan yang konsisten antara Baseline & Target."],
      ["Sub KPI (Manual di Sistem)", "2 – 6 Sub KPI (khusus Satuan %)", "Diatur di Sistem setelah Upload", "Jika KPI memiliki Sub KPI (contoh: HPP Produksi Energy -> Biaya Listrik & Biaya Steam), upload KPI tanpa Sub KPI terlebih dahulu lalu tambahkan Sub KPI secara manual di sistem. Disarankan tidak melacak per Sub KPI karena berpotensi menambah kewajiban RCA."],
    ];

    mvEntries.forEach(([cat, val, colName, note], idx) => {
      const bg = idx % 2 === 0 ? EXCEL_THEME.zebraEven : EXCEL_THEME.zebraOdd;
      const rIdx = mvRows.length;
      mvRows.push([
        { value: cat, style: { bg: "EFF6FF", fg: EXCEL_THEME.headerNavyBg, bold: true, align: "left" } },
        { value: val, style: { bg, fg: EXCEL_THEME.textDark, bold: true, align: "left" } },
        { value: colName, style: { bg, fg: EXCEL_THEME.textMuted, align: "center" } },
        { value: note, style: { bg, fg: EXCEL_THEME.textDark, align: "left", wrap: true } },
      ]);
      mvHeights[rIdx] = 22;
    });

    const petunjukRows: StyledExcelCell[][] = [
      [
        { value: "PETUNJUK PENGISIAN TEMPLATE KPI SETTING & ATURAN SUB KPI", style: mvTitleStyle },
        { value: "", style: mvTitleStyle },
      ],
      [
        { value: "No", style: mvSubHdrStyle },
        { value: "Instruksi & Rekomendasi", style: mvSubHdrStyle },
      ],
      [
        { value: "1", style: { bg: "FFFBEB", fg: "92400E", bold: true, align: "center" as const, vAlign: "top" as const } },
        { value: "Apabila terdapat KPI yang memiliki Sub KPI dan dilakukan tracking bulanan per Sub KPI (contoh: KPI HPP Produksi Energy dengan Sub KPI Biaya Listrik & Biaya Steam), maka konfigurasi Sub KPI harus diinput manual pada sistem: silakan upload KPI terlebih dahulu tanpa Sub KPI, kemudian tambahkan Sub KPI secara manual di sistem setelah proses Upload Excel selesai.", style: { bg: "FFFBEB", fg: EXCEL_THEME.textDark, align: "left" as const, wrap: true } },
      ],
      [
        { value: "2", style: { bg: "FFFBEB", fg: "92400E", bold: true, align: "center" as const, vAlign: "top" as const } },
        { value: "Direkomendasikan untuk tidak melakukan tracking KPI dengan Sub KPI per sub indikator apabila tidak mutlak diperlukan, karena pencapaian tiap Sub KPI di bawah 100% dapat menimbulkan lebih banyak kewajiban pengisian RCA.", style: { bg: "FFFBEB", fg: EXCEL_THEME.textDark, align: "left" as const, wrap: true } },
      ],
      [
        { value: "3", style: { bg: "F8FAFC", fg: EXCEL_THEME.headerNavyBg, bold: true, align: "center" as const, vAlign: "top" as const } },
        { value: "Pastikan penulisan Perspektif, Satuan/Periode, Formula Setahun, Bobot (%), dan Polaritas sesuai dengan daftar pada sheet Master Variable agar tidak ditandai merah saat di-upload.", style: { bg: "F8FAFC", fg: EXCEL_THEME.textDark, align: "left" as const, wrap: true } },
      ],
    ];

    const fname = `Template_KPI_Setting_Personal_${effectiveOwner.employeeId}_2026.xlsx`;
    exportMultiSheetStyledXLSX(fname, [
      {
        sheetName: "KPI Setting Personal",
        colWidths,
        rowHeights,
        rows: rowsOut,
        merges,
      },
      {
        sheetName: "Petunjuk Pengisian",
        colWidths: [8, 95],
        rowHeights: { 0: 28, 1: 24, 2: 44, 3: 38, 4: 34 },
        rows: petunjukRows,
        merges: [{ sRow: 0, sCol: 0, eRow: 0, eCol: 1 }],
      },
      {
        sheetName: "Master Variable",
        colWidths: [28, 32, 24, 52],
        rowHeights: mvHeights,
        rows: mvRows,
        merges: mvMerges,
      },
    ]);
    toast.success("Template Excel KPI Setting Personal (beserta Petunjuk Pengisian & Master Variable) berhasil diunduh.");
  };

  const handleImport = async (file: File) => {
    try {
      const buf = await file.arrayBuffer();
      const matrix = parseXLSXMatrix(buf);
      if (matrix.length === 0) return;

      const isGroupTable = Boolean(isCorporate && !isUnitWorkspace);
      // Cari baris header utama yang memuat "No" & "KPI"
      let hdrRowIdx = matrix.findIndex((r) => r.some((c) => /^no$/i.test(c.trim())) && r.some((c) => /^kpi$/i.test(c.trim())));
      if (hdrRowIdx < 0) hdrRowIdx = 0;
      const hdr0 = matrix[hdrRowIdx].map((h) => h.trim());
      const hdr1 = (matrix[hdrRowIdx + 1] ?? []).map((h) => h.trim());
      const hasTwoRowHeader = hdr1.some((h) => /^(fc|pc|cc)$/i.test(h)) && !hdr1[0];
      const mergedHeaders = hdr0.map((h, idx) => (hasTwoRowHeader && hdr1[idx] ? hdr1[idx] : h));
      const dataStartIdx = hdrRowIdx + (hasTwoRowHeader ? 2 : 1);

      const col = (pat: RegExp) => mergedHeaders.findIndex((h) => pat.test(h));
      const noI = col(/^no$/i);
      const sectionColI = col(/^section$/i);
      const perspektifI = col(/^perspektif$/i);
      const kpiI = col(/^kpi$/i);
      const satuanI = col(/^satuan$/i);
      const formulaI = col(/^formula/i);
      const scopeI = col(/^scope$/i);
      const bobotI = col(/^bobot$/i);
      const definisiI = col(/^definisi$/i);
      const sourceI = col(/^source$/i);
      const baseI = col(/^baseline/i);
      const targetI = col(/^target/i);
      const polarI = col(/^polaritas$/i);
      const detailI = col(/^detail/i);
      const ketI = col(/^keterangan$/i);
      const trackI = col(/^(periode tracking|tracking period)$/i);
      const modeI = col(/^(indicator mode|mode indikator)$/i);
      const fcI = col(/^fc$/i);
      const pcI = col(/^pc$/i);
      const ccI = col(/^cc$/i);
      const legacyRoleColIdx: Array<[keyof KPISetting, string, number]> = [
        ["coo", "COO", col(/^coo$/i)],
        ["gmVgmIndustry", "GM Industry", col(/^gm\s*industry$/i)],
        ["gmVgmPerkebunan", "GM Perkebunan", col(/^gm\s*perkebunan$/i)],
        ["gmAsd", "GM ASD", col(/^gm\s*asd$/i)],
        ["gmRstm", "GM RSTM", col(/^gm\s*rstm$/i)],
        ["gmGhs", "GM GHS", col(/^gm\s*ghs$/i)],
      ];
      const monthColIndices: number[] = MONTHS_SHORT.map((mShort, idx) => {
        const idNames = ["jan","feb","mar","apr","mei","jun","jul","agu","sep","okt","nov","des"];
        const pat = new RegExp(`^(${mShort}|${idNames[idx]})(?:[-\\s/']?\\d{2,4})?$`, "i");
        return mergedHeaders.findIndex((h) => pat.test(h));
      });
      const hasMonthTargetCols = monthColIndices.some((ci) => ci >= 0);

      const g = (r: string[], idx: number) => (idx >= 0 ? String(r[idx] ?? "").trim() : "");
      const canonicalUnits = masterForSection.satuan?.length ? masterForSection.satuan : SATUAN_UNIT_OPTIONS;
      const canonicalPeriodes = (masterForSection.period?.length ? masterForSection.period : SATUAN_PERIODE_OPTIONS).filter(
        (p) => p.toLowerCase() !== "hari",
      );
      const normalizeImportedSatuan = (rawSat: string, rawTrack: string): string => {
        const clean = rawSat.trim();
        if (!clean) return "";
        const sep = clean.indexOf("/");
        const rawU = sep >= 0 ? clean.slice(0, sep).trim() : clean;
        const rawP = sep >= 0 ? clean.slice(sep + 1).trim() : normalizeTrackingPeriod(rawTrack || "Bulan");
        const matchedU = canonicalUnits.find((u) => u.trim().toLowerCase() === rawU.toLowerCase()) ?? rawU;
        const matchedP =
          canonicalPeriodes.find((p) => p.trim().toLowerCase() === rawP.toLowerCase()) ??
          (rawP.toLowerCase().startsWith("bul") ? "Bulan" : rawP.toLowerCase().startsWith("tah") ? "Tahun" : rawP || "Bulan");
        return `${matchedU}/${matchedP}`;
      };

      let curSec = "A";
      let curSecLabel = isCorporate ? "Kinerja K3L Terintegrasi (SMK3/HSE)" : "Objective KPI";
      let curSecBobot = isCorporate ? "15%" : "20%";
      const imported: KPISetting[] = [];

      for (let ri = dataStartIdx; ri < matrix.length; ri++) {
        const r = matrix[ri];
        const nonEmpty = r.filter((c) => String(c ?? "").trim() !== "");
        if (nonEmpty.length === 0) continue;

        // Deteksi baris Banner Section (mis. "A. Objective KPI — Bobot 20%" di sel pertama dan sel lainnya kosong)
        const firstCell = String(r[0] ?? "").trim();
        const otherCellsEmpty = r.slice(1).every((c) => String(c ?? "").trim() === "");
        if (
          otherCellsEmpty &&
          (/^catatan(\s*penting)?/i.test(firstCell) ||
            /^petunjuk/i.test(firstCell) ||
            /^\d+\.\s*(apabila\s+terdapat\s+kpi|direkomendasikan\s+untuk)/i.test(firstCell))
        ) {
          continue;
        }
        const bannerMatch = firstCell.match(/^([A-Z])\.\s*(.+?)(?:\s*[—\-]\s*Bobot\s*(\d+%?))?$/i);
        if (otherCellsEmpty && bannerMatch) {
          curSec = bannerMatch[1].toUpperCase();
          curSecLabel = bannerMatch[2].trim();
          curSecBobot = bannerMatch[3] ? (bannerMatch[3].endsWith("%") ? bannerMatch[3] : `${bannerMatch[3]}%`) : "";
          continue;
        }

        const kpiText = g(r, kpiI);
        const noText = g(r, noI);
        if (!kpiText && !noText) continue;
        // Abaikan baris template kosong tanpa nama KPI
        if (!kpiText) continue;

        let rowSec = curSec;
        if (sectionColI >= 0 && g(r, sectionColI)) {
          rowSec = g(r, sectionColI).toUpperCase().match(/[A-Z]/)?.[0] ?? curSec;
        }
        const rawSatuanVal = g(r, satuanI);
        const trackVal = derivePeriodeTrackingFromSatuan(rawSatuanVal, g(r, trackI) || "Bulan");
        const satuanVal = normalizeImportedSatuan(rawSatuanVal, trackVal);
        const rawBobot = g(r, bobotI);
        const normalizedBobot = /^\d+(?:\.\d+)?$/.test(rawBobot) ? `${rawBobot}%` : rawBobot;
        const rawMode = g(r, modeI).toLowerCase();
        const rawBaseVal = g(r, baseI);
        const rawTargetVal = g(r, targetI);
        const inferredColor =
          !rawMode && (isKnownKpiColorBandValue(rawTargetVal) || isKnownKpiColorBandValue(rawBaseVal));
        const inferredRatio =
          !rawMode && !inferredColor && (parseKpiRatioParts(rawTargetVal) !== null || parseNewsRatio(rawTargetVal) !== null);
        const parsedMode: "numeric" | "color" | "ratio" =
          rawMode === "color" || rawMode === "warna" || inferredColor
            ? "color"
            : rawMode.startsWith("ratio") || rawMode.startsWith("rasio") || inferredRatio
            ? "ratio"
            : "numeric";
        const parsedRatioType: RatioSubType | undefined =
          parsedMode === "ratio"
            ? rawMode.includes("berita") || rawMode.includes("news")
              ? "news"
              : rawMode.includes("custom") || (rawTargetVal && !RATIO_OPTIONS.includes(rawTargetVal as (typeof RATIO_OPTIONS)[number]))
              ? "custom"
              : "default"
            : undefined;

        const parsedMonthlyTargets: Record<string, string> = {};
        const parsedBlockedMonths: number[] = [];
        if (hasMonthTargetCols) {
          MONTHS_LIST.forEach((mKey, mIdx) => {
            const ci = monthColIndices[mIdx];
            if (ci < 0) return;
            const mVal = g(r, ci);
            if (/^(inactive|0\s*·\s*inactive)$/i.test(mVal)) {
              parsedBlockedMonths.push(mIdx);
              parsedMonthlyTargets[mKey] = "";
            } else if (mVal && mVal !== "—") {
              parsedMonthlyTargets[mKey] = mVal;
            }
          });
        }
        const hasRestoredMonthlyTargets = Object.values(parsedMonthlyTargets).some((v) => Boolean(v.trim()));

        const item: KPISetting = {
          id: `imp-${Date.now()}-${imported.length}`,
          no: noText || String(imported.length + 1),
          section: rowSec,
          sectionAlphabet: `${rowSec}.`,
          sectionLabel: sectionColI >= 0 ? undefined : curSecLabel,
          sectionBobot: sectionColI >= 0 ? undefined : curSecBobot,
          perspektif: g(r, perspektifI),
          kpi: kpiText,
          satuan: satuanVal,
          formula: g(r, formulaI),
          scope: isGroupTable ? (g(r, scopeI) || "RSUP Group") : "",
          bobot: normalizedBobot,
          definisi: g(r, definisiI),
          source: g(r, sourceI),
          baseline2025: rawBaseVal,
          target2026: rawTargetVal,
          uploadedExcelTargetRef: hasRestoredMonthlyTargets ? undefined : rawTargetVal,
          needsUploadTargetAdjustment: !hasRestoredMonthlyTargets,
          polaritas: g(r, polarI) as Polaritas,
          detailFormula: g(r, detailI),
          keterangan: g(r, ketI),
          trackingPeriod: trackVal,
          monthlyTargets: parsedMonthlyTargets,
          blockedMonths: parsedBlockedMonths.length > 0 ? parsedBlockedMonths : undefined,
          colorIndicator: parsedMode === "color",
          indicatorMode: parsedMode,
          ratioType: parsedRatioType,
          _uploadedCheck: true,
        };

        if (isGroupTable && (fcI >= 0 || pcI >= 0 || ccI >= 0 || legacyRoleColIdx.some(([, , ci]) => ci >= 0))) {
          const cmap: Record<string, string> = {};
          const applyRoleList = (rawList: string, code: "FC" | "PC" | "CC") => {
            rawList.split(/[,;]/).map((x) => x.trim()).filter(Boolean).forEach((roleName) => {
              cmap[roleName] = code;
              const rl = roleName.toLowerCase();
              if (rl === "coo") item.coo = code;
              else if (rl.includes("industry")) item.gmVgmIndustry = code;
              else if (rl.includes("perkebunan")) item.gmVgmPerkebunan = code;
              else if (rl.includes("asd")) item.gmAsd = code;
              else if (rl.includes("rstm")) item.gmRstm = code;
              else if (rl.includes("ghs")) item.gmGhs = code;
            });
          };
          applyRoleList(g(r, fcI), "FC");
          applyRoleList(g(r, pcI), "PC");
          applyRoleList(g(r, ccI), "CC");
          legacyRoleColIdx.forEach(([propKey, roleLabel, ci]) => {
            const val = g(r, ci).toUpperCase();
            if (val === "FC" || val === "PC" || val === "CC") {
              cmap[roleLabel] = val;
              (item as unknown as Record<string, unknown>)[propKey] = val;
            }
          });
          if (Object.keys(cmap).length > 0) item.cascadingMap = cmap;
        }

        imported.push(item);
      }

      if (imported.length > 0) {
        setItems(imported);
        const invalidRows = imported.filter((it) => validateKpiRowStandard(it, masterForSection).length > 0);
        if (invalidRows.length > 0) {
          toast.warning(
            `${imported.length} baris KPI di-upload, namun ${invalidRows.length} baris memiliki format penulisan yang belum sesuai standar sistem (ditandai merah lembut). Silakan perbaiki baris tersebut agar tanda merah otomatis hilang.`,
            { duration: 7000 },
          );
        } else {
          toast.info(
            `${imported.length} baris KPI berhasil di-upload. Klik tombol ikon Edit pada kolom Target di setiap baris bertanda kuning untuk menyesuaikan Monthly Target sebelum Submit KPI.`,
            { duration: 6500 },
          );
        }
      } else {
        toast.error("Tidak ada baris KPI berisi data pada file Excel yang dipilih.");
      }
    } catch {
      toast.error("Gagal membaca file Excel. Pastikan menggunakan format template yang sesuai.");
    }
  };

  return (
    <div
      className={
        isTableFullscreen
          ? `fixed top-16 bottom-[41px] left-0 md:left-20 right-0 z-40 bg-white overflow-y-auto p-4 md:p-6 flex flex-col gap-4 shadow-2xl border-t border-gray-200 ${getKpiTableScaleClasses(tableScale)}`
          : `flex flex-col gap-5 ${getKpiTableScaleClasses(tableScale)}`
      }
    >
      {delegationAccess && (
        <DelegatedWorkspaceBanner
          delegator={effectiveOwner}
          actorName={actorName || actorUser.name}
          access={delegationAccess}
          moduleLabel={workspaceLabel || "KPI Setting"}
        />
      )}

      {/* Up-to-date Approval Status Bar (Submitted -> HR Unit Check -> Approver 1 -> Approver 2 -> HR ICF Validate) */}
      {!isHeaderCollapsed && !isCorporate && (
        <ModuleApprovalStatusBar
          module="KPI"
          phase="setting"
          submittedOverride={submitted}
          employeeId={effectiveOwner.employeeId}
        />
      )}
      {!isHeaderCollapsed && isCorporate && (() => {
        const corpSt = readStoredBusinessKpiStatus(effectiveScopeKey);
        const parsedScope = parseKpiBusinessSettingScopeKey(effectiveScopeKey);
        const effStage = resolveEffectiveKpiBusinessStage(
          parsedScope.scopeType,
          parsedScope.scopeName,
          corpSt,
        );
        const unitChain =
          parsedScope.scopeType === "unit"
            ? resolveKpiUnitApproverChain(parsedScope.scopeName, corpSt)
            : undefined;
        const isSubDone = Boolean(submitted || kpiApproved || corpSt.submitted);
        const isValDone = effStage === "validated";
        const isCheckedDone =
          parsedScope.scopeType === "unit" &&
          effStage !== "pending_checker" &&
          effStage !== "revision" &&
          effStage !== "unsubmitted";
        const isHrValStepDone =
          parsedScope.scopeType === "unit" &&
          (Boolean(corpSt.hrValidated || corpSt.validatedBy) || isValDone);
        const isAp1Done =
          parsedScope.scopeType === "unit" &&
          (Boolean(corpSt.ap1Approved || corpSt.ap2Approved || corpSt.directorApproved) ||
            effStage === "pending_ap2" ||
            effStage === "validated");
        const isAp2Done =
          parsedScope.scopeType === "unit" &&
          (Boolean(corpSt.ap2Approved || corpSt.directorApproved) ||
            effStage === "validated");
        const canCancelBizSubmit =
          !isViewOnly &&
          canEdit &&
          submitted &&
          !isValDone &&
          ((parsedScope.scopeType === "group" && effStage === "pending_validator") ||
            (parsedScope.scopeType === "unit" && effStage === "pending_checker"));

        const steps =
          parsedScope.scopeType === "group"
            ? [
                { label: "Submitted", done: isSubDone, active: false, sub: corpSt.submittedBy },
                {
                  label: "HR ICF (Validate)",
                  done: isValDone,
                  active: isSubDone && effStage === "pending_validator",
                  sub: corpSt.validatedBy,
                },
              ]
            : unitChain?.sameAp1Ap2 || (unitChain && (!unitChain.hasAp1 || !unitChain.hasAp2))
            ? [
                { label: "Submitted", done: isSubDone, active: false, sub: corpSt.submittedBy },
                {
                  label: "Approval Check KPI Unit",
                  done: isSubDone && isCheckedDone,
                  active: isSubDone && effStage === "pending_checker",
                  sub: corpSt.checkedBy,
                },
                {
                  label: "HR ICF (Validate)",
                  done: isSubDone && isHrValStepDone,
                  active: isSubDone && effStage === "pending_validator",
                  sub: corpSt.validatedBy,
                },
                {
                  label: "Approver (AP1/AP2)",
                  done: isSubDone && (isAp2Done || isAp1Done),
                  active: isSubDone && (effStage === "pending_ap1" || effStage === "pending_ap2"),
                  sub: corpSt.ap1ApprovedBy || corpSt.ap2ApprovedBy || unitChain?.ap1User?.name || unitChain?.ap2User?.name,
                },
              ]
            : [
                { label: "Submitted", done: isSubDone, active: false, sub: corpSt.submittedBy },
                {
                  label: "Approval Check KPI Unit",
                  done: isSubDone && isCheckedDone,
                  active: isSubDone && effStage === "pending_checker",
                  sub: corpSt.checkedBy,
                },
                {
                  label: "HR ICF (Validate)",
                  done: isSubDone && isHrValStepDone,
                  active: isSubDone && effStage === "pending_validator",
                  sub: corpSt.validatedBy,
                },
                {
                  label: "Approver 1 (AP1)",
                  done: isSubDone && isAp1Done,
                  active: isSubDone && effStage === "pending_ap1",
                  sub: corpSt.ap1ApprovedBy || unitChain?.ap1User?.name,
                },
                {
                  label: "Approver 2 (AP2)",
                  done: isSubDone && isAp2Done,
                  active: isSubDone && effStage === "pending_ap2",
                  sub: corpSt.ap2ApprovedBy || unitChain?.ap2User?.name,
                },
              ];
        return (
          <div className="bg-white border border-gray-200 rounded-xl px-4 py-3 flex items-center justify-between gap-2 flex-wrap shadow-2xs">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-[11px] font-bold uppercase tracking-wider text-gray-400 mr-1">Status Approval:</span>
            {steps.map((st, idx) => (
              <React.Fragment key={st.label}>
                {idx > 0 && <span className="text-gray-300 text-xs font-bold">→</span>}
                <span
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${
                    st.done
                      ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                      : st.active
                      ? "bg-amber-50 text-amber-800 border-amber-300"
                      : "bg-gray-50 text-gray-400 border-gray-200"
                  }`}
                >
                  {st.done ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> : <span className={`w-2 h-2 rounded-full ${st.active ? "bg-amber-500 animate-pulse" : "bg-gray-300"}`} />}
                  <span>{st.label}</span>
                  {(st.done || st.active) && st.sub && <span className="text-[10px] opacity-80">({st.sub})</span>}
                </span>
              </React.Fragment>
            ))}
            {!isSubDone && (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-slate-100 text-slate-600 border border-slate-200 ml-1">
                Belum Submit
              </span>
            )}
            </div>
            {canCancelBizSubmit && (
              <button
                type="button"
                onClick={() => {
                  cancelSubmittedKpiBusinessWorkflow({
                    phase: "setting",
                    scopeType: parsedScope.scopeType,
                    scopeName: parsedScope.scopeName,
                    actor: actorUser,
                    settingItems: items,
                  });
                  setSubmitted(false);
                  setView("input");
                  toast.success("Submit KPI Business berhasil dibatalkan. Anda dapat mengedit kembali.");
                }}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border bg-rose-50 text-rose-700 border-rose-200 hover:bg-rose-100 transition-colors cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
                <span>Cancel Submit</span>
              </button>
            )}
          </div>
        );
      })()}
      {isCorporate && !submitted && (() => {
        const corpSt = readStoredBusinessKpiStatus(effectiveScopeKey);
        if (corpSt.stage !== "revision") return null;
        const revTypeLabel =
          corpSt.revisionRole ||
          (effectiveScopeKey.startsWith("unit-") || effectiveScopeKey.startsWith("corporate-unit")
            ? "Director"
            : "HR ICF Validator");
        return (
          <div className="rounded-lg border border-orange-200 bg-orange-50/70 px-3 py-2 space-y-1">
            <p className="text-[11px] font-bold text-orange-800">
              Catatan / Riwayat Revisi {revTypeLabel}
            </p>
            <div className="bg-white border border-orange-100 rounded px-2.5 py-1 text-[11px] flex items-start justify-between gap-2">
              <div>
                <span className="font-semibold text-gray-800">
                  {revTypeLabel}{corpSt.revisionBy ? ` (${corpSt.revisionBy})` : ""}:{" "}
                </span>
                <span className="whitespace-pre-wrap break-words text-gray-700">
                  <RevisionNoteText value={corpSt.revisionNote || "Perlu perbaikan sesuai arahan approver."} />
                </span>
              </div>
              {corpSt.revisionDate && (
                <span className="text-[10px] text-gray-400 shrink-0">{corpSt.revisionDate}</span>
              )}
            </div>
          </div>
        );
      })()}

      {/* Controls row */}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-3 flex-wrap">
          <div className="flex items-center gap-2 px-3 py-1.5 bg-[#1A284F]/5 rounded-lg">
            <span className="text-xs font-bold text-[#1A284F]">Total KPI:</span>
            <span className="text-sm font-bold text-[#1A284F]">{items.length}</span>
          </div>
          {isCorporate ? (
            <>
              {Array.from(new Set(items.map((i) => i.section))).sort().map((sec, si) => {
                const staticMeta = CORP_SECTION_META[sec];
                const secRows = items.filter((i) => i.section === sec);
                const secLbl = secRows[0]?.sectionLabel || staticMeta?.label || `Section ${sec}`;
                const secBbt = `${formatPctNum(resolveEffectiveSectionBobotNum(items, sec, true, editedSectionBobots))}%`;
                const bg = staticMeta?.bg ?? CUSTOM_SECTION_BG_PALETTE[si % CUSTOM_SECTION_BG_PALETTE.length];
                return (
                  <div key={sec} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-gray-200 bg-white">
                    <span className="w-5 h-5 rounded flex items-center justify-center text-[10px] font-bold text-white" style={{ background: bg }}>{sec}</span>
                    <span className="text-[11px] font-semibold text-gray-600">{secLbl}</span>
                    <span className="text-[11px] text-gray-400">·</span>
                    <span className="text-[11px] font-bold text-[#1A284F]">{secRows.length} KPI</span>
                    <span className="text-[10px] text-gray-400">({secBbt})</span>
                  </div>
                );
              })}
              <div className={`flex items-center gap-2 px-3 py-1.5 rounded-lg ${isBobotExact100 ? "bg-green-50" : "bg-orange-50"}`}>
                <span className={`text-xs font-bold ${isBobotExact100 ? "text-green-700" : "text-orange-700"}`}>Total Bobot:</span>
                <span className={`text-sm font-bold ${isBobotExact100 ? "text-green-700" : "text-orange-700"}`}>{formatPctNum(totalBobot)}%</span>
                {!isBobotExact100 && (
                  <span className="text-[10px] text-orange-600">
                    {Math.round(totalSectionBobot * 100) !== 10000
                      ? `(Section: ${formatPctNum(totalSectionBobot)}% · should be 100%)`
                      : "(should be 100%)"}
                  </span>
                )}
              </div>
              {!submitted && !kpiApproved && items.length > 0 && (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-sky-50 text-sky-700 border border-sky-200">
                  <span className="w-1.5 h-1.5 rounded-full bg-sky-500" />
                  Draft Tersimpan
                </span>
              )}
            </>
          ) : (
            <>
              {Array.from(new Set(items.map((i) => i.section))).sort().map((sec, si) => {
                const colors = ["blue","indigo","violet","sky","teal","cyan"];
                const c = colors[si % colors.length];
                return (
                  <div key={sec} className={`flex items-center gap-2 px-3 py-1.5 bg-${c}-50 rounded-lg`}>
                    <span className={`text-xs font-bold text-${c}-700`}>Section {sec}:</span>
                    <span className={`text-sm font-bold text-${c}-700`}>{items.filter((i) => i.section === sec).length}</span>
                  </div>
                );
              })}
              <div className={`flex items-center gap-2 px-3 py-1.5 rounded-lg ${isBobotExact100 ? "bg-green-50" : "bg-orange-50"}`}>
                <span className={`text-xs font-bold ${isBobotExact100 ? "text-green-700" : "text-orange-700"}`}>Total Bobot:</span>
                <span className={`text-sm font-bold ${isBobotExact100 ? "text-green-700" : "text-orange-700"}`}>{formatPctNum(totalBobot)}%</span>
                {!isBobotExact100 && (
                  <span className="text-[10px] text-orange-600">
                    {Math.round(totalSectionBobot * 100) !== 10000
                      ? `(Section: ${formatPctNum(totalSectionBobot)}% · should be 100%)`
                      : "(should be 100%)"}
                  </span>
                )}
              </div>
              {!submitted && !kpiApproved && items.length > 0 && (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-sky-50 text-sky-700 border border-sky-200">
                  <span className="w-1.5 h-1.5 rounded-full bg-sky-500" />
                  Draft Tersimpan
                </span>
              )}
            </>
          )}
        </div>

        {/* Status badge ringkas saat Validated */}
        {isCorporate && kpiApproved && !pendingTargetEditRequest && !monthlyTargetPending && (
          <div className="flex items-center gap-2 flex-wrap">
            <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-green-50 border border-green-300 text-green-700">
              <CheckCircle2 className="w-3.5 h-3.5" /> {useValidateTerms ? "Validated" : "Approved"}
            </span>
          </div>
        )}
      </div>

      {/* Division prerequisite info banner */}
      {isPersonal && !divisionApproved && (
        <div className="flex items-start gap-3 px-4 py-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-sm">
          <svg className="w-5 h-5 mt-0.5 shrink-0 text-amber-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <div>
            <p className="font-semibold">KPI Pak Pras (Demo) belum disetujui</p>
            <p className="text-amber-700 text-xs mt-0.5">Anda tidak dapat menambahkan KPI Personal sebelum KPI Pak Pras (Demo) disubmit dan disetujui oleh approver. Silakan lengkapi dan submit KPI Pak Pras (Demo) terlebih dahulu.</p>
          </div>
        </div>
      )}

      {/* Status banner for personal tab */}
      {isPersonal && view === "preview" && (
        <div className={`flex items-center gap-2 px-4 py-3 rounded-xl text-sm font-medium border ${
          submitted ? "bg-green-50 border-green-200 text-green-700" : "bg-amber-50 border-amber-200 text-amber-700"
        }`}>
          {submitted ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <Eye className="w-4 h-4 shrink-0" />}
          {submitted ? "KPI Setting has been submitted and is pending approval." : "Preview mode — review all KPI definitions carefully before submitting."}
        </div>
      )}

      {(() => {
        const invalidUploaded = items.filter((it) => validateKpiRowStandard(it, masterForSection).length > 0);
        if (invalidUploaded.length === 0) return null;
        return (
          <div className="flex items-start gap-3 px-4 py-3 rounded-xl bg-rose-50/90 border border-rose-200 text-rose-800 text-xs">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
            <div className="flex-1 min-w-0">
              <p className="font-bold text-rose-900">
                Terdapat {invalidUploaded.length} baris KPI hasil upload dengan format penulisan belum sesuai standar sistem
              </p>
              <p className="text-rose-700 mt-0.5 leading-relaxed">
                Baris yang bermasalah diberi <strong>tanda merah lembut</strong> pada tabel beserta keterangan kolomnya (No: {invalidUploaded.map((r) => r.no).join(", ")}). Klik <strong>Edit</strong> per baris atau <strong>Global Edit</strong> untuk menyesuaikannya — tanda merah akan otomatis hilang begitu format sesuai.
              </p>
            </div>
          </div>
        );
      })()}

      {isCorporate ? (
        <CorporateKPITable
          items={items}
          showMonthlyTargetDetails
          companyGroup={resolvedKpiCompanyGroup}
          hideScope={isCorporate && (workspaceLabel?.includes("Unit") || effectiveScopeKey.startsWith("unit") || effectiveScopeKey.startsWith("corporate-unit"))}
          onUpdateItem={canEdit ? (id, updates) => setItems((prev) => prev.map((i) => i.id === id ? { ...i, ...updates } : i)) : undefined}
          onBatchUpdateItems={canEdit ? (next) => setItems(next) : undefined}
          onDeleteItem={canDelete ? (id) => setItems((prev) => prev.filter((i) => i.id !== id)) : undefined}
          onAddClick={canCreate ? () => setShowAddModal(true) : undefined}
          onOpenSubSectionModal={
            canEdit && !submitted && !kpiApproved && !isViewOnly
              ? (item, focusTarget = false) => setEditingSubSectionModal({ item, focusTargetAdjustment: focusTarget })
              : undefined
          }
          onSubmit={canSubmit ? () => setShowConfirm(true) : undefined}
          canSubmitKpi={submitStatus.canSubmit}
          submitBlockReasons={submitStatus.reasons}
          onExport={handleExport}
          onImport={canCreate || canEdit ? handleImport : undefined}
          submitted={submitted || isViewOnly}
          hideCascading={hideCascading}
          kpiApproved={kpiApproved}
          targetEditApproved={targetEditApproved}
          onEditTargetRequest={!canEdit || isViewOnly || pendingTargetEditRequest || monthlyTargetPending ? undefined : () => setShowTargetEditRequest(true)}
          toolbarRightExtra={
            kpiApproved && !isViewOnly && canEdit ? (
              <>
                {pendingTargetEditRequest && (
                  <>
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-50 border border-amber-300 text-amber-700">
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
                      <span>Pending Edit Approval</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => { cancelTargetEditPhase1(effectiveOwner.employeeId); setPendingTargetEditRequest(false); }}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold border border-rose-200 bg-white text-rose-600 hover:bg-rose-50 transition-colors"
                    >
                      <X className="w-3.5 h-3.5" />
                      <span>Cancel Request</span>
                    </button>
                  </>
                )}
                {targetEditApproved && (
                  <button
                    type="button"
                    onClick={() => setShowMonthlyTargetEdit(true)}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border bg-blue-50 text-blue-700 border-blue-300 hover:bg-blue-100 transition-colors"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>Edit Monthly Target</span>
                  </button>
                )}
                {monthlyTargetPending && (
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-50 border border-amber-300 text-amber-700">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
                    <span>Pending Target Approval</span>
                  </span>
                )}
              </>
            ) : undefined
          }
          sectionCascadeMap={sectionCascadeMap}
          onSectionCascadeChange={canEdit ? onSectionCascadeChange : undefined}
          parentSectionCascadeMap={parentSectionCascadeMap}
          editedSectionBobots={editedSectionBobots}
          onSectionBobotChange={canEdit ? onSectionBobotChange : undefined}
          onRenameSection={canEdit && !isViewOnly ? handleRenameSection : undefined}
          onUpdateSectionMeta={canEdit && !isViewOnly ? handleUpdateSectionMeta : undefined}
          displayControls={
            <KpiTableDisplayControls
              isFullscreen={isTableFullscreen}
              onToggleFullscreen={toggleTableFullscreen}
              tableScale={tableScale}
              onCycleScale={cycleTableScale}
            />
          }
          toolbarExtra={copySource ? (
            <button
              type="button"
              onClick={() => { setCopySourceItems(copySource.load()); setShowCopyModal(true); }}
              title={`Lihat tabel ${copySource.label} & copy baris KPI ke tabel ini`}
              className="flex items-center gap-1.5 text-xs font-semibold text-violet-700 bg-violet-50 border border-violet-200 px-2.5 py-1 rounded-full hover:bg-violet-100 transition-colors"
            >
              <Layers className="w-3.5 h-3.5" /> {copySource.label}
            </button>
          ) : undefined}
        />
      ) : (
        <KPISettingTable
          items={items}
          showMonthlyTargetDetails
          editable={view === "input" && !submitted && !isViewOnly && (canEdit || canDelete)}
          isPreviewMode={view === "preview" && !submitted}
          onOpenSubSectionModal={
            canEdit && !submitted && !kpiApproved && !isViewOnly
              ? (item, focusTarget = false) => setEditingSubSectionModal({ item, focusTargetAdjustment: focusTarget })
              : undefined
          }
          onDelete={
            canDelete
              ? (id) =>
                  setItems((prev) =>
                    prev.filter((i) => !(isRsupPersonalWorkspace && i.section === "A") && i.id !== id),
                  )
              : undefined
          }
          onUpdateItem={canEdit ? (id, updates) => setItems((prev) => prev.map((i) => i.id === id ? { ...i, ...updates } : i)) : undefined}
          onBatchUpdateItems={canEdit ? (next) => setItems(next) : undefined}
          hideCascading={hideCascading}
          onRenameSection={canEdit && !isViewOnly ? handleRenameSection : undefined}
          onUpdateSectionMeta={canEdit && !isViewOnly ? handleUpdateSectionMeta : undefined}
          lockSectionADefault={isRsupPersonalWorkspace && !canActorEditRsupSectionA}
          directorSectionATargetOnly={isRsupPersonalWorkspace && canActorEditRsupSectionA}
          maskConfidentialNetProfit={maskConfidentialNetProfit}
          displayControls={
            <KpiTableDisplayControls
              isFullscreen={isTableFullscreen}
              onToggleFullscreen={toggleTableFullscreen}
              tableScale={tableScale}
              onCycleScale={cycleTableScale}
            />
          }
          toolbarExtra={
            copySource ? (
              <button
                type="button"
                onClick={() => { setCopySourceItems(copySource.load()); setShowCopyModal(true); }}
                title={`Lihat tabel ${copySource.label} & copy baris KPI ke tabel ini`}
                className="flex items-center gap-1.5 text-xs font-semibold text-violet-700 bg-violet-50 border border-violet-200 px-2.5 py-1 rounded-full hover:bg-violet-100 transition-colors"
              >
                <Layers className="w-3.5 h-3.5" /> {copySource.label}
              </button>
            ) : undefined
          }
          toolbarRightExtra={
            <>
              {view === "input" && !submitted && !isViewOnly && (
                <>
                  {canCreate && (
                    <button
                      type="button"
                      onClick={() => (!isPersonal || divisionApproved ? setShowAddModal(true) : undefined)}
                      disabled={isPersonal && !divisionApproved}
                      title={isPersonal && !divisionApproved ? "KPI Division harus disetujui terlebih dahulu" : ""}
                      className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-blue-600 text-white border border-blue-600 hover:bg-blue-700 shadow-2xs transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                      <Plus className="w-3.5 h-3.5" /> Add KPI
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setView("preview")}
                    className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-amber-50 text-amber-800 border border-amber-300 hover:bg-amber-100 shadow-2xs transition-colors"
                  >
                    <Eye className="w-3.5 h-3.5" /> Preview
                  </button>
                  {canSubmit && (
                    <SubmitKpiGateButton
                      canSubmit={submitStatus.canSubmit}
                      reasons={submitStatus.reasons}
                      onConfirmSubmit={() => setShowConfirm(true)}
                      size="sm"
                    />
                  )}
                </>
              )}
              {view === "preview" && !submitted && !isViewOnly && (
                <>
                  <button
                    type="button"
                    onClick={() => setView("input")}
                    className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-slate-700 text-white border border-slate-700 hover:bg-slate-800 shadow-2xs transition-colors"
                  >
                    <Edit3 className="w-3.5 h-3.5" /> Back to Edit
                  </button>
                  {canSubmit && (
                    <SubmitKpiGateButton
                      canSubmit={submitStatus.canSubmit}
                      reasons={submitStatus.reasons}
                      onConfirmSubmit={() => setShowConfirm(true)}
                      size="sm"
                    />
                  )}
                </>
              )}
              {kpiApproved && !isViewOnly && canEdit && (
                <>
                  {!pendingTargetEditRequest && !targetEditApproved && !monthlyTargetPending && (
                    <button
                      type="button"
                      onClick={() => setShowTargetEditRequest(true)}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border bg-amber-50 text-amber-800 border-amber-300 hover:bg-amber-100 transition-colors"
                      title="Ajukan Edit [Target] Request"
                    >
                      <FileEdit className="w-3.5 h-3.5" />
                      <span>Edit [Target] Request</span>
                    </button>
                  )}
                  {pendingTargetEditRequest && (
                    <>
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-50 border border-amber-300 text-amber-700">
                        <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
                        <span>Pending Edit Approval</span>
                      </span>
                      <button
                        type="button"
                        onClick={() => { cancelTargetEditPhase1(effectiveOwner.employeeId); setPendingTargetEditRequest(false); }}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold border border-rose-200 bg-white text-rose-600 hover:bg-rose-50 transition-colors"
                      >
                        <X className="w-3.5 h-3.5" />
                        <span>Cancel Request</span>
                      </button>
                    </>
                  )}
                  {targetEditApproved && (
                    <button
                      type="button"
                      onClick={() => setShowMonthlyTargetEdit(true)}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border bg-blue-50 text-blue-700 border-blue-300 hover:bg-blue-100 transition-colors"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      <span>Edit Monthly Target</span>
                    </button>
                  )}
                  {monthlyTargetPending && (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-50 border border-amber-300 text-amber-700">
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
                      <span>Pending Target Approval</span>
                    </span>
                  )}
                </>
              )}
              <ExportImportButton
                onExport={handleExport}
                onDownloadTemplate={handleDownloadPersonalTemplate}
                onImport={canCreate || canEdit ? handleImport : undefined}
                size="sm"
              />
            </>
          }
        />
      )}

      {/* Lampiran KPI */}
      <div className={`rounded-xl border p-4 flex flex-col gap-3 ${kpiAttachments.length === 0 && !submitted && !kpiApproved && !isViewOnly ? "border-amber-200/90 bg-amber-50/30" : "border-sky-200/80 bg-sky-50/40"}`}>
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-2">
            <Paperclip className="w-4 h-4 text-sky-700" />
            <span className="text-xs font-bold text-[#1A284F] uppercase tracking-wide">
              Lampiran KPI
            </span>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-50 text-rose-700 border border-rose-200">
              Wajib · Excel / PDF
            </span>
            {kpiAttachments.length > 0 && (
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-700">
                {kpiAttachments.length} file terlampir
              </span>
            )}
          </div>
          {!submitted && !kpiApproved && !isViewOnly && (canCreate || canEdit) && (
            <>
              <input
                ref={kpiAttachInputRef}
                type="file"
                multiple
                accept=".xlsx,.xls,.pdf,application/pdf,application/vnd.ms-excel,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
                className="hidden"
                onChange={(e) => {
                  void handleUploadKpiAttachments(e.target.files);
                  e.target.value = "";
                }}
              />
              {kpiAttachments.length === 0 ? (
                <Tooltip open={attachTipOpen} onOpenChange={setAttachTipOpen}>
                  <TooltipTrigger asChild>
                    <button
                      type="button"
                      disabled={uploadingAttachment}
                      onMouseEnter={() => setAttachTipOpen(true)}
                      onMouseLeave={() => setAttachTipOpen(false)}
                      onClick={() => kpiAttachInputRef.current?.click()}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-[#1A284F] text-white hover:bg-[#131d3b] disabled:opacity-50 transition-colors"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      {uploadingAttachment ? "Mengunggah..." : "Lampiran KPI"}
                    </button>
                  </TooltipTrigger>
                  <TooltipContent side="top" align="end" className="max-w-xs bg-[#1A284F] text-white px-3 py-2 rounded-lg shadow-xl z-[70] text-[11px]">
                    Lampiran KPI wajib diunggah (format Excel atau PDF) sebelum Submit KPI.
                  </TooltipContent>
                </Tooltip>
              ) : (
                <button
                  type="button"
                  disabled={uploadingAttachment}
                  onClick={() => kpiAttachInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-[#1A284F] text-white hover:bg-[#131d3b] disabled:opacity-50 transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />
                  {uploadingAttachment ? "Mengunggah..." : "Lampiran KPI"}
                </button>
              )}
            </>
          )}
        </div>
        <p className="text-xs text-sky-800/90 leading-relaxed">
          Lampirkan data pendukung berupa summary yang menjelaskan dasar penetapan baseline dan target KPI. Jika file dipisah per indikator, gunakan nama file sesuai nama indikator. Maksimal total lampiran 10 MB.
        </p>
        {kpiAttachments.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {kpiAttachments.map((att) => {
              const isPdf = att.mimeType === "application/pdf" || /\.pdf$/i.test(att.name || "");
              const isExcel =
                /\.(xlsx?|csv)$/i.test(att.name || "") ||
                Boolean(att.mimeType?.toLowerCase().includes("spreadsheet") || att.mimeType?.toLowerCase().includes("excel"));
              const isEmbeddedOpen = isPdf && embeddedKpiPdfId === att.id;
              return (
              <div
                key={att.id}
                className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white border border-sky-200 text-xs text-gray-700 shadow-2xs"
              >
                {isPdf ? (
                  <FileText className="w-3.5 h-3.5 text-rose-600 shrink-0" />
                ) : isExcel ? (
                  <FileSpreadsheet className="w-3.5 h-3.5 text-teal-600 shrink-0" />
                ) : (
                  <Paperclip className="w-3.5 h-3.5 text-sky-600 shrink-0" />
                )}
                <span className={`px-1.5 py-0.5 rounded border text-[10px] font-semibold ${isPdf ? "bg-rose-50 text-rose-700 border-rose-200" : "bg-teal-50 text-teal-700 border-teal-200"}`}>
                  {isPdf ? "PDF" : isExcel ? "Excel" : "File"}
                </span>
                <span className="font-medium text-[#1A284F] truncate max-w-[220px]" title={att.name}>{att.name}</span>
                {att.url && isPdf && (
                  <button
                    type="button"
                    onClick={() => setEmbeddedKpiPdfId((prev) => (prev === att.id ? null : att.id))}
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded border text-[10px] font-semibold transition-colors ${
                      isEmbeddedOpen
                        ? "bg-[#1A284F] text-white border-[#1A284F]"
                        : "bg-sky-50 text-sky-700 hover:bg-sky-100 border-sky-200"
                    }`}
                    title="Buka PDF langsung (embed)"
                  >
                    <Eye className="w-3 h-3" /> {isEmbeddedOpen ? "Tutup PDF" : "Buka PDF"}
                  </button>
                )}
                {att.url && (
                  <button
                    type="button"
                    onClick={() => { void triggerReliableFileDownload(att.url, att.name); }}
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#1A284F]/10 text-[#1A284F] hover:bg-[#1A284F]/20 text-[10px] font-semibold transition-colors"
                    title="Download lampiran"
                  >
                    <Download className="w-3 h-3" /> Download
                  </button>
                )}
                {!submitted && !kpiApproved && !isViewOnly && canDelete && (
                  <button
                    type="button"
                    onClick={() => handleRemoveKpiAttachment(att.id)}
                    className="text-gray-400 hover:text-red-500 transition-colors"
                    title="Hapus lampiran"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
              );
            })}
          </div>
        )}
        {(() => {
          const activePdf = kpiAttachments.find(
            (a) => a.id === embeddedKpiPdfId && (a.mimeType === "application/pdf" || /\.pdf$/i.test(a.name || "")) && a.url,
          );
          if (!activePdf) return null;
          return (
            <EmbeddedPdfPreview
              url={activePdf.url}
              name={activePdf.name}
              height={500}
              onClose={() => setEmbeddedKpiPdfId(null)}
              onExpandModal={() => setPreviewKpiAtt(activePdf)}
            />
          );
        })()}
        {previewKpiAtt && (
          <EvidenceViewerModal
            name={previewKpiAtt.name}
            url={previewKpiAtt.url}
            mimeType={previewKpiAtt.mimeType}
            subtitle="Lampiran KPI Setting"
            onClose={() => setPreviewKpiAtt(null)}
          />
        )}
      </div>
      {showCopyModal && copySource && (
        <CopyKpiFromSourceModal
          sourceLabel={copySource.label}
          targetLabel={isCorporate ? (workspaceLabel?.includes("Unit") || effectiveScopeKey.startsWith("unit") ? "KPI (Unit)" : "KPI Business") : "KPI (Personal)"}
          sourceItems={copySourceItems}
          copiedSourceIds={new Set(items.map((i) => i.copiedFromId).filter((v): v is string => Boolean(v)))}
          resolveSectionLabel={(i) => resolveKpiSectionLabel(i)}
          canCopy={canCreate && !submitted && !kpiApproved && !isViewOnly}
          onCopy={(rows) => {
            setItems((prev) => [...prev, ...mapCopiedKpiRows(rows, prev, !isCorporate)]);
            toast.success(`${rows.length} KPI dari ${copySource.label} berhasil di-copy. Setiap baris dapat diedit atau dihapus.`);
          }}
          onClose={() => setShowCopyModal(false)}
        />
      )}
      {!isCorporate && (
        <ApproverNotesHistory
          employeeId={effectiveOwner.employeeId}
          module="KPI"
          phase="setting"
          title="Catatan dari Approver"
          defaultOpen={false}
        />
      )}

      {showAddModal && isCorporate && (
        <AddCorporateKPIModal
          existingItems={items}
          companyGroup={resolvedKpiCompanyGroup}
          sectionLabel={workspaceLabel?.includes("Unit") || effectiveScopeKey.startsWith("unit") || effectiveScopeKey.startsWith("corporate-unit") ? "KPI (Unit)" : "Business"}
          hideScope={workspaceLabel?.includes("Unit") || effectiveScopeKey.startsWith("unit") || effectiveScopeKey.startsWith("corporate-unit")}
          hideCascading={Boolean(hideCascading) || workspaceLabel?.includes("Unit") || effectiveScopeKey.startsWith("unit") || effectiveScopeKey.startsWith("corporate-unit")}
          onAdd={(item) => setItems((p) => [...p, item])}
          onClose={() => setShowAddModal(false)}
        />
      )}
      {showAddModal && !isCorporate && (
        <AddKPIModal
          existingItems={items}
          ownerUser={effectiveOwner}
          onAdd={(item) => setItems((p) => [...p, item])}
          onClose={() => setShowAddModal(false)}
          hideCascading={
            Boolean(hideCascading) ||
            ["Ka./Wa.Ka.Dept", "Ka./Wa.Ka.Bagian", "Ka./Wa.Ka.Seksi", "Operasional"].includes(
              String(resolveEffectiveUserGrouping(effectiveOwner) ?? "").trim(),
            )
          }
          onSectionCascade={onSectionCascadeChange}
        />
      )}
      {editingSubSectionModal && isCorporate && (
        <AddCorporateKPIModal
          existingItems={items}
          editingItem={editingSubSectionModal.item}
          focusTargetAdjustment={editingSubSectionModal.focusTargetAdjustment}
          companyGroup={resolvedKpiCompanyGroup}
          sectionLabel={workspaceLabel?.includes("Unit") || effectiveScopeKey.startsWith("unit") || effectiveScopeKey.startsWith("corporate-unit") ? "KPI (Unit)" : "Business"}
          hideScope={workspaceLabel?.includes("Unit") || effectiveScopeKey.startsWith("unit") || effectiveScopeKey.startsWith("corporate-unit")}
          hideCascading={Boolean(hideCascading) || workspaceLabel?.includes("Unit") || effectiveScopeKey.startsWith("unit") || effectiveScopeKey.startsWith("corporate-unit")}
          onAdd={(item) => setItems((p) => [...p, item])}
          onSaveEdit={(updated) => {
            setItems((prev) => prev.map((it) => (it.id === updated.id ? { ...updated, _uploadedCheck: validateKpiRowStandard(updated, masterForSection).length > 0 } : it)));
            toast.success(`KPI No. ${updated.no} berhasil diperbarui.`);
          }}
          onClose={() => setEditingSubSectionModal(null)}
        />
      )}
      {editingSubSectionModal && !isCorporate && (
        <AddKPIModal
          existingItems={items}
          ownerUser={effectiveOwner}
          editingItem={editingSubSectionModal.item}
          focusTargetAdjustment={editingSubSectionModal.focusTargetAdjustment}
          onAdd={(item) => setItems((p) => [...p, item])}
          onSaveEdit={(updated) => {
            setItems((prev) => prev.map((it) => (it.id === updated.id ? { ...updated, _uploadedCheck: validateKpiRowStandard(updated, masterForSection).length > 0 } : it)));
            toast.success(`KPI No. ${updated.no} berhasil diperbarui.`);
          }}
          onClose={() => setEditingSubSectionModal(null)}
          hideCascading={
            Boolean(hideCascading) ||
            ["Ka./Wa.Ka.Dept", "Ka./Wa.Ka.Bagian", "Ka./Wa.Ka.Seksi", "Operasional"].includes(
              String(resolveEffectiveUserGrouping(effectiveOwner) ?? "").trim(),
            )
          }
          onSectionCascade={onSectionCascadeChange}
        />
      )}
      {showConfirm && <ConfirmModal onCancel={() => setShowConfirm(false)} onConfirm={handleConfirm} validateMode={useValidateTerms} />}
      {showSuccess && <SuccessModal onClose={handleSuccessClose} validateMode={useValidateTerms} />}
      {draftBlocker.state === "blocked" && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/45 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-7 text-center border border-sky-100">
            <div className="w-14 h-14 rounded-full bg-sky-50 border border-sky-200 flex items-center justify-center mx-auto mb-4">
              <CheckCircle2 className="w-7 h-7 text-sky-600" />
            </div>
            <h3 className="font-bold text-[#1A284F] text-lg mb-2">Tersimpan Otomatis sebagai Draft</h3>
            <p className="text-gray-600 text-sm leading-relaxed mb-6">
              Data KPI Setting yang telah Anda buat (<strong>{items.length} KPI</strong> · Total Bobot{" "}
              <strong>{formatPctNum(totalBobot)}%</strong>) belum di-submit dan telah{" "}
              <strong className="text-sky-700">otomatis disimpan sebagai Draft</strong>. Anda dapat melanjutkan
              pengisian kembali kapan saja saat membuka halaman ini.
            </p>
            <div className="flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => draftBlocker.reset?.()}
                className="px-5 py-2.5 rounded-xl border border-gray-200 text-sm font-semibold text-gray-700 hover:bg-gray-50 transition-colors"
              >
                Tetap di Halaman Ini
              </button>
              <button
                type="button"
                onClick={() => draftBlocker.proceed?.()}
                className="px-5 py-2.5 rounded-xl bg-[#1A284F] text-white text-sm font-semibold hover:bg-[#131d3b] transition-colors"
              >
                OK, Tinggalkan Halaman
              </button>
            </div>
          </div>
        </div>
      )}
      {showEditRequest && (
        <EditRequestModal owner={effectiveOwner}
          onCancel={() => setShowEditRequest(false)}
          onConfirm={() => { setShowEditRequest(false); setShowEditRequestSuccess(true); }}
        />
      )}
      {showEditRequestSuccess && (
        <EditRequestSuccessModal owner={effectiveOwner} onClose={() => { setShowEditRequestSuccess(false); setPendingEditRequest(true); }} />
      )}
      {showTargetEditRequest && (
        <EditTargetRequestModal owner={effectiveOwner}
          items={
            isRsupPersonalWorkspace && !canActorEditRsupSectionA
              ? items.filter((i) => (i.section || "A").toUpperCase() !== "A")
              : items
          }
          onCancel={() => setShowTargetEditRequest(false)}
          onConfirm={async (cat, reason, files, kpis) => {
            const phase1Attachments: TargetEditAttachment[] = [];
            for (const f of files) {
              let url = "";
              try {
                const up = await uploadEvidenceFileToSupabase(f, {
                  employeeId: effectiveOwner.employeeId,
                  employeeName: effectiveOwner.name,
                  companyUnit: effectiveOwner.company,
                  division: effectiveOwner.division || "-",
                  department: effectiveOwner.department || "-",
                  position: effectiveOwner.position || "-",
                  moduleType: "KPI Edit Target Request (Fase 1)",
                  period: "2026",
                  month: "All",
                });
                url = up?.url || "";
              } catch {
                url = "";
              }
              phase1Attachments.push({ name: f.name, size: f.size, type: f.type || "application/octet-stream", url });
            }
            submitTargetEditPhase1({
              owner: effectiveOwner,
              category: cat,
              reason,
              selectedKpiIds: kpis,
              files: phase1Attachments,
            });
            setTargetEditCategory(cat);
            setTargetEditReason(reason);
            setSelectedTargetKpis(kpis);
            setShowTargetEditRequest(false);
            setShowTargetEditSuccess(true);
          }}
        />
      )}
      {showTargetEditSuccess && (
        <EditTargetSuccessModal onClose={() => { setShowTargetEditSuccess(false); setPendingTargetEditRequest(true); }} />
      )}
      {showMonthlyTargetEdit && (
        <MonthlyTargetEditModal
          items={items}
          selectedKpiIds={selectedTargetKpis}
          phase1Category={targetEditCategory}
          phase1Reason={targetEditReason}
          ownerUser={effectiveOwner}
          onClose={() => setShowMonthlyTargetEdit(false)}
          onSubmitted={() => {
            setShowMonthlyTargetEdit(false);
            setTargetEditApproved(false);
            setMonthlyTargetPending(true);
          }}
        />
      )}
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

const TAB_DEFS: { id: KPITab; label: string }[] = [
  { id: "personal",  label: "KPI (Personal)"          },
];

function TabStatusBadge({ ts, useValidate = false }: { ts: TabStatus; useValidate?: boolean }) {
  if (ts === "idle") return null;
  if (ts === "pending") return (
    <span className="ml-2 inline-flex items-center px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-700">
      Pending
    </span>
  );
  if (ts === "pending-target") return (
    <span className="ml-2 inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-700">
      <span className="w-1 h-1 rounded-full bg-amber-500 animate-pulse" />
      Pending {useValidate ? "Validation" : "Approval"}
    </span>
  );
  return (
    <span className="ml-2 inline-flex items-center px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-green-100 text-green-700">
      {useValidate ? "Validated" : "Approved"}
    </span>
  );
}

function StandardKPISettingContent({ personalOnly: personalOnlyProp = false }: { personalOnly?: boolean } = {}) {
  const activeUser = getActiveUser();
  const isDirectorMode = !personalOnlyProp && isDirectorRoleOrGrouping(activeUser);
  const isGmMode = !personalOnlyProp && !isDirectorMode && activeUser.role === "GM";
  const personalOnly = personalOnlyProp || (!isDirectorMode && !isGmMode);
  const defaultFirstTab: KPITab = personalOnly
    ? "personal"
    : isGmMode
    ? "corporate-unit"
    : "corporate";
  const [routeKpiTab, setActiveTab]         = useRouteTab<KPITab>(["corporate", "pak-anton", "corporate-unit", "division", "department", "personal"], defaultFirstTab);
  const activeTab: KPITab                   = personalOnly ? "personal" : routeKpiTab;
  const [personalTabStatus, setPersonalTabStatus]   = useState<TabStatus>("idle");
  const [divisionTabStatus, setDivisionTabStatus]   = useState<TabStatus>("approved");
  const [corporateTabStatus, setCorporateTabStatus] = useState<TabStatus>("idle");
  const [pakAntonTabStatus, setPakAntonTabStatus]   = useState<TabStatus>("idle");
  const [pakAmirTabStatus, setPakAmirTabStatus]     = useState<TabStatus>("idle");
  const copySources = buildKpiCopySources(activeUser);
  const masterFormats = loadMasterKpiFormats<KPISetting>({
    group: CORPORATE_KPI,
    unit: CORPORATE_KPI,
    personal: PERSONAL_KPI,
  });
  const [businessItems, setBusinessItems]           = useState<KPISetting[]>(() => masterFormats.group);
  useEffect(() => {
    const onFmt = () => {
      const latest = loadMasterKpiFormats<KPISetting>({
        group: CORPORATE_KPI,
        unit: CORPORATE_KPI,
        personal: PERSONAL_KPI,
      });
      setBusinessItems(latest.group);
    };
    window.addEventListener(MASTER_KPI_FORMATS_UPDATED_EVENT, onFmt);
    window.addEventListener("pa-db-hydrated", onFmt);
    return () => {
      window.removeEventListener(MASTER_KPI_FORMATS_UPDATED_EVENT, onFmt);
      window.removeEventListener("pa-db-hydrated", onFmt);
    };
  }, []);
  // Pak Anton's live items (after edits/deletions) – used to cascade to Pak Made
  const [pakAntonCurrentItems, setPakAntonCurrentItems] = useState<KPISetting[]>([]);
  // Section-level cascade assignments: section letter → "FC"|"PC"|"CC"|""
  const [sectionCascadeMap, setSectionCascadeMap]   = useState<Record<string, string>>({});
  // Pak Anton editable section bobots (when PC/CC): section letter → bobot string
  const [pakAntonSectionBobots, setPakAntonSectionBobots] = useState<Record<string, string>>({});

  // ── Cascade helper: determine FC/PC/CC type for a business KPI item ──────────
  const SUPERVISOR_ROLE_KEY = "coo"; // COO = Pak Anton (Demo)
  const getCascadeType = (item: KPISetting): "FC" | "PC" | "CC" | null => {
    if (item.cascadingMap) {
      // new modal items: cascadingMap = { roleName: "FC"|"PC"|"CC" }
      const val = item.cascadingMap[SUPERVISOR_ROLE_KEY] ?? item.cascadingMap["COO"] ?? item.cascadingMap["coo"];
      return (val as "FC" | "PC" | "CC") || null;
    }
    // legacy typed items: coo field (COO = Pak Anton)
    const v = (item as unknown as Record<string, unknown>)[SUPERVISOR_ROLE_KEY] as string | undefined;
    return (v as "FC" | "PC" | "CC") || null;
  };

  const tabStatusMap: Record<KPITab, TabStatus> = {
    personal:    personalTabStatus,
    department:  "idle",
    division:    divisionTabStatus,
    corporate:   corporateTabStatus,
    "pak-anton": pakAntonTabStatus,
    "corporate-unit": pakAmirTabStatus,
  };

  // ── Locking logic ────────────────────────────────────────────────────────────
  // corporate (Business) must be Validated to unlock everything else
  const corpValidated   = corporateTabStatus === "approved";
  // pak-anton must be Validated to unlock pak-amir, division, personal
  const pakAntonValidated = pakAntonTabStatus === "approved";
  // pak-amir must be Approved to unlock division, personal
  const pakAmirApproved  = pakAmirTabStatus === "approved";
  // division must be Approved to unlock personal
  const divisionApproved = divisionTabStatus === "approved";

  // ── Cascade helpers ───────────────────────────────────────────────────────────
  const CASCADE_VALUES = ["FC", "PC", "CC"];

  const clearCascadingCols = (item: KPISetting): Partial<KPISetting> => ({
    coo: "", gmVgmIndustry: "", gmVgmPerkebunan: "", gmAsd: "", gmRstm: "", gmGhs: "",
    cascadingMap: undefined,
  });

  // ── Pak Anton initial items (COO = Pak Anton) ─────────────────────────────────
  // Section-level cascade defaults to "FC" when not explicitly set.
  // Priority: 1) Section-level cascade (sectionCascadeMap, default FC)  2) COO column FC/PC/CC
  const RSUP_SCOPES = ["RSUP Group", "RSUP Industry"];
  const getEffectiveSectionCascade = (section: string): string =>
    sectionCascadeMap[section] ?? "FC";
  const pakAntonInitialItems: KPISetting[] = (() => {
    if (!corpValidated) return [];
    return businessItems
      .filter(item => {
        const secCascade = sectionCascadeMap[item.section];
        // Section explicitly set to "" (No Cascade) → exclude all items in this section
        if (secCascade === "") return false;
        const itemCascade = getCascadeType(item);
        // Item cascade is empty / "—" → do NOT copy to level below
        if (!itemCascade || !CASCADE_VALUES.includes(itemCascade)) return false;
        return true;
      })
      .map(item => {
        const secCascade = getEffectiveSectionCascade(item.section);
        const itemCascade = getCascadeType(item);
        const effectiveCascade = (CASCADE_VALUES.includes(itemCascade ?? "") ? itemCascade : secCascade) as "FC" | "PC" | "CC";
        return {
          ...item,
          _cascadeType: effectiveCascade,
          ...clearCascadingCols(item),
        };
      });
  })();

  // ── Pak Made initial items (GM Industry = Pak Made) ──────────────────────────
  // Cascades from Pak Anton's validated items using the gmVgmIndustry column.
  // Items Pak Anton deleted are excluded via pakAntonCurrentItems ID tracking.
  const PAK_MADE_ROLE_KEY = "gmVgmIndustry";
  const getPakMadeCascadeType = (item: KPISetting): "FC" | "PC" | "CC" | null => {
    if (item.cascadingMap) {
      const val = item.cascadingMap[PAK_MADE_ROLE_KEY]
        ?? item.cascadingMap["GM Industry"]
        ?? item.cascadingMap["gmVgmIndustry"];
      return (val as "FC" | "PC" | "CC") || null;
    }
    const v = (item as unknown as Record<string, unknown>)[PAK_MADE_ROLE_KEY] as string | undefined;
    return (v as "FC" | "PC" | "CC") || null;
  };

  const pakAmirInitialItems: KPISetting[] = (() => {
    if (!pakAntonValidated) return [];
    // Build set of IDs still present in Pak Anton's table (respects deletions)
    const pakAntonIds = pakAntonCurrentItems.length > 0
      ? new Set(pakAntonCurrentItems.map((i) => i.id))
      : null; // null = not yet tracked, allow all
    return businessItems
      .filter((item) => {
        // Exclude if Pak Anton deleted it
        if (pakAntonIds && !pakAntonIds.has(item.id)) return false;
        const ct = getPakMadeCascadeType(item);
        return ct === "FC" || ct === "PC" || ct === "CC";
      })
      .map((item) => ({
        ...item,
        _cascadeType: getPakMadeCascadeType(item) as "FC" | "PC" | "CC",
        ...clearCascadingCols(item),
      }));
  })();

  const tabLocked: Record<KPITab, boolean> = {
    corporate:   false,
    "pak-anton": !corpValidated,
    "corporate-unit": isGmMode ? false : (!corpValidated || !pakAntonValidated),
    division:    !corpValidated || !pakAntonValidated || !pakAmirApproved,
    personal:    isDirectorMode || isGmMode ? false : (!corpValidated || !pakAntonValidated || !pakAmirApproved || !divisionApproved),
    department:  false,
  };

  // validate-mode tabs (Business + Pak Anton) use "Validated" terminology
  const useValidateMap: Record<KPITab, boolean> = {
    corporate: !isDirectorMode, "pak-anton": true,
    "corporate-unit": false, division: false, personal: false, department: false,
  };

  const handleTabClick = (id: KPITab) => {
    if (!tabLocked[id]) setActiveTab(id);
  };

  // A locked tab opened directly by URL falls back to the first (always open) tab.
  const activeTabLocked = tabLocked[activeTab];
  useEffect(() => {
    if (typeof window !== "undefined" && window.location.pathname.endsWith("/setting/kpi/pak-amir")) {
      setActiveTab("corporate-unit");
      return;
    }
    if (!personalOnly && activeTabLocked) setActiveTab(isGmMode ? "corporate-unit" : "corporate");
    if (isGmMode && activeTab !== "corporate-unit" && activeTab !== "personal") setActiveTab("corporate-unit");
    if (isDirectorMode && activeTab !== "corporate" && activeTab !== "personal") setActiveTab("corporate");
  }, [personalOnly, activeTabLocked, activeTab, isGmMode, isDirectorMode, setActiveTab]);

  const visibleTabDefs: { id: KPITab; label: string }[] = isDirectorMode
    ? [
        { id: "corporate", label: "KPI (Group)" },
        { id: "personal",  label: "KPI (Personal)" },
      ]
    : isGmMode
    ? [
        { id: "corporate-unit", label: "KPI (Unit)" },
        { id: "personal", label: "KPI (Personal)" },
      ]
    : TAB_DEFS;
  const { isHeaderCollapsed } = useSelectedAppraisalYear();

  return (
    <div className="w-full flex flex-col gap-6">
      {!isHeaderCollapsed && (
        <div>
          <h1 className="text-[28px] font-bold text-[#1A284F] mb-1">KPI Setting</h1>
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-gray-500 text-sm">2026 Performance Appraisal — KPI Configuration</p>
          </div>
        </div>
      )}

      {/* Tab bar */}
      {!personalOnly && <div className="flex gap-1 border-b border-gray-200 flex-wrap">
        {visibleTabDefs.map((tab) => {
          const locked = tabLocked[tab.id];
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => handleTabClick(tab.id)}
              disabled={locked}
              title={locked ? "Tab ini terkunci. Selesaikan dan validasi/setujui tab sebelumnya terlebih dahulu." : undefined}
              className={`flex items-center px-5 py-3 text-sm font-semibold border-b-2 transition-colors ${
                active
                  ? "border-[#1A284F] text-[#1A284F]"
                  : locked
                  ? "border-transparent text-gray-300 cursor-not-allowed"
                  : "border-transparent text-gray-500 hover:text-gray-700 cursor-pointer"
              }`}
            >
              {locked && (
                <svg className="w-3 h-3 mr-1.5 text-gray-300" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 1a4.5 4.5 0 00-4.5 4.5V9H5a2 2 0 00-2 2v6a2 2 0 002 2h10a2 2 0 002-2v-6a2 2 0 00-2-2h-.5V5.5A4.5 4.5 0 0010 1zm3 8V5.5a3 3 0 10-6 0V9h6z" clipRule="evenodd" />
                </svg>
              )}
              {tab.label}
              <TabStatusBadge ts={tabStatusMap[tab.id]} useValidate={useValidateMap[tab.id]} />
            </button>
          );
        })}
      </div>}

      {/* Content */}
      {activeTab === "corporate" && (
        <KPISection
          key="corporate"
          initialItems={masterFormats.group}
          isPersonal={false}
          isCorporate={true}
          useValidateTerms={!isDirectorMode}
          onTabStatusChange={setCorporateTabStatus}
          onItemsChange={setBusinessItems}
          sectionCascadeMap={sectionCascadeMap}
          onSectionCascadeChange={(sec, val) => setSectionCascadeMap((prev) => ({ ...prev, [sec]: val }))}
        />
      )}
      {activeTab === "pak-anton" && (
        <KPISection
          key={`pak-anton-${corpValidated ? "validated" : "pending"}-${businessItems.map(i => `${i.id}:${(i as unknown as Record<string,unknown>)["coo"] ?? ""}:${JSON.stringify(i.cascadingMap ?? {})}`).join("|")}-${JSON.stringify(sectionCascadeMap)}`}
          initialItems={pakAntonInitialItems}
          isPersonal={false}
          isCorporate={true}
          useValidateTerms={true}
          onTabStatusChange={setPakAntonTabStatus}
          onItemsChange={setPakAntonCurrentItems}
          parentSectionCascadeMap={Object.fromEntries(
            Array.from(new Set(businessItems.map(i => i.section))).map(s => [s, sectionCascadeMap[s] ?? "FC"])
          )}
          editedSectionBobots={pakAntonSectionBobots}
          onSectionBobotChange={(sec, val) => setPakAntonSectionBobots((prev) => ({ ...prev, [sec]: val }))}
        />
      )}
      {activeTab === "corporate-unit" && (
        <KPISection
          key={`corporate-unit-${isGmMode ? "gm" : pakAntonValidated ? "validated" : "pending"}-${pakAmirInitialItems.map(i => i.id).join("|")}`}
          initialItems={[]}
          isPersonal={false}
          isCorporate={true}
          hideCascading={true}
          useValidateTerms={false}
          businessScopeKey={isGmMode ? `unit-${activeUser.company}` : "corporate-unit-RSUP"}
          onTabStatusChange={setPakAmirTabStatus}
          copySource={copySources.group}
          workspaceLabel="KPI (Unit)"
        />
      )}
      {activeTab === "division" && (
        <KPISection
          key="division"
          initialItems={[]}
          isPersonal={false}
          isCorporate={true}
          useValidateTerms={false}
          onTabStatusChange={setDivisionTabStatus}
        />
      )}
      {activeTab === "personal" && (
        <KPISection
          key={`personal-${activeUser.employeeId}`}
          initialItems={[]}
          isPersonal={true}
          isCorporate={false}
          divisionApproved={personalOnly || isDirectorMode || isGmMode ? true : divisionApproved}
          useValidateTerms={false}
          hideCascading={personalOnly || isDirectorMode || isGmMode}
          onTabStatusChange={setPersonalTabStatus}
        />
      )}
    </div>
  );
}

interface DelegatedKpiSettingTab {
  id: string;
  label: string;
  kind: "group" | "unit" | "personal";
  owner: ManagedUser;
  access?: DelegationAccess;
  businessScopeKey?: string;
}

export function SupervisorSettingKPIPage({ personalOnly: personalOnlyProp = false }: { personalOnly?: boolean } = {}) {
  const { activeUser, allUsers } = useAuthStore();
  const [, setDelegTick] = useState(0);
  useEffect(() => {
    const r = () => setDelegTick((t) => t + 1);
    window.addEventListener(DELEGATION_EVENT, r);
    window.addEventListener("pa-db-hydrated", r);
    return () => {
      window.removeEventListener(DELEGATION_EVENT, r);
      window.removeEventListener("pa-db-hydrated", r);
    };
  }, []);

  const usersPool = allUsers.length > 0 ? allUsers : loadManagedUsers();
  const receivedDelegations = getReceivedWorkspaceDelegations(activeUser.employeeId, "kpiSetting", usersPool);

  // Bangun daftar tab KPI Setting secara dinamis sesuai ceklist Group & Unit Usaha di User Management + Delegasi aktif:
  // - Penerima delegasi mewarisi hak Create/View/Edit/Delete sesuai Group & Unit Usaha milik pemberi delegasi
  // - User hanya dapat Create KPI Group / KPI Unit yang diceklist pada Setup Fungsi Approval Khusus & Akses Role
  const delegatedTabs: DelegatedKpiSettingTab[] = [];
  for (const d of receivedDelegations) {
    const owner = d.delegator;
    const ownerGroups = getAllowedKpiBusinessGroupsForUser(owner);
    const ownerUnits = getAllowedKpiBusinessUnitsForUser(owner);
    for (const grp of ownerGroups) {
      delegatedTabs.push({
        id: `deleg-${owner.employeeId}-group-${grp}`,
        label: `KPI (Group) · ${grp} · ${owner.name}`,
        kind: "group",
        owner,
        access: d.access,
        businessScopeKey: `corporate-${grp}`,
      });
    }
    for (const unit of ownerUnits) {
      delegatedTabs.push({
        id: `deleg-${owner.employeeId}-unit-${unit}`,
        label: `KPI (Unit) · ${unit} · ${owner.name}`,
        kind: "unit",
        owner,
        access: d.access,
        businessScopeKey: `unit-${unit}`,
      });
    }
    delegatedTabs.push({
      id: `deleg-${owner.employeeId}-personal`,
      label: `KPI (Personal) · ${owner.name}`,
      kind: "personal",
      owner,
      access: d.access,
    });
  }

  const selfGroups = personalOnlyProp ? [] : getAllowedKpiBusinessGroupsForUser(activeUser);
  const selfUnits = personalOnlyProp ? [] : getAllowedKpiBusinessUnitsForUser(activeUser);
  const hasDelegated = delegatedTabs.length > 0;

  const selfTabs: DelegatedKpiSettingTab[] = [];
  for (const grp of selfGroups) {
    selfTabs.push({
      id: `self-${activeUser.employeeId}-group-${grp}`,
      label: hasDelegated ? `KPI (Group) · ${grp} · Saya (${activeUser.name})` : `KPI (Group) — ${grp}`,
      kind: "group",
      owner: activeUser,
      businessScopeKey: `corporate-${grp}`,
    });
  }
  for (const unit of selfUnits) {
    selfTabs.push({
      id: `self-${activeUser.employeeId}-unit-${unit}`,
      label: hasDelegated ? `KPI (Unit) · ${unit} · Saya (${activeUser.name})` : `KPI (Unit) — ${unit}`,
      kind: "unit",
      owner: activeUser,
      businessScopeKey: `unit-${unit}`,
    });
  }
  selfTabs.push({
    id: `self-${activeUser.employeeId}-personal`,
    label: hasDelegated ? `KPI (Personal) · Saya (${activeUser.name})` : "KPI (Personal)",
    kind: "personal",
    owner: activeUser,
  });

  const allTabs = [...delegatedTabs, ...selfTabs];
  if (allTabs.length === 1 && allTabs[0]?.kind === "personal" && !hasDelegated) {
    return <StandardKPISettingContent key={activeUser.employeeId} personalOnly={true} />;
  }
  return <DelegatedKPISettingTabsView tabs={allTabs} actorName={activeUser.name} />;
}

function DelegatedKPISettingTabsView({
  tabs,
  actorName,
}: {
  tabs: DelegatedKpiSettingTab[];
  actorName: string;
}) {
  const [selectedId, setSelectedId] = useState<string>(() => tabs[0]?.id ?? "");
  const [statusByTab, setStatusByTab] = useState<Record<string, TabStatus>>({});
  const [sectionCascadeByTab, setSectionCascadeByTab] = useState<Record<string, Record<string, string>>>({});
  const current = tabs.find((t) => t.id === selectedId) ?? tabs[0];
  const { isHeaderCollapsed } = useSelectedAppraisalYear();

  return (
    <div className="w-full flex flex-col gap-6">
      {!isHeaderCollapsed && (
        <div>
          <h1 className="text-[28px] font-bold text-[#1A284F] mb-1">KPI Setting</h1>
          <p className="text-gray-500 text-sm">
            {tabs.some((t) => t.access)
              ? `2026 Performance Appraisal — Menampilkan ${tabs.length} KPI (${tabs.filter((t) => t.access).length} Delegasi & ${tabs.filter((t) => !t.access).length} Milik Sendiri)`
              : "2026 Performance Appraisal — KPI Configuration"}
          </p>
        </div>
      )}

      <div className="flex gap-1 border-b border-gray-200 flex-wrap">
        {tabs.map((tab) => {
          const isActive = tab.id === current.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSelectedId(tab.id)}
              className={`flex items-center gap-2 px-5 py-3 text-sm font-semibold border-b-2 transition-colors ${
                isActive
                  ? "border-[#1A284F] text-[#1A284F] bg-[#1A284F]/5 rounded-t-lg"
                  : "border-transparent text-gray-500 hover:text-gray-800 hover:bg-gray-50 rounded-t-lg"
              }`}
            >
              <span>{tab.label}</span>
              {tab.access && (
                <span className="rounded-full bg-indigo-100 px-2 py-0.5 text-[10px] font-bold text-indigo-700">
                  Delegasi
                </span>
              )}
              <TabStatusBadge ts={statusByTab[tab.id] ?? "idle"} useValidate={tab.kind === "group"} />
            </button>
          );
        })}
      </div>

      {current && (
        (() => {
          const fmt = loadMasterKpiFormats<KPISetting>({
            group: CORPORATE_KPI,
            unit: CORPORATE_KPI,
            personal: PERSONAL_KPI,
          });
          // DEMO: KPI (Group) tetap sebagai dasar KPI Utama; KPI (Unit)/(Personal) kosong untuk non-Administrator
          const ownerUsesDemo = usesDemoSampleData(current.owner);
          const initByKind =
            current.kind === "group"
              ? resolveSyncedBusinessKpiItems<KPISetting>(current.businessScopeKey || "corporate-RSUP Group", {
                  group: CORPORATE_KPI,
                  unit: CORPORATE_KPI,
                  personal: PERSONAL_KPI,
                })
              : current.kind === "unit"
              ? resolveSyncedBusinessKpiItems<KPISetting>(current.businessScopeKey || `unit-${current.owner.company}`, {
                  group: CORPORATE_KPI,
                  unit: CORPORATE_KPI,
                  personal: PERSONAL_KPI,
                })
              : [];
          return (
        <KPISection
          key={current.id}
          initialItems={initByKind}
          isPersonal={current.kind === "personal"}
          isCorporate={current.kind !== "personal"}
          divisionApproved={true}
          useValidateTerms={current.kind === "group"}
          hideCascading={current.kind === "personal" || current.kind === "unit"}
          ownerUser={current.owner}
          businessScopeKey={current.businessScopeKey}
          delegationAccess={current.access}
          actorName={actorName}
          workspaceLabel={current.label}
          copySource={(() => {
            if (current.kind === "unit") {
              const parsed = parseKpiBusinessSettingScopeKey(current.businessScopeKey || `unit-${current.owner.company}`);
              return buildKpiCopySources(current.owner, parsed.scopeName).group;
            }
            return undefined;
          })()}
          sectionCascadeMap={sectionCascadeByTab[current.id] ?? {}}
          onSectionCascadeChange={(sec, val) =>
            setSectionCascadeByTab((prev) => ({
              ...prev,
              [current.id]: { ...(prev[current.id] ?? {}), [sec]: val },
            }))
          }
          onTabStatusChange={(st) => setStatusByTab((prev) => ({ ...prev, [current.id]: st }))}
        />
          );
        })()
      )}
    </div>
  );
}
