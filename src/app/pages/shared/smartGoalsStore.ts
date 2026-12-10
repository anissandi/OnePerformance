import type { SmartGoal } from "../employee/SMARTGoals";
import { normalizeEmployeeId, resetWorkflowPhaseForEmployee, submitWorkflowModule } from "./appraisalWorkflowStore";
import {
  buildEmployeeIdMatchSet,
  mergeKvMapRecord,
  safeGetLocalRaw,
  safeSetLocalJson,
  savePersistedState,
  syncToSupabase,
} from "../../services/supabaseClient";
import { getActiveUser } from "../../store/authStore";
import { formatTodayDDMMYYYY } from "../../utils/dateFormat";
import { parseFlexibleKpiNumber } from "../../utils/kpiNumberAndPeriod";
import { getActiveAppraisalYear } from "../hr/ModuleActivation";

const GOALS_BY_EMP_KEY = "sg_goals_by_emp_v2";
const CHECKIN_BY_EMP_KEY = "sg_checkin_by_emp_v2";

export const SMART_GOAL_COLORS = [
  "Emas",
  "Biru",
  "Hijau",
  "Merah",
  "Kuning",
  "Hitam",
] as const;

export type SmartGoalColorOption = (typeof SMART_GOAL_COLORS)[number];
export type SmartGoalTargetFormat = "numeric" | "color";
export type SmartGoalPolaritas = "Maximize" | "Minimize";

export interface SmartGoalMeasurablePoint {
  id: number;
  prefixText: string;
  targetFormat: SmartGoalTargetFormat;
  targetValue: string;
  suffixText: string;
  polaritas?: SmartGoalPolaritas;
}

export const SMART_GOAL_MONTHS_ID = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
] as const;

export function getSmartGoalMonthYearOptions(year = getActiveAppraisalYear()): string[] {
  const cleanYear = /^\d{4}$/.test(String(year ?? "").trim()) ? String(year).trim() : "2026";
  return SMART_GOAL_MONTHS_ID.map((m) => `${m} ${cleanYear}`);
}

export function normalizeSmartGoalMonthYear(raw: string, year = getActiveAppraisalYear()): string {
  const s = String(raw ?? "").trim();
  if (!s) return "";
  const cleanYear = /^\d{4}$/.test(String(year ?? "").trim()) ? String(year).trim() : "2026";
  const options = getSmartGoalMonthYearOptions(cleanYear);
  const exact = options.find((o) => o.toLowerCase() === s.toLowerCase());
  if (exact) return exact;

  // Dukung format "Jan 2026", "Jan-26", "01 2026", "01/2026", "Desember", dsb.
  const monthAliases: Array<[RegExp, string]> = [
    [/^(jan(uari)?|0?1)\b/i, "Januari"],
    [/^(feb(ruari)?|0?2)\b/i, "Februari"],
    [/^(mar(et)?|0?3)\b/i, "Maret"],
    [/^(apr(il)?|0?4)\b/i, "April"],
    [/^(mei|may|0?5)\b/i, "Mei"],
    [/^(jun(i)?|0?6)\b/i, "Juni"],
    [/^(jul(i)?|0?7)\b/i, "Juli"],
    [/^(agu(stus)?|aug(ust)?|0?8)\b/i, "Agustus"],
    [/^(sep(tember)?|0?9)\b/i, "September"],
    [/^(okt(ober)?|oct(ober)?|10)\b/i, "Oktober"],
    [/^(nov(ember)?|11)\b/i, "November"],
    [/^(des(ember)?|dec(ember)?|12)\b/i, "Desember"],
  ];
  const normalizedSep = s.replace(/[-/]/g, " ").trim();
  for (const [rx, fullMonth] of monthAliases) {
    if (rx.test(normalizedSep)) {
      return `${fullMonth} ${cleanYear}`;
    }
  }
  return "";
}

export function normalizeSmartGoalColor(raw?: string | null): SmartGoalColorOption | "" {
  const s = String(raw ?? "").trim().toLowerCase();
  if (!s) return "";
  if (s === "emas" || s === "gold") return "Emas";
  if (s === "biru" || s === "blue") return "Biru";
  if (s === "hijau" || s === "green") return "Hijau";
  if (s === "merah" || s === "red") return "Merah";
  if (s === "kuning" || s === "yellow") return "Kuning";
  if (s === "hitam" || s === "black") return "Hitam";
  return "";
}

export function sanitizeSmartGoalNumericString(raw: string): string {
  return String(raw ?? "").replace(/[^0-9.,\-%]/g, "");
}

/** Memformat 1 poin Measurable ke kalimat standar bernomor sesuai tampilan sistem & Excel. */
export function formatSmartGoalMeasurablePointLine(pt: SmartGoalMeasurablePoint, idx: number): string {
  const prefix = String(pt.prefixText ?? "").trim();
  const val = String(pt.targetValue ?? "").trim();
  const suffix = String(pt.suffixText ?? "").trim();
  if (!prefix && !val && !suffix) return "";
  const isColor = pt.targetFormat === "color" || Boolean(normalizeSmartGoalColor(val));
  const polTag = isColor ? "" : ` [${pt.polaritas === "Minimize" ? "Minimize" : "Maximize"}]`;
  const prefixPart = prefix ? `${prefix}, ` : "";
  const suffixPart = suffix ? ` ${suffix}` : "";
  return `${idx + 1}. ${prefixPart}Target: ${val}${suffixPart}${polTag}`;
}

export function formatSmartGoalMeasurableVertical(points: SmartGoalMeasurablePoint[]): string {
  return points
    .map((pt, idx) => formatSmartGoalMeasurablePointLine(pt, idx))
    .filter(Boolean)
    .join("\n");
}

const LEGACY_TARGET_LABEL = "Target (data lama): ";

