import {
  loadPersistedState,
  mergeKvMapRecord,
  refreshKvKeysFromBackend,
  safeGetLocalRaw,
  safeSetLocalJson,
  savePersistedState,
} from "../services/supabaseClient";
import {
  getActiveUser,
  getAuthorizedSubordinates,
  isAdminOrHrIcfRole,
  isExcludedFromAppraisalCalibration,
  isSameCompanyUnit,
  loadManagedUsers,
  resolveUserAllowedModules,
  RSUP_GROUP_COMPANIES,
  SAMBU_GROUP_COMPANIES,
  type ManagedUser,
} from "./authStore";
import { getMasterCompanyLocations } from "../pages/hr/settings/masterCompanyStore";
import {
  buildLiveCycleStepsFromActivation,
  getActiveAppraisalYear,
  loadLiveModuleActivationList,
} from "../pages/hr/ModuleActivation";
import {
  deriveFourStepDisplayStatus,
  loadWorkflowRecords,
  normalizeEmployeeId,
  type WorkflowRecord,
} from "../pages/shared/appraisalWorkflowStore";
import { getLiveTransactionalEmployeeById } from "../data/mockEmployees";
import { resolveGradeForScore } from "../pages/shared/scoringWeightStore";
import { loadFeedbackSubmissions } from "../pages/shared/interDepartmentFeedbackStore";
import { loadGroupSoyApprovals } from "./calibrationSoyStore";
import { formatTodayDDMMYYYY } from "../utils/dateFormat";
import type { MasterKpiFormatsStore } from "../pages/hr/settings/masterKpiStore";

export const CYCLE_MGMT_KEY = "pa_cycle_mgmt_v1";
export const CYCLE_ARCHIVES_KEY = "pa_cycle_archives_v1";
export const CYCLE_UPDATED_EVENT = "pa-cycle-updated";

export interface CycleManagementState {
  activeCycleYear: string;
  isCycleClosed: boolean;
  closedAt?: string;
  closedBy?: string;
  cycleStartDate: string;
  settingEnd: string;
  measurementEnd: string;
  evaluationEnd: string;
  dialogueEnd: string;
  selectedUnits: Record<string, boolean>;
  archivedYears?: string[];
  initializedNextYear?: string;
  initialized2027?: boolean;
}

export interface ArchivedEmployeeModuleEntry {
  module: string;
  score: number;
  grade: string;
  status: "Completed" | "Pending";
}

export interface ArchivedEmployeeCycleRecord {
  employeeId: string;
  normEmployeeId: string;
  name: string;
  company: string;
  division: string;
  department: string;
  bagian: string;
  position: string;
  role: string;
  groupings: string;
  regNoAp1?: string;
  regNoAp2?: string;
  totalScore: number;
  grade: string;
  kpiScore: number;
  smartGoalsScore: number;
  appraisalFormScore: number;
  managerialSkillScore: number;
  projectScore: number;
  managementInterviewScore: number;
  modulesCompletedCount: number;
  modulesTotalCount: number;
  moduleBreakdown: ArchivedEmployeeModuleEntry[];
  kpiSettingItems: Array<Record<string, unknown>>;
  kpiTracking: {
    months: Array<{ id: string; label: string; cells?: Record<string, string> }>;
    cellsMap: Record<string, Record<string, string>>;
  };
  smartGoals: Array<Record<string, unknown>>;
  smartGoalsCheckIn: Array<Record<string, unknown>>;
  rcas: Array<Record<string, unknown>>;
  workflows: WorkflowRecord[];
}

export interface ArchivedCycleSnapshot {
  version: 1;
  year: string;
  periodLabel: string;
  archivedAt: string;
  archivedBy: string;
  totalEmployees: number;
  evaluatedEmployees: number;
  completionRate: number;
  avgScore: number;
  topGrade: string;
  gradeDistribution: Array<{ grade: string; count: number; pct: number; color: string }>;
  calibrationStatus: string;
  managementInterviewStatus: string;
  participatingUnits: string[];
  employeesByNormId: Record<string, ArchivedEmployeeCycleRecord>;
  kpiBusinessSettingByScope: Record<string, Array<Record<string, unknown>>>;
  kpiBusinessStatusByScope: Record<string, Record<string, unknown>>;
  kpiBusinessTrackingMonthsByScope: Record<string, Array<{ id: string; label: string; cells?: Record<string, string> }>>;
  kpiBusinessTrackingCellsByScope: Record<string, Record<string, Record<string, string>>>;
  kpiBusinessTrackingStatusByScope: Record<string, Record<string, unknown>>;
  masterKpiFormats?: MasterKpiFormatsStore<Record<string, unknown>>;
}

export interface LiveCyclePhaseInfo {
  id: "setting" | "measurement" | "evaluation" | "dialogue";
  label: string;
  period: string;
  status: "completed" | "in-progress" | "upcoming";
  moduleProgress: Array<{
    label: string;
    completed: number;
    eligible: number;
    pct: number;
  }>;
}

export interface LiveCycleOverview {
  activeYear: string;
  nextYear: string;
  isClosed: boolean;
  totalEligibleEmployees: number;
  evaluatedEmployees: number;
  overallCompletionPct: number;
  companyAvgScore: number;
  topGrade: string;
  gradeDistribution: Array<{ grade: string; count: number; pct: number; color: string }>;
  phases: LiveCyclePhaseInfo[];
  currentPhase: LiveCyclePhaseInfo;
  nextPhase: LiveCyclePhaseInfo | null;
  availableUnitNames: string[];
}

