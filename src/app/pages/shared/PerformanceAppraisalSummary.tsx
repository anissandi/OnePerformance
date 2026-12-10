// @refresh reset
import { useState, useEffect, useCallback, useMemo } from "react";
import {
  Award,
  Briefcase,
  ClipboardList,
  Download,
  ChevronDown,
  ChevronUp,
  ChevronsUpDown,
  Eye,
  FolderKanban,
  Lightbulb,
  Lock,
  MessageSquare,
  SearchCode,
  TrendingUp,
  Users,
  X,
  Star,
} from "lucide-react";
import { ANALYTICS_CARD_TONES, AnalyticsStatCard } from "../../components/AnalyticsStatCard";
import { TablePaginationBar } from "../../components/TablePaginationBar";
import { KpiMonthlyTargetDrawer, KpiTargetText } from "../../components/KpiMonthlyTargetDrawer";
import { Tooltip, TooltipContent, TooltipTrigger } from "../../components/ui/tooltip";
import { EXCEL_THEME, exportStyledXLSX, type StyledExcelCell, type StyledExcelMerge } from "../../utils/excelUtils";
import type { Employee, CalibrationTarget, ScoreGrade } from "../../data/mockEmployees";
import {
  getAppraisalFormInternalWeights,
  getLiveTransactionalEmployees, gradeColor, gradeFromScore, readCalibrationTargets, MI_EMPLOYEE_STORE_MAP,
} from "../../data/mockEmployees";
import {
  getPenilai1ScoreAsPercent,
  isEmployeeManagementInterviewInProgress,
  subscribeScores,
} from "../supervisor/managementInterviewScoreStore";
import {
  isFeedbackFollowUpComplete,
  loadFeedbackSubmissions,
  type FeedbackSubmission,
} from "./interDepartmentFeedbackStore";
import {
  canonicalizeCompanyUnitName,
  getActiveUser,
  getAuthorizedSubordinates,
  getScopedFilterOptionsForUser,
  isAdminOrHrIcfRole,
  loadManagedUsers,
  resolveUserAllowedModules,
  shouldBypassCheckerForSubmission,
  useAuthStore,
  type ManagedUser,
} from "../../store/authStore";
import {
  deriveFourStepDisplayStatus,
  evaluateFourStepWorkflowState,
  findBestWorkflowRecordForEmployee,
  isEmployeeKpiSettingMarkedValidatedInTable,
  loadWorkflowRecords,
  normalizeEmployeeId,
  type WorkflowRecord,
} from "./appraisalWorkflowStore";
import { getMasterCompanyLocations } from "../hr/settings/masterCompanyStore";
import {
  buildEmployeeIdMatchSet,
  fetchEmployeeKpiSettingsLive,
  fetchEmployeeKpiTrackingLive,
  fetchEmployeeWorkflowRecordsLive,
  readEmployeeKpiSettingSlice,
  safeGetLocalRaw,
  syncDraftSettingsLiveForSummary,
} from "../../services/supabaseClient";
import {
  canViewerSeeConfidentialNetProfit,
  enforceRsupPersonalSectionA,
  isRsupGroupCompanyUnit,
  isRsupOperationalDirectorUser,
  isSectionANetProfitRow,
  type SectionAKpiLike,
} from "../../store/rsupPersonalSectionAStore";
import { KPITableView } from "../../components/KPITableView";
import {
  loadKPITracking,
  resolveEmployeeTrackingKpiItems,
  type KPIItem,
  type MonthEntry,
} from "../employee/KPIPage";
import { loadRCASubmissions } from "./rcaStore";
import { AppraisalRCASection } from "../employee/RCAPage";
import { loadCheckInEntries, loadSubmittedGoals, parseSmartGoalAttainablePoints } from "./smartGoalsStore";
import { loadMasterAppraisalForms } from "../employee/AppraisalForm";
import { loadAllAppraisalApprovers, loadAppraisalSelf } from "./appraisalFormStore";
import { loadAllIcfProjectsByEmployee } from "../../store/projectStore";
import { loadMasterMSItems } from "../supervisor/ManagerialSkillCheckIn";
import { loadAllMSApprovers, loadMSSelfRatings } from "./msStore";
import { getMIResult, MI_CRITERIA } from "../supervisor/managementInterviewResultStore";
import { InterDeptFeedbackAppraisalSummary } from "../../components/InterDeptFeedbackAppraisalSummary";

type Role = "hr" | "supervisor";

const DIV_DEFS = [
  { id: "div1", divisi: "Staff Management"     },
  { id: "div2", divisi: "Generals"             },
  { id: "div3", divisi: "Finance & Accounting" },
  { id: "div4", divisi: "Logistic / Materials" },
  { id: "div5", divisi: "Quality Management"   },
  { id: "div6", divisi: "Coconut Production"   },
  { id: "div7", divisi: "Pineapple Production" },
  { id: "div8", divisi: "Utility & Supports"   },
];
const DEPT_DEFS: [string, string, string][] = [
  ["dep1","div1","Sumber Daya Manusia"],["dep2","div1","Umum & Administrasi"],
  ["dep3","div2","Legal & Compliance"],["dep4","div2","Teknologi Informasi"],
  ["dep5","div3","Keuangan"],["dep6","div3","Akuntansi"],["dep7","div3","Pajak & Audit"],
  ["dep8","div4","Warehouse & Inventory"],["dep9","div4","Purchasing"],
  ["dep10","div5","Quality Control"],["dep11","div5","Quality Assurance"],
  ["dep12","div6","Produksi Kelapa A"],["dep13","div6","Produksi Kelapa B"],
  ["dep14","div7","Produksi Nanas"],["dep15","div8","Maintenance"],["dep16","div8","Utilitas & Energi"],
];

const filterOptions = {
  year:        ["2026"],
  get companyUnit(): string[] {
    return ["All Units", ...getMasterCompanyLocations().map((l) => l.company)];
  },
  division:    ["All Divisions", ...DIV_DEFS.map(d => d.divisi)],
  department:  ["All Departments", ...DEPT_DEFS.map(([,, name]) => name)],
  position:    ["All Positions", "Operasional", "Pengawas", "Kepala Bagian", "Kepala Departemen", "Kepala Divisi"],
};

function FilterSelect({ label, options, value, onChange }: {
  label: string; options: string[]; value: string; onChange: (v: string) => void;
}) {
  return (
    <div className="flex flex-col gap-1 min-w-0">
      <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">{label}</label>
      <div className="relative">
        <select
          value={value}
          onChange={e => onChange(e.target.value)}
          className="w-full appearance-none bg-white border border-gray-200 rounded-lg px-3 py-2 pr-8 text-sm text-gray-800 font-medium focus:outline-none focus:ring-2 focus:ring-[#1A284F]/20 focus:border-[#1A284F]/40 cursor-pointer transition-colors hover:border-gray-300"
        >
          {options.map(opt => <option key={opt} value={opt}>{opt}</option>)}
        </select>
        <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400" />
      </div>
    </div>
  );
}

// Merge Form A / B / C modules into a single "Appraisal Form" entry
function mergeFormModules(modules: Employee["modules"]) {
  if (modules.some((m) => m.name === "Appraisal Form")) {
    return modules.filter(
      (m) => !["Appraisal Form (A)", "Appraisal Form (B)", "Appraisal Form (C)"].includes(m.name),
    );
  }
  const forms = modules.filter(m => ["Appraisal Form (A)", "Appraisal Form (B)", "Appraisal Form (C)"].includes(m.name));
  const others = modules.filter(m => !["Appraisal Form (A)", "Appraisal Form (B)", "Appraisal Form (C)"].includes(m.name));
  if (forms.length === 0) return others;
  const avgScore = Math.round(forms.reduce((s, m) => s + m.score, 0) / forms.length);
  const totalWeight = forms.reduce((s, m) => s + m.weight, 0);
  const merged = { ...forms[0], name: "Appraisal Form", score: avgScore, grade: gradeFromScore(avgScore).grade, weight: totalWeight };
  const insertIdx = modules.findIndex(m => m.name === "Appraisal Form (A)");
  const result = [...others];
  result.splice(insertIdx, 0, merged);
  return result;
}

// Seeded historical score for 2025 (deterministic offset from current score)
function hist2025(empId: string, score: number): number {
  const seed = empId.split("").reduce((a, c) => ((a * 31) + c.charCodeAt(0)) & 0xffff, 0);
  const offset = (seed % 17) - 8; // –8 to +8
  return Math.max(30, Math.min(100, Math.round(score + offset)));
}

type DrawerModuleTag =
  | "Overview"
  | "KPI"
  | "SMART Goals"
  | "Appraisal Form"
  | "Project Outside Job Scope"
  | "Managerial Skill"
  | "Management Interview"
  | "Inter-Dept Feedback";

function formatSettingWorkflowStageLabel(
  rec: WorkflowRecord | undefined,
  empId: string,
  hasDraft: boolean,
): { label: string; cls: string } {
  if (!rec) {
    if (hasDraft) {
      return {
        label: "Draft (Belum Disubmit)",
        cls: "bg-amber-50 text-amber-800 border-amber-200",
      };
    }
    return {
      label: "Belum Ada Pengajuan Setting",
      cls: "bg-slate-100 text-slate-600 border-slate-200",
    };
  }
  const chk = rec.decisions.checker?.status ?? "";
  const a1 = rec.decisions.approver1?.status ?? "";
  const a2 = rec.decisions.approver2?.status ?? "";
  const val = rec.decisions.validator?.status ?? "";
  const disp = deriveFourStepDisplayStatus(rec);

  if (val === "Revision") return { label: "Perlu Revisi — Validator HR ICF", cls: "bg-rose-50 text-rose-700 border-rose-200" };
  if (a2 === "Revision") return { label: "Perlu Revisi — Approver 2", cls: "bg-rose-50 text-rose-700 border-rose-200" };
  if (a1 === "Revision") return { label: "Perlu Revisi — Approver 1", cls: "bg-rose-50 text-rose-700 border-rose-200" };
  if (chk === "Revision") return { label: "Perlu Revisi — Checker HR Unit", cls: "bg-rose-50 text-rose-700 border-rose-200" };
  if (disp === "Validated") return { label: "Validated (Full Approved)", cls: "bg-emerald-50 text-emerald-700 border-emerald-200" };
  if (disp === "Pending-Check") return { label: "Waiting Checking (HR Unit)", cls: "bg-amber-50 text-amber-800 border-amber-200" };
  if (disp === "Pending-Approver 1") return { label: "Waiting Approval 1", cls: "bg-amber-50 text-amber-800 border-amber-200" };
  if (disp === "Pending-Approver 2") return { label: "Waiting Approval 2", cls: "bg-amber-50 text-amber-800 border-amber-200" };
  return { label: "Waiting Validate (HR ICF)", cls: "bg-amber-50 text-amber-800 border-amber-200" };
}

