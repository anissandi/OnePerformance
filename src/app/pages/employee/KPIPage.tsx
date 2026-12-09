// @refresh reset
import React, { useState, useRef } from "react";
import { useLocation, useNavigate } from "react-router";
import { DatePickerID } from "../../components/DatePickerID";
import { normalizeDateDDMMYYYY } from "../../utils/dateFormat";
import { formatSubKpiNumberedTag } from "../../utils/kpiSubFormat";
import {
  KPI_COLOR_BAND_OPTIONS,
  computeStabilizeAchievement,
  computeKpiColorBandAchievementPct,
  formatComputedKpiNumber,
  getActiveMonthIndicesForKpi,
  getActiveMonthIndicesForPeriod,
  isKnownKpiColorBandValue,
  isMonthBlockedForKpi,
  isPercentSatuan,
  isPeriodicTrackingType,
  normalizeBlockedMonths,
  normalizeKpiColorBandValue,
  normalizeTrackingPeriod,
  parseFlexibleKpiNumber,
  parseKpiRatioParts,
  parseStabilizeRange,
  resolveKpiColorBandMeta,
  sanitizeKpiNumericInput,
} from "../../utils/kpiNumberAndPeriod";
import {
  calculateAnnualNewsRatio,
  calculateNewsRatioAchievement,
  parseNewsRatio,
  sanitizeNewsRatioInput,
  sumValidNewsRatios,
  validateNewsRatioInput,
} from "../../utils/kpiNewsRatio";
import {
  KPI_ACHIEVEMENT_RATIOS_KEY,
  KPI_SUBMITTED_SNAPSHOTS_KEY,
  latestSubmittedActiveMonth,
  type KpiSubmittedTrackingContext,
} from "../../utils/kpiSubmittedMonth";
import { Plus, X, Eye, Send, CheckCircle2, Edit3, Upload, FileText, Paperclip, AlertTriangle, MessageSquare, ChevronDown, ChevronUp, Lock, LockOpen, FileEdit, UserCircle2, ArrowLeft, Info, RotateCcw, Download } from "lucide-react";
import { loadAllKPIComments, loadKPICommentsForEmployee } from "../shared/kpiCommentsStore";
import { loadMonthlyNotes } from "../shared/kpiMonthlyNotesStore";
import { saveEvidenceFiles, loadEvidenceFiles } from "../shared/kpiEvidenceStore";
import type { StoredEvidenceFile } from "../shared/kpiEvidenceStore";
import { ApproverNotesHistory } from "../../components/ApproverNotesHistory";
import { toast } from "sonner";
import { Tooltip, TooltipContent, TooltipTrigger } from "../../components/ui/tooltip";
import { saveRCASubmission, loadRCASubmissions, submitRCAsForMonths } from "../shared/rcaStore";
import type { StoredMasalahBlock, StoredRCASubmission, StoredRCAActionPlan } from "../shared/rcaStore";
import ExportImportButton from "../../components/ExportImportButton";
import { DualScrollTableContainer } from "../../components/DualScrollTableContainer";
import {
  dispatchTableFullscreen,
  getKpiTableScaleClasses,
  KpiTableDisplayControls,
  type KpiTableScale,
} from "../../components/KpiTableDisplayControls";
import { EXCEL_THEME, exportStyledXLSX, inferSystemCellStyle, parseXLSXMatrix, type StyledExcelCell, type StyledExcelMerge } from "../../utils/excelUtils";
import {
  buildEmployeeIdMatchSet,
  fetchBusinessKpiLive,
  fetchBusinessKpiTrackingLive,
  fetchEmployeeKpiSettingsLive,
  fetchEmployeeKpiTrackingLive,
  fetchEmployeeWorkflowRecordsLive,
  loadPersistedState,
  mergeKvMapRecord,
  readEmployeeKpiSettingSlice,
  refreshKvKeysFromBackend,
  safeGetLocalRaw,
  safeSetLocalJson,
  savePersistedState,
  syncToSupabase,
  uploadEvidenceFileToSupabase,
} from "../../services/supabaseClient";
import { pushEmployeeNotification } from "../../store/notificationStore";
import { DELEGATION_EVENT, getReceivedWorkspaceDelegations, type DelegationAccess } from "../../store/delegationStore";
import { DelegatedWorkspaceBanner } from "../../components/approval/DelegatedWorkspaceBanner";
import {
  getActiveUser,
  getAllowedKpiBusinessGroupsForUser,
  getAllowedKpiBusinessUnitsForUser,
  getGroupCompaniesForUnit,
  getGroupNameForUnit,
  isDirectorRoleOrGrouping,
  loadManagedUsers,
  useAuthStore,
  usesDemoSampleData,
  type ManagedUser,
} from "../../store/authStore";
import {
  cancelSubmittedKpiMeasurement,
  findBestWorkflowRecordForEmployee,
  getKpiMonthStatuses,
  isEmployeeKpiSettingMarkedValidatedInTable,
  loadWorkflowRecords,
  normalizeEmployeeId,
  readTrackedKpiMonthLabels,
  deriveFourStepDisplayStatus,
  resolvePersonalKpiSubmittedContext,
  submitWorkflowModule,
  type EditedKpiCellDiff,
  type KpiMonthState,
} from "../shared/appraisalWorkflowStore";
import { getActiveAppraisalYear, loadLiveModuleActivationList } from "../hr/ModuleActivation";
import { ModuleApprovalStatusBar } from "../../components/ModuleApprovalStatusBar";
import { useSelectedAppraisalYear } from "../../components/appraisalYearContext";
import {
  cancelSubmittedKpiBusinessWorkflow,
  getBusinessKpiMonthStatuses,
  loadBusinessKpiTrackingSnapshot,
  loadKpiBusinessStatus,
  makeKpiBusinessSettingScopeKey,
  makeKpiBusinessTrackingScopeKey,
  resolveBusinessKpiSubmittedContext,
  resolveEffectiveKpiBusinessStage,
  resolveKpiUnitApproverChain,
  saveBusinessKpiTrackingSnapshot,
  submitKpiBusinessWorkflow,
  type KpiBusinessScopeType,
} from "../../store/kpiBusinessWorkflowStore";
import { getMasterUnitsByGroupUidOrName } from "../hr/settings/masterCompanyStore";
import {
  cancelOwnKpiTrackingEditRequest,
  completeKpiTrackingEditSession,
  getLatestKpiTrackingEditForEmployee,
  getStageDisplayLabel,
  KPI_TRACKING_EDIT_EVENT,
  refreshKpiTrackingEditRequestsFromBackend,
  resolveKpiTrackingEditChain,
  submitKpiTrackingEditRequest,
} from "../../store/kpiTrackingEditStore";
import {
  canEditOrTrackRsupSectionA,
  canViewerSeeConfidentialNetProfit,
  enforceRsupPersonalSectionA,
  findRsupOperationalDirector,
  getGroupObjectiveSectionATrackingSource,
  getRsupDirectorValidatedSectionATracking,
  isRsupGroupCompanyUnit,
  isRsupOperationalDirectorUser,
  isSectionAFatalityRow,
  isSectionANetProfitRow,
  syncRsupDirectorSectionAFromBackend,
  type DirectorValidatedSectionATracking,
  type SectionAKpiLike,
} from "../../store/rsupPersonalSectionAStore";

const MOCK_DEADLINE = "2026-06-30";

// ─── RCA Status helpers ────────────────────────────────────────────────────────

export type RCAStatus = "none" | "outstanding" | "closed";

function allActionPlans(sub: StoredRCASubmission): StoredRCAActionPlan[] {
  if (sub.masalahBlocks?.length) {
    return sub.masalahBlocks.flatMap((b) => b.actionPlans);
  }
  return sub.actionPlans;
}

/** Derive RCAStatus from an inline (in-memory) RCAEntry */
function inlineEntryToStatus(entry: RCAEntry): RCAStatus {
  const active = entry.actionPlans.filter((ap) => ap.status !== ("Dibatalkan" as string));
  if (!active.length) return "outstanding";
  return active.every((ap) => ap.status === "Selesai") ? "closed" : "outstanding";
}

/** Derive a 3-state status from a stored RCA submission */
function submissionToStatus(sub: StoredRCASubmission): RCAStatus {
  // Tag RCA tetap kuning (outstanding) sampai RCA benar-benar berstatus Closed
  return sub.approvalStatus === "Closed" ? "closed" : "outstanding";
}

/**
 * Build a map keyed by two strategies:
 *   primary  — sub.key          (e.g. "1__jan26" from KPIPage inline modal)
 *   secondary — kpiIndicator__periode (e.g. "HPP Produksi__Jan" from RCAPage)
 * KPIPage tag render checks primary first, then secondary.
 */
function buildStoredRCAStatusMap(subs: StoredRCASubmission[]): Record<string, RCAStatus> {
  const map: Record<string, RCAStatus> = {};
  for (const sub of subs) {
    const status = submissionToStatus(sub);
    map[sub.key] = status;
    // Secondary index: allows matching by KPI name + short month
    const secondaryKey = `${sub.kpiIndicator}__${sub.periode}`;
    if (secondaryKey !== sub.key) {
      // Don't overwrite a better (closed > outstanding) status from another entry
      const existing = map[secondaryKey];
      if (!existing || (existing === "none") || (existing === "outstanding" && status === "closed")) {
        map[secondaryKey] = status;
      }
    }
  }
  return map;
}

// ─── Types ────────────────────────────────────────────────────────────────────

export type Polaritas = "Maximize" | "Minimize" | "Stabilize";
type PageView = "input" | "preview";

type ComputeSpec =
  | { type: "ratio"; actualIdx: number; targetIdx: number; minimize?: boolean; subPolaritas?: "Maximize" | "Minimize" }
  | { type: "avg"; sourceIdxs: number[] }
  | { type: "ref"; sourceIdx: number }
  | { type: "ratio_score"; negIdx: number; posIdx: number; multiplier: number }
  | { type: "news_ratio"; actualIdx: number; targetIdx: number }
  | { type: "color_band"; actualIdx: number; targetIdx: number }
  | { type: "inverse_ratio"; numIdx: number; denomIdx: number }
  | { type: "threshold"; actualIdx: number; target: number };

interface SubRow {
  label: string;
  bold?: boolean;
  compute?: ComputeSpec;
}

export interface KpiSubConfigItem {
  id: string;
  name: string;
  targetPerMonth?: string;
  satuan?: string;
  polaritas?: "Maximize" | "Minimize";
  monthlyTargets: Record<string, string>;
  blockedMonths?: number[];
  periodicTargetBlock?: boolean;
}

export interface KPIItem {
  no: string;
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
  section: string;
  sectionLabel?: string;
  sectionBobot?: string;
  trackingPeriod?: string;
  periodicTargetBlock?: boolean;
  blockedMonths?: number[];
  subRows: SubRow[];
  /** Per-month target for simple KPIs (mapped to "Target" sub-row) */
  monthlyTargets?: Record<string, string>;
  /** Fixed target value per sub-row index for complex KPIs */
  subRowTargets?: Record<number, string>;
  /** Per-month target map per sub-row index for dynamic "Sub KPI" (2–6 sub-indicators) */
  subRowMonthlyTargets?: Record<number, Record<string, string>>;
  hasKpiSub?: boolean;
  kpiSubCount?: number;
  kpiSubs?: KpiSubConfigItem[];
  /** When true, baseline/target/monthly cells use color bands instead of numbers */
  colorIndicator?: boolean;
  /** "ratio" enables the news-negative / news-positive ratio scoring mode */
  indicatorMode?: "numeric" | "color" | "ratio";
  ratioType?: "default" | "custom" | "news";
  /** Multiplier for ratio score (e.g. 6 for "6:1") */
  ratioMultiplier?: number;
  ratioPositiveLabel?: string;
  ratioNegativeLabel?: string;
}

// ─── Color Indicator helpers (KPI Tracking) ───────────────────────────────────

const KPI_COLOR_BANDS = KPI_COLOR_BAND_OPTIONS;

function kpiColorBandMeta(v: string) { return resolveKpiColorBandMeta(v); }
function kpiBaselineColorMeta(v: string) { return resolveKpiColorBandMeta(v); }
function computeColorBandAchievementPct(actualBand: string, targetBand: string): number | null {
  return computeKpiColorBandAchievementPct(actualBand, targetBand);
}

type CellKey = string; // `${kpiNo}__${subIdx}`

type StatusPerbaikan = "Belum dilaksanakan" | "Sedang dilaksanakan" | "Selesai";

interface RCAActionPlan {
  id: string;
  action: string;
  targetDate: string;
  pic: string;
  status: StatusPerbaikan;
  actualCompletionDate?: string;
  keterangan: string[];
  output: string[];
  evidence: string[];
}

interface RCAEntry {
  periode: string;
  kpi: string;
  satuan: string;
  baseline: string;
  target: string;
  actual: string;
  masalahUtama: string[];
  kenapaA: string;
  kenapaB: string;
  kenapaC: string;
  actionPlans: RCAActionPlan[];
}

// Keyed by `${kpiNo}__${monthId}`
type RCAMap = Record<string, RCAEntry>;

const RCA_STATUS_OPTIONS: StatusPerbaikan[] = [
  "Belum dilaksanakan", "Sedang dilaksanakan", "Selesai",
];

const RCA_STATUS_STYLE: Record<StatusPerbaikan, string> = {
  "Belum dilaksanakan": "bg-red-100 text-red-700",
  "Sedang dilaksanakan": "bg-yellow-100 text-yellow-700",
  "Selesai": "bg-green-100 text-green-700",
};

function newRCAAction(): RCAActionPlan {
  return { id: Math.random().toString(36).slice(2), action: "", targetDate: "", pic: "", status: "Belum dilaksanakan", actualCompletionDate: "", keterangan: [], output: [], evidence: [] };
}

interface PendingRCA {
  rcaKey: string;
  kpiNo: string;
  subIdx?: number;
  monthId: string;
  monthLabel: string;
  kpiName: string;
  achievementPct: number;
  // auto-fill from KPI master + cellsMap
  satuan: string;
  baseline: string;
  target: string;
  /** Target tahunan dari kolom Target pada baris KPI di KPI Tracking */
  targetYearly: string;
  actual: string;
}

export interface MonthEntry {
  id: string;
  label: string;
  cells: Record<CellKey, string>;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

const ck = (no: string, subIdx: number): CellKey => `${no}__${subIdx}`;

function parseNum(s: string): number | null {
  return parseFlexibleKpiNumber(s);
}

function formatPct(n: number, fullPrecision = false): string {
  return (fullPrecision ? String(n) : n.toFixed(1)) + "%";
}

/**
 * Perhitungan persentase pencapaian sesuai Polaritas indikator (Maximize / Minimize / Stabilize)
 * agar tidak pernah memicu RCA yang salah:
 * - Minimize: actual <= target => 100%, actual > target => (target / actual) * 100
 * - Maximize: (actual / target) * 100 (bila target === 0: actual >= 0 => 100%, else 0%)
 * - Stabilize: mendukung target rentang "min - max" (100% selama di dalam rentang) maupun nilai tunggal T
 *   (100% dalam toleransi ±5%; menurun proporsional di luar toleransi).
 */
export function computePolaritasAchievementPct(
  actual: number,
  targetRaw: string,
  targetNum: number,
  polaritas: Polaritas = "Maximize",
  specMinimize?: boolean,
  subPolaritas?: "Maximize" | "Minimize",
): number {
  const effectivePol: Polaritas = subPolaritas
    ? subPolaritas
    : polaritas === "Stabilize"
    ? "Stabilize"
    : specMinimize
    ? "Minimize"
    : polaritas;
  if (effectivePol === "Stabilize") {
    const range = parseStabilizeRange(targetRaw);
    if (range) {
      const { lo, hi } = range;
      if (actual >= lo && actual <= hi) return 100;
      if (actual < lo) return lo === 0 ? 0 : Math.max(0, (actual / lo) * 100);
      return actual === 0 ? 0 : Math.max(0, (hi / actual) * 100);
    }
    const ratio = computeStabilizeAchievement(actual, targetNum);
    return ratio === null ? NaN : ratio * 100;
  }
  if (effectivePol === "Minimize") {
    if (targetNum === 0) return actual <= 0 ? 100 : 0;
    return actual <= targetNum ? 100 : Math.max(0, (targetNum / actual) * 100);
  }
  if (targetNum === 0) return actual >= 0 ? 100 : 0;
  return Math.max(0, (actual / targetNum) * 100);
}

/**
 * Menentukan apakah suatu baris komputasi KPI Tracking memicu kewajiban RCA:
 * - Polaritas Stabilize (target angka tunggal): toleransi ±5% (0.95*T <= actual <= 1.05*T) tidak memicu RCA;
 *   di luar ±5% (< 95% atau > 105% dari target) memicu RCA.
 * - Polaritas Maximize / Minimize / lainnya: memicu RCA apabila % Pencapaian < 100%.
 */
function applyCellUpdateWithNewsParts(
  prevMonthCells: Record<CellKey, string>,
  key: CellKey,
  val: string,
  kpiItems?: KPIItem[],
): Record<CellKey, string> {
  const next: Record<CellKey, string> = { ...prevMonthCells, [key]: val };
  const [kpiNo] = key.split("__");
  const matched = kpiItems?.find((k) => k.no === kpiNo);
  const isNews = matched ? matched.ratioType === "news" : false;
  if (isNews) {
    const parsed = parseNewsRatio(val);
    if (parsed) {
      next[`${key}__pos` as CellKey] = String(parsed.positive);
      next[`${key}__neg` as CellKey] = String(parsed.negative);
    } else {
      delete next[`${key}__pos` as CellKey];
      delete next[`${key}__neg` as CellKey];
    }
  }
  return next;
}

function reconstructNewsRatioCellString(monthCells: Record<string, string> | undefined, key: CellKey): string {
  if (!monthCells) return "";
  const raw = String(monthCells[key] ?? "").trim();
  if (raw) return raw;
  const pos = String(monthCells[`${key}__pos`] ?? "").trim();
  const neg = String(monthCells[`${key}__neg`] ?? "").trim();
  return pos && neg ? `${pos}:${neg}` : "";
}

export function doesKpiSubRowRequireRca(
  kpi: KPIItem,
  subIdx: number,
  getRaw: (idx: number) => string,
  computedValStr?: string,
): boolean {
  const sub = kpi.subRows[subIdx];
  if (!sub?.compute || sub.compute.type === "avg") return false;
  const spec = sub.compute;
  if (spec.type === "news_ratio") {
    const rawAct = getRaw(spec.actualIdx).trim();
    const rawTgt = (getRaw(spec.targetIdx) || kpi.target2026 || "").trim();
    if (!rawAct || !rawTgt) return false;
    const ach = calculateNewsRatioAchievement(kpi.baseline2025, rawTgt, rawAct);
    return ach === 0;
  }
  const effectivePol: Polaritas =
    spec.type === "ratio" && spec.subPolaritas
      ? spec.subPolaritas
      : kpi.polaritas === "Stabilize"
      ? "Stabilize"
      : spec.type === "ratio" && spec.minimize
      ? "Minimize"
      : kpi.polaritas;
  if (effectivePol === "Stabilize" && spec.type === "ratio") {
    const rawTarget = getRaw(spec.targetIdx).trim();
    const range = parseStabilizeRange(rawTarget);
    const actual = parseNum(getRaw(spec.actualIdx));
    if (actual === null) return false;
    if (range) {
      const { lo, hi } = range;
      return actual < lo || actual > hi;
    }
    const target = parseNum(rawTarget);
    const achievement = computeStabilizeAchievement(actual, target);
    return achievement !== null && achievement < 1;
  }
  const valStr = computedValStr ?? computeCell(kpi.subRows, getRaw, subIdx, kpi.polaritas, false, kpi.baseline2025);
  const n = parseNum(valStr);
  return n !== null && n < 100;
}

/**
 * Metadata spesifik sub-item untuk KPI yang memiliki lebih dari 1 item dalam 1 baris perspektif/KPI
 * (contoh: KPI 3 memiliki Biaya Listrik & Biaya Steam; KPI 4a memiliki 4 item; KPI 4b memiliki 2 item).
 */
export function getKpiSubItemMeta(
  kpi: KPIItem,
  subIdx: number,
  monthId: string,
): {
  isMultiItem: boolean;
  rcaKey: string;
  legacyRcaKey: string;
  itemKpiName: string;
  subItemShortLabel: string;
  itemBaseline: string;
  itemTargetYearly: string;
} {
  const baseTitle = kpi.kpi.split("\n")[0].replace(/:\s*$/, "").trim();
  const legacyRcaKey = `${kpi.no}__${monthId}`;
  const nonAvgComputed = kpi.subRows
    .map((s, idx) => ({ s, idx }))
    .filter(({ s }) => Boolean(s.compute && s.compute.type !== "avg"));
  const isMultiItem = nonAvgComputed.length > 1;
  const sub = kpi.subRows[subIdx];
  const spec = sub?.compute;
  if (!isMultiItem || !spec) {
    return {
      isMultiItem: false,
      rcaKey: legacyRcaKey,
      legacyRcaKey,
      itemKpiName: kpi.kpi.split("\n")[0].trim(),
      subItemShortLabel: baseTitle,
      itemBaseline: kpi.baseline2025,
      itemTargetYearly: kpi.target2026,
    };
  }
  let actualLabel = sub.label.replace(/^%\s*Pencapaian\s*/i, "").trim();
  let targetRowIdx = -1;
  if (spec.type === "ratio") {
    actualLabel = kpi.subRows[spec.actualIdx]?.label ?? actualLabel;
    targetRowIdx = spec.targetIdx;
  }
  const cleanSubLabel = actualLabel.replace(/^Actual\s+/i, "").trim();
  const itemKpiName = `${baseTitle} — ${actualLabel}`;
  // Coba baca baseline spesifik sub-item dari kolom keterangan bila tersedia (mis. "Listrik: 1,799.77")
  let itemBaseline = kpi.baseline2025;
  if (kpi.keterangan) {
    const lines = kpi.keterangan.split("\n");
    const token = cleanSubLabel.replace(/^Biaya\s+/i, "").replace(/^(Eff|IP)\s+/i, "").trim().toLowerCase();
    const matchedLine = lines.find((ln) => token && ln.toLowerCase().includes(`${token}:`));
    if (matchedLine) {
      const extracted = matchedLine.split(":").slice(1).join(":").trim();
      if (extracted && extracted !== "—") itemBaseline = extracted;
    }
  }
  // Target (Yearly) RCA = nilai kolom "Target" pada baris KPI (subject KPI) di tabel KPI Tracking
  void targetRowIdx;
  const itemTargetYearly = kpi.target2026;
  return {
    isMultiItem: true,
    rcaKey: `${kpi.no}__sub${subIdx}__${monthId}`,
    legacyRcaKey,
    itemKpiName,
    subItemShortLabel: actualLabel,
    itemBaseline,
    itemTargetYearly,
  };
}

export function findMatchingRcaForSubItem(
  submissions: StoredRCASubmission[],
  kpi: KPIItem,
  subIdx: number,
  month: { id: string; label: string },
): StoredRCASubmission | undefined {
  const meta = getKpiSubItemMeta(kpi, subIdx, month.id);
  const shortEn = month.label.replace(/-\d{2}$/, "").toLowerCase();
  const shortId = toIdShortPeriode(month.label).toLowerCase();
  const exactByKey = submissions.find((s) => s.key === meta.rcaKey);
  if (exactByKey) return exactByKey;
  const targetNameLc = meta.itemKpiName.trim().toLowerCase();
  const shortSubLc = meta.subItemShortLabel.trim().toLowerCase();
  const byNameAndMonth = submissions.find((s) => {
    const sMonthOk =
      (s.monthLabel ?? "").toLowerCase() === month.label.toLowerCase() ||
      s.periode.toLowerCase() === shortEn ||
      s.periode.toLowerCase() === shortId;
    if (!sMonthOk) return false;
    const ind = s.kpiIndicator.trim().toLowerCase();
    if (ind === targetNameLc) return true;
    if (meta.isMultiItem) {
      return Boolean(shortSubLc && ind === shortSubLc);
    }
    return ind === kpi.kpi.split("\n")[0].trim().toLowerCase();
  });
  if (byNameAndMonth) return byNameAndMonth;
  // Fallback ke key tanpa subIdx hanya untuk KPI single-item
  if (!meta.isMultiItem) {
    return submissions.find((s) => s.key === meta.legacyRcaKey);
  }
  return undefined;
}

// Compute a single cell value given sub-row specs and a value-getter
export function computeCell(
  subRows: SubRow[],
  getRaw: (idx: number) => string,
  subIdx: number,
  polaritas: Polaritas = "Maximize",
  fullPrecision = false,
  kpiBaseline?: string,
): string {
  const sub = subRows[subIdx];
  if (!sub.compute) return "";

  const getVal = (idx: number): string => {
    const s = subRows[idx];
    if (s.compute) return computeCell(subRows, getRaw, idx, polaritas, fullPrecision, kpiBaseline);
    return getRaw(idx);
  };

  const spec = sub.compute;

  if (spec.type === "ratio") {
    const rowPol: Polaritas = spec.subPolaritas ?? polaritas;
    const rawTarget = getRaw(spec.targetIdx);
    const target = parseNum(rawTarget);
    const isRangeStabilize = rowPol === "Stabilize" && parseStabilizeRange(rawTarget) !== null;
    if (target === null && !isRangeStabilize) return "—"; // target belum diisi → tidak dapat dihitung
    const actual = parseNum(getRaw(spec.actualIdx));
    if (actual === null) return rowPol === "Stabilize" ? "—" : "0%";
    const pct = computePolaritasAchievementPct(actual, rawTarget, target ?? 0, rowPol, spec.minimize, spec.subPolaritas);
    return Number.isFinite(pct) ? formatPct(pct, fullPrecision) : "—";
  }

  if (spec.type === "avg") {
    const hasExplicitSubPol = spec.sourceIdxs.some((i) => {
      const cs = subRows[i]?.compute;
      return cs?.type === "ratio" && Boolean(cs.subPolaritas);
    });
    const avgStabilize = polaritas === "Stabilize" && !hasExplicitSubPol;
    const vals = spec.sourceIdxs
      .map((i) => parseNum(avgStabilize ? computeCell(subRows, getRaw, i, polaritas, true, kpiBaseline) : getVal(i)))
      .filter((v): v is number => v !== null);
    if (!vals.length) return "—";
    if (avgStabilize && vals.length !== spec.sourceIdxs.length) return "—";
    return formatPct(vals.reduce((a, b) => a + b, 0) / vals.length, fullPrecision);
  }

  if (spec.type === "ref") {
    return getVal(spec.sourceIdx);
  }

  if (spec.type === "ratio_score") {
    const negRaw = getRaw(spec.negIdx);
    if (!negRaw) return "—";
    const neg = parseNum(negRaw) ?? 0;
    const pos = parseNum(getRaw(spec.posIdx)) ?? 0;
    if (neg === 0) return "100%";
    const tgtIdx = subRows.findIndex((s) => !s.compute && s.label.toLowerCase().startsWith("target"));
    const tgtRatioRaw = tgtIdx >= 0 ? getRaw(tgtIdx) : "";
    const parsedRatio = parseKpiRatioParts(tgtRatioRaw);
    const mult = parsedRatio ? parsedRatio.multiplier : spec.multiplier;
    return pos + 1e-9 >= neg * mult ? "100%" : "0%";
  }

  if (spec.type === "news_ratio") {
    const actRaw = getRaw(spec.actualIdx).trim();
    const tgtRaw = getRaw(spec.targetIdx).trim();
    if (!actRaw || !tgtRaw) return "—";
    const ratio = calculateNewsRatioAchievement(kpiBaseline ?? "1:1", tgtRaw, actRaw);
    return ratio === null ? "—" : formatPct(ratio * 100, fullPrecision);
  }

  if (spec.type === "color_band") {
    const actBand = getRaw(spec.actualIdx).trim();
    const tgtBand = getRaw(spec.targetIdx).trim();
    if (!actBand) return "—";
    const pct = computeColorBandAchievementPct(actBand, tgtBand);
    return pct !== null ? formatPct(pct, fullPrecision) : "—";
  }

  return "—";
}

// Compute the Total value for a sub-row across all months
export function computeTotal2026(
  kpi: KPIItem,
  subIdx: number,
  allCells: Record<string, Record<CellKey, string>>,
  months: MonthEntry[],
  fullPrecision = false,
  submittedContext?: KpiSubmittedTrackingContext,
): string {
  const sub = kpi.subRows[subIdx];
  if (kpi.formula === "Nilai Akhir" && submittedContext) {
    if (sub.compute?.type === "avg") {
      const vals = sub.compute.sourceIdxs
        .map((i) => parseNum(computeTotal2026(kpi, i, allCells, months, fullPrecision || kpi.polaritas === "Stabilize", submittedContext)))
        .filter((v): v is number => v !== null);
      if (!vals.length || (kpi.polaritas === "Stabilize" && vals.length !== sub.compute.sourceIdxs.length)) return "—";
      return formatPct(vals.reduce((a, b) => a + b, 0) / vals.length, fullPrecision);
    }
    if (sub.compute?.type === "ref") {
      return computeTotal2026(kpi, sub.compute.sourceIdx, allCells, months, fullPrecision, submittedContext);
    }
    const subCfg = kpi.hasKpiSub && Array.isArray(kpi.kpiSubs) ? kpi.kpiSubs[Math.floor(subIdx / 3)] : undefined;
    const periodSpec = subCfg
      ? {
          trackingPeriod: kpi.trackingPeriod,
          periodicTargetBlock: subCfg.periodicTargetBlock ?? kpi.periodicTargetBlock,
          blockedMonths: subCfg.blockedMonths ?? kpi.blockedMonths,
          monthlyTargets: subCfg.monthlyTargets,
        }
      : kpi;
    const chosenMonth = latestSubmittedActiveMonth(
      months,
      submittedContext.submittedMonthLabels,
      submittedContext.year ?? 2026,
      periodSpec,
    );
    if (!chosenMonth) return "—";
    const isRevMonth = Boolean(submittedContext.revisionMonthLabels?.has(chosenMonth.label));
    const snapForChosen = submittedContext.submittedCellsByMonthLabel?.[chosenMonth.label];
    if (isRevMonth && !snapForChosen) return "—";
    const chosenCells = snapForChosen ?? allCells[chosenMonth.id] ?? {};
    const getChosenRaw = (idx: number): string => {
      const key = ck(kpi.no, idx);
      const stored = kpi.ratioType === "news"
        ? reconstructNewsRatioCellString(chosenCells, key)
        : String(chosenCells[key] ?? "");
      const sr = kpi.subRows[idx];
      if (sr && !sr.compute && sr.label.toLowerCase().startsWith("target") && !stored.trim()) {
        return resolveKpiSubRowMonthTarget(kpi, idx, chosenMonth.label);
      }
      return stored;
    };
    if (sub.compute) {
      if (sub.compute.type === "ratio") {
        const actVal = parseNum(getChosenRaw(sub.compute.actualIdx));
        if (actVal === null) return "—";
      }
      return computeCell(kpi.subRows, getChosenRaw, subIdx, kpi.polaritas, fullPrecision, kpi.baseline2025);
    }
    const rawVal = getChosenRaw(subIdx).trim();
    return rawVal || "—";
  }

  const activeMonths =
    sub.compute?.type === "avg"
      ? months.filter((m) => !isMonthBlockedForKpi(kpi, m.label))
      : months.filter((m) => !isMonthBlockedForKpiSubRow(kpi, subIdx, m.label));
  const blockedTrackedCount = months.length - activeMonths.length;

  if (sub.compute) {
    // For computed rows, aggregate the source actual/target across months then recompute
    const spec = sub.compute;

    if (spec.type === "ratio") {
      const rowPol: Polaritas = spec.subPolaritas ?? kpi.polaritas;
      // Only consider months that have a target configured
      const monthData = activeMonths
        .map((m) => {
          const rawTarget = (allCells[m.id]?.[ck(kpi.no, spec.targetIdx)] ?? "") || resolveKpiSubRowMonthTarget(kpi, spec.targetIdx, m.label);
          const range = rowPol === "Stabilize" ? parseStabilizeRange(rawTarget) : null;
          const isRangeStabilize = range !== null;
          const target = parseNum(rawTarget);
          if (target === null && !isRangeStabilize) return null;
          const actual = parseNum(allCells[m.id]?.[ck(kpi.no, spec.actualIdx)] ?? "");
          return { actual, target: target ?? 0, rawTarget, range, hasActual: actual !== null };
        })
        .filter((v): v is { actual: number | null; target: number; rawTarget: string; range: ReturnType<typeof parseStabilizeRange>; hasActual: boolean } => v !== null);
      if (!monthData.length || (rowPol === "Stabilize" && monthData.length !== activeMonths.length)) return "—";

      // If any configured month has no actual → 0%
      if (monthData.some((v) => !v.hasActual || (rowPol === "Stabilize" && (v.actual! < 0 || (!v.range && v.target < 0))))) return rowPol === "Stabilize" ? "—" : "0%";

      const actuals = monthData.map((v) => v.actual as number);
      const totalPeriods = monthData.length + blockedTrackedCount;

      if (!kpi.subRowTargets && rowPol === "Stabilize" && monthData.every((v) => v.range !== null)) {
        let ytdAct: number;
        let ytdRangeRaw: string;
        if (kpi.formula === "Jumlah") {
          ytdAct = actuals.reduce((s, v) => s + v, 0);
          const sumLo = monthData.reduce((s, v) => s + v.range!.lo, 0);
          const sumHi = monthData.reduce((s, v) => s + v.range!.hi, 0);
          ytdRangeRaw = `${sumLo}-${sumHi}`;
        } else if (kpi.formula === "Nilai Akhir") {
          const lastMonthEntry = months[months.length - 1];
          const isLastBlocked = Boolean(lastMonthEntry && isMonthBlockedForKpiSubRow(kpi, subIdx, lastMonthEntry.label));
          ytdAct = isLastBlocked ? 0 : actuals[actuals.length - 1];
          ytdRangeRaw = isLastBlocked ? "0-0" : monthData[monthData.length - 1].rawTarget;
        } else {
          ytdAct = actuals.reduce((s, v) => s + v, 0) / totalPeriods;
          const avgLo = monthData.reduce((s, v) => s + v.range!.lo, 0) / totalPeriods;
          const avgHi = monthData.reduce((s, v) => s + v.range!.hi, 0) / totalPeriods;
          ytdRangeRaw = `${avgLo}-${avgHi}`;
        }
        const pct = computePolaritasAchievementPct(ytdAct, ytdRangeRaw, 0, "Stabilize", spec.minimize);
        return Number.isFinite(pct) ? formatPct(pct, fullPrecision) : "—";
      }

      if (!kpi.subRowTargets) {
        // Simple KPI: YTD actual / YTD target sesuai Formula Setahun (Jumlah / Nilai Akhir / Rata-Rata)
        // Bulan Inactive tetap dihitung bernilai 0 pada pembilang maupun pembagi
        let ytdActual: number;
        let ytdTarget: number;
        let ytdTargetRaw: string;
        if (kpi.formula === "Jumlah") {
          ytdActual = actuals.reduce((s, v) => s + v, 0);
          ytdTarget = monthData.reduce((s, v) => s + v.target, 0);
          ytdTargetRaw = String(ytdTarget);
        } else if (kpi.formula === "Nilai Akhir") {
          const lastMonthEntry = months[months.length - 1];
          const isLastBlocked = Boolean(lastMonthEntry && isMonthBlockedForKpiSubRow(kpi, subIdx, lastMonthEntry.label));
          ytdActual = isLastBlocked ? 0 : actuals[actuals.length - 1];
          ytdTarget = isLastBlocked ? 0 : monthData[monthData.length - 1].target;
          ytdTargetRaw = isLastBlocked ? "0" : (monthData[monthData.length - 1].rawTarget || String(ytdTarget));
        } else {
          ytdActual = actuals.reduce((s, v) => s + v, 0) / totalPeriods;
          ytdTarget = monthData.reduce((s, v) => s + v.target, 0) / totalPeriods;
          const allSameRaw = monthData.every((v) => v.rawTarget.trim() === monthData[0].rawTarget.trim());
          ytdTargetRaw = blockedTrackedCount === 0 && allSameRaw && monthData[0].rawTarget ? monthData[0].rawTarget : String(ytdTarget);
        }
        const pct = computePolaritasAchievementPct(ytdActual, ytdTargetRaw, ytdTarget, rowPol, spec.minimize, spec.subPolaritas);
        return Number.isFinite(pct) ? formatPct(pct, fullPrecision) : "—";
      }

      // Complex KPI: sum actuals / sum targets
      const totalActual = actuals.reduce((s, v) => s + v, 0);
      const totalTarget = monthData.reduce((s, v) => s + v.target, 0);
      const pct = computePolaritasAchievementPct(totalActual, String(totalTarget), totalTarget, rowPol, spec.minimize, spec.subPolaritas);
      return Number.isFinite(pct) ? formatPct(pct, fullPrecision) : "—";
    }

    if (spec.type === "avg") {
      const hasSubPol = spec.sourceIdxs.some((i) => {
        const cs = kpi.subRows[i]?.compute;
        return cs?.type === "ratio" && Boolean(cs.subPolaritas);
      });
      const avgStabilize = kpi.polaritas === "Stabilize" && !hasSubPol;
      // Check if any source ratio sub-row has a missing actual in any configured month
      const anyMissingActual = spec.sourceIdxs.some((i) => {
        const srcSub = kpi.subRows[i];
        if (!srcSub.compute || srcSub.compute.type !== "ratio") return false;
        const rs = srcSub.compute;
        return activeMonths.some((m) => {
          if (isMonthBlockedForKpiSubRow(kpi, i, m.label)) return false;
          const target = parseNum((allCells[m.id]?.[ck(kpi.no, rs.targetIdx)] ?? "") || resolveKpiSubRowMonthTarget(kpi, rs.targetIdx, m.label));
          if (target === null) return false; // month not configured → skip
          return parseNum(allCells[m.id]?.[ck(kpi.no, rs.actualIdx)] ?? "") === null;
        });
      });
      if (anyMissingActual) return avgStabilize ? "—" : "0%";

      const vals = spec.sourceIdxs
        .map((i) => parseNum(computeTotal2026(kpi, i, allCells, months, fullPrecision || avgStabilize)))
        .filter((v): v is number => v !== null);
      if (!vals.length || (avgStabilize && vals.length !== spec.sourceIdxs.length)) return "—";
      return formatPct(vals.reduce((a, b) => a + b, 0) / vals.length, fullPrecision);
    }

    if (spec.type === "ref") {
      return computeTotal2026(kpi, spec.sourceIdx, allCells, activeMonths, fullPrecision);
    }

    if (spec.type === "ratio_score") {
      const scores = activeMonths
        .map((m): number | null => {
          const negRaw = allCells[m.id]?.[ck(kpi.no, spec.negIdx)] ?? "";
          if (!negRaw) return null;
          const neg = parseNum(negRaw) ?? 0;
          const pos = parseNum(allCells[m.id]?.[ck(kpi.no, spec.posIdx)] ?? "") ?? 0;
          if (neg === 0) return 100;
          const tgtIdx = kpi.subRows.findIndex((s) => !s.compute && s.label.toLowerCase().startsWith("target"));
          const tgtRatioRaw = (tgtIdx >= 0 ? allCells[m.id]?.[ck(kpi.no, tgtIdx)] : "") || resolveKpiMonthTarget(kpi, m.label);
          const parsedRatio = parseKpiRatioParts(tgtRatioRaw);
          const mult = parsedRatio ? parsedRatio.multiplier : spec.multiplier;
          return pos + 1e-9 >= neg * mult ? 100 : 0;
        })
        .filter((v): v is number => v !== null);
      if (!scores.length) return "—";
      const avg = scores.reduce((a, b) => a + b, 0) / scores.length;
      return formatPct(avg);
    }

    if (spec.type === "news_ratio") {
      const monthlyActuals = activeMonths.map((m) =>
        reconstructNewsRatioCellString(allCells[m.id], ck(kpi.no, spec.actualIdx)),
      );
      const annualTarget =
        kpi.target2026.trim() ||
        activeMonths
          .map((m) => (allCells[m.id]?.[ck(kpi.no, spec.targetIdx)] ?? "") || resolveKpiMonthTarget(kpi, m.label))
          .find((t) => Boolean(t.trim())) ||
        "";
      const annualRes = calculateAnnualNewsRatio(kpi.baseline2025, annualTarget, monthlyActuals);
      return annualRes === null ? "—" : formatPct(annualRes.achievement * 100, fullPrecision);
    }

    if (spec.type === "color_band") {
      const scores = activeMonths
        .map((m): number | null => {
          const actBand = (allCells[m.id]?.[ck(kpi.no, spec.actualIdx)] ?? "").trim();
          const tgtBand = ((allCells[m.id]?.[ck(kpi.no, spec.targetIdx)] ?? "") || resolveKpiMonthTarget(kpi, m.label)).trim();
          return computeColorBandAchievementPct(actBand, tgtBand);
        });
      if (!scores.length || scores.some((score) => score === null)) return "—";
      const validScores = scores as number[];
      const finalPct =
        kpi.formula === "Nilai Akhir"
          ? validScores[validScores.length - 1]
          : validScores.reduce((a, b) => a + b, 0) / validScores.length;
      return formatPct(finalPct, fullPrecision);
    }

    return "—";
  }

  // Color-band & Ratio-mask editable/target rows: tampilkan nilai terakhir / mask
  const isTargetRow = sub.label.toLowerCase().startsWith("target");
  if (kpi.ratioType === "news") {
    if (isTargetRow) {
      return kpi.target2026.trim() || "—";
    }
    const monthlyActuals = activeMonths.map((m) =>
      reconstructNewsRatioCellString(allCells[m.id], ck(kpi.no, subIdx)),
    );
    const sumCounts = sumValidNewsRatios(monthlyActuals);
    return sumCounts ? `${sumCounts.positive}:${sumCounts.negative}` : "—";
  }
  if (kpi.colorIndicator || kpi.indicatorMode === "color") {
    const rawStrs = activeMonths
      .map((m) =>
        isTargetRow
          ? ((allCells[m.id]?.[ck(kpi.no, subIdx)] ?? "") || resolveKpiMonthTarget(kpi, m.label)).trim()
          : (allCells[m.id]?.[ck(kpi.no, subIdx)] ?? "").trim(),
      )
      .filter(Boolean);
    return rawStrs.length > 0 ? rawStrs[rawStrs.length - 1] : "—";
  }
  if (kpi.indicatorMode === "ratio" && isTargetRow) {
    const rawStrs = activeMonths
      .map((m) => ((allCells[m.id]?.[ck(kpi.no, subIdx)] ?? "") || resolveKpiMonthTarget(kpi, m.label)).trim())
      .filter(Boolean);
    return rawStrs.length > 0 ? rawStrs[rawStrs.length - 1] : (kpi.target2026 || "—");
  }

  // Editable rows: aggregate raw values
  const rawSamples: string[] = [];
  const rawVals = activeMonths.map((m) => {
    const raw = isTargetRow
      ? (allCells[m.id]?.[ck(kpi.no, subIdx)] ?? "") || resolveKpiSubRowMonthTarget(kpi, subIdx, m.label)
      : (allCells[m.id]?.[ck(kpi.no, subIdx)] ?? "");
    if (String(raw ?? "").trim()) rawSamples.push(String(raw).trim());
    return parseNum(raw);
  });

  if (!isTargetRow && activeMonths.length > 0 && rawVals.some((v) => v === null)) {
    // Actual row: any active month has no data → total = 0
    return "0";
  }

  const vals = rawVals.filter((v): v is number => v !== null);
  if (!vals.length && blockedTrackedCount > 0) {
    return isPercentSatuan(kpi.satuan) ? "0%" : "0";
  }
  if (!vals.length) return "—";

  const fmtSamples = !kpi.hasKpiSub && kpi.target2026 ? [...rawSamples, kpi.target2026] : rawSamples;
  if (kpi.formula === "Jumlah") {
    return formatComputedKpiNumber(vals.reduce((a, b) => a + b, 0), fmtSamples);
  }
  if (kpi.formula === "Nilai Akhir") {
    const lastMonthEntry = months[months.length - 1];
    if (lastMonthEntry && isMonthBlockedForKpi(kpi, lastMonthEntry.label)) {
      return isPercentSatuan(kpi.satuan) ? "0%" : "0";
    }
    // Nilai Akhir → nilai bulan terakhir yang terisi
    return rawSamples.length > 0
      ? rawSamples[rawSamples.length - 1]
      : formatComputedKpiNumber(vals[vals.length - 1], fmtSamples);
  }
  // Rata-Rata → bulan Inactive tetap dihitung sebagai pembagi dengan nilai 0
  const totalCount = vals.length + blockedTrackedCount;
  return formatComputedKpiNumber(vals.reduce((a, b) => a + b, 0) / totalCount, fmtSamples);
}

// Compute achievement % for a KPI based on its final % Pencapaian sub-row.
// Returns the raw total value (may exceed 100). Cap at 100 only when weighting.
export function computeKPIAchievement(
  kpi: KPIItem,
  allCells: Record<string, Record<CellKey, string>>,
  months: MonthEntry[],
  submittedContext?: KpiSubmittedTrackingContext,
): number | null {
  let finalIdx = -1;
  kpi.subRows.forEach((sub, i) => { if (sub.compute && sub.bold) finalIdx = i; });
  if (finalIdx === -1) return null;
  const val = computeTotal2026(kpi, finalIdx, allCells, months, true, submittedContext);
  const n = parseNum(val);
  if (n === null) return null;
  return n; // raw — caller caps at 100 for bobot multiplication
}

export function parseBobotDecimal(bobot: string): number {
  return parseFloat(bobot.replace("%", "").trim()) / 100;
}

// ─── KPI Tracking localStorage persistence ────────────────────────────────────

const KPI_STORE_KEY = "kpi_tracking_v1";
const KPI_SUBMIT_KEY = "kpi_tracking_submit_v1";

function getRolePrefix(): string {
  const p = window.location.pathname;
  if (p.startsWith("/supervisor")) return "supervisor";
  if (p.startsWith("/staff")) return "staff";
  return "employee";
}

function loadSubmitState(employeeId?: string): { submitted: boolean; submittedDate: string } {
  try {
    const targetEmpId = employeeId ?? getActiveUser().employeeId;
    const wfRec = findBestWorkflowRecordForEmployee(loadWorkflowRecords(), targetEmpId, "KPI", "measurement", "2026");
    if (wfRec) {
      const evalState = evaluateEmployeeKPITracking(targetEmpId);
      // Jika belum ada bulan aktual yang diisi sama sekali atau belum ada submittedDate yang sah, jangan pernah anggap Submitted
      if (!evalState.hasAnyTrackingData || !wfRec.submittedDate || wfRec.submittedDate === "-" || wfRec.submittedDate === "—") {
        return { submitted: false, submittedDate: "" };
      }
      const isRev = Object.values(wfRec.decisions).some((d) => d?.status === "Revision");
      const isValidated =
        wfRec.decisions.validator?.status === "Validated" ||
        wfRec.decisions.approver2?.status === "Validated";
      const trackedLabels = readTrackedKpiMonthLabels(targetEmpId);
      const effectiveValidatedSet = new Set([
        ...(wfRec.validatedMonths ?? []),
        ...(isValidated && (!wfRec.validatedMonths || wfRec.validatedMonths.length === 0)
          ? (wfRec.submittedMonths && wfRec.submittedMonths.length > 0 ? wfRec.submittedMonths : trackedLabels)
          : []),
      ]);
      const hasUnvalidatedMonth =
        isValidated &&
        trackedLabels.some((m) => !effectiveValidatedSet.has(m));
      const hasUnsubmittedNewMonth =
        !isValidated &&
        Array.isArray(wfRec.submittedMonths) &&
        wfRec.submittedMonths.length > 0 &&
        trackedLabels.some(
          (m) => !wfRec.submittedMonths!.includes(m) && !effectiveValidatedSet.has(m),
        );
      if (isRev || hasUnvalidatedMonth || hasUnsubmittedNewMonth) {
        return { submitted: false, submittedDate: wfRec.submittedDate || "" };
      }
      return { submitted: true, submittedDate: wfRec.submittedDate || "" };
    }
  } catch { /* ignore */ }
  return { submitted: false, submittedDate: "" };
}

function saveSubmitState(submitted: boolean, submittedDate: string, employeeId?: string): void {
  try {
    const targetEmpId = employeeId ?? getActiveUser().employeeId;
    const normId = normalizeEmployeeId(targetEmpId);
    savePersistedState(
      `${KPI_SUBMIT_KEY}_${normId}`,
      { submitted, submittedDate },
    );
  } catch { /* ignore */ }
}

export interface KPITrackingSnapshot {
  months: MonthEntry[];
  cellsMap: Record<string, Record<CellKey, string>>;
}

export function persistDecimalAchievementSnapshot(params: {
  scopeKey: string;
  kpiItems: KPIItem[];
  cellsMap: Record<string, Record<CellKey, string>>;
  months: MonthEntry[];
  submittedContext?: KpiSubmittedTrackingContext;
  actorId?: string;
}): void {
  const { scopeKey, kpiItems, cellsMap, months, submittedContext, actorId } = params;
  if (!scopeKey || kpiItems.length === 0) return;
  const byKpiNo: Record<string, { annualRatio: number | null; byMonth: Record<string, number | null> }> = {};
  for (const kpi of kpiItems) {
    const achPct = computeKPIAchievement(kpi, cellsMap, months, submittedContext);
    const annualRatio = achPct === null ? null : achPct / 100;
    let finalIdx = -1;
    kpi.subRows.forEach((sub, i) => { if (sub.compute && sub.bold) finalIdx = i; });
    const byMonth: Record<string, number | null> = {};
    if (finalIdx >= 0) {
      for (const m of months) {
        if (isMonthBlockedForKpi(kpi, m.label)) {
          byMonth[m.label] = null;
          continue;
        }
        const getRaw = (idx: number) => {
          const key = ck(kpi.no, idx);
          const stored = kpi.ratioType === "news"
            ? reconstructNewsRatioCellString(cellsMap[m.id], key)
            : (cellsMap[m.id]?.[key] ?? "");
          const sr = kpi.subRows[idx];
          if (sr && !sr.compute && sr.label.toLowerCase().startsWith("target") && !stored) {
            return resolveKpiSubRowMonthTarget(kpi, idx, m.label);
          }
          return stored;
        };
        const mPct = parseNum(computeCell(kpi.subRows, getRaw, finalIdx, kpi.polaritas, true, kpi.baseline2025));
        byMonth[m.label] = mPct === null ? null : mPct / 100;
      }
    }
    byKpiNo[kpi.no] = { annualRatio, byMonth };
  }
  const payload = {
    version: 1 as const,
    updatedAt: new Date().toISOString(),
    byKpiNo,
  };
  try {
    const raw = safeGetLocalRaw(KPI_ACHIEVEMENT_RATIOS_KEY);
    const map = raw ? JSON.parse(raw) : {};
    const nextMap = map && typeof map === "object" && !Array.isArray(map) ? map : {};
    nextMap[scopeKey] = payload;
    safeSetLocalJson(KPI_ACHIEVEMENT_RATIOS_KEY, nextMap);
  } catch {
    // ignore
  }
  void mergeKvMapRecord(KPI_ACHIEVEMENT_RATIOS_KEY, scopeKey, payload, actorId);
}

export function saveKPITracking(data: KPITrackingSnapshot, ownerOverride?: { employeeId: string; name: string }): void {
  try {
    const actor = getActiveUser();
    const owner = ownerOverride ?? actor;
    const normId = normalizeEmployeeId(owner.employeeId);
    const isDelegated = normId !== normalizeEmployeeId(actor.employeeId);
    const actorLabel = isDelegated ? `${actor.name} | atas nama ${owner.name}` : actor.name;
    const ownerItems = resolveEmployeeTrackingKpiItems(owner.employeeId);
    persistDecimalAchievementSnapshot({
      scopeKey: normId,
      kpiItems: ownerItems,
      cellsMap: data.cellsMap,
      months: data.months,
      submittedContext: resolvePersonalKpiSubmittedContext(owner.employeeId),
      actorId: actor.employeeId,
    });
    savePersistedState(`${KPI_STORE_KEY}_${normId}`, data, {
      kind: "kpi-tracking",
      docKey: `${owner.employeeId}:2026`,
      employeeId: owner.employeeId,
      period: "2026",
      months: data.months,
      cellsMap: data.cellsMap,
      monthlyNotes: loadMonthlyNotes(),
      comments: loadAllKPIComments(),
      audit: {
        userId: actor.employeeId,
        userName: actorLabel,
        action: "Update",
        module: "KPI",
        subModule: "KPI Tracking",
        description: `Updated KPI Tracking realization for ${owner.name} (${owner.employeeId}) by ${actorLabel}`,
      },
    });
  } catch { /* ignore */ }
}

export const FULL_YEAR_KPI_MONTHS = [
  "Jan-26","Feb-26","Mar-26","Apr-26","May-26","Jun-26",
  "Jul-26","Aug-26","Sep-26","Oct-26","Nov-26","Dec-26",
] as const;

export interface EmployeeKPITrackingEvaluation {
  months: MonthEntry[];
  cellsMap: Record<string, Record<CellKey, string>>;
  trackedMonthsCount: number;
  isFullYearMonthsComplete: boolean;
  ytdScore: number;
  hasAnyTrackingData: boolean;
  totalKPI: number;
  trackedKpiCount: number;
}

/** Apakah karyawan sudah pernah bertransaksi KPI (Setting/Measurement) di backend. */
export function ownerHasKpiTransactions(employeeId: string): boolean {
  const normId = normalizeEmployeeId(employeeId);
  const candidates = buildEmployeeIdMatchSet(employeeId);
  candidates.add(normId);
  try {
    for (const cand of candidates) {
      const snapRaw = safeGetLocalRaw(`${KPI_STORE_KEY}_${cand}`);
      const snap = snapRaw ? (JSON.parse(snapRaw) as KPITrackingSnapshot) : null;
      if (snap && Array.isArray(snap.months) && snap.months.length > 0) return true;
    }
    if (resolveEmployeeTrackingKpiItems(employeeId).length > 0) return true;
  } catch {
    // ignore
  }
  const lowerSet = new Set(Array.from(candidates).map((c) => c.toLowerCase()));
  return loadWorkflowRecords().some(
    (r) =>
      r.module === "KPI" &&
      (lowerSet.has(String(r.employeeId ?? "").trim().toLowerCase()) ||
        lowerSet.has(normalizeEmployeeId(r.employeeId).toLowerCase())),
  );
}

function deriveTrackingPeriodeLabel(satuan?: string, trackingPeriod?: string): string {
  return normalizeTrackingPeriod(trackingPeriod, satuan);
}

export function mapStoredSettingRowsToTrackingItems(rows: Array<Record<string, unknown>>): KPIItem[] {
  return rows.map((r, idx) => {
    const rawMode = (r.indicatorMode as KPIItem["indicatorMode"]) ?? (r.colorIndicator ? "color" : "numeric");
    const isColor =
      rawMode === "color" ||
      Boolean(r.colorIndicator) ||
      (r.indicatorMode == null &&
        (isKnownKpiColorBandValue(String(r.target2026 ?? "")) ||
          isKnownKpiColorBandValue(String(r.baseline2025 ?? ""))));
    const isRatio = rawMode === "ratio";
    const rawRatioType = isRatio ? ((r.ratioType as KPIItem["ratioType"]) ?? "default") : undefined;
    const isNewsSingleRatio = isRatio && rawRatioType === "news";
    const mt = (r.monthlyTargets && typeof r.monthlyTargets === "object" ? (r.monthlyTargets as Record<string, string>) : {});
    const firstRatioStr = String(r.target2026 ?? Object.values(mt).find(Boolean) ?? "6:1");
    const parsedFirstRatio = isRatio ? parseKpiRatioParts(firstRatioStr) : null;
    const ratioMult = isRatio
      ? (parsedFirstRatio ? parsedFirstRatio.multiplier : (parseFloat(firstRatioStr.split(":")[0] ?? "6") || 6))
      : undefined;
    const isCustomRatio =
      isRatio &&
      (r.ratioType === "custom" || !["10:1", "6:1", "5:1", "4:1", "3:1", "2:1"].includes(firstRatioStr.trim()));
    const negLabel = r.ratioNegativeLabel
      ? String(r.ratioNegativeLabel)
      : isCustomRatio
      ? "Aktual Rasio Pembanding (Kanan)"
      : "News Negatif";
    const posLabel = r.ratioPositiveLabel
      ? String(r.ratioPositiveLabel)
      : isCustomRatio
      ? "Aktual Rasio Utama (Kiri)"
      : "News Positif";

    const rawSubsList = Array.isArray(r.kpiSubs) ? (r.kpiSubs as Array<Record<string, unknown>>) : [];
    const isMultiSubKpi = Boolean(r.hasKpiSub) && rawSubsList.length > 0 && !isRatio && !isColor;
    const isMinPol = String(r.polaritas ?? "") === "Minimize";
    const mappedKpiSubs: KpiSubConfigItem[] = isMultiSubKpi
      ? rawSubsList.slice(0, 6).map((s, sIdx) => {
          const subPol: "Maximize" | "Minimize" =
            s.polaritas === "Minimize"
              ? "Minimize"
              : s.polaritas === "Maximize"
              ? "Maximize"
              : isMinPol
              ? "Minimize"
              : "Maximize";
          return {
            id: String(s.id ?? `sub-${sIdx + 1}`),
            name: String(s.name ?? "").trim() || `Sub ${sIdx + 1}`,
            targetPerMonth: s.targetPerMonth != null ? String(s.targetPerMonth) : undefined,
            satuan: s.satuan != null ? String(s.satuan) : undefined,
            polaritas: subPol,
            monthlyTargets:
              s.monthlyTargets && typeof s.monthlyTargets === "object"
                ? (s.monthlyTargets as Record<string, string>)
                : {},
            blockedMonths: Array.isArray(s.blockedMonths) ? normalizeBlockedMonths(s.blockedMonths) : undefined,
            periodicTargetBlock: typeof s.periodicTargetBlock === "boolean" ? s.periodicTargetBlock : undefined,
          };
        })
      : [];
    const subRowMonthlyTargets: Record<number, Record<string, string>> | undefined = isMultiSubKpi ? {} : undefined;
    const subRows: SubRow[] = isMultiSubKpi
      ? (() => {
          const built: SubRow[] = [];
          const pctIndices: number[] = [];
          mappedKpiSubs.forEach((subCfg, sIdx) => {
            const cleanName = subCfg.name;
            const unitHint = subCfg.satuan?.trim() ? ` (${subCfg.satuan.trim()})` : "";
            const numPrefix = `${sIdx + 1}. `;
            const actualIdx = sIdx * 3;
            const targetIdx = sIdx * 3 + 1;
            const pctIdx = sIdx * 3 + 2;
            const subPol: "Maximize" | "Minimize" =
              subCfg.polaritas === "Minimize" ? "Minimize" : "Maximize";
            built.push({ label: `${numPrefix}${cleanName}${unitHint}` });
            built.push({ label: `Target ${numPrefix}${cleanName}${unitHint}` });
            built.push({
              label: `% Pencapaian ${numPrefix}${cleanName}`,
              bold: true,
              compute: {
                type: "ratio",
                actualIdx,
                targetIdx,
                minimize: subPol === "Minimize",
                subPolaritas: subPol,
              },
            });
            pctIndices.push(pctIdx);
            if (subRowMonthlyTargets) {
              subRowMonthlyTargets[targetIdx] = subCfg.monthlyTargets;
            }
          });
          built.push({
            label: "% Pencapaian Total",
            bold: true,
            compute: { type: "avg", sourceIdxs: pctIndices },
          });
          return built;
        })()
      : isRatio
        ? (isNewsSingleRatio ? mkNewsSingleRatio() : mkRatioScore(ratioMult ?? 6, negLabel, posLabel))
        : isColor
          ? mkColorBand()
          : mkSimple(isMinPol);
    return {
      no: String(r.no ?? idx + 1),
      section: String(r.section ?? "A").toUpperCase() || "A",
      sectionLabel: r.sectionLabel ? String(r.sectionLabel) : undefined,
      sectionBobot: r.sectionBobot ? String(r.sectionBobot) : undefined,
      trackingPeriod: normalizeTrackingPeriod(r.trackingPeriod ? String(r.trackingPeriod) : undefined, String(r.satuan ?? "")),
      periodicTargetBlock: typeof r.periodicTargetBlock === "boolean" ? r.periodicTargetBlock : undefined,
      blockedMonths: Array.isArray(r.blockedMonths) ? normalizeBlockedMonths(r.blockedMonths) : undefined,
      perspektif: String(r.perspektif ?? "Proses"),
      kpi: String(r.kpi ?? ""),
      satuan: String(r.satuan ?? "%"),
      formula: String(r.formula ?? "Jumlah"),
      bobot: String(r.bobot ?? "0%"),
      definisi: String(r.definisi ?? ""),
      source: String(r.source ?? ""),
      baseline2025: String(r.baseline2025 ?? ""),
      target2026: isMultiSubKpi ? String(r.target2026 || "100%") : String(r.target2026 ?? ""),
      polaritas: (String(r.polaritas ?? "Maximize") as Polaritas),
      detailFormula: String(r.detailFormula ?? ""),
      keterangan: String(r.keterangan ?? ""),
      subRows,
      monthlyTargets: mt,
      subRowMonthlyTargets,
      hasKpiSub: isMultiSubKpi || undefined,
      kpiSubCount: isMultiSubKpi ? mappedKpiSubs.length : undefined,
      kpiSubs: isMultiSubKpi ? mappedKpiSubs : undefined,
      colorIndicator: isColor,
      indicatorMode: isColor ? "color" : rawMode,
      ratioType: rawRatioType,
      ratioMultiplier: ratioMult,
      ratioPositiveLabel: r.ratioPositiveLabel ? String(r.ratioPositiveLabel) : undefined,
      ratioNegativeLabel: r.ratioNegativeLabel ? String(r.ratioNegativeLabel) : undefined,
    };
  });
}

let _cachedKpiSettingByEmpRaw: string | null | undefined = undefined;
let _cachedKpiSettingByEmpMap: Record<string, Array<Record<string, unknown>>> = {};
let _cachedKpiSettingByLowerKey = new Map<string, Array<Record<string, unknown>>>();
let _cachedMappedTrackingItemsByLowerKey = new Map<string, KPIItem[]>();
let _cachedEvalKpiByNorm = new Map<string, { empRaw: string | null; setRaw: string | null; evalRes: EmployeeKPITrackingEvaluation }>();

function getCachedKpiSettingByEmpStore() {
  const rawSet = safeGetLocalRaw("pa_kpi_setting_by_emp_v2");
  if (_cachedKpiSettingByEmpRaw === rawSet) {
    return {
      rawSet,
      setMap: _cachedKpiSettingByEmpMap,
      byLower: _cachedKpiSettingByLowerKey,
      mappedCache: _cachedMappedTrackingItemsByLowerKey,
    };
  }
  let setMap: Record<string, Array<Record<string, unknown>>> = {};
  const byLower = new Map<string, Array<Record<string, unknown>>>();
  if (rawSet) {
    try {
      const parsed = JSON.parse(rawSet);
      if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
        setMap = parsed as Record<string, Array<Record<string, unknown>>>;
        for (const [k, v] of Object.entries(setMap)) {
          if (Array.isArray(v) && v.length > 0) {
            byLower.set(k.toLowerCase(), v);
          }
        }
      }
    } catch {
      setMap = {};
    }
  }
  _cachedKpiSettingByEmpRaw = rawSet;
  _cachedKpiSettingByEmpMap = setMap;
  _cachedKpiSettingByLowerKey = byLower;
  _cachedMappedTrackingItemsByLowerKey = new Map();
  _cachedEvalKpiByNorm = new Map();
  return { rawSet, setMap, byLower, mappedCache: _cachedMappedTrackingItemsByLowerKey };
}

export function resolveEmployeeTrackingKpiItems(employeeId: string): KPIItem[] {
  try {
    const normTarget = normalizeEmployeeId(employeeId);
    const ownerUser = loadManagedUsers().find(
      (u) =>
        normalizeEmployeeId(u.employeeId) === normTarget ||
        u.employeeId.trim().toLowerCase() === employeeId.trim().toLowerCase(),
    );
    const applySectionARule = (rawRows: Array<Record<string, unknown>>): Array<Record<string, unknown>> => {
      if (!ownerUser || !isRsupGroupCompanyUnit(ownerUser.company)) return rawRows;
      return enforceRsupPersonalSectionA(rawRows as unknown as SectionAKpiLike[], ownerUser) as unknown as Array<Record<string, unknown>>;
    };
    const { setMap, byLower, mappedCache } = getCachedKpiSettingByEmpStore();
    if (byLower.size > 0) {
      const candidates = buildEmployeeIdMatchSet(employeeId);
      candidates.add(normTarget);
      const dirId = ownerUser && isRsupGroupCompanyUnit(ownerUser.company) ? (findRsupOperationalDirector()?.employeeId ?? "") : "";
      const dirKeySuffix = dirId ? `::dir:${normalizeEmployeeId(dirId)}` : "";
      for (const k of candidates) {
        const kl = `${k.toLowerCase()}${dirKeySuffix}`;
        const cachedMapped = mappedCache.get(kl);
        if (cachedMapped) return cachedMapped;
        const rows = setMap[k] ?? byLower.get(k.toLowerCase());
        if (Array.isArray(rows) && rows.length > 0) {
          const mapped = mapStoredSettingRowsToTrackingItems(applySectionARule(rows));
          mappedCache.set(kl, mapped);
          return mapped;
        }
      }
    }
    const slice = readEmployeeKpiSettingSlice<Record<string, unknown>>(employeeId);
    if (slice && Array.isArray(slice.items) && slice.items.length > 0) {
      return mapStoredSettingRowsToTrackingItems(applySectionARule(slice.items));
    }
  } catch {
    // ignore
  }
  return [];
}

export function loadKPITracking(employeeId?: string): KPITrackingSnapshot {
  try {
    const activeUser = getActiveUser();
    const targetEmpId = employeeId ?? activeUser.employeeId;
    const normId = normalizeEmployeeId(targetEmpId);
    const candidates = [normId, ...Array.from(buildEmployeeIdMatchSet(targetEmpId))];
    for (const cand of candidates) {
      if (!cand) continue;
      const byEmpRaw = safeGetLocalRaw(`${KPI_STORE_KEY}_${cand}`);
      if (byEmpRaw) {
        const parsed = JSON.parse(byEmpRaw) as KPITrackingSnapshot;
        if (parsed && Array.isArray(parsed.months)) {
          return {
            months: parsed.months,
            cellsMap: parsed.cellsMap && typeof parsed.cellsMap === "object" ? parsed.cellsMap : {},
          };
        }
      }
    }
  } catch { /* ignore */ }
  return { months: [], cellsMap: {} };
}

export function evaluateEmployeeKPITracking(employeeId: string): EmployeeKPITrackingEvaluation {
  const normId = normalizeEmployeeId(employeeId);
  const { rawSet, setMap, byLower } = getCachedKpiSettingByEmpStore();
  const byEmpRaw = safeGetLocalRaw(`${KPI_STORE_KEY}_${normId}`);
  const ownerUser = loadManagedUsers().find(
    (u) =>
      normalizeEmployeeId(u.employeeId) === normId ||
      u.employeeId.trim().toLowerCase() === employeeId.trim().toLowerCase(),
  );
  void isRsupOperationalDirectorUser;
  const isRsupOwner = Boolean(ownerUser && isRsupGroupCompanyUnit(ownerUser.company));
  const isNonDirRsupOwner = isRsupOwner;
  const opDir = isNonDirRsupOwner ? findRsupOperationalDirector() : undefined;
  const dirRawKey = opDir?.employeeId ? safeGetLocalRaw(`${KPI_STORE_KEY}_${normalizeEmployeeId(opDir.employeeId)}`) : null;
  const wfRawKey = safeGetLocalRaw("appraisal_workflow_v1");
  const snapRawKey = safeGetLocalRaw(KPI_SUBMITTED_SNAPSHOTS_KEY);
  const bizTrkMonthsRaw = safeGetLocalRaw("kpi_business_tracking_months_v1");
  const bizTrkCellsRaw = safeGetLocalRaw("kpi_business_tracking_cells_v2");
  const combinedEmpCacheKey = `${byEmpRaw ?? ""}||dir:${dirRawKey ?? ""}||wf:${wfRawKey ?? ""}||snap:${snapRawKey ?? ""}||grpM:${bizTrkMonthsRaw ?? ""}||grpC:${bizTrkCellsRaw ?? ""}`;
  const cachedEval = _cachedEvalKpiByNorm.get(normId);
  if (cachedEval && cachedEval.empRaw === combinedEmpCacheKey && cachedEval.setRaw === rawSet) {
    return cachedEval.evalRes;
  }

  if (!byEmpRaw) {
    const empItemsNoRaw = resolveEmployeeTrackingKpiItems(employeeId);
    const fastTotal = empItemsNoRaw.length;
    let secACount = 0;
    let secAWeighted = 0;
    if (isRsupOwner) {
      const dirTrack = getRsupDirectorValidatedSectionATracking();
      for (const k of empItemsNoRaw) {
        if ((k.section || "A").toUpperCase() === "A" && (isSectionANetProfitRow(k) || isSectionAFatalityRow(k))) {
          const ach = computeGroupObjectiveSectionAAchievement(k, ownerUser?.company, dirTrack);
          if (ach !== null) {
            secACount++;
            secAWeighted += (Math.min(ach, 100) / 100) * parseBobotDecimal(k.bobot) * 100;
          }
        }
      }
    }
    const emptyRes: EmployeeKPITrackingEvaluation = {
      months: [],
      cellsMap: {},
      trackedMonthsCount: 0,
      isFullYearMonthsComplete: false,
      ytdScore: secAWeighted > 0 ? Math.round(secAWeighted * 10) / 10 : 0,
      hasAnyTrackingData: false,
      totalKPI: fastTotal,
      trackedKpiCount: secACount,
    };
    _cachedEvalKpiByNorm.set(normId, { empRaw: combinedEmpCacheKey, setRaw: rawSet, evalRes: emptyRes });
    return emptyRes;
  }

  let snap: KPITrackingSnapshot = { months: [], cellsMap: {} };
  try {
    snap = JSON.parse(byEmpRaw) as KPITrackingSnapshot;
  } catch {
    snap = { months: [], cellsMap: {} };
  }

  const months = Array.isArray(snap.months) ? snap.months : [];
  const cellsMap = snap.cellsMap && typeof snap.cellsMap === "object" ? snap.cellsMap : {};

  // Hitung jumlah bulan unik (Jan-26 s/d Dec-26) yang sudah memiliki minimal 1 input aktual terisi
  const empKpiList = resolveEmployeeTrackingKpiItems(employeeId);
  const selfFillableKpiList = isNonDirRsupOwner
    ? empKpiList.filter((k) => (k.section || "A").toUpperCase() !== "A")
    : empKpiList;
  const filledMonthLabels = new Set<string>();
  for (const m of months) {
    if (!FULL_YEAR_KPI_MONTHS.includes(m.label as typeof FULL_YEAR_KPI_MONTHS[number])) continue;
    const monthCells = cellsMap[m.id] ?? m.cells ?? {};
    const activeKpisInMonth = selfFillableKpiList.filter((kpi) => !isMonthBlockedForKpi(kpi, m.label));
    const hasActualValue = activeKpisInMonth.some((kpi) =>
      kpi.subRows.some((sub, si) => {
        if (sub.compute) return false;
        if (sub.label.toLowerCase().startsWith("target")) return false;
        const val = String(monthCells[ck(kpi.no, si)] ?? "").trim();
        return val.length > 0 && val !== "—";
      }),
    );
    if (hasActualValue || (selfFillableKpiList.length > 0 && activeKpisInMonth.length === 0)) {
      filledMonthLabels.add(m.label);
    }
  }

  const trackedMonthsCount = filledMonthLabels.size;
  const isFullYearMonthsComplete = trackedMonthsCount >= FULL_YEAR_KPI_MONTHS.length;
  const hasAnyTrackingData = trackedMonthsCount > 0;

  let totalKPI = empKpiList.length;

  let trackedKpiCount = 0;
  let weightedSum = 0;
  const personalSubCtx = hasAnyTrackingData ? resolvePersonalKpiSubmittedContext(employeeId) : undefined;
  const dirSecATracking = isRsupOwner ? getRsupDirectorValidatedSectionATracking() : null;
  for (const k of empKpiList) {
    const isAutoSecA =
      isRsupOwner &&
      (k.section || "A").toUpperCase() === "A" &&
      (isSectionANetProfitRow(k) || isSectionAFatalityRow(k));
    const ach = isAutoSecA
      ? computeGroupObjectiveSectionAAchievement(k, ownerUser?.company, dirSecATracking)
      : hasAnyTrackingData
      ? computeKPIAchievement(k, cellsMap, months, personalSubCtx)
      : null;
    if (ach !== null) {
      trackedKpiCount++;
      weightedSum += (Math.min(ach, 100) / 100) * parseBobotDecimal(k.bobot) * 100;
    }
  }
  const ytdScore = weightedSum > 0 ? Math.round(weightedSum * 10) / 10 : 0;

  const evalRes: EmployeeKPITrackingEvaluation = {
    months,
    cellsMap,
    trackedMonthsCount,
    isFullYearMonthsComplete,
    ytdScore,
    hasAnyTrackingData,
    totalKPI,
    trackedKpiCount,
  };
  _cachedEvalKpiByNorm.set(normId, { empRaw: combinedEmpCacheKey, setRaw: rawSet, evalRes });
  return evalRes;
}

// ─── SubRow definitions ───────────────────────────────────────────────────────

const mkSimple = (minimize = false): SubRow[] => [
  { label: "Actual" },
  { label: "Target" },
  { label: "% Pencapaian", bold: true, compute: { type: "ratio", actualIdx: 0, targetIdx: 1, minimize } },
];

const mkColorBand = (): SubRow[] => [
  { label: "Actual" },
  { label: "Target" },
  { label: "% Pencapaian", bold: true, compute: { type: "color_band", actualIdx: 0, targetIdx: 1 } },
];

const mkNewsSingleRatio = (): SubRow[] => [
  { label: "Actual (Positif:Negatif)" },
  { label: "Target Rasio" },
  { label: "% Pencapaian", bold: true, compute: { type: "news_ratio", actualIdx: 0, targetIdx: 1 } },
];

const SUB_KPI3: SubRow[] = [
  { label: "Biaya Listrik" },
  { label: "Target Biaya" },
  { label: "% Pencapaian HPP Listrik", bold: true, compute: { type: "ratio", actualIdx: 0, targetIdx: 1, minimize: true } },
  { label: "Biaya Steam" },
  { label: "Target Biaya (Steam)" },
  { label: "% Pencapaian HPP Steam", bold: true, compute: { type: "ratio", actualIdx: 3, targetIdx: 4, minimize: true } },
  { label: "% Pencapaian Total", bold: true, compute: { type: "avg", sourceIdxs: [2, 5] } },
];

const SUB_KPI4A: SubRow[] = [
  { label: "Actual Eff Steam" },
  { label: "Target Eff Steam" },
  { label: "% Pencapaian Eff Steam", bold: true, compute: { type: "ratio", actualIdx: 0, targetIdx: 1 } },
  { label: "Actual Eff Listrik" },
  { label: "Target Eff Listrik" },
  { label: "% Pencapaian Listrik", bold: true, compute: { type: "ratio", actualIdx: 3, targetIdx: 4 } },
  { label: "Actual HCL" },
  { label: "Target HCL" },
  { label: "% Pencapaian HCL", bold: true, compute: { type: "ratio", actualIdx: 6, targetIdx: 7 } },
  { label: "Actual NaOH" },
  { label: "Target NaOH" },
  { label: "% Pencapaian NaOH", bold: true, compute: { type: "ratio", actualIdx: 9, targetIdx: 10 } },
  { label: "% Pencapaian Total", bold: true, compute: { type: "avg", sourceIdxs: [2, 5, 8, 11] } },
];

const SUB_KPI4B: SubRow[] = [
  { label: "Actual IP Steam" },
  { label: "Target IP Steam" },
  { label: "% Pencapaian IP Steam", bold: true, compute: { type: "ratio", actualIdx: 0, targetIdx: 1 } },
  { label: "Actual IP Listrik" },
  { label: "Target IP Listrik" },
  { label: "% Pencapaian IP Listrik", bold: true, compute: { type: "ratio", actualIdx: 3, targetIdx: 4 } },
  { label: "% Pencapaian Total", bold: true, compute: { type: "avg", sourceIdxs: [2, 5] } },
];

// subRows for ratio score KPI: [0] Negatif, [1] Positif, [2] Target Ratio (locked), [3] % Pencapaian
const mkRatioScore = (multiplier: number, negLabel = "News Negatif", posLabel = "News Positif"): SubRow[] => [
  { label: negLabel },
  { label: posLabel },
  { label: "Target Ratio" },
  { label: "% Pencapaian", bold: true, compute: { type: "ratio_score", negIdx: 0, posIdx: 1, multiplier } },
];

// ─── KPI Data ─────────────────────────────────────────────────────────────────

export const KPI_ITEMS: KPIItem[] = [
  {
    no: "1", section: "A", perspektif: "Finansial",
    kpi: "Net Profit (dalam miliar)",
    satuan: "Rp Miliar /bulan", formula: "Jumlah", bobot: "10%",
    definisi: "Laba Bersih Perusahaan setelah dikurangi pengeluaraan biaya, bunga dan pajak RSUP Group",
    source: "Laporan Keuangan RSUP Industry",
    baseline2025: "687", target2026: "750", polaritas: "Maximize",
    detailFormula: "Jumlah laba bersih perusahaan\n\n*Pencapaian = Realisasi / Target",
    keterangan: "",
    subRows: mkSimple(false),
    monthlyTargets: { "Jan-26":"62.5","Feb-26":"62.5","Mar-26":"62.5","Apr-26":"62.5","May-26":"62.5","Jun-26":"62.5","Jul-26":"62.5","Aug-26":"62.5","Sep-26":"62.5","Oct-26":"62.5","Nov-26":"62.5","Dec-26":"62.5" },
  },
  {
    no: "2", section: "A", perspektif: "Proses",
    kpi: "Fatality Accident",
    satuan: "Kasus /bulan", formula: "Jumlah", bobot: "10%",
    definisi: "Jumlah kecelakaan kerja yang mengakibatkan kematian pekerja",
    source: "Laporan Komite K3",
    baseline2025: "1", target2026: "0", polaritas: "Minimize",
    detailFormula: "= Jumlah kasus Kecelakaan kerja yang menyebabkan kematian (RSUP IND + RSUP PKB + ASD + RSTM + GHS)",
    keterangan: "",
    subRows: mkSimple(true),
    monthlyTargets: { "Jan-26":"0","Feb-26":"0","Mar-26":"0","Apr-26":"0","May-26":"0","Jun-26":"0","Jul-26":"0","Aug-26":"0","Sep-26":"0","Oct-26":"0","Nov-26":"0","Dec-26":"0" },
  },
  {
    no: "3", section: "B", perspektif: "Finansial",
    kpi: "HPP Produksi Energy:\na. Listrik (target: 1.920 Rp/kwh)\nb. Steam (target: 294 Rp/kg)",
    satuan: "% /bulan", formula: "Rata-Rata", bobot: "15%",
    definisi: "Upaya sistematis untuk menekan biaya bahan baku, tenaga kerja, overhead, dan distribusi agar harga pokok produksi tetap rendah, margin keuntungan terjaga, dan daya saing produk meningkat",
    source: "Laporan Keuangan RSUP Industry",
    baseline2025: "100%", target2026: "100%", polaritas: "Minimize",
    detailFormula: "= (Realisasi pencapaian listrik + Realisasi pencapaian steam) / 2",
    keterangan: "Baseline:\nListrik: 1,799.77\nSteam: 273.99",
    subRows: SUB_KPI3,
    subRowTargets: { 1: "1920", 4: "294" },
  },
  {
    no: "4a", section: "B", perspektif: "Proses",
    kpi: "Efisiensi pemakaian energi dan material:\na. Bahan Bakar - Produksi Steam (Target: 3,22 kg steam/kg bb)\nb. Bahan Bakar - Produksi Listrik (Target: 0,64 kwh/kg bb)\nc. Konsumsi HCL - Proses Demineralisasi (Target: 0,23 Kg/M3)\nd. Konsumsi NaOH - Proses Demineralisasi (Target: 0,11 Kg/M3)",
    satuan: "% /bulan", formula: "Rata-Rata", bobot: "20%",
    definisi: "Meningkatkan rata-rata efisiensi dalam pemakaian energi dan material berlebih",
    source: "Laporan PWP",
    baseline2025: "97%", target2026: "100%", polaritas: "Maximize",
    detailFormula: "= (Eff BB Steam + Eff BB Listrik + Penggunaan HCL + Penggunaan NaOH) / 4\n\n*Pemakaian BB (steam) = kg steam/kg bahan bakar (batubara+tempurung)\n**Pemakaian BB (listrik) = kWh/kg bahan bakar\n***Penggunaan HCL = Total HCL (kg) / Volume air (m3)\n****Penggunaan NaOH = Total NaOH (kg)/Volume air (m3)",
    keterangan: "Baseline:\nSteam: —\nListrik: —\nHCL: —\nNaOH: —",
    subRows: SUB_KPI4A,
    subRowTargets: { 1: "3.22", 4: "0.64", 7: "0.23", 10: "0.11" },
  },
  {
    no: "4b", section: "B", perspektif: "Proses",
    kpi: "Pencapaian Index Produktivitas Karyawan:\na. Karyawan Power Plant (PWP) - Steam (Target: 22,43 ton steam/orang)\nb. Karyawan Power Plant (PWP) - Listrik (Target: 2.999 kwh/orang)",
    satuan: "% /bulan", formula: "Rata-Rata", bobot: "15%",
    definisi: "Meningkatkan produktivitas dengan menggunakan kapasitas maksimum sumberdaya dan output bulanan",
    source: "Laporan PWP",
    baseline2025: "198%", target2026: "100%", polaritas: "Maximize",
    detailFormula: "= (Index produktivitas karyawan PWP - Steam + Index produktivitas karyawan PWP - Listrik) / 2\n\n*Indeks Produktivitas = Total output pekerjaan / Jumlah manday",
    keterangan: "Baseline:\nSteam: 22.3\nListrik: 2,830",
    subRows: SUB_KPI4B,
    subRowTargets: { 1: "22.43", 4: "2999" },
  },
  {
    no: "5a", section: "B", perspektif: "Environment, Health & Safety",
    kpi: "Pencapaian Kinerja Terintegrasi: LTI",
    satuan: "hari/tahun", formula: "Nilai Akhir", bobot: "5%",
    definisi: "Rata-rata nilai parameter keselamatan, kesehatan kerja, keamanan pangan, mutu dan lingkungan",
    source: "Laporan Komite K3",
    baseline2025: "17", target2026: "17", polaritas: "Maximize",
    detailFormula: "Nilai poin LTI",
    keterangan: "",
    subRows: [
      { label: "Actual LTI" },
      { label: "Target LTI" },
      { label: "% Pencapaian", bold: true, compute: { type: "ratio", actualIdx: 0, targetIdx: 1 } },
    ],
    monthlyTargets: { "Jan-26":"17","Feb-26":"17","Mar-26":"17","Apr-26":"17","May-26":"17","Jun-26":"17","Jul-26":"17","Aug-26":"17","Sep-26":"17","Oct-26":"17","Nov-26":"17","Dec-26":"17" },
  },
  {
    no: "5b", section: "B", perspektif: "Environment, Health & Safety",
    kpi: "Regulatory Compliance - Audit Eksternal",
    satuan: "temuan/tahun", formula: "Nilai Akhir", bobot: "5%",
    definisi: "Memenuhi kepatuhan organisasi terhadap regulasi, perizinan, dan persyaratan hukum yang berlaku",
    source: "Laporan QA",
    baseline2025: "0", target2026: "0", polaritas: "Minimize",
    detailFormula: "Jumlah temuan yang terdapat pada audit eksternal dept PWP (NC)",
    keterangan: "",
    subRows: mkSimple(true),
    monthlyTargets: { "Jan-26":"0","Feb-26":"0","Mar-26":"0","Apr-26":"0","May-26":"0","Jun-26":"0","Jul-26":"0","Aug-26":"0","Sep-26":"0","Oct-26":"0","Nov-26":"0","Dec-26":"0" },
  },
  {
    no: "6", section: "B", perspektif: "Customer",
    kpi: "Meminimalisasi Risiko Proses\nJumlah Kasus Turbin Trip",
    satuan: "kasus/bulan", formula: "Jumlah", bobot: "10%",
    definisi: "Meminimalisir tingkat risiko untuk seluruh proses yang berada pada scope pekerjaan Dept PWP dan memiliki dampak yang cukup signifikan terhadap relasi",
    source: "Laporan PWP",
    baseline2025: "2", target2026: "2", polaritas: "Minimize",
    detailFormula: "Total kejadian turbin trip per tahun",
    keterangan: "",
    subRows: mkSimple(true),
    monthlyTargets: { "Jan-26":"2","Feb-26":"2","Mar-26":"2","Apr-26":"2","May-26":"2","Jun-26":"2","Jul-26":"2","Aug-26":"2","Sep-26":"2","Oct-26":"2","Nov-26":"2","Dec-26":"2" },
  },
  {
    no: "7", section: "B", perspektif: "Learning & Growth",
    kpi: "Hard & Softskill Training",
    satuan: "Jumlah", formula: "Nilai Akhir", bobot: "5%",
    definisi: "Mengukur sejauh mana organisasi menjadi tempat kerja yang diminati, dengan menciptakan lingkungan kerja yang mendukung keterlibatan karyawan, pengembangan kompetensi, dan daya tarik bagi talenta industri.",
    source: "Laporan HRD",
    baseline2025: "25", target2026: "25", polaritas: "Maximize",
    detailFormula: "Jumlah pelaksanaan Hard & Softskill Training di dept BLR",
    keterangan: "",
    subRows: mkSimple(false),
    monthlyTargets: { "Jan-26":"25","Feb-26":"25","Mar-26":"25","Apr-26":"25","May-26":"25","Jun-26":"25","Jul-26":"25","Aug-26":"25","Sep-26":"25","Oct-26":"25","Nov-26":"25","Dec-26":"25" },
  },
  {
    no: "8", section: "B", perspektif: "Customer",
    kpi: "Manajemen Pemberitaan Media\n(News Positif vs News Negatif)",
    satuan: "Ratio /bulan", formula: "Jumlah", bobot: "5%",
    definisi: "Menjaga rasio pemberitaan positif terhadap negatif untuk mempertahankan reputasi perusahaan di media massa dan digital.",
    source: "Laporan Corporate Communication",
    baseline2025: "6:1", target2026: "6:1", polaritas: "Maximize",
    detailFormula: "Target Ratio 6:1\nJika News Negatif = 0 → Score 100%\nJika News Positif ≥ News Negatif × 6 → Score 100%\nJika tidak terpenuhi → Score 0%",
    keterangan: "Cascading dari Division KPI — Ratio 6:1",
    indicatorMode: "ratio",
    ratioMultiplier: 6,
    ratioPositiveLabel: "News Positif",
    ratioNegativeLabel: "News Negatif",
    subRows: mkRatioScore(6),
    monthlyTargets: { "Jan-26":"6:1","Feb-26":"6:1","Mar-26":"6:1","Apr-26":"6:1","May-26":"6:1","Jun-26":"6:1","Jul-26":"6:1","Aug-26":"6:1","Sep-26":"6:1","Oct-26":"6:1","Nov-26":"6:1","Dec-26":"6:1" },
  },
];

// ─── Sample monthly data ──────────────────────────────────────────────────────

export const INITIAL_MONTHS: MonthEntry[] = [];
const _UNUSED_INITIAL_MONTHS: MonthEntry[] = [
  {
    id: "jan26", label: "Jan-26",
    cells: {
      [ck("1",0)]: "62",    [ck("1",1)]: "62.5",
      [ck("2",0)]: "0",     [ck("2",1)]: "0",
      [ck("3",0)]: "1750",  [ck("3",1)]: "1920",
      [ck("3",3)]: "268",   [ck("3",4)]: "294",
      [ck("4a",0)]: "3.18", [ck("4a",1)]: "3.22",
      [ck("4a",3)]: "0.62", [ck("4a",4)]: "0.64",
      [ck("4a",6)]: "0.22", [ck("4a",7)]: "0.23",
      [ck("4a",9)]: "0.10", [ck("4a",10)]: "0.11",
      [ck("4b",0)]: "23.1", [ck("4b",1)]: "22.43",
      [ck("4b",3)]: "3050", [ck("4b",4)]: "2999",
      [ck("5a",0)]: "17",   [ck("5a",1)]: "17",
      [ck("5b",0)]: "0",        [ck("5b",1)]: "0",
      [ck("6",0)]: "1",     [ck("6",1)]: "2",
      [ck("7",0)]: "2",     [ck("7",1)]: "25",
      // KPI #8 Ratio: negatif=1, positif=8 → score 100% (8 ≥ 1×6)
      [ck("8",0)]: "1",     [ck("8",1)]: "8",   [ck("8",2)]: "6:1",
    },
  },
  {
    id: "feb26", label: "Feb-26",
    cells: {
      [ck("1",0)]: "65",    [ck("1",1)]: "62.5",
      [ck("2",0)]: "0",     [ck("2",1)]: "0",
      [ck("3",0)]: "1820",  [ck("3",1)]: "1920",
      [ck("3",3)]: "278",   [ck("3",4)]: "294",
      [ck("5a",0)]: "17",   [ck("5a",1)]: "17",
      [ck("6",0)]: "2",     [ck("6",1)]: "2",
      // KPI #8 Ratio: negatif=2, positif=10 → score 0% (10 < 2×6=12)
      [ck("8",0)]: "2",     [ck("8",1)]: "10",  [ck("8",2)]: "6:1",
    },
  },
];

const MONTH_OPTIONS = [
  "Jan-26","Feb-26","Mar-26","Apr-26","May-26","Jun-26",
  "Jul-26","Aug-26","Sep-26","Oct-26","Nov-26","Dec-26",
];

const FULL_MONTH_NAME_ID: Record<string, string> = {
  Jan: "Januari",
  Feb: "Februari",
  Mar: "Maret",
  Apr: "April",
  May: "Mei",
  Jun: "Juni",
  Jul: "Juli",
  Aug: "Agustus",
  Sep: "September",
  Oct: "Oktober",
  Nov: "November",
  Dec: "Desember",
};

function resolveFullIdMonthName(label: string): string {
  const short = String(label ?? "").replace(/-\d{2}$/, "").trim();
  return FULL_MONTH_NAME_ID[short] ?? short;
}

// Strip year suffix for display only (e.g. "Jan-26" → "Jan")
function displayMonth(label: string): string {
  return label.replace(/-\d{2}$/, "");
}

// ≥100% → green · <100% → red
function getPctColor(val: string): string {
  if (!val || val === "—") return "text-gray-300 font-normal";
  const n = parseNum(val);
  if (n === null) return "text-gray-700";
  if (n >= 100) return "text-green-700";
  return "text-rose-600";
}

// ─── Column widths ────────────────────────────────────────────────────────────

const W_NO = 52;
const W_PERSP = 140;
const W_KPI = 270;

// ─── Pre-fill helper ──────────────────────────────────────────────────────────

export function resolveKpiMonthTarget(kpi: KPIItem, monthLabel: string): string {
  if (isMonthBlockedForKpi(kpi, monthLabel)) {
    return "";
  }
  const mt = kpi.monthlyTargets;
  if (mt && typeof mt === "object") {
    if (mt[monthLabel] !== undefined && String(mt[monthLabel]).trim() !== "") {
      return String(mt[monthLabel]);
    }
    const shortEn = displayMonth(monthLabel);
    if (mt[shortEn] !== undefined && String(mt[shortEn]).trim() !== "") {
      return String(mt[shortEn]);
    }
    const lowerFull = monthLabel.toLowerCase();
    const lowerShort = shortEn.toLowerCase();
    for (const [k, v] of Object.entries(mt)) {
      const kl = k.trim().toLowerCase();
      if ((kl === lowerFull || kl === lowerShort) && String(v ?? "").trim() !== "") {
        return String(v);
      }
    }
  }
  // Fallback apabila monthlyTargets kosong namun target2026 terisi (mis. hasil import Excel awal)
  const hasAnyMonthly = mt && Object.values(mt).some((v) => String(v ?? "").trim() !== "");
  if (!hasAnyMonthly && kpi.target2026 && String(kpi.target2026).trim() !== "") {
    const rawTarget = String(kpi.target2026).trim();
    if (
      kpi.colorIndicator ||
      kpi.indicatorMode === "color" ||
      kpi.indicatorMode === "ratio" ||
      kpi.formula === "Nilai Akhir" ||
      kpi.formula === "Rata-Rata" ||
      kpi.polaritas === "Stabilize"
    ) {
      return rawTarget;
    }
    const parsed = parseNum(rawTarget);
    if (parsed !== null && kpi.formula === "Jumlah") {
      const divisor = Math.max(1, getActiveMonthIndicesForKpi(kpi).length);
      return formatComputedKpiNumber(parsed / divisor, [rawTarget]);
    }
    return rawTarget;
  }
  return "";
}

export const TRACKING_SUB_KPI_TAG_CLASSES = [
  "bg-sky-50 text-sky-800 border-sky-200",
  "bg-teal-50 text-teal-800 border-teal-200",
  "bg-amber-50 text-amber-800 border-amber-200",
  "bg-emerald-50 text-emerald-800 border-emerald-200",
  "bg-cyan-50 text-cyan-800 border-cyan-200",
  "bg-slate-100 text-slate-700 border-slate-200",
] as const;

export function isMonthBlockedForKpiSubRow(kpi: KPIItem, subIdx: number, monthOrIdx: string | number): boolean {
  if (kpi.hasKpiSub && Array.isArray(kpi.kpiSubs) && kpi.kpiSubs.length > 0) {
    const grpIdx = Math.floor(subIdx / 3);
    const subCfg = kpi.kpiSubs[grpIdx];
    if (subCfg) {
      return isMonthBlockedForKpi(
        {
          trackingPeriod: kpi.trackingPeriod,
          periodicTargetBlock: subCfg.periodicTargetBlock ?? kpi.periodicTargetBlock,
          blockedMonths: subCfg.blockedMonths ?? kpi.blockedMonths,
          monthlyTargets: subCfg.monthlyTargets,
        },
        monthOrIdx,
      );
    }
  }
  return isMonthBlockedForKpi(kpi, monthOrIdx);
}

export function resolveKpiSubRowMonthTarget(kpi: KPIItem, subIdx: number, monthLabel: string): string {
  if (isMonthBlockedForKpiSubRow(kpi, subIdx, monthLabel)) {
    return "";
  }
  const subMt = kpi.subRowMonthlyTargets?.[subIdx];
  if (subMt && typeof subMt === "object") {
    if (subMt[monthLabel] !== undefined && String(subMt[monthLabel]).trim() !== "") {
      return String(subMt[monthLabel]);
    }
    const shortEn = displayMonth(monthLabel);
    if (subMt[shortEn] !== undefined && String(subMt[shortEn]).trim() !== "") {
      return String(subMt[shortEn]);
    }
    const lowerFull = monthLabel.toLowerCase();
    const lowerShort = shortEn.toLowerCase();
    for (const [k, v] of Object.entries(subMt)) {
      const kl = k.trim().toLowerCase();
      if ((kl === lowerFull || kl === lowerShort) && String(v ?? "").trim() !== "") {
        return String(v);
      }
    }
    return "";
  }
  if (kpi.subRowTargets && kpi.subRowTargets[subIdx] !== undefined) {
    return String(kpi.subRowTargets[subIdx]);
  }
  return resolveKpiMonthTarget(kpi, monthLabel);
}

function getPrefilledCells(monthLabel: string, itemsList: KPIItem[] = KPI_ITEMS): Record<CellKey, string> {
  const cells: Record<CellKey, string> = {};
  itemsList.forEach((kpi) => {
    // 1. Dynamic per-month per-sub targets ("Sub KPI")
    if (kpi.subRowMonthlyTargets) {
      Object.keys(kpi.subRowMonthlyTargets).forEach((siStr) => {
        const si = Number(siStr);
        const subVal = resolveKpiSubRowMonthTarget(kpi, si, monthLabel);
        if (subVal !== "") {
          cells[ck(kpi.no, si)] = subVal;
        }
      });
      return;
    }
    if (isMonthBlockedForKpi(kpi, monthLabel)) return;
    // Fill specific sub-row targets (complex KPIs)
    if (kpi.subRowTargets) {
      Object.entries(kpi.subRowTargets).forEach(([si, val]) => {
        cells[ck(kpi.no, Number(si))] = val;
      });
      return;
    }
    // Fill simple "Target" sub-rows from monthlyTargets
    const monthVal = resolveKpiMonthTarget(kpi, monthLabel);
    if (monthVal !== "") {
      kpi.subRows.forEach((sub, si) => {
        if (!sub.compute && sub.label.toLowerCase().startsWith("target")) {
          cells[ck(kpi.no, si)] = monthVal;
        }
      });
    }
  });
  return cells;
}

// ─── Add Month Modal ──────────────────────────────────────────────────────────

// ─── Validasi operator desimal / ribuan Actual vs Target ─────────────────────
type NumberSeparatorFormat = { decimal: "." | "," | null; thousands: "." | "," | null };

/** Deteksi pemisah desimal & ribuan dari sebuah nilai angka (mis. "62.5", "1,250.75", "62,5", "1.250,75"). */
export function detectNumberSeparators(raw: string): NumberSeparatorFormat {
  const v = String(raw ?? "").trim().replace(/[^0-9.,]/g, "");
  const hasDot = v.includes(".");
  const hasComma = v.includes(",");
  if (hasDot && hasComma) {
    return v.lastIndexOf(".") > v.lastIndexOf(",") ? { decimal: ".", thousands: "," } : { decimal: ",", thousands: "." };
  }
  const sep = hasDot ? "." : hasComma ? "," : null;
  if (!sep) return { decimal: null, thousands: null };
  const parts = v.split(sep);
  const tail = parts[parts.length - 1];
  // Grup 3 digit berulang (1.250 / 1,250,000) dianggap pemisah ribuan; selain itu pemisah desimal
  const looksThousands = parts.length > 2 || (tail.length === 3 && parts[0].length >= 1 && parts[0].length <= 3 && parts[0] !== "0");
  return looksThousands ? { decimal: null, thousands: sep } : { decimal: sep, thousands: null };
}

/** Pesan error bila operator pada Actual tidak sama dengan operator pada Target indikator KPI tsb. */
export function separatorMismatchMessage(target: string, actual: string): string | null {
  const a = String(actual ?? "").trim();
  if (!a || !/[.,]/.test(a)) return null;
  const t = detectNumberSeparators(target);
  if (!t.decimal && !t.thousands) return null;
  const act = detectNumberSeparators(a);
  const label = (sep: "." | ",") => (sep === "." ? "titik (.)" : "koma (,)");
  const expectedDecimal = t.decimal ?? (t.thousands === "." ? "," : ".");
  if (act.decimal && act.decimal !== expectedDecimal) {
    return `Operator desimal harus menggunakan ${label(expectedDecimal)} sesuai format Target (${target}).`;
  }
  if (act.thousands && t.thousands && act.thousands !== t.thousands) {
    return `Operator ribuan harus menggunakan ${label(t.thousands)} sesuai format Target (${target}).`;
  }
  if (act.thousands && !t.thousands && act.thousands === expectedDecimal) {
    return null;
  }
  if (act.thousands && !t.thousands && act.thousands !== expectedDecimal) {
    // mis. Target "62.5" lalu Actual "1,250" → koma dianggap tidak sesuai format desimal titik
    return `Gunakan operator ${label(expectedDecimal)} sesuai format Target (${target}).`;
  }
  return null;
}

function AddMonthModal({
  existingLabels,
  allowedLabels,
  lockedReasonByLabel: _lockedReasonByLabel,
  kpiItems = KPI_ITEMS,
  readOnlySectionA = false,
  maskConfidentialNetProfit = false,
  onAdd,
  onClose,
}: {
  existingLabels: string[];
  allowedLabels?: string[];
  lockedReasonByLabel?: Record<string, string>;
  kpiItems?: KPIItem[];
  readOnlySectionA?: boolean;
  maskConfidentialNetProfit?: boolean;
  onAdd: (entry: MonthEntry) => void;
  onClose: () => void;
}) {
  const fillableKpiItems = readOnlySectionA
    ? kpiItems.filter((k) => (k.section || "A").toUpperCase() !== "A")
    : kpiItems;
  const unadded = MONTH_OPTIONS.filter((m) => !existingLabels.includes(m));
  const available = allowedLabels ? unadded.filter((m) => allowedLabels.includes(m)) : unadded;
  const [label, setLabel] = useState(available[0] ?? "");
  const [cells, setCells] = useState<Record<CellKey, string>>(() => getPrefilledCells(available[0] ?? "", kpiItems));
  const [attempted, setAttempted] = useState(false);
  const [showEmptyConfirm, setShowEmptyConfirm] = useState(false);
  const scrollRef = React.useRef<HTMLDivElement>(null);

  // Sinkronkan prefilled Target dari KPI Setting -> Monthly Target setiap kali daftar KPI atau bulan berubah
  React.useEffect(() => {
    if (!label) return;
    const prefilled = getPrefilledCells(label, kpiItems);
    setCells((prev) => {
      const next = { ...prev };
      for (const [k, v] of Object.entries(prefilled)) {
        next[k] = v;
      }
      return next;
    });
  }, [label, kpiItems]);

  const handleLabelChange = (newLabel: string) => {
    setLabel(newLabel);
    setCells(getPrefilledCells(newLabel, kpiItems));
    setAttempted(false);
  };

  const setVal = (key: CellKey, val: string) =>
    setCells((prev) => applyCellUpdateWithNewsParts(prev, key, val, kpiItems));

  // Collect required (actual) fields that are empty
  const getMissingFields = () => {
    const missing: { kpiNo: string; subIdx: number }[] = [];
    fillableKpiItems.forEach((kpi) => {
      if (label && isMonthBlockedForKpi(kpi, label)) return;
      kpi.subRows.forEach((sub, si) => {
        if (sub.compute) return;
        if (sub.label.toLowerCase().startsWith("target")) return;
        if (!(cells[ck(kpi.no, si)] ?? "").trim()) {
          missing.push({ kpiNo: kpi.no, subIdx: si });
        }
      });
    });
    return missing;
  };

  const missingFields = getMissingFields();
  // Target per indikator: baris "Target" pada KPI yang sama (atau Target tahunan bila tidak ada)
  const targetFor = (kpi: KPIItem): string => {
    const tIdx = kpi.subRows.findIndex((sb) => !sb.compute && sb.label.toLowerCase().startsWith("target"));
    return (tIdx >= 0 ? cells[ck(kpi.no, tIdx)] : "") || resolveKpiMonthTarget(kpi, label) || kpi.target2026 || "";
  };
  const separatorErrors: Record<string, string> = {};
  fillableKpiItems.forEach((kpi) => {
    if (label && isMonthBlockedForKpi(kpi, label)) return;
    if (kpi.ratioType === "news") {
      kpi.subRows.forEach((sub, si) => {
        if (sub.compute || sub.label.toLowerCase().startsWith("target")) return;
        const msg = validateNewsRatioInput(cells[ck(kpi.no, si)] ?? "");
        if (msg) separatorErrors[ck(kpi.no, si)] = msg;
      });
      return;
    }
    if (kpi.colorIndicator || kpi.indicatorMode === "color" || kpi.indicatorMode === "ratio") return;
    const target = targetFor(kpi);
    kpi.subRows.forEach((sub, si) => {
      if (sub.compute || sub.label.toLowerCase().startsWith("target")) return;
      const msg = separatorMismatchMessage(target, cells[ck(kpi.no, si)] ?? "");
      if (msg) separatorErrors[ck(kpi.no, si)] = msg;
    });
  });
  const separatorErrorCount = Object.keys(separatorErrors).length;
  const missingByKpi = missingFields.reduce<Record<string, number>>((acc, f) => {
    acc[f.kpiNo] = (acc[f.kpiNo] ?? 0) + 1;
    return acc;
  }, {});
  const isFieldEmpty = (kpiNo: string, si: number) =>
    attempted && missingFields.some((f) => f.kpiNo === kpiNo && f.subIdx === si);

  const doSave = () => {
    onAdd({ id: label.replace("-", "").toLowerCase(), label, cells });
    onClose();
  };

  const handleAdd = () => {
    if (!label) return;
    if (separatorErrorCount > 0) {
      toast.error(`${separatorErrorCount} nilai Actual menggunakan operator angka yang tidak sesuai dengan Target. Perbaiki terlebih dahulu.`);
      return;
    }
    setAttempted(true);
    if (missingFields.length > 0) {
      setShowEmptyConfirm(true);
      return;
    }
    doSave();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/40 overflow-y-auto py-8 px-4">
      <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-5xl">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h3 className="font-bold text-[#1A284F] text-lg">Add Monthly Tracking Data</h3>
          <button onClick={onClose} className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors">
            <X className="w-4 h-4 text-gray-500" />
          </button>
        </div>

        <div className="px-6 py-4 border-b border-gray-100 flex flex-col gap-3">
          <div className="flex items-center gap-4">
            <label className="text-xs font-bold text-[#1A284F] uppercase tracking-wide whitespace-nowrap">Month</label>
            <select
              value={label}
              onChange={(e) => handleLabelChange(e.target.value)}
              disabled={available.length === 0}
              className="flex-1 text-sm bg-white text-gray-800 border border-gray-200 rounded-lg px-3 py-2 outline-none focus:border-[#1A284F] [color-scheme:light]"
            >
              {available.map((m) => <option key={m} value={m} className="bg-white text-gray-800">{m}</option>)}
              {!available.length && <option value="" className="bg-white text-gray-800">Tidak ada bulan yang terbuka pada jadwal saat ini</option>}
            </select>
          </div>
          <div className="flex items-center gap-2 px-3 py-2 bg-sky-50 rounded-lg border border-sky-200">
            <Lock className="w-3 h-3 text-sky-500 shrink-0" />
            <p className="text-[11px] text-sky-700 font-medium">
              Target fields are locked — values are set in KPI Setting and cannot be changed here.
            </p>
          </div>
        </div>

        {/* Validation banner — info only, no longer blocking */}
        {attempted && missingFields.length > 0 && (
          <div className="px-6 py-3 bg-amber-50 border-b border-amber-200 flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
            <div>
              <p className="text-xs font-bold text-amber-700">
                {missingFields.length} field aktual belum terisi — field yang kosong akan ditandai merah di tabel.
              </p>
            </div>
          </div>
        )}

        {/* Confirmation popup: save with empty fields */}
        {showEmptyConfirm && (
          <div className="absolute inset-0 z-10 flex items-center justify-center bg-black/30 rounded-2xl">
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-sm mx-6 p-6 flex flex-col gap-4">
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-full bg-amber-100 flex items-center justify-center shrink-0">
                  <AlertTriangle className="w-5 h-5 text-amber-600" />
                </div>
                <div>
                  <p className="text-sm font-bold text-gray-800">Ada field yang belum terisi</p>
                  <p className="text-xs text-gray-500 mt-0.5">
                    {missingFields.length} field aktual kosong pada bulan <span className="font-semibold text-gray-700">{label}</span>:
                  </p>
                </div>
              </div>
              <div className="bg-red-50 border border-red-200 rounded-lg px-3 py-2.5 max-h-36 overflow-y-auto">
                {kpiItems.filter((k) => missingFields.some((f) => f.kpiNo === k.no)).map((k) => {
                  const emptySubRows = missingFields.filter((f) => f.kpiNo === k.no).map((f) => k.subRows[f.subIdx].label);
                  return (
                    <div key={k.no} className="mb-1.5 last:mb-0">
                      <p className="text-[11px] font-bold text-red-700">{k.no}. {k.kpi.split("\n")[0]}</p>
                      <p className="text-[10px] text-red-500 ml-2">↳ {emptySubRows.join(", ")}</p>
                    </div>
                  );
                })}
              </div>
              <p className="text-[11px] text-gray-500">
                Field yang kosong akan ditandai <span className="font-semibold text-red-600">merah</span> di tabel KPI Tracking sampai diisi.
                Anda tetap bisa menyimpan sekarang.
              </p>
              <div className="flex gap-2 justify-end">
                <button
                  onClick={() => setShowEmptyConfirm(false)}
                  className="px-4 py-2 rounded-lg text-xs font-semibold border border-gray-200 text-gray-600 hover:bg-gray-50 transition-colors"
                >
                  Kembali &amp; Lengkapi
                </button>
                <button
                  onClick={() => { setShowEmptyConfirm(false); doSave(); }}
                  className="px-4 py-2 rounded-lg text-xs font-semibold bg-amber-500 text-white hover:bg-amber-600 transition-colors"
                >
                  Abaikan &amp; Simpan
                </button>
              </div>
            </div>
          </div>
        )}

        <div ref={scrollRef} className="px-6 py-4 max-h-[60vh] overflow-y-auto flex flex-col gap-5">
          {readOnlySectionA && kpiItems.some((k) => (k.section || "A").toUpperCase() === "A") && (
            <div className="rounded-xl border border-blue-200 bg-blue-50/75 px-4 py-3 flex items-start gap-2.5 text-xs text-blue-900">
              <Lock className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
              <div className="leading-relaxed">
                <strong>A. Objective KPI (20% — Net Profit &amp; Fatality Accident)</strong> otomatis mengambil bagian <strong>Achievement</strong> dari <strong>KPI Tracking Group</strong> unit usaha Anda dan terkalkulasi langsung dengan skor <strong>Section B (Functional KPI)</strong>. Anda cukup mengisi realisasi <strong>Section B (Functional KPI)</strong> di bawah ini.
              </div>
            </div>
          )}
          {Array.from(new Set(fillableKpiItems.map((k) => k.section))).sort().map((sec, sIdx) => {
            const firstInSec = fillableKpiItems.find((k) => k.section === sec);
            const secHeader = firstInSec?.sectionLabel
              ? `${sec}. ${firstInSec.sectionLabel}${firstInSec.sectionBobot ? ` (${firstInSec.sectionBobot})` : ""}`
              : sec === "A" ? "A. Objective KPI (20%)" : sec === "B" ? "B. Functional KPI (80%)" : `Section ${sec}`;
            return (
            <div key={sec}>
              <p className={`text-xs font-bold text-white px-3 py-1.5 rounded-md mb-3 ${sIdx % 2 === 0 ? "bg-[#1565C0]" : "bg-[#1976D2]"}`}>
                {secHeader}
              </p>
              {fillableKpiItems.filter((k) => k.section === sec).map((kpi) => {
                const isBlockedInSelectedMonth = Boolean(label && isMonthBlockedForKpi(kpi, label));
                const normKpiPeriod = normalizeTrackingPeriod(kpi.trackingPeriod, kpi.satuan);
                const kpiMissing = attempted ? (missingByKpi[kpi.no] ?? 0) : 0;
                const getDraftRaw = (idx: number) => cells[ck(kpi.no, idx)] ?? "";
                // Kelompokkan setiap pasangan Target + Actual (+ % Pencapaian) dalam 1 baris (1 line) agar jelas bagi karyawan
                type ModalRowGroup =
                  | { kind: "pair"; targetIdx: number; actualIdx: number; computeIdx?: number }
                  | { kind: "ratio_score"; targetIdx: number; negIdx: number; posIdx: number; computeIdx: number }
                  | { kind: "single"; subIdx: number };
                const usedIndices = new Set<number>();
                const rowGroups: ModalRowGroup[] = [];
                kpi.subRows.forEach((sub, si) => {
                  if (!sub.compute) return;
                  if (sub.compute.type === "ratio" || sub.compute.type === "color_band" || sub.compute.type === "news_ratio") {
                    usedIndices.add(sub.compute.targetIdx);
                    usedIndices.add(sub.compute.actualIdx);
                    usedIndices.add(si);
                    rowGroups.push({
                      kind: "pair",
                      targetIdx: sub.compute.targetIdx,
                      actualIdx: sub.compute.actualIdx,
                      computeIdx: si,
                    });
                  } else if (sub.compute.type === "ratio_score") {
                    const tIdx = kpi.subRows.findIndex((s, idx) => !s.compute && !usedIndices.has(idx) && s.label.toLowerCase().startsWith("target"));
                    if (tIdx >= 0) usedIndices.add(tIdx);
                    usedIndices.add(sub.compute.negIdx);
                    usedIndices.add(sub.compute.posIdx);
                    usedIndices.add(si);
                    rowGroups.push({
                      kind: "ratio_score",
                      targetIdx: tIdx,
                      negIdx: sub.compute.negIdx,
                      posIdx: sub.compute.posIdx,
                      computeIdx: si,
                    });
                  } else if (sub.compute.type === "avg" || sub.compute.type === "ref") {
                    usedIndices.add(si);
                  }
                });
                kpi.subRows.forEach((_sub, si) => {
                  if (!usedIndices.has(si)) {
                    rowGroups.push({ kind: "single", subIdx: si });
                  }
                });

                return (
                  <div key={kpi.no} className="mb-4">
                    <div className={`flex items-center gap-2 mb-2 rounded-lg px-3 py-2 ${isBlockedInSelectedMonth ? "bg-slate-100 border border-slate-200" : kpiMissing > 0 ? "bg-red-50 border border-red-200" : "bg-gray-50"}`}>
                      <p className="text-xs font-semibold text-gray-800 flex-1">
                        {kpi.no}. {kpi.kpi.split("\n")[0]}
                        <span className="ml-2 text-gray-400 font-normal">({kpi.satuan})</span>
                        <span className={`ml-2 text-[10px] font-bold px-1.5 py-0.5 rounded-full ${
                          kpi.polaritas === "Maximize"
                            ? "bg-blue-50 text-blue-700"
                            : kpi.polaritas === "Stabilize"
                            ? "bg-violet-50 text-violet-700"
                            : "bg-orange-50 text-orange-700"
                        }`}>{kpi.polaritas}</span>
                        {isBlockedInSelectedMonth && (
                          <span className="ml-2 inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-rose-50 text-rose-700 border border-rose-200">
                            <Lock className="w-2.5 h-2.5 shrink-0" />
                            KPI ini di bulan {resolveFullIdMonthName(label)} Anda inactive kan pada saat membuat KPI Setting.
                          </span>
                        )}
                      </p>
                      {kpiMissing > 0 && (
                        <span className="shrink-0 flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-red-100 text-red-600">
                          <AlertTriangle className="w-3 h-3" />
                          {kpiMissing} kosong
                        </span>
                      )}
                    </div>
                    <div className="flex flex-col gap-2.5 pl-2">
                      {isBlockedInSelectedMonth ? (
                        <div className="rounded-xl border border-slate-200 bg-slate-100/70 px-3.5 py-2.5 text-xs text-slate-500 flex items-center gap-2">
                          <Lock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          <span>
                            KPI ini di bulan <strong>{resolveFullIdMonthName(label)}</strong> Anda inactive kan pada saat membuat KPI Setting.
                          </span>
                        </div>
                      ) : rowGroups.map((grp, gi) => {
                        if (grp.kind === "pair") {
                          const targetSub = kpi.subRows[grp.targetIdx];
                          const actualSub = kpi.subRows[grp.actualIdx];
                          const computeSub = grp.computeIdx !== undefined ? kpi.subRows[grp.computeIdx] : undefined;
                          const empty = isFieldEmpty(kpi.no, grp.actualIdx);
                          const sepErr = separatorErrors[ck(kpi.no, grp.actualIdx)];
                          const livePct =
                            grp.computeIdx !== undefined && (cells[ck(kpi.no, grp.actualIdx)] ?? "").trim()
                              ? computeCell(kpi.subRows, getDraftRaw, grp.computeIdx, kpi.polaritas, false, kpi.baseline2025)
                              : "—";
                          const liveNum = parseNum(livePct);
                          return (
                            <div
                              key={`pair-${gi}`}
                              data-empty={empty ? "true" : undefined}
                              className="grid grid-cols-1 md:grid-cols-[1fr_1.2fr_170px] gap-3 items-start rounded-xl border border-gray-100 bg-gray-50/40 p-2.5"
                            >
                              <div className="flex flex-col gap-1">
                                <label className="text-[10px] font-semibold uppercase tracking-wide text-sky-700">
                                  {targetSub.label}
                                </label>
                                <div className="flex items-center justify-between gap-1 text-xs border border-sky-200 bg-sky-50 rounded-lg px-3 py-2">
                                  {kpi.colorIndicator || kpi.indicatorMode === "color" ? (
                                    (() => {
                                      const cv = cells[ck(kpi.no, grp.targetIdx)] || resolveKpiMonthTarget(kpi, label);
                                      const cm = kpiColorBandMeta(cv);
                                      return cm ? (
                                        <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-bold border" style={{ background: cm.bg, borderColor: cm.border, color: cm.color }}>
                                          <span className="w-2 h-2 rounded-full shrink-0" style={{ background: cm.dot }} />
                                          {cm.label}
                                        </span>
                                      ) : (
                                        <span className="font-semibold text-sky-800">{cv || "—"}</span>
                                      );
                                    })()
                                  ) : (
                                    <span className="font-semibold text-sky-800">
                                      {cells[ck(kpi.no, grp.targetIdx)] || resolveKpiMonthTarget(kpi, label) || "—"}
                                    </span>
                                  )}
                                  <Lock className="w-3.5 h-3.5 text-sky-400 shrink-0" />
                                </div>
                              </div>
                              <div className="flex flex-col gap-1">
                                <label className={`text-[10px] uppercase tracking-wide ${empty ? "font-bold text-red-600" : "font-semibold text-gray-700"}`}>
                                  {actualSub.label}
                                  {empty && <span className="ml-1 text-[9px] text-red-500 normal-case font-normal">— wajib diisi</span>}
                                </label>
                                {kpi.colorIndicator || kpi.indicatorMode === "color" ? (
                                  (() => {
                                    const rawBand = cells[ck(kpi.no, grp.actualIdx)] ?? "";
                                    const curBand = normalizeKpiColorBandValue(rawBand) || rawBand;
                                    const cm = kpiColorBandMeta(curBand);
                                    return (
                                      <select
                                        value={curBand}
                                        onChange={(e) => setVal(ck(kpi.no, grp.actualIdx), e.target.value)}
                                        className={`text-xs font-semibold border rounded-lg px-3 py-2 outline-none cursor-pointer [color-scheme:light] ${
                                          empty ? "border-red-400 bg-red-50 text-gray-800" : "border-gray-200 bg-white text-gray-800"
                                        }`}
                                        style={cm ? { background: cm.bg, borderColor: cm.border, color: cm.color } : undefined}
                                      >
                                        <option value="" className="bg-white text-gray-800">— Pilih Warna Aktual —</option>
                                        {rawBand && !normalizeKpiColorBandValue(rawBand) && <option value={rawBand}>{rawBand} (tidak valid)</option>}
                                        {KPI_COLOR_BANDS.map((o) => (
                                          <option key={o.value} value={o.value} className="bg-white text-gray-800">{o.label}</option>
                                        ))}
                                      </select>
                                    );
                                  })()
                                ) : kpi.ratioType === "news" ? (
                                  <input
                                    type="text"
                                    value={cells[ck(kpi.no, grp.actualIdx)] ?? ""}
                                    onChange={(e) => setVal(ck(kpi.no, grp.actualIdx), sanitizeNewsRatioInput(e.target.value))}
                                    placeholder="Contoh: 7:1 (Positif:Negatif)"
                                    className={`text-xs border rounded-lg px-3 py-2 outline-none transition-colors bg-white font-semibold ${
                                      empty || sepErr
                                        ? "border-red-400 bg-red-50 focus:border-red-500 placeholder-red-300"
                                        : "border-teal-300 focus:border-[#1A284F]"
                                    }`}
                                  />
                                ) : (
                                  <input
                                    type="text"
                                    inputMode="decimal"
                                    value={cells[ck(kpi.no, grp.actualIdx)] ?? ""}
                                    onChange={(e) => setVal(ck(kpi.no, grp.actualIdx), sanitizeKpiNumericInput(e.target.value))}
                                    placeholder="Masukkan nilai aktual"
                                    className={`text-xs border rounded-lg px-3 py-2 outline-none transition-colors bg-white ${
                                      empty || sepErr
                                        ? "border-red-400 bg-red-50 focus:border-red-500 placeholder-red-300"
                                        : "border-gray-200 focus:border-[#1A284F]"
                                    }`}
                                  />
                                )}
                                {sepErr && (
                                  <span className="flex items-start gap-1 text-[10px] font-medium text-red-600">
                                    <AlertTriangle className="mt-0.5 h-3 w-3 shrink-0" />
                                    {sepErr}
                                  </span>
                                )}
                              </div>
                              <div className="flex flex-col gap-1">
                                <label className="text-[10px] font-bold uppercase tracking-wide text-[#1A284F] truncate" title={computeSub?.label ?? "% Pencapaian"}>
                                  {computeSub?.label ?? "% Pencapaian"} <span className="text-[9px] text-emerald-600 font-normal">(auto)</span>
                                </label>
                                <div
                                  className={`text-xs border rounded-lg px-3 py-2 font-bold text-center ${
                                    liveNum === null
                                      ? "border-gray-200 bg-gray-100 text-gray-400"
                                      : liveNum >= 100
                                      ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                                      : "border-rose-200 bg-rose-50 text-rose-700"
                                  }`}
                                >
                                  {livePct}
                                </div>
                              </div>
                            </div>
                          );
                        }
                        if (grp.kind === "ratio_score") {
                          const negSub = kpi.subRows[grp.negIdx];
                          const posSub = kpi.subRows[grp.posIdx];
                          const compSub = kpi.subRows[grp.computeIdx];
                          const negEmpty = isFieldEmpty(kpi.no, grp.negIdx);
                          const posEmpty = isFieldEmpty(kpi.no, grp.posIdx);
                          const livePct =
                            (cells[ck(kpi.no, grp.negIdx)] ?? "").trim()
                              ? computeCell(kpi.subRows, getDraftRaw, grp.computeIdx, kpi.polaritas)
                              : "—";
                          return (
                            <div key={`rs-${gi}`} className="grid grid-cols-1 md:grid-cols-4 gap-3 items-start rounded-xl border border-gray-100 bg-gray-50/40 p-2.5">
                              {grp.targetIdx >= 0 && (
                                <div className="flex flex-col gap-1">
                                  <label className="text-[10px] font-semibold uppercase tracking-wide text-sky-700">
                                    {kpi.subRows[grp.targetIdx].label}
                                  </label>
                                  <div className="flex items-center justify-between gap-1 text-xs border border-sky-200 bg-sky-50 rounded-lg px-3 py-2">
                                    <span className="font-semibold text-sky-800">{cells[ck(kpi.no, grp.targetIdx)] || "—"}</span>
                                    <Lock className="w-3.5 h-3.5 text-sky-400 shrink-0" />
                                  </div>
                                </div>
                              )}
                              <div className="flex flex-col gap-1" data-empty={negEmpty ? "true" : undefined}>
                                <label className={`text-[10px] uppercase tracking-wide ${negEmpty ? "font-bold text-red-600" : "font-semibold text-gray-700"}`}>
                                  {negSub.label}
                                </label>
                                <input
                                  type="text"
                                  value={cells[ck(kpi.no, grp.negIdx)] ?? ""}
                                  onChange={(e) => setVal(ck(kpi.no, grp.negIdx), e.target.value)}
                                  placeholder="Masukkan nilai aktual"
                                  className={`text-xs border rounded-lg px-3 py-2 outline-none bg-white ${negEmpty ? "border-red-400 bg-red-50" : "border-gray-200 focus:border-[#1A284F]"}`}
                                />
                              </div>
                              <div className="flex flex-col gap-1" data-empty={posEmpty ? "true" : undefined}>
                                <label className={`text-[10px] uppercase tracking-wide ${posEmpty ? "font-bold text-red-600" : "font-semibold text-gray-700"}`}>
                                  {posSub.label}
                                </label>
                                <input
                                  type="text"
                                  value={cells[ck(kpi.no, grp.posIdx)] ?? ""}
                                  onChange={(e) => setVal(ck(kpi.no, grp.posIdx), e.target.value)}
                                  placeholder="Masukkan nilai aktual"
                                  className={`text-xs border rounded-lg px-3 py-2 outline-none bg-white ${posEmpty ? "border-red-400 bg-red-50" : "border-gray-200 focus:border-[#1A284F]"}`}
                                />
                              </div>
                              <div className="flex flex-col gap-1">
                                <label className="text-[10px] font-bold uppercase tracking-wide text-[#1A284F]">
                                  {compSub.label} <span className="text-[9px] text-emerald-600 font-normal">(auto)</span>
                                </label>
                                <div className="text-xs border border-emerald-200 bg-emerald-50 rounded-lg px-3 py-2 text-emerald-700 font-bold text-center">
                                  {livePct}
                                </div>
                              </div>
                            </div>
                          );
                        }
                        const si = grp.subIdx;
                        const sub = kpi.subRows[si];
                        const empty = isFieldEmpty(kpi.no, si);
                        return (
                          <div key={si} className="flex flex-col gap-0.5" data-empty={empty ? "true" : undefined}>
                            <label className={`text-[10px] uppercase tracking-wide ${
                              empty ? "font-bold text-red-600" : sub.bold ? "font-bold text-[#1A284F]" : "font-medium text-gray-500"
                            }`}>
                              {sub.label}
                              {sub.compute && <span className="ml-1 text-[9px] text-emerald-600">(auto)</span>}
                              {empty && <span className="ml-1 text-[9px] text-red-500 normal-case font-normal">— wajib diisi</span>}
                            </label>
                            {sub.compute ? (
                              <div className="text-xs border border-emerald-200 bg-emerald-50 rounded px-2 py-1.5 text-emerald-700 font-bold">
                                auto-calculated
                              </div>
                            ) : sub.label.toLowerCase().startsWith("target") ? (
                              <div className="flex items-center justify-between gap-1 text-xs border border-sky-200 bg-sky-50 rounded px-2 py-1.5">
                                <span className="font-semibold text-sky-700">{cells[ck(kpi.no, si)] || "—"}</span>
                                <Lock className="w-3 h-3 text-sky-400 shrink-0" />
                              </div>
                            ) : (
                              <>
                                <input
                                  type="text"
                                  inputMode="decimal"
                                  value={cells[ck(kpi.no, si)] ?? ""}
                                  onChange={(e) => setVal(ck(kpi.no, si), sanitizeKpiNumericInput(e.target.value))}
                                  placeholder="Masukkan nilai aktual"
                                  className={`text-xs border rounded px-2 py-1.5 outline-none transition-colors ${
                                    empty || separatorErrors[ck(kpi.no, si)]
                                      ? "border-red-400 bg-red-50 focus:border-red-500 placeholder-red-300"
                                      : "border-gray-200 focus:border-[#1A284F]"
                                  }`}
                                />
                                {separatorErrors[ck(kpi.no, si)] && (
                                  <span className="flex items-start gap-1 text-[10px] font-medium text-red-600">
                                    <AlertTriangle className="mt-0.5 h-3 w-3 shrink-0" />
                                    {separatorErrors[ck(kpi.no, si)]}
                                  </span>
                                )}
                              </>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
            );
          })}
        </div>

        <div className="flex items-center justify-between gap-3 px-6 py-4 border-t border-gray-100">
          <div>
            {separatorErrorCount > 0 && (
              <p className="text-[11px] text-red-600 font-semibold">
                {separatorErrorCount} field Actual memakai operator angka berbeda dari Target
              </p>
            )}
            {attempted && missingFields.length > 0 && (
              <p className="text-[11px] text-amber-600 font-medium">
                {missingFields.length} field kosong — akan ditandai merah di tabel
              </p>
            )}
            {attempted && missingFields.length === 0 && (
              <p className="text-[11px] text-green-600 font-medium">Semua field terisi ✓</p>
            )}
          </div>
          <div className="flex gap-3">
            <button onClick={onClose} className="px-5 py-2 rounded-lg text-sm font-semibold border border-gray-200 text-gray-600 hover:bg-gray-50 transition-colors">
              Cancel
            </button>
            <button
              onClick={handleAdd}
              disabled={!label || !available.length || separatorErrorCount > 0}
              title={separatorErrorCount > 0 ? "Perbaiki operator angka (titik/koma) pada field Actual agar sesuai dengan Target" : undefined}
              className="flex items-center gap-2 px-5 py-2 rounded-lg text-sm font-semibold bg-[#1A284F] text-white hover:bg-[#131d3b] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              <Plus className="w-4 h-4" />
              Add {label}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Confirm / Success modals ─────────────────────────────────────────────────

function ConfirmModal({ onCancel, onConfirm, months, rcaCount }: { onCancel: () => void; onConfirm: () => void; months?: string[]; rcaCount?: number }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div className="bg-white rounded-2xl shadow-xl p-8 max-w-sm w-full mx-4 text-center">
        <div className="w-14 h-14 rounded-full bg-[#1A284F]/10 flex items-center justify-center mx-auto mb-4">
          <Send className="w-6 h-6 text-[#1A284F]" />
        </div>
        <h3 className="font-bold text-gray-900 text-lg mb-1">Konfirmasi Submit KPI Tracking</h3>
        <p className="text-gray-500 text-sm mb-6">
          KPI Tracking{months && months.length ? <> bulan <strong>{months.join(", ")}</strong></> : null}
          {rcaCount ? <> beserta <strong>{rcaCount} RCA</strong></> : null} akan dikirim ke approver
          (Checker → Approver 1 → Approver 2 → Validator). Lanjutkan?
        </p>
        <div className="flex gap-3 justify-center">
          <button onClick={onCancel} className="px-6 py-2 rounded-full border border-gray-200 text-sm font-semibold text-gray-600 hover:bg-gray-50 transition-colors">Cancel</button>
          <button onClick={onConfirm} className="px-6 py-2 rounded-full bg-[#1A284F] text-white text-sm font-semibold hover:bg-[#131d3b] transition-colors">Submit</button>
        </div>
      </div>
    </div>
  );
}

// Returns the lowest Pencapaian % for a given KPI+month, or null if no data
function getLowestAchievement(
  kpi: KPIItem,
  monthId: string,
  cells: Record<string, Record<CellKey, string>>
): number | null {
  let lowest: number | null = null;
  kpi.subRows.forEach((sub, si) => {
    if (!sub.compute) return;
    const getRaw = (idx: number) => cells[monthId]?.[ck(kpi.no, idx)] ?? "";
    const val = computeCell(kpi.subRows, getRaw, si, kpi.polaritas);
    const n = parseNum(val);
    if (n !== null && (lowest === null || n < lowest)) lowest = n;
  });
  return lowest;
}

// ─── RCA Drawer (full-screen, matching RCAPage format) ────────────────────────

const F_CLS = "text-xs border border-gray-200 rounded-lg px-3 py-2 outline-none focus:border-[#1A284F] w-full";

function RCAListEditor({ items: rawItems, onChange }: { items: string[] | string; onChange: (v: string[]) => void }) {
  const items = Array.isArray(rawItems) ? rawItems : (rawItems ? [rawItems] : []);
  const [draft, setDraft] = React.useState("");
  const commit = () => { const t = draft.trim(); if (t) { onChange([...items, t]); setDraft(""); } };
  return (
    <div className="flex flex-col gap-1">
      {items.map((it, idx) => (
        <div key={idx} className="flex items-start gap-1 group">
          <span className="text-[10px] text-gray-700 flex-1 leading-relaxed break-words">{it}</span>
          <button onClick={() => onChange(items.filter((_, i) => i !== idx))} className="shrink-0 text-gray-200 hover:text-red-400 transition-colors mt-0.5">
            <X className="w-3 h-3" />
          </button>
        </div>
      ))}
      <div className="flex items-center gap-1 mt-0.5">
        <input value={draft} onChange={(e) => setDraft(e.target.value)}
          onBlur={commit}
          onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); commit(); } }}
          placeholder="Tambah…"
          className="flex-1 text-[10px] border border-dashed border-amber-300 rounded px-1.5 py-1 outline-none focus:border-amber-500 bg-amber-50/30 min-w-0" />
        <button type="button" onClick={commit} className="text-[10px] font-bold text-amber-600 hover:bg-amber-100 px-1.5 py-1 rounded transition-colors">+</button>
      </div>
    </div>
  );
}

function parseKpiRcaEvidence(raw: string): { name: string; url?: string } {
  const str = String(raw ?? "");
  const sep = str.indexOf("||");
  if (sep >= 0) return { name: str.slice(0, sep) || "file", url: str.slice(sep + 2) || undefined };
  return { name: str };
}

function RCAMultiFileUpload({ files: rawFiles, onChange }: { files: string[] | string; onChange: (v: string[]) => void }) {
  const files = Array.isArray(rawFiles) ? rawFiles : (rawFiles ? [rawFiles] : []);
  const ref = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const handleFiles = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const rawList = Array.from(e.target.files || []);
    e.target.value = "";
    if (!rawList.length) return;
    setUploading(true);
    try {
      const uploaded: string[] = [];
      for (const rawFile of rawList) {
        const rec = await uploadEvidenceFileToSupabase(rawFile, {
          moduleType: "RCA",
          period: "2026",
        });
        uploaded.push(rec?.url ? `${rawFile.name}||${rec.url}` : rawFile.name);
      }
      if (uploaded.length) onChange([...files, ...uploaded]);
    } finally {
      setUploading(false);
    }
  };
  return (
    <div className="flex flex-col gap-1">
      {files.map((f, idx) => {
        const parsed = parseKpiRcaEvidence(f);
        return (
          <div key={idx} className="flex items-center gap-1 text-[10px] text-green-700">
            <FileText className="w-3 h-3 shrink-0 text-green-500" />
            {parsed.url ? (
              <a href={parsed.url} target="_blank" rel="noreferrer" download={parsed.name} className="flex-1 truncate hover:underline" title={parsed.name}>{parsed.name}</a>
            ) : (
              <span className="flex-1 truncate" title={parsed.name}>{parsed.name}</span>
            )}
            <button type="button" onClick={() => onChange(files.filter((_, i) => i !== idx))} className="text-gray-300 hover:text-red-400 transition-colors"><X className="w-3 h-3" /></button>
          </div>
        );
      })}
      <button type="button" disabled={uploading} onClick={() => ref.current?.click()}
        className="flex items-center gap-1.5 text-[10px] text-blue-600 font-medium hover:text-blue-700 mt-0.5 border border-dashed border-blue-300 rounded px-2 py-1 bg-blue-50/40 hover:bg-blue-50 transition-colors disabled:opacity-50">
        <Upload className="w-3 h-3" /> {uploading ? "Mengunggah…" : "Upload file"}
      </button>
      <p className="text-[9px] text-gray-400">JPG, PNG, PDF</p>
      <input ref={ref} type="file" accept=".jpg,.jpeg,.png,.pdf" multiple className="hidden" onChange={(e) => { void handleFiles(e); }} />
    </div>
  );
}

interface MasalahFormBlock {
  id: string;
  masalahUtama: string;
  kenapaA: string;
  kenapaB: string;
  kenapaC: string;
  actionPlans: RCAActionPlan[];
}

function newMasalahFormBlock(): MasalahFormBlock {
  return {
    id: Math.random().toString(36).slice(2),
    masalahUtama: "",
    kenapaA: "",
    kenapaB: "",
    kenapaC: "",
    actionPlans: [newRCAAction()],
  };
}

function RCAModal({
  pending,
  existing,
  onSave,
  onClose,
}: {
  pending: PendingRCA;
  existing?: RCAEntry;
  onSave: (key: string, entry: RCAEntry, blocks: MasalahFormBlock[]) => void;
  onClose: () => void;
}) {
  // KPI metadata (Periode, KPI, Satuan, Baseline, Monthly Target auto-filled; Actual dapat diedit)
  const [form, setForm] = useState<RCAEntry>(() => {
    const base = existing ?? {
      periode: pending.monthLabel,
      kpi: pending.kpiName,
      satuan: pending.satuan,
      baseline: pending.baseline,
      target: pending.target,
      actual: pending.actual || `${pending.achievementPct.toFixed(1)}%`,
      masalahUtama: [""],
      kenapaA: "",
      kenapaB: "",
      kenapaC: "",
      actionPlans: [newRCAAction()],
    };
    return {
      ...base,
      masalahUtama: Array.isArray(base.masalahUtama) ? base.masalahUtama : (base.masalahUtama ? [base.masalahUtama as unknown as string] : [""]),
      actionPlans: (base.actionPlans || [newRCAAction()]).map((ap) => ({
        ...ap,
        keterangan: Array.isArray(ap.keterangan) ? ap.keterangan : (ap.keterangan ? [ap.keterangan as unknown as string] : []),
        output: Array.isArray(ap.output) ? ap.output : (ap.output ? [ap.output as unknown as string] : []),
        evidence: Array.isArray(ap.evidence) ? ap.evidence : (ap.evidence ? [ap.evidence as unknown as string] : []),
      })),
    };
  });

  // Per-block masalah state (each block owns its kenapa A/B/C + action plans)
  const [blocks, setBlocks] = useState<MasalahFormBlock[]>(() => {
    if (existing) {
      const aps = (existing.actionPlans || [newRCAAction()]).map((ap) => ({
        ...ap,
        keterangan: Array.isArray(ap.keterangan) ? ap.keterangan : (ap.keterangan ? [ap.keterangan as unknown as string] : []),
        output: Array.isArray(ap.output) ? ap.output : (ap.output ? [ap.output as unknown as string] : []),
        evidence: Array.isArray(ap.evidence) ? ap.evidence : (ap.evidence ? [ap.evidence as unknown as string] : []),
      }));
      return [{
        id: Math.random().toString(36).slice(2),
        masalahUtama: Array.isArray(existing.masalahUtama) ? existing.masalahUtama[0] || "" : "",
        kenapaA: existing.kenapaA || "",
        kenapaB: existing.kenapaB || "",
        kenapaC: existing.kenapaC || "",
        actionPlans: aps,
      }];
    }
    return [newMasalahFormBlock()];
  });

  const updateBlock = (id: string, patch: Partial<MasalahFormBlock>) =>
    setBlocks((bs) => bs.map((b) => b.id !== id ? b : { ...b, ...patch }));

  const setBlockAP = (blockId: string, apId: string, k: keyof RCAActionPlan, v: RCAActionPlan[typeof k]) =>
    setBlocks((bs) => bs.map((b) => b.id !== blockId ? b : {
      ...b,
      actionPlans: b.actionPlans.map((ap) => ap.id !== apId ? ap : { ...ap, [k]: v }),
    }));

  const addBlockAP = (blockId: string) =>
    setBlocks((bs) => bs.map((b) => b.id !== blockId ? b : { ...b, actionPlans: [...b.actionPlans, newRCAAction()] }));

  const removeBlockAP = (blockId: string, apId: string) =>
    setBlocks((bs) => bs.map((b) => b.id !== blockId ? b : { ...b, actionPlans: b.actionPlans.filter((ap) => ap.id !== apId) }));

  const setBlockMasalahFactor = (blockId: string, factor: "Faktor Internal" | "Faktor Eksternal") =>
    setBlocks((bs) => bs.map((b) => {
      if (b.id !== blockId) return b;
      const body = b.masalahUtama.replace(/^\[Faktor (Internal|Eksternal)\]\s*/, "");
      return { ...b, masalahUtama: `[${factor}] ${body}` };
    }));

  const setBlockMasalahText = (blockId: string, val: string) =>
    setBlocks((bs) => bs.map((b) => b.id !== blockId ? b : { ...b, masalahUtama: val }));

  const isBlockComplete = (b: MasalahFormBlock): boolean => {
    const hasFactor = b.masalahUtama.startsWith("[Faktor Internal]") || b.masalahUtama.startsWith("[Faktor Eksternal]");
    const bodyText = hasFactor ? b.masalahUtama.replace(/^\[Faktor (Internal|Eksternal)\]\s*/, "") : "";
    return (
      hasFactor && bodyText.trim().length > 0 &&
      b.kenapaA.trim().length > 0 && b.kenapaB.trim().length > 0 && b.kenapaC.trim().length > 0 &&
      b.actionPlans.some((ap) => ap.action.trim() && ap.targetDate && ap.pic.trim())
    );
  };

  const canAddBlock = () => blocks.length === 0 || isBlockComplete(blocks[blocks.length - 1]);

  const key = pending.rcaKey || `${pending.kpiNo}__${pending.monthId}`;
  const canSave = blocks.length > 0 && blocks.every(isBlockComplete);
  const [confirmSubmitRca, setConfirmSubmitRca] = useState(false);

  const buildEntry = (): RCAEntry => ({
    ...form,
    masalahUtama: blocks.map((b) => b.masalahUtama),
    kenapaA: blocks[0]?.kenapaA || "",
    kenapaB: blocks[0]?.kenapaB || "",
    kenapaC: blocks[0]?.kenapaC || "",
    actionPlans: blocks.flatMap((b) => b.actionPlans),
  });

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-white">
      {/* Top bar */}
      <div className="flex items-center gap-3 px-8 py-4 border-b border-gray-200 shrink-0 flex-wrap">
        <button onClick={onClose} className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-800 transition-colors shrink-0">
          <ArrowLeft className="w-4 h-4" /> Back
        </button>
        <div className="w-px h-5 bg-gray-200" />
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-red-50 flex items-center justify-center shrink-0">
            <AlertTriangle className="w-4 h-4 text-red-500" />
          </div>
          <div>
            <span className="text-sm font-bold text-gray-800">Create New RCA</span>
            <span className="text-xs text-gray-400 ml-2">— {pending.kpiName}</span>
          </div>
        </div>
        <div className="ml-auto flex items-center gap-2">
          <button onClick={onClose} className="px-4 py-2 rounded-lg text-sm font-semibold border border-gray-200 text-gray-600 hover:bg-gray-50 transition-colors">
            Close
          </button>
          <button
            onClick={() => { if (canSave) setConfirmSubmitRca(true); }}
            disabled={!canSave}
            className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold bg-[#1A284F] text-white hover:bg-[#131d3b] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            <CheckCircle2 className="w-4 h-4" />
            Submit RCA
          </button>
        </div>
      </div>

      {/* Info banner */}
      <div className="mx-8 mt-4 flex items-center justify-between gap-4 px-4 py-3 rounded-xl bg-red-50 border border-red-100 shrink-0">
        <div className="flex items-center gap-2">
          <Info className="w-4 h-4 text-red-400 shrink-0" />
          <p className="text-xs text-red-600">Target KPI tidak tercapai — RCA wajib diisi sebelum submit KPI Tracking di bulan berjalan.</p>
        </div>
        <div className="flex items-center gap-6 shrink-0">
          <div className="text-right">
            <p className="text-[10px] font-bold uppercase tracking-wide text-red-400">Bulan</p>
            <p className="text-xs font-semibold text-gray-700">{pending.monthLabel}</p>
          </div>
          <div className="text-right">
            <p className="text-[10px] font-bold uppercase tracking-wide text-red-400">Pencapaian</p>
            <p className="text-xl font-bold text-red-600">{pending.achievementPct.toFixed(1)}%</p>
          </div>
        </div>
      </div>

      {/* Scrollable content */}
      <div className="flex-1 overflow-y-auto px-8 py-6">
        <div className="flex flex-col gap-6">

          {/* ── Section 1: Informasi KPI ── */}
          <div className="border border-gray-200 rounded-2xl overflow-hidden shadow-sm">
            <div className="px-5 py-3 bg-[#1A284F]">
              <p className="text-xs font-bold text-white uppercase tracking-widest">Informasi KPI</p>
            </div>
            <div className="p-5 bg-white">
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
                <div className="flex flex-col gap-1">
                  <label className="text-[10px] font-bold uppercase tracking-wide text-gray-500">Periode</label>
                  <p className="text-xs text-gray-700 px-3 py-2 bg-gray-50 rounded-lg border border-gray-100 min-h-[32px] flex items-center gap-1.5">
                    <span className="px-2 py-0.5 bg-[#1A284F]/10 text-[#1A284F] rounded-full text-[10px] font-bold">{form.periode || "—"}</span>
                  </p>
                </div>
                <div className="lg:col-span-2 flex flex-col gap-1">
                  <label className="text-[10px] font-bold uppercase tracking-wide text-gray-500">KPI</label>
                  <p className="text-xs font-medium text-gray-800 px-3 py-2 bg-gray-50 rounded-lg border border-gray-100 min-h-[32px] leading-relaxed">{form.kpi || "—"}</p>
                </div>
                <div className="flex flex-col gap-1">
                  <label className="text-[10px] font-bold uppercase tracking-wide text-blue-600">Satuan <span className="text-blue-400 font-normal normal-case tracking-normal">(auto)</span></label>
                  <p className="text-xs text-gray-700 px-3 py-2 bg-blue-50 rounded-lg border border-blue-100 min-h-[32px] flex items-center">{form.satuan || "—"}</p>
                </div>
                <div className="flex flex-col gap-1">
                  <label className="text-[10px] font-bold uppercase tracking-wide text-blue-600">Baseline <span className="text-blue-400 font-normal normal-case tracking-normal">(auto)</span></label>
                  <p className="text-xs text-gray-500 italic px-3 py-2 bg-blue-50 rounded-lg border border-blue-100 min-h-[32px] flex items-center">{form.baseline || "—"}</p>
                </div>
                <div className="flex flex-col gap-1">
                  <label className="text-[10px] font-bold uppercase tracking-wide text-blue-600">Target (Yearly) <span className="text-blue-400 font-normal normal-case tracking-normal">(auto)</span></label>
                  <p className="text-xs font-bold text-[#1A284F] px-3 py-2 bg-blue-50 rounded-lg border border-blue-100 min-h-[32px] flex items-center">{pending.targetYearly || "—"}</p>
                </div>
                <div className="flex flex-col gap-1">
                  <label className="text-[10px] font-bold uppercase tracking-wide text-blue-600">Monthly Target <span className="text-blue-400 font-normal normal-case tracking-normal">(auto)</span></label>
                  <p className="text-xs font-bold text-[#1A284F] px-3 py-2 bg-blue-50 rounded-lg border border-blue-100 min-h-[32px] flex items-center">{form.target || "—"}</p>
                </div>
              </div>
              <div className="mt-3 max-w-xs">
                <label className="text-[10px] font-bold uppercase tracking-wide text-blue-600">
                  Actual <span className="text-blue-400 font-normal normal-case tracking-normal">(auto · read-only)</span>
                </label>
                <p className="mt-1 w-full text-xs font-bold text-gray-800 px-3 py-2 bg-blue-50 rounded-lg border border-blue-100 min-h-[34px] flex items-center select-none">
                  {form.actual || "—"}
                </p>
              </div>
              <p className="mt-2 text-[10px] text-blue-500 flex items-center gap-1">
                <Info className="w-3 h-3 shrink-0" /> Periode, KPI, Satuan, Baseline, Target (Yearly), Monthly Target, dan Actual terisi otomatis (read-only) sesuai baris KPI pada tabel KPI Tracking.
              </p>
            </div>
          </div>

          {/* ── Section 2: Analisis Akar Masalah (5 Why) ── */}
          <div className="border border-gray-200 rounded-2xl overflow-hidden shadow-sm">
            <div className="px-5 py-3 bg-[#1A284F]">
              <p className="text-xs font-bold text-white uppercase tracking-widest">Analisis Akar Masalah (5 Why)</p>
            </div>
            <div className="p-5 bg-white flex flex-col gap-4">
              {/* Per-block: Masalah Utama + Kenapa A/B/C + Action Plan */}
              {blocks.map((block, bi) => {
                const isInternal  = block.masalahUtama.startsWith("[Faktor Internal]");
                const isEksternal = block.masalahUtama.startsWith("[Faktor Eksternal]");
                const hasFactor   = isInternal || isEksternal;
                const factorKey   = isInternal ? "Faktor Internal" : isEksternal ? "Faktor Eksternal" : "";
                const bodyText    = hasFactor ? block.masalahUtama.replace(/^\[Faktor (Internal|Eksternal)\]\s*/, "") : block.masalahUtama;
                return (
                  <div key={block.id} className="border border-gray-200 rounded-xl overflow-hidden">
                    {/* Block header */}
                    <div className="flex items-center justify-between px-4 py-2.5 bg-[#1A284F]/5 border-b border-gray-200">
                      <span className="text-[11px] font-bold text-[#1A284F] uppercase tracking-widest">
                        Masalah Utama #{bi + 1}
                      </span>
                      {blocks.length > 1 && (
                        <button
                          onClick={() => setBlocks((bs) => bs.filter((b) => b.id !== block.id))}
                          className="flex items-center gap-1 text-[10px] text-gray-400 hover:text-red-500 transition-colors px-2 py-1 rounded hover:bg-red-50"
                        >
                          <X className="w-3 h-3" /> Hapus
                        </button>
                      )}
                    </div>

                    <div className="p-4 flex flex-col gap-4">
                      {/* ── Masalah Utama ── */}
                      <div className="flex flex-col gap-2">
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-wide">Faktor:</span>
                          <span className="text-[9px] text-gray-400">Pilih faktor terlebih dahulu, lalu jelaskan masalahnya</span>
                        </div>
                        <div className="flex items-center gap-2">
                          {(["Faktor Internal", "Faktor Eksternal"] as const).map((f) => (
                            <button key={f} type="button" onClick={() => setBlockMasalahFactor(block.id, f)}
                              className={`text-xs font-semibold px-2.5 py-1 rounded-full border transition-colors ${
                                factorKey === f
                                  ? f === "Faktor Internal" ? "bg-blue-600 text-white border-blue-600" : "bg-orange-500 text-white border-orange-500"
                                  : f === "Faktor Internal" ? "bg-blue-50 text-blue-600 border-blue-200 hover:bg-blue-100" : "bg-orange-50 text-orange-600 border-orange-200 hover:bg-orange-100"
                              }`}>{f}</button>
                          ))}
                        </div>
                        {(hasFactor || bodyText) ? (
                          <textarea value={bodyText} rows={2}
                            onChange={(e) => setBlockMasalahText(block.id, hasFactor ? `[${factorKey}] ${e.target.value}` : e.target.value)}
                            placeholder={`Jelaskan ${factorKey || "masalah"}…`}
                            className="w-full text-xs border border-gray-200 rounded-lg px-3 py-2 outline-none focus:border-[#1A284F] resize-none bg-gray-50"
                          />
                        ) : (
                          <div className="flex items-center gap-2 px-3 py-2 bg-amber-50 border border-amber-200 rounded-lg">
                            <Info className="w-3 h-3 text-amber-500 shrink-0" />
                            <span className="text-[10px] text-amber-700 font-medium">Pilih Faktor Internal atau Faktor Eksternal di atas untuk melanjutkan mengisi deskripsi masalah</span>
                          </div>
                        )}
                      </div>

                      {/* ── Kenapa A / B / C ── */}
                      <div className="flex flex-col gap-3">
                        {[
                          { fk: "kenapaA" as const, label: "Kenapa A? (B)", hint: "Alasan/kendala sehingga masalah utama terjadi" },
                          { fk: "kenapaB" as const, label: "Kenapa B? (C)", hint: "Alasan/kendala sehingga (B) terjadi" },
                          { fk: "kenapaC" as const, label: "Kenapa C? (D)", hint: "Alasan/kendala sehingga (C) terjadi" },
                        ].map(({ fk, label, hint }) => (
                          <div key={fk} className="flex flex-col gap-1">
                            <label className={`text-[10px] font-bold uppercase tracking-wide ${hasFactor ? "text-gray-500" : "text-gray-300"}`}>{label}</label>
                            {hint && <p className="text-[10px] text-gray-400 -mt-0.5">{hint}</p>}
                            <div className="group relative">
                              <textarea rows={2} value={block[fk]}
                                disabled={!hasFactor}
                                onChange={(e) => updateBlock(block.id, { [fk]: e.target.value })}
                                placeholder={hasFactor ? "—" : "Pilih Faktor terlebih dahulu"}
                                className={F_CLS + " resize-none disabled:cursor-not-allowed disabled:bg-gray-50 disabled:text-gray-300"} />
                              {!hasFactor && (
                                <span role="tooltip" className="pointer-events-none invisible absolute left-1/2 top-full z-20 mt-1 w-64 -translate-x-1/2 rounded-lg bg-[#1A284F] px-3 py-2 text-[11px] font-medium text-white opacity-0 shadow-lg transition-opacity group-hover:visible group-hover:opacity-100">
                                  Pilih Faktor Internal atau Faktor Eksternal pada Masalah Utama terlebih dahulu untuk mengisi {label}.
                                </span>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>

                      {/* ── Action Plan (inside this block) ── */}
                      <div className="border border-gray-200 rounded-xl overflow-hidden">
                        <div className="flex items-center justify-between px-4 py-2.5 bg-gray-50 border-b border-gray-200">
                          <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Action Plan</span>
                          <button
                            onClick={() => addBlockAP(block.id)}
                            className="flex items-center gap-1 text-[10px] font-semibold text-[#1A284F] border border-[#1A284F]/30 px-2.5 py-1 rounded-lg hover:bg-[#1A284F]/5 transition-colors"
                          >
                            <Plus className="w-3 h-3" /> Tambah Action Plan
                          </button>
                        </div>
                        <div className="p-4 grid grid-cols-1 gap-3 lg:grid-cols-2">
                          {block.actionPlans.length === 0 && (
                            <p className="lg:col-span-2 text-xs text-gray-400 text-center py-4 border border-dashed border-gray-200 rounded-lg">
                              Klik "Tambah Action Plan" untuk menambahkan.
                            </p>
                          )}
                          {block.actionPlans.map((ap, ai) => (
                            <div key={ap.id} className="border border-gray-100 rounded-xl p-3 bg-white">
                              <div className="flex items-center justify-between mb-3">
                                <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wide">Action Plan #{ai + 1}</span>
                                <button onClick={() => removeBlockAP(block.id, ap.id)} className="p-1 text-gray-300 hover:text-red-400 transition-colors">
                                  <X className="w-3.5 h-3.5" />
                                </button>
                              </div>
                              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                <div className="sm:col-span-2 flex flex-col gap-1">
                                  <label className="text-[10px] font-bold uppercase tracking-wide text-gray-500">Usulan Tindak Lanjut</label>
                                  <textarea rows={2} value={ap.action}
                                    onChange={(e) => setBlockAP(block.id, ap.id, "action", e.target.value)}
                                    placeholder="Deskripsikan tindak lanjut untuk menyelesaikan kendala..."
                                    className={F_CLS + " resize-none"} />
                                </div>
                                <div className="flex flex-col gap-1">
                                  <label className="text-[10px] font-bold uppercase tracking-wide text-gray-500">Target Penyelesaian</label>
                                  <DatePickerID value={ap.targetDate} onChange={(iso) => setBlockAP(block.id, ap.id, "targetDate", iso)} size="sm" />
                                </div>
                                <div className="flex flex-col gap-1">
                                  <label className="text-[10px] font-bold uppercase tracking-wide text-gray-500">PIC</label>
                                  <input type="text" value={ap.pic}
                                    onChange={(e) => setBlockAP(block.id, ap.id, "pic", e.target.value)}
                                    placeholder="Nama PIC..." className={F_CLS} />
                                </div>
                                <div className="flex flex-col gap-1">
                                  <label className="text-[10px] font-bold uppercase tracking-wide text-gray-500">Status Perbaikan</label>
                                  <select value={ap.status}
                                    onChange={(e) => {
                                      const nextSt = e.target.value as StatusPerbaikan;
                                      setBlocks((bs) =>
                                        bs.map((b) =>
                                          b.id !== block.id
                                            ? b
                                            : {
                                                ...b,
                                                actionPlans: b.actionPlans.map((a) =>
                                                  a.id === ap.id
                                                    ? { ...a, status: nextSt, ...(nextSt !== "Selesai" ? { actualCompletionDate: "" } : {}) }
                                                    : a,
                                                ),
                                              },
                                        ),
                                      );
                                    }}
                                    className={F_CLS}>
                                    {RCA_STATUS_OPTIONS.map((s) => <option key={s} value={s}>{s}</option>)}
                                  </select>
                                  <span className={`inline-block w-fit mt-0.5 px-2 py-0.5 rounded-full text-[9px] font-bold ${RCA_STATUS_STYLE[ap.status]}`}>{ap.status}</span>
                                </div>
                                {ap.status === "Selesai" && (
                                  <div className="flex flex-col gap-1">
                                    <label className="text-[10px] font-bold uppercase tracking-wide text-emerald-700">Aktual Penyelesaian</label>
                                    <DatePickerID
                                      value={ap.actualCompletionDate ?? ""}
                                      onChange={(iso) => setBlockAP(block.id, ap.id, "actualCompletionDate", iso)}
                                      size="sm"
                                    />
                                  </div>
                                )}
                                <div className="flex flex-col gap-1">
                                  <label className="text-[10px] font-bold uppercase tracking-wide text-gray-500">Keterangan</label>
                                  <RCAListEditor items={ap.keterangan} onChange={(v) => setBlockAP(block.id, ap.id, "keterangan", v)} />
                                </div>
                                <div className="flex flex-col gap-1">
                                  <label className="text-[10px] font-bold uppercase tracking-wide text-gray-500">Output</label>
                                  <RCAListEditor items={ap.output} onChange={(v) => setBlockAP(block.id, ap.id, "output", v)} />
                                </div>
                                {ap.status === "Selesai" && (
                                  <div className="sm:col-span-2 flex flex-col gap-1">
                                    <label className="text-[10px] font-bold uppercase tracking-wide text-green-700">Upload Evidence ✎</label>
                                    <RCAMultiFileUpload files={ap.evidence} onChange={(v) => setBlockAP(block.id, ap.id, "evidence", v)} />
                                  </div>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}

              {/* Tambah Masalah Utama — gated until current block is complete */}
              <div className="flex flex-col gap-1">
                <button
                  onClick={() => { if (canAddBlock()) setBlocks((bs) => [...bs, newMasalahFormBlock()]); }}
                  disabled={!canAddBlock()}
                  className="flex items-center gap-1.5 text-xs font-semibold border-2 border-dashed rounded-xl px-4 py-3 w-full justify-center transition-colors disabled:cursor-not-allowed disabled:opacity-50 text-[#1A284F] border-[#1A284F]/40 hover:bg-[#1A284F]/5 disabled:hover:bg-transparent"
                >
                  <Plus className="w-3.5 h-3.5" /> Tambah Masalah Utama
                </button>
                {!canAddBlock() && (
                  <p className="text-[10px] text-amber-600 text-center">
                    Lengkapi semua field (Masalah, Kenapa A/B/C, dan minimal satu Action Plan) sebelum menambah masalah baru.
                  </p>
                )}
              </div>
            </div>
          </div>

        </div>
      </div>

      {/* Sticky footer */}
      <div className="flex justify-end gap-3 px-8 py-4 border-t border-gray-200 bg-white shrink-0">
        <button onClick={onClose} className="px-5 py-2 rounded-lg text-sm font-semibold border border-gray-200 text-gray-600 hover:bg-gray-50 transition-colors">
          Close
        </button>
        <button
          onClick={() => { if (canSave) setConfirmSubmitRca(true); }}
          disabled={!canSave}
          className="flex items-center gap-2 px-5 py-2 rounded-lg text-sm font-semibold bg-[#1A284F] text-white hover:bg-[#131d3b] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
        >
          <CheckCircle2 className="w-4 h-4" />
          Submit RCA
        </button>
      </div>
      {confirmSubmitRca && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/45 p-4" onClick={() => setConfirmSubmitRca(false)}>
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6 space-y-4" onClick={(e) => e.stopPropagation()}>
            <h3 className="text-base font-bold text-[#1A284F]">Submit Root Cause Analysis (RCA)?</h3>
            <p className="text-sm text-gray-600 leading-relaxed">
              RCA untuk <strong>{pending.kpiName}</strong> ({pending.monthLabel}) akan disimpan ke menu RCA Measurement (tag RCA berubah kuning) dan dikirim ke approver bersama <strong>Submit KPI Tracking</strong> bulan tsb (Check → Approval 1 → Approval 2 → Validate).
            </p>
            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setConfirmSubmitRca(false)}
                className="px-4 py-2 rounded-xl border border-gray-200 text-sm font-semibold text-gray-600 hover:bg-gray-50"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={() => {
                  setConfirmSubmitRca(false);
                  onSave(key, buildEntry(), blocks);
                  onClose();
                }}
                className="px-5 py-2 rounded-xl bg-[#1A284F] text-white text-sm font-semibold hover:bg-[#131d3b]"
              >
                Ya, Submit RCA
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function SuccessModal({ onClose }: { onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div className="bg-white rounded-2xl shadow-xl p-8 max-w-sm w-full mx-4 text-center">
        <div className="w-14 h-14 rounded-full bg-green-50 flex items-center justify-center mx-auto mb-4">
          <CheckCircle2 className="w-7 h-7 text-green-600" />
        </div>
        <h3 className="font-bold text-gray-900 text-lg mb-2">Submitted Successfully</h3>
        <p className="text-gray-500 text-sm mb-6">Your KPI Tracking has been submitted for approval.</p>
        <button onClick={onClose} className="px-8 py-2 rounded-full bg-[#1A284F] text-white text-sm font-semibold hover:bg-[#131d3b] transition-colors">Done</button>
      </div>
    </div>
  );
}

// ─── Open Lock Request Modal ─────────────────────────────────────────────────

function OpenLockRequestModal({ onCancel, onConfirm }: { onCancel: () => void; onConfirm: (reason: string) => void }) {
  const [reason, setReason] = useState("");
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-orange-50 flex items-center justify-center">
              <LockOpen className="w-4 h-4 text-orange-600" />
            </div>
            <div>
              <h3 className="font-bold text-[#1A284F] text-base leading-tight">Request Open Lock</h3>
              <p className="text-[11px] text-gray-400">Minta akses pengisian KPI Tracking ke Admin HR</p>
            </div>
          </div>
          <button onClick={onCancel} className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors">
            <X className="w-4 h-4 text-gray-400" />
          </button>
        </div>
        <div className="px-6 py-5 flex flex-col gap-4">
          <div className="px-4 py-3 rounded-xl bg-orange-50 border border-orange-200">
            <p className="text-xs font-semibold text-orange-700">
              Deadline pengisian KPI Tracking: <span className="font-bold">30 Juni 2026</span> telah terlewat.
            </p>
            <p className="text-[11px] text-orange-600 mt-1">
              Request ini akan dikirim ke Admin HR untuk disetujui. Admin akan menentukan batas waktu akses buka.
            </p>
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-[11px] font-bold uppercase tracking-wide text-gray-400">
              Alasan Permintaan <span className="text-red-500 normal-case font-normal">*wajib diisi</span>
            </label>
            <textarea
              rows={3}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Tuliskan alasan keterlambatan pengisian KPI Tracking..."
              className="text-sm border border-gray-200 rounded-xl px-4 py-3 outline-none focus:border-[#1A284F] resize-none placeholder:text-gray-400 transition-colors"
            />
          </div>
        </div>
        <div className="flex gap-3 justify-end px-6 py-4 border-t border-gray-100">
          <button onClick={onCancel} className="px-5 py-2 rounded-full border border-gray-200 text-sm font-semibold text-gray-600 hover:bg-gray-50 transition-colors">
            Batal
          </button>
          <button
            onClick={() => reason.trim() && onConfirm(reason.trim())}
            disabled={!reason.trim()}
            className="flex items-center gap-2 px-5 py-2 rounded-full bg-orange-500 text-white text-sm font-semibold hover:bg-orange-600 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            <Send className="w-3.5 h-3.5" /> Kirim Request
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Edit Request Modals ─────────────────────────────────────────────────────

const EDIT_MODAL_PERSP_COLOR: Record<string, string> = {
  Finansial: "text-blue-700",
  Financial: "text-blue-700",
  Proses: "text-purple-700",
  "Environment, Health & Safety": "text-green-700",
  Customer: "text-orange-700",
  "Learning & Growth": "text-pink-700",
};

function EditRequestModal({
  ownerUser,
  kpiItems,
  months,
  isBusinessWorkspace = false,
  isCurrentTabValidated = false,
  onCancel,
  onConfirm,
}: {
  ownerUser: ManagedUser;
  kpiItems: KPIItem[];
  months: MonthEntry[];
  isBusinessWorkspace?: boolean;
  isCurrentTabValidated?: boolean;
  onCancel: () => void;
  onConfirm: (targets: { kpiNo: string; monthId: string }[], reason: string) => void;
}) {
  const [selectedKpis, setSelectedKpis] = useState<string[]>([]);
  const [selectedMonths, setSelectedMonths] = useState<string[]>([]);
  const [reason, setReason] = useState("");
  const chainInfo = resolveKpiTrackingEditChain(ownerUser);
  const monthStatusMap = (() => {
    const map = new Map<string, KpiMonthState>();
    if (isBusinessWorkspace) {
      months.forEach((m) => {
        map.set(m.label, isCurrentTabValidated ? "validated" : "pending");
      });
      return map;
    }
    for (const entry of getKpiMonthStatuses(ownerUser.employeeId)) {
      map.set(entry.label, entry.state);
    }
    return map;
  })();

  const toggleKpi = (no: string) =>
    setSelectedKpis((prev) => (prev.includes(no) ? prev.filter((x) => x !== no) : [...prev, no]));
  const toggleMonth = (id: string) =>
    setSelectedMonths((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));

  const canSubmit = selectedKpis.length > 0 && selectedMonths.length > 0 && reason.trim().length > 0;

  const handleConfirm = () => {
    if (!canSubmit) return;
    const targets: { kpiNo: string; monthId: string }[] = [];
    selectedKpis.forEach((kpiNo) => {
      const kpiObj = kpiItems.find((k) => k.no === kpiNo);
      selectedMonths.forEach((monthId) => {
        const mObj = months.find((m) => m.id === monthId);
        if (kpiObj && mObj && isMonthBlockedForKpi(kpiObj, mObj.label)) return;
        targets.push({ kpiNo, monthId });
      });
    });
    if (targets.length === 0) {
      toast.warning("Bulan yang dipilih berstatus Inactive (diblok) untuk KPI tersebut sehingga field Aktual tidak aktif.");
      return;
    }
    onConfirm(targets, reason);
  };

  const sections = Array.from(new Set(kpiItems.map((k) => k.section || "A"))).sort();
  void sections;
  const lockSectionAEditRequest = !isBusinessWorkspace && isRsupGroupCompanyUnit(ownerUser.company) && !isRsupOperationalDirectorUser(ownerUser);
  const selectableKpiItems = lockSectionAEditRequest
    ? kpiItems.filter((k) => (k.section || "A").toUpperCase() !== "A")
    : kpiItems;
  const selectableSections = Array.from(new Set(selectableKpiItems.map((k) => k.section || "A"))).sort();
  const secHeaderTones = [
    "bg-blue-50 text-blue-700",
    "bg-indigo-50 text-indigo-700",
    "bg-teal-50 text-teal-700",
    "bg-slate-100 text-slate-700",
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-amber-50 flex items-center justify-center">
              <FileEdit className="w-4 h-4 text-amber-600" />
            </div>
            <div>
              <h3 className="font-bold text-[#1A284F] text-base leading-tight">Request Edit KPI Tracking</h3>
              <p className="text-[11px] text-gray-400">Pilih KPI dan bulan yang ingin diedit, lalu isi alasan</p>
            </div>
          </div>
          <button onClick={onCancel} className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors">
            <X className="w-4 h-4 text-gray-400" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5 flex flex-col gap-5">
          {/* Approvers */}
          <div className="flex flex-col gap-2">
            <p className="text-[11px] font-bold uppercase tracking-wide text-gray-400">
              Request akan dikirim ke (Skema 4 Tahap: Checker → AP1 → AP2 → Validator)
            </p>
            <div className="flex flex-col gap-2">
              {chainInfo.steps.map((step, idx) => (
                <div
                  key={step.stage}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-xl border ${
                    step.bypassed
                      ? "bg-gray-50 border-gray-200 opacity-75"
                      : "bg-[#1A284F]/5 border-[#1A284F]/15"
                  }`}
                >
                  <div className="w-7 h-7 rounded-full bg-[#1A284F] text-white text-xs font-bold flex items-center justify-center shrink-0">
                    {idx + 1}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="text-xs font-bold text-[#1A284F]">{step.name}</p>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-white border border-slate-200 text-slate-700">
                        {step.label}
                      </span>
                      {step.bypassed && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-50 border border-amber-200 text-amber-700">
                          Bypass
                        </span>
                      )}
                    </div>
                    <p className="text-[10px] text-gray-500 truncate">{step.position}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* KPI selection */}
          <div className="flex flex-col gap-2">
            <p className="text-[11px] font-bold uppercase tracking-wide text-gray-400">
              Pilih KPI yang ingin diedit{" "}
              <span className="text-red-500 normal-case font-normal">* wajib pilih</span>
            </p>
            <div className="rounded-xl border border-gray-200 overflow-hidden">
              {selectableKpiItems.length === 0 ? (
                <div className="px-4 py-6 text-center text-xs text-gray-400">
                  Belum ada data KPI pada akun ini.
                </div>
              ) : (
                selectableSections.map((sec, si) => {
                  const secRows = selectableKpiItems.filter((k) => (k.section || "A") === sec);
                  const first = secRows[0];
                  const secName = first?.sectionLabel || (sec === "A" ? "Objective KPI" : sec === "B" ? "Functional KPI" : `Section ${sec}`);
                  const toneCls = secHeaderTones[si % secHeaderTones.length];
                  return (
                    <React.Fragment key={sec}>
                      <div className={`px-3 py-2 border-b border-gray-100 ${toneCls}`}>
                        <span className="text-[10px] font-bold uppercase tracking-wider">
                          {sec}. {secName}
                        </span>
                      </div>
                      {secRows.map((kpi) => (
                        <label key={kpi.no} className="flex items-start gap-3 px-3 py-2.5 hover:bg-gray-50 cursor-pointer border-b border-gray-50 last:border-0">
                          <input
                            type="checkbox"
                            checked={selectedKpis.includes(kpi.no)}
                            onChange={() => toggleKpi(kpi.no)}
                            className="mt-0.5 accent-[#1A284F]"
                          />
                          <div className="flex-1 min-w-0 text-[11px] leading-relaxed">
                            <span className="font-bold text-[#1A284F] mr-2">{kpi.no}.</span>
                            <span className={`font-bold ${EDIT_MODAL_PERSP_COLOR[kpi.perspektif] ?? "text-slate-700"}`}>
                              {kpi.perspektif}
                            </span>
                            <span className="text-gray-400 font-semibold mx-1.5">-</span>
                            <span className="text-gray-800 font-medium">{kpi.kpi.split("\n")[0]}</span>
                          </div>
                        </label>
                      ))}
                    </React.Fragment>
                  );
                })
              )}
            </div>
          </div>

          {/* Month selection */}
          <div className="flex flex-col gap-2">
            <p className="text-[11px] font-bold uppercase tracking-wide text-gray-400">
              Pilih Bulan yang ingin diedit{" "}
              <span className="text-red-500 normal-case font-normal">* wajib pilih (hanya bulan berstatus Validated)</span>
            </p>
            <div className="flex flex-wrap gap-2">
              {months.map((m) => {
                const active = selectedMonths.includes(m.id);
                const mState = monthStatusMap.get(m.label) ?? "not_submitted";
                const isValidatedMonth = mState === "validated";
                const isPendingMonth = mState === "pending";
                const btnNode = (
                  <button
                    key={m.id}
                    type="button"
                    disabled={!isValidatedMonth}
                    onClick={() => {
                      if (!isValidatedMonth) return;
                      toggleMonth(m.id);
                    }}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                      !isValidatedMonth
                        ? isPendingMonth
                          ? "bg-amber-50 text-amber-700 border-amber-300 cursor-not-allowed opacity-85"
                          : "bg-gray-100 text-gray-400 border-gray-200 cursor-not-allowed"
                        : active
                        ? "bg-emerald-600 text-white border-emerald-600 ring-2 ring-emerald-200"
                        : "bg-emerald-50 text-emerald-800 border-emerald-300 hover:bg-emerald-100"
                    }`}
                  >
                    {displayMonth(m.label)}
                  </button>
                );
                if (!isValidatedMonth) {
                  return (
                    <Tooltip key={m.id}>
                      <TooltipTrigger asChild>
                        <span className="inline-flex">{btnNode}</span>
                      </TooltipTrigger>
                      <TooltipContent side="top" className="bg-[#1A284F] text-white text-[11px] px-2.5 py-1.5 rounded-lg shadow-lg z-[80]">
                        status belum submit/dalam proses approval
                      </TooltipContent>
                    </Tooltip>
                  );
                }
                return btnNode;
              })}
            </div>
            <div className="flex flex-wrap items-center gap-3 text-[10px] text-gray-500 pt-0.5">
              <span className="inline-flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-emerald-500" /> Validated (Dapat dipilih)</span>
              <span className="inline-flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-amber-400" /> Dalam proses approval (Read-only)</span>
              <span className="inline-flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-gray-300" /> Belum disubmit (Read-only)</span>
            </div>
          </div>

          {/* Reason */}
          <div className="flex flex-col gap-1.5">
            <label className="text-[11px] font-bold uppercase tracking-wide text-gray-400">
              Alasan Permintaan Edit <span className="text-red-500 normal-case font-normal">*wajib diisi</span>
            </label>
            <textarea
              rows={3}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Tuliskan alasan Anda meminta perubahan pada KPI Tracking yang telah disubmit…"
              className="text-sm border border-gray-200 rounded-xl px-4 py-3 outline-none focus:border-[#1A284F] resize-none leading-relaxed placeholder:text-gray-400 transition-colors"
            />
            <p className="text-[10px] text-gray-400 text-right">{reason.length} karakter</p>
          </div>
        </div>

        <div className="flex gap-3 justify-end px-6 py-4 border-t border-gray-100 shrink-0">
          <button onClick={onCancel} className="px-5 py-2 rounded-full border border-gray-200 text-sm font-semibold text-gray-600 hover:bg-gray-50 transition-colors">
            Batal
          </button>
          <button
            onClick={handleConfirm}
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

function EditRequestSuccessModal({ ownerUser, onClose }: { ownerUser: ManagedUser; onClose: () => void }) {
  const chainInfo = resolveKpiTrackingEditChain(ownerUser);
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
      <div className="bg-white rounded-2xl shadow-2xl p-8 max-w-sm w-full text-center">
        <div className="w-14 h-14 rounded-full bg-amber-50 flex items-center justify-center mx-auto mb-4">
          <CheckCircle2 className="w-7 h-7 text-amber-500" />
        </div>
        <h3 className="font-bold text-gray-900 text-lg mb-2">Request Terkirim</h3>
        <p className="text-gray-500 text-sm mb-1">Permintaan edit KPI Tracking telah dikirimkan ke</p>
        <div className="flex flex-col gap-1 mb-6 mt-2">
          {chainInfo.steps.filter((s) => !s.bypassed).map((s) => (
            <p key={s.stage} className="text-[#1A284F] font-semibold text-xs">
              {s.name} <span className="text-gray-400 font-normal">({s.label})</span>
            </p>
          ))}
        </div>
        <button onClick={onClose} className="px-8 py-2 rounded-full bg-[#1A284F] text-white text-sm font-semibold hover:bg-[#131d3b] transition-colors">
          Done
        </button>
      </div>
    </div>
  );
}

// ─── KPI Table ────────────────────────────────────────────────────────────────

const PERSP_COLOR: Record<string, string> = {
  "Finansial": "text-blue-700",
  "Proses": "text-purple-700",
  "Environment, Health & Safety": "text-green-700",
  "Customer": "text-orange-700",
  "Learning & Growth": "text-pink-700",
};

function KPITable({
  months,
  editable,
  editableMonthIds,
  onRemoveMonth,
  onAddMonth,
  cells,
  onCellChange,
  onCellBlur,
  onOpenRCA,
  onViewRCA,
  rcaMap,
  storedRCAStatus,
  approvedEditCells,
  highlightMissingRca,
  kpiItems = KPI_ITEMS,
  readOnlySectionA = false,
  maskConfidentialNetProfit = false,
  suppressSectionARca = false,
  directorSectionATracking,
  ownerCompany,
  submittedContext,
}: {
  months: MonthEntry[];
  editable: boolean;
  editableMonthIds: Set<string>;
  onRemoveMonth?: (id: string) => void;
  onAddMonth?: () => void;
  cells: Record<string, Record<CellKey, string>>;
  onCellChange?: (monthId: string, key: CellKey, val: string) => void;
  onCellBlur?: (kpi: KPIItem, monthId: string) => void;
  onOpenRCA?: (kpi: KPIItem, monthId: string, subIdx: number) => void;
  /** Called when user clicks a tag that already has an RCA (status ≠ "none") */
  onViewRCA?: (rcaKey: string, secondaryKey: string, kpiName: string, monthLabel: string) => void;
  rcaMap?: RCAMap;
  storedRCAStatus?: Record<string, RCAStatus>;
  approvedEditCells?: Set<string>;
  /** Highlight tag RCA merah (belum add RCA) saat Submit KPI Tracking diklik */
  highlightMissingRca?: boolean;
  /** Daftar KPI yang ditampilkan (DEMO: kosong untuk non-Administrator yang belum bertransaksi) */
  kpiItems?: KPIItem[];
  /** Jika true, Section A dikunci read-only & otomatis mengambil data Validated Direktur Operasional RSUP Group */
  readOnlySectionA?: boolean;
  /** Jika true, sembunyikan Baseline, Target, kolom bulanan, & Total pada baris Net Profit (dalam miliar) dengan tag "confidential" */
  maskConfidentialNetProfit?: boolean;
  /** Jika true, hilangkan seluruh tag & kewajiban RCA pada Section A bagi karyawan non-Direktur */
  suppressSectionARca?: boolean;
  /** Snapshot bulan & sel Section A yang sudah Validated dari KPI Tracking Personal Direktur Operasional RSUP Group */
  directorSectionATracking?: {
    validatedMonths: Array<{ id: string; label: string }>;
    validatedCellsByMonthLabel: Record<string, Record<string, string>>;
  };
  ownerCompany?: string;
  submittedContext?: KpiSubmittedTrackingContext;
}) {
  const sectionItems = (sec: string) => kpiItems.filter((k) => k.section === sec);

  const totalCols = 15 + months.length + 2 + (editable ? 1 : 0); // +1 for Total, +1 for Achievement

  // Gabungkan nilai sel Section A yang sudah Validated dari Direktur Operasional RSUP Group untuk user non-Direktur
  const effectiveCells = React.useMemo(() => {
    if (!readOnlySectionA) return cells;
    const merged: Record<string, Record<CellKey, string>> = {};
    const secANos = new Set(
      kpiItems.filter((k) => (k.section || "A").toUpperCase() === "A").map((k) => k.no),
    );
    for (const m of months) {
      const baseMonth = { ...(cells[m.id] ?? {}) };
      const dirValidatedForLabel = directorSectionATracking?.validatedCellsByMonthLabel?.[m.label];
      for (const no of secANos) {
        const kpiObj = kpiItems.find((x) => x.no === no);
        if (!kpiObj) continue;
        kpiObj.subRows.forEach((sub, si) => {
          if (sub.compute) return;
          const key = ck(no, si);
          if (dirValidatedForLabel) {
            if (dirValidatedForLabel[key] !== undefined) {
              baseMonth[key] = dirValidatedForLabel[key];
            } else if (sub.label.toLowerCase().startsWith("target")) {
              baseMonth[key] = resolveKpiMonthTarget(kpiObj, m.label);
            } else {
              delete baseMonth[key];
            }
          } else {
            // Bulan belum Validated pada KPI Tracking Direktur -> kosongkan aktual Section A
            if (sub.label.toLowerCase().startsWith("target")) {
              baseMonth[key] = resolveKpiMonthTarget(kpiObj, m.label);
            } else {
              delete baseMonth[key];
            }
          }
        });
      }
      merged[m.id] = baseMonth;
    }
    return merged;
  }, [cells, readOnlySectionA, months, kpiItems, directorSectionATracking]);

  const directorValidatedMonthEntries: MonthEntry[] = React.useMemo(() => {
    if (!readOnlySectionA || !directorSectionATracking) return [];
    return directorSectionATracking.validatedMonths.map((vm) => ({
      id: vm.id,
      label: vm.label,
      cells: directorSectionATracking.validatedCellsByMonthLabel[vm.label] ?? {},
    }));
  }, [readOnlySectionA, directorSectionATracking]);

  const directorSubmittedContext: KpiSubmittedTrackingContext | undefined = React.useMemo(() => {
    if (!directorSectionATracking) return undefined;
    return {
      submittedMonthLabels: new Set(directorSectionATracking.validatedMonths.map((vm) => vm.label)),
      submittedCellsByMonthLabel: directorSectionATracking.validatedCellsByMonthLabel,
      year: 2026,
    };
  }, [directorSectionATracking]);

  const computeEffectiveKpiAchievement = (kpi: KPIItem): number | null => {
    if (
      readOnlySectionA &&
      (kpi.section || "A").toUpperCase() === "A" &&
      (isSectionANetProfitRow(kpi) || isSectionAFatalityRow(kpi))
    ) {
      return computeGroupObjectiveSectionAAchievement(kpi, ownerCompany, directorSectionATracking);
    }
    return computeKPIAchievement(kpi, effectiveCells, months, submittedContext);
  };

  const ConfidentialBadge = () => (
    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-50 text-amber-700 border border-amber-200 lowercase tracking-wide select-none">
      confidential
    </span>
  );

  const getCellDisplay = (kpi: KPIItem, monthId: string, subIdx: number): string => {
    const sub = kpi.subRows[subIdx];
    const monthObj = months.find((m) => m.id === monthId);
    const getRawWithTargetFallback = (idx: number) => {
      const storedVal = effectiveCells[monthId]?.[ck(kpi.no, idx)] ?? "";
      const sRow = kpi.subRows[idx];
      if (sRow && !sRow.compute && sRow.label.toLowerCase().startsWith("target") && !storedVal && monthObj) {
        return resolveKpiSubRowMonthTarget(kpi, idx, monthObj.label);
      }
      return storedVal;
    };
    if (sub.compute) {
      return computeCell(kpi.subRows, getRawWithTargetFallback, subIdx, kpi.polaritas, false, kpi.baseline2025);
    }
    return getRawWithTargetFallback(subIdx);
  };

  const renderSectionRows = (sec: string) =>
    sectionItems(sec).map((kpi) => {
      const isSecARow = (kpi.section || "A").toUpperCase() === "A";
      const isAchievementOnlySecARow = Boolean(
        readOnlySectionA && isSecARow && (isSectionANetProfitRow(kpi) || isSectionAFatalityRow(kpi)),
      );
      const isMaskedConfidentialRow = Boolean(maskConfidentialNetProfit && isSectionANetProfitRow(kpi));
      const renderedSubRows = isAchievementOnlySecARow ? [kpi.subRows[0]] : kpi.subRows;
      return renderedSubRows.map((sub, si) => {
        const isFirst = si === 0;
        const rs = renderedSubRows.length;
        const isComputed = !!sub.compute;

        return (
          <tr key={`${kpi.no}_${si}`} className={`border-t border-gray-200 ${sub.bold ? "bg-gray-50" : "bg-white"}`}>
            {isFirst && (
              <>
                <td rowSpan={rs} className="border border-gray-200 text-center text-xs font-semibold text-gray-600 bg-white align-top py-2 px-2"
                  style={{ position: "sticky", left: 0, zIndex: 12, minWidth: W_NO, maxWidth: W_NO }}>
                  {kpi.no}
                </td>
                <td rowSpan={rs} className="border border-gray-200 align-top py-2 px-3 bg-white"
                  style={{ position: "sticky", left: W_NO, zIndex: 12, minWidth: W_PERSP, maxWidth: W_PERSP }}>
                  <span className={`text-xs font-bold ${PERSP_COLOR[kpi.perspektif] ?? "text-gray-700"}`}>{kpi.perspektif}</span>
                </td>
                <td rowSpan={rs} className="border border-gray-200 align-top py-2 px-3 bg-white"
                  style={{ position: "sticky", left: W_NO + W_PERSP, zIndex: 12, minWidth: W_KPI, maxWidth: W_KPI, boxShadow: "2px 0 5px -2px rgba(15,23,42,0.12)" }}>
                  <p className="text-xs font-medium text-gray-800 whitespace-pre-line leading-relaxed">{kpi.kpi}</p>
                  {Boolean(kpi.hasKpiSub && kpi.kpiSubs && kpi.kpiSubs.length > 0) && (
                    <div className="mt-1.5 flex flex-col items-start gap-1">
                      {kpi.kpiSubs!.map((sub, sIdx) => (
                        <span
                          key={sub.id || sIdx}
                          className={`inline-flex items-center px-1.5 py-0.5 rounded border text-[10px] font-semibold ${TRACKING_SUB_KPI_TAG_CLASSES[sIdx % TRACKING_SUB_KPI_TAG_CLASSES.length]}`}
                        >
                          {formatSubKpiNumberedTag(sub, sIdx)}
                        </span>
                      ))}
                    </div>
                  )}
                </td>
                <td rowSpan={rs} className="border border-gray-200 align-top py-2 px-3 text-xs text-gray-600" style={{ minWidth: 110 }}>{kpi.satuan}</td>
                <td rowSpan={rs} className="border border-gray-200 align-top py-2 px-3 text-xs text-gray-600 text-center" style={{ minWidth: 90 }}>{kpi.formula}</td>
                <td rowSpan={rs} className="border border-gray-200 align-top py-2 px-2 text-center" style={{ minWidth: 64 }}>
                  <span className="px-2 py-0.5 bg-[#1A284F] text-white rounded-full text-[10px] font-bold">{kpi.bobot}</span>
                </td>
                <td rowSpan={rs} className="border border-gray-200 align-top py-2 px-3 text-xs text-gray-600 leading-relaxed" style={{ minWidth: 220 }}>{kpi.definisi}</td>
                <td rowSpan={rs} className="border border-gray-200 align-top py-2 px-3 text-xs text-gray-600" style={{ minWidth: 155 }}>{kpi.source}</td>
                <td rowSpan={rs} className="border border-gray-200 align-top py-2 px-3 text-xs text-gray-700 font-medium text-center" style={{ minWidth: 88 }}>
                  {isMaskedConfidentialRow ? (
                    <ConfidentialBadge />
                  ) : kpi.indicatorMode === "ratio" ? (
                    <span className="inline-block px-2 py-0.5 rounded-full text-[11px] font-bold bg-purple-50 text-purple-700 border border-purple-200">{kpi.baseline2025}</span>
                  ) : (kpi.colorIndicator || isKnownKpiColorBandValue(kpi.baseline2025)) ? (
                    (() => { const m = kpiBaselineColorMeta(kpi.baseline2025); return m ? (
                      <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-bold border" style={{ background: m.bg, borderColor: m.border, color: m.color }}>
                        <span className="w-2 h-2 rounded-full shrink-0" style={{ background: m.dot }} />{m.label}
                      </span>
                    ) : <span>{kpi.baseline2025}</span>; })()
                  ) : kpi.baseline2025}
                </td>
                <td rowSpan={rs} className="border border-gray-200 align-top py-2 px-3 text-xs font-bold text-[#1A284F] text-center" style={{ minWidth: 88 }}>
                  {isMaskedConfidentialRow ? (
                    <ConfidentialBadge />
                  ) : kpi.indicatorMode === "ratio" ? (
                    <span className="inline-block px-2 py-0.5 rounded-full text-[11px] font-bold bg-purple-50 text-purple-700 border border-purple-200">{kpi.target2026}</span>
                  ) : (kpi.colorIndicator || isKnownKpiColorBandValue(kpi.target2026)) ? (
                    (() => { const m = kpiColorBandMeta(kpi.target2026); return m ? (
                      <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-bold border" style={{ background: m.bg, borderColor: m.border, color: m.color }}>
                        <span className="w-2 h-2 rounded-full shrink-0" style={{ background: m.dot }} />{m.label}
                      </span>
                    ) : <span>{kpi.target2026}</span>; })()
                  ) : kpi.target2026}
                </td>
                <td rowSpan={rs} className="border border-gray-200 align-top py-2 px-2 text-center" style={{ minWidth: 88 }}>
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${kpi.polaritas === "Maximize" ? "bg-blue-50 text-blue-700" : kpi.polaritas === "Stabilize" ? "bg-emerald-50 text-emerald-700" : "bg-orange-50 text-orange-700"}`}>
                    {kpi.polaritas}
                  </span>
                </td>
                <td rowSpan={rs} className="border border-gray-200 align-top py-2 px-3 text-xs text-gray-600 whitespace-pre-line leading-relaxed" style={{ minWidth: 230 }}>{kpi.detailFormula}</td>
                <td rowSpan={rs} className="border border-gray-200 align-top py-2 px-3 text-xs text-gray-600 whitespace-pre-line leading-relaxed" style={{ minWidth: 160 }}>{kpi.keterangan || "—"}</td>
                <td rowSpan={rs} className="border border-gray-200 align-top py-2 px-3 text-xs text-gray-600 text-center" style={{ minWidth: 120 }}>
                  {deriveTrackingPeriodeLabel(kpi.satuan, kpi.trackingPeriod)}
                </td>
              </>
            )}

            {/* Sub-row label */}
            <td className={`border border-gray-200 py-2 px-3 text-xs ${isAchievementOnlySecARow ? "bg-indigo-50/45 font-semibold text-[#1A284F]" : sub.bold ? "font-bold text-gray-800" : "text-gray-600"}`} style={{ minWidth: 170 }}>
              <div className="flex items-center gap-1 flex-wrap">
                {isAchievementOnlySecARow ? (
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-indigo-800">
                    <Lock className="w-3 h-3 text-indigo-600 shrink-0" />
                    Achievement KPI Group
                  </span>
                ) : (
                  sub.label
                )}
                {isComputed && <span className="text-[9px] text-emerald-600 font-normal">(auto)</span>}
                {sub.compute?.type === "ratio" && sub.compute.subPolaritas && (
                  <span
                    className={`px-1.5 py-0 rounded-full text-[9px] font-bold border ${
                      sub.compute.subPolaritas === "Minimize"
                        ? "bg-orange-50 text-orange-700 border-orange-200"
                        : "bg-blue-50 text-blue-700 border-blue-200"
                    }`}
                  >
                    {sub.compute.subPolaritas}
                  </span>
                )}
                {kpi.indicatorMode === "ratio" && sub.label === "News Negatif" && (
                  <span className="text-[9px] text-red-500 font-normal">(berita negatif)</span>
                )}
                {kpi.indicatorMode === "ratio" && sub.label === "News Positif" && (
                  <span className="text-[9px] text-green-600 font-normal">(min ×{kpi.ratioMultiplier})</span>
                )}
              </div>
            </td>

            {/* Monthly cells */}
            {months.map((m) => {
              if (isAchievementOnlySecARow) {
                return (
                  <td
                    key={m.id}
                    className="border border-gray-200 bg-slate-50/70 text-center align-middle py-2 px-2 text-slate-400 text-xs select-none"
                    style={{ minWidth: 120 }}
                    title="Section Objective menampilkan bagian Achievement otomatis dari KPI Tracking Group."
                  >
                    —
                  </td>
                );
              }
              if (isMaskedConfidentialRow) {
                if (!isFirst) return null;
                return (
                  <td
                    key={m.id}
                    rowSpan={rs}
                    className="border border-amber-200/70 bg-amber-50/35 text-center align-middle py-2 px-2 select-none"
                    style={{ minWidth: 120 }}
                    title="Data realisasi bulanan Net Profit bersifat rahasia (confidential) untuk level GM ke bawah."
                  >
                    <ConfidentialBadge />
                  </td>
                );
              }
              const isBlockedMonthCell = isMonthBlockedForKpiSubRow(kpi, si, m.label);
              if (isBlockedMonthCell) {
                const isTargetRowBlocked = !sub.compute && sub.label.toLowerCase().startsWith("target");
                return (
                  <td
                    key={m.id}
                    className="border border-slate-200 bg-slate-100/85 text-center text-xs py-1 px-1 select-none"
                    style={{ minWidth: 120 }}
                    title={`KPI ini di bulan ${resolveFullIdMonthName(m.label)} Anda inactive kan pada saat membuat KPI Setting.`}
                  >
                    {isComputed ? (
                      <span className="text-slate-400 text-[11px] font-medium" title="Bulan Inactive tidak memicu RCA">—</span>
                    ) : isTargetRowBlocked ? (
                      <div className="inline-flex items-center justify-center gap-1 px-1.5 py-0.5 rounded bg-slate-200/75 text-slate-500 text-[10px] font-semibold">
                        <Lock className="w-2.5 h-2.5 text-slate-400 shrink-0" />
                        <span>0 · Inactive</span>
                      </div>
                    ) : (
                      <div className="inline-flex items-center justify-center gap-1 px-1.5 py-0.5 rounded bg-rose-50/80 border border-rose-200/80 text-rose-600/80 text-[10px] font-semibold cursor-not-allowed">
                        <Lock className="w-2.5 h-2.5 shrink-0" />
                        <span>0 · Inactive</span>
                      </div>
                    )}
                  </td>
                );
              }
              const val = getCellDisplay(kpi, m.id, si);
              const isLockedAutoSecA = Boolean(readOnlySectionA && isSecARow);
              const isMthEditable = !isLockedAutoSecA && editable && editableMonthIds.has(m.id);
              const isTargetRow = !sub.compute && sub.label.toLowerCase().startsWith("target");
              const isApproved = !isLockedAutoSecA && !isComputed && !isTargetRow && (approvedEditCells?.has(`${kpi.no}::${m.id}`) ?? false);
              const isCellEditable = (isMthEditable && !isTargetRow) || isApproved;
              // Red bg for fillable cells that are still empty
              const isActualRow = !isComputed && !isTargetRow;
              const cellVal = effectiveCells[m.id]?.[ck(kpi.no, si)] ?? "";
              const isEmptyActual = !isLockedAutoSecA && isActualRow && !cellVal.trim();
              return (
                <td key={m.id} className={`border text-center text-xs py-1 px-1 ${
                  isEmptyActual
                    ? "bg-red-50 border-red-200"
                    : isComputed ? "bg-emerald-50/80 border-gray-200" : isTargetRow ? "bg-sky-50/70 border-gray-200" : isLockedAutoSecA ? "bg-slate-50 border-gray-200" : sub.bold ? "bg-green-50/60 border-gray-200" : "bg-green-50 border-gray-200"
                } ${isCellEditable ? "ring-1 ring-inset ring-blue-300" : ""}`} style={{ minWidth: 120 }}>
                  {kpi.colorIndicator && !isComputed && isTargetRow ? (
                    /* Target sub-row for color-indicator KPI: read-only colored badge */
                    (() => {
                      const cv = val || resolveKpiMonthTarget(kpi, m.label);
                      const cm = kpiColorBandMeta(cv);
                      return cm ? (
                        <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[10px] font-bold border" style={{ background: cm.bg, borderColor: cm.border, color: cm.color }}>
                          <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ background: cm.dot }} />{cm.label}
                        </span>
                      ) : <span className="text-gray-400 text-[11px]">{cv || "—"}</span>;
                    })()
                  ) : kpi.colorIndicator && !isComputed ? (
                    /* Realisasi sub-row for color-indicator KPI */
                    (() => {
                      const rawColor = effectiveCells[m.id]?.[ck(kpi.no, si)] ?? "";
                      const cellVal = normalizeKpiColorBandValue(rawColor) || rawColor;
                      const cm = kpiColorBandMeta(cellVal);
                      return isCellEditable ? (
                        <select
                          value={cellVal}
                          onChange={(e) => onCellChange?.(m.id, ck(kpi.no, si), e.target.value)}
                          className="w-full text-[10px] font-semibold border rounded-md px-0.5 py-1 outline-none cursor-pointer text-center"
                          style={{ borderColor: cm ? cm.border : "#e5e7eb", color: cm ? cm.color : "#9ca3af", background: cm ? cm.bg : "white" }}
                        >
                          <option value="">— Warna —</option>
                          {rawColor && !normalizeKpiColorBandValue(rawColor) && <option value={rawColor}>{rawColor} (tidak valid)</option>}
                          {KPI_COLOR_BANDS.map((o) => (
                            <option key={o.value} value={o.value}>{o.label}</option>
                          ))}
                        </select>
                      ) : (
                        cm ? (
                          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[10px] font-bold border" style={{ background: cm.bg, borderColor: cm.border, color: cm.color }}>
                            <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ background: cm.dot }} />{cm.label}
                          </span>
                        ) : <span className="text-gray-400 text-[11px]">{rawColor || "—"}</span>
                      );
                    })()
                  ) : isComputed ? (
                    <div className="flex flex-col items-center gap-1">
                      <span className={`font-bold ${getPctColor(val)}`}>{val || "—"}</span>
                      {(() => {
                        if (suppressSectionARca && isSecARow) return null;
                        // Hide RCA tag on "% Pencapaian Total" (avg of multiple sub-rows)
                        if (sub.compute?.type === "avg") return null;
                        const getRawForCell = (idx: number) => {
                          const cellVal = effectiveCells[m.id]?.[ck(kpi.no, idx)] ?? "";
                          const sRow = kpi.subRows[idx];
                          if (sRow && !sRow.compute && sRow.label.toLowerCase().startsWith("target") && !cellVal) {
                            return resolveKpiSubRowMonthTarget(kpi, idx, m.label);
                          }
                          return cellVal;
                        };
                        if (doesKpiSubRowRequireRca(kpi, si, getRawForCell, val)) {
                          const subMeta = getKpiSubItemMeta(kpi, si, m.id);
                          const rcaKey = subMeta.rcaKey;
                          // Derive status: inline rcaMap entry (proper status check), then stored, then none
                          const inlineEntry = rcaMap?.[rcaKey] ?? (!subMeta.isMultiItem ? rcaMap?.[subMeta.legacyRcaKey] : undefined);
                          const secondaryKey = `${subMeta.itemKpiName}__${displayMonth(m.label)}`;
                          const secondaryKeyId = `${subMeta.itemKpiName}__${toIdShortPeriode(m.label)}`;
                          const legacyNameKeyEn = !subMeta.isMultiItem ? `${kpi.kpi.split("\n")[0]}__${displayMonth(m.label)}` : "";
                          const legacyNameKeyId = !subMeta.isMultiItem ? `${kpi.kpi.split("\n")[0]}__${toIdShortPeriode(m.label)}` : "";
                          // Status tersimpan di backend (RCA tersimpan permanen) diprioritaskan agar tag tetap kuning hingga Closed
                          const storedStatus: RCAStatus | undefined =
                            storedRCAStatus?.[rcaKey] ??
                            (!subMeta.isMultiItem ? storedRCAStatus?.[subMeta.legacyRcaKey] : undefined) ??
                            storedRCAStatus?.[secondaryKey] ??
                            storedRCAStatus?.[secondaryKeyId] ??
                            (legacyNameKeyEn ? storedRCAStatus?.[legacyNameKeyEn] : undefined) ??
                            (legacyNameKeyId ? storedRCAStatus?.[legacyNameKeyId] : undefined);
                          const status: RCAStatus = storedStatus
                            ?? (inlineEntry ? (inlineEntryToStatus(inlineEntry) === "closed" ? "closed" : "outstanding") : "none");

                          // Tag only shows color change when RCA has been filled (status ≠ "none")
                          const isFilled = status !== "none";

                          const tagStyle = isFilled
                            ? status === "closed"
                              ? { cls: "bg-green-100 text-green-700 hover:bg-green-200", dot: "bg-green-500", label: "RCA sudah dibuat, status closed/selesai" }
                              : { cls: "bg-amber-100 text-amber-700 hover:bg-amber-200", dot: "bg-amber-500", label: "RCA sudah dibuat, status open/onprogress" }
                            : { cls: "bg-red-100 text-red-600 hover:bg-red-200 animate-pulse", dot: "bg-red-500", label: "RCA belum dibuat, wajib buat RCA" };

                          // Filled tag → view-only; unfilled tag → open create form
                          const handleTagClick = isFilled
                            ? () => onViewRCA?.(rcaKey, secondaryKeyId || secondaryKey, subMeta.itemKpiName, displayMonth(m.label))
                            : () => onOpenRCA?.(kpi, m.id, si);

                          const canInteract = isFilled ? !!onViewRCA : !!onOpenRCA;

                          const highlightCls =
                            !isFilled && highlightMissingRca
                              ? " ring-2 ring-red-500 ring-offset-1 scale-110 shadow-[0_0_0_4px_rgba(248,113,113,0.35)]"
                              : "";
                          if (canInteract) {
                            return (
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <button
                                    type="button"
                                    onClick={handleTagClick}
                                    data-rca-missing={!isFilled ? "true" : undefined}
                                    className={`flex items-center gap-1 px-1.5 py-0.5 rounded text-[9px] font-bold transition-all cursor-pointer ${tagStyle.cls}${highlightCls}`}
                                  >
                                    <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${tagStyle.dot}`} />
                                    RCA
                                  </button>
                                </TooltipTrigger>
                                <TooltipContent side="top" className="max-w-xs bg-[#1A284F] text-white px-2.5 py-1.5 rounded-lg shadow-lg text-[11px] font-medium">
                                  {tagStyle.label}
                                </TooltipContent>
                              </Tooltip>
                            );
                          }
                          return (
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <span
                                  data-rca-missing={!isFilled ? "true" : undefined}
                                  className={`flex items-center gap-1 px-1.5 py-0.5 rounded text-[9px] font-bold transition-all cursor-default ${tagStyle.cls.replace(/ hover:\S+/g, "").replace(" animate-pulse", "")}${highlightCls}`}
                                >
                                  <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${tagStyle.dot}`} />
                                  RCA
                                </span>
                              </TooltipTrigger>
                              <TooltipContent side="top" className="max-w-xs bg-[#1A284F] text-white px-2.5 py-1.5 rounded-lg shadow-lg text-[11px] font-medium">
                                {tagStyle.label}
                              </TooltipContent>
                            </Tooltip>
                          );
                        }
                        return null;
                      })()}
                    </div>
                  ) : isCellEditable ? (
                    (() => {
                      const curRawVal = effectiveCells[m.id]?.[ck(kpi.no, si)] ?? "";
                      const newsCellErr = kpi.ratioType === "news" ? validateNewsRatioInput(curRawVal) : null;
                      return (
                        <div className="flex flex-col items-center">
                          <input
                            type="text"
                            inputMode={kpi.ratioType === "news" ? "text" : "decimal"}
                            value={curRawVal}
                            onChange={(e) =>
                              onCellChange?.(
                                m.id,
                                ck(kpi.no, si),
                                kpi.ratioType === "news"
                                  ? sanitizeNewsRatioInput(e.target.value)
                                  : sanitizeKpiNumericInput(e.target.value),
                              )
                            }
                            placeholder={kpi.ratioType === "news" ? "Pos:Neg" : "—"}
                            title={newsCellErr ?? undefined}
                            className={`w-full text-center text-xs bg-transparent outline-none ${
                              newsCellErr
                                ? "text-rose-700 font-bold underline decoration-rose-400"
                                : isEmptyActual
                                ? "placeholder-red-300 text-gray-700"
                                : "placeholder-gray-300 text-gray-700"
                            } ${sub.bold ? "font-bold" : ""}`}
                          />
                          {newsCellErr && (
                            <span className="text-[9px] text-rose-600 font-semibold leading-tight mt-0.5">{newsCellErr}</span>
                          )}
                        </div>
                      );
                    })()
                  ) : isTargetRow ? (
                    <div className="flex items-center justify-center gap-1">
                      {kpi.indicatorMode === "ratio" ? (
                        <span className="font-bold text-purple-700 bg-purple-50 border border-purple-200 px-1.5 py-0.5 rounded-full text-[10px]">{val || "—"}</span>
                      ) : (
                        <span className="font-semibold text-sky-700">{val || "—"}</span>
                      )}
                      <Lock className="w-2.5 h-2.5 text-sky-400 shrink-0" />
                    </div>
                  ) : (
                    <span className={sub.bold ? "font-bold text-gray-800" : "text-gray-700"}>{val || "—"}</span>
                  )}
                </td>
              );
            })}

            {/* Total cell */}
            {isAchievementOnlySecARow ? (
              <td
                className="border border-gray-200 bg-slate-50/70 text-center align-middle py-2 px-2 text-slate-400 text-xs select-none"
                style={{ minWidth: 120 }}
                title="Section Objective menampilkan bagian Achievement otomatis dari KPI Tracking Group."
              >
                —
              </td>
            ) : isMaskedConfidentialRow ? (
              isFirst ? (
                <td
                  rowSpan={rs}
                  className="border border-amber-200/70 bg-amber-50/35 text-center align-middle py-2 px-2 select-none"
                  style={{ minWidth: 120 }}
                  title="Total 2026 Net Profit bersifat rahasia (confidential) untuk level GM ke bawah."
                >
                  <ConfidentialBadge />
                </td>
              ) : null
            ) : (
              <td className={`border border-gray-200 text-center text-xs py-1 px-2 ${
                isComputed ? "bg-blue-50/80" : sub.bold ? "bg-blue-50/40" : "bg-blue-50/20"
              }`} style={{ minWidth: 120 }}>
                {(() => {
                  const total =
                    readOnlySectionA && isSecARow && directorSectionATracking
                      ? computeTotal2026(kpi, si, directorSectionATracking.validatedCellsByMonthLabel, directorValidatedMonthEntries, false, directorSubmittedContext)
                      : computeTotal2026(kpi, si, effectiveCells, months, false, submittedContext);
                  const colorCls = isComputed || sub.bold
                    ? getPctColor(total)
                    : (total === "—" ? "text-gray-300" : "text-blue-800");
                  return (
                    <span className={`${sub.bold ? "font-bold" : ""} ${colorCls}`}>
                      {total}
                    </span>
                  );
                })()}
              </td>
            )}

            {/* Achievement cell — per KPI (rowSpan) */}
            {isFirst && (() => {
              const ach = computeEffectiveKpiAchievement(kpi);
              const bobotDec = parseBobotDecimal(kpi.bobot);
              const cappedAch = ach !== null ? Math.min(ach, 100) : null;
              const score = cappedAch !== null ? (cappedAch / 100) * bobotDec * 100 : null;
              const achColor = ach !== null
                ? ach >= 100 ? "text-green-700" : "text-rose-600"
                : "text-gray-300";
              return (
                <td rowSpan={rs} className="border border-gray-200 text-center bg-[#0a2a4a]/5 py-2 px-2 align-middle" style={{ minWidth: 110 }}>
                  {ach !== null ? (
                    <div className="flex flex-col items-center gap-1">
                      <span className={`text-sm font-bold ${achColor}`}>{ach.toFixed(1)}%</span>
                      <div className="w-full bg-gray-200 rounded-full h-1.5 overflow-hidden">
                        <div
                          className={`h-1.5 rounded-full ${ach >= 100 ? "bg-green-500" : "bg-rose-500"}`}
                          style={{ width: `${Math.min(ach, 100)}%` }}
                        />
                      </div>
                      <span className="text-[9px] text-gray-500">Score</span>
                      <span className={`text-xs font-bold ${achColor}`}>
                        {score !== null ? score.toFixed(2) + "%" : "—"}
                      </span>
                    </div>
                  ) : (
                    <span className="text-gray-300 text-xs">—</span>
                  )}
                </td>
              );
            })()}
            {!isFirst && null}

            {editable && isFirst && (
              <td rowSpan={rs} className="border border-gray-200 bg-white" style={{ minWidth: 48 }} />
            )}
            {editable && !isFirst && null}
          </tr>
        );
      });
    });

  return (
    <DualScrollTableContainer className="rounded-xl border border-gray-200 shadow-sm bg-white">
      <table className="border-collapse text-xs" style={{ minWidth: `${W_NO + W_PERSP + W_KPI + 1354 + months.length * 120 + 120 + 110}px` }}>
        <thead>
          <tr className="bg-[#1A284F] text-white">
            <th className="border border-[#1A284F]/30 py-3 px-2 text-center font-semibold" style={{ position: "sticky", left: 0, zIndex: 25, background: "#1A284F", minWidth: W_NO, maxWidth: W_NO }}>No</th>
            <th className="border border-[#1A284F]/30 py-3 px-3 text-left font-semibold" style={{ position: "sticky", left: W_NO, zIndex: 25, background: "#1A284F", minWidth: W_PERSP, maxWidth: W_PERSP }}>Perspektif</th>
            <th className="border border-[#1A284F]/30 py-3 px-3 text-left font-semibold" style={{ position: "sticky", left: W_NO + W_PERSP, zIndex: 25, background: "#1A284F", minWidth: W_KPI, maxWidth: W_KPI, boxShadow: "2px 0 5px -2px rgba(15,23,42,0.28)" }}>KPI</th>
            <th className="border border-[#1A284F]/30 py-3 px-3 font-semibold" style={{ minWidth: 110 }}>Satuan</th>
            <th className="border border-[#1A284F]/30 py-3 px-3 font-semibold" style={{ minWidth: 110 }}>Formula Setahun</th>
            <th className="border border-[#1A284F]/30 py-3 px-2 font-semibold text-center" style={{ minWidth: 64 }}>Bobot</th>
            <th className="border border-[#1A284F]/30 py-3 px-3 text-left font-semibold" style={{ minWidth: 220 }}>Definisi</th>
            <th className="border border-[#1A284F]/30 py-3 px-3 text-left font-semibold" style={{ minWidth: 155 }}>Source</th>
            <th className="border border-[#1A284F]/30 py-3 px-3 text-center font-semibold" style={{ minWidth: 88 }}>Baseline</th>
            <th className="border border-[#1A284F]/30 py-3 px-3 text-center font-semibold" style={{ minWidth: 88 }}>Target</th>
            <th className="border border-[#1A284F]/30 py-3 px-3 text-center font-semibold" style={{ minWidth: 88 }}>Polaritas</th>
            <th className="border border-[#1A284F]/30 py-3 px-3 text-left font-semibold" style={{ minWidth: 230 }}>Detail Formula</th>
            <th className="border border-[#1A284F]/30 py-3 px-3 text-left font-semibold" style={{ minWidth: 160 }}>Keterangan</th>
            <th className="border border-[#1A284F]/30 py-3 px-3 text-center font-semibold" style={{ minWidth: 120 }}>Periode Tracking</th>
            <th className="border border-[#1A284F]/30 py-3 px-3 text-center font-semibold" style={{ minWidth: 170 }}>Tracking</th>
            {months.map((m) => {
              const isEditableMth = editable && editableMonthIds.has(m.id);
              return (
                <th key={m.id} className={`border border-[#1A284F]/30 py-3 px-2 text-center font-semibold ${isEditableMth ? "bg-blue-700" : ""}`} style={{ minWidth: 120 }}>
                  <div className="flex flex-col items-center gap-1">
                    <span>{displayMonth(m.label)}</span>
                    {isEditableMth && (
                      <span className="text-[9px] font-bold bg-white/20 text-white px-1.5 py-0.5 rounded-full tracking-wide">editable</span>
                    )}
                    {isEditableMth && onRemoveMonth && (
                      <button onClick={() => onRemoveMonth(m.id)} className="text-white/40 hover:text-red-300 transition-colors" title="Remove">
                        <X className="w-3 h-3" />
                      </button>
                    )}
                  </div>
                </th>
              );
            })}
            {/* Total header */}
            <th className="border border-[#1A284F]/30 py-3 px-2 text-center font-semibold bg-[#0F3460]" style={{ minWidth: 120 }}>
              Total
            </th>
            {/* Achievement header */}
            <th className="border border-[#1A284F]/30 py-3 px-2 text-center font-semibold bg-[#0a2a4a]" style={{ minWidth: 110 }}>
              Achievement
            </th>
            {editable && (
              <th className="border border-[#1A284F]/30 py-3 px-2 text-center" style={{ minWidth: 48 }}>
                {onAddMonth && <button
                  onClick={onAddMonth}
                  className="flex items-center justify-center w-7 h-7 rounded-full bg-white/20 hover:bg-white/40 transition-colors mx-auto"
                  title="Add month"
                >
                  <Plus className="w-4 h-4 text-white" />
                </button>}
              </th>
            )}
          </tr>
        </thead>

        <tbody>
          {(() => {
            // Pre-compute section scores for header rows
            const sectionScore = (sec: string) =>
              kpiItems.filter((k) => k.section === sec).reduce((s, k) => {
                const ach = computeEffectiveKpiAchievement(k);
                if (ach === null) return s;
                return s + (Math.min(ach, 100) / 100) * parseBobotDecimal(k.bobot) * 100;
              }, 0);

            const dynamicSections = kpiItems.length > 0 ? Array.from(new Set(kpiItems.map((k) => k.section))).sort() : [];
            const totalBobot = kpiItems.reduce((s, k) => s + parseFloat(k.bobot.replace("%", "")), 0);
            const totalNilai = dynamicSections.reduce((sum, sec) => sum + sectionScore(sec), 0);
            // colSpan for label = all cols except Achievement (and editable button)
            const labelColSpan = 15 + months.length + 1;
            const secPalette = ["#1565C0", "#1976D2", "#00838F", "#6A1B9A", "#2E7D32", "#EF6C00"];

            const SectionHeader = ({ sec, label, bg, score }: { sec: string; label: string; bg: string; score: number }) => (
              <tr>
                <td colSpan={labelColSpan} className="p-0 text-white text-xs font-bold uppercase tracking-widest border"
                  style={{ background: bg, borderColor: bg }}>
                  <div
                    className="py-2 px-4 inline-flex items-center whitespace-nowrap"
                    style={{ position: "sticky", left: 0, zIndex: 15, background: bg }}
                  >
                    {label}
                  </div>
                </td>
                <td className="py-2 px-2 text-center border text-white text-xs font-bold" style={{ background: bg, borderColor: bg }}>
                  {kpiItems.some((k) => k.section === sec && computeEffectiveKpiAchievement(k) !== null)
                    ? score.toFixed(2) + "%"
                    : "—"}
                </td>
                {editable && <td className="border" style={{ background: bg, borderColor: bg }} />}
              </tr>
            );

            return (
              <>
                {kpiItems.length === 0 ? (
                  <tr>
                    <td colSpan={totalCols} className="border border-gray-200 bg-white px-4 py-10 text-center text-xs text-gray-400">
                      Belum ada data KPI. Tabel KPI akan terisi otomatis setelah pengajuan KPI Setting berstatus Validated.
                    </td>
                  </tr>
                ) : (
                  dynamicSections.map((sec, sIdx) => {
                    const first = kpiItems.find((k) => k.section === sec);
                    const defTitle = sec === "A" ? "Objective KPI — Bobot 20%" : sec === "B" ? "Functional KPI — Bobot 80%" : `Section ${sec}`;
                    const hdrLabel = first?.sectionLabel
                      ? `${sec}. ${first.sectionLabel}${first.sectionBobot ? ` — Bobot ${first.sectionBobot}` : ""}`
                      : `${sec}. ${defTitle}`;
                    const bg = secPalette[sIdx % secPalette.length];
                    return (
                      <React.Fragment key={sec}>
                        <SectionHeader sec={sec} label={hdrLabel} bg={bg} score={sectionScore(sec)} />
                        {renderSectionRows(sec)}
                      </React.Fragment>
                    );
                  })
                )}

                {/* ── Summary rows ── */}
                <tr>
                  <td colSpan={totalCols} className="py-1 border border-[#1A284F]/20 bg-[#1A284F]/5" />
                </tr>
                {([
                  ...dynamicSections.map((sec) => {
                    const first = kpiItems.find((k) => k.section === sec);
                    const sName = first?.sectionLabel || (sec === "A" ? "Objective KPI" : sec === "B" ? "Functional KPI" : `Section ${sec}`);
                    return { label: `${sName} (Section ${sec})`, value: `${kpiItems.filter((k) => k.section === sec).length} KPI` };
                  }),
                  { label: "Total KPI", value: `${kpiItems.length} KPI`, highlight: true },
                  { label: "Total Bobot KPI", value: `${totalBobot.toFixed(0)}%`, highlight: true },
                ] as { label: string; value: string; highlight?: boolean }[]).map(({ label, value, highlight }) => (
                  <tr key={label} className={highlight ? "bg-[#1A284F]/8" : "bg-[#1A284F]/4"}>
                    <td colSpan={labelColSpan} className="border border-gray-200 p-0 text-xs font-bold text-[#1A284F]">
                      <div
                        className="py-2 px-4 inline-flex items-center whitespace-nowrap"
                        style={{ position: "sticky", left: 0, zIndex: 14, background: highlight ? "#eaeef5" : "#f4f6f9" }}
                      >
                        {label}
                      </div>
                    </td>
                    <td className="border border-gray-200 py-2 px-3 text-center text-xs font-bold text-[#1A284F] bg-[#0a2a4a]/8">
                      {value}
                    </td>
                    {editable && <td className="border border-gray-200 bg-white" />}
                  </tr>
                ))}
                {/* ── Total Nilai KPI — special elegant row ── */}
                {(() => {
                  const currentMonthLabel = months.length > 0 ? displayMonth(months[months.length - 1].label) : null;
                  const nilaiColor =
                    totalNilai >= 100
                      ? { row: "bg-emerald-50 border-emerald-200", label: "text-emerald-800", val: "text-emerald-700", valBg: "bg-emerald-100", tag: "bg-emerald-200/80 text-emerald-700 border-emerald-300/70" }
                      : totalNilai >= 75
                      ? { row: "bg-indigo-50 border-indigo-200", label: "text-indigo-800", val: "text-indigo-700", valBg: "bg-indigo-100", tag: "bg-indigo-200/80 text-indigo-700 border-indigo-300/70" }
                      : totalNilai >= 50
                      ? { row: "bg-amber-50 border-amber-200", label: "text-amber-800", val: "text-amber-700", valBg: "bg-amber-100", tag: "bg-amber-200/80 text-amber-700 border-amber-300/70" }
                      : { row: "bg-rose-50 border-rose-200", label: "text-rose-800", val: "text-rose-700", valBg: "bg-rose-100", tag: "bg-rose-200/80 text-rose-700 border-rose-300/70" };
                  return (
                    <tr className={nilaiColor.row}>
                      <td colSpan={labelColSpan} className={`border border-gray-200 p-0 text-sm font-extrabold tracking-wide ${nilaiColor.label}`}>
                        <div
                          className="py-3 px-4 inline-flex items-center whitespace-nowrap"
                          style={{ position: "sticky", left: 0, zIndex: 14 }}
                        >
                          Total Nilai KPI
                        </div>
                      </td>
                      <td className={`border border-gray-200 py-2 px-3 text-center ${nilaiColor.valBg}`}>
                        <div className="flex flex-col items-center gap-0.5">
                          <span className={`text-base font-black tracking-tight ${nilaiColor.val}`}>
                            {totalNilai.toFixed(2)}%
                          </span>
                          {currentMonthLabel && (
                            <span className={`inline-flex items-center gap-1 text-[9px] font-semibold px-1.5 py-0.5 rounded border ${nilaiColor.tag} leading-tight`}>
                              <svg className="w-2 h-2 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd"/></svg>
                              s.d. {currentMonthLabel} · belum final
                            </span>
                          )}
                        </div>
                      </td>
                      {editable && <td className="border border-gray-200" />}
                    </tr>
                  );
                })()}
              </>
            );
          })()}
        </tbody>
      </table>
    </DualScrollTableContainer>
  );
}

// ─── RCA Read-Only Viewer Modal (Format Tabel Gambar 1) ──────────────────────

const AP_STATUS_STYLE: Record<string, string> = {
  "Selesai":             "bg-green-50 text-green-700",
  "Sedang dilaksanakan": "bg-amber-50 text-amber-700",
  "Belum dilaksanakan":  "bg-red-50 text-red-700",
  "Ditunda":             "bg-purple-50 text-purple-700",
  "Dibatalkan":          "bg-red-100 text-red-700",
};

function RCAReadOnlyModal({
  rcaKey,
  secondaryKey,
  kpiName,
  monthLabel,
  ownerEmployeeId,
  onClose,
  onNavigate,
}: {
  rcaKey: string;
  secondaryKey: string;
  kpiName: string;
  monthLabel: string;
  ownerEmployeeId?: string;
  onClose: () => void;
  onNavigate: () => void;
}) {
  const sub = React.useMemo(() => {
    const all = loadRCASubmissions(ownerEmployeeId);
    return all.find((s) => s.key === rcaKey) ?? all.find((s) => s.key === secondaryKey) ?? null;
  }, [rcaKey, secondaryKey, ownerEmployeeId]);

  const blocks = sub?.masalahBlocks && sub.masalahBlocks.length > 0
    ? sub.masalahBlocks
    : sub
    ? [{
        id: "flat",
        masalahUtama: sub.masalahUtama.join(" / "),
        kenapaA: sub.kenapaA,
        kenapaB: sub.kenapaB,
        kenapaC: sub.kenapaC,
        actionPlans: sub.actionPlans,
      }]
    : [];

  const totalRows = blocks.reduce((acc, b) => acc + Math.max(1, b.actionPlans.length), 0);
  const th = "border border-[#1A284F]/30 py-3 px-3 text-center font-semibold text-xs whitespace-nowrap";
  const tdBase = "border border-gray-200 align-top py-2 px-3 bg-white text-gray-700";
  const tdAP = "border border-gray-200 align-top py-2 px-3 bg-blue-50/20 text-gray-700";

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/40 overflow-y-auto py-8 px-4" onClick={onClose}>
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-[95vw]" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-start justify-between px-6 py-4 border-b border-gray-100">
          <div>
            <h3 className="font-bold text-[#1A284F] text-base leading-tight">{kpiName}</h3>
            <p className="text-xs text-gray-500 mt-0.5">RCA — {monthLabel} · Format Tabel RCA</p>
          </div>
          <div className="flex items-center gap-2 shrink-0 ml-4">
            <button
              onClick={onNavigate}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#1A284F] text-white hover:bg-[#131d3b] transition-colors"
            >
              <ArrowLeft className="w-3 h-3 rotate-180" />
              Buka Submenu RCA (Update Progress)
            </button>
            <button onClick={onClose} className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors">
              <X className="w-4 h-4 text-gray-500" />
            </button>
          </div>
        </div>

        {!sub ? (
          <div className="px-6 py-10 text-center text-sm text-gray-400">Data RCA tidak ditemukan.</div>
        ) : (
          <div className="p-6 max-h-[75vh] overflow-y-auto">
            <div className="overflow-x-auto rounded-xl border border-gray-200">
              <table className="border-collapse text-xs" style={{ minWidth: 1900 }}>
                <thead>
                  <tr className="bg-[#1A284F] text-white">
                    {([
                      ["No",42],["Periode",72],["KPI",160],["Satuan",90],["Baseline",90],["Target",80],["Actual",80],
                      ["Masalah Utama (A)",180],["Kenapa A? (B)",150],["Kenapa B? (C)",150],["Kenapa C? (D)",150],
                      ["Action Plan",180],["Target Penyelesaian",120],["PIC",120],["Status Perbaikan",130],
                      ["Keterangan",160],["Output",160],["Evidence",160],
                    ] as [string, number][]).map(([h, w]) => (
                      <th key={h} className={th} style={{ minWidth: w }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {blocks.flatMap((block, bi) => {
                    const isInternal = block.masalahUtama.startsWith("[Faktor Internal]");
                    const isEksternal = block.masalahUtama.startsWith("[Faktor Eksternal]");
                    const hasFactor = isInternal || isEksternal;
                    const factorLabel = isInternal ? "Faktor Internal" : isEksternal ? "Faktor Eksternal" : null;
                    const bodyText = hasFactor ? block.masalahUtama.replace(/^\[Faktor (Internal|Eksternal)\]\s*/, "") : block.masalahUtama;
                    const aps = block.actionPlans.length > 0 ? block.actionPlans : [null];
                    const blockRows = aps.length;
                    return aps.map((ap, ai) => (
                      <tr key={`${bi}_${ai}`} className="border-t border-gray-200">
                        {bi === 0 && ai === 0 && (
                          <>
                            <td rowSpan={totalRows} className={`${tdBase} text-center font-semibold text-gray-600`}>1</td>
                            <td rowSpan={totalRows} className={`${tdBase} text-center`}>
                              <div className="flex flex-col items-center gap-1">
                                <span className="px-2 py-0.5 bg-[#1A284F]/10 text-[#1A284F] rounded-full text-[10px] font-bold">{sub.periode || "—"}</span>
                                {sub.approvalStatus === "Closed" && (
                                  <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">Closed</span>
                                )}
                              </div>
                            </td>
                            <td rowSpan={totalRows} className={`${tdBase} font-medium text-gray-800`}>{sub.kpiIndicator || "—"}</td>
                            <td rowSpan={totalRows} className={`${tdBase} text-gray-600`}>{sub.satuan || "—"}</td>
                            <td rowSpan={totalRows} className={`${tdBase} text-gray-500 italic`}>{sub.baseline || "—"}</td>
                            <td rowSpan={totalRows} className={`${tdBase} text-center font-bold text-[#1A284F]`}>{sub.targetMonthly || "—"}</td>
                            <td rowSpan={totalRows} className={`${tdBase} text-center font-bold text-gray-800`}>{sub.actual || "—"}</td>
                          </>
                        )}
                        {ai === 0 && (
                          <>
                            <td rowSpan={blockRows} className={`${tdBase} leading-relaxed`}>
                              {factorLabel && (
                                <span className={`inline-block mb-1 px-2 py-0.5 rounded-full text-[9px] font-bold ${isInternal ? "bg-blue-100 text-blue-700" : "bg-orange-100 text-orange-700"}`}>
                                  {factorLabel}
                                </span>
                              )}
                              <p>{bodyText || "—"}</p>
                            </td>
                            <td rowSpan={blockRows} className={`${tdBase} leading-relaxed`}>{block.kenapaA || "—"}</td>
                            <td rowSpan={blockRows} className={`${tdBase} leading-relaxed`}>{block.kenapaB || "—"}</td>
                            <td rowSpan={blockRows} className={`${tdBase} leading-relaxed`}>{block.kenapaC || "—"}</td>
                          </>
                        )}
                        {ap ? (
                          <>
                            <td className={`${tdAP} leading-relaxed`}>{ap.action || "—"}</td>
                            <td className={`${tdAP} text-center`}>{ap.targetDate || "—"}</td>
                            <td className={tdAP}>{ap.pic || "—"}</td>
                            <td className={`${tdAP} text-center`}>
                              <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${AP_STATUS_STYLE[ap.status] ?? "bg-gray-100 text-gray-500"}`}>
                                {ap.status || "—"}
                              </span>
                            </td>
                            <td className={tdAP}>
                              {ap.keterangan.length > 0
                                ? <ul className="flex flex-col gap-0.5">{ap.keterangan.map((k, ki) => <li key={ki} className="text-[10px] leading-relaxed">• {k}</li>)}</ul>
                                : <span className="text-gray-300 text-[10px]">—</span>}
                            </td>
                            <td className={tdAP}>
                              {ap.output.length > 0
                                ? <ul className="flex flex-col gap-0.5">{ap.output.map((o, oi) => <li key={oi} className="text-[10px] leading-relaxed">• {o}</li>)}</ul>
                                : <span className="text-gray-300 text-[10px]">—</span>}
                            </td>
                            <td className={tdAP}>
                              {ap.evidence.length > 0
                                ? <div className="flex flex-col gap-0.5">{ap.evidence.map((ev, ei) => {
                                    const parsed = parseKpiRcaEvidence(ev);
                                    return parsed.url ? (
                                      <a key={ei} href={parsed.url} target="_blank" rel="noreferrer" download={parsed.name} className="flex items-center gap-1 text-[10px] text-green-700 font-medium hover:underline">
                                        <FileText className="w-3 h-3 shrink-0 text-green-600" />{parsed.name}
                                      </a>
                                    ) : (
                                      <span key={ei} className="flex items-center gap-1 text-[10px] text-green-700 font-medium"><FileText className="w-3 h-3 shrink-0 text-green-600" />{parsed.name}</span>
                                    );
                                  })}</div>
                                : <span className="text-gray-300 text-[10px]">—</span>}
                            </td>
                          </>
                        ) : (
                          <td colSpan={7} className={`${tdAP} text-center text-gray-300`}>Belum ada action plan</td>
                        )}
                      </tr>
                    ));
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        <div className="px-6 py-3 border-t border-gray-100 flex items-center justify-between">
          <p className="text-[11px] text-gray-400">Update progress (Status Perbaikan, Keterangan, Output, Evidence) tersedia melalui View Detail di submenu RCA.</p>
          <button onClick={onClose} className="px-4 py-1.5 rounded-lg text-xs font-semibold border border-gray-200 text-gray-600 hover:bg-gray-50 transition-colors">
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Evidence Upload ──────────────────────────────────────────────────────────

interface EvidenceFile {
  id: string;
  name: string;
  size: number;
  type: string;
  url: string;
  dataUrl?: string;
  month: string; // e.g. "Jan-26"
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}


function fileIcon(type: string) {
  if (type.startsWith("image/")) return "🖼️";
  if (type === "application/pdf") return "📄";
  if (type.includes("spreadsheet") || type.includes("excel") || type.endsWith(".xlsx")) return "📊";
  if (type.includes("word") || type.endsWith(".docx")) return "📝";
  return "📎";
}

function EvidenceUploadSection({
  files,
  allFilesCount,
  allFilesTotalBytes,
  onAdd,
  onRemove,
  editable,
  canDelete = false,
  ownerUser,
  monthLabels,
  uploadMonthLabels,
  onPreviewFile,
}: {
  files: EvidenceFile[];
  allFilesCount?: number;
  allFilesTotalBytes?: number;
  onAdd: (files: EvidenceFile[]) => void;
  onRemove?: (id: string) => void;
  editable: boolean;
  canDelete?: boolean;
  ownerUser?: ManagedUser;
  monthLabels: string[];
  /** Bulan yang boleh diupload (bulan tracking baru / belum diajukan / revisi) */
  uploadMonthLabels?: string[];
  onPreviewFile?: (file: EvidenceFile) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const selectable = uploadMonthLabels ?? monthLabels;
  const [selectedMonth, setSelectedMonth] = useState<string>(selectable[selectable.length - 1] ?? "");
  const [open, setOpen] = useState(true);
  const [staged, setStaged] = useState<{ files: EvidenceFile[]; month: string } | null>(null);
  void allFilesCount;

  // Saat bulan tracking baru ditambahkan, otomatis pilih bulan terbaru agar evidence langsung dapat diupload
  const selectableKey = selectable.join("|");
  React.useEffect(() => {
    if (selectable.length && (!selectable.includes(selectedMonth) || selectedMonth !== selectable[selectable.length - 1])) {
      setSelectedMonth(selectable[selectable.length - 1]);
    }
  }, [selectableKey]);

  const handleFiles = (raw: FileList | null) => {
    if (!raw || !selectedMonth) return;
    const rawArr = Array.from(raw);
    const MAX_TOTAL_BYTES = 10 * 1024 * 1024;
    const existingTotalBytes = allFilesTotalBytes ?? files.reduce((sum, item) => sum + (Number(item.size) || 0), 0);
    const incomingBytes = rawArr.reduce((sum, item) => sum + (Number(item.size) || 0), 0);
    if (existingTotalBytes + incomingBytes > MAX_TOTAL_BYTES) {
      toast.error("Total ukuran lampiran Evidence Documents melebihi batas maksimal 10 MB.");
      if (inputRef.current) inputRef.current.value = "";
      return;
    }
    Promise.all(
      rawArr.map(
        async (f): Promise<EvidenceFile> => {
          const id = `${Date.now()}-${Math.random().toString(36).slice(2)}`;
          let remoteUrl = "";
          try {
            const up = await uploadEvidenceFileToSupabase(f, {
              employeeId: ownerUser?.employeeId,
              employeeName: ownerUser?.name,
              companyUnit: ownerUser?.company,
              division: ownerUser?.division,
              department: ownerUser?.department,
              position: ownerUser?.position,
              moduleType: "KPI Tracking",
              period: "2026",
              month: selectedMonth,
            });
            if (up && typeof up === "object" && "url" in up && typeof (up as { url?: string }).url === "string") {
              remoteUrl = (up as { url: string }).url;
            }
          } catch {
            remoteUrl = "";
          }
          // Jika berhasil terunggah ke Supabase Storage (https://), jangan simpan Base64 ke localStorage
          if (remoteUrl.startsWith("https://") || remoteUrl.startsWith("http://")) {
            return {
              id,
              name: f.name,
              size: f.size,
              type: f.type,
              url: remoteUrl,
              month: selectedMonth,
            };
          }
          const dataUrl = remoteUrl.startsWith("data:")
            ? remoteUrl
            : await new Promise<string>((resolve) => {
                const reader = new FileReader();
                reader.onload = () => resolve(typeof reader.result === "string" ? reader.result : "");
                reader.onerror = () => resolve("");
                reader.readAsDataURL(f);
              });
          return {
            id,
            name: f.name,
            size: f.size,
            type: f.type,
            url: dataUrl || URL.createObjectURL(f),
            dataUrl: dataUrl || undefined,
            month: selectedMonth,
          };
        },
      ),
    ).then((newFiles) => {
      setStaged({ files: newFiles, month: selectedMonth });
    });
    if (inputRef.current) inputRef.current.value = "";
  };

  const confirmSave = () => {
    if (!staged) return;
    onAdd(staged.files);
    toast.success(`${staged.files.length} file berhasil disimpan ke bulan ${staged.month}`, {
      description: "Evidence tersimpan.",
      duration: 3000,
    });
    setStaged(null);
  };

  const cancelStaged = () => {
    staged?.files.forEach((f) => { try { URL.revokeObjectURL(f.url); } catch { /* noop */ } });
    setStaged(null);
  };

  const monthsWithFiles = monthLabels.filter((m) => files.some((f) => f.month === m));
  const ungrouped = files.filter((f) => !monthLabels.includes(f.month));

  return (
    <>
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        {/* Header */}
        <div className="flex items-center gap-2 px-4 py-3 border-b border-gray-100 bg-gray-50">
          <Paperclip className="w-4 h-4 text-[#1A284F]" />
          <span className="font-bold text-sm text-[#1A284F]">Upload Evidence Documents</span>
          <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-[#1A284F]/10 text-[#1A284F]">
            {files.length} file{files.length !== 1 ? "s" : ""}
          </span>
          {monthLabels.length > 0 && (
            <span
              className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${
                monthsWithFiles.length === monthLabels.length
                  ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                  : "bg-amber-50 text-amber-700 border-amber-200"
              }`}
            >
              {monthsWithFiles.length}/{monthLabels.length} bulan aktif terpenuhi
            </span>
          )}
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="ml-auto text-gray-400 hover:text-gray-600 transition-colors"
          >
            {open ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
          <input ref={inputRef} type="file" multiple
            accept=".pdf,.xlsx,.xls,.docx,.doc,.png,.jpg,.jpeg,.gif,.webp"
            className="hidden" onChange={(e) => handleFiles(e.target.files)} />
        </div>

        {open && (
          <div className="px-4 py-4 flex flex-col gap-3">
            <p className="text-xs text-sky-800/90 bg-sky-50/60 border border-sky-100 rounded-lg px-3.5 py-2.5 leading-relaxed">
              Lampirkan data pendukung berupa summary yang menjelaskan sumber nilai aktual KPI. Jika file dipisah per indikator, gunakan nama file sesuai nama indikator. Maksimal total lampiran 10 MB.
            </p>

            {/* Upload area */}
            {editable && (
              <div className="flex flex-col items-center gap-3 py-5 border border-dashed border-gray-300 rounded-xl bg-gray-50/60 hover:border-[#1A284F]/40 transition-colors">
                <Upload className="w-6 h-6 text-gray-400" />
                <p className="text-xs text-gray-500 text-center">Pilih file evidence untuk bulan</p>
                {selectable.length === 0 ? (
                  <span className="text-xs text-amber-600 font-medium">Tambah bulan KPI dahulu</span>
                ) : (
                  <div className="flex items-center gap-2">
                    <select
                      value={selectedMonth}
                      onChange={(e) => setSelectedMonth(e.target.value)}
                      className="text-xs border border-gray-200 rounded-lg px-2 py-1.5 outline-none focus:border-[#1A284F] bg-white font-semibold text-[#1A284F]"
                    >
                      {selectable.map((m) => <option key={m} value={m}>{m}</option>)}
                    </select>
                    <button
                      onClick={() => inputRef.current?.click()}
                      className="flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-xs font-bold bg-[#1A284F] text-white hover:bg-[#131d3b] transition-colors"
                    >
                      <Upload className="w-3 h-3" />
                      Upload
                    </button>
                  </div>
                )}
                <p className="text-[10px] text-gray-400">PDF, PNG, JPG, Excel, Word · maks total 10 MB</p>
              </div>
            )}

            {/* File list — wraps horizontally */}
            {files.length === 0 ? (
              !editable && (
                <p className="text-xs text-gray-400 italic text-center py-2">
                  Tidak ada pengajuan evidence aktif (dokumen bulan yang sudah Full Approved tersimpan pada History Evidence Document di bawah).
                </p>
              )
            ) : (
              <div className="flex flex-col gap-3">
                {monthsWithFiles.map((month) => {
                  const monthFiles = files.filter((f) => f.month === month);
                  return (
                    <div key={month}>
                      <div className="flex items-center gap-2 mb-2">
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#1A284F] text-white">{month}</span>
                        <span className="text-[10px] text-gray-400">{monthFiles.length} file{monthFiles.length !== 1 ? "s" : ""}</span>
                        <div className="flex-1 h-px bg-gray-100" />
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {monthFiles.map((f) => (
                          <div key={f.id} className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-gray-50 border border-gray-100 hover:border-gray-200 transition-colors max-w-[260px]">
                            <FileText className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                            <a href={f.url || f.dataUrl || "#"} download={f.name}
                              className="text-xs font-medium text-[#1A284F] hover:underline truncate" title={f.name}>
                              {f.name}
                            </a>
                            <span className="text-[10px] text-gray-400 shrink-0 ml-1">{formatBytes(f.size)}</span>
                            {onPreviewFile && (
                              <button
                                type="button"
                                onClick={() => onPreviewFile(f)}
                                className="p-0.5 rounded text-blue-600 hover:bg-blue-50 transition-colors shrink-0 cursor-pointer"
                                title="Lihat Evidence"
                              >
                                <Eye className="w-3.5 h-3.5" />
                              </button>
                            )}
                            {canDelete && onRemove && (
                              <button type="button" onClick={() => onRemove(f.id)} className="ml-0.5 text-gray-300 hover:text-red-500 transition-colors shrink-0" title="Hapus evidence">
                                <X className="w-3 h-3" />
                              </button>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
                {ungrouped.length > 0 && (
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-gray-200 text-gray-600">Other</span>
                      <div className="flex-1 h-px bg-gray-100" />
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {ungrouped.map((f) => (
                        <div key={f.id} className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-gray-50 border border-gray-100 max-w-[220px]">
                          <span className="text-sm shrink-0 leading-none">{fileIcon(f.type)}</span>
                          <a href={f.url} target="_blank" rel="noopener noreferrer"
                            className="text-xs font-medium text-[#1A284F] hover:underline truncate" title={f.name}>
                            {f.name}
                          </a>
                          <span className="text-[10px] text-gray-400 shrink-0 ml-1">{f.month} · {formatBytes(f.size)}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {/* ── Staged confirm popup modal ── */}
      {staged && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-4" onClick={cancelStaged}>
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm flex flex-col overflow-hidden" onClick={(e) => e.stopPropagation()}>
            <div className="px-6 pt-6 pb-4 flex flex-col gap-1">
              <div className="flex items-center gap-2 mb-1">
                <div className="w-8 h-8 rounded-full bg-[#1A284F]/10 flex items-center justify-center shrink-0">
                  <Paperclip className="w-4 h-4 text-[#1A284F]" />
                </div>
                <h3 className="font-bold text-sm text-gray-900">Konfirmasi Simpan Evidence</h3>
              </div>
              <p className="text-xs text-gray-500 leading-relaxed">
                {staged.files.length} file akan disimpan ke bulan <span className="font-semibold text-[#1A284F]">{staged.month}</span>. File yang sudah disimpan tidak dapat dihapus.
              </p>
            </div>
            <ul className="px-6 pb-4 flex flex-col gap-1 max-h-48 overflow-y-auto">
              {staged.files.map((f) => (
                <li key={f.id} className="flex items-center gap-2 px-3 py-2 rounded-lg bg-gray-50 border border-gray-100">
                  <span className="text-sm shrink-0">{fileIcon(f.type)}</span>
                  <span className="text-xs font-medium text-gray-800 flex-1 truncate">{f.name}</span>
                  <span className="text-[10px] text-gray-400 shrink-0">{formatBytes(f.size)}</span>
                </li>
              ))}
            </ul>
            <div className="px-6 pb-5 flex gap-2 justify-end border-t border-gray-100 pt-4">
              <button onClick={cancelStaged} className="px-4 py-2 rounded-lg text-xs font-semibold border border-gray-200 text-gray-600 hover:bg-gray-50 transition-colors">
                Batal
              </button>
              <button onClick={confirmSave} className="flex items-center gap-1.5 px-5 py-2 rounded-lg text-xs font-bold bg-[#1A284F] text-white hover:bg-[#131d3b] transition-colors">
                <CheckCircle2 className="w-3.5 h-3.5" /> Simpan
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

const MONTH_STATE_STYLE: Record<KpiMonthState, { cls: string; label: string }> = {
  validated: { cls: "bg-emerald-50 text-emerald-700 border-emerald-200", label: "Approved & Validated" },
  pending: { cls: "bg-amber-50 text-amber-700 border-amber-200", label: "Menunggu Approval" },
  revision: { cls: "bg-orange-50 text-orange-700 border-orange-200", label: "Revisi" },
  not_submitted: { cls: "bg-gray-50 text-gray-400 border-gray-200", label: "Belum Submit" },
};

function KpiMonthStatusStrip({ statuses }: { statuses: Array<{ label: string; state: KpiMonthState }> }) {
  return (
    <div className="-mt-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5">
      <div className="flex items-center gap-1.5 overflow-x-auto">
        {statuses.map((m) => (
          <span
            key={m.label}
            title={`${displayMonth(m.label)} — ${MONTH_STATE_STYLE[m.state].label}`}
            className={`flex-1 min-w-[48px] text-center rounded-md border px-1.5 py-1 text-[10px] font-semibold ${MONTH_STATE_STYLE[m.state].cls}`}
          >
            {m.label.slice(0, 3)}
          </span>
        ))}
      </div>
      <div className="mt-2 flex flex-wrap gap-3 text-[10px] text-gray-500">
        {(["validated", "pending", "not_submitted"] as KpiMonthState[]).map((k) => (
          <span key={k} className="flex items-center gap-1">
            <span className={`h-2 w-2 rounded-sm border ${MONTH_STATE_STYLE[k].cls}`} />
            {MONTH_STATE_STYLE[k].label}
          </span>
        ))}
      </div>
    </div>
  );
}

function ValidatedEvidenceHistorySection({
  files,
  validatedMonthsOrdered,
  onPreviewFile,
}: {
  files: EvidenceFile[];
  validatedMonthsOrdered: string[];
  onPreviewFile?: (file: EvidenceFile) => void;
}) {
  const [open, setOpen] = useState(false);
  const [monthFilter, setMonthFilter] = useState<string>("all");
  const distinctMonths = Array.from(
    new Set([
      ...validatedMonthsOrdered.filter((m) => files.some((f) => f.month === m)),
      ...files.map((f) => f.month),
    ]),
  );
  const filteredMonths = monthFilter === "all" ? distinctMonths : distinctMonths.filter((m) => m === monthFilter);

  return (
    <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="w-full flex items-center justify-between gap-3 px-5 py-3.5 bg-[#1e3a5f] text-white cursor-pointer"
      >
        <span className="flex items-center gap-2 text-sm font-semibold">
          <Paperclip className="w-4 h-4 text-emerald-300" />
          History Evidence Document
          <span className="ml-1 rounded-full bg-white/15 px-2 py-0.5 text-[11px] font-medium">
            {files.length} file{files.length !== 1 ? "s" : ""}
          </span>
        </span>
        <ChevronDown className={`w-4 h-4 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <div className="p-4 space-y-3">
          {distinctMonths.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {["all", ...distinctMonths].map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setMonthFilter(m)}
                  className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium transition-colors cursor-pointer ${
                    monthFilter === m
                      ? "bg-[#1e3a5f] text-white border-[#1e3a5f]"
                      : "bg-white text-gray-600 border-gray-200 hover:bg-gray-50"
                  }`}
                >
                  {m === "all" ? "Semua Bulan" : m}
                </button>
              ))}
            </div>
          )}
          {files.length === 0 ? (
            <p className="py-6 text-center text-sm text-gray-400">
              Belum ada dokumen evidence dari bulan yang sudah Full Approved (Validated).
            </p>
          ) : (
            <div className="flex flex-col gap-3">
              {filteredMonths.map((month) => {
                const monthFiles = files.filter((f) => f.month === month);
                return (
                  <div key={month} className="rounded-lg border border-slate-100 bg-slate-50/50 p-3 space-y-2">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                        {month} · Validated
                      </span>
                      <span className="text-[10px] text-slate-400">
                        {monthFiles.length} file{monthFiles.length !== 1 ? "s" : ""}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {monthFiles.map((f) => {
                        const href = f.url || f.dataUrl || "";
                        return (
                          <div
                            key={f.id}
                            className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white border border-slate-200 max-w-[290px]"
                          >
                            <FileText className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                            <span className="text-xs font-medium text-slate-800 truncate flex-1" title={f.name}>
                              {f.name}
                            </span>
                            <span className="text-[10px] text-slate-400 shrink-0">{formatBytes(f.size)}</span>
                            {onPreviewFile && (
                              <button
                                type="button"
                                onClick={() => onPreviewFile(f)}
                                className="p-1 rounded text-blue-600 hover:bg-blue-50 transition-colors shrink-0 cursor-pointer"
                                title="Lihat Evidence"
                              >
                                <Eye className="w-3.5 h-3.5" />
                              </button>
                            )}
                            {href && (
                              <a
                                href={href}
                                download={f.name}
                                className="p-1 rounded text-slate-500 hover:text-[#1A284F] hover:bg-slate-100 transition-colors shrink-0"
                                title="Download Evidence"
                              >
                                <Download className="w-3.5 h-3.5" />
                              </a>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function KPIHistorySection({ employeeId }: { employeeId?: string }) {
  const empId = employeeId ?? getActiveUser().employeeId;
  return (
    <ApproverNotesHistory
      employeeId={empId}
      module="KPI"
      phase="measurement"
      title="History Catatan Approver (per Bulan)"
      monthly
      defaultOpen={false}
    />
  );
}

const BUSINESS_KPI_ITEMS: KPIItem[] = [
  {
    no: "B-1",
    perspektif: "Financial",
    kpi: "Pencapaian EBITDA & Efisiensi Biaya Operasional Group",
    satuan: "%",
    formula: "(Realisasi EBITDA Group / Target EBITDA Group) x 100%",
    bobot: "30%",
    definisi: "Mengukur pencapaian target finansial konsolidasi seluruh unit usaha dalam Group.",
    source: "Laporan Keuangan Konsolidasi Group",
    baseline2025: "96%",
    target2026: "100%",
    polaritas: "Maximize",
    detailFormula: "Cascading dari capaian finansial masing-masing Unit Usaha dalam Group.",
    keterangan: "KPI Business Group — Section A (Objective KPI)",
    section: "A",
    subRows: [
      { label: "Realisasi Konsolidasi Unit (%)" },
      { label: "Target Group (%)" },
      { label: "% Pencapaian", bold: true, compute: { type: "ratio", actualIdx: 0, targetIdx: 1 } },
    ],
  },
  {
    no: "B-2",
    perspektif: "Internal Business Process",
    kpi: "Produktivitas & Yield Rata-Rata Unit Usaha Group",
    satuan: "%",
    formula: "Rata-rata tertimbang capaian produktivitas seluruh unit usaha",
    bobot: "35%",
    definisi: "Mengukur efektivitas operasional dan produktivitas pabrik/perkebunan lintas unit usaha.",
    source: "Laporan Operasional Bulanan Unit Usaha (Cascading KPI Unit)",
    baseline2025: "94%",
    target2026: "100%",
    polaritas: "Maximize",
    detailFormula: "Cascading otomatis/manual dari indikator KPI Unit masing-masing GM.",
    keterangan: "KPI Business Group — Section B (Functional KPI)",
    section: "B",
    subRows: [
      { label: "Realisasi Yield Group (%)" },
      { label: "Target Yield Group (%)" },
      { label: "% Pencapaian", bold: true, compute: { type: "ratio", actualIdx: 0, targetIdx: 1 } },
    ],
  },
  {
    no: "B-3",
    perspektif: "EHS & Quality",
    kpi: "Zero Major Accident & Pemenuhan Standar Mutu Ekspor Group",
    satuan: "%",
    formula: "(Jumlah Audit/Pengiriman Lulus Standar / Total) x 100%",
    bobot: "35%",
    definisi: "Memastikan kepatuhan K3L dan standar mutu produk di seluruh unit usaha Group.",
    source: "Laporan QA & EHS Konsolidasi Group",
    baseline2025: "98%",
    target2026: "100%",
    polaritas: "Maximize",
    detailFormula: "Evaluasi bulanan lintas unit usaha dalam Group.",
    keterangan: "KPI Business Group — Section B (Functional KPI)",
    section: "B",
    subRows: [
      { label: "Realisasi Kepatuhan Mutu & EHS (%)" },
      { label: "Target Standar (%)" },
      { label: "% Pencapaian", bold: true, compute: { type: "ratio", actualIdx: 0, targetIdx: 1 } },
    ],
  },
];

function KPIWorkspace({
  ownerOverride,
  forcedTab,
  businessTarget,
  delegationAccess,
  actorName,
  hideHeader,
  workspaceLabel,
}: {
  ownerOverride?: ManagedUser;
  forcedTab?: "business" | "personal";
  businessTarget?: { scopeType: KpiBusinessScopeType; scopeName: string };
  delegationAccess?: DelegationAccess;
  actorName?: string;
  hideHeader?: boolean;
  workspaceLabel?: string;
}) {
  const navigate = useNavigate();
  const location = useLocation();
  const portalBase = React.useMemo(() => {
    const firstSeg = location.pathname.split("/").filter(Boolean)[0];
    if (firstSeg === "hr" || firstSeg === "bod" || firstSeg === "supervisor" || firstSeg === "employee") {
      return `/${firstSeg}`;
    }
    return "/employee";
  }, [location.pathname]);
  const actorUser = getActiveUser();
  const activeUser = ownerOverride ?? actorUser;
  const { isHeaderCollapsed } = useSelectedAppraisalYear();
  const isDelegated = normalizeEmployeeId(activeUser.employeeId) !== normalizeEmployeeId(actorUser.employeeId);
  const effectiveActorLabel = isDelegated
    ? `${actorName || actorUser.name} | atas nama ${activeUser.name}`
    : (actorName || actorUser.name);
  const canCreate = !delegationAccess || Boolean(delegationAccess.create);
  const canEdit = !delegationAccess || Boolean(delegationAccess.edit);
  const canDelete = !delegationAccess || Boolean(delegationAccess.delete);
  const canSubmit = canCreate || canEdit;
  const isViewOnly = Boolean(delegationAccess && !canCreate && !canEdit && !canDelete);

  const isDirectorMode = businessTarget
    ? businessTarget.scopeType === "group"
    : isDirectorRoleOrGrouping(activeUser);
  const isGmMode = businessTarget
    ? businessTarget.scopeType === "unit"
    : (!isDirectorMode && activeUser.role === "GM");
  const hasDualKpiTabs = !forcedTab && !businessTarget && false;
  const [directorKpiTabState, setDirectorKpiTab] = useState<"business" | "personal">(forcedTab ?? "business");
  const directorKpiTab = forcedTab ?? directorKpiTabState;
  const isBusinessWorkspace = Boolean(businessTarget) || (forcedTab ? forcedTab === "business" : (hasDualKpiTabs && directorKpiTab === "business"));

  const effectiveBizScopeType: KpiBusinessScopeType = businessTarget?.scopeType ?? (isDirectorMode ? "group" : "unit");
  const effectiveBizScopeName: string =
    businessTarget?.scopeName ?? (effectiveBizScopeType === "group" ? getGroupNameForUnit(activeUser.company) : activeUser.company);
  const groupName = effectiveBizScopeType === "group" ? effectiveBizScopeName : getGroupNameForUnit(effectiveBizScopeName);
  const groupUnits = (() => {
    const dyn = getMasterUnitsByGroupUidOrName(groupName);
    return dyn.length > 0 ? dyn : getGroupCompaniesForUnit(activeUser.company, activeUser.managedUnits);
  })();
  const businessSettingScopeKey = makeKpiBusinessSettingScopeKey(effectiveBizScopeType, effectiveBizScopeName);
  const businessScopeKey = makeKpiBusinessTrackingScopeKey(effectiveBizScopeType, effectiveBizScopeName);
  const effectiveDataOwnerKey = isBusinessWorkspace ? businessScopeKey : activeUser.employeeId;

  const isRsupPersonalWorkspace = !isBusinessWorkspace && isRsupGroupCompanyUnit(activeUser.company);
  void canEditOrTrackRsupSectionA;
  // Section Objective (Net Profit & Fatality Accident) pada KPI Personal seluruh karyawan dalam Group
  // otomatis mengambil bagian Achievement dari KPI Tracking Group sehingga terkalkulasi dengan Section Functional.
  const readOnlyPersonalSectionA = isRsupPersonalWorkspace;
  const maskConfidentialNetProfit = isRsupPersonalWorkspace && !canViewerSeeConfidentialNetProfit(actorUser, "measurement");
  const suppressPersonalSectionARca = isRsupPersonalWorkspace;

  const readBusinessSubmitState = (monthsList: MonthEntry[]): { submitted: boolean; submittedDate: string } => {
    const rec = loadKpiBusinessStatus("measurement", businessSettingScopeKey);
    if (!rec.submitted || rec.stage === "revision") {
      return { submitted: false, submittedDate: rec.submittedDate || "" };
    }
    if (monthsList.length === 0) {
      return { submitted: false, submittedDate: "" };
    }
    const valSet = new Set(rec.validatedMonths ?? []);
    const subSet = new Set(rec.submittedMonths ?? []);
    if (rec.approved || rec.stage === "validated") {
      const hasNewUnvalidated = monthsList.some((m) => !valSet.has(m.label));
      return { submitted: !hasNewUnvalidated, submittedDate: rec.submittedDate || "" };
    }
    const hasNewUnsubmitted =
      subSet.size > 0 && monthsList.some((m) => !subSet.has(m.label) && !valSet.has(m.label));
    return { submitted: !hasNewUnsubmitted, submittedDate: rec.submittedDate || "" };
  };

  const [view, setView] = useState<PageView>(() => (isViewOnly ? "preview" : "input"));
  const [months, setMonths] = useState<MonthEntry[]>(() =>
    isBusinessWorkspace
      ? loadBusinessKpiTrackingSnapshot<MonthEntry>(businessScopeKey).months
      : loadKPITracking(activeUser.employeeId).months,
  );
  const hasUserMutatedTrackingRef = useRef(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [submitted, setSubmitted] = useState(() =>
    isBusinessWorkspace
      ? readBusinessSubmitState(loadBusinessKpiTrackingSnapshot<MonthEntry>(businessScopeKey).months).submitted
      : loadSubmitState(activeUser.employeeId).submitted,
  );
  const [submittedDate, setSubmittedDate] = useState(() =>
    isBusinessWorkspace
      ? readBusinessSubmitState(loadBusinessKpiTrackingSnapshot<MonthEntry>(businessScopeKey).months).submittedDate
      : loadSubmitState(activeUser.employeeId).submittedDate,
  );
  const [showEditRequest, setShowEditRequest] = useState(false);
  const [showEditRequestSuccess, setShowEditRequestSuccess] = useState(false);
  const [showCancelSubmitConfirm, setShowCancelSubmitConfirm] = useState(false);
  const [activeEditRequest, setActiveEditRequest] = useState(() => getLatestKpiTrackingEditForEmployee(activeUser.employeeId));
  const [rcaMap, setRcaMap] = useState<RCAMap>({});
  const [storedRCAStatus, setStoredRCAStatus] = useState<Record<string, RCAStatus>>(() =>
    buildStoredRCAStatusMap(loadRCASubmissions(effectiveDataOwnerKey))
  );
  const [pendingRCA, setPendingRCA] = useState<PendingRCA | null>(null);
  const [viewingRCA, setViewingRCA] = useState<{ rcaKey: string; secondaryKey: string; kpiName: string; monthLabel: string } | null>(null);

  // Sync storedRCAStatus when the RCAPage writes to localStorage
  const [, setWfRefreshTick] = useState(0);
  React.useEffect(() => {
    const sync = () => {
      setStoredRCAStatus(buildStoredRCAStatusMap(loadRCASubmissions(effectiveDataOwnerKey)));
      const curMonths = isBusinessWorkspace
        ? loadBusinessKpiTrackingSnapshot<MonthEntry>(businessScopeKey).months
        : loadKPITracking(activeUser.employeeId).months;
      const st = isBusinessWorkspace
        ? readBusinessSubmitState(curMonths.length > 0 ? curMonths : months)
        : loadSubmitState(activeUser.employeeId);
      setSubmitted(st.submitted);
      setSubmittedDate(st.submittedDate);
      setEvidenceFiles(loadEvidenceFiles(effectiveDataOwnerKey));
      const ol = readOpenLockState();
      setOpenLockRequested(ol.requested);
      setOpenLockApproved(ol.approved);
      setOpenLockRejected(ol.rejected);
      setOpenLockNote(ol.note);
      setOpenLockApprovedUntil(ol.approvedUntil);
      setActiveEditRequest(getLatestKpiTrackingEditForEmployee(activeUser.employeeId));
      if (!hasUserMutatedTrackingRef.current) {
        if (isBusinessWorkspace) {
          const latestBizSnap = loadBusinessKpiTrackingSnapshot<MonthEntry>(businessScopeKey);
          if (latestBizSnap.months.length > 0) {
            setMonths(latestBizSnap.months);
            setBusinessCellsMap(latestBizSnap.cellsMap);
          }
        } else {
          const latestSnap = loadKPITracking(activeUser.employeeId);
          if (latestSnap.months.length > 0) {
            setMonths(latestSnap.months);
            setCellsMap(latestSnap.cellsMap);
          }
        }
      }
      setWfRefreshTick((v) => v + 1);
    };
    window.addEventListener("focus", sync);
    window.addEventListener("storage", sync);
    window.addEventListener("appraisal-updated", sync);
    window.addEventListener("pa-auth-updated", sync);
    window.addEventListener("pa-db-hydrated", sync);
    window.addEventListener("pa-module-activation-updated", sync);
    window.addEventListener(KPI_TRACKING_EDIT_EVENT, sync);
    void refreshKpiTrackingEditRequestsFromBackend();
    return () => {
      window.removeEventListener("focus", sync);
      window.removeEventListener("storage", sync);
      window.removeEventListener("appraisal-updated", sync);
      window.removeEventListener("pa-auth-updated", sync);
      window.removeEventListener("pa-db-hydrated", sync);
      window.removeEventListener("pa-module-activation-updated", sync);
      window.removeEventListener(KPI_TRACKING_EDIT_EVENT, sync);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeUser.employeeId, isBusinessWorkspace, businessScopeKey, businessSettingScopeKey]);

  // Deadline lock flow (tersinkron ke pa_open_lock_requests_v1 di Supabase)
  const [showOpenLockModal, setShowOpenLockModal] = useState(false);
  const readOpenLockState = () => {
    try {
      const list = loadPersistedState<Array<{ employeeId?: string; module?: string; status?: string; approvalNote?: string; approvedUntil?: string }>>("pa_open_lock_requests_v1", []);
      const normId = normalizeEmployeeId(activeUser.employeeId);
      const mine = (Array.isArray(list) ? list : []).filter(
        (r) => normalizeEmployeeId(String(r.employeeId ?? "")) === normId && String(r.module ?? "").toLowerCase().includes("kpi"),
      );
      const latest = mine[0];
      const approvedReq = mine.find((r) => r.status === "approved");
      return {
        requested: mine.some((r) => r.status === "pending"),
        approved: Boolean(approvedReq),
        rejected: latest?.status === "rejected",
        note: String((approvedReq ?? latest)?.approvalNote ?? "").trim(),
        approvedUntil: String(approvedReq?.approvedUntil ?? "").trim(),
      };
    } catch {
      return { requested: false, approved: false, rejected: false, note: "", approvedUntil: "" };
    }
  };
  const [openLockRequested, setOpenLockRequested] = useState(() => readOpenLockState().requested);
  const [openLockApproved, setOpenLockApproved] = useState(() => readOpenLockState().approved);
  const [openLockRejected, setOpenLockRejected] = useState(() => readOpenLockState().rejected);
  const [openLockNote, setOpenLockNote] = useState(() => readOpenLockState().note);
  const [openLockApprovedUntil, setOpenLockApprovedUntil] = useState(() => readOpenLockState().approvedUntil);

  // Edit request approval flow (persisted in pa_kpi_tracking_edit_requests_v1)
  const pendingEditRequest = Boolean(activeEditRequest && activeEditRequest.stage.startsWith("pending_"));
  const editRequestApproved = activeEditRequest?.stage === "approved";
  const editRequestRevision = activeEditRequest?.stage === "revision";
  const editRequestRejected = activeEditRequest?.stage === "rejected";
  const editRequestDate = activeEditRequest?.requestedAt ?? "";
  const approvedEditTargets = editRequestApproved ? (activeEditRequest?.targets ?? []) : [];

  // Evaluasi apakah minimal 1 Approver nyata sudah memproses KPI Measurement (Checker bukan Bypassed, AP1, AP2, atau Validator)
  const wfMeasurementRec = (() => {
    return findBestWorkflowRecordForEmployee(loadWorkflowRecords(), activeUser.employeeId, "KPI", "measurement", "2026");
  })();
  const bizTrackingStatusRec = isBusinessWorkspace
    ? loadKpiBusinessStatus("measurement", businessSettingScopeKey)
    : undefined;
  const hasAtLeastOneRealApprover = isBusinessWorkspace
    ? effectiveBizScopeType === "group"
      ? Boolean(bizTrackingStatusRec?.approved)
      : Boolean(
          bizTrackingStatusRec?.checked ||
            bizTrackingStatusRec?.ap1Approved ||
            bizTrackingStatusRec?.ap2Approved ||
            bizTrackingStatusRec?.directorApproved ||
            bizTrackingStatusRec?.approved,
        )
    : Boolean(
        wfMeasurementRec &&
          ((wfMeasurementRec.decisions.checker?.status &&
            wfMeasurementRec.decisions.checker.status !== "Revision" &&
            wfMeasurementRec.decisions.checker.status !== "Bypassed") ||
            (wfMeasurementRec.decisions.approver1?.status && wfMeasurementRec.decisions.approver1.status !== "Revision") ||
            (wfMeasurementRec.decisions.approver2?.status && wfMeasurementRec.decisions.approver2.status !== "Revision") ||
            (wfMeasurementRec.decisions.validator?.status && wfMeasurementRec.decisions.validator.status !== "Revision")),
      );

  // Sesuaikan penguncian KPI Tracking dengan tanggal aktual yang di-setup di Module Activation (/hr/modules)
  const kpiSettingGate = (() => {
    const wfSetting = findBestWorkflowRecordForEmployee(loadWorkflowRecords(), activeUser.employeeId, "KPI", "setting", "2026");
    const stVal = wfSetting?.decisions.validator?.status ?? "";
    const stA2 = wfSetting?.decisions.approver2?.status ?? "";
    const stA1 = wfSetting?.decisions.approver1?.status ?? "";
    const stChk = wfSetting?.decisions.checker?.status ?? "";
    const isVal = Boolean(
      stVal === "Validated" ||
        stA2 === "Validated" ||
        isEmployeeKpiSettingMarkedValidatedInTable(activeUser.employeeId),
    );
    let statusText = "Belum Disubmit";
    if (isVal) {
      statusText = "Validated";
    } else if (wfSetting) {
      const disp = deriveFourStepDisplayStatus(wfSetting, activeUser);
      statusText =
        disp === "Pending-Validate"
          ? "Pending-Validate (HR ICF)"
          : disp === "Pending-Check"
          ? "Submitted · Pending Check HR Unit"
          : disp;
    }
    return { isValidated: isVal, statusText };
  })();
  const isKpiSettingValidated = kpiSettingGate.isValidated;

  // S5 & KB7 & KB12: Tabel KPI Tracking (Personal, Unit, Group) hanya terisi jika KPI Setting sudah berstatus Validated/Approved
  // dan isinya disinkronkan 100% dengan definisi KPI di KPI Setting.
  const trackingKpiItems: KPIItem[] = isKpiSettingValidated
    ? resolveEmployeeTrackingKpiItems(activeUser.employeeId)
    : [];

  // Live-hydrate status Workflow (`pa_workflow_documents`), KPI Setting (`pa_kpi_settings`), & KPI Tracking (`pa_kpi_trackings`)
  // langsung per-karyawan dari Supabase (bebas limit 1.000 baris PostgREST & sinkron lintas browser/perangkat)
  React.useEffect(() => {
    let cancelled = false;
    if (isBusinessWorkspace) {
      void Promise.all([
        fetchBusinessKpiLive(businessSettingScopeKey),
        fetchBusinessKpiTrackingLive<MonthEntry>(businessScopeKey),
        refreshKvKeysFromBackend([
          "pa_kpi_business_status_v1",
          "pa_kpi_business_tracking_status_v1",
          "pa_kpi_business_by_scope_v1",
          "kpi_evidence_files_by_emp_v1",
        ]),
      ]).then(([, remoteBizTrk]) => {
        if (cancelled) return;
        if (remoteBizTrk && !hasUserMutatedTrackingRef.current) {
          if (remoteBizTrk.months.length > 0) setMonths(remoteBizTrk.months);
          if (Object.keys(remoteBizTrk.cellsMap).length > 0) setBusinessCellsMap(remoteBizTrk.cellsMap);
        }
        const st = readBusinessSubmitState(
          remoteBizTrk && remoteBizTrk.months.length > 0 ? remoteBizTrk.months : months,
        );
        setSubmitted(st.submitted);
        setSubmittedDate(st.submittedDate);
        setEvidenceFiles(loadEvidenceFiles(effectiveDataOwnerKey));
        setStoredRCAStatus(buildStoredRCAStatusMap(loadRCASubmissions(effectiveDataOwnerKey)));
        setWfRefreshTick((t) => t + 1);
      });
      return () => {
        cancelled = true;
      };
    }
    if (!activeUser.employeeId) return;
    void Promise.all([
      fetchEmployeeWorkflowRecordsLive(activeUser.employeeId),
      fetchEmployeeKpiSettingsLive(activeUser.employeeId),
      syncRsupDirectorSectionAFromBackend(activeUser.company),
    ]).then(([remoteWf, remoteRows]) => {
      if (!cancelled && (remoteWf.length > 0 || remoteRows.length > 0)) {
        setWfRefreshTick((t) => t + 1);
      }
    });
    if (months.length === 0) {
      void fetchEmployeeKpiTrackingLive<MonthEntry>(activeUser.employeeId).then((remoteSnap) => {
        if (!cancelled && remoteSnap && remoteSnap.months.length > 0) {
          setMonths(remoteSnap.months);
          setCellsMap(remoteSnap.cellsMap);
        }
      });
    }
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeUser.employeeId, isBusinessWorkspace, businessScopeKey, businessSettingScopeKey]);

  const isBusinessSettingApproved = (() => {
    const st = loadKpiBusinessStatus("setting", businessSettingScopeKey);
    return Boolean(st.approved || st.stage === "validated");
  })();
  const storedBusinessSettings = (() => {
    try {
      const raw = safeGetLocalRaw("pa_kpi_business_by_scope_v1");
      const map = raw ? (JSON.parse(raw) as Record<string, Array<Record<string, unknown>>>) : {};
      return map[businessSettingScopeKey] ?? [];
    } catch {
      return [];
    }
  })();
  const businessTrackingItems: KPIItem[] = isBusinessSettingApproved
    ? (storedBusinessSettings.length > 0 ? mapStoredSettingRowsToTrackingItems(storedBusinessSettings) : [])
    : [];

  // Untuk GM / Director yang memiliki 2 tab: jika KPI (Personal) sudah Validated sementara KPI (Unit/Group) belum disetujui,
  // otomatis arahkan tampilan awal ke tab KPI (Personal) agar KPI Tracking milik owner langsung tampil.
  const autoSwitchedDualTabRef = useRef<string>("");
  React.useEffect(() => {
    if (!hasDualKpiTabs || forcedTab) return;
    if (autoSwitchedDualTabRef.current === activeUser.employeeId) return;
    if (isKpiSettingValidated && !isBusinessSettingApproved) {
      autoSwitchedDualTabRef.current = activeUser.employeeId;
      setDirectorKpiTab("personal");
    } else if (isBusinessSettingApproved) {
      autoSwitchedDualTabRef.current = activeUser.employeeId;
    }
  }, [hasDualKpiTabs, forcedTab, activeUser.employeeId, isKpiSettingValidated, isBusinessSettingApproved]);

  const kpiMeasurementModuleInfo = (() => {
    try {
      const mods = loadLiveModuleActivationList(
        getActiveAppraisalYear(),
        isBusinessWorkspace
          ? (effectiveBizScopeType === "group" ? effectiveBizScopeName : effectiveBizScopeName)
          : activeUser.company,
      );
      return mods.find(
        (m) =>
          m.id === "kpi-measurement" ||
          m.id === "kpi_measurement" ||
          m.label.toLowerCase().includes("kpi · measurement"),
      );
    } catch {
      return undefined;
    }
  })();

  // Evaluasi jadwal Aktivasi Modul (/modules -> KPI · Measurement: active, startDate, endDate, dateLockPerMonth, backlogMonths, backlogEndDate)
  const kpiModuleScheduleEval = (() => {
    const now = new Date();
    const todayIso = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
    const curYear = now.getFullYear();
    const curMonth = now.getMonth() + 1; // 1..12
    const curDay = now.getDate();
    const mod = kpiMeasurementModuleInfo;
    const isOpenLockCurrentlyValid =
      openLockApproved && (!openLockApprovedUntil || todayIso <= openLockApprovedUntil);

    const lockedReasonByLabel: Record<string, string> = {};
    const allowedMonthLabels: string[] = [];

    if (!mod) {
      return {
        moduleInactive: false,
        beforeStartDate: false,
        afterEndDate: false,
        isOpenLockCurrentlyValid,
        allowedMonthLabels: [...MONTH_OPTIONS],
        lockedReasonByLabel,
        lockBannerMessage: "",
      };
    }

    const moduleInactive = mod.active === false;
    const beforeStartDate = Boolean(mod.active && mod.startDate && todayIso < mod.startDate);
    const afterEndDate = Boolean(mod.active && mod.endDate && todayIso > mod.endDate);
    const lockDayNum = mod.dateLockPerMonth && /^\d+$/.test(String(mod.dateLockPerMonth).trim())
      ? parseInt(String(mod.dateLockPerMonth).trim(), 10)
      : null;
    const backlogSet = new Set((mod.backlogMonths ?? []).map((v) => Number(v)));
    const backlogWindowOpen = Boolean(
      backlogSet.size > 0 && mod.backlogEndDate && todayIso <= mod.backlogEndDate,
    );

    MONTH_OPTIONS.forEach((mLabel, idx) => {
      const mNum = idx + 1; // 1..12 for 2026
      if (isOpenLockCurrentlyValid) {
        allowedMonthLabels.push(mLabel);
        return;
      }
      if (moduleInactive) {
        lockedReasonByLabel[mLabel] = "Modul KPI · Measurement belum diaktifkan pada menu Module Activation (/modules).";
        return;
      }
      if (beforeStartDate) {
        lockedReasonByLabel[mLabel] = `Jadwal KPI · Measurement baru dimulai pada ${mod.startDate}.`;
        return;
      }
      if (afterEndDate) {
        lockedReasonByLabel[mLabel] = `Batas akhir modul KPI · Measurement (${mod.endDate}) telah terlewati.`;
        return;
      }
      if (curYear < 2026 || (curYear === 2026 && mNum > curMonth)) {
        lockedReasonByLabel[mLabel] = `Periode ${mLabel} belum berjalan.`;
        return;
      }
      if (curYear === 2026 && mNum === curMonth) {
        allowedMonthLabels.push(mLabel);
        return;
      }
      // Bulan yang sudah lewat (mNum < curMonth di 2026, atau curYear > 2026)
      if (backlogSet.has(mNum) && backlogWindowOpen) {
        allowedMonthLabels.push(mLabel);
        return;
      }
      if (curYear === 2026 && mNum === curMonth - 1) {
        if (!lockDayNum || curDay <= lockDayNum) {
          allowedMonthLabels.push(mLabel);
          return;
        }
        lockedReasonByLabel[mLabel] = `Melewati Date Lock Per Month (tanggal ${lockDayNum}).`;
        return;
      }
      // mNum < curMonth - 1 (2 bulan sebelumnya atau lebih lama)
      if (backlogSet.has(mNum) && mod.backlogEndDate && todayIso > mod.backlogEndDate) {
        lockedReasonByLabel[mLabel] = `Melewati Batas Submit Bulan Tertinggal (${mod.backlogEndDate}).`;
        return;
      }
      if (lockDayNum || backlogSet.size > 0 || curYear > 2026) {
        lockedReasonByLabel[mLabel] = `Periode ${mLabel} sudah terkunci (tidak termasuk Bulan Tracking Tertinggal aktif).`;
        return;
      }
      allowedMonthLabels.push(mLabel);
    });

    let lockBannerMessage = "";
    if (moduleInactive) {
      lockBannerMessage = "Modul KPI · Measurement saat ini berstatus Tidak Aktif pada menu Module Activation (/modules).";
    } else if (beforeStartDate) {
      lockBannerMessage = `Jadwal pengisian KPI · Measurement belum dimulai (periode aktif: ${mod.startDate}${mod.endDate ? ` s/d ${mod.endDate}` : ""}).`;
    } else if (afterEndDate) {
      lockBannerMessage = `Batas akhir jadwal KPI · Measurement (${mod.endDate}) telah terlewat.`;
    }

    return {
      moduleInactive,
      beforeStartDate,
      afterEndDate,
      isOpenLockCurrentlyValid,
      allowedMonthLabels,
      lockedReasonByLabel,
      lockBannerMessage,
    };
  })();

  const unsubmittedTrackedMonths = months
    .map((m) => m.label)
    .filter((lbl) => {
      if (isBusinessWorkspace) {
        const rec = loadKpiBusinessStatus("measurement", businessSettingScopeKey);
        return !(rec.validatedMonths ?? []).includes(lbl);
      }
      const wf = findBestWorkflowRecordForEmployee(loadWorkflowRecords(), activeUser.employeeId, "KPI", "measurement", "2026");
      return !(wf?.validatedMonths ?? []).includes(lbl);
    });
  const hasLockedUnsubmittedMonth =
    unsubmittedTrackedMonths.length > 0 &&
    unsubmittedTrackedMonths.some((lbl) => !kpiModuleScheduleEval.allowedMonthLabels.includes(lbl));
  const noOpenMonthsAvailableToAdd =
    months.length === 0 &&
    kpiModuleScheduleEval.allowedMonthLabels.length === 0;

  const isDeadlinePassed =
    kpiModuleScheduleEval.moduleInactive ||
    kpiModuleScheduleEval.beforeStartDate ||
    kpiModuleScheduleEval.afterEndDate ||
    hasLockedUnsubmittedMonth ||
    noOpenMonthsAvailableToAdd;
  const isCurrentTabValidated = isBusinessWorkspace ? isBusinessSettingApproved : isKpiSettingValidated;
  const isLockedByDeadline =
    !isCurrentTabValidated ||
    (isDeadlinePassed && !submitted && !kpiModuleScheduleEval.isOpenLockCurrentlyValid);
  const approvedEditCells =
    editRequestApproved && approvedEditTargets.length > 0
      ? new Set(approvedEditTargets.map((t) => `${t.kpiNo}::${t.monthId}`))
      : undefined;

  const [cellsMap, setCellsMap] = useState<Record<string, Record<CellKey, string>>>(() => {
    const snap = loadKPITracking(activeUser.employeeId);
    return snap.cellsMap;
  });

  React.useEffect(() => {
    hasUserMutatedTrackingRef.current = false;
    if (isBusinessWorkspace) {
      const bizSnap = loadBusinessKpiTrackingSnapshot<MonthEntry>(businessScopeKey);
      setMonths(bizSnap.months);
      setBusinessCellsMap(bizSnap.cellsMap);
      return;
    }
    const snap = loadKPITracking(activeUser.employeeId);
    setMonths(snap.months);
    setCellsMap(snap.cellsMap);
  }, [activeUser.employeeId, isBusinessWorkspace, businessScopeKey]);

  // Persist months + cells to Supabase backend per owner employee
  React.useEffect(() => {
    if (!hasUserMutatedTrackingRef.current) return;
    if (isBusinessWorkspace) return;
    saveKPITracking({ months, cellsMap }, activeUser);
  }, [months, cellsMap, activeUser.employeeId, isBusinessWorkspace]);

  // Pastikan nilai sel Target pada setiap bulan yang sudah ada selalu sinkron 100% dengan Monthly Target di KPI Setting
  React.useEffect(() => {
    if (months.length === 0 || trackingKpiItems.length === 0) return;
    setCellsMap((prev) => {
      let changed = false;
      const next: Record<string, Record<CellKey, string>> = { ...prev };
      for (const m of months) {
        const prefilled = getPrefilledCells(m.label, trackingKpiItems);
        const curMonthCells = { ...(next[m.id] ?? {}) };
        let monthChanged = false;
        for (const kpi of trackingKpiItems) {
          if (isMonthBlockedForKpi(kpi, m.label)) {
            kpi.subRows.forEach((sub, si) => {
              if (!sub.compute && curMonthCells[ck(kpi.no, si)]) {
                curMonthCells[ck(kpi.no, si)] = "";
                monthChanged = true;
              }
            });
          }
        }
        for (const [cellK, targetVal] of Object.entries(prefilled)) {
          if (targetVal !== "" && curMonthCells[cellK] !== targetVal) {
            curMonthCells[cellK] = targetVal;
            monthChanged = true;
          }
        }
        if (monthChanged) {
          next[m.id] = curMonthCells;
          changed = true;
        }
      }
      return changed ? next : prev;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [months.map((m) => m.id).join("|"), JSON.stringify(trackingKpiItems.map((k) => ({ no: k.no, mt: k.monthlyTargets, smt: k.subRowMonthlyTargets, t: k.target2026, tp: k.trackingPeriod, pb: k.periodicTargetBlock, bm: k.blockedMonths })))]);

  // Persist submitted state per owner employee
  React.useEffect(() => {
    if (isBusinessWorkspace) return;
    saveSubmitState(submitted, submittedDate, activeUser.employeeId);
  }, [submitted, submittedDate, activeUser.employeeId, isBusinessWorkspace]);

  const [evidenceFiles, setEvidenceFiles] = useState<EvidenceFile[]>(() => loadEvidenceFiles(effectiveDataOwnerKey));
  const [previewOwnerEvidence, setPreviewOwnerEvidence] = useState<EvidenceFile | null>(null);

  // Simpan evidence di luar state updater (menghindari setState saat render & event sinkronisasi yang menimpa list)
  const addEvidence = (files: EvidenceFile[]) => {
    const merged = [...evidenceFiles, ...files].filter((f, i, arr) => arr.findIndex((x) => x.id === f.id) === i);
    setEvidenceFiles(merged);
    saveEvidenceFiles(merged, effectiveDataOwnerKey);
  };

  const removeEvidence = (id: string) => {
    const next = evidenceFiles.filter((f) => f.id !== id);
    setEvidenceFiles(next);
    saveEvidenceFiles(next, effectiveDataOwnerKey);
  };

  const updateCell = (monthId: string, key: CellKey, val: string) => {
    hasUserMutatedTrackingRef.current = true;
    setCellsMap((prev) => ({
      ...prev,
      [monthId]: applyCellUpdateWithNewsParts(prev[monthId] ?? {}, key, val, trackingKpiItems),
    }));
  };

  const openRCA = (kpi: KPIItem, monthId: string, subIdx?: number) => {
    if (suppressPersonalSectionARca && (kpi.section || "A").toUpperCase() === "A") return;
    const month = months.find((m) => m.id === monthId);
    if (month && isMonthBlockedForKpi(kpi, month.label)) return;
    const activeSourceMap = isBusinessWorkspace ? businessCellsMap : cellsMap;
    const mCells = { ...(month?.cells ?? {}), ...(activeSourceMap[monthId] ?? {}) };
    const getRaw = (idx: number) => mCells[ck(kpi.no, idx)] ?? "";
    const effectiveSubIdx =
      subIdx ?? kpi.subRows.findIndex((s) => Boolean(s.compute && s.compute.type !== "avg"));
    const subMeta = getKpiSubItemMeta(kpi, Math.max(0, effectiveSubIdx), monthId);

    let target: string;
    let actual: string;
    let achievementPct: number;

    if (subIdx !== undefined) {
      // Clicked from a specific % Pencapaian row — use that sub-row's actual/target
      const computeSub = kpi.subRows[subIdx];
      const spec = computeSub?.compute;
      const val = computeCell(kpi.subRows, getRaw, subIdx, kpi.polaritas, false, kpi.baseline2025);
      const n = parseNum(val);
      achievementPct = n !== null ? Math.min(n, 100) : 0;
      if (achievementPct >= 100) return;

      if (spec?.type === "ratio") {
        target = getRaw(spec.targetIdx) || resolveKpiSubRowMonthTarget(kpi, spec.targetIdx, month?.label ?? "") || kpi.target2026;
        actual = getRaw(spec.actualIdx);
      } else if (spec?.type === "inverse_ratio") {
        target = getRaw(spec.denomIdx) || kpi.monthlyTargets?.[month?.label ?? ""] || kpi.target2026;
        actual = getRaw(spec.numIdx);
      } else if (spec?.type === "threshold") {
        target = `${spec.target}`;
        actual = getRaw(spec.actualIdx);
      } else if (spec?.type === "ratio_score") {
        target = getRaw(spec.negIdx) || kpi.monthlyTargets?.[month?.label ?? ""] || kpi.target2026;
        actual = getRaw(spec.posIdx);
      } else if (spec?.type === "news_ratio") {
        target = getRaw(spec.targetIdx) || kpi.monthlyTargets?.[month?.label ?? ""] || kpi.target2026;
        actual = getRaw(spec.actualIdx);
      } else {
        const tIdx = kpi.subRows.findIndex((s) => !s.compute && s.label.toLowerCase().startsWith("target"));
        target = (tIdx >= 0 ? getRaw(tIdx) : "") || kpi.monthlyTargets?.[month?.label ?? ""] || kpi.target2026;
        const aIdx = kpi.subRows.findIndex((s) => !s.compute && !s.label.toLowerCase().startsWith("target"));
        actual = aIdx >= 0 ? getRaw(aIdx) : "";
      }
    } else {
      // Called from cell blur — use lowest achievement across all computed sub-rows
      const lowest = getLowestAchievement(kpi, monthId, activeSourceMap);
      if (lowest === null || lowest >= 100) return;
      achievementPct = lowest;
      const tIdx = kpi.subRows.findIndex((s) => !s.compute && s.label.toLowerCase().startsWith("target"));
      target = tIdx >= 0
        ? (activeSourceMap[monthId]?.[ck(kpi.no, tIdx)] ?? kpi.monthlyTargets?.[month?.label ?? ""] ?? kpi.target2026)
        : (kpi.monthlyTargets?.[month?.label ?? ""] ?? kpi.target2026);
      const aIdx = kpi.subRows.findIndex((s) => !s.compute);
      actual = aIdx >= 0 ? (activeSourceMap[monthId]?.[ck(kpi.no, aIdx)] ?? "") : "";
    }

    setPendingRCA({
      rcaKey: subMeta.rcaKey,
      kpiNo: kpi.no,
      subIdx: effectiveSubIdx >= 0 ? effectiveSubIdx : undefined,
      monthId,
      monthLabel: month?.label ?? monthId,
      kpiName: subMeta.itemKpiName,
      achievementPct,
      satuan: kpi.satuan,
      baseline: subMeta.itemBaseline,
      target,
      targetYearly: subMeta.itemTargetYearly,
      actual,
    });
  };

  // RCA modal opens only via explicit RCA tag click — not on cell blur
  const handleCellBlur = (_kpi: KPIItem, _monthId: string) => {};

  const addMonth = (entry: MonthEntry) => {
    hasUserMutatedTrackingRef.current = true;
    const nextMonths = [...months, entry];
    setMonths(nextMonths);
    if (isBusinessWorkspace) {
      setBusinessCellsMap((prev) => {
        const next = { ...prev, [entry.id]: entry.cells };
        persistBusinessCells(next, nextMonths);
        return next;
      });
    } else {
      setCellsMap((prev) => ({ ...prev, [entry.id]: entry.cells }));
    }
    // Bulan tracking baru (belum tervalidasi) membuka kembali mode input & upload Evidence Documents
    setSubmitted(false);
    setView("input");
  };

  const removeMonth = (id: string) => {
    hasUserMutatedTrackingRef.current = true;
    const nextMonths = months.filter((m) => m.id !== id);
    setMonths(nextMonths);
    if (isBusinessWorkspace) {
      setBusinessCellsMap((prev) => {
        const n = { ...prev };
        delete n[id];
        persistBusinessCells(n, nextMonths);
        return n;
      });
    } else {
      setCellsMap((prev) => { const n = { ...prev }; delete n[id]; return n; });
    }
  };

  const handleExport = () => {
    const targetList = isBusinessWorkspace ? businessTrackingItems : trackingKpiItems;
    const activeMap = isBusinessWorkspace ? businessCellsMap : cellsMap;
    const dirValidatedSecA = readOnlyPersonalSectionA ? getRsupDirectorValidatedSectionATracking() : null;
    const dirExportMonthEntries: MonthEntry[] = dirValidatedSecA
      ? dirValidatedSecA.validatedMonths.map((vm) => ({
          id: vm.id,
          label: vm.label,
          cells: dirValidatedSecA.validatedCellsByMonthLabel[vm.label] ?? {},
        }))
      : [];
    const effectiveExportMap: Record<string, Record<CellKey, string>> = (() => {
      if (!readOnlyPersonalSectionA || !dirValidatedSecA) return activeMap;
      const secANos = new Set(targetList.filter((k) => (k.section || "A").toUpperCase() === "A").map((k) => k.no));
      const out: Record<string, Record<CellKey, string>> = {};
      const exportMonthPool: MonthEntry[] =
        months.length > 0 ? months : [{ id: "jan26", label: "Jan-26", cells: {} }];
      for (const m of exportMonthPool) {
        const base = { ...(activeMap[m.id] ?? {}) };
        const dirForLabel = dirValidatedSecA.validatedCellsByMonthLabel[m.label];
        for (const no of secANos) {
          const kObj = targetList.find((x) => x.no === no);
          if (!kObj) continue;
          kObj.subRows.forEach((sub, si) => {
            if (sub.compute) return;
            const key = ck(no, si);
            if (dirForLabel && dirForLabel[key] !== undefined) {
              base[key] = dirForLabel[key];
            } else if (sub.label.toLowerCase().startsWith("target")) {
              base[key] = resolveKpiMonthTarget(kObj, m.label);
            } else {
              delete base[key];
            }
          });
        }
        out[m.id] = base;
      }
      return out;
    })();
    const exportSubCtx = isBusinessWorkspace
      ? resolveBusinessKpiSubmittedContext(businessSettingScopeKey, businessScopeKey, months)
      : resolvePersonalKpiSubmittedContext(activeUser.employeeId);
    const dirExportSubCtx: KpiSubmittedTrackingContext | undefined = dirValidatedSecA
      ? {
          submittedMonthLabels: new Set(dirValidatedSecA.validatedMonths.map((vm) => vm.label)),
          submittedCellsByMonthLabel: dirValidatedSecA.validatedCellsByMonthLabel,
          year: 2026,
        }
      : undefined;
    const computeExportAch = (k: KPIItem, mList: MonthEntry[]) => {
      if (readOnlyPersonalSectionA && (k.section || "A").toUpperCase() === "A") {
        return computeGroupObjectiveSectionAAchievement(k, activeUser.company, dirValidatedSecA);
      }
      return computeKPIAchievement(k, effectiveExportMap, mList, exportSubCtx);
    };
    // Bila belum ada bulan tracking ditambahkan, sediakan kolom bulan awal Jan-26 sebagai template pengisian
    const exportMonths: MonthEntry[] =
      months.length > 0 ? months : [{ id: "jan26", label: "Jan-26", cells: {} }];
    const monthLabels = exportMonths.map((m) => m.label);

    const fixedHeaders = [
      "No","Perspektif","KPI","Satuan","Formula Setahun","Bobot","Definisi","Source",
      "Baseline","Target","Polaritas","Detail Formula","Keterangan","Periode Tracking","Tracking",
    ];
    const allHeaders = [...fixedHeaders, ...monthLabels, "Total", "Achievement"];
    const totalColCount = allHeaders.length;
    const colWidths = [
      7, 16, 32, 14, 15, 10, 28, 18, 13, 13, 12, 28, 22, 16, 18,
      ...monthLabels.map(() => 13),
      13, 14,
    ];

    const rowsOut: StyledExcelCell[][] = [];
    const merges: StyledExcelMerge[] = [];
    const rowHeights: Record<number, number> = { 0: 28 };

    const headerRow: StyledExcelCell[] = allHeaders.map((h, ci) => ({
      value: h,
      style: {
        bg:
          ci === allHeaders.length - 1
            ? EXCEL_THEME.headerAchBg
            : ci === allHeaders.length - 2
            ? EXCEL_THEME.headerTotalBg
            : ci >= fixedHeaders.length
            ? EXCEL_THEME.headerSubNavyBg
            : EXCEL_THEME.headerNavyBg,
        fg: EXCEL_THEME.white,
        bold: true,
        align: "center",
        vAlign: "center",
        borderColor: "334155",
      },
    }));
    rowsOut.push(headerRow);

    const dynamicSections = Array.from(new Set(targetList.map((k) => k.section || "A"))).sort();
    const secPalette = ["1565C0", "1976D2", "00838F", "6A1B9A", "2E7D32", "EF6C00"];

    dynamicSections.forEach((sec, sIdx) => {
      const secKpis = targetList.filter((k) => (k.section || "A") === sec);
      const first = secKpis[0];
      const defTitle = sec === "A" ? "Objective KPI — Bobot 20%" : sec === "B" ? "Functional KPI — Bobot 80%" : `Section ${sec}`;
      const secTitle = first?.sectionLabel
        ? `${sec}. ${first.sectionLabel}${first.sectionBobot ? ` — Bobot ${first.sectionBobot}` : ""}`
        : `${sec}. ${defTitle}`;
      const secBg = secPalette[sIdx % secPalette.length];

      const secScore = secKpis.reduce((acc, k) => {
        const ach = computeExportAch(k, exportMonths);
        if (ach === null) return acc;
        return acc + (Math.min(ach, 100) / 100) * parseBobotDecimal(k.bobot) * 100;
      }, 0);
      const hasAnyAch = secKpis.some((k) => computeExportAch(k, exportMonths) !== null);

      const bannerIdx = rowsOut.length;
      const bannerCells: StyledExcelCell[] = Array.from({ length: totalColCount }, (_, ci) => ({
        value: ci === 0 ? secTitle : ci === totalColCount - 1 ? (hasAnyAch ? `${secScore.toFixed(2)}%` : "—") : "",
        style: { bg: secBg, fg: EXCEL_THEME.white, bold: true, align: ci === totalColCount - 1 ? "center" : "left", vAlign: "center", borderColor: secBg },
      }));
      rowsOut.push(bannerCells);
      rowHeights[bannerIdx] = 24;
      merges.push({ sRow: bannerIdx, sCol: 0, eRow: bannerIdx, eCol: totalColCount - 2 });

      secKpis.forEach((kpi, kIdx) => {
        const startRow = rowsOut.length;
        const rs = kpi.subRows.length;
        const ach = computeExportAch(kpi, exportMonths);
        const achStr = ach !== null ? `${ach.toFixed(2)}%` : "—";
        const pTrack = deriveTrackingPeriodeLabel(kpi.satuan, kpi.trackingPeriod);
        const maskRowExport = Boolean(maskConfidentialNetProfit && isSectionANetProfitRow(kpi));

        kpi.subRows.forEach((sub, si) => {
          const isComp = Boolean(sub.compute);
          const rowBg = isComp ? "F1F5F9" : kIdx % 2 === 0 ? EXCEL_THEME.zebraEven : EXCEL_THEME.zebraOdd;
          const fixedVals = [
            kpi.no, kpi.perspektif, kpi.kpi, kpi.satuan, kpi.formula, kpi.bobot,
            kpi.definisi, kpi.source,
            maskRowExport ? "confidential" : kpi.baseline2025,
            maskRowExport ? "confidential" : kpi.target2026,
            kpi.polaritas, kpi.detailFormula, kpi.keterangan || "—", pTrack,
          ];
          const fixedCells: StyledExcelCell[] = fixedVals.map((val, fIdx) => ({
            value: si === 0 ? val : "",
            style: { ...inferSystemCellStyle(fixedHeaders[fIdx], val, kIdx), vAlign: "top" },
          }));

          const trackingLabelCell: StyledExcelCell = {
            value: sub.label,
            style: { bg: rowBg, fg: isComp ? EXCEL_THEME.headerNavyBg : EXCEL_THEME.textDark, bold: Boolean(sub.bold || isComp), align: "left" },
          };

          const mCells: StyledExcelCell[] = exportMonths.map((m) => {
            if (maskRowExport) {
              return {
                value: si === 0 ? "confidential" : "",
                style: { bg: "FEF3C7", fg: "B45309", bold: true, align: "center", vAlign: "center" },
              };
            }
            const val = isComp
              ? computeCell(kpi.subRows, (idx) => effectiveExportMap[m.id]?.[ck(kpi.no, idx)] ?? "", si, kpi.polaritas, false, kpi.baseline2025)
              : (effectiveExportMap[m.id]?.[ck(kpi.no, si)] ??
                  (sub.label.toLowerCase().startsWith("target")
                    ? (resolveKpiSubRowMonthTarget(kpi, si, m.label) || kpi.monthlyTargets?.[m.label] || kpi.target2026 || "")
                    : ""));
            return {
              value: val,
              style: isComp ? inferSystemCellStyle("Achievement", val, kIdx) : { bg: rowBg, fg: EXCEL_THEME.textDark, align: "center" },
            };
          });

          const totalVal = maskRowExport
            ? (si === 0 ? "confidential" : "")
            : readOnlyPersonalSectionA && (kpi.section || "A").toUpperCase() === "A" && dirValidatedSecA
            ? computeTotal2026(kpi, si, dirValidatedSecA.validatedCellsByMonthLabel, dirExportMonthEntries, false, dirExportSubCtx)
            : computeTotal2026(kpi, si, effectiveExportMap, exportMonths, false, exportSubCtx);
          const totalCell: StyledExcelCell = {
            value: totalVal,
            style: maskRowExport
              ? { bg: "FEF3C7", fg: "B45309", bold: true, align: "center", vAlign: "center" }
              : isComp
              ? inferSystemCellStyle("Achievement", totalVal, kIdx)
              : { bg: rowBg, fg: EXCEL_THEME.headerNavyBg, bold: true, align: "center" },
          };
          const achCell: StyledExcelCell = {
            value: si === 0 ? achStr : "",
            style: { ...inferSystemCellStyle("Achievement", achStr, kIdx), vAlign: "center" },
          };

          const curIdx = rowsOut.length;
          rowsOut.push([...fixedCells, trackingLabelCell, ...mCells, totalCell, achCell]);
          rowHeights[curIdx] = 22;
        });

        if (rs > 1) {
          for (let ci = 0; ci < 14; ci++) {
            merges.push({ sRow: startRow, sCol: ci, eRow: startRow + rs - 1, eCol: ci });
          }
          if (maskRowExport) {
            for (let mIdx = 0; mIdx < exportMonths.length + 1; mIdx++) {
              const colIdx = 15 + mIdx;
              merges.push({ sRow: startRow, sCol: colIdx, eRow: startRow + rs - 1, eCol: colIdx });
            }
          }
          merges.push({ sRow: startRow, sCol: totalColCount - 1, eRow: startRow + rs - 1, eCol: totalColCount - 1 });
        }
      });
    });

    const fname = isBusinessWorkspace
      ? (isDirectorMode ? `KPI_Tracking_Group_${groupName.replace(/\s+/g, "_")}_2026.xlsx` : `KPI_Tracking_Unit_${activeUser.company.replace(/[^A-Za-z0-9]+/g, "_")}_2026.xlsx`)
      : `KPI_Tracking_Personal_${activeUser.employeeId}_2026.xlsx`;
    exportStyledXLSX(fname, {
      sheetName: "KPI Tracking",
      colWidths,
      rowHeights,
      rows: rowsOut,
      merges,
    });
  };

  // Download Template (.xlsx) khusus KPI Tracking Personal:
  // - 1 sheet saja ("KPI Tracking Personal", tanpa sheet Master Variable)
  // - Otomatis terisi data KPI Setting yang sudah Validated dalam format tabel KPI Tracking
  // - Baris Tracking per KPI hanya Actual & Target (tanpa % Pencapaian)
  // - Tanpa kolom Total & Achievement
  // - Kolom bulan lengkap Jan-{{tahun}} sampai Des-{{tahun}}
  // - Disertai Note 1 & Note 2 di bawah tabel (otomatis diabaikan saat Upload)
  const handleDownloadTrackingPersonalTemplate = () => {
    const targetList = isBusinessWorkspace ? businessTrackingItems : trackingKpiItems;
    if (targetList.length === 0) {
      toast.error("Belum ada data KPI Setting yang Validated untuk dibuatkan Template KPI Tracking Personal.");
      return;
    }
    const activeYear = getActiveAppraisalYear();
    const idShortMonths = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
    const templateMonthHeaders = idShortMonths.map((m) => `${m}-${activeYear}`);

    const fixedHeaders = [
      "No", "Perspektif", "KPI", "Satuan", "Formula Setahun", "Bobot", "Definisi", "Source",
      "Baseline", "Target", "Polaritas", "Detail Formula", "Keterangan", "Periode Tracking", "Tracking",
    ];
    const allHeaders = [...fixedHeaders, ...templateMonthHeaders];
    const totalColCount = allHeaders.length;
    const colWidths = [
      7, 16, 32, 14, 15, 10, 28, 18, 13, 13, 12, 28, 22, 16, 18,
      ...templateMonthHeaders.map(() => 14),
    ];

    const rowsOut: StyledExcelCell[][] = [];
    const merges: StyledExcelMerge[] = [];
    const rowHeights: Record<number, number> = {};

    // Baris Judul Template KPI Tracking Personal
    const titleRowIdx = rowsOut.length;
    rowsOut.push(
      Array.from({ length: totalColCount }, (_, ci) => ({
        value: ci === 0 ? `KPI Tracking Personal — Tahun ${activeYear} (${activeUser.name} · ${activeUser.employeeId})` : "",
        style: {
          bg: EXCEL_THEME.headerNavyBg,
          fg: EXCEL_THEME.white,
          bold: true,
          fontSize: 12,
          align: "left" as const,
          vAlign: "center" as const,
          borderColor: EXCEL_THEME.headerNavyBg,
        },
      })),
    );
    rowHeights[titleRowIdx] = 28;
    merges.push({ sRow: titleRowIdx, sCol: 0, eRow: titleRowIdx, eCol: totalColCount - 1 });

    // Header Tabel
    const hdrIdx = rowsOut.length;
    rowsOut.push(
      allHeaders.map((h, ci) => ({
        value: h,
        style: {
          bg: ci >= fixedHeaders.length ? EXCEL_THEME.headerSubNavyBg : EXCEL_THEME.headerNavyBg,
          fg: EXCEL_THEME.white,
          bold: true,
          align: "center" as const,
          vAlign: "center" as const,
          borderColor: "334155",
        },
      })),
    );
    rowHeights[hdrIdx] = 28;

    const dynamicSections = Array.from(new Set(targetList.map((k) => k.section || "A"))).sort();
    const secPalette = ["1565C0", "1976D2", "00838F", "6A1B9A", "2E7D32", "EF6C00"];

    dynamicSections.forEach((sec, sIdx) => {
      const secKpis = targetList.filter((k) => (k.section || "A") === sec);
      const first = secKpis[0];
      const defTitle = sec === "A" ? "Objective KPI — Bobot 20%" : sec === "B" ? "Functional KPI — Bobot 80%" : `Section ${sec}`;
      const secTitle = first?.sectionLabel
        ? `${sec}. ${first.sectionLabel}${first.sectionBobot ? ` — Bobot ${first.sectionBobot}` : ""}`
        : `${sec}. ${defTitle}`;
      const secBg = secPalette[sIdx % secPalette.length];

      const bannerIdx = rowsOut.length;
      rowsOut.push(
        Array.from({ length: totalColCount }, (_, ci) => ({
          value: ci === 0 ? secTitle : "",
          style: { bg: secBg, fg: EXCEL_THEME.white, bold: true, align: "left" as const, vAlign: "center" as const, borderColor: secBg },
        })),
      );
      rowHeights[bannerIdx] = 24;
      merges.push({ sRow: bannerIdx, sCol: 0, eRow: bannerIdx, eCol: totalColCount - 1 });

      secKpis.forEach((kpi, kIdx) => {
        const nonComputedSubs = kpi.subRows
          .map((sr, origSi) => ({ sr, origSi }))
          .filter(({ sr }) => !sr.compute);
        const rs = nonComputedSubs.length;
        if (rs === 0) return;
        const startRow = rowsOut.length;
        const pTrack = deriveTrackingPeriodeLabel(kpi.satuan, kpi.trackingPeriod);
        const maskRowExport = Boolean(maskConfidentialNetProfit && isSectionANetProfitRow(kpi));

        nonComputedSubs.forEach(({ sr: sub, origSi }, subOutIdx) => {
          const isTargetRow = sub.label.trim().toLowerCase().startsWith("target");
          const rowBg = isTargetRow ? "F8FAFC" : kIdx % 2 === 0 ? EXCEL_THEME.zebraEven : EXCEL_THEME.zebraOdd;
          const fixedVals = [
            kpi.no, kpi.perspektif, kpi.kpi, kpi.satuan, kpi.formula, kpi.bobot,
            kpi.definisi, kpi.source,
            maskRowExport ? "confidential" : kpi.baseline2025,
            maskRowExport ? "confidential" : kpi.target2026,
            kpi.polaritas, kpi.detailFormula, kpi.keterangan || "—", pTrack,
          ];
          const fixedCells: StyledExcelCell[] = fixedVals.map((val, fIdx) => ({
            value: subOutIdx === 0 ? val : "",
            style: { ...inferSystemCellStyle(fixedHeaders[fIdx], val, kIdx), vAlign: "top", textFormat: true },
          }));

          const trackingLabelCell: StyledExcelCell = {
            value: sub.label,
            style: {
              bg: rowBg,
              fg: isTargetRow ? "475569" : EXCEL_THEME.headerNavyBg,
              bold: !isTargetRow,
              align: "left",
            },
          };

          const mCells: StyledExcelCell[] = MONTH_OPTIONS.map((sysMonthLbl, mIdx) => {
            if (maskRowExport) {
              return {
                value: subOutIdx === 0 ? "confidential" : "",
                style: { bg: "FEF3C7", fg: "B45309", bold: true, align: "center", vAlign: "center", textFormat: true },
              };
            }
            if (isMonthBlockedForKpiSubRow(kpi, origSi, mIdx)) {
              return {
                value: "Inactive",
                style: { bg: "F1F5F9", fg: "94A3B8", italic: true, align: "center", vAlign: "center", textFormat: true },
              };
            }
            const prefilledTarget =
              resolveKpiSubRowMonthTarget(kpi, origSi, sysMonthLbl) ||
              resolveKpiMonthTarget(kpi, sysMonthLbl) ||
              kpi.target2026 ||
              "";
            const val = isTargetRow ? prefilledTarget : "";
            return {
              value: val,
              style: {
                bg: isTargetRow ? "EFF6FF" : "FFFFFF",
                fg: isTargetRow ? "1E40AF" : EXCEL_THEME.textDark,
                bold: isTargetRow,
                align: "center",
                textFormat: true,
              },
            };
          });

          const curIdx = rowsOut.length;
          rowsOut.push([...fixedCells, trackingLabelCell, ...mCells]);
          rowHeights[curIdx] = 22;
        });

        if (rs > 1) {
          for (let ci = 0; ci < 14; ci++) {
            merges.push({ sRow: startRow, sCol: ci, eRow: startRow + rs - 1, eCol: ci });
          }
          if (maskRowExport) {
            for (let mIdx = 0; mIdx < templateMonthHeaders.length; mIdx++) {
              const colIdx = 15 + mIdx;
              merges.push({ sRow: startRow, sCol: colIdx, eRow: startRow + rs - 1, eCol: colIdx });
            }
          }
        }
      });
    });

    // Tambahkan baris spasi + Info Note 1 & Note 2 di bawah tabel (diabaikan otomatis saat Upload)
    const spacerIdx = rowsOut.length;
    rowsOut.push([{ value: "" }]);
    rowHeights[spacerIdx] = 12;

    const noteRows = [
      "Catatan Penting Pengisian Template KPI Tracking Personal:",
      "1. Format penulisan Actual harus sesuai format penulisan Target (termasuk titik atau koma jika ada);",
      "2. Silahkan hapus kolom Bulan lainnya jika tidak diperlukan.",
      "3. Untuk KPI yang memiliki Sub KPI, isi nilai realisasi (Actual) pada masing-masing baris nama Sub KPI; baris Target Sub KPI & % Pencapaian dihitung otomatis oleh sistem.",
    ];
    noteRows.forEach((noteText, nIdx) => {
      const rI = rowsOut.length;
      rowsOut.push(
        Array.from({ length: totalColCount }, (_, ci) => ({
          value: ci === 0 ? noteText : "",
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
      rowHeights[rI] = 22;
      merges.push({ sRow: rI, sCol: 0, eRow: rI, eCol: totalColCount - 1 });
    });

    exportStyledXLSX(`Template_KPI_Tracking_Personal_${activeUser.employeeId}_${activeYear}.xlsx`, {
      sheetName: "KPI Tracking Personal",
      colWidths,
      rowHeights,
      rows: rowsOut,
      merges,
    });
  };

  const handleImport = async (file: File) => {
    try {
      const buf = await file.arrayBuffer();
      const matrix = parseXLSXMatrix(buf);
      if (matrix.length === 0) return;

      const hdrRowIdx = matrix.findIndex((r) => r.some((c) => /^no$/i.test(c.trim())) && r.some((c) => /^tracking$/i.test(c.trim())));
      if (hdrRowIdx < 0) {
        toast.error("Format kolom tidak dikenali. Gunakan Template (.xlsx) atau file hasil Download dari KPI Tracking.");
        return;
      }
      const headers = matrix[hdrRowIdx].map((h) => h.trim());
      const noIdx = headers.findIndex((h) => /^no$/i.test(h));
      const trackingColIdx = headers.findIndex((h) => /^tracking$/i.test(h));
      const totalIdx = headers.findIndex((h) => /^total$/i.test(h));
      const achIdx = headers.findIndex((h) => /^achievement$/i.test(h));
      const monthStartIdx = trackingColIdx + 1;
      const monthEndIdx =
        totalIdx > monthStartIdx
          ? totalIdx
          : achIdx > monthStartIdx
          ? achIdx
          : headers.length;
      const rawMonthCols = headers.slice(monthStartIdx, monthEndIdx).filter(Boolean);

      // Normalisasi label bulan (mendukung "Jan-2026".."Des-2026", "Mei-2026", "Agu-2026", "Okt-2026", "Jan-26".."Dec-26")
      const normalizeImportedMonthLabel = (rawLbl: string): string => {
        const clean = rawLbl.trim();
        if (MONTH_OPTIONS.includes(clean)) return clean;
        const prefix = clean.split(/[-\s/]/)[0]?.toLowerCase() ?? "";
        const mapIdEn: Record<string, string> = {
          jan: "Jan-26", januari: "Jan-26",
          feb: "Feb-26", februari: "Feb-26",
          mar: "Mar-26", maret: "Mar-26",
          apr: "Apr-26", april: "Apr-26",
          may: "May-26", mei: "May-26",
          jun: "Jun-26", juni: "Jun-26",
          jul: "Jul-26", juli: "Jul-26",
          aug: "Aug-26", agu: "Aug-26", agustus: "Aug-26",
          sep: "Sep-26", september: "Sep-26",
          oct: "Oct-26", okt: "Oct-26", oktober: "Oct-26",
          nov: "Nov-26", november: "Nov-26",
          dec: "Dec-26", des: "Dec-26", desember: "Dec-26",
        };
        if (mapIdEn[prefix]) return mapIdEn[prefix];
        return clean;
      };

      // Validasi format penulisan Actual terhadap Target (titik ribuan, koma desimal, warna, rasio, satuan %)
      const validateActualMatchesTargetFormat = (
        rawActual: string,
        rawTarget: string,
        kpiObj: KPIItem,
        subIdx: number,
      ): { ok: true; normalizedValue: string } | { ok: false; reason: string } => {
        const cleanAct = rawActual.trim();
        const cleanTgt = rawTarget.trim();
        const isColorKpi =
          kpiObj.subRows.some((sr) => sr.compute?.type === "color_band");
        if (isColorKpi) {
          const normCol = normalizeKpiColorBandValue(cleanAct);
          if (!normCol || !isKnownKpiColorBandValue(cleanAct)) {
            return {
              ok: false,
              reason: `Indikator mode Warna mengharuskan nilai Emas, Hijau, Biru, Merah, atau Hitam (nilai di-upload: "${cleanAct}").`,
            };
          }
          return { ok: true, normalizedValue: normCol };
        }

        if (kpiObj.ratioType === "news") {
          const newsErr = validateNewsRatioInput(cleanAct);
          if (newsErr || !parseNewsRatio(cleanAct)) {
            return {
              ok: false,
              reason: newsErr || `Format Actual "${cleanAct}" wajib bilangan bulat POSITIF:NEGATIF dengan penyebut > 0 sesuai Target "${cleanTgt}".`,
            };
          }
          return { ok: true, normalizedValue: cleanAct.replace(/\s+/g, "") };
        }

        const ratioScoreSub = kpiObj.subRows.find((sr) => sr.compute?.type === "ratio_score");
        const isRatioSubInput =
          ratioScoreSub?.compute?.type === "ratio_score" &&
          (subIdx === ratioScoreSub.compute.negIdx || subIdx === ratioScoreSub.compute.posIdx);
        if (!isRatioSubInput && parseKpiRatioParts(cleanTgt) !== null) {
          if (parseKpiRatioParts(cleanAct) === null) {
            return {
              ok: false,
              reason: `Format Actual "${cleanAct}" harus menggunakan format rasio angka:angka sesuai Target "${cleanTgt}".`,
            };
          }
          return { ok: true, normalizedValue: cleanAct };
        }

        const parsedNum = parseFlexibleKpiNumber(cleanAct);
        if (parsedNum === null) {
          return {
            ok: false,
            reason: `Nilai Actual "${cleanAct}" bukan format angka valid sesuai Target "${cleanTgt || kpiObj.target2026}".`,
          };
        }

        // Periksa konsistensi pemisah titik (.) dan koma (,) terhadap Target acuan
        const tgtSample = (cleanTgt || kpiObj.target2026 || "").replace(/%/g, "").trim();
        const tgtRef = tgtSample.includes("-") && parseStabilizeRange(cleanTgt)
          ? (parseStabilizeRange(cleanTgt)?.rawLo ?? tgtSample).replace(/%/g, "").trim()
          : tgtSample;
        const actBody = cleanAct.replace(/%/g, "").replace(/^[+-]/, "").trim();

        const tgtUsesIdThousandsDot =
          /\d{1,3}(?:\.\d{3})+(?:,\d+)?$/.test(tgtRef) && (!tgtRef.includes(",") || tgtRef.lastIndexOf(",") > tgtRef.lastIndexOf("."));
        const tgtUsesCommaDecimal =
          tgtRef.includes(",") && (!tgtRef.includes(".") || tgtRef.lastIndexOf(",") > tgtRef.lastIndexOf(".")) &&
          !(tgtRef.split(",").length > 2 && tgtRef.split(",").slice(1).every((p) => p.length === 3));
        const tgtUsesDotDecimal =
          tgtRef.includes(".") && !tgtUsesIdThousandsDot;

        if (tgtUsesIdThousandsDot) {
          if (actBody.includes(",") && actBody.split(",").length === 2 && actBody.split(",")[1]?.length === 3 && !actBody.includes(".")) {
            return {
              ok: false,
              reason: `Format Actual "${cleanAct}" menggunakan koma untuk ribuan, padahal Target "${cleanTgt}" menggunakan titik (.) sebagai pemisah ribuan.`,
            };
          }
          const absVal = Math.abs(parsedNum);
          if (absVal >= 1000 && !actBody.includes(".")) {
            return {
              ok: false,
              reason: `Format Actual "${cleanAct}" belum menyertakan titik (.) pemisah ribuan sesuai format Target "${cleanTgt}".`,
            };
          }
        }
        if (tgtUsesCommaDecimal && actBody.includes(".") && !actBody.includes(",")) {
          const parts = actBody.split(".");
          const looksLikeDecimalDot = !(parts[0] !== "0" && parts[0].length <= 3 && parts[1]?.length === 3);
          if (looksLikeDecimalDot) {
            return {
              ok: false,
              reason: `Format Actual "${cleanAct}" menggunakan titik (.) untuk desimal, padahal Target "${cleanTgt}" menggunakan koma (,) untuk desimal.`,
            };
          }
        }
        if (tgtUsesDotDecimal && actBody.includes(",") && !actBody.includes(".")) {
          return {
            ok: false,
            reason: `Format Actual "${cleanAct}" menggunakan koma (,) untuk desimal, padahal Target "${cleanTgt}" menggunakan titik (.) untuk desimal.`,
          };
        }

        const shouldAppendPct = kpiObj.hasKpiSub
          ? cleanTgt.endsWith("%")
          : (isPercentSatuan(kpiObj.satuan) || cleanTgt.endsWith("%"));
        const finalVal = shouldAppendPct && !cleanAct.endsWith("%") ? `${cleanAct}%` : cleanAct;
        return { ok: true, normalizedValue: finalVal };
      };

      const nextMonths: MonthEntry[] = [...months];
      const labelToMonthId: Record<string, string> = {};
      nextMonths.forEach((m) => { labelToMonthId[m.label] = m.id; });

      const targetList = isBusinessWorkspace ? businessTrackingItems : trackingKpiItems;
      const baseCells = isBusinessWorkspace ? businessCellsMap : cellsMap;
      const newCellsMap: Record<string, Record<CellKey, string>> = { ...baseCells };
      const kpiByNo = new Map(targetList.map((k) => [k.no, k]));

      // Daftarkan bulan yang diimpor (hanya tambahkan bulan baru ke tabel jika memiliki minimal 1 nilai Actual valid)
      const pendingMonthMeta: Record<string, { id: string; prefilled: Record<CellKey, string>; hasActual: boolean }> = {};
      rawMonthCols.forEach((rawM) => {
        const normLbl = normalizeImportedMonthLabel(rawM);
        if (!MONTH_OPTIONS.includes(normLbl)) return;
        if (!labelToMonthId[normLbl]) {
          const newId = normLbl.toLowerCase().replace(/[^a-z0-9]/g, "");
          const pre = getPrefilledCells(normLbl, targetList);
          pendingMonthMeta[normLbl] = { id: newId, prefilled: pre, hasActual: false };
        }
      });

      let currentKpiNo = "";
      const subRowCounter: Record<string, number> = {};
      const validationIssues: string[] = [];
      let importedValidCells = 0;

      for (let ri = hdrRowIdx + 1; ri < matrix.length; ri++) {
        const r = matrix[ri];
        if (r.every((c) => !String(c ?? "").trim())) continue;
        // Abaikan baris Section Banner, Summary bawah, dan Catatan / Petunjuk Pengisian di bawah tabel
        const firstVal = String(r[noIdx] ?? "").trim();
        const trackingLabel = String(r[trackingColIdx] ?? "").trim();
        if (
          /^catatan(\s*penting)?/i.test(firstVal) ||
          /^\d+\.\s*(format\s+penulisan\s+actual|silahkan\s+hapus\s+kolom\s+bulan|untuk\s+kpi\s+yang\s+memiliki\s+sub\s+kpi)/i.test(firstVal) ||
          /^note\b/i.test(firstVal)
        ) {
          currentKpiNo = "";
          continue;
        }
        if (/^[A-Z]\.\s+/i.test(firstVal) && !trackingLabel) continue;
        if (/^(total kpi|total bobot|total nilai)/i.test(firstVal) || /\(section [A-Z]\)/i.test(firstVal)) continue;

        if (firstVal && kpiByNo.has(firstVal)) {
          currentKpiNo = firstVal;
          subRowCounter[currentKpiNo] = 0;
        } else if (firstVal && !kpiByNo.has(firstVal)) {
          validationIssues.push(`Baris Excel #${ri + 1}: Nomor KPI "${firstVal}" tidak ditemukan pada KPI Setting yang Validated.`);
          currentKpiNo = "";
          continue;
        }
        if (!currentKpiNo) continue;
        const kpiObj = kpiByNo.get(currentKpiNo);
        if (!kpiObj) continue;

        let si = subRowCounter[currentKpiNo] ?? 0;
        if (trackingLabel) {
          const normTrackLbl = trackingLabel.trim().toLowerCase();
          const matchedSi = kpiObj.subRows.findIndex((sr) => {
            const srLow = sr.label.trim().toLowerCase();
            if (srLow === normTrackLbl) return true;
            // Toleransi label Sub KPI lama vs bernomor baru ("Biaya Listrik" <-> "1. Biaya Listrik (Kwh)")
            const stripped = srLow.replace(/^(?:target\s+)?\d+\.\s*/, "").replace(/\s*\([^)]*\)\s*$/, "").trim();
            return !srLow.startsWith("target ") && !srLow.startsWith("% ") && stripped === normTrackLbl;
          });
          if (matchedSi >= 0) si = matchedSi;
        }
        subRowCounter[currentKpiNo] = si + 1;

        const subDef = kpiObj.subRows[si];
        if (!subDef || subDef.compute) continue; // baris % Pencapaian dihitung otomatis
        const isTargetSubRow = subDef.label.trim().toLowerCase().startsWith("target");
        if (isTargetSubRow) {
          // Pada KPI Tracking (Personal maupun Business), baris Target mengikuti KPI Setting Validated
          continue;
        }
        if (readOnlyPersonalSectionA && (kpiObj.section || "A").toUpperCase() === "A") continue; // Section A hanya di-track oleh Direktur Operasional RSUP Group

        rawMonthCols.forEach((rawM, li) => {
          const normLbl = normalizeImportedMonthLabel(rawM);
          if (!MONTH_OPTIONS.includes(normLbl)) {
            const rawCellCheck = String(r[monthStartIdx + li] ?? "").trim();
            if (rawCellCheck) {
              validationIssues.push(`Kolom Bulan "${rawM}" tidak dikenali (gunakan format Jan-${getActiveAppraisalYear()} s/d Des-${getActiveAppraisalYear()}).`);
            }
            return;
          }
          const mId = labelToMonthId[normLbl] ?? pendingMonthMeta[normLbl]?.id;
          if (!mId) return;
          if (isMonthBlockedForKpiSubRow(kpiObj, si, normLbl)) return;
          const cellVal = String(r[monthStartIdx + li] ?? "").trim();
          if (
            !cellVal ||
            cellVal === "—" ||
            cellVal === "-" ||
            /^(?:0\s*·\s*)?inactive$/i.test(cellVal) ||
            /^confidential$/i.test(cellVal) ||
            /^achievement\s+kpi\s+group/i.test(cellVal)
          ) {
            return;
          }

          const existingMonth = months.find((month) => month.label === normLbl);
          if (existingMonth && !editableMonthIds.has(existingMonth.id)) {
            const prevStoredVal = String(baseCells[existingMonth.id]?.[ck(currentKpiNo, si)] ?? "").trim();
            if (prevStoredVal === cellVal) {
              // Sel pada bulan yang sudah disubmit tidak berubah dari file Download -> abaikan tanpa error
              return;
            }
            validationIssues.push(
              `KPI #${kpiObj.no} (${kpiObj.kpi.split("\n")[0]}) [${normLbl}]: Bulan ini sudah diajukan atau disetujui dan tidak dapat ditimpa melalui upload.`,
            );
            return;
          }

          const expectedTarget =
            (kpiObj.hasKpiSub ? resolveKpiSubRowMonthTarget(kpiObj, si + 1, normLbl) : "") ||
            resolveKpiSubRowMonthTarget(kpiObj, si, normLbl) ||
            resolveKpiMonthTarget(kpiObj, normLbl) ||
            kpiObj.target2026 ||
            "";
          const fmtRes = validateActualMatchesTargetFormat(cellVal, expectedTarget, kpiObj, si);
          if (!fmtRes.ok) {
            validationIssues.push(
              `KPI #${kpiObj.no} (${kpiObj.kpi.split("\n")[0]}) [${normLbl} — ${subDef.label}]: ${fmtRes.reason}`,
            );
            return;
          }

          if (pendingMonthMeta[normLbl]) {
            pendingMonthMeta[normLbl].hasActual = true;
            if (!newCellsMap[mId]) {
              newCellsMap[mId] = { ...pendingMonthMeta[normLbl].prefilled };
            }
          }
          if (!newCellsMap[mId]) newCellsMap[mId] = {} as Record<CellKey, string>;
          newCellsMap[mId] = applyCellUpdateWithNewsParts(newCellsMap[mId], ck(currentKpiNo, si), fmtRes.normalizedValue, targetList);
          importedValidCells += 1;
        });
      }

      Object.entries(pendingMonthMeta).forEach(([normLbl, meta]) => {
        if (meta.hasActual && !labelToMonthId[normLbl]) {
          nextMonths.push({ id: meta.id, label: normLbl, cells: newCellsMap[meta.id] ?? meta.prefilled });
          labelToMonthId[normLbl] = meta.id;
        }
      });
      // Urutkan bulan sesuai urutan kronologis Jan..Dec
      nextMonths.sort((a, b) => MONTH_OPTIONS.indexOf(a.label) - MONTH_OPTIONS.indexOf(b.label));

      hasUserMutatedTrackingRef.current = true;
      setMonths(nextMonths);
      if (isBusinessWorkspace) {
        setBusinessCellsMap(newCellsMap);
        persistBusinessCells(newCellsMap);
      } else {
        setCellsMap(newCellsMap);
      }

      if (validationIssues.length > 0) {
        const uniqueIssues = Array.from(new Set(validationIssues));
        setUploadValidationReport({
          fileName: file.name,
          importedCount: importedValidCells,
          issues: uniqueIssues,
        });
        toast.warning(
          `Upload selesai dengan ${uniqueIssues.length} catatan validasi format (${importedValidCells} sel valid tersimpan). Periksa detail notifikasi di atas tabel.`,
        );
      } else if (importedValidCells > 0) {
        setUploadValidationReport(null);
        toast.success(`${importedValidCells} nilai Actual KPI Tracking berhasil di-upload dan disimpan.`);
      } else {
        setUploadValidationReport({
          fileName: file.name,
          importedCount: 0,
          issues: ["Tidak ditemukan nilai Actual yang terisi pada file Excel yang di-upload."],
        });
        toast.warning("Tidak ditemukan nilai Actual yang terisi pada file Excel.");
      }
    } catch {
      toast.error("Gagal membaca file Excel KPI Tracking.");
    }
  };

  const [showEvidenceWarn, setShowEvidenceWarn] = useState(false);
  const [uploadValidationReport, setUploadValidationReport] = useState<{
    fileName: string;
    importedCount: number;
    issues: string[];
  } | null>(null);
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

  React.useEffect(() => {
    return () => {
      if (isTableFullscreenRef.current) {
        dispatchTableFullscreen(false);
      }
    };
  }, []);

  const [businessCellsMap, setBusinessCellsMap] = useState<Record<string, Record<CellKey, string>>>(() => {
    return loadBusinessKpiTrackingSnapshot<MonthEntry>(businessScopeKey).cellsMap;
  });
  const persistBusinessCells = (
    next: Record<string, Record<CellKey, string>>,
    monthsOverride?: MonthEntry[],
  ) => {
    const effectiveMonths = monthsOverride ?? months;
    persistDecimalAchievementSnapshot({
      scopeKey: businessScopeKey,
      kpiItems: businessTrackingItems,
      cellsMap: next,
      months: effectiveMonths,
      submittedContext: resolveBusinessKpiSubmittedContext(businessSettingScopeKey, businessScopeKey, effectiveMonths),
      actorId: actorUser.employeeId,
    });
    saveBusinessKpiTrackingSnapshot({
      trackingScopeKey: businessScopeKey,
      months: effectiveMonths,
      cellsMap: next,
      actorId: actorUser.employeeId,
      actorLabel: effectiveActorLabel,
      monthlyNotes: loadMonthlyNotes(),
      comments: loadAllKPIComments(),
    });
  };
  const updateBusinessCell = (monthId: string, key: CellKey, val: string) => {
    hasUserMutatedTrackingRef.current = true;
    setBusinessCellsMap((prev) => {
      const next = {
        ...prev,
        [monthId]: applyCellUpdateWithNewsParts(prev[monthId] ?? {}, key, val, businessTrackingItems),
      };
      persistBusinessCells(next);
      return next;
    });
  };

  // Sinkronkan Target & bersihkan sel bulan Inactive (diblok) pada Business KPI Tracking (KPI Group / KPI Unit)
  React.useEffect(() => {
    if (months.length === 0 || businessTrackingItems.length === 0) return;
    setBusinessCellsMap((prev) => {
      let changed = false;
      const next: Record<string, Record<CellKey, string>> = { ...prev };
      for (const m of months) {
        const prefilled = getPrefilledCells(m.label, businessTrackingItems);
        const curMonthCells = { ...(next[m.id] ?? {}) };
        let monthChanged = false;
        for (const kpi of businessTrackingItems) {
          if (isMonthBlockedForKpi(kpi, m.label)) {
            kpi.subRows.forEach((sub, si) => {
              if (!sub.compute && curMonthCells[ck(kpi.no, si)]) {
                curMonthCells[ck(kpi.no, si)] = "";
                monthChanged = true;
              }
            });
          }
        }
        for (const [cellK, targetVal] of Object.entries(prefilled)) {
          if (targetVal !== "" && curMonthCells[cellK] !== targetVal) {
            curMonthCells[cellK] = targetVal;
            monthChanged = true;
          }
        }
        if (monthChanged) {
          next[m.id] = curMonthCells;
          changed = true;
        }
      }
      return changed ? next : prev;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [months.map((m) => m.id).join("|"), JSON.stringify(businessTrackingItems.map((k) => ({ no: k.no, mt: k.monthlyTargets, smt: k.subRowMonthlyTargets, t: k.target2026, tp: k.trackingPeriod, pb: k.periodicTargetBlock, bm: k.blockedMonths })))]);

  const kpiMonthStatuses = isBusinessWorkspace
    ? getBusinessKpiMonthStatuses(businessSettingScopeKey, months)
    : getKpiMonthStatuses(activeUser.employeeId);
  const activeSubmittedContext = isBusinessWorkspace
    ? resolveBusinessKpiSubmittedContext(businessSettingScopeKey, businessScopeKey, months)
    : resolvePersonalKpiSubmittedContext(activeUser.employeeId);
  const validatedMonthLabels = new Set(
    kpiMonthStatuses.filter((m) => m.state === "validated").map((m) => m.label),
  );

  const [highlightRca, setHighlightRca] = useState(false);
  // Bulan yang akan diajukan pada Submit KPI Tracking (belum tervalidasi)
  const submitMonthLabels = months.filter((m) => !validatedMonthLabels.has(m.label)).map((m) => m.label);
  // Bulan yang boleh diupload Evidence: belum diajukan atau sedang Revisi (termasuk bulan tracking baru)
  const monthStateByLabel = new Map(kpiMonthStatuses.map((m) => [m.label, m.state] as const));
  // Older workflow records may lack per-month submission metadata: fail closed.
  const hasKnownSubmittedMonths = kpiMonthStatuses.some((m) => m.state !== "not_submitted");
  const editableMonthIds = new Set(
    months.filter((m) => {
      const state = monthStateByLabel.get(m.label) ?? "not_submitted";
      return state === "revision" || (state === "not_submitted" && (!submitted || hasKnownSubmittedMonths));
    }).map((m) => m.id),
  );
  const evidenceUploadMonths = months
    .map((m) => m.label)
    .filter((label) => {
      const st = monthStateByLabel.get(label) ?? "not_submitted";
      return st === "not_submitted" || st === "revision" || (!submitted && st !== "validated");
    });
  // Tag RCA merah (pencapaian < 100% tetapi belum add RCA) pada bulan yang akan diajukan
  const missingRcaTags = (() => {
    const out: Array<{ kpiNo: string; monthId: string; monthLabel: string; kpiName: string }> = [];
    const activeTrackingMap = isBusinessWorkspace ? businessCellsMap : cellsMap;
    for (const m of months) {
      if (validatedMonthLabels.has(m.label)) continue;
      for (const kpi of (isBusinessWorkspace ? businessTrackingItems : trackingKpiItems)) {
        if (suppressPersonalSectionARca && (kpi.section || "A").toUpperCase() === "A") continue;
        if (isMonthBlockedForKpi(kpi, m.label)) continue;
        kpi.subRows.forEach((sub, si) => {
          if (!sub.compute || sub.compute.type === "avg") return;
          const getRaw = (idx: number) => {
            const storedVal = activeTrackingMap[m.id]?.[ck(kpi.no, idx)] ?? "";
            const sRow = kpi.subRows[idx];
            if (sRow && !sRow.compute && sRow.label.toLowerCase().startsWith("target") && !storedVal) {
              return resolveKpiMonthTarget(kpi, m.label);
            }
            return storedVal;
          };
          const n = parseNum(computeCell(kpi.subRows, getRaw, si, kpi.polaritas, false, kpi.baseline2025));
          void n;
          if (!doesKpiSubRowRequireRca(kpi, si, getRaw)) return;
          const subMeta = getKpiSubItemMeta(kpi, si, m.id);
          const inlineEntry = rcaMap[subMeta.rcaKey] ?? (!subMeta.isMultiItem ? rcaMap[subMeta.legacyRcaKey] : undefined);
          const status: RCAStatus = inlineEntry
            ? inlineEntryToStatus(inlineEntry)
            : storedRCAStatus[subMeta.rcaKey] ??
              (!subMeta.isMultiItem ? storedRCAStatus[subMeta.legacyRcaKey] : undefined) ??
              storedRCAStatus[`${subMeta.itemKpiName}__${displayMonth(m.label)}`] ??
              storedRCAStatus[`${subMeta.itemKpiName}__${toIdShortPeriode(m.label)}`] ??
              (!subMeta.isMultiItem ? storedRCAStatus[`${kpi.kpi.split("\n")[0]}__${displayMonth(m.label)}`] : undefined) ??
              (!subMeta.isMultiItem ? storedRCAStatus[`${kpi.kpi.split("\n")[0]}__${toIdShortPeriode(m.label)}`] : undefined) ??
              "none";
          if (status === "none") {
            out.push({ kpiNo: kpi.no, monthId: m.id, monthLabel: m.label, kpiName: subMeta.itemKpiName });
          }
        });
      }
    }
    return out;
  })();

  // Poin 6 & 7: Validasi wajib sudah ada aksi pengisian bulan KPI DAN upload evidence wajib untuk SEMUA bulan
  const kpiSubmitValidation = (() => {
    const reasons: string[] = [];
    const pendingMonths = months.filter((m) => !validatedMonthLabels.has(m.label));
    if (months.length === 0) {
      reasons.push("Belum ada bulan KPI Tracking yang ditambahkan (+ Add Month).");
    } else if (pendingMonths.length === 0) {
      reasons.push("Semua bulan sudah tervalidasi. Tambahkan bulan berikutnya (+ Add Month) untuk diajukan.");
    } else {
      let hasAnyActualInput = false;
      const incompleteMonths: string[] = [];
      const invalidNewsRatioReasons: string[] = [];
      for (const m of pendingMonths) {
        const mCells = cellsMap[m.id] ?? m.cells ?? {};
        let monthHasEmpty = false;
        let monthHasActiveKpi = false;
        const targetList = isBusinessWorkspace ? businessTrackingItems : trackingKpiItems;
        const activeMap = isBusinessWorkspace ? (businessCellsMap[m.id] ?? {}) : mCells;
        for (const kpi of targetList) {
          if (readOnlyPersonalSectionA && (kpi.section || "A").toUpperCase() === "A") continue;
          if (isMonthBlockedForKpi(kpi, m.label)) continue;
          monthHasActiveKpi = true;
          for (let si = 0; si < kpi.subRows.length; si++) {
            const sub = kpi.subRows[si];
            if (sub.compute) continue;
            if (sub.label.toLowerCase().startsWith("target")) continue;
            const v = String(activeMap[ck(kpi.no, si)] ?? "").trim();
            if (v.length > 0 && v !== "—") {
              hasAnyActualInput = true;
              if (kpi.ratioType === "news") {
                const rErr = validateNewsRatioInput(v);
                if (rErr) invalidNewsRatioReasons.push(`${m.label} KPI #${kpi.no}: ${rErr}`);
              }
            } else {
              monthHasEmpty = true;
            }
          }
        }
        if (targetList.length > 0 && !monthHasActiveKpi) {
          hasAnyActualInput = true;
        }
        if (monthHasEmpty) {
          incompleteMonths.push(m.label);
        }
      }
      if (!hasAnyActualInput) {
        reasons.push("Belum ada nilai aktual KPI yang diisi.");
      } else if (incompleteMonths.length > 0) {
        reasons.push(`Nilai aktual belum lengkap pada bulan: ${incompleteMonths.join(", ")}.`);
      }
      if (invalidNewsRatioReasons.length > 0) {
        reasons.push(`Format Rasio Berita tidak valid: ${invalidNewsRatioReasons.join("; ")}`);
      }

      if (missingRcaTags.length > 0) {
        const byMonth = Array.from(new Set(missingRcaTags.map((t) => t.monthLabel)));
        reasons.push(
          `Masih ada ${missingRcaTags.length} tag RCA merah (belum add RCA) pada bulan ${byMonth.join(", ")}. Lengkapi RCA hingga tag berwarna kuning.`,
        );
      }

      const monthsWithoutEvidence = pendingMonths
        .map((m) => m.label)
        .filter((mLabel) => !evidenceFiles.some((f) => f.month === mLabel));
      if (monthsWithoutEvidence.length > 0) {
        reasons.push(`Evidence Documents wajib diupload untuk bulan: ${monthsWithoutEvidence.join(", ")}.`);
      }
    }
    return {
      canSubmit: reasons.length === 0,
      reasons,
    };
  })();

  const handleSubmitClick = () => {
    if (!kpiSubmitValidation.canSubmit) {
      setShowEvidenceWarn(true);
      if (missingRcaTags.length > 0) {
        // Otomatis highlight tag RCA yang masih merah lembut (belum add RCA)
        setHighlightRca(true);
        if (view !== "input") setView("input");
        window.setTimeout(() => {
          document.querySelector('[data-rca-missing="true"]')?.scrollIntoView({ behavior: "smooth", block: "center" });
        }, 80);
        window.setTimeout(() => setHighlightRca(false), 6000);
      }
      return;
    }
    setShowEvidenceWarn(false);
    setShowConfirm(true);
  };

  const handleConfirm = () => {
    setShowConfirm(false);
    setShowSuccess(true);
  };

  const handleSuccessClose = () => {
    setShowSuccess(false);
    setSubmitted(true);
    const _d = new Date();
    const dateStr = `${String(_d.getDate()).padStart(2, "0")}/${String(_d.getMonth() + 1).padStart(2, "0")}/${_d.getFullYear()}`;
    setSubmittedDate(dateStr);
    const activeMapForSubmit = isBusinessWorkspace ? businessCellsMap : cellsMap;
    const submittedSnapPatch: Record<string, Record<string, string>> = {};
    for (const m of months) {
      if (submitMonthLabels.includes(m.label)) {
        submittedSnapPatch[m.label] = { ...(m.cells ?? {}), ...(activeMapForSubmit[m.id] ?? {}) };
      }
    }
    if (isBusinessWorkspace) {
      persistBusinessCells(businessCellsMap, months);
      submitKpiBusinessWorkflow({
        phase: "measurement",
        scopeType: effectiveBizScopeType,
        scopeName: effectiveBizScopeName,
        ownerUser: activeUser,
        actorUser,
        actorLabel: effectiveActorLabel,
        submittedMonths: submitMonthLabels,
        submittedCellsByMonth: submittedSnapPatch,
      });
      const rcaSubmitted = submitRCAsForMonths(effectiveDataOwnerKey, submitMonthLabels);
      setStoredRCAStatus(buildStoredRCAStatusMap(loadRCASubmissions(effectiveDataOwnerKey)));
      toast.success(
        `KPI Business Tracking (${effectiveBizScopeName}) bulan ${submitMonthLabels.join(", ")}${rcaSubmitted ? ` & ${rcaSubmitted} RCA` : ""} berhasil dikirim ke ${effectiveBizScopeType === "group" ? "HR ICF Validator" : "Checker KPI Business"}.`,
      );
    } else {
      // KPI Tracking & RCA bulan yang diajukan dikirim bersamaan ke approver (Checker → AP1 → AP2 → Validator)
      submitWorkflowModule("KPI", "measurement", dateStr, activeUser.employeeId, submitMonthLabels, {
        submittedCellsByMonth: submittedSnapPatch,
      });
      const rcaSubmitted = submitRCAsForMonths(activeUser.employeeId, submitMonthLabels);
      setStoredRCAStatus(buildStoredRCAStatusMap(loadRCASubmissions(activeUser.employeeId)));
      toast.success(
        `KPI Tracking ${submitMonthLabels.join(", ")}${rcaSubmitted ? ` & ${rcaSubmitted} RCA` : ""} berhasil dikirim ke approver.`,
      );
    }
    setView("preview");
  };

  const handlePullCascadingFromUnits = () => {
    if (months.length === 0) {
      toast.error("Tambahkan bulan tracking terlebih dahulu.");
      return;
    }
    const next: Record<string, Record<CellKey, string>> = { ...businessCellsMap };
    let pulledCount = 0;
    for (const m of months) {
      const curM = { ...(next[m.id] ?? {}) };
      for (const kpi of businessTrackingItems) {
        const kpiTitleNorm = kpi.kpi.split("\n")[0].trim().toLowerCase();
        let sumActual = 0;
        let foundUnitVal = false;
        const unitRawInputs: string[] = [];
        for (const uName of groupUnits) {
          const uSnap = loadBusinessKpiTrackingSnapshot<MonthEntry>(`unit:${uName}`);
          const uMonth = uSnap.months.find((um) => um.label === m.label);
          if (!uMonth) continue;
          const rawUnitSet = (() => {
            try {
              const raw = safeGetLocalRaw("pa_kpi_business_by_scope_v1");
              const map = raw ? (JSON.parse(raw) as Record<string, Array<Record<string, unknown>>>) : {};
              return map[`unit-${uName}`] ?? [];
            } catch {
              return [];
            }
          })();
          const uItems = mapStoredSettingRowsToTrackingItems(rawUnitSet);
          const matchedUnitKpi = uItems.find(
            (uk) => uk.kpi.split("\n")[0].trim().toLowerCase() === kpiTitleNorm,
          );
          if (!matchedUnitKpi) continue;
          const uCells = uSnap.cellsMap[uMonth.id] ?? uMonth.cells ?? {};
          const actIdx = matchedUnitKpi.subRows.findIndex((s) => !s.compute && !s.label.toLowerCase().startsWith("target"));
          if (actIdx >= 0) {
            const rawVal = uCells[ck(matchedUnitKpi.no, actIdx)] ?? "";
            const num = parseFlexibleKpiNumber(rawVal);
            if (num !== null) {
              sumActual += num;
              foundUnitVal = true;
              if (rawVal) unitRawInputs.push(rawVal);
            }
          }
        }
        if (foundUnitVal) {
          const grpActIdx = kpi.subRows.findIndex((s) => !s.compute && !s.label.toLowerCase().startsWith("target"));
          if (grpActIdx >= 0) {
            curM[ck(kpi.no, grpActIdx)] = formatComputedKpiNumber(
              sumActual,
              unitRawInputs.length > 0 ? unitRawInputs : [kpi.target2026],
              { forcePercent: isPercentSatuan(kpi.satuan) },
            );
            pulledCount++;
          }
        }
      }
      next[m.id] = curM;
    }
    if (pulledCount === 0) {
      toast.info(`Belum ada nilai aktual indikator sejenis yang terisi pada Unit Usaha di ${groupName}.`);
      return;
    }
    setBusinessCellsMap(next);
    persistBusinessCells(next);
    toast.success(`Berhasil menarik ${pulledCount} nilai cascading aktual dari Unit Usaha (${groupName}).`);
  };

  return (
    <div className="w-full flex flex-col gap-6">
      {delegationAccess && (
        <DelegatedWorkspaceBanner
          delegator={activeUser}
          actorName={actorName || actorUser.name}
          access={delegationAccess}
          moduleLabel={workspaceLabel || "KPI Tracking"}
        />
      )}
      {!hideHeader && !isHeaderCollapsed && (
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
          <div className="flex items-center gap-3 mb-1">
            <h1 className="text-[28px] font-bold text-[#1A284F]">KPI Tracking</h1>
            {!submitted && !isViewOnly && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold uppercase tracking-widest bg-blue-50 border border-blue-300 text-blue-600">
                <span className="w-1.5 h-1.5 rounded-full bg-blue-400 animate-pulse" />
                Draft Mode
              </span>
            )}
          </div>
            <div className="flex flex-wrap items-center gap-2">
              <p className="text-gray-500 text-sm">2026 Performance Appraisal</p>
              {isGmMode && (
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200">
                  Role GM ({activeUser.company}) — 2 Tab: KPI (Unit) &amp; KPI (Personal)
                </span>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Notifikasi Hasil Validasi Upload Template KPI Tracking */}
      {uploadValidationReport && (
        <div className="flex items-start gap-3 px-4 py-3.5 rounded-xl border border-amber-300 bg-amber-50/95 shadow-xs">
          <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <p className="text-sm font-bold text-amber-900">
                Notifikasi Validasi Upload KPI Tracking — {uploadValidationReport.fileName}
              </p>
              <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-white border border-amber-200 text-amber-800">
                {uploadValidationReport.importedCount} sel valid tersimpan · {uploadValidationReport.issues.length} perlu diperbaiki
              </span>
            </div>
            <p className="text-xs text-amber-800 mt-1">
              Sel berikut dilewati karena format penulisan <strong>Actual</strong> belum sesuai dengan format <strong>Target</strong> (termasuk pemisah titik <code>.</code> atau koma <code>,</code>):
            </p>
            <ul className="mt-2 list-disc pl-4 space-y-1 text-xs text-amber-900 max-h-44 overflow-y-auto">
              {uploadValidationReport.issues.map((msg, idx) => (
                <li key={idx}>{msg}</li>
              ))}
            </ul>
          </div>
          <button
            type="button"
            onClick={() => setUploadValidationReport(null)}
            className="text-amber-700 hover:text-amber-950 p-1 rounded-lg hover:bg-amber-100 transition-colors shrink-0"
            title="Tutup notifikasi"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {isBusinessWorkspace ? (
        (() => {
          const rec = loadKpiBusinessStatus("measurement", businessSettingScopeKey);
          const effStage = resolveEffectiveKpiBusinessStage(
            effectiveBizScopeType,
            effectiveBizScopeName,
            rec,
          );
          const unitChain =
            effectiveBizScopeType === "unit"
              ? resolveKpiUnitApproverChain(effectiveBizScopeName, rec)
              : undefined;
          const isValDone = effStage === "validated";
          const isCheckedDone =
            effectiveBizScopeType === "unit" &&
            effStage !== "pending_checker" &&
            effStage !== "revision" &&
            effStage !== "unsubmitted";
          const isHrValStepDone =
            effectiveBizScopeType === "unit" &&
            (Boolean(rec.hrValidated || rec.validatedBy) || isValDone);
          const isAp1Done =
            effectiveBizScopeType === "unit" &&
            (Boolean(rec.ap1Approved || rec.ap2Approved || rec.directorApproved) ||
              effStage === "pending_ap2" ||
              effStage === "validated");
          const isAp2Done =
            effectiveBizScopeType === "unit" &&
            (Boolean(rec.ap2Approved || rec.directorApproved) ||
              effStage === "validated");
          const steps =
            effectiveBizScopeType === "group"
              ? [
                  { label: "Submitted", done: Boolean(rec.submitted || isValDone), active: false, sub: rec.submittedBy },
                  {
                    label: "HR ICF (Validate)",
                    done: isValDone,
                    active: effStage === "pending_validator",
                    sub: rec.validatedBy,
                  },
                ]
              : unitChain?.sameAp1Ap2 || (unitChain && (!unitChain.hasAp1 || !unitChain.hasAp2))
              ? [
                  { label: "Submitted", done: Boolean(rec.submitted || isValDone), active: false, sub: rec.submittedBy },
                  {
                    label: "Approval Check KPI Unit",
                    done: isCheckedDone,
                    active: effStage === "pending_checker",
                    sub: rec.checkedBy,
                  },
                  {
                    label: "HR ICF (Validate)",
                    done: isHrValStepDone,
                    active: effStage === "pending_validator",
                    sub: rec.validatedBy,
                  },
                  {
                    label: "Approver (AP1/AP2)",
                    done: isAp2Done || isAp1Done,
                    active: effStage === "pending_ap1" || effStage === "pending_ap2",
                    sub: rec.ap1ApprovedBy || rec.ap2ApprovedBy || unitChain?.ap1User?.name || unitChain?.ap2User?.name,
                  },
                ]
              : [
                  { label: "Submitted", done: Boolean(rec.submitted || isValDone), active: false, sub: rec.submittedBy },
                  {
                    label: "Approval Check KPI Unit",
                    done: isCheckedDone,
                    active: effStage === "pending_checker",
                    sub: rec.checkedBy,
                  },
                  {
                    label: "HR ICF (Validate)",
                    done: isHrValStepDone,
                    active: effStage === "pending_validator",
                    sub: rec.validatedBy,
                  },
                  {
                    label: "Approver 1 (AP1)",
                    done: isAp1Done,
                    active: effStage === "pending_ap1",
                    sub: rec.ap1ApprovedBy || unitChain?.ap1User?.name,
                  },
                  {
                    label: "Approver 2 (AP2)",
                    done: isAp2Done,
                    active: effStage === "pending_ap2",
                    sub: rec.ap2ApprovedBy || unitChain?.ap2User?.name,
                  },
                ];
          return (
            <div className="space-y-2">
              {!isHeaderCollapsed && (
                <div className="bg-white border border-gray-200 rounded-xl px-4 py-3 flex items-center justify-between gap-2 flex-wrap shadow-2xs">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-gray-400 mr-1">
                      Status Approval ({effectiveBizScopeType === "group" ? `KPI Group — ${effectiveBizScopeName}` : `KPI Unit — ${effectiveBizScopeName}`}):
                    </span>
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
                          {st.done ? (
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                          ) : (
                            <span className={`w-2 h-2 rounded-full ${st.active ? "bg-amber-500 animate-pulse" : "bg-gray-300"}`} />
                          )}
                          <span>{st.label}</span>
                          {(st.done || st.active) && st.sub && (
                            <span className="text-[10px] opacity-80">({st.sub})</span>
                          )}
                        </span>
                      </React.Fragment>
                    ))}
                    {!rec.submitted && !isValDone && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-slate-100 text-slate-600 border border-slate-200 ml-1">
                        Belum Submit
                      </span>
                    )}
                  </div>
                </div>
              )}
              {rec.stage === "revision" && (
                <div className="rounded-lg border border-orange-200 bg-orange-50/75 px-3.5 py-2.5 space-y-1">
                  <p className="text-[11px] font-bold text-orange-800">
                    Catatan / Riwayat Revisi {rec.revisionRole || "Approver"}
                  </p>
                  <div className="bg-white border border-orange-100 rounded px-2.5 py-1.5 text-[11px] flex items-start justify-between gap-2">
                    <div>
                      <span className="font-semibold text-gray-800">
                        {rec.revisionRole || "Approver"}
                        {rec.revisionBy ? ` (${rec.revisionBy})` : ""}:{" "}
                      </span>
                      <span className="text-gray-700">
                        {rec.revisionNote || "Silakan perbaiki dan submit ulang KPI Business Tracking."}
                      </span>
                    </div>
                    {rec.revisionDate && (
                      <span className="text-[10px] text-gray-400 shrink-0">{rec.revisionDate}</span>
                    )}
                  </div>
                </div>
              )}
            </div>
          );
        })()
      ) : (
        !isHeaderCollapsed && (
          <ModuleApprovalStatusBar
            module="KPI"
            phase="measurement"
            submittedOverride={submitted}
            submittedDateOverride={submittedDate}
            employeeId={activeUser.employeeId}
          />
        )
      )}
      {!isHeaderCollapsed && <KpiMonthStatusStrip statuses={kpiMonthStatuses} />}

      {/* Gate Banner: KPI Setting belum Validated */}
      {!isCurrentTabValidated && (
        <div className="flex items-start gap-3 flex-wrap px-4 py-3.5 rounded-xl border border-amber-300 bg-amber-50">
          <Lock className="w-5 h-5 shrink-0 text-amber-600 mt-0.5" />
          <div className="flex-1">
            <p className="text-sm font-bold text-amber-900">
              KPI Tracking Terkunci — KPI Setting Belum Berstatus Validated
            </p>
            <p className="text-xs text-amber-800 mt-0.5 leading-relaxed">
              Anda belum dapat melakukan tindakan atau mengisi KPI Tracking karena pengajuan{" "}
              <strong>
                {isBusinessWorkspace
                  ? effectiveBizScopeType === "group"
                    ? `KPI (Group) — ${effectiveBizScopeName} Setting`
                    : `KPI (Unit) — ${effectiveBizScopeName} Setting`
                  : "KPI Setting"}
              </strong>{" "}
              belum berstatus <strong>Validated</strong>
              {!isBusinessWorkspace ? <> (status saat ini: <span className="font-bold underline">{kpiSettingGate.statusText}</span>)</> : null}. Sesuai aturan referensi PA, tabel KPI Tracking akan otomatis terisi setelah KPI Setting berstatus Validated.
            </p>
          </div>
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-800 border border-amber-300 shrink-0">
            <Lock className="w-3.5 h-3.5" /> Terkunci
          </span>
        </div>
      )}

      {/* Deadline lock banners (berdasarkan Date Lock Per Month / End Date di /hr/modules) */}
      {isCurrentTabValidated && isLockedByDeadline && !openLockRequested && (
        <div className="flex items-start gap-3 flex-wrap px-4 py-3 rounded-xl border border-red-200 bg-red-50">
          <Lock className="w-4 h-4 shrink-0 text-red-600 mt-0.5" />
          <div className="flex-1">
            <p className="text-sm font-semibold text-red-700">
              {kpiModuleScheduleEval.moduleInactive
                ? "KPI Tracking Terkunci (Modul Belum Aktif)"
                : kpiModuleScheduleEval.beforeStartDate
                ? "KPI Tracking Terkunci (Jadwal Belum Dimulai)"
                : "KPI Tracking Terkunci (Batas Waktu / Date Lock Terlewat)"}
            </p>
            <p className="text-xs text-red-600 mt-0.5">
              {kpiModuleScheduleEval.lockBannerMessage ? (
                <>{kpiModuleScheduleEval.lockBannerMessage} </>
              ) : (
                <>
                  Batas waktu pengisian KPI Tracking
                  {kpiMeasurementModuleInfo?.dateLockPerMonth ? (
                    <> (Date Lock Per Month: <span className="font-bold">tanggal {kpiMeasurementModuleInfo.dateLockPerMonth}</span>)</>
                  ) : null}
                  {kpiMeasurementModuleInfo?.backlogEndDate ? (
                    <> · Batas Submit Bulan Tertinggal: <span className="font-bold">{kpiMeasurementModuleInfo.backlogEndDate}</span></>
                  ) : null}{" "}
                  telah terlewat.{" "}
                </>
              )}
              {!kpiModuleScheduleEval.moduleInactive && !kpiModuleScheduleEval.beforeStartDate && (
                <>Silakan ajukan <strong>Request Open Lock</strong> ke <strong>HR ICF</strong> untuk membuka pengisian dan submit data.</>
              )}
            </p>
          </div>
          {!kpiModuleScheduleEval.moduleInactive && !kpiModuleScheduleEval.beforeStartDate && (
            <button
              onClick={() => setShowOpenLockModal(true)}
              className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold bg-red-600 text-white hover:bg-red-700 transition-colors shrink-0"
            >
              <LockOpen className="w-4 h-4" />
              Request Open Lock
            </button>
          )}
        </div>
      )}

      {isLockedByDeadline && openLockRequested && !openLockApproved && (
        <div className="flex items-center gap-3 flex-wrap px-4 py-3 rounded-xl border border-orange-200 bg-orange-50">
          <Lock className="w-4 h-4 shrink-0 text-orange-600" />
          <span className="text-sm font-medium text-orange-700 flex-1">
            Request Open Lock sedang menunggu persetujuan HR ICF.
          </span>
          <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-amber-50 border border-amber-300 text-amber-700">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
            Menunggu Persetujuan
          </span>
        </div>
      )}

      {isLockedByDeadline && !openLockRequested && !openLockApproved && openLockRejected && (
        <div className="flex items-start gap-3 px-4 py-3 rounded-xl border border-red-200 bg-red-50">
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-red-600" />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-red-700">
              Request Open Lock ditolak oleh Admin HR.
            </p>
            {openLockNote && (
              <p className="text-xs text-red-600 mt-1">
                <span className="font-semibold">Catatan untuk Karyawan:</span> {openLockNote}
              </p>
            )}
          </div>
        </div>
      )}

      {showEvidenceWarn ? (
        <div className="flex items-start gap-3 px-4 py-3 rounded-xl border border-amber-300 bg-amber-50">
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-amber-800">Syarat Submit KPI Tracking belum terpenuhi:</p>
            <ul className="list-disc pl-4 text-xs text-amber-700 mt-1 space-y-0.5">
              {kpiSubmitValidation.reasons.map((r, idx) => (
                <li key={idx}>{r}</li>
              ))}
            </ul>
          </div>
          <button type="button" onClick={() => setShowEvidenceWarn(false)} className="shrink-0 text-amber-500 hover:text-amber-700 transition-colors">
            <X className="w-4 h-4" />
          </button>
        </div>
      ) : isDeadlinePassed && openLockApproved && !submitted && (
        <div className="flex items-start gap-3 px-4 py-3 rounded-xl border border-green-200 bg-green-50">
          <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-green-600" />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-green-700">
              Akses telah dibuka oleh HR ICF. Anda dapat melengkapi dan submit KPI Tracking{openLockApprovedUntil ? ` s/d ${normalizeDateDDMMYYYY(openLockApprovedUntil)}` : ""}
            </p>
            {openLockNote && (
              <p className="text-xs text-green-700 mt-1">
                <span className="font-semibold">Catatan untuk Karyawan:</span> {openLockNote}
              </p>
            )}
          </div>
        </div>
      )}

      {/* Edit request approved banner */}
      {editRequestApproved && (
        <div className="flex items-center gap-3 flex-wrap px-4 py-3 rounded-xl border border-blue-200 bg-blue-50">
          <CheckCircle2 className="w-4 h-4 shrink-0 text-blue-600" />
          <span className="text-sm font-medium text-blue-700 flex-1">
            Akses edit diberikan. Hanya sel KPI dan bulan yang dipilih dalam request yang dapat diubah.
          </span>
          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                completeKpiTrackingEditSession(activeUser.employeeId);
                setActiveEditRequest(undefined);
              }}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold border border-blue-300 text-blue-700 hover:bg-blue-100 transition-colors"
            >
              Batal Edit
            </button>
            <button
              onClick={() => {
                const _d = new Date();
                const dateStr = `${String(_d.getDate()).padStart(2, "0")}/${String(_d.getMonth() + 1).padStart(2, "0")}/${_d.getFullYear()}`;
                const activeKpis = isBusinessWorkspace ? businessTrackingItems : trackingKpiItems;
                const currentCells = isBusinessWorkspace ? businessCellsMap : cellsMap;
                const prevSnap = activeEditRequest?.previousCellsSnapshot ?? {};
                const diffMap: Record<string, EditedKpiCellDiff> = {};
                for (const t of approvedEditTargets) {
                  const kpiObj = activeKpis.find((k) => k.no === t.kpiNo);
                  const mObj = months.find((m) => m.id === t.monthId);
                  if (!kpiObj || !mObj) continue;
                  kpiObj.subRows.forEach((sub, si) => {
                    if (sub.compute || sub.label.toLowerCase().startsWith("target")) return;
                    const cKey = ck(kpiObj.no, si);
                    const beforeVal = String(prevSnap[mObj.id]?.[cKey] ?? "").trim();
                    const afterVal = String(currentCells[mObj.id]?.[cKey] ?? "").trim();
                    if (beforeVal !== afterVal) {
                      diffMap[`${mObj.id}::${kpiObj.no}__${si}`] = {
                        before: beforeVal || "—",
                        after: afterVal || "—",
                        kpiNo: kpiObj.no,
                        monthId: mObj.id,
                        monthLabel: mObj.label,
                        subLabel: sub.label,
                        updatedAt: dateStr,
                      };
                    }
                  });
                }
                const editedMonthIds = new Set(approvedEditTargets.map((t) => t.monthId));
                const editedMonthLabels = months.filter((m) => editedMonthIds.has(m.id)).map((m) => m.label);
                const editResubmitSnapPatch: Record<string, Record<string, string>> = {};
                for (const m of months) {
                  if (editedMonthIds.has(m.id)) {
                    editResubmitSnapPatch[m.label] = { ...(m.cells ?? {}), ...(currentCells[m.id] ?? {}) };
                  }
                }
                saveKPITracking({ months, cellsMap }, activeUser);
                completeKpiTrackingEditSession(activeUser.employeeId, diffMap);
                setActiveEditRequest(undefined);
                setSubmittedDate(dateStr);
                setSubmitted(true);
                submitWorkflowModule(
                  "KPI",
                  "measurement",
                  dateStr,
                  activeUser.employeeId,
                  editedMonthLabels.length > 0 ? editedMonthLabels : months.map((m) => m.label),
                  {
                    isEditResubmit: true,
                    editedCellsDiff: diffMap,
                    submittedCellsByMonth: editResubmitSnapPatch,
                  },
                );
                toast.success("Perubahan KPI Tracking berhasil disimpan dan diajukan kembali ke Approver.");
              }}
              className="flex items-center gap-2 px-4 py-1.5 rounded-lg text-xs font-semibold bg-[#1A284F] text-white hover:bg-[#131d3b] transition-colors"
            >
              <Send className="w-3 h-3" /> Re-submit
            </button>
          </div>
        </div>
      )}

      {submitted && editRequestRevision && activeEditRequest && (
        <div className="rounded-lg border border-orange-200 bg-orange-50/75 px-3.5 py-2.5 space-y-1">
          {(() => {
            const lastRev = [...activeEditRequest.decisions].reverse().find((d) => d.decision === "Revision");
            const revRole = lastRev?.roleLabel || "Approver";
            return (
              <>
                <p className="text-[11px] font-bold text-orange-800">
                  Catatan / Riwayat Revisi {revRole} (Request Edit KPI Tracking)
                </p>
                <div className="bg-white border border-orange-100 rounded px-2.5 py-1.5 text-[11px] flex items-start justify-between gap-2">
                  <div>
                    <span className="font-semibold text-gray-800">
                      {revRole}{lastRev?.approverName ? ` (${lastRev.approverName})` : ""}:{" "}
                    </span>
                    <span className="text-gray-700">{lastRev?.note || "Silakan perbaiki dan ajukan kembali Request Edit KPI Tracking."}</span>
                  </div>
                  {lastRev?.decidedAt && <span className="text-[10px] text-gray-400 shrink-0">{lastRev.decidedAt}</span>}
                </div>
              </>
            );
          })()}
        </div>
      )}

      {submitted && editRequestRejected && activeEditRequest && (
        <div className="flex items-center justify-between gap-3 flex-wrap px-4 py-3 rounded-xl border border-rose-200 bg-rose-50">
          <div className="flex items-center gap-2 text-xs text-rose-700">
            <AlertTriangle className="w-4 h-4 shrink-0 text-rose-600" />
            <span>
              Request Edit KPI Tracking terakhir ditolak
              {activeEditRequest.decisions[activeEditRequest.decisions.length - 1]?.note
                ? `: "${activeEditRequest.decisions[activeEditRequest.decisions.length - 1]?.note}"`
                : "."}
            </span>
          </div>
        </div>
      )}

      {view === "preview" && !submitted && (
        <div className="flex items-center gap-2 px-4 py-3 rounded-xl text-sm font-medium border bg-amber-50 border-amber-200 text-amber-700">
          <Eye className="w-4 h-4 shrink-0" />
          Preview mode — review all data carefully before submitting.
        </div>
      )}

      {submitted && pendingEditRequest && !editRequestApproved && (
        <div className="flex items-center gap-3 flex-wrap px-4 py-3 rounded-xl border border-amber-200 bg-amber-50">
          <FileEdit className="w-4 h-4 shrink-0 text-amber-600" />
          <span className="text-sm font-medium text-amber-700">Request edit has been submitted.</span>
          <div className="w-px h-4 bg-amber-300 mx-1" />
          <span className="text-[11px] font-bold uppercase tracking-widest text-amber-700/60">Submission Info</span>
          <div className="w-px h-4 bg-amber-300" />
          <div className="flex items-center gap-1.5 text-xs text-gray-600">
            <span className="font-semibold text-gray-500">Date Submitted:</span>
            <span className="font-bold text-gray-800">{editRequestDate || "—"}</span>
          </div>
          <div className="w-px h-4 bg-amber-300" />
          <div className="flex items-center gap-1.5 text-xs">
            <span className="font-semibold text-gray-500">Approval Status:</span>
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-50 border border-amber-400 text-amber-700">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
              {activeEditRequest ? getStageDisplayLabel(activeEditRequest.stage) : "Pending Approval"}
            </span>
          </div>
        </div>
      )}

      {hasDualKpiTabs && (
        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between border-b border-gray-200 flex-wrap gap-2">
            <div className="flex gap-1">
              <button
                type="button"
                onClick={() => setDirectorKpiTab("business")}
                className={`px-5 py-3 text-sm font-semibold border-b-2 transition-colors ${
                  directorKpiTab === "business"
                    ? "border-[#1A284F] text-[#1A284F] bg-white"
                    : "border-transparent text-gray-500 hover:text-gray-700"
                }`}
              >
                {isDirectorMode ? "KPI (Group)" : "KPI (Unit)"}
              </button>
              <button
                type="button"
                onClick={() => setDirectorKpiTab("personal")}
                className={`px-5 py-3 text-sm font-semibold border-b-2 transition-colors ${
                  directorKpiTab === "personal"
                    ? "border-[#1A284F] text-[#1A284F] bg-white"
                    : "border-transparent text-gray-500 hover:text-gray-700"
                }`}
              >
                KPI (Personal)
              </button>
            </div>
            {isDirectorMode && directorKpiTab === "business" && (
              <div className="flex items-center gap-2 pb-2">
                <span className="text-xs text-gray-500">
                  Cakupan Konsolidasi: <strong>{groupName}</strong> ({groupUnits.length} Unit Usaha)
                </span>
              </div>
            )}
          </div>
        </div>
      )}

      {(() => {
        const activeTrackingList = isBusinessWorkspace ? businessTrackingItems : trackingKpiItems;
        const directorValidatedSectionA = readOnlyPersonalSectionA
          ? getRsupDirectorValidatedSectionATracking()
          : undefined;
        const totalTrackingBobot = activeTrackingList.reduce(
          (sum, k) => sum + (parseFloat(String(k.bobot ?? "").replace("%", "")) || 0),
          0,
        );
        const formattedTrackingBobot = Number.isInteger(totalTrackingBobot)
          ? String(totalTrackingBobot)
          : totalTrackingBobot.toFixed(1);
        return (
          <div
            className={
              isTableFullscreen
                ? `fixed top-16 bottom-[41px] left-0 md:left-20 right-0 z-40 bg-white overflow-y-auto p-4 md:p-6 flex flex-col gap-3 shadow-2xl border-t border-gray-200 ${getKpiTableScaleClasses(tableScale)}`
                : `flex flex-col gap-3 ${getKpiTableScaleClasses(tableScale)}`
            }
          >
            <div className="flex items-center justify-between gap-3 px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl flex-wrap">
              <div className="flex items-center gap-2 flex-wrap">
                <span
                  className={`flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full border ${
                    view === "preview" && !submitted
                      ? "text-amber-700 bg-amber-50 border-amber-200"
                      : "text-[#1A284F] bg-[#1A284F]/5 border-[#1A284F]/15"
                  }`}
                >
                  {view === "preview" && !submitted ? (
                    <>
                      <Eye className="w-3.5 h-3.5" />
                      Preview Mode
                    </>
                  ) : (
                    <>
                      <Edit3 className="w-3.5 h-3.5" />
                      {view === "input" && !submitted && !isLockedByDeadline && !isViewOnly ? "Edit Mode" : "View Mode"}
                    </>
                  )}
                </span>
                <KpiTableDisplayControls
                  isFullscreen={isTableFullscreen}
                  onToggleFullscreen={toggleTableFullscreen}
                  tableScale={tableScale}
                  onCycleScale={cycleTableScale}
                />
                <div className="flex items-center gap-2 px-3 py-1 bg-[#1A284F]/5 rounded-lg">
                  <span className="text-xs font-bold text-[#1A284F]">Total KPI:</span>
                  <span className="text-xs font-bold text-[#1A284F]">{activeTrackingList.length}</span>
                </div>
                <div className={`flex items-center gap-2 px-3 py-1 rounded-lg ${Math.round(totalTrackingBobot * 100) === 10000 ? "bg-green-50" : "bg-orange-50"}`}>
                  <span className={`text-xs font-bold ${Math.round(totalTrackingBobot * 100) === 10000 ? "text-green-700" : "text-orange-700"}`}>Total Bobot:</span>
                  <span className={`text-xs font-bold ${Math.round(totalTrackingBobot * 100) === 10000 ? "text-green-700" : "text-orange-700"}`}>{formattedTrackingBobot}%</span>
                </div>
                {isBusinessWorkspace && effectiveBizScopeType === "group" && isBusinessSettingApproved && !isViewOnly && (
                  <button
                    type="button"
                    onClick={handlePullCascadingFromUnits}
                    className="px-2.5 py-1 rounded-full text-xs font-semibold bg-sky-50 text-sky-800 border border-sky-200 hover:bg-sky-100 transition-colors cursor-pointer"
                  >
                    Ambil Nilai Cascading dari KPI Unit ({groupUnits.length} Unit)
                  </button>
                )}
              </div>
              <div className="flex items-center gap-2 flex-wrap ml-auto">
                {isCurrentTabValidated && !isViewOnly && (
                  <>
                    {canCreate && !kpiModuleScheduleEval.moduleInactive && !kpiModuleScheduleEval.beforeStartDate && (
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <span tabIndex={0} className="inline-flex">
                            <button
                              type="button"
                              onClick={() => {
                                if (editRequestApproved) return;
                                setShowAddModal(true);
                              }}
                              disabled={
                                editRequestApproved ||
                                MONTH_OPTIONS.filter((m) => !months.some((em) => em.label === m) && kpiModuleScheduleEval.allowedMonthLabels.includes(m)).length === 0
                              }
                              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-blue-600 text-white border border-blue-600 hover:bg-blue-700 shadow-2xs disabled:opacity-45 disabled:cursor-not-allowed transition-colors"
                            >
                              <Plus className="w-3.5 h-3.5" />
                              Add Month
                            </button>
                          </span>
                        </TooltipTrigger>
                        {editRequestApproved && (
                          <TooltipContent side="bottom" className="max-w-xs bg-[#1A284F] text-white px-3 py-2 rounded-xl shadow-lg text-[11px]">
                            Tombol Add Month dinonaktifkan sementara selama mode Edit KPI Tracking aktif. Silakan klik <strong>Re-submit</strong> setelah selesai melakukan perubahan.
                          </TooltipContent>
                        )}
                      </Tooltip>
                    )}
                    {!submitted && !isLockedByDeadline && (
                      view === "input" ? (
                        <button
                          type="button"
                          onClick={() => setView("preview")}
                          className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-amber-50 text-amber-800 border border-amber-300 hover:bg-amber-100 shadow-2xs transition-colors"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          Preview
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setView("input")}
                          className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-slate-700 text-white border border-slate-700 hover:bg-slate-800 shadow-2xs transition-colors"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          Back to Edit
                        </button>
                      )
                    )}
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <span tabIndex={0} className="inline-flex">
                          <button
                            type="button"
                            disabled={submitted || isLockedByDeadline}
                            aria-disabled={submitted || isLockedByDeadline || !kpiSubmitValidation.canSubmit}
                            onClick={() => {
                              if (submitted || isLockedByDeadline) return;
                              handleSubmitClick();
                            }}
                            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-[#1A284F] text-white transition-colors ${
                              !submitted && !isLockedByDeadline && kpiSubmitValidation.canSubmit
                                ? "hover:bg-[#131d3b]"
                                : "opacity-45 cursor-not-allowed"
                            }`}
                          >
                            <Send className="w-3.5 h-3.5" />
                            Submit KPI Tracking
                          </button>
                        </span>
                      </TooltipTrigger>
                      <TooltipContent side="bottom" className="max-w-xs bg-[#1A284F] text-white p-3 rounded-xl shadow-lg">
                        {submitted ? (
                          <p className="text-[11px]">
                            KPI Tracking sudah disubmit. Tombol Submit tidak aktif sampai Anda memicu pengisian bulan berikutnya melalui tombol <strong>+ Add Month</strong>.
                          </p>
                        ) : isLockedByDeadline ? (
                          <p className="text-[11px]">
                            Pengisian/submit KPI Tracking saat ini terkunci sesuai jadwal Aktivasi Modul (/modules).
                          </p>
                        ) : kpiSubmitValidation.canSubmit ? (
                          <p className="text-[11px]">Semua tag RCA bulan {submitMonthLabels.join(", ")} sudah kuning &amp; Evidence Documents sudah diupload. Klik untuk submit KPI Tracking &amp; RCA ke approver.</p>
                        ) : (
                          <>
                            <p className="font-bold text-xs mb-1">Belum dapat Submit KPI Tracking:</p>
                            <ul className="list-disc pl-4 space-y-0.5 text-[11px] text-white/90">
                              {kpiSubmitValidation.reasons.map((r, i) => (
                                <li key={i}>{r}</li>
                              ))}
                            </ul>
                            {missingRcaTags.length > 0 && <p className="mt-1.5 text-[10px] text-red-200">Klik tombol untuk menyorot tag RCA merah.</p>}
                          </>
                        )}
                      </TooltipContent>
                    </Tooltip>
                  </>
                )}
                {/* Poin 1 & 2: Cancel Submit (jika belum ada approver yang memproses) vs Edit Request (jika minimal 1 approver sudah approve/check), 1 baris paling kanan dengan ukuran seperti Full Screen */}
                {!isViewOnly && canEdit && submitted && !hasAtLeastOneRealApprover && (
                  <button
                    type="button"
                    onClick={() => setShowCancelSubmitConfirm(true)}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border bg-rose-50 text-rose-700 border-rose-200 hover:bg-rose-100 transition-colors"
                    title="Batalkan submit agar KPI Tracking dapat diedit kembali"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Cancel Submit</span>
                  </button>
                )}
                {!isViewOnly && canEdit && submitted && hasAtLeastOneRealApprover && !pendingEditRequest && !editRequestApproved && (
                  <button
                    type="button"
                    onClick={() => setShowEditRequest(true)}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border bg-amber-50 text-amber-800 border-amber-300 hover:bg-amber-100 transition-colors"
                    title="Ajukan Request Edit KPI Tracking ke Approver"
                  >
                    <FileEdit className="w-3.5 h-3.5" />
                    <span>Edit Request</span>
                  </button>
                )}
                {!isViewOnly && canEdit && submitted && hasAtLeastOneRealApprover && pendingEditRequest && !editRequestApproved && (
                  <>
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-50 border border-amber-300 text-amber-700">
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
                      <span>Pending Edit Approval</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        cancelOwnKpiTrackingEditRequest(activeUser.employeeId);
                        setActiveEditRequest(undefined);
                        toast.success("Request Edit KPI Tracking dibatalkan.");
                      }}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold border border-rose-200 bg-white text-rose-600 hover:bg-rose-50 transition-colors"
                    >
                      <X className="w-3.5 h-3.5" />
                      <span>Cancel Request</span>
                    </button>
                  </>
                )}
                {isCurrentTabValidated && (
                  <ExportImportButton
                    onExport={handleExport}
                    onDownloadTemplate={handleDownloadTrackingPersonalTemplate}
                    onImport={!submitted && !isLockedByDeadline && !isViewOnly && (canCreate || canEdit) ? handleImport : undefined}
                    size="sm"
                  />
                )}
              </div>
            </div>

            <KPITable
              kpiItems={activeTrackingList}
              months={months}
              editable={view === "input" && !isLockedByDeadline && !isViewOnly && (canEdit || canCreate)}
              editableMonthIds={editableMonthIds}
              onRemoveMonth={canDelete ? removeMonth : undefined}
              onAddMonth={canCreate && !editRequestApproved ? () => setShowAddModal(true) : undefined}
              cells={isBusinessWorkspace ? businessCellsMap : cellsMap}
              onCellChange={canEdit || canCreate ? (isBusinessWorkspace ? updateBusinessCell : updateCell) : undefined}
              onCellBlur={handleCellBlur}
              onOpenRCA={canCreate || canEdit ? openRCA : undefined}
              onViewRCA={(rcaKey, secondaryKey, kpiName, monthLabel) =>
                setViewingRCA({ rcaKey, secondaryKey, kpiName, monthLabel })
              }
              rcaMap={rcaMap}
              storedRCAStatus={storedRCAStatus}
              approvedEditCells={approvedEditCells}
              highlightMissingRca={highlightRca}
              readOnlySectionA={readOnlyPersonalSectionA}
              maskConfidentialNetProfit={maskConfidentialNetProfit}
              suppressSectionARca={suppressPersonalSectionARca}
              directorSectionATracking={directorValidatedSectionA}
              ownerCompany={activeUser.company}
              submittedContext={activeSubmittedContext}
            />
          </div>
        );
      })()}

      {/* Sisi owner: tabel RCA disembunyikan; riwayat RCA diakses melalui tag RCA (kuning) pada tabel KPI */}

      <EvidenceUploadSection
        files={
          editRequestApproved
            ? evidenceFiles
            : evidenceFiles.filter((f) => !validatedMonthLabels.has(f.month))
        }
        allFilesCount={evidenceFiles.length}
        allFilesTotalBytes={evidenceFiles.reduce((sum, item) => sum + (Number(item.size) || 0), 0)}
        onAdd={addEvidence}
        onRemove={canDelete ? removeEvidence : undefined}
        canDelete={canDelete && !submitted && !isLockedByDeadline}
        ownerUser={activeUser}
        editable={!isViewOnly && (canCreate || canEdit) && ((!isLockedByDeadline && evidenceUploadMonths.length > 0) || editRequestApproved)}
        monthLabels={
          editRequestApproved
            ? months.map((m) => m.label)
            : months.map((m) => m.label).filter((lbl) => !validatedMonthLabels.has(lbl))
        }
        uploadMonthLabels={editRequestApproved ? months.map((m) => m.label) : evidenceUploadMonths}
        onPreviewFile={(file) => setPreviewOwnerEvidence(file)}
      />

      <ValidatedEvidenceHistorySection
        files={evidenceFiles.filter((f) => validatedMonthLabels.has(f.month))}
        validatedMonthsOrdered={kpiMonthStatuses.filter((m) => m.state === "validated").map((m) => m.label)}
        onPreviewFile={(file) => setPreviewOwnerEvidence(file)}
      />

      <KPIHistorySection employeeId={activeUser.employeeId} />

      {previewOwnerEvidence && (
        <div
          className="fixed inset-0 z-[80] flex items-center justify-center bg-black/60 p-4"
          onClick={() => setPreviewOwnerEvidence(null)}
        >
          <div
            className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-3.5 bg-[#1A284F] text-white">
              <div className="flex items-center gap-2 min-w-0">
                <Paperclip className="w-4 h-4 text-sky-300 shrink-0" />
                <span className="text-sm font-bold truncate">{previewOwnerEvidence.name}</span>
                <span className="text-[11px] bg-white/15 px-2 py-0.5 rounded-full shrink-0">
                  {previewOwnerEvidence.month}
                </span>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {(previewOwnerEvidence.url || previewOwnerEvidence.dataUrl) && (
                  <a
                    href={previewOwnerEvidence.url || previewOwnerEvidence.dataUrl}
                    download={previewOwnerEvidence.name}
                    className="flex items-center gap-1.5 text-xs font-semibold bg-white/15 hover:bg-white/25 px-3 py-1.5 rounded-lg transition-colors"
                  >
                    <Download className="w-3.5 h-3.5" /> Download
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => setPreviewOwnerEvidence(null)}
                  className="p-1.5 rounded-lg hover:bg-white/15 transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
            <div className="flex-1 overflow-auto bg-gray-100 p-4 flex items-center justify-center min-h-[380px]">
              {(previewOwnerEvidence.url || previewOwnerEvidence.dataUrl) ? (
                previewOwnerEvidence.type?.startsWith("image/") ||
                /\.(jpg|jpeg|png|gif|webp)$/i.test(previewOwnerEvidence.name) ? (
                  <img
                    src={previewOwnerEvidence.url || previewOwnerEvidence.dataUrl}
                    alt={previewOwnerEvidence.name}
                    className="max-w-full max-h-[72vh] object-contain rounded-lg shadow"
                  />
                ) : previewOwnerEvidence.type === "application/pdf" || /\.pdf$/i.test(previewOwnerEvidence.name) ? (
                  <iframe
                    src={previewOwnerEvidence.url || previewOwnerEvidence.dataUrl}
                    title={previewOwnerEvidence.name}
                    className="w-full h-[72vh] rounded-lg bg-white border border-gray-200"
                  />
                ) : (
                  <div className="bg-white rounded-xl border border-gray-200 p-8 text-center max-w-md space-y-2">
                    <FileText className="w-10 h-10 text-[#1A284F] mx-auto" />
                    <p className="text-sm font-bold text-gray-800 break-all">{previewOwnerEvidence.name}</p>
                    <p className="text-xs text-gray-500">
                      Bulan: {previewOwnerEvidence.month} · Ukuran: {formatBytes(previewOwnerEvidence.size)}
                    </p>
                  </div>
                )
              ) : (
                <p className="text-xs text-gray-500">Pratinjau tidak tersedia untuk dokumen ini.</p>
              )}
            </div>
          </div>
        </div>
      )}


      {showAddModal && (
        <AddMonthModal
          existingLabels={months.map((m) => m.label)}
          allowedLabels={kpiModuleScheduleEval.allowedMonthLabels}
          lockedReasonByLabel={kpiModuleScheduleEval.lockedReasonByLabel}
          kpiItems={isBusinessWorkspace ? businessTrackingItems : trackingKpiItems}
          readOnlySectionA={readOnlyPersonalSectionA}
          maskConfidentialNetProfit={maskConfidentialNetProfit}
          onAdd={addMonth}
          onClose={() => setShowAddModal(false)}
        />
      )}
      {pendingRCA && (
        <RCAModal
          pending={pendingRCA}
          existing={rcaMap[pendingRCA.rcaKey] ?? rcaMap[`${pendingRCA.kpiNo}__${pendingRCA.monthId}`]}
          onSave={(key, entry, blocks) => {
            setRcaMap((p) => ({ ...p, [key]: entry }));
            const ml = pendingRCA!.monthLabel;
            const today = new Date();
            const iso = `${today.getFullYear()}-${String(today.getMonth()+1).padStart(2,"0")}-${String(today.getDate()).padStart(2,"0")}`;
            const storedBlocks: StoredMasalahBlock[] = blocks.map((b) => ({
              id: b.id,
              masalahUtama: b.masalahUtama,
              kenapaA: b.kenapaA,
              kenapaB: b.kenapaB,
              kenapaC: b.kenapaC,
              actionPlans: b.actionPlans,
            }));
            saveRCASubmission({
              employeeId: effectiveDataOwnerKey,
              key,
              id: key,
              submittedDate: iso,
              periode: toIdShortPeriode(ml),
              monthLabel: ml,
              year: "20" + (ml.split("-")[1] ?? "26"),
              kpiIndicator: pendingRCA!.kpiName,
              approvalStatus: "Pending-Check",
              targetMonthly: pendingRCA!.target,
              actual: entry.actual || pendingRCA!.actual,
              achievementPct: pendingRCA!.achievementPct,
              satuan: pendingRCA!.satuan,
              baseline: pendingRCA!.baseline,
              targetYearly: pendingRCA!.targetYearly,
              masalahBlocks: storedBlocks,
              masalahUtama: entry.masalahUtama,
              kenapaA: entry.kenapaA,
              kenapaB: entry.kenapaB,
              kenapaC: entry.kenapaC,
              actionPlans: entry.actionPlans,
            });
            // Refresh storedRCAStatus so tag color updates immediately
            setStoredRCAStatus(buildStoredRCAStatusMap(loadRCASubmissions(effectiveDataOwnerKey)));
          }}
          onClose={() => setPendingRCA(null)}
        />
      )}
      {viewingRCA && (
        <RCAReadOnlyModal
          rcaKey={viewingRCA.rcaKey}
          secondaryKey={viewingRCA.secondaryKey}
          kpiName={viewingRCA.kpiName}
          monthLabel={viewingRCA.monthLabel}
          ownerEmployeeId={effectiveDataOwnerKey}
          onClose={() => setViewingRCA(null)}
          onNavigate={() => { setViewingRCA(null); navigate(`${portalBase}/measurement/rca`); }}
        />
      )}
      {showConfirm && (
        <ConfirmModal
          onCancel={() => setShowConfirm(false)}
          onConfirm={handleConfirm}
          months={submitMonthLabels}
          rcaCount={loadRCASubmissions(activeUser.employeeId).filter((r) => submitMonthLabels.includes(r.monthLabel) && r.approvalStatus !== "Closed" && r.approvalStatus !== "Validated").length}
        />
      )}
      {showSuccess && <SuccessModal onClose={handleSuccessClose} />}
      {showOpenLockModal && (
        <OpenLockRequestModal
          onCancel={() => setShowOpenLockModal(false)}
          onConfirm={(reasonText: string) => {
            setShowOpenLockModal(false);
            setOpenLockRequested(true);
            setOpenLockRejected(false);
            setOpenLockNote("");
            const list = loadPersistedState<Array<Record<string, unknown>>>("pa_open_lock_requests_v1", []);
            const reqId = `OL-${Date.now()}`;
            const newReq = {
              id: reqId,
              employeeId: activeUser.employeeId,
              employeeName: activeUser.name,
              nip: activeUser.employeeId,
              companyUnit: activeUser.company,
              divisi: activeUser.division || "-",
              departemen: activeUser.department || "-",
              bagian: activeUser.bagian || "-",
              posisi: activeUser.position || "-",
              module: "KPI Tracking",
              period: "2026",
              originalDeadline: MOCK_DEADLINE,
              submittedAt: new Date().toISOString().slice(0, 10),
              reason: reasonText || "Permintaan Open Lock untuk pengisian KPI Tracking melewati tanggal kunci bulanan.",
              status: "pending",
            };
            savePersistedState("pa_open_lock_requests_v1", [newReq, ...(Array.isArray(list) ? list : [])], {
              kind: "open-lock",
              request: newReq,
              audit: {
                userId: activeUser.employeeId,
                userName: activeUser.name,
                action: "Create",
                module: "KPI",
                subModule: "Open Lock",
                description: `${activeUser.name} (${activeUser.employeeId}) mengajukan Open Lock KPI Tracking`,
              },
            });
            const hrIcfIds = loadManagedUsers()
              .filter((u) => u.status === "Active" && (u.role === "HR ICF" || u.role === "Administrator"))
              .map((u) => u.employeeId);
            pushEmployeeNotification({
              employeeIds: [activeUser.employeeId],
              title: "Permintaan Open Lock KPI Tracking Dikirim",
              summary: "Permintaan Open Lock Anda telah dikirim ke HR ICF untuk disetujui.",
              category: "Approval",
              moduleName: "KPI",
              approvalStatus: "Pending",
              ctaLabel: "Buka KPI Tracking",
              ctaRoute: "/measurement/kpi-tracking",
              senderName: activeUser.name,
            });
            if (hrIcfIds.length > 0) {
              pushEmployeeNotification({
                employeeIds: hrIcfIds,
                title: `Permintaan Open Lock KPI Tracking — ${activeUser.name}`,
                summary: `${activeUser.name} (${activeUser.company}) mengajukan Open Lock KPI Tracking. Silakan review di Settings → Open Lock.`,
                category: "Approval",
                moduleName: "KPI",
                approvalStatus: "Pending",
                ctaLabel: "Review Open Lock",
                ctaRoute: "/settings/open-lock",
                senderName: activeUser.name,
              });
            }
          }}
        />
      )}
      {showEditRequest && (
        <EditRequestModal
          ownerUser={activeUser}
          kpiItems={isBusinessWorkspace ? businessTrackingItems : trackingKpiItems}
          months={months}
          isBusinessWorkspace={isBusinessWorkspace}
          isCurrentTabValidated={isCurrentTabValidated}
          onCancel={() => setShowEditRequest(false)}
          onConfirm={(targets, reason) => {
            const activeList = isBusinessWorkspace ? businessTrackingItems : trackingKpiItems;
            const kpiNoSet = new Set(targets.map((t) => t.kpiNo));
            const monthIdSet = new Set(targets.map((t) => t.monthId));
            const kpiSummaries = activeList
              .filter((k) => kpiNoSet.has(k.no))
              .map((k) => ({
                no: k.no,
                perspektif: k.perspektif,
                kpiTitle: k.kpi.split("\n")[0],
              }));
            const monthLabels = months.filter((m) => monthIdSet.has(m.id)).map((m) => m.label);
            const created = submitKpiTrackingEditRequest({
              ownerUser: activeUser,
              targets,
              kpiSummaries,
              monthLabels,
              reason,
            });
            setActiveEditRequest(created);
            setShowEditRequest(false);
            setShowEditRequestSuccess(true);
          }}
        />
      )}
      {showEditRequestSuccess && (
        <EditRequestSuccessModal
          ownerUser={activeUser}
          onClose={() => {
            setShowEditRequestSuccess(false);
            setActiveEditRequest(getLatestKpiTrackingEditForEmployee(activeUser.employeeId));
          }}
        />
      )}
      {showCancelSubmitConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" onClick={() => setShowCancelSubmitConfirm(false)}>
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6 text-center space-y-4" onClick={(e) => e.stopPropagation()}>
            <div className="w-12 h-12 rounded-full bg-rose-50 border border-rose-200 flex items-center justify-center mx-auto">
              <RotateCcw className="w-6 h-6 text-rose-600" />
            </div>
            <div>
              <h3 className="text-base font-bold text-gray-900">Batalkan Submit KPI Tracking?</h3>
              <p className="text-xs text-gray-500 mt-1 leading-relaxed">
                Pengajuan KPI Tracking Anda belum diproses oleh Approver. Setelah dibatalkan, status akan kembali ke <strong>Draft Mode</strong> dan Anda dapat mengedit kembali data KPI Tracking.
              </p>
            </div>
            <div className="flex gap-3 pt-1">
              <button
                type="button"
                onClick={() => setShowCancelSubmitConfirm(false)}
                className="flex-1 py-2.5 rounded-xl border border-gray-200 text-sm font-semibold text-gray-600 hover:bg-gray-50"
              >
                Kembali
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowCancelSubmitConfirm(false);
                  if (isBusinessWorkspace) {
                    cancelSubmittedKpiBusinessWorkflow({
                      phase: "measurement",
                      scopeType: effectiveBizScopeType,
                      scopeName: effectiveBizScopeName,
                      actor: actorUser,
                    });
                    setSubmitted(false);
                    setView("input");
                    toast.success("Submit KPI Business Tracking berhasil dibatalkan. Silakan edit kembali data Anda.");
                    return;
                  }
                  if (cancelSubmittedKpiMeasurement(activeUser.employeeId)) {
                    setSubmitted(false);
                    setView("input");
                    toast.success("Submit KPI Tracking berhasil dibatalkan. Silakan edit kembali data Anda.");
                  } else {
                    toast.error("Pengajuan sudah diproses oleh Approver — silakan gunakan tombol Edit Request.");
                  }
                }}
                className="flex-1 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-bold transition-colors"
              >
                Ya, Cancel Submit
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
interface DelegatedKpiTrackingTab {
  id: string;
  label: string;
  owner: ManagedUser;
  forcedTab: "business" | "personal";
  businessTarget?: { scopeType: KpiBusinessScopeType; scopeName: string };
  access?: DelegationAccess;
}

export function KPIPage() {
  const { activeUser, allUsers } = useAuthStore();
  const [, setDelegTick] = useState(0);
  React.useEffect(() => {
    const r = () => setDelegTick((t) => t + 1);
    window.addEventListener(DELEGATION_EVENT, r);
    window.addEventListener("pa-db-hydrated", r);
    return () => {
      window.removeEventListener(DELEGATION_EVENT, r);
      window.removeEventListener("pa-db-hydrated", r);
    };
  }, []);

  const usersPool = allUsers.length > 0 ? allUsers : loadManagedUsers();
  const receivedDelegations = getReceivedWorkspaceDelegations(activeUser.employeeId, "kpiTracking", usersPool);

  const delegatedTabs: DelegatedKpiTrackingTab[] = [];
  for (const d of receivedDelegations) {
    const owner = d.delegator;
    const ownerGroups = getAllowedKpiBusinessGroupsForUser(owner);
    const ownerUnits = getAllowedKpiBusinessUnitsForUser(owner);
    for (const grp of ownerGroups) {
      delegatedTabs.push({
        id: `deleg-${owner.employeeId}-group-${grp}`,
        label: `KPI (Group) · ${grp} · ${owner.name}`,
        owner,
        forcedTab: "business",
        businessTarget: { scopeType: "group", scopeName: grp },
        access: d.access,
      });
    }
    for (const unit of ownerUnits) {
      delegatedTabs.push({
        id: `deleg-${owner.employeeId}-unit-${unit}`,
        label: `KPI (Unit) · ${unit} · ${owner.name}`,
        owner,
        forcedTab: "business",
        businessTarget: { scopeType: "unit", scopeName: unit },
        access: d.access,
      });
    }
    delegatedTabs.push({
      id: `deleg-${owner.employeeId}-personal`,
      label: `KPI (Personal) · ${owner.name}`,
      owner,
      forcedTab: "personal",
      access: d.access,
    });
  }

  const selfGroups = getAllowedKpiBusinessGroupsForUser(activeUser);
  const selfUnits = getAllowedKpiBusinessUnitsForUser(activeUser);
  const hasDelegated = delegatedTabs.length > 0;

  const selfTabs: DelegatedKpiTrackingTab[] = [];
  for (const grp of selfGroups) {
    selfTabs.push({
      id: `self-${activeUser.employeeId}-group-${grp}`,
      label: hasDelegated ? `KPI (Group) · ${grp} · Saya (${activeUser.name})` : `KPI (Group) — ${grp}`,
      owner: activeUser,
      forcedTab: "business",
      businessTarget: { scopeType: "group", scopeName: grp },
    });
  }
  for (const unit of selfUnits) {
    selfTabs.push({
      id: `self-${activeUser.employeeId}-unit-${unit}`,
      label: hasDelegated ? `KPI (Unit) · ${unit} · Saya (${activeUser.name})` : `KPI (Unit) — ${unit}`,
      owner: activeUser,
      forcedTab: "business",
      businessTarget: { scopeType: "unit", scopeName: unit },
    });
  }
  selfTabs.push({
    id: `self-${activeUser.employeeId}-personal`,
    label: hasDelegated ? `KPI (Personal) · Saya (${activeUser.name})` : "KPI (Personal)",
    owner: activeUser,
    forcedTab: "personal",
  });

  const allTabs = [...delegatedTabs, ...selfTabs];
  if (allTabs.length === 1 && !allTabs[0]?.businessTarget && !hasDelegated) {
    return <KPIWorkspace key={activeUser.employeeId} forcedTab="personal" />;
  }
  return <DelegatedKPITrackingTabsView tabs={allTabs} actorName={activeUser.name} />;
}

function DelegatedKPITrackingTabsView({
  tabs,
  actorName,
}: {
  tabs: DelegatedKpiTrackingTab[];
  actorName: string;
}) {
  const [selectedId, setSelectedId] = useState<string>(() => tabs[0]?.id ?? "");
  const current = tabs.find((t) => t.id === selectedId) ?? tabs[0];
  const { isHeaderCollapsed } = useSelectedAppraisalYear();

  return (
    <div className="w-full flex flex-col gap-6">
      {!isHeaderCollapsed && (
        <div>
          <h1 className="text-[28px] font-bold text-[#1A284F] mb-1">KPI Tracking</h1>
          <p className="text-gray-500 text-sm">
            {tabs.some((t) => t.access)
              ? `2026 Performance Appraisal — Menampilkan ${tabs.length} KPI (${tabs.filter((t) => t.access).length} Delegasi & ${tabs.filter((t) => !t.access).length} Milik Sendiri)`
              : "2026 Performance Appraisal — Monthly KPI Realization & Tracking"}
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
            </button>
          );
        })}
      </div>

      {current && (
        <KPIWorkspace
          key={current.id}
          ownerOverride={current.owner}
          forcedTab={current.forcedTab}
          businessTarget={current.businessTarget}
          delegationAccess={current.access}
          actorName={actorName}
          hideHeader
          workspaceLabel={current.label}
        />
      )}
    </div>
  );
}

export interface KPITrackingRCACandidate {
  key: string;
  kpiNo: string;
  monthId: string;
  monthLabel: string;
  periode: string;
  kpi: string;
  satuan: string;
  baseline: string;
  target: string;
  targetYearly: string;
  actual: string;
  score: number;
}

const EN_TO_ID_SHORT_MONTH: Record<string, string> = {
  Jan: "Jan", Feb: "Feb", Mar: "Mar", Apr: "Apr", May: "Mei", Jun: "Jun",
  Jul: "Jul", Aug: "Agu", Sep: "Sep", Oct: "Okt", Nov: "Nov", Dec: "Des",
};

export function toIdShortPeriode(monthLabel: string): string {
  const code = monthLabel.replace(/-\d{2}$/, "").trim();
  return EN_TO_ID_SHORT_MONTH[code] ?? code;
}

/**
 * Mengambil daftar aktual indikator KPI dari `/measurement/kpi-tracking` milik karyawan
 * yang memiliki tag RCA (nilai pencapaian < 100%).
 */
export function getKpiTrackingRcaCandidates(employeeId?: string): KPITrackingRCACandidate[] {
  const resolvedEmpId = employeeId ?? getActiveUser().employeeId;
  const normEmp = normalizeEmployeeId(resolvedEmpId);
  const ownerUser = loadManagedUsers().find(
    (u) =>
      normalizeEmployeeId(u.employeeId) === normEmp ||
      u.employeeId.trim().toLowerCase() === resolvedEmpId.trim().toLowerCase(),
  );
  const skipSectionARcaForOwner = Boolean(
    ownerUser && isRsupGroupCompanyUnit(ownerUser.company) && !isRsupOperationalDirectorUser(ownerUser),
  );
  const snap = loadKPITracking(resolvedEmpId);
  const monthsList = Array.isArray(snap.months) ? snap.months : [];
  if (monthsList.length === 0) return [];
  const map = snap.cellsMap ?? {};
  const results: KPITrackingRCACandidate[] = [];
  const seen = new Set<string>();

  const candidateKpis = resolveEmployeeTrackingKpiItems(resolvedEmpId);
  for (const m of monthsList) {
    const mCells = { ...(m.cells ?? {}), ...(map[m.id] ?? {}) };
    for (const kpi of candidateKpis) {
      if (skipSectionARcaForOwner && (kpi.section || "A").toUpperCase() === "A") continue;
      if (isMonthBlockedForKpi(kpi, m.label)) continue;
      for (let si = 0; si < kpi.subRows.length; si++) {
        const sub = kpi.subRows[si];
        if (!sub.compute || sub.compute.type === "avg") continue;
        if (isMonthBlockedForKpiSubRow(kpi, si, m.label)) continue;
        const getRaw = (idx: number) => {
          const stored = mCells[ck(kpi.no, idx)] ?? "";
          const sr = kpi.subRows[idx];
          if (sr && !sr.compute && sr.label.toLowerCase().startsWith("target") && !stored) {
            return resolveKpiSubRowMonthTarget(kpi, idx, m.label);
          }
          return stored;
        };
        const val = computeCell(kpi.subRows, getRaw, si, kpi.polaritas, false, kpi.baseline2025);
        if (!doesKpiSubRowRequireRca(kpi, si, getRaw, val)) continue;
        const n = parseNum(val) ?? 0;

        const subMeta = getKpiSubItemMeta(kpi, si, m.id);
        const rcaKey = subMeta.rcaKey;
        if (seen.has(rcaKey)) continue;
        seen.add(rcaKey);

        const spec = sub.compute;
        let targetVal = "";
        let actualVal = "";
        if (spec.type === "ratio") {
          targetVal = getRaw(spec.targetIdx) || resolveKpiSubRowMonthTarget(kpi, spec.targetIdx, m.label) || kpi.target2026;
          actualVal = getRaw(spec.actualIdx);
        } else if (spec.type === "inverse_ratio") {
          targetVal = getRaw(spec.denomIdx) || kpi.monthlyTargets?.[m.label] || kpi.target2026;
          actualVal = getRaw(spec.numIdx);
        } else if (spec.type === "threshold") {
          targetVal = `${spec.target}`;
          actualVal = getRaw(spec.actualIdx);
        } else if (spec.type === "ratio_score") {
          targetVal = getRaw(spec.negIdx) || kpi.monthlyTargets?.[m.label] || kpi.target2026;
          actualVal = getRaw(spec.posIdx);
        } else if (spec.type === "news_ratio") {
          targetVal = getRaw(spec.targetIdx) || kpi.monthlyTargets?.[m.label] || kpi.target2026;
          actualVal = getRaw(spec.actualIdx);
        } else if (spec.type === "color_band") {
          const rawT = getRaw(spec.targetIdx) || resolveKpiMonthTarget(kpi, m.label) || kpi.target2026;
          targetVal = normalizeKpiColorBandValue(rawT) || rawT;
          const rawA = getRaw(spec.actualIdx);
          actualVal = normalizeKpiColorBandValue(rawA) || rawA;
        }
        if (!targetVal) {
          const tIdx = kpi.subRows.findIndex((s) => !s.compute && s.label.toLowerCase().startsWith("target"));
          targetVal = (tIdx >= 0 ? getRaw(tIdx) : "") || kpi.monthlyTargets?.[m.label] || kpi.target2026;
        }
        if (!actualVal) {
          const aIdx = kpi.subRows.findIndex((s) => !s.compute && !s.label.toLowerCase().startsWith("target"));
          actualVal = aIdx >= 0 ? getRaw(aIdx) : "";
        }

        results.push({
          key: rcaKey,
          kpiNo: kpi.no,
          monthId: m.id,
          monthLabel: m.label,
          periode: toIdShortPeriode(m.label),
          kpi: subMeta.itemKpiName,
          satuan: kpi.satuan,
          baseline: subMeta.itemBaseline,
          target: targetVal,
          targetYearly: subMeta.itemTargetYearly,
          actual: actualVal,
          score: Math.round(n * 10) / 10,
        });
      }
    }
  }
  return results;
}

/**
 * Statistik RCA per karyawan untuk Monitoring KPI (kolom RCA Req. & RCA Done):
 * - Required: indikator KPI Tracking dengan pencapaian < 100% (tag RCA) + RCA tersimpan yang tidak terpetakan.
 * - Done: RCA yang sudah berstatus Closed.
 */
export function getEmployeeRcaMonitoringStats(employeeId: string): {
  required: number;
  completed: number;
  closedKeys: string[];
} {
  const subs = loadRCASubmissions(employeeId).filter(
    (s) => !s.employeeId || normalizeEmployeeId(s.employeeId) === normalizeEmployeeId(employeeId),
  );
  let candidates: KPITrackingRCACandidate[] = [];
  try {
    candidates = getKpiTrackingRcaCandidates(employeeId);
  } catch {
    candidates = [];
  }
  const norm = (v: string) => v.trim().toLowerCase();
  const matchesCandidate = (s: StoredRCASubmission) =>
    candidates.some(
      (c) =>
        c.key === s.key ||
        (norm(c.kpi) === norm(s.kpiIndicator) && (c.periode === s.periode || c.monthLabel === s.monthLabel)),
    );
  const extra = subs.filter((s) => !matchesCandidate(s)).length;
  const required = candidates.length + extra;
  const closedSubs = subs.filter((s) => s.approvalStatus === "Closed");
  return {
    required,
    completed: Math.min(closedSubs.length, required),
    closedKeys: closedSubs.map((s) => s.key),
  };
}
/**
 * Menghitung Achievement (%) pada baris Section Objective KPI Personal (`Net Profit` & `Fatality Accident`)
 * secara otomatis dari KPI Tracking Group `{{nama group}}` unit usaha karyawan (dengan fallback ke tracking Direktur lama).
 */
export function computeGroupObjectiveSectionAAchievement(
  personalKpi: KPIItem,
  ownerCompany?: string,
  fallbackDirTracking?: {
    validatedMonths: Array<{ id: string; label: string }>;
    validatedCellsByMonthLabel: Record<string, Record<string, string>>;
  } | null,
): number | null {
  const isNetProfit = isSectionANetProfitRow(personalKpi);
  const isFatality = isSectionAFatalityRow(personalKpi);
  if (!isNetProfit && !isFatality) return null;

  const grpSrc = getGroupObjectiveSectionATrackingSource(ownerCompany);
  if (grpSrc.groupMonths.length > 0 && grpSrc.groupSettingRows.length > 0) {
    const matchedRow = grpSrc.groupSettingRows.find((r) => {
      const kpiText = String(r.kpi ?? "").trim().toLowerCase();
      return isNetProfit ? kpiText.includes("net profit") : kpiText.includes("fatality");
    });
    if (matchedRow) {
      const mappedGroupItem = mapStoredSettingRowsToTrackingItems([matchedRow])[0];
      if (mappedGroupItem) {
        const groupEntries: MonthEntry[] = grpSrc.groupMonths.map((m) => ({
          id: m.id,
          label: m.label,
          cells: grpSrc.groupCellsMap[m.id] ?? {},
        }));
        const grpAch = computeKPIAchievement(
          mappedGroupItem,
          grpSrc.groupCellsMap,
          groupEntries,
          grpSrc.effectiveSubmittedContext,
        );
        if (grpAch !== null) return grpAch;
      }
    }
  }

  const dirTrack: DirectorValidatedSectionATracking | {
    validatedMonths: Array<{ id: string; label: string }>;
    validatedCellsByMonthLabel: Record<string, Record<string, string>>;
  } | null = fallbackDirTracking === undefined ? getRsupDirectorValidatedSectionATracking() : fallbackDirTracking;
  if (dirTrack && dirTrack.validatedMonths.length > 0) {
    const dirEntries: MonthEntry[] = dirTrack.validatedMonths.map((vm) => ({
      id: vm.id,
      label: vm.label,
      cells: dirTrack.validatedCellsByMonthLabel[vm.label] ?? {},
    }));
    const dirSubCtx: KpiSubmittedTrackingContext = {
      submittedMonthLabels: new Set(dirTrack.validatedMonths.map((vm) => vm.label)),
      submittedCellsByMonthLabel: dirTrack.validatedCellsByMonthLabel,
      year: 2026,
    };
    return computeKPIAchievement(personalKpi, dirTrack.validatedCellsByMonthLabel, dirEntries, dirSubCtx);
  }
  return null;
}