const GRADE_ORDER = ["A+", "A", "B+", "B", "C", "D"];
const GRADE_BAR_COLOR: Record<string, string> = {
  "A+": "bg-purple-500",
  A: "bg-blue-500",
  "B+": "bg-teal-500",
  B: "bg-emerald-500",
  C: "bg-amber-400",
  D: "bg-rose-400",
};

export function getAvailableCompanyUnitsForCycle(): string[] {
  const dyn = getMasterCompanyLocations()
    .map((loc) => String(loc.company ?? "").trim())
    .filter(Boolean);
  if (dyn.length > 0) return Array.from(new Set(dyn));
  return Array.from(new Set([...RSUP_GROUP_COMPANIES, ...SAMBU_GROUP_COMPANIES]));
}

export function loadCycleManagementState(): CycleManagementState {
  const activeYr = getActiveAppraisalYear();
  const nextYr = Number(activeYr) + 1;
  const unitList = getAvailableCompanyUnitsForCycle();
  const defaultSelected: Record<string, boolean> = {};
  unitList.forEach((u) => {
    defaultSelected[u] = true;
  });
  const fallback: CycleManagementState = {
    activeCycleYear: activeYr,
    isCycleClosed: false,
    cycleStartDate: `${nextYr}-02-01`,
    settingEnd: `${nextYr}-03-31`,
    measurementEnd: `${nextYr}-11-16`,
    evaluationEnd: `${nextYr + 1}-01-16`,
    dialogueEnd: `${nextYr + 1}-02-16`,
    selectedUnits: defaultSelected,
    archivedYears: [],
  };
  const stored = loadPersistedState<Partial<CycleManagementState>>(CYCLE_MGMT_KEY, fallback);
  const mergedUnits: Record<string, boolean> = { ...defaultSelected };
  if (stored.selectedUnits && typeof stored.selectedUnits === "object") {
    for (const [k, v] of Object.entries(stored.selectedUnits)) {
      mergedUnits[k] = Boolean(v);
    }
  }
  return {
    ...fallback,
    ...stored,
    activeCycleYear: String(stored.activeCycleYear || activeYr),
    selectedUnits: mergedUnits,
    archivedYears: Array.isArray(stored.archivedYears) ? stored.archivedYears.map(String) : [],
  };
}

export function loadAllCycleArchives(): Record<string, ArchivedCycleSnapshot> {
  try {
    const raw = safeGetLocalRaw(CYCLE_ARCHIVES_KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
      return parsed as Record<string, ArchivedCycleSnapshot>;
    }
  } catch {
    // ignore
  }
  return {};
}

export function loadCycleArchiveSnapshot(year: string | number): ArchivedCycleSnapshot | undefined {
  const archives = loadAllCycleArchives();
  return archives[String(year).trim()];
}

export function loadEmployeeCycleArchive(
  year: string | number,
  employeeId: string,
): ArchivedEmployeeCycleRecord | undefined {
  const snap = loadCycleArchiveSnapshot(year);
  if (!snap?.employeesByNormId) return undefined;
  const norm = normalizeEmployeeId(employeeId);
  return (
    snap.employeesByNormId[norm] ??
    Object.values(snap.employeesByNormId).find(
      (e) => e.employeeId.trim().toLowerCase() === employeeId.trim().toLowerCase(),
    )
  );
}

export async function refreshCycleArchivesFromBackend(): Promise<void> {
  try {
    await refreshKvKeysFromBackend([CYCLE_MGMT_KEY, CYCLE_ARCHIVES_KEY]);
    if (typeof window !== "undefined") {
      window.dispatchEvent(new Event(CYCLE_UPDATED_EVENT));
    }
  } catch {
    // ignore
  }
}

export function getAvailableAppraisalYears(): string[] {
  const state = loadCycleManagementState();
  const archives = loadAllCycleArchives();
  const yearSet = new Set<string>([String(state.activeCycleYear || getActiveAppraisalYear())]);
  (state.archivedYears ?? []).forEach((y) => {
    if (/^\d{4}$/.test(String(y).trim())) yearSet.add(String(y).trim());
  });
  Object.keys(archives).forEach((y) => {
    if (/^\d{4}$/.test(y.trim())) yearSet.add(y.trim());
  });
  for (const wf of loadWorkflowRecords()) {
    if (wf?.year && /^\d{4}$/.test(String(wf.year).trim())) {
      yearSet.add(String(wf.year).trim());
    }
  }
  return Array.from(yearSet).sort((a, b) => Number(b) - Number(a));
}

/**
 * Menghitung statistik & progres aktual siklus aktif langsung dari transaksi nyata di sistem.
 */