/** Tampilkan target naratif lama di Measurable tanpa mengubah data yang tersimpan. */
export function formatSmartGoalMeasurableForDisplay(goal: Pick<SmartGoal, "id" | "measurable" | "measurablePoints" | "target">): string {
  const points = parseSmartGoalMeasurablePoints(goal);
  if (points.length > 0) return formatSmartGoalMeasurableVertical(points);
  const measurable = String(goal.measurable ?? "");
  const target = String(goal.target ?? "");
  return target.trim() ? `${measurable}${measurable ? "\n" : ""}${LEGACY_TARGET_LABEL}${target}` : measurable;
}

/** Baca kembali format ekspor data lama tanpa menebak tipe atau mengubah target naratif. */
export function splitSmartGoalLegacyMeasurable(value: string): { measurable: string; target?: string } {
  const marker = `\n${LEGACY_TARGET_LABEL}`;
  if (value.startsWith(LEGACY_TARGET_LABEL)) {
    return { measurable: "", target: value.slice(LEGACY_TARGET_LABEL.length) };
  }
  const index = value.lastIndexOf(marker);
  return index < 0
    ? { measurable: value }
    : { measurable: value.slice(0, index), target: value.slice(index + marker.length) };
}

export function formatSmartGoalTargetSummaryFromPoints(points: SmartGoalMeasurablePoint[]): string {
  const filled = points.filter((pt) => String(pt.targetValue ?? "").trim() !== "");
  if (filled.length === 0) return "";
  return filled
    .map((pt, idx) => {
      const val = String(pt.targetValue ?? "").trim();
      const suffix = String(pt.suffixText ?? "").trim();
      const isColor = pt.targetFormat === "color" || Boolean(normalizeSmartGoalColor(val));
      const polSuffix = isColor ? " [Warna]" : ` [${pt.polaritas === "Minimize" ? "Minimize" : "Maximize"}]`;
      const body = `${val}${suffix ? ` ${suffix}` : ""}${polSuffix}`;
      return filled.length > 1 ? `${idx + 1}. ${body}` : body;
    })
    .join("\n");
}

/** Mengurai teks Measurable atau array measurablePoints menjadi poin terstruktur. */
export function parseSmartGoalMeasurablePoints(
  goal: Partial<Pick<SmartGoal, "id" | "measurable" | "measurablePoints" | "target">>,
): SmartGoalMeasurablePoint[] {
  if (Array.isArray(goal.measurablePoints) && goal.measurablePoints.length > 0) {
    return goal.measurablePoints.map((pt, idx) => {
      const colorMatch = normalizeSmartGoalColor(pt.targetValue);
      const fmt: SmartGoalTargetFormat = pt.targetFormat === "color" || Boolean(colorMatch) ? "color" : "numeric";
      return {
        id: pt.id ?? Number(goal.id || 1) * 10000 + idx + 1,
        prefixText: String(pt.prefixText ?? ""),
        targetFormat: fmt,
        targetValue: fmt === "color" ? (colorMatch || String(pt.targetValue ?? "")) : String(pt.targetValue ?? ""),
        suffixText: String(pt.suffixText ?? ""),
        polaritas: fmt === "numeric" ? (pt.polaritas === "Minimize" ? "Minimize" : "Maximize") : undefined,
      };
    });
  }
  const raw = String(goal.measurable ?? "").trim();
  if (!raw || !/target\s*:/i.test(raw)) return [];
  const rawLines = raw
    .split(/\r?\n|\s+(?=\d+[.)]\s+)/)
    .map((ln) => ln.replace(/^\s*(?:\d+[.)]|[-•*])\s*/, "").trim())
    .filter(Boolean);
  const parsed: SmartGoalMeasurablePoint[] = [];
  rawLines.forEach((line, idx) => {
    const m = line.match(/^(.*?)(?:,\s*|\s+|^)Target\s*:\s*([^\s,\[\]]+)(.*?)(?:\[\s*(Maximize|Minimize|Color|Warna)\s*\])?\s*$/i);
    if (!m) return;
    const prefixText = m[1].replace(/,\s*$/, "").trim();
    const rawVal = m[2].trim();
    const suffixText = m[3].trim();
    const bracketTag = String(m[4] ?? "").trim().toLowerCase();
    const colorCanon = normalizeSmartGoalColor(rawVal);
    const isColor = Boolean(colorCanon) || bracketTag === "color" || bracketTag === "warna";
    parsed.push({
      id: Number(goal.id || 1) * 10000 + idx + 1,
      prefixText,
      targetFormat: isColor ? "color" : "numeric",
      targetValue: isColor ? (colorCanon || rawVal) : sanitizeSmartGoalNumericString(rawVal),
      suffixText,
      polaritas: isColor ? undefined : bracketTag === "minimize" ? "Minimize" : "Maximize",
    });
  });
  return parsed;
}

/** Mengurai & memformat baris Timely (`Waktu awal: MM YYYY s/d Waktu selesai: MM YYYY <catatan>`). */
export function formatSmartGoalTimely(startMonth: string, endMonth: string, note: string): string {
  const s = String(startMonth ?? "").trim();
  const e = String(endMonth ?? "").trim();
  const n = String(note ?? "").trim();
  if (!s && !e && !n) return "";
  if (!s && !e) return n;
  const base = `Waktu awal: ${s || "—"} s/d Waktu selesai: ${e || "—"}`;
  return n ? `${base} ${n}` : base;
}