function DetailDrawer({
  employee,
  ownerUser,
  liveMIScore,
  kpiSettingValidatedProp,
  sgSettingValidatedProp,
  kpiHasDraft,
  sgHasDraft,
  onClose,
}: {
  employee: Employee;
  ownerUser?: ManagedUser;
  liveMIScore?: ScoreGrade | null;
  kpiSettingValidatedProp: boolean;
  sgSettingValidatedProp: boolean;
  kpiHasDraft: boolean;
  sgHasDraft: boolean;
  onClose: () => void;
}) {
  const [activeTab, setActiveTab] = useState<"2026">("2026");
  const [activeModuleTag, setActiveModuleTag] = useState<DrawerModuleTag>("Overview");
  const [drawerTick, setDrawerTick] = useState(0);
  const [showRcaDetail, setShowRcaDetail] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const bump = () => {
      if (!cancelled) setDrawerTick((v) => v + 1);
    };
    void Promise.all([
      fetchEmployeeWorkflowRecordsLive(employee.id),
      fetchEmployeeKpiSettingsLive(employee.id),
      fetchEmployeeKpiTrackingLive<MonthEntry>(employee.id),
    ]).then(bump);
    window.addEventListener("appraisal-updated", bump);
    window.addEventListener("pa-db-hydrated", bump);
    return () => {
      cancelled = true;
      window.removeEventListener("appraisal-updated", bump);
      window.removeEventListener("pa-db-hydrated", bump);
    };
  }, [employee.id]);

  const viewerUser = getActiveUser();
  const allowedMods = useMemo(
    () => (ownerUser ? resolveUserAllowedModules(ownerUser) : []),
    [ownerUser],
  );
  const hasManagerial = employee.managerialSkill !== null || allowedMods.includes("Managerial Skill");
  const hasInterview = employee.managementInterview !== null || Boolean(liveMIScore) || allowedMods.includes("Management Interview");

  const allWfs = useMemo(() => loadWorkflowRecords(), [drawerTick]);
  const wfKpiSet = useMemo(
    () => findBestWorkflowRecordForEmployee(allWfs, employee.id, "KPI", "setting", "2026"),
    [allWfs, employee.id],
  );
  const wfSgSet = useMemo(
    () => findBestWorkflowRecordForEmployee(allWfs, employee.id, "SMART Goals", "setting", "2026"),
    [allWfs, employee.id],
  );
  const wfSgMeas = useMemo(
    () => findBestWorkflowRecordForEmployee(allWfs, employee.id, "SMART Goals", "measurement", "2026"),
    [allWfs, employee.id],
  );
  const wfAfMeas = useMemo(
    () => findBestWorkflowRecordForEmployee(allWfs, employee.id, "Appraisal Form", "measurement", "2026"),
    [allWfs, employee.id],
  );
  const wfMsMeas = useMemo(
    () => findBestWorkflowRecordForEmployee(allWfs, employee.id, "Managerial Skill", "measurement", "2026"),
    [allWfs, employee.id],
  );

  const isKpiSettingFullApproved = useMemo(() => {
    if (kpiSettingValidatedProp || isEmployeeKpiSettingMarkedValidatedInTable(employee.id)) return true;
    if (!wfKpiSet) return false;
    const val = wfKpiSet.decisions.validator?.status ?? "";
    const a2 = wfKpiSet.decisions.approver2?.status ?? "";
    return val === "Validated" || a2 === "Validated";
  }, [kpiSettingValidatedProp, employee.id, wfKpiSet, drawerTick]);

  const isSgSettingFullApproved = useMemo(() => {
    if (sgSettingValidatedProp) return true;
    if (!wfSgSet) return false;
    const val = wfSgSet.decisions.validator?.status ?? "";
    const a2 = wfSgSet.decisions.approver2?.status ?? "";
    return val === "Validated" || a2 === "Validated";
  }, [sgSettingValidatedProp, wfSgSet]);

  // Data KPI Setting vs KPI Tracking
  const kpiSettingItems = useMemo<SectionAKpiLike[]>(() => {
    const slice = readEmployeeKpiSettingSlice(employee.id);
    let raw: SectionAKpiLike[] = Array.isArray(slice?.items) ? (slice!.items as unknown as SectionAKpiLike[]) : [];
    if (raw.length === 0) {
      try {
        const map = JSON.parse(safeGetLocalRaw("pa_kpi_setting_by_emp_v2") ?? "{}") as Record<string, SectionAKpiLike[]>;
        for (const cand of buildEmployeeIdMatchSet(employee.id)) {
          if (Array.isArray(map[cand]) && map[cand].length > 0) {
            raw = map[cand];
            break;
          }
        }
      } catch {
        raw = [];
      }
    }
    return enforceRsupPersonalSectionA(raw, ownerUser);
  }, [employee.id, ownerUser, drawerTick]);

  const maskNetProfitInSetting = Boolean(
    ownerUser &&
      isRsupGroupCompanyUnit(ownerUser.company) &&
      !canViewerSeeConfidentialNetProfit(viewerUser, "setting"),
  );

  const trackingKpiItems = useMemo<KPIItem[]>(
    () => (isKpiSettingFullApproved ? resolveEmployeeTrackingKpiItems(employee.id) : []),
    [isKpiSettingFullApproved, employee.id, drawerTick],
  );
  const { months: trackingMonths, cellsMap: trackingCells } = useMemo(
    () => (isKpiSettingFullApproved ? loadKPITracking(employee.id) : { months: [], cellsMap: {} }),
    [isKpiSettingFullApproved, employee.id, drawerTick],
  );
  const rcaSubmissions = useMemo(
    () => (isKpiSettingFullApproved ? loadRCASubmissions(employee.id) : []),
    [isKpiSettingFullApproved, employee.id, drawerTick],
  );

  // Data SMART Goals
  const sgGoals = useMemo(() => loadSubmittedGoals(employee.id) ?? [], [employee.id, drawerTick]);
  const sgCheckins = useMemo(() => loadCheckInEntries(employee.id), [employee.id, drawerTick]);

  // Data Appraisal Form
  const masterAfForms = useMemo(() => loadMasterAppraisalForms(), [drawerTick]);
  const afSelf = useMemo(() => loadAppraisalSelf(employee.id), [employee.id, drawerTick]);
  const afApprovers = useMemo(() => loadAllAppraisalApprovers(employee.id), [employee.id, drawerTick]);
  const afWeights = useMemo(() => getAppraisalFormInternalWeights(), [drawerTick]);

  // Data Project OJS
  const projectRows = useMemo(() => {
    const byEmp = loadAllIcfProjectsByEmployee();
    const normId = normalizeEmployeeId(employee.id);
    return byEmp[normId]?.rows ?? byEmp[employee.id]?.rows ?? [];
  }, [employee.id, drawerTick]);

  // Data Managerial Skill
  const msItems = useMemo(() => loadMasterMSItems(), [drawerTick]);
  const msSelf = useMemo(() => loadMSSelfRatings(employee.id), [employee.id, drawerTick]);
  const msApprovers = useMemo(() => loadAllMSApprovers(employee.id), [employee.id, drawerTick]);

  // Data Management Interview
  const miDetail = useMemo(() => getMIResult(employee.id), [employee.id, drawerTick]);

  // ── 2026 data ──────────────────────────────────────────────────────────────
  const modules2026 = mergeFormModules(
    liveMIScore
      ? employee.modules.map(m =>
          m.name === "Management Interview"
            ? { ...m, score: liveMIScore.score, grade: liveMIScore.grade }
            : m
        )
      : employee.modules
  );
  const totalScore2026 = modules2026.reduce((s, m) => s + (m.score * m.weight / 100), 0);

  // ── 2025 data (seeded historical) ──────────────────────────────────────────
  const modules2025 = modules2026.map(m => {
    const score = hist2025(`${employee.id}${m.name}`, m.score);
    return { ...m, score, grade: gradeFromScore(score).grade };
  });
  const totalScore2025 = modules2025.reduce((s, m) => s + (m.score * m.weight / 100), 0);
  const grade2025 = gradeFromScore(totalScore2025).grade;

  const modules = activeTab === "2026" ? modules2026 : modules2025;
  const totalScore = activeTab === "2026" ? totalScore2026 : totalScore2025;
  const displayGrade = activeTab === "2026" ? employee.grade : grade2025;
  const scoreLabel = activeTab === "2026" ? "Current Score" : "Final Score";
  const gradeLabel = activeTab === "2026" ? "Current Grade" : "Final Grade";

  const moduleTagList: Array<{ id: DrawerModuleTag; label: string; icon: React.ReactNode; subBadge?: string }> = [
    { id: "Overview", label: "Ringkasan Skor", icon: <Award className="w-3.5 h-3.5" /> },
    {
      id: "KPI",
      label: "KPI",
      icon: <TrendingUp className="w-3.5 h-3.5" />,
      subBadge: isKpiSettingFullApproved ? "Tracking" : (wfKpiSet || kpiHasDraft ? "Setting" : undefined),
    },
    {
      id: "SMART Goals",
      label: "SMART Goals",
      icon: <Lightbulb className="w-3.5 h-3.5" />,
      subBadge: isSgSettingFullApproved ? "Tracking" : (wfSgSet || sgHasDraft ? "Setting" : undefined),
    },
    { id: "Appraisal Form", label: "Appraisal Form", icon: <ClipboardList className="w-3.5 h-3.5" /> },
    { id: "Project Outside Job Scope", label: "Project OJS", icon: <FolderKanban className="w-3.5 h-3.5" /> },
    ...(hasManagerial
      ? [{ id: "Managerial Skill" as DrawerModuleTag, label: "Managerial Skill", icon: <Briefcase className="w-3.5 h-3.5" /> }]
      : []),
    ...(hasInterview
      ? [{ id: "Management Interview" as DrawerModuleTag, label: "Mgmt Interview", icon: <MessageSquare className="w-3.5 h-3.5" /> }]
      : []),
    { id: "Inter-Dept Feedback", label: "Inter-Dept Feedback", icon: <Users className="w-3.5 h-3.5" /> },
  ];

  const kpiSettingStageBadge = formatSettingWorkflowStageLabel(wfKpiSet, employee.id, kpiHasDraft);
  const sgSettingStageBadge = formatSettingWorkflowStageLabel(wfSgSet, employee.id, sgHasDraft);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div
        className={`w-full ${
          activeModuleTag === "Overview" ? "max-w-3xl" : "max-w-6xl"
        } bg-white rounded-2xl shadow-2xl flex flex-col overflow-hidden max-h-[92vh] transition-all duration-200`}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-7 py-5 bg-[#1A284F] shrink-0">
          <div>
            <h3 className="font-semibold text-white text-base">Appraisal Detail</h3>
            <p className="text-xs text-blue-200 mt-0.5">{employee.fullName} · {employee.id}</p>
          </div>
          <button onClick={onClose} className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors cursor-pointer">
            <X className="w-4 h-4 text-white" />
          </button>
        </div>

        {/* Year & Module Detail Tags */}
        <div className="px-7 pt-3.5 pb-3 border-b border-gray-100 shrink-0 bg-slate-50/70 space-y-2.5">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div className="flex gap-1">
            {(["2026"] as const).map(yr => (
              <button
                key={yr}
                onClick={() => setActiveTab(yr)}
                className={`px-5 py-2 text-sm font-semibold rounded-t-lg border-b-2 transition-colors ${
                  activeTab === yr
                    ? "border-[#1A284F] text-[#1A284F] bg-[#1A284F]/5"
                    : "border-transparent text-gray-400 hover:text-gray-600"
                }`}
              >
                {yr}
              </button>
            ))}
            </div>
            <span className="text-[11px] text-gray-500">
              Klik tag modul di bawah untuk melihat detail setiap modul penilaian
            </span>
          </div>

          <div className="flex items-center gap-1.5 flex-wrap">
            {moduleTagList.map((tag) => {
              const isAct = activeModuleTag === tag.id;
              return (
                <button
                  key={tag.id}
                  type="button"
                  onClick={() => setActiveModuleTag(tag.id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition-all cursor-pointer ${
                    isAct
                      ? "bg-[#1A284F] text-white border-[#1A284F] shadow-xs"
                      : "bg-white text-gray-700 border-gray-200 hover:border-[#1A284F]/40 hover:bg-sky-50/50"
                  }`}
                >
                  {tag.icon}
                  <span>{tag.label}</span>
                  {tag.subBadge && (
                    <span
                      className={`px-1.5 py-0.5 rounded-full text-[9.5px] font-bold leading-none ${
                        isAct
                          ? "bg-amber-300 text-[#1A284F]"
                          : tag.subBadge === "Tracking"
                            ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                            : "bg-amber-50 text-amber-800 border border-amber-200"
                      }`}
                    >
                      {tag.subBadge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-7 flex flex-col gap-5">
          {/* Employee info */}
          <div className="bg-gray-50 rounded-2xl p-4 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            {[
              ["Employee ID", employee.id],
              ["Full Name", employee.fullName],
              ["Position", employee.position],
              ["Department", employee.department],
              ["Division", employee.division],
              ["Company Unit", employee.companyUnit],
              ["Joined", employee.joined],
              ["Tenure", employee.tenure],
              ["Approval Date", employee.approvalCompleteDate],
            ].map(([label, value]) => (
              <div key={label}>
                <p className="text-xs text-gray-400 font-medium">{label}</p>
                <p className="text-sm text-gray-800 font-semibold mt-0.5">{value}</p>
              </div>
            ))}
          </div>

          {activeModuleTag === "Overview" && (
            <>
          {/* Score banner */}
          <div className="bg-[#1A284F] rounded-2xl px-6 py-5 flex items-center justify-between">
            <div>
              <p className="text-xs text-blue-200 font-medium mb-1">{scoreLabel}</p>
              <p className="text-4xl font-bold text-white">{totalScore.toFixed(1)}%</p>
            </div>
            <div className="text-right">
              <p className="text-xs text-blue-200 font-medium mb-1">{gradeLabel}</p>
              <span className={`inline-block px-5 py-2 rounded-xl text-2xl font-bold ${gradeColor(displayGrade)}`}>
                {displayGrade}
              </span>
            </div>
          </div>

          {/* Modules */}
          <div>
            <h4 className="font-semibold text-gray-800 mb-3 text-sm">Score per Module</h4>
            <div className="flex flex-col gap-2.5">
              {modules.map((mod, idx) => {
                const targetTag = (
                  mod.name === "KPI"
                    ? "KPI"
                    : mod.name === "SMART Goals"
                      ? "SMART Goals"
                      : mod.name === "Appraisal Form"
                        ? "Appraisal Form"
                        : mod.name === "Project Outside Job Scope"
                          ? "Project Outside Job Scope"
                          : mod.name === "Managerial Skill"
                            ? "Managerial Skill"
                            : mod.name === "Management Interview"
                              ? "Management Interview"
                              : null
                ) as DrawerModuleTag | null;
                return (
                <div
                  key={idx}
                  onClick={() => {
                    if (targetTag) setActiveModuleTag(targetTag);
                  }}
                  className={`bg-white border border-gray-100 rounded-xl px-4 py-3.5 shadow-sm transition-colors ${
                    targetTag ? "hover:border-[#1A284F]/35 cursor-pointer" : ""
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2 text-gray-700 flex-wrap">
                      <span className="w-7 h-7 rounded-lg bg-[#1A284F]/8 flex items-center justify-center text-[#1A284F]">
                        {mod.icon}
                      </span>
                      <span className="text-sm font-semibold">{mod.name}</span>
                      {activeTab === "2026" && mod.name === "KPI" && employee.kpiIsYtd && (
                        <span className="px-1.5 py-0.5 rounded bg-amber-50 text-amber-700 border border-amber-200 text-[9px] font-bold leading-none">
                          YTD
                        </span>
                      )}
                      {targetTag && (
                        <span className="px-2 py-0.5 rounded-full bg-sky-50 text-[#1A284F] border border-sky-200 text-[10px] font-semibold">
                          Lihat Detail
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-gray-900">{mod.score}%</span>
                      <span className={`px-2 py-0.5 rounded-md text-xs font-bold ${gradeColor(mod.grade)}`}>
                        {mod.grade}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="flex-1 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                      <div className="h-full bg-[#1A284F] rounded-full transition-all" style={{ width: `${Math.min(100, mod.score)}%` }} />
                    </div>
                    <span className="text-xs text-gray-400 whitespace-nowrap">Weight {mod.weight}%</span>
                  </div>
                </div>
                );
              })}
            </div>
          </div>

          {/* Weighted total */}
          <div className="bg-gray-50 rounded-xl p-4 border border-gray-100">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-gray-600">
                <Star className="w-4 h-4 text-[#B88645]" />
                <span className="text-sm font-semibold">Weighted Total Score</span>
              </div>
              <span className="text-lg font-bold text-[#1A284F]">{totalScore.toFixed(1)}%</span>
            </div>
            <p className="text-xs text-gray-400 mt-1">Calculated from sum of (Score × Weight) across all modules</p>
          </div>
            </>
          )}

          {/* ── DETAIL MODUL: KPI (Setting jika belum Validated, Tracking + Tag RCA jika sudah Validated) ── */}
          {activeModuleTag === "KPI" && (
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-3 flex-wrap rounded-xl border border-sky-200 bg-sky-50/60 px-4 py-3">
                <div>
                  <h4 className="text-sm font-bold text-[#1A284F]">
                    {isKpiSettingFullApproved
                      ? "Detail KPI Tracking (YTD) & Root Cause Analysis (RCA)"
                      : "Detail KPI Setting (Menunggu Full Approved / Validated)"}
                  </h4>
                  <p className="text-xs text-slate-600 mt-0.5">
                    {isKpiSettingFullApproved
                      ? `KPI Setting telah Validated. Menampilkan progres KPI Tracking (${trackingMonths.length} bulan) lengkap dengan tag RCA.`
                      : "KPI Setting belum mencapai tahap Full Approved (Validated), sehingga menampilkan tabel KPI Setting."}
                  </p>
                </div>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className={`px-2.5 py-1 rounded-full text-[11px] font-bold border ${kpiSettingStageBadge.cls}`}>
                    Setting: {isKpiSettingFullApproved ? "Validated (Full Approved)" : kpiSettingStageBadge.label}
                  </span>
                  {isKpiSettingFullApproved && (
                    <button
                      type="button"
                      onClick={() => setShowRcaDetail((v) => !v)}
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#1A284F] text-white text-[11px] font-semibold hover:bg-[#131d3b] cursor-pointer"
                    >
                      <SearchCode className="w-3.5 h-3.5" />
                      {showRcaDetail ? "Sembunyikan Tabel RCA" : `Lihat Detail RCA (${rcaSubmissions.length})`}
                    </button>
                  )}
                </div>
              </div>

              {isKpiSettingFullApproved ? (
                <div className="space-y-5">
                  {trackingKpiItems.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-gray-200 bg-gray-50 py-10 px-4 text-center text-xs text-gray-500">
                      Belum ada data indikator KPI Tracking yang tercatat untuk karyawan ini.
                    </div>
                  ) : (
                    <KPITableView
                      kpiItems={trackingKpiItems}
                      months={trackingMonths}
                      cells={trackingCells}
                      rcaSubmissions={rcaSubmissions}
                      ownerEmployeeId={employee.id}
                      onPreviewRCA={() => setShowRcaDetail(true)}
                      onClickUnmatchedRCA={() => setShowRcaDetail(true)}
                    />
                  )}
                  {(showRcaDetail || rcaSubmissions.length > 0) && (
                    <div className="rounded-2xl border border-slate-200 bg-slate-50/50 p-4 space-y-3">
                      <h5 className="text-xs font-bold uppercase tracking-wider text-[#1A284F]">
                        Root Cause Analysis (RCA) — {employee.fullName}
                      </h5>
                      <AppraisalRCASection employeeId={employee.id} />
                    </div>
                  )}
                </div>
              ) : kpiSettingItems.length === 0 ? (
                <div className="rounded-xl border border-dashed border-gray-200 bg-gray-50 py-10 px-4 text-center text-xs text-gray-500">
                  Karyawan belum mengisi atau men-submit KPI Setting.
                </div>
              ) : (
                <div className="overflow-x-auto rounded-xl border border-gray-200">
                  <table className="w-full text-xs text-left border-collapse">
                    <thead className="bg-[#1A284F] text-white font-semibold">
                      <tr>
                        <th className="px-3 py-2.5 text-center w-10">No</th>
                        <th className="px-3 py-2.5">Section / Perspektif</th>
                        <th className="px-3 py-2.5">Indikator KPI</th>
                        <th className="px-3 py-2.5">Definisi &amp; Formula</th>
                        <th className="px-3 py-2.5 text-center">Satuan</th>
                        <th className="px-3 py-2.5 text-center">Polaritas</th>
                        <th className="px-3 py-2.5 text-center">Baseline</th>
                        <th className="px-3 py-2.5 text-center">Target 2026</th>
                        <th className="px-3 py-2.5 text-center">Bobot</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 bg-white">
                      {kpiSettingItems.map((it, i) => {
                        const isMaskedRow = maskNetProfitInSetting && isSectionANetProfitRow(it);
                        return (
                          <tr key={it.id ?? `${it.no}-${i}`} className="hover:bg-sky-50/35 align-top">
                            <td className="px-3 py-2.5 text-center font-semibold text-gray-600">{it.no || i + 1}</td>
                            <td className="px-3 py-2.5">
                              <span className="block font-bold text-[#1A284F]">
                                Section {String(it.section ?? "B").toUpperCase()}
                              </span>
                              <span className="text-[11px] text-gray-500">{it.perspektif || "—"}</span>
                            </td>
                            <td className="px-3 py-2.5 font-semibold text-gray-900">{it.kpi || "—"}</td>
                            <td className="px-3 py-2.5 text-gray-600 max-w-xs">
                              <p>{it.definisi || "—"}</p>
                              {it.formula && (
                                <span className="inline-block mt-1 px-1.5 py-0.5 rounded bg-slate-100 text-slate-700 text-[10px] font-medium">
                                  Formula: {it.formula}
                                </span>
                              )}
                            </td>
                            <td className="px-3 py-2.5 text-center text-gray-700">{it.satuan || "—"}</td>
                            <td className="px-3 py-2.5 text-center">
                              <span className="px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200 text-[10px] font-semibold">
                                {it.polaritas || "Maximize"}
                              </span>
                            </td>
                            <td className="px-3 py-2.5 text-center">
                              {isMaskedRow ? (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200 text-[10px] font-semibold">
                                  <Lock className="w-2.5 h-2.5" /> confidential
                                </span>
                              ) : (
                                <span className="font-mono text-gray-700">{it.baseline2025 || "—"}</span>
                              )}
                            </td>
                            <td className="px-3 py-2.5 text-center">
                              {isMaskedRow ? (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200 text-[10px] font-semibold">
                                  <Lock className="w-2.5 h-2.5" /> confidential
                                </span>
                              ) : (
                                <span className="font-mono font-bold">
                                  <KpiMonthlyTargetDrawer item={it} year={activeTab}>
                                    <KpiTargetText value={it.target2026} />
                                  </KpiMonthlyTargetDrawer>
                                </span>
                              )}
                            </td>
                            <td className="px-3 py-2.5 text-center font-bold text-emerald-700">{it.bobot || "—"}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* ── DETAIL MODUL: SMART Goals ── */}
          {activeModuleTag === "SMART Goals" && (
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-3 flex-wrap rounded-xl border border-amber-200 bg-amber-50/60 px-4 py-3">
                <div>
                  <h4 className="text-sm font-bold text-[#1A284F]">
                    {isSgSettingFullApproved
                      ? "Detail SMART Goals Measurement / Tracking"
                      : "Detail SMART Goals Setting"}
                  </h4>
                  <p className="text-xs text-slate-600 mt-0.5">
                    {isSgSettingFullApproved
                      ? `SMART Goals Setting telah Validated. Skor saat ini: ${employee.smartGoals.score}% (${employee.smartGoals.grade}).`
                      : "Menampilkan rencana SMART Goals Setting karyawan."}
                  </p>
                </div>
                <span className={`px-2.5 py-1 rounded-full text-[11px] font-bold border ${sgSettingStageBadge.cls}`}>
                  Setting: {isSgSettingFullApproved ? "Validated (Full Approved)" : sgSettingStageBadge.label}
                </span>
              </div>

              {sgGoals.length === 0 ? (
                <div className="rounded-xl border border-dashed border-gray-200 bg-gray-50 py-10 px-4 text-center text-xs text-gray-500">
                  Belum ada data SMART Goals yang tercatat untuk karyawan ini.
                </div>
              ) : (
                <div className="overflow-x-auto rounded-xl border border-gray-200">
                  <table className="w-full text-xs text-left border-collapse">
                    <thead className="bg-[#1A284F] text-white font-semibold">
                      <tr>
                        <th className="px-3 py-2.5 text-center w-10">No</th>
                        <th className="px-3 py-2.5">Specific &amp; Measurable</th>
                        <th className="px-3 py-2.5">Attainable (Action Plans)</th>
                        <th className="px-3 py-2.5">Relevant &amp; Timely</th>
                        <th className="px-3 py-2.5">Target</th>
                        {isSgSettingFullApproved && (
                          <>
                            <th className="px-3 py-2.5 text-center">Realisasi &amp; Capaian</th>
                            <th className="px-3 py-2.5 text-center">Nilai AP1 / AP2</th>
                          </>
                        )}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 bg-white">
                      {sgGoals.map((g, gi) => {
                        const pts = parseSmartGoalAttainablePoints(g);
                        const ci = sgCheckins.find((c) => c.goalId === g.id);
                        const rA1 = wfSgMeas?.assessments.approver1?.ratings?.[String(g.id)] ?? wfSgMeas?.assessments.approver1?.ratings?.[String(gi + 1)];
                        const rA2 = wfSgMeas?.assessments.approver2?.ratings?.[String(g.id)] ?? wfSgMeas?.assessments.approver2?.ratings?.[String(gi + 1)];
                        return (
                          <tr key={g.id ?? gi} className="hover:bg-amber-50/25 align-top">
                            <td className="px-3 py-2.5 text-center font-bold text-[#1A284F]">{gi + 1}</td>
                            <td className="px-3 py-2.5 space-y-1 max-w-xs">
                              <p className="font-semibold text-gray-900">{g.specific || "—"}</p>
                              <p className="text-[11px] text-gray-500">Measurable: {g.measurable || "—"}</p>
                            </td>
                            <td className="px-3 py-2.5 max-w-xs">
                              {pts.length > 0 ? (
                                <ol className="list-decimal pl-4 space-y-0.5 text-gray-700">
                                  {pts.map((pt, pi) => (
                                    <li key={pi}>{pt}</li>
                                  ))}
                                </ol>
                              ) : (
                                <span className="text-gray-400">—</span>
                              )}
                            </td>
                            <td className="px-3 py-2.5 space-y-1 max-w-xs">
                              <p className="text-gray-700">{g.relevant || "—"}</p>
                              <p className="text-[11px] text-gray-500">Timely: {g.timely || "—"}</p>
                            </td>
                            <td className="px-3 py-2.5 font-medium text-gray-800">{g.target || "—"}</td>
                            {isSgSettingFullApproved && (
                              <>
                                <td className="px-3 py-2.5 text-center space-y-1">
                                  {ci ? (
                                    <>
                                      <span className="inline-block px-2 py-0.5 rounded-full bg-sky-50 text-sky-800 border border-sky-200 text-[10px] font-bold">
                                        {ci.realizationStatus || ci.targetAchievementStatus || "Diisi"}
                                      </span>
                                      <p className="font-bold text-gray-900">
                                        {ci.achievement || (ci.achievementPct != null ? `${ci.achievementPct}%` : "—")}
                                      </p>
                                    </>
                                  ) : (
                                    <span className="text-gray-400">Belum diisi</span>
                                  )}
                                </td>
                                <td className="px-3 py-2.5 text-center whitespace-nowrap">
                                  <span className="block text-[11px] text-gray-600">
                                    AP1: <strong>{rA1 != null ? `${rA1}%` : "—"}</strong>
                                  </span>
                                  <span className="block text-[11px] text-[#1A284F]">
                                    AP2: <strong>{rA2 != null ? `${rA2}%` : "—"}</strong>
                                  </span>
                                </td>
                              </>
                            )}
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* ── DETAIL MODUL: Appraisal Form (Form A, B, C + Kalkulasi Bobot) ── */}
          {activeModuleTag === "Appraisal Form" && (
            <div className="space-y-4">
              <div className="rounded-xl border border-emerald-200 bg-emerald-50/55 px-4 py-3.5 space-y-2">
                <div className="flex items-center justify-between gap-3 flex-wrap">
                  <h4 className="text-sm font-bold text-[#1A284F]">
                    Detail Appraisal Form (Form A · Form B · Form C)
                  </h4>
                  <span className="px-3 py-1 rounded-full bg-[#1A284F] text-white text-xs font-bold">
                    Nilai Gabungan Form: {employee.appraisalForm.score.toFixed(1)}% ({employee.appraisalForm.grade})
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5 pt-1 text-xs">
                  <div className="rounded-lg bg-white border border-gray-200 p-2.5">
                    <p className="text-[10px] font-semibold text-gray-500">Form A ({afWeights.A}%)</p>
                    <p className="text-sm font-bold text-gray-900 mt-0.5">{employee.formA.score.toFixed(1)}%</p>
                  </div>
                  <div className="rounded-lg bg-white border border-gray-200 p-2.5">
                    <p className="text-[10px] font-semibold text-gray-500">Form B ({afWeights.B}%)</p>
                    <p className="text-sm font-bold text-gray-900 mt-0.5">{employee.formB.score.toFixed(1)}%</p>
                  </div>
                  <div className="rounded-lg bg-white border border-gray-200 p-2.5">
                    <p className="text-[10px] font-semibold text-gray-500">Form C ({afWeights.C}%)</p>
                    <p className="text-sm font-bold text-gray-900 mt-0.5">{employee.formC.score.toFixed(1)}%</p>
                  </div>
                  <div className="rounded-lg bg-[#1A284F]/5 border border-[#1A284F]/20 p-2.5">
                    <p className="text-[10px] font-semibold text-[#1A284F]">
                      Kontribusi Modul (Bobot {employee.appraisalForm.weightPct ?? 0}%)
                    </p>
                    <p className="text-sm font-extrabold text-[#1A284F] mt-0.5">
                      {(((employee.appraisalForm.score || 0) * (employee.appraisalForm.weightPct ?? 0)) / 100).toFixed(2)}%
                    </p>
                  </div>
                </div>
              </div>

              {masterAfForms.map((fDef) => {
                const selfForm = afSelf?.forms.find((x) => x.formId === fDef.id);
                const ap1Entry = afApprovers.find((x) => x.approverLevel === 1)?.forms.find((x) => x.formId === fDef.id);
                const ap2Entry = afApprovers.find((x) => x.approverLevel === 2)?.forms.find((x) => x.formId === fDef.id);
                return (
                  <div key={fDef.id} className="rounded-xl border border-gray-200 overflow-hidden">
                    <div className="px-4 py-2.5 bg-[#1A284F] text-white flex items-center justify-between text-xs font-bold">
                      <span>{fDef.sectionTitle}</span>
                      <span className="px-2 py-0.5 rounded bg-amber-400/20 text-amber-200">Bobot Form: {fDef.percentage}%</span>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full text-xs text-left border-collapse">
                        <thead className="bg-slate-50 border-b border-gray-200 text-gray-600 font-semibold">
                          <tr>
                            <th className="px-3 py-2 text-center w-10">No</th>
                            <th className="px-3 py-2">Kriteria Kompetensi</th>
                            <th className="px-3 py-2 text-center w-24">Self (1–5)</th>
                            <th className="px-3 py-2 text-center w-24">AP1 (1–5)</th>
                            <th className="px-3 py-2 text-center w-24">AP2 (1–5)</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100 bg-white">
                          {fDef.items.map((it) => {
                            const keyDash = `${fDef.id}-${it.no}`;
                            const keyUnder = `${fDef.id}__${it.no}`;
                            const sVal = selfForm?.ratings?.[keyUnder] ?? selfForm?.ratings?.[keyDash];
                            const a1Val =
                              wfAfMeas?.assessments.approver1?.ratings?.[keyDash] ??
                              wfAfMeas?.assessments.approver1?.ratings?.[keyUnder] ??
                              ap1Entry?.ratings?.[keyUnder] ??
                              ap1Entry?.ratings?.[keyDash];
                            const a2Val =
                              wfAfMeas?.assessments.approver2?.ratings?.[keyDash] ??
                              wfAfMeas?.assessments.approver2?.ratings?.[keyUnder] ??
                              ap2Entry?.ratings?.[keyUnder] ??
                              ap2Entry?.ratings?.[keyDash];
                            return (
                              <tr key={it.no} className="hover:bg-slate-50/70">
                                <td className="px-3 py-2 text-center text-gray-500 font-semibold">{it.no}</td>
                                <td className="px-3 py-2">
                                  <span className="font-semibold text-gray-900">{it.label}</span>{" "}
                                  <span className="text-gray-600">{it.description}</span>
                                </td>
                                <td className="px-3 py-2 text-center font-semibold text-gray-700">{sVal ?? "—"}</td>
                                <td className="px-3 py-2 text-center font-semibold text-sky-700">{a1Val ?? "—"}</td>
                                <td className="px-3 py-2 text-center font-bold text-[#1A284F]">{a2Val ?? "—"}</td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* ── DETAIL MODUL: Project Outside Job Scope ── */}
          {activeModuleTag === "Project Outside Job Scope" && (
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-3 rounded-xl border border-teal-200 bg-teal-50/55 px-4 py-3">
                <div>
                  <h4 className="text-sm font-bold text-[#1A284F]">Detail Project Outside Job Scope</h4>
                  <p className="text-xs text-slate-600 mt-0.5">
                    Daftar keterlibatan proyek lintas bagian/improvement karyawan pada periode berjalan.
                  </p>
                </div>
                <span className="px-3 py-1 rounded-full bg-[#1A284F] text-white text-xs font-bold">
                  Skor Modul: {employee.project.score}% ({employee.project.grade})
                </span>
              </div>

              {projectRows.length === 0 ? (
                <div className="rounded-xl border border-dashed border-gray-200 bg-gray-50 py-10 px-4 text-center text-xs text-gray-500">
                  Belum ada data Project Outside Job Scope yang terdaftar untuk karyawan ini.
                </div>
              ) : (
                <div className="overflow-x-auto rounded-xl border border-gray-200">
                  <table className="w-full text-xs text-left border-collapse">
                    <thead className="bg-[#1A284F] text-white font-semibold">
                      <tr>
                        <th className="px-3 py-2.5 text-center w-10">No</th>
                        <th className="px-3 py-2.5">Judul &amp; Detail Project</th>
                        <th className="px-3 py-2.5">Scope Project</th>
                        <th className="px-3 py-2.5">Peran</th>
                        <th className="px-3 py-2.5 text-center">Periode</th>
                        <th className="px-3 py-2.5 text-center">Status</th>
                        <th className="px-3 py-2.5 text-center">Nilai Akhir</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 bg-white">
                      {projectRows.map((pr, idx) => (
                        <tr key={idx} className="hover:bg-teal-50/25 align-top">
                          <td className="px-3 py-2.5 text-center font-semibold text-gray-500">{pr.no || idx + 1}</td>
                          <td className="px-3 py-2.5">
                            <p className="font-semibold text-gray-900">{pr.projectTitle || "—"}</p>
                            {pr.projectDetail && <p className="text-[11px] text-gray-500 mt-0.5">{pr.projectDetail}</p>}
                          </td>
                          <td className="px-3 py-2.5 text-gray-700">{pr.projectScope || "—"}</td>
                          <td className="px-3 py-2.5 text-gray-700">{pr.roleProject || "—"}</td>
                          <td className="px-3 py-2.5 text-center text-gray-600 whitespace-nowrap">
                            {pr.startDate || "—"} s/d {pr.finishDate || "—"}
                          </td>
                          <td className="px-3 py-2.5 text-center">
                            <span className="px-2 py-0.5 rounded-full bg-teal-50 text-teal-800 border border-teal-200 text-[10px] font-bold">
                              {pr.progressStatus || "Submitted"}
                            </span>
                          </td>
                          <td className="px-3 py-2.5 text-center font-bold text-[#1A284F]">{pr.finalScore ?? 0}%</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* ── DETAIL MODUL: Managerial Skill ── */}
          {activeModuleTag === "Managerial Skill" && (
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50/55 px-4 py-3">
                <div>
                  <h4 className="text-sm font-bold text-[#1A284F]">Detail Managerial Skill</h4>
                  <p className="text-xs text-slate-600 mt-0.5">
                    Rincian penilaian kompetensi manajerial (Self, Approver 1, Approver 2).
                  </p>
                </div>
                <span className="px-3 py-1 rounded-full bg-[#1A284F] text-white text-xs font-bold">
                  Skor Modul: {employee.managerialSkill?.score ?? 0}% ({employee.managerialSkill?.grade ?? "—"})
                </span>
              </div>
              <div className="overflow-x-auto rounded-xl border border-gray-200">
                <table className="w-full text-xs text-left border-collapse">
                  <thead className="bg-[#1A284F] text-white font-semibold">
                    <tr>
                      <th className="px-3 py-2.5 text-center w-10">No</th>
                      <th className="px-3 py-2.5">Kompetensi Manajerial</th>
                      <th className="px-3 py-2.5 text-center w-24">Self (1–5)</th>
                      <th className="px-3 py-2.5 text-center w-24">AP1 (1–5)</th>
                      <th className="px-3 py-2.5 text-center w-24">AP2 (1–5)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 bg-white">
                    {msItems.map((it) => {
                      const sVal = msSelf && !msSelf.isDraft ? msSelf.ratings?.[it.no] : undefined;
                      const ap1Map = (wfMsMeas?.assessments.approver1?.ratings ??
                        msApprovers.find((e) => e.approverLevel === 1)?.ratings) as Record<string | number, number> | undefined;
                      const ap2Map = (wfMsMeas?.assessments.approver2?.ratings ??
                        msApprovers.find((e) => e.approverLevel === 2)?.ratings) as Record<string | number, number> | undefined;
                      const a1Val = ap1Map?.[String(it.no)] ?? ap1Map?.[it.no];
                      const a2Val = ap2Map?.[String(it.no)] ?? ap2Map?.[it.no];
                      return (
                        <tr key={it.no} className="hover:bg-amber-50/25">
                          <td className="px-3 py-2.5 text-center font-semibold text-gray-500">{it.no}</td>
                          <td className="px-3 py-2.5">
                            <span className="font-semibold text-gray-900">{it.label}</span>{" "}
                            <span className="text-gray-600">{it.description}</span>
                          </td>
                          <td className="px-3 py-2.5 text-center font-semibold text-gray-700">{sVal ?? "—"}</td>
                          <td className="px-3 py-2.5 text-center font-semibold text-sky-700">{a1Val ?? "—"}</td>
                          <td className="px-3 py-2.5 text-center font-bold text-[#1A284F]">{a2Val ?? "—"}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ── DETAIL MODUL: Management Interview ── */}
          {activeModuleTag === "Management Interview" && (
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-3 rounded-xl border border-sky-200 bg-sky-50/55 px-4 py-3">
                <div>
                  <h4 className="text-sm font-bold text-[#1A284F]">Detail Management Interview</h4>
                  <p className="text-xs text-slate-600 mt-0.5">
                    Hasil penilaian Management Interview oleh BOD / Direksi.
                  </p>
                </div>
                <span className="px-3 py-1 rounded-full bg-[#1A284F] text-white text-xs font-bold">
                  Skor Modul: {(liveMIScore ?? employee.managementInterview)?.score ?? 0}% ({(liveMIScore ?? employee.managementInterview)?.grade ?? "—"})
                </span>
              </div>
              <div className="overflow-x-auto rounded-xl border border-gray-200">
                <table className="w-full text-xs text-left border-collapse">
                  <thead className="bg-[#1A284F] text-white font-semibold">
                    <tr>
                      <th className="px-3 py-2.5 text-center w-10">No</th>
                      <th className="px-3 py-2.5">Kriteria Penilaian</th>
                      {(miDetail?.penilai ?? []).map((p) => (
                        <th key={p.slot} className="px-3 py-2.5 text-center">
                          {p.penilaiName}
                          <span className="block text-[10px] font-normal text-blue-200">{p.penilaiRole}</span>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 bg-white">
                    {MI_CRITERIA.map((cr, ci) => (
                      <tr key={cr.id} className="hover:bg-sky-50/30">
                        <td className="px-3 py-2.5 text-center font-semibold text-gray-500">{ci + 1}</td>
                        <td className="px-3 py-2.5 font-semibold text-gray-900">{cr.label}</td>
                        {(miDetail?.penilai ?? []).map((p) => (
                          <td key={p.slot} className="px-3 py-2.5 text-center font-bold text-[#1A284F]">
                            {p.status === "Completed" ? (p.scores?.[cr.id] ?? "—") : "Pending"}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ── DETAIL MODUL: Inter-Dept Feedback ── */}
          {activeModuleTag === "Inter-Dept Feedback" && (
            <InterDeptFeedbackAppraisalSummary employeeId={employee.id} />
          )}
        </div>
      </div>
    </div>
  );
}

function GroupDistributionTable({ employees, groupKey, groupLabel, calibrationTargets }: {
  employees: Employee[];
  groupKey: keyof Pick<Employee, "division" | "department" | "position" | "companyUnit">;
  groupLabel: string;
  calibrationTargets: CalibrationTarget[];
}) {
  const groups = Array.from(new Set(employees.map(e => e[groupKey] as string))).sort();

  const rows = groups.map(grp => {
    const grpEmployees = employees.filter(e => (e[groupKey] as string) === grp);
    const total = grpEmployees.length || 1;
    const grades = calibrationTargets.map(cg => {
      const count = grpEmployees.filter(e => e.grade === cg.grade).length;
      const actualPct = Math.round((count / total) * 100);
      return { ...cg, count, actualPct, diff: actualPct - cg.target };
    });
    return { grp, total: grpEmployees.length, grades };
  });

  if (rows.length === 0) return (
    <div className="py-10 text-center text-gray-400 text-sm">No data available.</div>
  );

  return (
    <>
      <div className="overflow-x-auto">
        <table className="w-full text-xs border-collapse">
          <thead>
            <tr>
              <th className="px-4 py-2.5 text-left text-gray-500 font-semibold border border-gray-200 bg-gray-50 whitespace-nowrap">{groupLabel}</th>
              <th className="px-3 py-2.5 text-center text-gray-500 font-semibold border border-gray-200 bg-gray-50 whitespace-nowrap">Total HC</th>
              {calibrationTargets.map(cg => (
                <th key={cg.grade} className="px-3 py-2.5 text-center font-semibold border border-gray-200 whitespace-nowrap" style={{ background: `${cg.color}18`, color: cg.color }}>
                  {cg.grade}
                  <span className="block text-gray-400 font-normal">target {cg.target}%</span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map(row => (
              <tr key={row.grp} className="hover:bg-gray-50/50">
                <td className="px-4 py-3 border border-gray-100 font-semibold text-gray-800 whitespace-nowrap">{row.grp}</td>
                <td className="px-3 py-3 border border-gray-100 text-center text-gray-600 font-semibold">{row.total}</td>
                {row.grades.map(g => (
                  <td key={g.grade} className="px-3 py-3 border border-gray-100 text-center">
                    <div className="flex flex-col items-center gap-0.5">
                      <span className="font-bold text-gray-800">{g.count}</span>
                      <span className="text-gray-400">{g.actualPct}%</span>
                      {g.count > 0 && (
                        <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded ${
                          g.diff > 5 ? "bg-orange-50 text-orange-500" :
                          g.diff < -5 ? "bg-blue-50 text-blue-500" :
                          "bg-emerald-50 text-emerald-600"
                        }`}>
                          {g.diff > 0 ? `+${g.diff}` : g.diff}%
                        </span>
                      )}
                      <div className="w-12 h-1 bg-gray-100 rounded-full mt-1 overflow-hidden">
                        <div className="h-full rounded-full transition-all" style={{ width: `${Math.min(g.actualPct, 100)}%`, background: g.color }} />
                      </div>
                    </div>
                  </td>
                ))}
              </tr>
            ))}
            <tr className="bg-gray-50 border-t-2 border-gray-200">
              <td className="px-4 py-2.5 border border-gray-200 font-semibold text-gray-500 text-xs">Calibration Target</td>
              <td className="px-3 py-2.5 border border-gray-200 text-center text-gray-400">—</td>
              {calibrationTargets.map(cg => (
                <td key={cg.grade} className="px-3 py-2.5 border border-gray-200 text-center">
                  <span className="font-bold" style={{ color: cg.color }}>{cg.target}%</span>
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
      <div className="flex items-center gap-6 mt-4 text-xs text-gray-500">
        <div className="flex items-center gap-1.5"><span className="w-3 h-3 rounded bg-orange-100 border border-orange-300 inline-block" /> Above target (&gt;+5%)</div>
        <div className="flex items-center gap-1.5"><span className="w-3 h-3 rounded bg-blue-100 border border-blue-300 inline-block" /> Below target (&lt;-5%)</div>
        <div className="flex items-center gap-1.5"><span className="w-3 h-3 rounded bg-emerald-100 border border-emerald-300 inline-block" /> Within target</div>
      </div>
    </>
  );
}

type DistTab = "companyUnit" | "division" | "department" | "position";

function DistributionByGroup({ employees, calibrationTargets }: { employees: Employee[]; calibrationTargets: CalibrationTarget[] }) {
  const [activeTab, setActiveTab] = useState<DistTab>("companyUnit");

  const tabs: { id: DistTab; label: string; groupLabel: string }[] = [
    { id: "companyUnit", label: "By Company Unit", groupLabel: "Company Unit" },
    { id: "division",   label: "By Division",      groupLabel: "Division"     },
    { id: "department", label: "By Department",    groupLabel: "Department"   },
    { id: "position",   label: "By Position",      groupLabel: "Position"     },
  ];

  const active = tabs.find(t => t.id === activeTab)!;

  return (
    <div className="bg-white border border-gray-100 rounded-2xl shadow-sm p-6">
      <div className="flex items-center gap-1 bg-gray-100 rounded-xl p-1 mb-5 w-fit">
        {tabs.map(t => (
          <button
            key={t.id}
            onClick={() => setActiveTab(t.id)}
            className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition-all whitespace-nowrap ${
              activeTab === t.id
                ? "bg-white text-[#1A284F] shadow-sm"
                : "text-gray-500 hover:text-gray-700"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>
      <p className="text-xs text-gray-400 mb-5">
        Actual grade proportions per {active.groupLabel.toLowerCase()} vs calibration targets
      </p>
      <GroupDistributionTable employees={employees} groupKey={activeTab} groupLabel={active.groupLabel} calibrationTargets={calibrationTargets} />
    </div>
  );
}

function ModuleCell({
  data,
  settingValidated,
  settingDraft,
  isYtd,
  hideWeighted,
  pendingApprovalDot,
}: {
  data: ScoreGrade | null;
  settingValidated?: boolean;
  settingDraft?: boolean;
  isYtd?: boolean;
  hideWeighted?: boolean;
  pendingApprovalDot?: boolean;
}) {
  if (!data || data.score <= 0) {
    if (settingValidated) {
      return (
        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
          Setting
        </span>
      );
    }
    if (settingDraft) {
      return (
        <span
          className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200"
          title="Sudah dibuat namun belum di-submit (Mode Draft)"
        >
          Draft
        </span>
      );
    }
    return <span className="text-gray-300 text-xs">—</span>;
  }
  return (
    <div className="flex flex-col items-center gap-0.5">
      {pendingApprovalDot && (
        <Tooltip>
          <TooltipTrigger asChild>
            <span
              tabIndex={0}
              aria-label="On Progress Approving/Assessing"
              className="inline-block w-2 h-2 rounded-full bg-amber-300 border border-amber-400/80 ring-2 ring-amber-100/80 cursor-help mb-0.5"
            />
          </TooltipTrigger>
          <TooltipContent side="top" className="bg-[#1A284F] text-white text-[11px] font-medium px-2.5 py-1.5 rounded-lg shadow-lg z-[70]">
            On Progress Approving/Assessing
          </TooltipContent>
        </Tooltip>
      )}
      <div className="inline-flex items-center gap-1">
        <span className="font-semibold text-gray-800 text-xs">{data.score}%</span>
        {isYtd && (
          <span
            className="px-1 py-0.5 rounded bg-amber-50 text-amber-700 border border-amber-200 text-[9px] font-bold leading-none"
            title="Nilai berjalan Year-to-Date (menunggu kelengkapan 12 bulan & Validated HR ICF)"
          >
            YTD
          </span>
        )}
      </div>
      {!hideWeighted && typeof data.weightedScore === "number" && typeof data.weightPct === "number" && (
        <span className="text-[9px] font-semibold text-indigo-700 whitespace-nowrap">
          ×{data.weightPct}% = {data.weightedScore.toFixed(2)}
        </span>
      )}
      <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${gradeColor(data.grade)}`}>{data.grade}</span>
    </div>
  );
}

type SortKey = "fullName" | "totalScore" | "grade" | "department" | "division" | "companyUnit" | "position" | "approvalCompleteDate";
type SortDir = "asc" | "desc";

function SortIcon({ col, sortKey, sortDir }: { col: SortKey; sortKey: SortKey; sortDir: SortDir }) {
  if (sortKey !== col) return <ChevronsUpDown className="w-3 h-3 text-gray-400 shrink-0" />;
  return sortDir === "asc"
    ? <ChevronUp className="w-3 h-3 text-[#1A284F] shrink-0" />
    : <ChevronDown className="w-3 h-3 text-[#1A284F] shrink-0" />;
}

export function PerformanceAppraisalSummary({ role, lockedUnits }: { role: Role; lockedUnits?: string[] }) {
  const [year, setYear]               = useState("2026");
  const [companyUnit, setCompanyUnit] = useState("All Units");
  const [division, setDivision]       = useState("All Divisions");
  const [department, setDepartment]   = useState("All Departments");
  const [position, setPosition]       = useState("All Positions");
  const [selectedGrade, setSelectedGrade] = useState<string | null>(null);
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);
  const [sortKey, setSortKey]   = useState<SortKey>("totalScore");
  const [sortDir, setSortDir]   = useState<SortDir>("desc");
  const [calibrationTargets, setCalibrationTargets] = useState<CalibrationTarget[]>(
    () => readCalibrationTargets("All Units")
  );

  // Live Management Interview scores from BOD assessment
  const buildMIScores = useCallback((): Record<string, ScoreGrade> => {
    const result: Record<string, ScoreGrade> = {};
    for (const emp of getLiveTransactionalEmployees()) {
      if (emp.managementInterview && emp.managementInterview.score > 0) {
        result[emp.id] = emp.managementInterview;
      } else {
        const storeId = MI_EMPLOYEE_STORE_MAP[emp.id] ?? emp.id;
        const pct = getPenilai1ScoreAsPercent(storeId, emp.fullName);
        if (pct !== null && pct > 0) {
          result[emp.id] = { score: parseFloat(pct.toFixed(2)), grade: gradeFromScore(pct).grade };
        }
      }
    }
    return result;
  }, []);
  const [liveMI, setLiveMI] = useState<Record<string, ScoreGrade>>(buildMIScores);
  useEffect(() => subscribeScores(() => setLiveMI(buildMIScores())), [buildMIScores]);
  const [refreshTick, setRefreshTick] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(25);
  useEffect(() => {
    const onRefresh = () => setRefreshTick((t) => t + 1);
    window.addEventListener("pa-auth-updated", onRefresh);
    window.addEventListener("appraisal-updated", onRefresh);
    window.addEventListener("feedback-updated", onRefresh);
    window.addEventListener("pa-db-hydrated", onRefresh);
    window.addEventListener("storage", onRefresh);
    void syncDraftSettingsLiveForSummary().then((didChange) => {
      if (didChange) setRefreshTick((t) => t + 1);
    });
    return () => {
      window.removeEventListener("pa-auth-updated", onRefresh);
      window.removeEventListener("appraisal-updated", onRefresh);
      window.removeEventListener("feedback-updated", onRefresh);
      window.removeEventListener("pa-db-hydrated", onRefresh);
      window.removeEventListener("storage", onRefresh);
    };
  }, []);

  // Reload calibration targets from localStorage whenever the company-unit filter changes.
  // This picks up any submission made in /hr/calibration/setting without a page reload.
  useEffect(() => {
    setCalibrationTargets(readCalibrationTargets(companyUnit));
  }, [companyUnit]);

  const handleSort = (key: SortKey) => {
    if (sortKey === key) setSortDir(d => d === "asc" ? "desc" : "asc");
    else { setSortKey(key); setSortDir("desc"); }
  };

  const activeUser = getActiveUser();
  const scopedMeta = getScopedFilterOptionsForUser(activeUser);
  const isGlobalViewer = isAdminOrHrIcfRole(activeUser.role) || activeUser.role === "BOD";
  const { lockedUnits: authLockedUnits } = useAuthStore();
  const globalLockedUnits = isGlobalViewer ? (lockedUnits ?? authLockedUnits) : undefined;
  const supervisorAllowedIds = useMemo(
    () =>
      new Set(
        !isGlobalViewer
          ? getAuthorizedSubordinates(activeUser).map(
              (u) => `${canonicalizeCompanyUnitName(u.company).toLowerCase()}::${String(u.regNo || u.employeeId || u.id).trim().toLowerCase()}`,
            )
          : [],
      ),
    [isGlobalViewer, activeUser, refreshTick],
  );

  const liveEmployees = useMemo(() => getLiveTransactionalEmployees(), [refreshTick]);
  const visibleBaseEmployees = useMemo(
    () =>
      liveEmployees.filter((emp) => {
        if (!isGlobalViewer) {
          const refKey = `${canonicalizeCompanyUnitName(emp.companyUnit).toLowerCase()}::${String(emp.regNo || emp.id || emp.userId).trim().toLowerCase()}`;
          return supervisorAllowedIds.has(refKey);
        }
        if (globalLockedUnits && !globalLockedUnits.includes(emp.companyUnit)) return false;
        return true;
      }),
    [liveEmployees, isGlobalViewer, supervisorAllowedIds, globalLockedUnits],
  );
  const approvedSettingKeySet = useMemo(() => {
    const set = new Set<string>();
    for (const w of loadWorkflowRecords()) {
      if (w.year !== year || w.phase !== "setting") continue;
      const a2 = w.decisions.approver2?.status ?? "";
      const val = w.decisions.validator?.status ?? "";
      if (val === "Validated" || a2 === "Approved" || a2 === "Validated" || a2.startsWith("Assessed")) {
        for (const cand of buildEmployeeIdMatchSet(w.employeeId)) {
          set.add(`${cand.toLowerCase()}::${w.module}`);
        }
        set.add(`${normalizeEmployeeId(w.employeeId).toLowerCase()}::${w.module}`);
      }
    }
    return set;
  }, [year, refreshTick]);

  const submittedSettingKeySet = useMemo(() => {
    const set = new Set<string>();
    for (const w of loadWorkflowRecords()) {
      if (w.year !== year || w.phase !== "setting") continue;
      for (const cand of buildEmployeeIdMatchSet(w.employeeId)) {
        set.add(`${cand.toLowerCase()}::${w.module}`);
      }
      set.add(`${normalizeEmployeeId(w.employeeId).toLowerCase()}::${w.module}`);
    }
    return set;
  }, [year, refreshTick]);

  const allWorkflowRecordsMemo = useMemo(() => loadWorkflowRecords(), [refreshTick]);

  const isMeasurementModuleFullyApproved = useCallback(
    (
      empId: string,
      modName: "SMART Goals" | "Appraisal Form" | "Project" | "Managerial Skill",
      owner?: ManagedUser,
    ): boolean => {
      const rec = findBestWorkflowRecordForEmployee(allWorkflowRecordsMemo, empId, modName, "measurement", year);
      if (!rec) return false;
      const val = rec.decisions.validator?.status ?? "";
      const a2 = rec.decisions.approver2?.status ?? "";
      const a1 = rec.decisions.approver1?.status ?? "";
      if (modName === "SMART Goals") {
        return evaluateFourStepWorkflowState(rec, owner).isFinalValidated;
      }
      if (val === "Validated" || a2 === "Validated" || a2 === "Approved" || a2.startsWith("Assessed")) {
        return true;
      }
      const hasAp2 = Boolean(String(owner?.regNoAp2 ?? "").trim());
      if (!hasAp2 && (a1 === "Approved" || a1 === "Validated" || a1.startsWith("Assessed"))) {
        return true;
      }
      return false;
    },
    [allWorkflowRecordsMemo, year],
  );

  const feedbackStatusByEmpNorm = useMemo(() => {
    const map = new Map<string, FeedbackSubmission>();
    for (const sub of loadFeedbackSubmissions()) {
      const rawEmp = String(sub.row?.employeeId ?? "").trim();
      if (!rawEmp) continue;
      map.set(normalizeEmployeeId(rawEmp).toLowerCase(), sub);
      for (const cand of buildEmployeeIdMatchSet(rawEmp)) {
        map.set(cand.toLowerCase(), sub);
      }
    }
    return map;
  }, [refreshTick]);

  const resolveDeptFeedbackStatus = useCallback(
    (empId: string): {
      label: "Unsubmitted" | "Nominating" | "Evaluating" | "Summarize" | "Done";
      cls: string;
    } => {
      const sub =
        feedbackStatusByEmpNorm.get(normalizeEmployeeId(empId).toLowerCase()) ??
        feedbackStatusByEmpNorm.get(empId.trim().toLowerCase());
      if (sub && isFeedbackFollowUpComplete(sub)) {
        return { label: "Done", cls: "bg-emerald-50 text-emerald-700 border-emerald-200" };
      }
      if (sub && Boolean(sub.summarySubmittedAt)) {
        return { label: "Summarize", cls: "bg-sky-50 text-sky-700 border-sky-200" };
      }
      if (sub && (sub.feedbacks?.length ?? 0) > 0) {
        return { label: "Evaluating", cls: "bg-amber-50 text-amber-700 border-amber-200" };
      }
      if (sub && (sub.nominations?.length ?? 0) > 0) {
        return { label: "Nominating", cls: "bg-cyan-50 text-cyan-700 border-cyan-200" };
      }
      return { label: "Unsubmitted", cls: "bg-slate-100 text-slate-600 border-slate-200" };
    },
    [feedbackStatusByEmpNorm],
  );

  const draftPresenceMaps = useMemo(() => {
    let kpiByEmp: Record<string, unknown[]> = {};
    let sgByEmp: Record<string, Array<Record<string, unknown>>> = {};
    try {
      const rawKpi = safeGetLocalRaw("pa_kpi_setting_by_emp_v2");
      if (rawKpi) {
        const parsed = JSON.parse(rawKpi);
        if (parsed && typeof parsed === "object") kpiByEmp = parsed as Record<string, unknown[]>;
      }
    } catch {
      kpiByEmp = {};
    }
    try {
      const rawSg = safeGetLocalRaw("sg_goals_by_emp_v2");
      if (rawSg) {
        const parsed = JSON.parse(rawSg);
        if (parsed && typeof parsed === "object") sgByEmp = parsed as Record<string, Array<Record<string, unknown>>>;
      }
    } catch {
      sgByEmp = {};
    }
    const kpiLowerMap = new Map<string, unknown[]>();
    for (const [k, v] of Object.entries(kpiByEmp)) {
      if (Array.isArray(v) && v.length > 0) kpiLowerMap.set(k.trim().toLowerCase(), v);
    }
    const sgLowerMap = new Map<string, Array<Record<string, unknown>>>();
    for (const [k, v] of Object.entries(sgByEmp)) {
      if (Array.isArray(v) && v.length > 0) sgLowerMap.set(k.trim().toLowerCase(), v);
    }
    return { kpiLowerMap, sgLowerMap };
  }, [refreshTick]);

  const isSettingFullyApproved = (empId: string, modName: "KPI" | "SMART Goals"): boolean => {
    const normLow = normalizeEmployeeId(empId).toLowerCase();
    if (approvedSettingKeySet.has(`${normLow}::${modName}`)) return true;
    for (const cand of buildEmployeeIdMatchSet(empId)) {
      if (approvedSettingKeySet.has(`${cand.toLowerCase()}::${modName}`)) return true;
    }
    return false;
  };

  const isSettingDraftUnsubmitted = (empId: string, modName: "KPI" | "SMART Goals"): boolean => {
    if (year !== "2026") return false;
    const candidates = buildEmployeeIdMatchSet(empId);
    candidates.add(normalizeEmployeeId(empId));
    for (const cand of candidates) {
      if (submittedSettingKeySet.has(`${cand.toLowerCase()}::${modName}`)) {
        return false;
      }
    }
    if (modName === "KPI") {
      const ownerObj = managedUsersById.get(empId.toLowerCase());
      const ignoreDefaultSecA = Boolean(
        ownerObj && isRsupGroupCompanyUnit(ownerObj.company) && !isRsupOperationalDirectorUser(ownerObj),
      );
      const hasValidKpiRow = (items: unknown[]): boolean =>
        items.some((it) => {
          if (!it || typeof it !== "object") return false;
          const rec = it as Record<string, unknown>;
          if (ignoreDefaultSecA && String(rec.section ?? "A").trim().toUpperCase() === "A") {
            return false;
          }
          return Boolean(
            String(rec.kpi ?? "").trim() ||
              String(rec.definisi ?? "").trim() ||
              String(rec.target ?? "").trim(),
          );
        });
      for (const cand of candidates) {
        const list = draftPresenceMaps.kpiLowerMap.get(cand.toLowerCase());
        if (list && hasValidKpiRow(list)) return true;
      }
      const slice = readEmployeeKpiSettingSlice(empId);
      if (slice && Array.isArray(slice.items) && hasValidKpiRow(slice.items)) {
        return true;
      }
      return false;
    }
    // SMART Goals
    const hasValidSgContent = (goals: Array<Record<string, unknown>>): boolean =>
      goals.some((g) => {
        if (!g || typeof g !== "object") return false;
        const plans = Array.isArray(g.actionPlans) ? (g.actionPlans as Array<{ description?: string }>) : [];
        return Boolean(
          String(g.specific ?? "").trim() ||
            String(g.measurable ?? "").trim() ||
            String(g.attainable ?? "").trim() ||
            String(g.relevant ?? "").trim() ||
            String(g.timely ?? "").trim() ||
            String(g.bukti ?? "").trim() ||
            String(g.target ?? "").trim() ||
            plans.some((ap) => Boolean(String(ap?.description ?? "").trim())),
        );
      });
    for (const cand of candidates) {
      const goals = draftPresenceMaps.sgLowerMap.get(cand.toLowerCase());
      if (goals && hasValidSgContent(goals)) return true;
    }
    return false;
  };

  const baseFiltered = useMemo(
    () =>
      visibleBaseEmployees.filter((emp) => {
        if (companyUnit !== "All Units" && emp.companyUnit !== companyUnit) return false;
        if (division !== "All Divisions" && emp.division !== division) return false;
        if (department !== "All Departments" && emp.department !== department) return false;
        if (position !== "All Positions" && emp.position !== position) return false;
        return true;
      }),
    [visibleBaseEmployees, companyUnit, division, department, position],
  );

  const filtered = useMemo(
    () =>
      selectedGrade
        ? baseFiltered.filter((emp) => emp.grade === selectedGrade)
        : baseFiltered,
    [baseFiltered, selectedGrade],
  );

  const sorted = useMemo(() => {
    const GRADE_SORT_ORDER = ["A+", "A", "B", "C", "D", "E"];
    const selfLower = activeUser.employeeId.toLowerCase();
    return [...filtered].sort((a, b) => {
      const aSelf = a.id.toLowerCase() === selfLower;
      const bSelf = b.id.toLowerCase() === selfLower;
      if (aSelf !== bSelf) return aSelf ? -1 : 1;
      let cmp = 0;
      if (sortKey === "totalScore") cmp = a.totalScore - b.totalScore;
      else if (sortKey === "grade") cmp = GRADE_SORT_ORDER.indexOf(a.grade) - GRADE_SORT_ORDER.indexOf(b.grade);
      else cmp = (a[sortKey] ?? "").toString().localeCompare((b[sortKey] ?? "").toString());
      return sortDir === "asc" ? cmp : -cmp;
    });
  }, [filtered, activeUser.employeeId, sortKey, sortDir]);

  const gradeCounts = useMemo(() => {
    const counts: Record<string, number> = { "A+": 0, A: 0, B: 0, C: 0, D: 0, E: 0 };
    for (const e of baseFiltered) {
      if (counts[e.grade] !== undefined) counts[e.grade]++;
    }
    return ["A+", "A", "B", "C", "D", "E"].map((g) => ({ grade: g, count: counts[g] ?? 0 }));
  }, [baseFiltered]);

  const avgScore = useMemo(
    () =>
      filtered.length
        ? (filtered.reduce((s, e) => s + e.totalScore, 0) / filtered.length).toFixed(1)
        : "—",
    [filtered],
  );

  useEffect(() => {
    setCurrentPage(1);
  }, [companyUnit, division, department, position, year, selectedGrade]);

  const totalPages = Math.max(1, Math.ceil(sorted.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const pagedSorted = useMemo(
    () => sorted.slice((safePage - 1) * pageSize, safePage * pageSize),
    [sorted, safePage, pageSize],
  );

  const managedUsersById = useMemo(() => {
    const map = new Map<string, ReturnType<typeof loadManagedUsers>[number]>();
    loadManagedUsers().forEach((u) => {
      map.set(u.employeeId.toLowerCase(), u);
    });
    return map;
  }, [liveEmployees]);

  const dynamicFilterOpts = useMemo(() => {
    const poolByUnit =
      companyUnit === "All Units"
        ? visibleBaseEmployees
        : visibleBaseEmployees.filter((e) => e.companyUnit === companyUnit);
    const poolByDiv =
      division === "All Divisions"
        ? poolByUnit
        : poolByUnit.filter((e) => e.division === division);
    const poolByDept =
      department === "All Departments"
        ? poolByDiv
        : poolByDiv.filter((e) => e.department === department);

    const uniq = (arr: string[]) =>
      Array.from(new Set(arr.map((s) => s.trim()).filter((s) => s && s !== "-"))).sort((a, b) => a.localeCompare(b));

    const extraManagedUnits = !isGlobalViewer
      ? (activeUser.managedUnits ?? []).map((u) => canonicalizeCompanyUnitName(u)).filter(Boolean)
      : [];
    const exclusiveDivSet =
      !isGlobalViewer && activeUser.role === "Division" && (activeUser.divisionRoleScopes ?? []).length > 0
        ? new Set((activeUser.divisionRoleScopes ?? []).map((d) => d.trim().toLowerCase()).filter(Boolean))
        : null;
    const divList = uniq(
      poolByUnit
        .filter((e) => {
          if (!exclusiveDivSet) return true;
          if (canonicalizeCompanyUnitName(e.companyUnit) === canonicalizeCompanyUnitName(activeUser.company)) {
            return exclusiveDivSet.has(e.division.trim().toLowerCase());
          }
          return true;
        })
        .map((e) => e.division),
    );
    const units = uniq([...visibleBaseEmployees.map((e) => e.companyUnit), ...extraManagedUnits]);
    return {
      companyUnit: units.length === 1 && !isGlobalViewer ? [units[0]] : ["All Units", ...units],
      division: ["All Divisions", ...(exclusiveDivSet ? uniq([...(activeUser.divisionRoleScopes ?? []), ...divList]) : divList)],
      department: ["All Departments", ...uniq(poolByDiv.map((e) => e.department))],
      position: ["All Positions", ...uniq(poolByDept.map((e) => e.position))],
    };
  }, [
    visibleBaseEmployees,
    companyUnit,
    division,
    department,
    isGlobalViewer,
    activeUser.role,
    activeUser.company,
    (activeUser.divisionRoleScopes ?? []).join(","),
    (activeUser.managedUnits ?? []).join(","),
  ]);

  useEffect(() => {
    if (!dynamicFilterOpts.companyUnit.includes(companyUnit)) {
      setCompanyUnit(dynamicFilterOpts.companyUnit[0] ?? "All Units");
    }
  }, [dynamicFilterOpts.companyUnit, companyUnit]);

  const handleDownloadReport = () => {
    const leftHeaders = [
      "No",
      "Reg No",
      "ID Karyawan",
      "Nama Karyawan",
      "Divisi",
      "Departemen",
      "Bagian",
      "Jabatan",
      "Join Date",
      "Masa Kerja",
      "Update Terakhir",
    ];
    const hdrNavy = { bg: EXCEL_THEME.headerNavyBg, fg: EXCEL_THEME.white, bold: true, align: "center" as const, vAlign: "center" as const, borderColor: "334155" };
    const hdrBlue = { bg: "1D4ED8", fg: EXCEL_THEME.white, bold: true, align: "center" as const, vAlign: "center" as const, borderColor: "1E40AF" };
    const hdrAmber = { bg: "B45309", fg: EXCEL_THEME.white, bold: true, align: "center" as const, vAlign: "center" as const, borderColor: "92400E" };
    const hdrEmerald = { bg: "047857", fg: EXCEL_THEME.white, bold: true, align: "center" as const, vAlign: "center" as const, borderColor: "065F46" };

    const row0: StyledExcelCell[] = [
      ...leftHeaders.map((h) => ({ value: h, style: hdrNavy })),
      { value: "KPI", style: hdrBlue },
      { value: "SMART Goals", style: hdrBlue },
      { value: "Appraisal Form", style: hdrBlue },
      { value: "", style: hdrBlue },
      { value: "", style: hdrBlue },
      { value: "", style: hdrBlue },
      { value: "Project", style: hdrBlue },
      { value: "Dept Feedback", style: hdrBlue },
      { value: "Supervisor Level", style: hdrAmber },
      { value: "", style: hdrAmber },
      { value: "Score & Grade", style: hdrEmerald },
      { value: "", style: hdrEmerald },
    ];
    const row1: StyledExcelCell[] = [
      ...leftHeaders.map(() => ({ value: "", style: hdrNavy })),
      { value: "", style: hdrBlue },
      { value: "", style: hdrBlue },
      { value: "Form A", style: hdrBlue },
      { value: "Form B", style: hdrBlue },
      { value: "Form C", style: hdrBlue },
      { value: "Nilai Form", style: hdrBlue },
      { value: "", style: hdrBlue },
      { value: "", style: hdrBlue },
      { value: "Managerial Skill", style: hdrAmber },
      { value: "Mgmt Interview", style: hdrAmber },
      { value: "Score", style: hdrEmerald },
      { value: "Grade", style: hdrEmerald },
    ];

    const merges: StyledExcelMerge[] = [
      ...leftHeaders.map((_, ci) => ({ sRow: 0, sCol: ci, eRow: 1, eCol: ci })),
      { sRow: 0, sCol: 11, eRow: 1, eCol: 11 },
      { sRow: 0, sCol: 12, eRow: 1, eCol: 12 },
      { sRow: 0, sCol: 13, eRow: 0, eCol: 16 },
      { sRow: 0, sCol: 17, eRow: 1, eCol: 17 },
      { sRow: 0, sCol: 18, eRow: 1, eCol: 18 },
      { sRow: 0, sCol: 19, eRow: 0, eCol: 20 },
      { sRow: 0, sCol: 21, eRow: 0, eCol: 22 },
    ];

    const modFmt = (m?: { score: number; grade: string } | null) =>
      m && m.score > 0 ? `${m.score.toFixed(1)}% (${m.grade})` : "—";
    const settingModFmt = (empId: string, modName: "KPI" | "SMART Goals", m?: { score: number; grade: string } | null) => {
      if (m && m.score > 0) return `${m.score.toFixed(1)}% (${m.grade})`;
      if (isSettingFullyApproved(empId, modName)) return "Setting";
      if (isSettingDraftUnsubmitted(empId, modName)) return "Draft";
      return "—";
    };

    const rowsOut: StyledExcelCell[][] = [row0, row1];
    const rowHeights: Record<number, number> = { 0: 26, 1: 22 };

    sorted.forEach((emp, idx) => {
      const u = managedUsersById.get(emp.id.toLowerCase());
      const zebraBg = idx % 2 === 0 ? EXCEL_THEME.zebraEven : EXCEL_THEME.zebraOdd;
      const miData = liveMI[emp.id] ?? emp.managementInterview;
      const deptFb = resolveDeptFeedbackStatus(emp.id);
      const vals = [
        String(idx + 1),
        u?.regNo || "-",
        emp.id,
        emp.fullName,
        emp.division,
        emp.department,
        u?.bagian || "-",
        u?.position || emp.position || "-",
        emp.joined,
        emp.tenure,
        emp.approvalCompleteDate,
        settingModFmt(emp.id, "KPI", emp.kpi),
        settingModFmt(emp.id, "SMART Goals", emp.smartGoals),
        modFmt(emp.formA),
        modFmt(emp.formB),
        modFmt(emp.formC),
        modFmt(emp.appraisalForm),
        modFmt(emp.project),
        deptFb.label,
        modFmt(emp.managerialSkill),
        modFmt(miData),
        `${emp.totalScore.toFixed(1)}%`,
        emp.grade,
      ];
      rowsOut.push(
        vals.map((val, ci) => ({
          value: val,
          style: {
            bg: ci >= 21 ? "ECFDF5" : ci >= 19 ? "FFFBEB" : ci === 16 ? "DBEAFE" : ci >= 11 ? "EFF6FF" : zebraBg,
            fg: EXCEL_THEME.textDark,
            bold: ci === 3 || ci === 16 || ci >= 21,
            align: ci === 0 || ci >= 8 ? "center" : "left",
          },
        })),
      );
      rowHeights[rowsOut.length - 1] = 24;
    });

    exportStyledXLSX(`Performance_Appraisal_Summary_${year}.xlsx`, {
      sheetName: "PA Summary",
      colWidths: [6, 14, 14, 26, 20, 20, 18, 22, 13, 14, 15, 14, 14, 12, 12, 12, 22, 14, 14, 16, 16, 12, 10],
      rowHeights,
      rows: rowsOut,
      merges,
    });
  };

  return (
    <div className="w-full flex flex-col gap-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-1">Performance Appraisal Summary</h2>
        <div className="flex flex-wrap items-center gap-2">
          <p className="text-sm text-gray-500">
            {role === "hr"
              ? "Consolidated appraisal results for all employees with completed approvals"
              : "Appraisal results for employees under your hierarchical & approval authority"}
          </p>
          {!isGlobalViewer && (
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-50 text-[#1A284F] border border-blue-200">
              Cakupan Wewenang: {scopedMeta.authorityLabel}
            </span>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-8 gap-3.5">
        <AnalyticsStatCard
          className="lg:col-span-2"
          title="Total Employees"
          value={filtered.length}
          subtitle={selectedGrade ? `Filtered Grade ${selectedGrade}` : "Participants in scope"}
          icon={<Users className="w-5 h-5" />}
          tone="navy"
          index={0}
        />
        <AnalyticsStatCard
          className="lg:col-span-2"
          title="Average Score"
          value={avgScore}
          subtitle={selectedGrade ? `Grade ${selectedGrade} average` : "Across all modules"}
          icon={<TrendingUp className="w-5 h-5" />}
          tone="plum"
          index={1}
        />
        <div
          style={{ animationDelay: "100ms" }}
          className={`sm:col-span-2 lg:col-span-4 group relative overflow-hidden bg-gradient-to-br ${ANALYTICS_CARD_TONES.emerald.gradient} border ${ANALYTICS_CARD_TONES.emerald.border} rounded-2xl p-4 flex flex-col justify-between min-h-[126px] shadow-sm transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-lg pa-card-motion`}
        >
          <div
            className="pointer-events-none absolute -right-5 -bottom-6 w-28 h-28 rounded-full transition-transform duration-500 ease-out group-hover:scale-125"
            style={{ backgroundColor: `${ANALYTICS_CARD_TONES.emerald.accentHex}0D` }}
          />
          <div className="flex items-start justify-between gap-2 relative z-10 mb-2.5">
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <p className="text-xs font-medium text-gray-500">Grade Distribution</p>
                {selectedGrade && (
                  <button
                    type="button"
                    onClick={() => setSelectedGrade(null)}
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#1A284F] text-white text-[10px] font-bold hover:bg-[#131d3b] cursor-pointer"
                  >
                    Grade {selectedGrade} <X className="w-2.5 h-2.5" />
                  </button>
                )}
              </div>
              <p className="text-[11px] text-gray-400 mt-0.5">Klik grade untuk memfilter data karyawan</p>
            </div>
            <div
              className="w-10 h-10 rounded-xl text-white flex items-center justify-center shrink-0 shadow-sm transition-transform duration-300 ease-out group-hover:scale-110 group-hover:-rotate-3"
              style={{ backgroundColor: ANALYTICS_CARD_TONES.emerald.accentHex }}
            >
              <Award className="w-5 h-5" />
            </div>
          </div>
          <div className="grid grid-cols-6 gap-2 relative z-10">
            {gradeCounts.map(({ grade, count }) => {
              const isAct = selectedGrade === grade;
              return (
                <button
                  key={grade}
                  type="button"
                  onClick={() => setSelectedGrade((prev) => (prev === grade ? null : grade))}
                  title={isAct ? `Klik untuk melepas filter Grade ${grade}` : `Klik untuk memfilter Grade ${grade}`}
                  className={`flex flex-col items-center justify-center gap-1 rounded-xl py-1.5 px-1 transition-all duration-200 hover:-translate-y-0.5 shadow-2xs cursor-pointer ${
                    isAct
                      ? "bg-[#1A284F] text-white border-2 border-[#1A284F] ring-2 ring-[#1A284F]/25"
                      : "bg-white/85 border border-[#D3EBE1]/80 hover:border-emerald-400"
                  }`}
                >
                  <span className={`text-[11px] font-bold px-2 py-0.5 rounded-md ${gradeColor(grade)}`}>{grade}</span>
                  <span className={`text-base font-extrabold tabular-nums leading-tight ${isAct ? "text-white" : "text-[#111827]"}`}>{count}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Filter dipindahkan ke bawah deretan summary card */}
      <div className="bg-gradient-to-r from-slate-50 via-white to-sky-50/40 border border-slate-200/80 rounded-2xl px-6 py-4 shadow-sm">
        <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-5">
          <FilterSelect label="Year" options={filterOptions.year} value={year} onChange={setYear} />
          <FilterSelect
            label="Company Unit"
            options={dynamicFilterOpts.companyUnit}
            value={companyUnit}
            onChange={(val) => {
              setCompanyUnit(val);
              setDivision("All Divisions");
              setDepartment("All Departments");
              setPosition("All Positions");
            }}
          />
          <FilterSelect
            label="Division"
            options={dynamicFilterOpts.division}
            value={division}
            onChange={(val) => {
              setDivision(val);
              setDepartment("All Departments");
              setPosition("All Positions");
            }}
          />
          <FilterSelect
            label="Department"
            options={dynamicFilterOpts.department}
            value={department}
            onChange={(val) => {
              setDepartment(val);
              setPosition("All Positions");
            }}
          />
          <FilterSelect
            label="Position"
            options={dynamicFilterOpts.position}
            value={position}
            onChange={setPosition}
          />
        </div>
      </div>

      <div className="bg-white border border-gray-100 rounded-2xl shadow-sm overflow-hidden mb-8">
        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <h3 className="font-semibold text-gray-900">Employee Appraisal Results</h3>
            <span className="text-xs text-gray-400 font-medium">{filtered.length} employees</span>
          </div>
          <button
            type="button"
            onClick={handleDownloadReport}
            className="flex items-center gap-2 bg-[#1A284F] text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-[#131d3b] transition-colors shadow-sm"
          >
            <Download className="w-4 h-4" />
            Download Report
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left border-collapse">
            <thead className="bg-gray-50 text-xs text-gray-600 font-semibold">
              <tr className="border-b border-gray-200">
                <th rowSpan={2} className="px-3 py-2.5 whitespace-nowrap border border-gray-200 bg-gray-100 text-center">No</th>
                <th rowSpan={2} className="px-4 py-2.5 whitespace-nowrap border border-gray-200 bg-gray-100 text-center">Aksi</th>
                <th rowSpan={2} className="px-4 py-2.5 whitespace-nowrap border border-gray-200 bg-gray-100">Reg No</th>
                <th rowSpan={2} className="px-4 py-2.5 whitespace-nowrap border border-gray-200 bg-gray-100">ID Karyawan</th>
                <th rowSpan={2} className="px-4 py-2.5 whitespace-nowrap border border-gray-200 bg-gray-100 cursor-pointer hover:bg-gray-200 select-none" onClick={() => handleSort("fullName")}>
                  <div className="flex items-center gap-1">Nama Karyawan <SortIcon col="fullName" sortKey={sortKey} sortDir={sortDir} /></div>
                </th>
                <th rowSpan={2} className="px-4 py-2.5 whitespace-nowrap border border-gray-200 bg-gray-100 cursor-pointer hover:bg-gray-200 select-none" onClick={() => handleSort("division")}>
                  <div className="flex items-center gap-1">Divisi <SortIcon col="division" sortKey={sortKey} sortDir={sortDir} /></div>
                </th>
                <th rowSpan={2} className="px-4 py-2.5 whitespace-nowrap border border-gray-200 bg-gray-100 cursor-pointer hover:bg-gray-200 select-none" onClick={() => handleSort("department")}>
                  <div className="flex items-center gap-1">Departemen <SortIcon col="department" sortKey={sortKey} sortDir={sortDir} /></div>
                </th>
                <th rowSpan={2} className="px-4 py-2.5 whitespace-nowrap border border-gray-200 bg-gray-100">Bagian</th>
                <th rowSpan={2} className="px-4 py-2.5 whitespace-nowrap border border-gray-200 bg-gray-100 cursor-pointer hover:bg-gray-200 select-none" onClick={() => handleSort("position")}>
                  <div className="flex items-center gap-1">Jabatan <SortIcon col="position" sortKey={sortKey} sortDir={sortDir} /></div>
                </th>
                <th rowSpan={2} className="px-4 py-2.5 whitespace-nowrap border border-gray-200 bg-gray-100">Join Date</th>
                <th rowSpan={2} className="px-4 py-2.5 whitespace-nowrap border border-gray-200 bg-gray-100">Masa Kerja</th>
                <th rowSpan={2} className="px-4 py-2.5 whitespace-nowrap border border-gray-200 bg-gray-100 cursor-pointer hover:bg-gray-200 select-none" onClick={() => handleSort("approvalCompleteDate")}>
                  <div className="flex items-center gap-1">Update Terakhir <SortIcon col="approvalCompleteDate" sortKey={sortKey} sortDir={sortDir} /></div>
                </th>
                <th rowSpan={2} className="px-3 py-2.5 text-center whitespace-nowrap border border-gray-200 bg-blue-50 text-blue-700">KPI</th>
                <th rowSpan={2} className="px-3 py-2.5 text-center whitespace-nowrap border border-gray-200 bg-blue-50 text-blue-700">SMART Goals</th>
                <th colSpan={4} className="px-3 py-2 text-center whitespace-nowrap border border-gray-200 bg-blue-100 text-blue-700 uppercase tracking-wide">Appraisal Form</th>
                <th rowSpan={2} className="px-3 py-2.5 text-center whitespace-nowrap border border-gray-200 bg-blue-50 text-blue-700">Project</th>
                <th rowSpan={2} className="px-2.5 py-2.5 text-center whitespace-nowrap border border-gray-200 bg-blue-50 text-blue-700">Dept Feedback</th>
                <th colSpan={2} className="px-3 py-2 text-center whitespace-nowrap border border-gray-200 bg-amber-100 text-amber-700 uppercase tracking-wide">Supervisor Level</th>
                <th colSpan={2} className="px-3 py-2 text-center whitespace-nowrap border border-gray-200 bg-emerald-100 text-emerald-700 uppercase tracking-wide">Score &amp; Grade</th>
              </tr>
              <tr className="border-b border-gray-200">
                <th className="px-3 py-2 text-center whitespace-nowrap border border-gray-200 bg-blue-50/60 text-blue-600">Form A</th>
                <th className="px-3 py-2 text-center whitespace-nowrap border border-gray-200 bg-blue-50/60 text-blue-600">Form B</th>
                <th className="px-3 py-2 text-center whitespace-nowrap border border-gray-200 bg-blue-50/60 text-blue-600">Form C</th>
                <th
                  className="px-3 py-2 text-center whitespace-nowrap border border-gray-200 bg-sky-100/80 text-[#1A284F] font-bold"
                  title="Hasil kalkulasi penggabungan Form A, Form B, dan Form C sesuai bobot form serta kontribusi terhadap bobot modul di Scores & Calibration"
                >
                  Nilai Form
                </th>
                <th className="px-3 py-2 text-center whitespace-nowrap border border-gray-200 bg-amber-50/70 text-amber-600">Managerial Skill</th>
                <th className="px-3 py-2 text-center whitespace-nowrap border border-gray-200 bg-amber-50/70 text-amber-600">Mgmt Interview</th>
                <th className="px-3 py-2 text-center whitespace-nowrap border border-gray-200 bg-emerald-50/70 text-emerald-700 cursor-pointer hover:bg-emerald-100 select-none" onClick={() => handleSort("totalScore")}>
                  <div className="flex items-center justify-center gap-1">Score <SortIcon col="totalScore" sortKey={sortKey} sortDir={sortDir} /></div>
                </th>
                <th className="px-3 py-2 text-center whitespace-nowrap border border-gray-200 bg-emerald-50/70 text-emerald-700 cursor-pointer hover:bg-emerald-100 select-none" onClick={() => handleSort("grade")}>
                  <div className="flex items-center justify-center gap-1">Grade <SortIcon col="grade" sortKey={sortKey} sortDir={sortDir} /></div>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={24} className="px-4 py-12 text-center text-gray-400 text-sm">
                    No employees found matching the selected filters.
                  </td>
                </tr>
              ) : (
                pagedSorted.map((emp, idx) => {
                  const globalIdx = (safePage - 1) * pageSize + idx;
                  const isSelf = emp.id.toLowerCase() === activeUser.employeeId.toLowerCase();
                  const u = managedUsersById.get(emp.id.toLowerCase());
                  const sgPending = Boolean(emp.smartGoals && emp.smartGoals.score > 0 && !isMeasurementModuleFullyApproved(emp.id, "SMART Goals", u));
                  const afPending = Boolean(emp.appraisalForm && emp.appraisalForm.score > 0 && !isMeasurementModuleFullyApproved(emp.id, "Appraisal Form", u));
                  const prjPending = Boolean(emp.project && emp.project.score > 0 && !isMeasurementModuleFullyApproved(emp.id, "Project", u));
                  const msPending = Boolean(emp.managerialSkill && emp.managerialSkill.score > 0 && !isMeasurementModuleFullyApproved(emp.id, "Managerial Skill", u));
                  const miCellData = liveMI[emp.id] ?? emp.managementInterview;
                  const miPending = Boolean(miCellData && miCellData.score > 0 && isEmployeeManagementInterviewInProgress(emp.id, emp.fullName));
                  const deptFbStatus = resolveDeptFeedbackStatus(emp.id);
                  return (
                  <tr key={emp.id} className={isSelf ? "bg-indigo-50/70 hover:bg-indigo-100/60 transition-colors" : "hover:bg-gray-50/50 transition-colors"}>
                    <td className="px-3 py-2.5 border border-gray-100 text-center text-xs font-semibold text-gray-500">{globalIdx + 1}</td>
                    <td className="px-4 py-2.5 border border-gray-100 text-center">
                      <button
                        onClick={() => setSelectedEmployee(emp)}
                        className="flex items-center gap-1.5 text-xs font-medium text-[#1A284F] hover:text-[#B88645] transition-colors whitespace-nowrap bg-[#1A284F]/6 hover:bg-[#B88645]/10 px-3 py-1.5 rounded-lg"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        View Detail
                      </button>
                    </td>
                    <td className="px-4 py-2.5 border border-gray-100 font-mono text-xs text-gray-600 whitespace-nowrap">{u?.regNo || "-"}</td>
                    <td className="px-4 py-2.5 border border-gray-100 font-mono text-xs text-gray-500 whitespace-nowrap">{emp.id}</td>
                    <td className="px-4 py-2.5 border border-gray-100 font-semibold text-gray-900 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        <span>{emp.fullName}</span>
                        {isSelf && (
                          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-100 text-indigo-800 border border-indigo-200">
                            Data Saya
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-2.5 border border-gray-100 text-gray-600 whitespace-nowrap">{emp.division}</td>
                    <td className="px-4 py-2.5 border border-gray-100 text-gray-600 whitespace-nowrap">{emp.department}</td>
                    <td className="px-4 py-2.5 border border-gray-100 text-gray-600 whitespace-nowrap">{u?.bagian || "-"}</td>
                    <td className="px-4 py-2.5 border border-gray-100 text-gray-600 whitespace-nowrap">{u?.position || emp.position || "-"}</td>
                    <td className="px-4 py-2.5 border border-gray-100 text-gray-500 whitespace-nowrap">{emp.joined}</td>
                    <td className="px-4 py-2.5 border border-gray-100 text-gray-500 whitespace-nowrap">{emp.tenure}</td>
                    <td className="px-4 py-2.5 border border-gray-100 text-gray-500 whitespace-nowrap">{emp.approvalCompleteDate}</td>
                    <td className="px-3 py-2.5 border border-gray-100 text-center bg-blue-50/20">
                      <ModuleCell
                        data={emp.kpi}
                        settingValidated={isSettingFullyApproved(emp.id, "KPI")}
                        settingDraft={isSettingDraftUnsubmitted(emp.id, "KPI")}
                        isYtd={emp.kpiIsYtd}
                      />
                    </td>
                    <td className="px-3 py-2.5 border border-gray-100 text-center bg-blue-50/20">
                      <ModuleCell
                        data={emp.smartGoals}
                        settingValidated={isSettingFullyApproved(emp.id, "SMART Goals")}
                        settingDraft={isSettingDraftUnsubmitted(emp.id, "SMART Goals")}
                        pendingApprovalDot={sgPending}
                      />
                    </td>
                    <td className="px-3 py-2.5 border border-gray-100 text-center bg-blue-50/20"><ModuleCell data={emp.formA} hideWeighted pendingApprovalDot={Boolean(emp.formA && emp.formA.score > 0 && afPending)} /></td>
                    <td className="px-3 py-2.5 border border-gray-100 text-center bg-blue-50/20"><ModuleCell data={emp.formB} hideWeighted pendingApprovalDot={Boolean(emp.formB && emp.formB.score > 0 && afPending)} /></td>
                    <td className="px-3 py-2.5 border border-gray-100 text-center bg-blue-50/20"><ModuleCell data={emp.formC} hideWeighted pendingApprovalDot={Boolean(emp.formC && emp.formC.score > 0 && afPending)} /></td>
                    <td className="px-3 py-2.5 border border-gray-100 text-center bg-sky-50/60">
                      <ModuleCell data={emp.appraisalForm} hideWeighted pendingApprovalDot={afPending} />
                    </td>
                    <td className="px-3 py-2.5 border border-gray-100 text-center bg-blue-50/20">
                      <ModuleCell data={emp.project} pendingApprovalDot={prjPending} />
                    </td>
                    <td className="px-2.5 py-2.5 border border-gray-100 text-center bg-blue-50/15 whitespace-nowrap">
                      <span className={`inline-flex items-center justify-center px-2 py-0.5 rounded-full border text-[10px] font-semibold leading-tight ${deptFbStatus.cls}`}>
                        {deptFbStatus.label}
                      </span>
                    </td>
                    <td className="px-3 py-2.5 border border-gray-100 text-center bg-amber-50/20">
                      <ModuleCell data={emp.managerialSkill} pendingApprovalDot={msPending} />
                    </td>
                    <td className="px-3 py-2.5 border border-gray-100 text-center bg-amber-50/20">
                      <ModuleCell data={miCellData} pendingApprovalDot={miPending} />
                    </td>
                    <td className="px-3 py-2.5 border border-gray-100 text-center bg-emerald-50/20">
                      <span className="font-bold text-gray-900 text-xs">{emp.totalScore.toFixed(1)}%</span>
                    </td>
                    <td className="px-3 py-2.5 border border-gray-100 text-center bg-emerald-50/20">
                      <span className={`inline-block px-2.5 py-0.5 rounded-lg text-xs font-bold ${gradeColor(emp.grade)}`}>{emp.grade}</span>
                    </td>
                  </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
        <TablePaginationBar
          totalItems={sorted.length}
          currentPage={safePage}
          pageSize={pageSize}
          onPageChange={setCurrentPage}
          onPageSizeChange={setPageSize}
          itemLabel="karyawan"
        />
      </div>

      <DistributionByGroup employees={filtered} calibrationTargets={calibrationTargets} />

      {selectedEmployee && (
        <DetailDrawer
          employee={selectedEmployee}
          ownerUser={managedUsersById.get(selectedEmployee.id.toLowerCase())}
          liveMIScore={liveMI[selectedEmployee.id] ?? null}
          kpiSettingValidatedProp={isSettingFullyApproved(selectedEmployee.id, "KPI")}
          sgSettingValidatedProp={isSettingFullyApproved(selectedEmployee.id, "SMART Goals")}
          kpiHasDraft={isSettingDraftUnsubmitted(selectedEmployee.id, "KPI")}
          sgHasDraft={isSettingDraftUnsubmitted(selectedEmployee.id, "SMART Goals")}
          onClose={() => setSelectedEmployee(null)}
        />
      )}
    </div>
  );
}