export function computeLiveCycleOverview(targetYear?: string): LiveCycleOverview {
  const state = loadCycleManagementState();
  const activeYear = String(targetYear || state.activeCycleYear || getActiveAppraisalYear());
  const nextYear = String(Number(activeYear) + 1);
  const allUsers = loadManagedUsers();
  const eligibleUsers = allUsers.filter(
    (u) => u.status === "Active" && Boolean(u.employeeId) && !isExcludedFromAppraisalCalibration(u),
  );
  const workflows = loadWorkflowRecords().filter((w) => String(w.year || activeYear) === activeYear);
  const wfByEmp = new Map<string, WorkflowRecord[]>();
  for (const w of workflows) {
    const n = normalizeEmployeeId(w.employeeId);
    const list = wfByEmp.get(n);
    if (list) list.push(w);
    else wfByEmp.set(n, [w]);
  }
  const idfSubs = loadFeedbackSubmissions();
  const soyMap = loadGroupSoyApprovals();

  const countModuleCompletion = (
    moduleGuard: (allowed: string[]) => boolean,
    isDoneForUser: (u: ManagedUser, recs: WorkflowRecord[]) => boolean,
  ) => {
    let eligible = 0;
    let completed = 0;
    for (const u of eligibleUsers) {
      const allowed = resolveUserAllowedModules(u);
      if (!moduleGuard(allowed)) continue;
      eligible++;
      const recs = wfByEmp.get(normalizeEmployeeId(u.employeeId)) ?? [];
      if (isDoneForUser(u, recs)) completed++;
    }
    const pct = eligible > 0 ? Math.round((completed / eligible) * 100) : 0;
    return { completed, eligible, pct };
  };

  const isFourValidated = (recs: WorkflowRecord[], mod: string, phase: "setting" | "measurement") =>
    recs.some((r) => r.module === mod && r.phase === phase && deriveFourStepDisplayStatus(r) === "Validated");

  const isTwoApproved = (recs: WorkflowRecord[], mod: string) =>
    recs.some((r) => {
      if (r.module !== mod) return false;
      const a2 = r.decisions.approver2?.status ?? "";
      return a2 === "Approved" || a2 === "Validated" || a2.startsWith("Assessed");
    });

  const kpiSetProg = countModuleCompletion(
    (a) => a.includes("KPI (Setting/Measurement)"),
    (_u, recs) => isFourValidated(recs, "KPI", "setting"),
  );
  const sgSetProg = countModuleCompletion(
    (a) => a.includes("SMART Goals (Setting/Measurement)"),
    (_u, recs) => isFourValidated(recs, "SMART Goals", "setting"),
  );
  const kpiTrkProg = countModuleCompletion(
    (a) => a.includes("KPI (Setting/Measurement)"),
    (_u, recs) =>
      isFourValidated(recs, "KPI", "measurement") ||
      recs.some((r) => r.module === "KPI" && r.phase === "measurement" && (r.validatedMonths?.length ?? 0) > 0),
  );
  const sgTrkProg = countModuleCompletion(
    (a) => a.includes("SMART Goals (Setting/Measurement)"),
    (_u, recs) => isFourValidated(recs, "SMART Goals", "measurement"),
  );
  const prjProg = countModuleCompletion(
    (a) => a.includes("Project Outside Job Scope"),
    (_u, recs) => isTwoApproved(recs, "Project"),
  );
  const afProg = countModuleCompletion(
    (a) => a.includes("Appraisals Form"),
    (_u, recs) => isTwoApproved(recs, "Appraisal Form"),
  );
  const msProg = countModuleCompletion(
    (a) => a.includes("Managerial Skill"),
    (_u, recs) => isTwoApproved(recs, "Managerial Skill"),
  );
  const idfProg = countModuleCompletion(
    (a) => a.includes("Inter-Departement Feedback"),
    (u, recs) => {
      if (isTwoApproved(recs, "Inter-Department Feedback")) return true;
      const norm = normalizeEmployeeId(u.employeeId);
      const sub = idfSubs.find((s) => normalizeEmployeeId(s.row.employeeId) === norm);
      const hasAp2 = Boolean((u.regNoAp2 ?? "").trim());
      return Boolean(sub && sub.followUps.approver1?.length && (!hasAp2 || sub.followUps.approver2?.length));
    },
  );

  let interviewCompleted = 0;
  let interviewEligible = 0;
  try {
    const rawInt = safeGetLocalRaw("pa_interview_schedules_v1");
    const intList = rawInt ? (JSON.parse(rawInt) as Array<{ employeeId?: string; status?: string }>) : [];
    const doneSet = new Set(
      (Array.isArray(intList) ? intList : [])
        .filter((s) => s && (s.status === "Completed" || s.status === "Done" || s.status === "Assessed"))
        .map((s) => normalizeEmployeeId(String(s.employeeId ?? ""))),
    );
    for (const u of eligibleUsers) {
      const allowed = resolveUserAllowedModules(u);
      if (!allowed.includes("Management Interview")) continue;
      interviewEligible++;
      if (doneSet.has(normalizeEmployeeId(u.employeeId))) interviewCompleted++;
    }
  } catch {
    // ignore
  }
  const miPct = interviewEligible > 0 ? Math.round((interviewCompleted / interviewEligible) * 100) : 0;

  const availableUnits = getAvailableCompanyUnitsForCycle();
  const soyApprovedUnits = Object.values(soyMap).filter((r) => r.status === "Approved").length;
  const calPct = availableUnits.length > 0 ? Math.min(100, Math.round((soyApprovedUnits / availableUnits.length) * 100)) : 0;

  const liveSteps = buildLiveCycleStepsFromActivation(activeYear);
  const mapStepStatus = (s?: string): "completed" | "in-progress" | "upcoming" =>
    s === "Completed" ? "completed" : s === "On Progress" ? "in-progress" : "upcoming";

  const phases: LiveCyclePhaseInfo[] = [
    {
      id: "setting",
      label: liveSteps[0]?.label || "Setting (KPI & SMART Goals)",
      period: liveSteps[0]?.dateRange || `Jan ${activeYear} – Mar ${activeYear}`,
      status: state.isCycleClosed ? "completed" : mapStepStatus(liveSteps[0]?.status),
      moduleProgress: [
        { label: "KPI Setting", ...kpiSetProg },
        { label: "SMART Goals Setting", ...sgSetProg },
      ],
    },
    {
      id: "measurement",
      label: liveSteps[1]?.label || "Measurement (Tracking KPI & SMART Goals)",
      period: liveSteps[1]?.dateRange || `Jan ${activeYear} – Dec ${activeYear}`,
      status: state.isCycleClosed ? "completed" : mapStepStatus(liveSteps[1]?.status),
      moduleProgress: [
        { label: "KPI Tracking", ...kpiTrkProg },
        { label: "SMART Goals Tracking", ...sgTrkProg },
        { label: "Project Outside Job Scope", ...prjProg },
      ],
    },
    {
      id: "evaluation",
      label: liveSteps[2]?.label || "Performance Evaluation & Feedback",
      period: liveSteps[2]?.dateRange || `Nov ${activeYear} – Jan ${nextYear}`,
      status: state.isCycleClosed ? "completed" : mapStepStatus(liveSteps[2]?.status),
      moduleProgress: [
        { label: "Appraisal Form", ...afProg },
        { label: "Managerial Skill", ...msProg },
        { label: "Inter-Department Feedback", ...idfProg },
      ],
    },
    {
      id: "dialogue",
      label: liveSteps[3]?.label || "Year-End Performance Dialogue",
      period: liveSteps[3]?.dateRange || `Jan ${nextYear} – Feb ${nextYear}`,
      status: state.isCycleClosed ? "completed" : mapStepStatus(liveSteps[3]?.status),
      moduleProgress: [
        { label: "Management Interview", completed: interviewCompleted, eligible: interviewEligible, pct: miPct },
        { label: "Calibration (SOY/EOY)", completed: soyApprovedUnits, eligible: availableUnits.length, pct: calPct },
      ],
    },
  ];

  const activeIdx = phases.findIndex((p) => p.status === "in-progress");
  const currentPhaseIdx =
    activeIdx >= 0
      ? activeIdx
      : phases.every((p) => p.status === "completed")
      ? phases.length - 1
      : 0;
  const currentPhase = phases[currentPhaseIdx];
  const nextPhase = currentPhaseIdx + 1 < phases.length ? phases[currentPhaseIdx + 1] : null;

  // Hitung skor & distribusi grade aktual
  let scoreSum = 0;
  let evaluatedEmployees = 0;
  const gradeCounts: Record<string, number> = {};
  for (const u of eligibleUsers) {
    const liveEmp = getLiveTransactionalEmployeeById(u.employeeId);
    const sc = liveEmp?.totalScore ?? 0;
    if (sc > 0) {
      evaluatedEmployees++;
      scoreSum += sc;
      const gr = resolveGradeForScore(sc, u.company);
      if (gr && gr !== "N/A") {
        gradeCounts[gr] = (gradeCounts[gr] ?? 0) + 1;
      }
    }
  }
  const companyAvgScore = evaluatedEmployees > 0 ? Math.round((scoreSum / evaluatedEmployees) * 10) / 10 : 0;
  const overallCompletionPct =
    eligibleUsers.length > 0 ? Math.round((evaluatedEmployees / eligibleUsers.length) * 100) : 0;
  const topGrade =
    GRADE_ORDER.find((g) => (gradeCounts[g] ?? 0) > 0) ||
    (Object.keys(gradeCounts)[0] ?? "—");
  const allGrades = Array.from(new Set([...GRADE_ORDER, ...Object.keys(gradeCounts)]));
  const gradeDistribution = allGrades
    .filter((g) => GRADE_ORDER.includes(g) || (gradeCounts[g] ?? 0) > 0)
    .map((g) => {
      const cnt = gradeCounts[g] ?? 0;
      const pct = evaluatedEmployees > 0 ? Math.round((cnt / evaluatedEmployees) * 100) : 0;
      return {
        grade: g,
        count: cnt,
        pct,
        color: GRADE_BAR_COLOR[g] || "bg-slate-400",
      };
    });

  return {
    activeYear,
    nextYear,
    isClosed: state.isCycleClosed,
    totalEligibleEmployees: eligibleUsers.length,
    evaluatedEmployees,
    overallCompletionPct,
    companyAvgScore,
    topGrade,
    gradeDistribution,
    phases,
    currentPhase,
    nextPhase,
    availableUnitNames: availableUnits,
  };
}