export function parseSmartGoalTimely(
  goal: Partial<Pick<SmartGoal, "timely" | "timelyStartMonth" | "timelyEndMonth" | "timelyNote">>,
  year = getActiveAppraisalYear(),
): { startMonth: string; endMonth: string; note: string; isStructured: boolean } {
  const directStart = normalizeSmartGoalMonthYear(goal.timelyStartMonth ?? "", year);
  const directEnd = normalizeSmartGoalMonthYear(goal.timelyEndMonth ?? "", year);
  if (directStart || directEnd || goal.timelyNote !== undefined) {
    return {
      startMonth: directStart,
      endMonth: directEnd,
      note: String(goal.timelyNote ?? ""),
      isStructured: Boolean(directStart || directEnd),
    };
  }
  const raw = String(goal.timely ?? "").trim();
  if (!raw) return { startMonth: "", endMonth: "", note: "", isStructured: false };
  const m = raw.match(
    /^\s*Waktu\s*awal\s*:\s*([A-Za-z0-9\-\/]+\s*\d{0,4})\s*s\/d\s*Waktu\s*selesai\s*:\s*([A-Za-z0-9\-\/]+\s*\d{0,4})\s*(.*)$/is,
  );
  if (m) {
    const sNorm = normalizeSmartGoalMonthYear(m[1].trim(), year);
    const eNorm = normalizeSmartGoalMonthYear(m[2].trim(), year);
    return {
      startMonth: sNorm,
      endMonth: eNorm,
      note: String(m[3] ?? "").trim(),
      isStructured: Boolean(sNorm || eNorm),
    };
  }
  return { startMonth: "", endMonth: "", note: raw, isStructured: false };
}

/** Memecah & memformat daftar poin Bukti menjadi poin bernomor (`1. ...\n2. ...`). */
export function parseSmartGoalBuktiPoints(
  goal: Partial<Pick<SmartGoal, "bukti" | "buktiPoints">>,
): string[] {
  if (Array.isArray(goal.buktiPoints) && goal.buktiPoints.length > 0) {
    const nonEmpty = goal.buktiPoints.map((b) => String(b ?? "").trim()).filter(Boolean);
    if (nonEmpty.length > 0) return nonEmpty;
  }
  const raw = String(goal.bukti ?? "").trim();
  if (!raw) return [];
  return raw
    .split(/\r?\n|;\s*|\s+(?=\d+[.)]\s+)/)
    .map((line) => line.replace(/^\s*(?:\d+[.)]|[-•*])\s*/, "").trim())
    .filter(Boolean);
}

export function formatSmartGoalBuktiVertical(points: string[]): string {
  return points
    .map((p) => String(p ?? "").trim())
    .filter(Boolean)
    .map((p, idx) => `${idx + 1}. ${p}`)
    .join("\n");
}

/** Memecah teks Attainable atau array actionPlans menjadi daftar poin bersih (tanpa awalan nomor/bullet). */
export function parseSmartGoalAttainablePoints(
  goal: Partial<Pick<SmartGoal, "attainable" | "actionPlans">>,
): string[] {
  const fromPlans = Array.isArray(goal.actionPlans)
    ? goal.actionPlans.map((ap) => String(ap?.description ?? "").trim()).filter(Boolean)
    : [];
  if (fromPlans.length > 0) return fromPlans;
  const raw = String(goal.attainable ?? "").trim();
  if (!raw) return [];
  return raw
    .split(/\r?\n|;\s*|\s+(?=\d+[.)]\s+)/)
    .map((line) => line.replace(/^\s*(?:\d+[.)]|[-•*])\s*/, "").trim())
    .filter(Boolean);
}

/** Memformat daftar poin Attainable menjadi poin bernomor vertikal ke bawah (`1. ...\n2. ...\n3. ...`). */
export function formatSmartGoalAttainableVertical(points: string[]): string {
  return points
    .map((p) => String(p ?? "").trim())
    .filter(Boolean)
    .map((p, idx) => `${idx + 1}. ${p}`)
    .join("\n");
}

/** Menormalisasi daftar SMART Goals agar `attainable` dan `actionPlans` selalu sinkron dalam format poin bernomor ke bawah. */
export function normalizeSmartGoalsList(goals: SmartGoal[]): SmartGoal[] {
  const activeYear = getActiveAppraisalYear();
  return goals.map((g, gi) => {
    const pts = parseSmartGoalAttainablePoints(g);
    const existingPlans = Array.isArray(g.actionPlans) ? g.actionPlans : [];
    const syncedPlans =
      pts.length > 0
        ? pts.map((desc, idx) => ({
            id: existingPlans[idx]?.id ?? (Number(g.id || gi + 1) * 1000 + idx + 1),
            description: desc,
          }))
        : existingPlans.length > 0
          ? existingPlans
          : [{ id: Number(g.id || gi + 1) * 1000 + 1, description: "" }];
    const formattedAttainable =
      pts.length > 0 ? formatSmartGoalAttainableVertical(pts) : String(g.attainable ?? "");

    const mPts = parseSmartGoalMeasurablePoints(g);
    const hasFilledMPts = mPts.some((p) => p.prefixText.trim() || p.targetValue.trim() || p.suffixText.trim());
    const formattedMeasurable = hasFilledMPts
      ? formatSmartGoalMeasurableVertical(mPts)
      : String(g.measurable ?? "");
    const derivedTarget = formatSmartGoalTargetSummaryFromPoints(mPts);
    const effectiveTarget = derivedTarget || String(g.target ?? "");

    const timelyParsed = parseSmartGoalTimely(g, activeYear);
    const formattedTimely = timelyParsed.isStructured
      ? formatSmartGoalTimely(timelyParsed.startMonth, timelyParsed.endMonth, timelyParsed.note)
      : String(g.timely ?? "");

    const bPts = parseSmartGoalBuktiPoints(g);
    const formattedBukti = bPts.length > 0 ? formatSmartGoalBuktiVertical(bPts) : String(g.bukti ?? "");

    return {
      ...g,
      label: g.label || `Goals ${gi + 1}`,
      measurable: formattedMeasurable,
      attainable: formattedAttainable,
      timely: formattedTimely,
      bukti: formattedBukti,
      target: effectiveTarget,
      actionPlans: syncedPlans,
      ...(mPts.length > 0 ? { measurablePoints: mPts } : {}),
      ...(timelyParsed.isStructured
        ? {
            timelyStartMonth: timelyParsed.startMonth,
            timelyEndMonth: timelyParsed.endMonth,
            timelyNote: timelyParsed.note,
          }
        : {}),
      ...(bPts.length > 0 ? { buktiPoints: bPts } : {}),
    };
  });
}

/** Mengekstrak target terstruktur efektif per Goal untuk dievaluasi di SMART Goals Measurement. */
export function resolveEffectiveGoalTargets(goal: SmartGoal): SmartGoalMeasurablePoint[] {
  const parsed = parseSmartGoalMeasurablePoints(goal).filter(
    (pt) => String(pt.targetValue ?? "").trim() !== "" || String(pt.prefixText ?? "").trim() !== "",
  );
  if (parsed.length > 0) return parsed;
  const rawTarget = String(goal.target ?? "").trim();
  const colorMatch = normalizeSmartGoalColor(rawTarget);
  if (colorMatch) {
    return [
      {
        id: Number(goal.id || 1) * 10000 + 1,
        prefixText: goal.measurable || goal.specific || "",
        targetFormat: "color",
        targetValue: colorMatch,
        suffixText: "",
      },
    ];
  }
  const numMatch = rawTarget.match(/-?\d[\d.,]*%?/);
  return [
    {
      id: Number(goal.id || 1) * 10000 + 1,
      prefixText: goal.measurable || "",
      targetFormat: "numeric",
      targetValue: numMatch ? numMatch[0] : rawTarget,
      suffixText: numMatch ? rawTarget.replace(numMatch[0], "").trim() : "",
      polaritas: /minimize|maksimal|<=|<\s*\d|nol\s*insiden/i.test(`${goal.measurable} ${rawTarget}`)
        ? "Minimize"
        : "Maximize",
    },
  ];
}

/** Menghitung % Achievement untuk 1 poin Target vs Aktual sesuai format (Numeric Polaritas vs Color 0%/100%). */
export function computeSmartGoalPointAchievementPct(
  pt: SmartGoalMeasurablePoint,
  actualRaw?: string | null,
): number | null {
  const raw = String(actualRaw ?? "").trim();
  if (!raw) return null;
  const colorTarget = normalizeSmartGoalColor(pt.targetValue);
  if (pt.targetFormat === "color" || Boolean(colorTarget)) {
    const actColor = normalizeSmartGoalColor(raw);
    if (!actColor || !colorTarget) return null;
    return actColor === colorTarget ? 100 : 0;
  }
  const actNum = parseFlexibleKpiNumber(raw);
  const tgtNum = parseFlexibleKpiNumber(pt.targetValue);
  if (actNum === null || tgtNum === null) return null;
  if (pt.polaritas === "Minimize") {
    if (actNum <= tgtNum) return 100;
    if (tgtNum <= 0 || actNum <= 0) return 0;
    return Math.min(99.99, Math.max(0, Math.round((tgtNum / actNum) * 10000) / 100));
  }
  // Maximize: sama dengan atau lebih besar dari target => 100% (Tercapai), kurang dari target => < 100% (Tidak Tercapai)
  if (actNum >= tgtNum) return 100;
  if (tgtNum <= 0) return 0;
  return Math.min(99.99, Math.max(0, Math.round((actNum / tgtNum) * 10000) / 100));
}

/** Menghitung % Achievement keseluruhan & status pencapaian otomatis (`Tercapai` bila 100%, `Tidak Tercapai` bila < 100%). */
export function evaluateGoalTargetVsActual(
  goal: SmartGoal,
  pointActuals: Record<number, string> | undefined,
  legacyActual: string | undefined,
  realizationStatus?: string,
): {
  targets: SmartGoalMeasurablePoint[];
  resolvedPointActuals: Record<number, string>;
  combinedActualText: string;
  perPointPct: Array<number | null>;
  achievementPctNum: number | null;
  achievementPctStr: string;
  autoStatus: "" | "Tercapai" | "Tidak Tercapai";
} {
  const targets = resolveEffectiveGoalTargets(goal);
  const legacyLines = String(legacyActual ?? "")
    .split(/\r?\n/)
    .map((l) => l.replace(/^\s*\d+[.)]\s*/, "").trim())
    .filter(Boolean);
  const resolvedPointActuals: Record<number, string> = {};
  targets.forEach((pt, idx) => {
    const explicit = pointActuals?.[idx] ?? pointActuals?.[pt.id];
    if (explicit !== undefined) {
      resolvedPointActuals[idx] = explicit;
    } else if (targets.length === 1 && legacyActual) {
      resolvedPointActuals[idx] = String(legacyActual).trim();
    } else if (legacyLines[idx]) {
      resolvedPointActuals[idx] = legacyLines[idx];
    } else {
      resolvedPointActuals[idx] = "";
    }
  });

  const nonEmptyActualParts = targets
    .map((_, idx) => String(resolvedPointActuals[idx] ?? "").trim())
    .filter(Boolean);
  const combinedActualText =
    nonEmptyActualParts.length === 0
      ? ""
      : targets.length === 1
      ? String(resolvedPointActuals[0] ?? "").trim()
      : targets
          .map((_, idx) => `${idx + 1}. ${String(resolvedPointActuals[idx] ?? "").trim() || "—"}`)
          .join("\n");

  if (realizationStatus === "Tidak Terwujud") {
    return {
      targets,
      resolvedPointActuals,
      combinedActualText,
      perPointPct: targets.map(() => 0),
      achievementPctNum: 0,
      achievementPctStr: "0",
      autoStatus: "Tidak Tercapai",
    };
  }

  const perPointPct = targets.map((pt, idx) =>
    computeSmartGoalPointAchievementPct(pt, resolvedPointActuals[idx]),
  );
  const allComputed = targets.length > 0 && perPointPct.every((v): v is number => v !== null);
  if (!allComputed) {
    return {
      targets,
      resolvedPointActuals,
      combinedActualText,
      perPointPct,
      achievementPctNum: null,
      achievementPctStr: "",
      autoStatus: "",
    };
  }
  const allHundred = perPointPct.every((v) => v >= 100);
  const rawAvg = perPointPct.reduce((s, v) => s + (v ?? 0), 0) / perPointPct.length;
  const pctNum = allHundred ? 100 : Math.min(99.99, Math.round(rawAvg * 100) / 100);
  const pctStr = Number.isInteger(pctNum) ? String(pctNum) : String(Number(pctNum.toFixed(2)));
  return {
    targets,
    resolvedPointActuals,
    combinedActualText,
    perPointPct,
    achievementPctNum: pctNum,
    achievementPctStr: pctStr,
    autoStatus: pctNum >= 100 ? "Tercapai" : "Tidak Tercapai",
  };
}