/**
 * Membangun dan menyimpan snapshot arsip lengkap siklus `year` ke `pa_cycle_archives_v1` (Supabase KV)
 * tanpa menghapus data user maupun riwayat workflow.
 */
export function captureAndSaveCycleArchive(year?: string): ArchivedCycleSnapshot {
  const state = loadCycleManagementState();
  const targetYear = String(year || state.activeCycleYear || getActiveAppraisalYear());
  const actor = getActiveUser();
  const overview = computeLiveCycleOverview(targetYear);
  const allUsers = loadManagedUsers().filter((u) => Boolean(u.employeeId));
  const workflows = loadWorkflowRecords().filter((w) => String(w.year || targetYear) === targetYear);

  let kpiSetMap: Record<string, Array<Record<string, unknown>>> = {};
  try {
    kpiSetMap = JSON.parse(safeGetLocalRaw("pa_kpi_setting_by_emp_v2") ?? "{}") || {};
  } catch {
    kpiSetMap = {};
  }
  let sgMap: Record<string, Array<Record<string, unknown>>> = {};
  try {
    sgMap = JSON.parse(safeGetLocalRaw("submitted_smart_goals_v2") ?? "{}") || {};
  } catch {
    sgMap = {};
  }
  let sgCheckInMap: Record<string, Array<Record<string, unknown>>> = {};
  try {
    sgCheckInMap = JSON.parse(safeGetLocalRaw("sg_checkin_entries_v2") ?? "{}") || {};
  } catch {
    sgCheckInMap = {};
  }
  let rcaList: Array<Record<string, unknown>> = [];
  try {
    const parsedRca = JSON.parse(safeGetLocalRaw("rca_submissions_v1") ?? "[]");
    rcaList = Array.isArray(parsedRca) ? parsedRca : [];
  } catch {
    rcaList = [];
  }

  const employeesByNormId: Record<string, ArchivedEmployeeCycleRecord> = {};
  for (const u of allUsers) {
    const norm = normalizeEmployeeId(u.employeeId);
    if (!norm) continue;
    const liveEmp = getLiveTransactionalEmployeeById(u.employeeId);
    const totalScore = liveEmp?.totalScore ?? 0;
    const grade = totalScore > 0 ? resolveGradeForScore(totalScore, u.company) : "N/A";
    const allowed = resolveUserAllowedModules(u);
    const myWfs = workflows.filter((w) => normalizeEmployeeId(w.employeeId) === norm);

    const moduleBreakdown: ArchivedEmployeeModuleEntry[] = [];
    if (allowed.includes("KPI (Setting/Measurement)")) {
      const s = liveEmp?.kpi.score ?? 0;
      moduleBreakdown.push({
        module: "KPI",
        score: s,
        grade: s > 0 ? resolveGradeForScore(s, u.company) : "N/A",
        status: s > 0 || myWfs.some((w) => w.module === "KPI" && deriveFourStepDisplayStatus(w) === "Validated") ? "Completed" : "Pending",
      });
    }
    if (allowed.includes("SMART Goals (Setting/Measurement)")) {
      const s = liveEmp?.smartGoals.score ?? 0;
      moduleBreakdown.push({
        module: "SMART Goals",
        score: s,
        grade: s > 0 ? resolveGradeForScore(s, u.company) : "N/A",
        status: s > 0 || myWfs.some((w) => w.module === "SMART Goals" && deriveFourStepDisplayStatus(w) === "Validated") ? "Completed" : "Pending",
      });
    }
    if (allowed.includes("Appraisals Form")) {
      const s = liveEmp?.appraisalForm.score ?? 0;
      moduleBreakdown.push({
        module: "Appraisal Form",
        score: s,
        grade: s > 0 ? resolveGradeForScore(s, u.company) : "N/A",
        status: s > 0 ? "Completed" : "Pending",
      });
    }
    if (allowed.includes("Managerial Skill")) {
      const s = liveEmp?.managerialSkill?.score ?? 0;
      moduleBreakdown.push({
        module: "Managerial Skill",
        score: s,
        grade: s > 0 ? resolveGradeForScore(s, u.company) : "N/A",
        status: s > 0 ? "Completed" : "Pending",
      });
    }
    if (allowed.includes("Project Outside Job Scope")) {
      const s = liveEmp?.project.score ?? 0;
      moduleBreakdown.push({
        module: "Project Outside Job Scope",
        score: s,
        grade: s > 0 ? resolveGradeForScore(s, u.company) : "N/A",
        status: s > 0 ? "Completed" : "Pending",
      });
    }
    if (allowed.includes("Management Interview")) {
      const s = liveEmp?.managementInterview?.score ?? 0;
      moduleBreakdown.push({
        module: "Management Interview",
        score: s,
        grade: s > 0 ? resolveGradeForScore(s, u.company) : "N/A",
        status: s > 0 ? "Completed" : "Pending",
      });
    }

    let kpiTrk = { months: [] as Array<{ id: string; label: string; cells?: Record<string, string> }>, cellsMap: {} as Record<string, Record<string, string>> };
    try {
      const rawTrk = safeGetLocalRaw(`kpi_tracking_v1_${norm}`);
      if (rawTrk) {
        const parsed = JSON.parse(rawTrk);
        if (parsed && typeof parsed === "object") {
          kpiTrk = {
            months: Array.isArray(parsed.months) ? parsed.months : [],
            cellsMap: parsed.cellsMap && typeof parsed.cellsMap === "object" ? parsed.cellsMap : {},
          };
        }
      }
    } catch {
      // ignore
    }

    const empKpiSettings =
      kpiSetMap[u.employeeId] ??
      kpiSetMap[norm] ??
      Object.entries(kpiSetMap).find(([k]) => normalizeEmployeeId(k) === norm)?.[1] ??
      [];

    const empSg =
      sgMap[u.employeeId] ??
      sgMap[norm] ??
      Object.entries(sgMap).find(([k]) => normalizeEmployeeId(k) === norm)?.[1] ??
      [];

    const empSgCi =
      sgCheckInMap[u.employeeId] ??
      sgCheckInMap[norm] ??
      Object.entries(sgCheckInMap).find(([k]) => normalizeEmployeeId(k) === norm)?.[1] ??
      [];

    const empRcas = rcaList.filter(
      (r) => normalizeEmployeeId(String(r.employeeId ?? "")) === norm,
    );

    employeesByNormId[norm] = {
      employeeId: u.employeeId,
      normEmployeeId: norm,
      name: u.name,
      company: u.company,
      division: u.division,
      department: u.department,
      bagian: u.bagian || "",
      position: u.position,
      role: u.role,
      groupings: u.groupings || "",
      regNoAp1: u.regNoAp1,
      regNoAp2: u.regNoAp2,
      totalScore,
      grade,
      kpiScore: liveEmp?.kpi.score ?? 0,
      smartGoalsScore: liveEmp?.smartGoals.score ?? 0,
      appraisalFormScore: liveEmp?.appraisalForm.score ?? 0,
      managerialSkillScore: liveEmp?.managerialSkill?.score ?? 0,
      projectScore: liveEmp?.project.score ?? 0,
      managementInterviewScore: liveEmp?.managementInterview?.score ?? 0,
      modulesCompletedCount: moduleBreakdown.filter((m) => m.status === "Completed").length,
      modulesTotalCount: moduleBreakdown.length,
      moduleBreakdown,
      kpiSettingItems: Array.isArray(empKpiSettings) ? empKpiSettings : [],
      kpiTracking: kpiTrk,
      smartGoals: Array.isArray(empSg) ? empSg : [],
      smartGoalsCheckIn: Array.isArray(empSgCi) ? empSgCi : [],
      rcas: empRcas,
      workflows: myWfs,
    };
  }

  const readObj = <T>(k: string): T => {
    try {
      const parsed = JSON.parse(safeGetLocalRaw(k) ?? "{}");
      return (parsed && typeof parsed === "object" ? parsed : {}) as T;
    } catch {
      return {} as T;
    }
  };

  const firstPhaseStart = overview.phases[0]?.period?.split("–")[0]?.trim() || `Jan ${targetYear}`;
  const lastPhaseEnd = overview.phases[overview.phases.length - 1]?.period?.split("–").pop()?.trim() || `Feb ${Number(targetYear) + 1}`;
  const previousSnapshot = loadCycleArchiveSnapshot(targetYear);
  const preserveArchivedKpi = Boolean(state.isCycleClosed && previousSnapshot);
  const storedFormats = readObj<Partial<MasterKpiFormatsStore<Record<string, unknown>>>>("master_kpi_formats_v1");
  const masterKpiFormats = !preserveArchivedKpi && targetYear === state.activeCycleYear && (
    Array.isArray(storedFormats.group) || Array.isArray(storedFormats.unit) ||
    Boolean(storedFormats.groupByName || storedFormats.unitByCompany)
  ) ? storedFormats as MasterKpiFormatsStore<Record<string, unknown>> : previousSnapshot?.masterKpiFormats;

  const snapshot: ArchivedCycleSnapshot = {
    version: 1,
    year: targetYear,
    periodLabel: `${firstPhaseStart} – ${lastPhaseEnd}`,
    archivedAt: formatTodayDDMMYYYY(),
    archivedBy: actor.name ? `${actor.name} (${actor.role})` : "Administrator",
    totalEmployees: overview.totalEligibleEmployees,
    evaluatedEmployees: overview.evaluatedEmployees,
    completionRate: overview.overallCompletionPct,
    avgScore: overview.companyAvgScore,
    topGrade: overview.topGrade,
    gradeDistribution: overview.gradeDistribution,
    calibrationStatus: "Completed",
    managementInterviewStatus: "Completed",
    participatingUnits: overview.availableUnitNames,
    employeesByNormId,
    ...(masterKpiFormats ? { masterKpiFormats } : {}),
    kpiBusinessSettingByScope: preserveArchivedKpi
      ? previousSnapshot!.kpiBusinessSettingByScope
      : readObj("pa_kpi_business_by_scope_v1"),
    kpiBusinessStatusByScope: readObj("pa_kpi_business_status_v1"),
    kpiBusinessTrackingMonthsByScope: readObj("kpi_business_tracking_months_v1"),
    kpiBusinessTrackingCellsByScope: readObj("kpi_business_tracking_cells_v2"),
    kpiBusinessTrackingStatusByScope: readObj("pa_kpi_business_tracking_status_v1"),
  };

  const allArchives = { ...loadAllCycleArchives(), [targetYear]: snapshot };
  safeSetLocalJson(CYCLE_ARCHIVES_KEY, allArchives);
  void mergeKvMapRecord(CYCLE_ARCHIVES_KEY, targetYear, snapshot, actor.employeeId);
  return snapshot;
}