/**
 * Menyelaraskan isi SMART Goals Measurement (`StoredCheckInEntry[]`) dengan SMART Goals Setting terbaru:
 * - Menghapus goal Measurement lama yang sudah tidak ada di Setting terbaru
 * - Menghapus status/progress/kendala/evidence pada poin Attainable lama yang dihapus atau berubah deskripsinya
 * - Me-reset status Target vs Actual apabila kalimat Target pada Setting berubah
 */
export function reconcileCheckInEntriesWithGoals(
  latestGoals: SmartGoal[],
  prevGoals: SmartGoal[] | null,
  existingEntries: StoredCheckInEntry[],
): StoredCheckInEntry[] {
  if (!Array.isArray(latestGoals) || latestGoals.length === 0) return [];
  const prevGoalMap = new Map<number, SmartGoal>((prevGoals ?? []).map((g) => [g.id, g]));
  const out: StoredCheckInEntry[] = [];

  for (const g of latestGoals) {
    const prevEntry = existingEntries.find((e) => e.goalId === g.id);
    if (!prevEntry) continue;
    const prevGoal = prevGoalMap.get(g.id);
    const prevApDescById = new Map<number, string>(
      (prevGoal?.actionPlans ?? []).map((ap) => [ap.id, String(ap.description ?? "").trim()]),
    );
    const nextStatuses: Record<number, string> = {};
    const nextProgress: Record<number, number> = {};
    const nextKendala: Record<number, string> = {};
    const nextAlasanBatal: Record<number, string> = {};
    const nextEvidence: Record<number, StoredSmartGoalEvidenceFile[]> = {};

    for (const ap of g.actionPlans ?? []) {
      const curDesc = String(ap.description ?? "").trim();
      const oldDesc = prevApDescById.get(ap.id);
      if (oldDesc !== undefined && oldDesc !== curDesc) continue;
      if (prevEntry.actionPlanStatuses?.[ap.id] !== undefined) {
        nextStatuses[ap.id] = prevEntry.actionPlanStatuses[ap.id];
      }
      if (prevEntry.actionPlanProgress?.[ap.id] !== undefined) {
        nextProgress[ap.id] = prevEntry.actionPlanProgress[ap.id];
      }
      if (prevEntry.actionPlanKendala?.[ap.id] !== undefined) {
        nextKendala[ap.id] = prevEntry.actionPlanKendala[ap.id];
      }
      if (prevEntry.actionPlanAlasanBatal?.[ap.id] !== undefined) {
        nextAlasanBatal[ap.id] = prevEntry.actionPlanAlasanBatal[ap.id];
      }
      if (prevEntry.actionPlanEvidence?.[ap.id] !== undefined) {
        nextEvidence[ap.id] = prevEntry.actionPlanEvidence[ap.id];
      }
    }

    const targetChanged =
      prevGoal !== undefined && String(prevGoal.target ?? "").trim() !== String(g.target ?? "").trim();

    // Rekonsiliasi evidence per poin Bukti apabila deskripsi poin Bukti masih sama
    const prevBuktiPts = prevGoal ? parseSmartGoalBuktiPoints(prevGoal) : [];
    const curBuktiPts = parseSmartGoalBuktiPoints(g);
    const nextBuktiPointEvidence: Record<number, StoredSmartGoalEvidenceFile[]> = {};
    if (!targetChanged && prevEntry.buktiPointEvidence) {
      curBuktiPts.forEach((bDesc, bIdx) => {
        if (prevBuktiPts[bIdx] === undefined || prevBuktiPts[bIdx] === bDesc) {
          if (prevEntry.buktiPointEvidence?.[bIdx]?.length) {
            nextBuktiPointEvidence[bIdx] = prevEntry.buktiPointEvidence[bIdx];
          }
        }
      });
    }

    out.push({
      goalId: g.id,
      actual: targetChanged ? "" : (prevEntry.actual ?? ""),
      pointActuals: targetChanged ? {} : (prevEntry.pointActuals ?? {}),
      achievement: targetChanged ? "" : (prevEntry.achievement ?? ""),
      achievementPct: targetChanged ? null : (prevEntry.achievementPct ?? null),
      kendala: prevEntry.kendala ?? "",
      rencanaLanjut: prevEntry.rencanaLanjut ?? "",
      actionPlanStatuses: nextStatuses,
      actionPlanProgress: nextProgress,
      actionPlanKendala: nextKendala,
      actionPlanAlasanBatal: nextAlasanBatal,
      actionPlanEvidence: nextEvidence,
      realizationStatus: targetChanged ? "" : (prevEntry.realizationStatus ?? ""),
      realizationFactor: targetChanged ? "" : (prevEntry.realizationFactor ?? ""),
      realizationReason: targetChanged ? "" : (prevEntry.realizationReason ?? ""),
      realizationEvidenceFiles: targetChanged ? [] : (prevEntry.realizationEvidenceFiles ?? []),
      targetAchievementStatus: targetChanged ? "" : (prevEntry.targetAchievementStatus ?? ""),
      achievementFactor: targetChanged ? "" : (prevEntry.achievementFactor ?? ""),
      alasanTidakTercapai: targetChanged ? "" : (prevEntry.alasanTidakTercapai ?? ""),
      evidenceFiles: targetChanged ? [] : (prevEntry.evidenceFiles ?? []),
      buktiPointEvidence: targetChanged ? {} : nextBuktiPointEvidence,
      inappropriateEvidenceByRole: targetChanged ? {} : (prevEntry.inappropriateEvidenceByRole ?? {}),
    });
  }

  return out;
}

export interface StoredSmartGoalEvidenceFile {
  name: string;
  size: number;
  type?: string;
  url?: string;
  dataUrl?: string;
  buktiPointIndex?: number;
}

let _cachedGoalsByEmpRaw: string | null | undefined = undefined;
let _cachedGoalsByEmpMap: Record<string, SmartGoal[]> = {};
let _cachedCheckinByEmpRaw: string | null | undefined = undefined;
let _cachedCheckinByEmpMap: Record<string, StoredCheckInEntry[]> = {};

function readGoalsByEmpMap(): Record<string, SmartGoal[]> {
  try {
    const raw = safeGetLocalRaw(GOALS_BY_EMP_KEY);
    if (_cachedGoalsByEmpRaw === raw) {
      return { ..._cachedGoalsByEmpMap };
    }
    const parsed = raw ? (JSON.parse(raw) as Record<string, SmartGoal[]>) ?? {} : {};
    _cachedGoalsByEmpRaw = raw;
    _cachedGoalsByEmpMap = parsed;
    return { ...parsed };
  } catch {
    return {};
  }
}

function readCheckinByEmpMap(): Record<string, StoredCheckInEntry[]> {
  try {
    const raw = safeGetLocalRaw(CHECKIN_BY_EMP_KEY);
    if (_cachedCheckinByEmpRaw === raw) {
      return { ..._cachedCheckinByEmpMap };
    }
    const parsed = raw ? (JSON.parse(raw) as Record<string, StoredCheckInEntry[]>) ?? {} : {};
    _cachedCheckinByEmpRaw = raw;
    _cachedCheckinByEmpMap = parsed;
    return { ...parsed };
  } catch {
    return {};
  }
}

export function saveSubmittedGoals(
  goals: SmartGoal[],
  options?: { submitWorkflow?: boolean; employeeId?: string; ownerName?: string },
): void {
  try {
    const activeUser = getActiveUser();
    const empId = options?.employeeId ?? activeUser.employeeId;
    const normId = normalizeEmployeeId(empId);
    const isDelegated = normId !== normalizeEmployeeId(activeUser.employeeId);
    const actorLabel = isDelegated && options?.ownerName
      ? `${activeUser.name} | atas nama ${options.ownerName}`
      : activeUser.name;
    const isFinalSubmit = options?.submitWorkflow ?? true;
    const normalizedGoals = normalizeSmartGoalsList(goals);
    const map = readGoalsByEmpMap();
    const prevGoalsForEmp = map[normId] ?? null;
    map[normId] = normalizedGoals;
    safeSetLocalJson(GOALS_BY_EMP_KEY, map);
    void mergeKvMapRecord(GOALS_BY_EMP_KEY, normId, normalizedGoals);

    // Sinkronkan & gantikan data Measurement lama agar selalu sesuai dengan SMART Goals Setting terbaru milik user ini
    const checkinMap = readCheckinByEmpMap();
    const existingCheckins = loadCheckInEntries(empId);
    const syncedCheckins = reconcileCheckInEntriesWithGoals(normalizedGoals, prevGoalsForEmp, existingCheckins);
    checkinMap[normId] = syncedCheckins;
    safeSetLocalJson(CHECKIN_BY_EMP_KEY, checkinMap);
    void mergeKvMapRecord(CHECKIN_BY_EMP_KEY, normId, syncedCheckins);

    let nextDecisionsForEmp = loadApprovalDecisions(empId);
    if (isFinalSubmit) {
      // Saat SMART Goals Setting baru/revisi di-submit, bersihkan status approval Measurement lama agar tidak menyisakan history usang
      resetWorkflowPhaseForEmployee(empId, "SMART Goals", "measurement", "2026");
      const remainingAllDecs = loadApprovalDecisions().filter(
        (d) => normalizeEmployeeId(d.employeeId) !== normId,
      );
      safeSetLocalJson(APPROVAL_KEY, remainingAllDecs);
      nextDecisionsForEmp = [];
    }

    void syncToSupabase({
      kind: "smart-goals",
      employeeId: empId,
      period: "2026",
      goals: normalizedGoals,
      checkinEntries: syncedCheckins,
      approvalDecisions: nextDecisionsForEmp,
      status: isFinalSubmit ? "Submitted-Setting" : "Draft-Setting",
      audit: {
        userId: activeUser.employeeId,
        userName: actorLabel,
        action: isFinalSubmit ? "Create" : "Update",
        module: "SMART Goals",
        subModule: "SMART Goals Setting",
        description: isFinalSubmit
          ? `Submitted ${normalizedGoals.length} SMART Goals for approval (${empId}) by ${actorLabel}`
          : `Saved SMART Goals draft (${normalizedGoals.length} goals) for ${empId} by ${actorLabel}`,
      },
    });
    if (isFinalSubmit) {
      submitWorkflowModule("SMART Goals", "setting", formatTodayDDMMYYYY(), empId);
    }
  } catch {
    // ignore storage errors
  }
}

export function loadSubmittedGoals(employeeId?: string): SmartGoal[] | null {
  try {
    const rawTarget = employeeId !== undefined ? employeeId : getActiveUser().employeeId;
    if (!String(rawTarget ?? "").trim()) return null;
    const candidates = buildEmployeeIdMatchSet(rawTarget);
    candidates.add(normalizeEmployeeId(rawTarget));
    const map = readGoalsByEmpMap();
    for (const k of candidates) {
      if (Array.isArray(map[k]) && map[k].length > 0) {
        return normalizeSmartGoalsList(map[k]);
      }
    }
    const lower = new Set(Array.from(candidates).map((c) => c.toLowerCase()));
    for (const [k, v] of Object.entries(map)) {
      if (lower.has(k.toLowerCase()) && Array.isArray(v) && v.length > 0) {
        return normalizeSmartGoalsList(v);
      }
    }
    return null;
  } catch {
    return null;
  }
}