export function saveCycleManagementState(
  patch: Partial<CycleManagementState>,
  auditDescription: string,
): CycleManagementState {
  const current = loadCycleManagementState();
  const next: CycleManagementState = {
    ...current,
    ...patch,
  };
  savePersistedState(CYCLE_MGMT_KEY, next, {
    kind: "cycle-config",
    cycleId: next.activeCycleYear,
    data: next,
    audit: {
      action: "Update",
      module: "HR Settings",
      subModule: "Cycle Management",
      description: auditDescription,
    },
  });
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(CYCLE_UPDATED_EVENT));
    window.dispatchEvent(new Event("appraisal-updated"));
  }
  return next;
}

export function closeCurrentAppraisalCycle(): { state: CycleManagementState; archive: ArchivedCycleSnapshot } {
  const current = loadCycleManagementState();
  const actor = getActiveUser();
  const archive = captureAndSaveCycleArchive(current.activeCycleYear);
  const archivedYears = Array.from(new Set([...(current.archivedYears ?? []), current.activeCycleYear]));
  const nextState = saveCycleManagementState(
    {
      isCycleClosed: true,
      closedAt: formatTodayDDMMYYYY(),
      closedBy: actor.name || "Administrator",
      archivedYears,
    },
    `Closed and archived ${current.activeCycleYear} Performance Appraisal Cycle`,
  );
  return { state: nextState, archive };
}