export function clearSubmittedGoals(employeeId?: string): void {
  try {
    const normId = normalizeEmployeeId(employeeId ?? getActiveUser().employeeId);
    const map = readGoalsByEmpMap();
    delete map[normId];
    savePersistedState(GOALS_BY_EMP_KEY, map);
  } catch {
    // ignore
  }
}

// ─── Check-in entries persistence ─────────────────────────────────────────────

export interface StoredCheckInEntry {
  goalId: number;
  actual: string;
  /** Nilai aktual per indeks poin Measurable (0, 1, 2, ...) */
  pointActuals?: Record<number, string>;
  achievement: string;
  achievementPct?: number | null;
  kendala: string;
  rencanaLanjut: string;
  /** action plan id → status string */
  actionPlanStatuses: Record<number, string>;
  /** action plan id → progress percent (0-100) */
  actionPlanProgress: Record<number, number>;
  /** action plan id → kendala text */
  actionPlanKendala: Record<number, string>;
  /** action plan id → alasan batal text */
  actionPlanAlasanBatal?: Record<number, string>;
  /** action plan id → evidence files */
  actionPlanEvidence?: Record<number, StoredSmartGoalEvidenceFile[]>;
  /** Realization Goals Status: "Terwujud" | "Tidak Terwujud" */
  realizationStatus?: string;
  /** Faktor Internal | Faktor Eksternal ketika Tidak Terwujud */
  realizationFactor?: string;
  /** Alasan ketika Tidak Terwujud */
  realizationReason?: string;
  /** Evidence files untuk Realization Goals Status */
  realizationEvidenceFiles?: StoredSmartGoalEvidenceFile[];
  targetAchievementStatus: string;
  /** Faktor Internal | Faktor Eksternal ketika Tidak Tercapai */
  achievementFactor?: string;
  alasanTidakTercapai: string;
  /** goal-level target vs actual evidence files */
  evidenceFiles?: StoredSmartGoalEvidenceFile[];
  /** Evidence per indeks poin Bukti (0, 1, 2, ...) pada Achievement Target Status */
  buktiPointEvidence?: Record<number, StoredSmartGoalEvidenceFile[]>;
  /** Checkbox Approver "Evidence Tidak Sesuai" per role ("approver1" | "approver2") */
  inappropriateEvidenceByRole?: Partial<Record<"approver1" | "approver2", boolean>>;
}

export interface SmartGoalScoreBounds {
  min: number;
  max: number;
  label: string;
  hasEvidence: boolean;
  validEvidence: boolean;
}

/**
 * Menghitung batas minimal & maksimal nilai Approver per Goal sesuai aturan SMART Goals Measurement:
 * - Tidak Terwujud (& % Achievement === 0%): 0% – 0% (maks 0%)
 * - Terwujud & % Achievement < 30%: 0% – 20%
 * - Terwujud & 30% <= % Achievement <= 49%: dengan evidence valid 20% – 40%; tanpa evidence / Evidence Tidak Sesuai maks 20% (0% – 20%)
 * - Terwujud & 50% <= % Achievement <= 69%: dengan evidence valid 41% – 60%; tanpa evidence / Evidence Tidak Sesuai maks 20% (0% – 20%)
 * - Terwujud & 70% <= % Achievement <= 90%: dengan evidence valid 61% – 80%; tanpa evidence / Evidence Tidak Sesuai maks 20% (0% – 20%)
 * - Terwujud & % Achievement > 90%: dengan evidence valid 81% – 100%; tanpa evidence / Evidence Tidak Sesuai maks 20% (0% – 20%)
 */
export function computeSmartGoalApproverScoreBounds(
  entry?: Partial<StoredCheckInEntry> | null,
  evidenceInappropriate = false,
): SmartGoalScoreBounds {
  const realization = String(entry?.realizationStatus ?? "").trim();
  const parsedPct =
    entry?.achievementPct != null && Number.isFinite(Number(entry.achievementPct))
      ? Number(entry.achievementPct)
      : parseFloat(String(entry?.achievement ?? "").replace("%", "").replace(",", ".").trim());
  const hasNumericPct = Number.isFinite(parsedPct);
  const pct = hasNumericPct ? parsedPct : (entry?.targetAchievementStatus === "Tercapai" ? 100 : 0);
  const achEvCount = entry?.evidenceFiles?.length ?? 0;
  const realEvCount = entry?.realizationEvidenceFiles?.length ?? 0;
  const hasEvidence = achEvCount + realEvCount > 0;
  const validEvidence = hasEvidence && !evidenceInappropriate;

  if (realization === "Tidak Terwujud") {
    return { min: 0, max: 0, label: "0% (Tidak Terwujud)", hasEvidence, validEvidence };
  }

  if (realization === "Terwujud" || hasNumericPct || entry?.targetAchievementStatus) {
    if (pct < 30) {
      return { min: 0, max: 20, label: "0% – 20% (Capaian < 30%)", hasEvidence, validEvidence };
    }
    if (!validEvidence) {
      return {
        min: 0,
        max: 20,
        label: evidenceInappropriate ? "0% – 20% (Evidence Tidak Sesuai)" : "0% – 20% (Tanpa Evidence)",
        hasEvidence,
        validEvidence,
      };
    }
    if (pct <= 49) {
      return { min: 20, max: 40, label: "20% – 40% (Capaian 30%–49%)", hasEvidence, validEvidence };
    }
    if (pct <= 69) {
      return { min: 41, max: 60, label: "41% – 60% (Capaian 50%–69%)", hasEvidence, validEvidence };
    }
    if (pct <= 90) {
      return { min: 61, max: 80, label: "61% – 80% (Capaian 70%–90%)", hasEvidence, validEvidence };
    }
    return { min: 81, max: 100, label: "81% – 100% (Capaian > 90%)", hasEvidence, validEvidence };
  }

  return { min: 0, max: 100, label: "0% – 100%", hasEvidence, validEvidence };
}