export function reopenCurrentAppraisalCycle(): CycleManagementState {
  const current = loadCycleManagementState();
  return saveCycleManagementState(
    { isCycleClosed: false },
    `Re-opened ${current.activeCycleYear} Performance Appraisal Cycle`,
  );
}

/**
 * Menginisialisasi siklus tahun berikutnya (`nextYear`) setelah siklus berjalan ditutup & diarsipkan:
 * - Menyimpan arsip penuh siklus lama di `pa_cycle_archives_v1[prevYear]` (100% data tersimpan & dapat dilihat di filter tahun).
 * - Membuat jadwal Module Activation untuk `nextYear`.
 * - Memajukan `activeCycleYear` ke `nextYear` dengan state siklus aktif baru.
 */
export function initializeNextAppraisalCycle(params: {
  cycleStartDate: string;
  settingEnd: string;
  measurementEnd: string;
  evaluationEnd: string;
  dialogueEnd: string;
  selectedUnits: Record<string, boolean>;
}): CycleManagementState {
  const current = loadCycleManagementState();
  const prevYear = current.activeCycleYear;
  const nextYear = String(Number(prevYear) + 1);
  const futureYear = Number(nextYear) + 1;

  // Pastikan arsip siklus sebelumnya telah tersimpan utuh
  captureAndSaveCycleArchive(prevYear);
  const archivedYears = Array.from(new Set([...(current.archivedYears ?? []), prevYear]));

  // Siapkan jadwal awal Module Activation untuk nextYear
  const prevMods = loadLiveModuleActivationList(prevYear);
  const nextMods = prevMods.map((m) => {
    const id = m.id;
    if (id.includes("setting")) {
      return { ...m, active: true, startDate: params.cycleStartDate, endDate: params.settingEnd };
    }
    if (id.includes("measurement") || id === "project") {
      return { ...m, active: true, startDate: params.cycleStartDate, endDate: params.measurementEnd };
    }
    if (id === "appraisal-form" || id === "managerial-skill" || id === "inter-department-feedback") {
      return { ...m, active: false, startDate: params.measurementEnd, endDate: params.evaluationEnd };
    }
    return { ...m, active: false, startDate: params.evaluationEnd, endDate: params.dialogueEnd };
  });
  savePersistedState(`pa_module_activation_${nextYear}`, nextMods, {
    audit: {
      action: "Create",
      module: "Module Activation",
      subModule: `Cycle ${nextYear}`,
      description: `Initialized Module Activation schedule for ${nextYear} PA Cycle`,
    },
  });

  return saveCycleManagementState(
    {
      activeCycleYear: nextYear,
      isCycleClosed: false,
      archivedYears,
      initializedNextYear: nextYear,
      initialized2027: nextYear === "2027" ? true : current.initialized2027,
      selectedUnits: params.selectedUnits,
      cycleStartDate: `${futureYear}-02-01`,
      settingEnd: `${futureYear}-03-31`,
      measurementEnd: `${futureYear}-11-16`,
      evaluationEnd: `${futureYear + 1}-01-16`,
      dialogueEnd: `${futureYear + 1}-02-16`,
    },
    `Initialized and activated ${nextYear} Performance Appraisal Cycle (archived ${prevYear})`,
  );
}