export function saveGoalEvidenceInappropriateFlag(
  employeeId: string,
  goalId: number,
  role: "approver1" | "approver2",
  inappropriate: boolean,
): void {
  try {
    const existing = loadCheckInEntries(employeeId);
    const next = existing.map((e) =>
      e.goalId === goalId
        ? {
            ...e,
            inappropriateEvidenceByRole: {
              ...(e.inappropriateEvidenceByRole ?? {}),
              [role]: inappropriate,
            },
          }
        : e,
    );
    saveCheckInEntries(next, { submitWorkflow: false, employeeId });
  } catch {
    // ignore
  }
}

export function saveCheckInEntries(
  entries: StoredCheckInEntry[],
  options?: { submitWorkflow?: boolean; employeeId?: string },
): void {
  try {
    const activeUser = getActiveUser();
    const empId = options?.employeeId ?? activeUser.employeeId;
    const normId = normalizeEmployeeId(empId);
    const isFinalSubmit = Boolean(options?.submitWorkflow);
    const map = readCheckinByEmpMap();
    map[normId] = entries;
    savePersistedState(CHECKIN_BY_EMP_KEY, map, {
      kind: "smart-goals",
      employeeId: empId,
      period: "2026",
      goals: loadSubmittedGoals(empId) ?? [],
      checkinEntries: entries,
      approvalDecisions: loadApprovalDecisions(empId),
      status: isFinalSubmit ? "Submitted-Measurement" : "Draft-Measurement",
      ...(isFinalSubmit
        ? {
            audit: {
              action: "Update",
              module: "SMART Goals",
              subModule: "SMART Goals Measurement",
              description: `Submitted SMART Goals Measurement check-in (${entries.length} goals) by ${activeUser.name} (${empId})`,
            },
          }
        : {}),
    });
    // Hanya trigger workflow & notifikasi saat tombol Submit Measurement diklik (1x saja)
    if (isFinalSubmit) {
      saveApprovalDecisions(
        loadApprovalDecisions().filter(
          (decision) => normalizeEmployeeId(decision.employeeId) !== normId,
        ),
        empId,
      );
      submitWorkflowModule("SMART Goals", "measurement", formatTodayDDMMYYYY(), empId);
    }
  } catch { /* ignore */ }
}

export function loadCheckInEntries(employeeId?: string): StoredCheckInEntry[] {
  try {
    const rawTarget = employeeId !== undefined ? employeeId : getActiveUser().employeeId;
    if (!String(rawTarget ?? "").trim()) return [];
    const candidates = buildEmployeeIdMatchSet(rawTarget);
    candidates.add(normalizeEmployeeId(rawTarget));
    const map = readCheckinByEmpMap();
    for (const k of candidates) {
      if (Array.isArray(map[k])) return map[k];
    }
    const lower = new Set(Array.from(candidates).map((c) => c.toLowerCase()));
    for (const [k, v] of Object.entries(map)) {
      if (lower.has(k.toLowerCase()) && Array.isArray(v)) return v;
    }
    return [];
  } catch {
    return [];
  }
}

// ─── Approval decisions persistence ───────────────────────────────────────────

const APPROVAL_KEY = "sg_approval_decisions_v1";

export type ApprovalDecisionStatus = "Pending Review" | "Approved" | "Needs Revision";

export interface StoredApprovalDecision {
  approverName: string;
  approverRole: string;
  approverLevel: number; // 1 = atasan langsung, 2 = HR/manager, etc.
  status: ApprovalDecisionStatus;
  feedback: string;
  score: string; // nilai/score (e.g. "85", "90")
  reviewedDate: string;
  employeeId: string;
}

export function saveApprovalDecisions(decisions: StoredApprovalDecision[], targetEmployeeId?: string): void {
  try {
    const empId = targetEmployeeId?.trim();
    if (empId) {
      const normId = normalizeEmployeeId(empId);
      const empDecisions = decisions.filter((d) => normalizeEmployeeId(d.employeeId) === normId);
      savePersistedState(APPROVAL_KEY, decisions, {
        kind: "smart-goals",
        employeeId: empId,
        period: "2026",
        goals: loadSubmittedGoals(empId) ?? [],
        checkinEntries: loadCheckInEntries(empId),
        approvalDecisions: empDecisions,
        status: "Reviewed",
      });
    } else {
      savePersistedState(APPROVAL_KEY, decisions);
    }
  } catch { /* ignore */ }
}

export function loadApprovalDecisions(employeeId?: string): StoredApprovalDecision[] {
  try {
    const raw = safeGetLocalRaw(APPROVAL_KEY);
    if (!raw) return [];
    const all = JSON.parse(raw) as StoredApprovalDecision[];
    if (!employeeId) return all;
    const normId = normalizeEmployeeId(employeeId);
    return all.filter((d) => normalizeEmployeeId(d.employeeId) === normId);
  } catch {
    return [];
  }
}

export function upsertApprovalDecision(decision: StoredApprovalDecision): void {
  const current = loadApprovalDecisions();
  const normId = normalizeEmployeeId(decision.employeeId);
  const idx = current.findIndex(
    (d) => normalizeEmployeeId(d.employeeId) === normId && d.approverLevel === decision.approverLevel
  );
  const normalizedDecision: StoredApprovalDecision = {
    ...decision,
    employeeId: normId,
  };
  if (idx >= 0) {
    current[idx] = normalizedDecision;
  } else {
    current.push(normalizedDecision);
  }
  saveApprovalDecisions(current, decision.employeeId);
}