/** Helper untuk halaman CycleHistory lintas role (HR, Supervisor, Employee). */
export function buildRoleScopedCycleHistoryCards(viewer: ManagedUser): Array<{
  year: number;
  isCurrentActive: boolean;
  status: "Completed" | "In Progress";
  period: string;
  completedEmployees: number;
  employee: { score: number; grade: string; modules: string };
  supervisor: {
    teamAvg: number;
    topPerformer: string;
    topScore: number;
    lowestPerformer: string;
    lowestScore: number;
  };
  hr: {
    companyAvg: number;
    completionRate: number;
    gradeDistribution: Array<{ grade: string; pct: number; color: string }>;
  };
  calibration: string;
  managementInterview: string;
}> {
  const archives = loadAllCycleArchives();
  const state = loadCycleManagementState();
  const allUsers = loadManagedUsers();
  const normViewer = normalizeEmployeeId(viewer.employeeId);
  const teamUsers = getAuthorizedSubordinates(viewer, allUsers);
  const teamNormSet = new Set(teamUsers.map((u) => normalizeEmployeeId(u.employeeId)));

  const out: ReturnType<typeof buildRoleScopedCycleHistoryCards> = [];

  // Sertakan seluruh siklus arsip yang sudah selesai
  const sortedArchiveYears = Object.keys(archives).sort((a, b) => Number(b) - Number(a));
  for (const yr of sortedArchiveYears) {
    const snap = archives[yr];
    if (!snap) continue;
    const meRec = snap.employeesByNormId[normViewer];
    const allRecs = Object.values(snap.employeesByNormId);
    const teamRecs = allRecs.filter(
      (r) =>
        teamNormSet.has(r.normEmployeeId) ||
        (isAdminOrHrIcfRole(viewer.role) && r.totalScore > 0) ||
        (viewer.role === "GM" && isSameCompanyUnit(r.company, viewer.company)),
    );
    const scoredTeam = teamRecs.filter((r) => r.totalScore > 0).sort((a, b) => b.totalScore - a.totalScore);
    const teamAvg =
      scoredTeam.length > 0
        ? Math.round((scoredTeam.reduce((s, r) => s + r.totalScore, 0) / scoredTeam.length) * 10) / 10
        : 0;
    const topP = scoredTeam[0];
    const lowP = scoredTeam.length > 1 ? scoredTeam[scoredTeam.length - 1] : scoredTeam[0];

    out.push({
      year: Number(yr) || 2026,
      isCurrentActive: yr === state.activeCycleYear && !state.isCycleClosed,
      status: yr === state.activeCycleYear && !state.isCycleClosed ? "In Progress" : "Completed",
      period: snap.periodLabel,
      completedEmployees: snap.evaluatedEmployees || snap.totalEmployees,
      employee: {
        score: meRec ? Math.round(meRec.totalScore * 10) / 10 : 0,
        grade: meRec?.grade || "N/A",
        modules: meRec ? `${meRec.modulesCompletedCount}/${meRec.modulesTotalCount} complete` : "0/0 complete",
      },
      supervisor: {
        teamAvg,
        topPerformer: topP?.name || "—",
        topScore: topP ? Math.round(topP.totalScore * 10) / 10 : 0,
        lowestPerformer: lowP?.name || "—",
        lowestScore: lowP ? Math.round(lowP.totalScore * 10) / 10 : 0,
      },
      hr: {
        companyAvg: snap.avgScore,
        completionRate: snap.completionRate,
        gradeDistribution: snap.gradeDistribution.map((g) => ({
          grade: g.grade,
          pct: g.pct,
          color: g.color,
        })),
      },
      calibration: snap.calibrationStatus || "Completed",
      managementInterview: snap.managementInterviewStatus || "Completed",
    });
  }

  // Jika siklus aktif belum masuk arsip, tampilkan ringkasan live-nya agar halaman History selalu informatif
  if (!archives[state.activeCycleYear]) {
    const live = computeLiveCycleOverview(state.activeCycleYear);
    const liveMe = getLiveTransactionalEmployeeById(viewer.employeeId);
    const meScore = liveMe?.totalScore ?? 0;
    const meGrade = meScore > 0 ? resolveGradeForScore(meScore, viewer.company) : "N/A";
    const allowedMe = resolveUserAllowedModules(viewer);
    const myWfs = loadWorkflowRecords().filter(
      (w) => String(w.year || state.activeCycleYear) === state.activeCycleYear && normalizeEmployeeId(w.employeeId) === normViewer,
    );
    const doneMods = myWfs.filter((w) => deriveFourStepDisplayStatus(w) === "Validated" || w.decisions.approver2?.status === "Approved").length;

    const teamPool = teamUsers.length > 0 ? teamUsers : isAdminOrHrIcfRole(viewer.role) ? allUsers : [];
    const scoredLiveTeam = teamPool
      .map((u) => ({ user: u, score: getLiveTransactionalEmployeeById(u.employeeId)?.totalScore ?? 0 }))
      .filter((x) => x.score > 0)
      .sort((a, b) => b.score - a.score);
    const teamAvg =
      scoredLiveTeam.length > 0
        ? Math.round((scoredLiveTeam.reduce((s, x) => s + x.score, 0) / scoredLiveTeam.length) * 10) / 10
        : 0;

    out.unshift({
      year: Number(state.activeCycleYear) || 2026,
      isCurrentActive: !state.isCycleClosed,
      status: state.isCycleClosed ? "Completed" : "In Progress",
      period: `${live.phases[0]?.period?.split("–")[0]?.trim() || `Jan ${state.activeCycleYear}`} – ${live.phases[live.phases.length - 1]?.period?.split("–").pop()?.trim() || `Feb ${live.nextYear}`}`,
      completedEmployees: live.evaluatedEmployees,
      employee: {
        score: Math.round(meScore * 10) / 10,
        grade: meGrade,
        modules: `${Math.min(doneMods, allowedMe.length)}/${allowedMe.length} complete`,
      },
      supervisor: {
        teamAvg,
        topPerformer: scoredLiveTeam[0]?.user.name || "—",
        topScore: scoredLiveTeam[0] ? Math.round(scoredLiveTeam[0].score * 10) / 10 : 0,
        lowestPerformer: scoredLiveTeam[scoredLiveTeam.length - 1]?.user.name || "—",
        lowestScore: scoredLiveTeam[scoredLiveTeam.length - 1]
          ? Math.round(scoredLiveTeam[scoredLiveTeam.length - 1].score * 10) / 10
          : 0,
      },
      hr: {
        companyAvg: live.companyAvgScore,
        completionRate: live.overallCompletionPct,
        gradeDistribution: live.gradeDistribution.map((g) => ({
          grade: g.grade,
          pct: g.pct,
          color: g.color,
        })),
      },
      calibration: state.isCycleClosed ? "Completed" : "In Progress",
      managementInterview: state.isCycleClosed ? "Completed" : "In Progress",
    });
  }

  return out;
}
