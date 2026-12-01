// @refresh reset
import { useState, useMemo, useEffect } from "react";
import { useLocation, useNavigate, useParams } from "react-router";
import { motion } from "motion/react";
import {
  Users,
  CheckCircle,
  Clock,
  TrendingUp,
  ChevronDown,
  Award,
  Layers,
  SlidersHorizontal,
  Target,
  ClipboardList,
  Gauge,
  Briefcase,
  Network,
  MessageSquare,
  BarChart3,
  GitPullRequest,
  RotateCcw,
  X,
  Search,
} from "lucide-react";
import {
  BarChart,
  Bar,
  ComposedChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
  AreaChart,
  Area,
  PieChart,
  Pie,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
} from "recharts";
import { useLanguage } from "../../context/LangContext";
import { getMasterCompanyLocations } from "./settings/masterCompanyStore";
import type { Employee, CalibrationTarget } from "../../data/mockEmployees";
import {
  getLiveTransactionalEmployees, GRADE_ORDER,
  readCalibrationTargets, getModuleScoreGrade,
} from "../../data/mockEmployees";
import {
  canCheckerHandleCompanyUnit,
  canUserValidateHrIcf,
  canonicalizeCompanyUnitName,
  doesUserMatchApproverRef,
  getEffectiveCheckerUnits,
  getAuthorizedSubordinates,
  isAdminOrHrIcfRole,
  isExcludedFromAppraisalCalibration,
  isSameCompanyUnit,
  loadManagedUsers,
  resolveUserAllowedModules,
  shouldBypassCheckerForSubmission,
  useAuthStore,
  type ManagedUser,
  getActiveUser as getActiveUserForScope,
  resolveUserAllowedModules as resolveAllowedModulesForScope,
} from "../../store/authStore";
import { loadWorkflowRecords, normalizeEmployeeId, type WorkflowRecord } from "../shared/appraisalWorkflowStore";
import { buildLiveTimelineRowsFromActivation } from "./ModuleActivation";
import { SCORE_WEIGHT_EVENT } from "../shared/scoringWeightStore";
import { ACCESS_UPDATED_EVENT, hasRolePermission } from "./settings/AccessManagement";
import { isMenuVisibleInMenuManagement, MENU_UPDATED_EVENT } from "./settings/MenuManagement";
import { ExecutiveSummaryInfographics } from "../../components/ExecutiveSummaryInfographics";
import { evaluateEmployeeKPITracking } from "../employee/KPIPage";
import { isFeedbackFollowUpComplete, loadFeedbackSubmissions } from "../shared/interDepartmentFeedbackStore";
import { normalizeDateDDMMYYYY } from "../../utils/dateFormat";

const MONTH_NAME_TO_MM: Record<string, string> = {
  January: "01",
  February: "02",
  March: "03",
  April: "04",
  May: "05",
  June: "06",
  July: "07",
  August: "08",
  September: "09",
  October: "10",
  November: "11",
  December: "12",
};

function matchesMonthFilter(dateStr: string | undefined, monthFilter: string): boolean {
  if (!monthFilter || monthFilter === "All Months") return true;
  const targetMm = MONTH_NAME_TO_MM[monthFilter];
  if (!targetMm) return true;
  const norm = normalizeDateDDMMYYYY(dateStr);
  if (norm === "—") return false;
  const parts = norm.split("/");
  return parts.length === 3 && parts[1] === targetMm;
}

import { safeGetLocalRaw } from "../../services/supabaseClient";

const _workflowsIndexWeak = new WeakMap<WorkflowRecord[], Map<string, WorkflowRecord[]>>();
function getWorkflowsByNormEmpMap(workflows: WorkflowRecord[]): Map<string, WorkflowRecord[]> {
  const cached = _workflowsIndexWeak.get(workflows);
  if (cached) return cached;
  const map = new Map<string, WorkflowRecord[]>();
  for (const w of workflows) {
    const k = normalizeEmployeeId(w.employeeId);
    if (!k) continue;
    const list = map.get(k);
    if (list) list.push(w);
    else map.set(k, [w]);
  }
  _workflowsIndexWeak.set(workflows, map);
  return map;
}

// ── Live Transactional Completion Calculator ──────────────────────────────────
type ModuleUserStatus = "Completed" | "In Progress" | "Not Started";

interface ModuleUserCompletionItem {
  user: ManagedUser;
  status: ModuleUserStatus;
  moduleLabel: string;
  approvalStatusLabel: string;
  detailNote: string;
}

function isFiveLayerAnalyticsModule(modLabel: string): boolean {
  return (
    modLabel === "KPI (Setting)" ||
    modLabel === "KPI (Tracking)" ||
    modLabel === "SMART Goals (Setting)" ||
    modLabel === "SMART Goals (Tracking)"
  );
}

function describeModuleApprovalStage(
  modLabel: string,
  owner: ManagedUser,
  rec: WorkflowRecord | undefined,
  opts?: { hasTrackingData?: boolean; hasProjectRows?: boolean; hasFeedbackRecord?: boolean },
): string {
  const isFive = isFiveLayerAnalyticsModule(modLabel);
  if (!rec) {
    if (modLabel === "KPI (Tracking)" && opts?.hasTrackingData) {
      return "Draft Tracking (Belum Submit Approval)";
    }
    if (modLabel === "Project OJS" && opts?.hasProjectRows) {
      return "Waiting AP1";
    }
    if (modLabel === "Inter-Department Feedback" && opts?.hasFeedbackRecord) {
      return "Waiting Pengisian / Tindak Lanjut";
    }
    return "Belum Disubmit";
  }

  const chk = rec.decisions.checker?.status ?? "";
  const a1 = rec.decisions.approver1?.status ?? "";
  const a2 = rec.decisions.approver2?.status ?? "";
  const val = rec.decisions.validator?.status ?? "";
  const a1Done = a1 === "Approved" || a1.startsWith("Assessed") || a1 === "Validated";
  const a2Done = a2 === "Approved" || a2.startsWith("Assessed") || a2 === "Validated";

  if (isFive) {
    const bypassCheck = shouldBypassCheckerForSubmission(owner.employeeId);
    const valDone = val === "Validated" || a2 === "Validated";
    const chkDone = Boolean(bypassCheck || a1Done || a2Done || valDone || (chk && chk !== "Revision"));
    if (val === "Revision") return "Revision — Validate (HR ICF)";
    if (a2 === "Revision") return "Revision — Approval 2";
    if (a1 === "Revision") return "Revision — Approval 1";
    if (chk === "Revision") return "Revision — Checking (HR Unit)";
    if (valDone) return "Validated (Full Approved)";
    if (!chkDone) return "Waiting Checking (HR Unit)";
    if (!a1Done) return "Waiting Approval 1";
    if (!a2Done) return "Waiting Approval 2";
    return "Waiting Validate (HR ICF)";
  }

  if (a2 === "Revision") return "Revision — AP2";
  if (a1 === "Revision") return "Revision — AP1";
  if (a2Done || (!owner.regNoAp2 && a1Done)) return "Approved (AP2 Selesai)";
  if (!a1Done) return "Waiting AP1";
  return "Waiting AP2";
}

function computeModuleStatsForUsers(
  users: ManagedUser[],
  workflows: WorkflowRecord[],
  modLabel: string,
  year: string,
): {
  total: number;
  completed: number;
  inProgress: number;
  pending: number;
  items: ModuleUserCompletionItem[];
} {
  const eligibleUsers = users.filter((u) => {
    if (u.status !== "Active") return false;
    if (isExcludedFromAppraisalCalibration(u)) return false;
    const allowed = resolveUserAllowedModules(u);
    if (modLabel === "KPI (Setting)" || modLabel === "KPI (Tracking)") {
      return allowed.includes("KPI (Setting/Measurement)");
    }
    if (modLabel === "SMART Goals (Setting)" || modLabel === "SMART Goals (Tracking)") {
      return allowed.includes("SMART Goals (Setting/Measurement)");
    }
    if (modLabel === "Appraisal Form") return allowed.includes("Appraisals Form");
    if (modLabel === "Project OJS") return allowed.includes("Project Outside Job Scope");
    if (modLabel === "Managerial Skill") return allowed.includes("Managerial Skill");
    if (modLabel === "Management Interview") return allowed.includes("Management Interview");
    if (modLabel === "Inter-Department Feedback") return allowed.includes("Inter-Departement Feedback");
    return true;
  });
  const total = eligibleUsers.length;
  if (total === 0) return { total: 0, completed: 0, inProgress: 0, pending: 0, items: [] };

  let projectByEmp: Record<string, { rows?: unknown[]; submitted?: boolean }> = {};
  if (modLabel === "Project OJS") {
    try {
      projectByEmp = JSON.parse(safeGetLocalRaw("pa_project_icf_by_emp_v1") ?? "{}");
    } catch {
      projectByEmp = {};
    }
  }

  const feedbackSubs = modLabel === "Inter-Department Feedback" ? loadFeedbackSubmissions() : [];
  const feedbackByNormId = new Map<string, (typeof feedbackSubs)[number]>();
  for (const fbItem of feedbackSubs) {
    const nk = normalizeEmployeeId(fbItem.row.employeeId);
    if (nk && !feedbackByNormId.has(nk)) {
      feedbackByNormId.set(nk, fbItem);
    }
  }

  const mapModPhase = (m: string): { moduleName: string; phase: "setting" | "measurement" } => {
    if (m === "KPI (Setting)") return { moduleName: "KPI", phase: "setting" };
    if (m === "SMART Goals (Setting)") return { moduleName: "SMART Goals", phase: "setting" };
    if (m === "KPI (Tracking)") return { moduleName: "KPI", phase: "measurement" };
    if (m === "SMART Goals (Tracking)") return { moduleName: "SMART Goals", phase: "measurement" };
    if (m === "Project OJS") return { moduleName: "Project", phase: "measurement" };
    return { moduleName: m, phase: "measurement" };
  };

  const { moduleName, phase } = mapModPhase(modLabel);
  const wfByEmp = getWorkflowsByNormEmpMap(workflows);
  let completed = 0;
  let inProgress = 0;
  let pending = 0;
  const items: ModuleUserCompletionItem[] = [];

  for (const u of eligibleUsers) {
    const normId = normalizeEmployeeId(u.employeeId);
    const empRecs = wfByEmp.get(normId) ?? [];
    const rec = empRecs.find(
      (w) =>
        w.year === year &&
        w.module === moduleName &&
        w.phase === phase,
    );
    if (modLabel === "KPI (Tracking)") {
      const evalKpi = evaluateEmployeeKPITracking(u.employeeId);
      const isVal = Boolean(
        rec &&
          (rec.decisions.validator?.status === "Validated" ||
            rec.decisions.approver2?.status === "Validated"),
      );
      if (evalKpi.isFullYearMonthsComplete && isVal) {
        completed++;
        items.push({
          user: u,
          status: "Completed",
          moduleLabel: modLabel,
          approvalStatusLabel: "Validated (Full Approved)",
          detailNote: `12/12 bulan · Validated (${evalKpi.ytdScore.toFixed(1)}%)`,
        });
      } else if (rec || evalKpi.hasAnyTrackingData) {
        inProgress++;
        const appSt = describeModuleApprovalStage(modLabel, u, rec, {
          hasTrackingData: evalKpi.hasAnyTrackingData,
        });
        items.push({
          user: u,
          status: "In Progress",
          moduleLabel: modLabel,
          approvalStatusLabel: appSt,
          detailNote: `${evalKpi.trackedMonthsCount}/12 bulan terisi${evalKpi.ytdScore > 0 ? ` · YTD ${evalKpi.ytdScore.toFixed(1)}%` : ""} · ${appSt}`,
        });
      } else {
        pending++;
        items.push({
          user: u,
          status: "Not Started",
          moduleLabel: modLabel,
          approvalStatusLabel: "Belum Disubmit",
          detailNote: "Belum mulai mengisi KPI Tracking",
        });
      }
      continue;
    }
    if (
      modLabel === "KPI (Setting)" ||
      modLabel === "SMART Goals (Setting)" ||
      modLabel === "SMART Goals (Tracking)"
    ) {
      if (!rec) {
        pending++;
        items.push({
          user: u,
          status: "Not Started",
          moduleLabel: modLabel,
          approvalStatusLabel: "Belum Disubmit",
          detailNote: "Belum disubmit",
        });
      } else if (
        rec.decisions.validator?.status === "Validated" ||
        rec.decisions.approver2?.status === "Validated"
      ) {
        completed++;
        items.push({
          user: u,
          status: "Completed",
          moduleLabel: modLabel,
          approvalStatusLabel: "Validated (Full Approved)",
          detailNote: `Validated${rec.submittedDate ? ` · Submit ${normalizeDateDDMMYYYY(rec.submittedDate)}` : ""}`,
        });
      } else {
        inProgress++;
        const appSt = describeModuleApprovalStage(modLabel, u, rec);
        items.push({
          user: u,
          status: "In Progress",
          moduleLabel: modLabel,
          approvalStatusLabel: appSt,
          detailNote: `${appSt}${rec.submittedDate ? ` · Submit ${normalizeDateDDMMYYYY(rec.submittedDate)}` : ""}`,
        });
      }
      continue;
    }
    if (modLabel === "Inter-Department Feedback") {
      const fb = feedbackByNormId.get(normId);
      const fbDone = Boolean(
        (fb && isFeedbackFollowUpComplete(fb)) ||
          (rec &&
            (rec.decisions.approver2?.status === "Approved" ||
              rec.decisions.approver2?.status?.startsWith("Assessed"))),
      );
      if (fbDone) {
        completed++;
        items.push({
          user: u,
          status: "Completed",
          moduleLabel: modLabel,
          approvalStatusLabel: "Approved / Selesai",
          detailNote: "Feedback & Tindak Lanjut Selesai",
        });
      } else if (fb || rec) {
        inProgress++;
        const appSt = describeModuleApprovalStage(modLabel, u, rec, { hasFeedbackRecord: Boolean(fb) });
        items.push({
          user: u,
          status: "In Progress",
          moduleLabel: modLabel,
          approvalStatusLabel: appSt,
          detailNote: `${appSt} · Sedang berlangsung`,
        });
      } else {
        pending++;
        items.push({
          user: u,
          status: "Not Started",
          moduleLabel: modLabel,
          approvalStatusLabel: "Belum Disubmit",
          detailNote: "Belum dimulai",
        });
      }
      continue;
    }
    if (!rec) {
      if (modLabel === "Project OJS") {
        const prj = projectByEmp[normId] ?? projectByEmp[u.employeeId];
        if (prj && Array.isArray(prj.rows) && prj.rows.length > 0) {
          inProgress++;
          items.push({
            user: u,
            status: "In Progress",
            moduleLabel: modLabel,
            approvalStatusLabel: "Waiting AP1",
            detailNote: `${prj.rows.length} project terdaftar · Waiting AP1`,
          });
          continue;
        }
      }
      pending++;
      items.push({
        user: u,
        status: "Not Started",
        moduleLabel: modLabel,
        approvalStatusLabel: "Belum Disubmit",
        detailNote: "Belum dimulai",
      });
      continue;
    }
    const a2 = rec.decisions.approver2?.status ?? "";
    const a1 = rec.decisions.approver1?.status ?? "";
    if (
      a2 === "Approved" ||
      a2 === "Validated" ||
      a2.startsWith("Assessed") ||
      (!u.regNoAp2 && (a1 === "Approved" || a1.startsWith("Assessed")))
    ) {
      completed++;
      items.push({
        user: u,
        status: "Completed",
        moduleLabel: modLabel,
        approvalStatusLabel: "Approved (AP2 Selesai)",
        detailNote: `Approved${rec.submittedDate ? ` · Submit ${normalizeDateDDMMYYYY(rec.submittedDate)}` : ""}`,
      });
    } else {
      inProgress++;
      const appSt = describeModuleApprovalStage(modLabel, u, rec);
      items.push({
        user: u,
        status: "In Progress",
        moduleLabel: modLabel,
        approvalStatusLabel: appSt,
        detailNote: `${appSt}${rec.submittedDate ? ` · Submit ${normalizeDateDDMMYYYY(rec.submittedDate)}` : ""}`,
      });
    }
  }

  return { total, completed, inProgress, pending, items };
}

// ── PA Cycle Timeline ──────────────────────────────────────────────────────────
const MONTHS      = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec","Jan","Feb"];
const MONTH_YEARS = [2026,2026,2026,2026,2026,2026,2026,2026,2026,2026,2026,2026,2027,2027];
const TOTAL_MONTHS = 14;

// ── Module → Timeline correlation ─────────────────────────────────────────────
type TimelinePhase = "done" | "in-progress" | "not-started";

const PHASE_META: Record<TimelinePhase, { label: string; color: string; bg: string; dot: string }> = {
  "done":        { label: "Completed",   color: "#059669", bg: "#d1fae5", dot: "#10b981" },
  "in-progress": { label: "In Progress", color: "#c2410c", bg: "#ffedd5", dot: "#f97316" },
  "not-started": { label: "Not Started", color: "#374151", bg: "#f3f4f6", dot: "#9ca3af" },
};

// ── All 9 modules in exact 3×3 card order (matching Gambar 2) ─────────────────
const ALL_MODULES = [
  "KPI (Setting)",
  "SMART Goals (Setting)",
  "Appraisal Form",
  "KPI (Tracking)",
  "SMART Goals (Tracking)",
  "Project OJS",
  "Managerial Skill",
  "Management Interview",
  "Inter-Department Feedback",
] as const;

// Short labels for display inside the infographic
const MODULE_SHORT: Record<string, string> = {
  "KPI (Setting)":             "KPI Setting",
  "SMART Goals (Setting)":     "SMART Goals Setting",
  "Appraisal Form":            "Appraisals Form",
  "KPI (Tracking)":            "KPI Tracking",
  "SMART Goals (Tracking)":    "SMART Goals Tracking",
  "Project OJS":               "Project OJS",
  "Managerial Skill":          "Managerial Skill",
  "Management Interview":      "Mgmt. Interview",
  "Inter-Department Feedback": "Inter-Department Feedback",
};

const MODULE_CARD_ICON: Record<string, React.ReactNode> = {
  "KPI (Setting)":             <SlidersHorizontal className="w-4 h-4" />,
  "SMART Goals (Setting)":     <Target className="w-4 h-4" />,
  "Appraisal Form":            <ClipboardList className="w-4 h-4" />,
  "KPI (Tracking)":            <Gauge className="w-4 h-4" />,
  "SMART Goals (Tracking)":    <Target className="w-4 h-4" />,
  "Project OJS":               <Briefcase className="w-4 h-4" />,
  "Managerial Skill":          <Network className="w-4 h-4" />,
  "Management Interview":      <Users className="w-4 h-4" />,
  "Inter-Department Feedback": <MessageSquare className="w-4 h-4" />,
};

// Palet warna soft profesional terkurasi untuk ke-9 card Module Completion Overview
const MODULE_SOFT_CARD_THEME: Record<
  string,
  { surface: string; border: string; activeBorder: string; iconBg: string; iconText: string }
> = {
  "KPI (Setting)": {
    surface: "bg-gradient-to-br from-sky-50/90 via-white to-blue-50/45",
    border: "border-sky-200/75 hover:border-sky-300",
    activeBorder: "border-sky-500 ring-2 ring-sky-500/15",
    iconBg: "bg-sky-100/90 group-hover:bg-sky-200/80",
    iconText: "text-sky-700",
  },
  "SMART Goals (Setting)": {
    surface: "bg-gradient-to-br from-amber-50/90 via-white to-orange-50/40",
    border: "border-amber-200/75 hover:border-amber-300",
    activeBorder: "border-amber-500 ring-2 ring-amber-500/15",
    iconBg: "bg-amber-100/90 group-hover:bg-amber-200/80",
    iconText: "text-amber-700",
  },
  "Appraisal Form": {
    surface: "bg-gradient-to-br from-emerald-50/90 via-white to-teal-50/40",
    border: "border-emerald-200/75 hover:border-emerald-300",
    activeBorder: "border-emerald-500 ring-2 ring-emerald-500/15",
    iconBg: "bg-emerald-100/90 group-hover:bg-emerald-200/80",
    iconText: "text-emerald-700",
  },
  "KPI (Tracking)": {
    surface: "bg-gradient-to-br from-indigo-50/90 via-white to-slate-50/50",
    border: "border-indigo-200/75 hover:border-indigo-300",
    activeBorder: "border-indigo-500 ring-2 ring-indigo-500/15",
    iconBg: "bg-indigo-100/90 group-hover:bg-indigo-200/80",
    iconText: "text-indigo-700",
  },
  "SMART Goals (Tracking)": {
    surface: "bg-gradient-to-br from-violet-50/90 via-white to-purple-50/40",
    border: "border-violet-200/75 hover:border-violet-300",
    activeBorder: "border-violet-500 ring-2 ring-violet-500/15",
    iconBg: "bg-violet-100/90 group-hover:bg-violet-200/80",
    iconText: "text-violet-700",
  },
  "Project OJS": {
    surface: "bg-gradient-to-br from-teal-50/90 via-white to-cyan-50/40",
    border: "border-teal-200/75 hover:border-teal-300",
    activeBorder: "border-teal-500 ring-2 ring-teal-500/15",
    iconBg: "bg-teal-100/90 group-hover:bg-teal-200/80",
    iconText: "text-teal-700",
  },
  "Managerial Skill": {
    surface: "bg-gradient-to-br from-blue-50/90 via-white to-indigo-50/35",
    border: "border-blue-200/75 hover:border-blue-300",
    activeBorder: "border-blue-500 ring-2 ring-blue-500/15",
    iconBg: "bg-blue-100/90 group-hover:bg-blue-200/80",
    iconText: "text-blue-700",
  },
  "Management Interview": {
    surface: "bg-gradient-to-br from-rose-50/85 via-white to-pink-50/35",
    border: "border-rose-200/75 hover:border-rose-300",
    activeBorder: "border-rose-500 ring-2 ring-rose-500/15",
    iconBg: "bg-rose-100/90 group-hover:bg-rose-200/80",
    iconText: "text-rose-700",
  },
  "Inter-Department Feedback": {
    surface: "bg-gradient-to-br from-fuchsia-50/80 via-white to-purple-50/35",
    border: "border-fuchsia-200/75 hover:border-fuchsia-300",
    activeBorder: "border-fuchsia-500 ring-2 ring-fuchsia-500/15",
    iconBg: "bg-fuchsia-100/90 group-hover:bg-fuchsia-200/80",
    iconText: "text-fuchsia-700",
  },
};

function ModuleCompletionOverview({
  companyUnit,
  module,
  onSelectModule,
  scopedUsers,
  workflows,
  year,
  motionKey,
}: {
  companyUnit: string;
  module: string;
  onSelectModule: (nextMod: string) => void;
  scopedUsers: ManagedUser[];
  workflows: WorkflowRecord[];
  year: string;
  motionKey: string;
}) {
  const isAllUnits = companyUnit === "All Units";
  const [collapsed, setCollapsed] = useState(false);
  const [detailPopup, setDetailPopup] = useState<{
    mod: string;
    initialStatus: "ALL" | ModuleUserStatus;
  } | null>(null);
  const [popupSearch, setPopupSearch] = useState("");

  const rows = useMemo(
    () =>
      ALL_MODULES.map((mod) => {
        const { total, completed, inProgress, pending, items } = computeModuleStatsForUsers(scopedUsers, workflows, mod, year);
        const rate = total > 0 ? (completed / total) * 100 : 0;
        return { mod, total, completed, inProgress, pending, rate, items };
      }),
    [scopedUsers, workflows, year],
  );

  const isFiltered = module !== "All Modules";

  return (
    <div className="bg-white border border-gray-100 rounded-2xl p-6 shadow-sm pa-infographic-surface">
      {/* Header */}
      <button
        type="button"
        onClick={() => setCollapsed((c) => !c)}
        className={`w-full flex items-center gap-3 text-left transition-all ${collapsed ? "" : "pb-3 border-b border-gray-100 mb-5"}`}
      >
        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-sky-500 to-indigo-600 flex items-center justify-center text-white shadow-sm shadow-indigo-200">
          <Layers className="w-4 h-4" />
        </div>
        <div className="flex-1">
          <h3 className="font-bold text-gray-900 text-base">Module Completion Overview</h3>
          <p className="text-xs text-gray-500">
            {isFiltered
              ? `Showing: ${module} — other modules dimmed`
              : `Completion progress per module${isAllUnits ? " across all units" : ` — ${companyUnit}`}`}
          </p>
        </div>
        {isFiltered && (
          <span className="text-[10px] font-semibold bg-[#1A284F]/8 text-[#1A284F] px-2.5 py-1 rounded-full whitespace-nowrap">
            Filtered: {MODULE_SHORT[module] ?? module}
          </span>
        )}
        <div className="w-7 h-7 rounded-lg bg-gray-50 border border-gray-200 flex items-center justify-center text-gray-500 hover:bg-gray-100 transition-colors shrink-0">
          <ChevronDown className={`w-4 h-4 transition-transform duration-300 ${collapsed ? "-rotate-90" : "rotate-0"}`} />
        </div>
      </button>

      {!collapsed && (
        <div key={`mod-grid-${motionKey}`} className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {rows.map(({ mod, total, completed, inProgress, pending, rate }, cardIdx) => {
            const isActive = module === mod;
            const isDimmed = isFiltered && !isActive;
            const cPct = total > 0 ? (completed / total) * 100 : 0;
            const iPct = total > 0 ? (inProgress / total) * 100 : 0;
            const pPct = total > 0 ? (pending / total) * 100 : 0;

            const hasSlices = completed > 0 || inProgress > 0 || pending > 0;
            const pieData =
              hasSlices && (completed > 0 || inProgress > 0)
                ? [
                    { name: "Completed", value: completed, color: "#10B981" },
                    { name: "In Progress", value: inProgress, color: "#F59E0B" },
                    { name: "Not Started", value: pending, color: "#E5E7EB" },
                  ].filter((s) => s.value > 0)
                : [{ name: "Not Started", value: Math.max(total, 1), color: "#E5E7EB" }];
            const theme = MODULE_SOFT_CARD_THEME[mod] ?? {
              surface: "bg-slate-50/70",
              border: "border-gray-200",
              activeBorder: "border-[#1A284F]/40 ring-2 ring-[#1A284F]/15",
              iconBg: "bg-slate-100",
              iconText: "text-[#1A284F]",
            };

            return (
              <div
                key={mod}
                onClick={() => {
                  setPopupSearch("");
                  setDetailPopup({ mod, initialStatus: "ALL" });
                }}
                style={{ animationDelay: `${cardIdx * 45}ms` }}
                className={`group cursor-pointer rounded-2xl border p-5 ${theme.surface} pa-card-motion ${
                  isActive
                    ? `${theme.activeBorder} shadow-md`
                    : isDimmed
                    ? `${theme.border} opacity-45 hover:opacity-90`
                    : `${theme.border} shadow-xs hover:shadow-md`
                }`}
              >
                {/* Card top header */}
                <div className="flex items-start gap-3">
                  <div className={`w-9 h-9 rounded-full ${theme.iconBg} ${theme.iconText} flex items-center justify-center shrink-0 transition-transform duration-300 group-hover:scale-110 shadow-2xs`}>
                    {MODULE_CARD_ICON[mod] ?? <Layers className="w-4 h-4" />}
                  </div>
                  <div className="min-w-0 flex-1">
                    <h4 className="font-bold text-sm text-gray-900 truncate leading-snug">
                      {MODULE_SHORT[mod]}
                    </h4>
                    <p className="text-[11px] text-gray-400 mt-0.5">
                      {total} {total === 1 ? "employee" : "employees"} in scope
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectModule(isActive ? "All Modules" : mod);
                    }}
                    title={isActive ? "Reset filter modul" : `Filter dashboard ke ${MODULE_SHORT[mod]}`}
                    className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border transition-colors shrink-0 ${
                      isActive
                        ? "bg-[#1A284F] text-white border-[#1A284F]"
                        : "bg-white/80 text-gray-500 border-gray-200 hover:border-[#1A284F]/40 hover:text-[#1A284F]"
                    }`}
                  >
                    {isActive ? "Active Filter" : "Filter"}
                  </button>
                </div>

                {/* Donut + Breakdown bars */}
                <div className="flex items-center gap-5 mt-4">
                  {/* Donut chart */}
                  <div className="relative w-24 h-24 shrink-0 pa-donut-hover">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={pieData}
                          dataKey="value"
                          nameKey="name"
                          cx="50%"
                          cy="50%"
                          innerRadius={33}
                          outerRadius={44}
                          startAngle={90}
                          endAngle={-270}
                          stroke="none"
                          isAnimationActive={true}
                          animationDuration={850}
                          animationEasing="ease-out"
                        >
                          {pieData.map((entry, idx) => (
                            <Cell key={`slice-${mod}-${idx}`} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip
                          content={({ active, payload }) => {
                            if (!active || !payload?.length || total === 0) return null;
                            const p = payload[0].payload as { name: string; value: number };
                            return (
                              <div className="bg-white border border-gray-200 rounded-lg px-2.5 py-1.5 shadow-md text-[11px]">
                                <span className="font-semibold text-gray-800">{p.name}:</span>{" "}
                                <span className="font-bold text-[#1A284F]">{p.value}</span>{" "}
                                <span className="text-gray-400">({Math.round((p.value / total) * 100)}%)</span>
                              </div>
                            );
                          }}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                    <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
                      <span className="text-[15px] font-extrabold text-gray-900 tabular-nums leading-none">
                        {rate.toFixed(1)}%
                      </span>
                      <span className="text-[8px] font-bold uppercase tracking-wider text-gray-400 mt-1">
                        COMPLETE
                      </span>
                    </div>
                  </div>

                  {/* 3 Status rows */}
                  <div className="flex-1 min-w-0 flex flex-col gap-2.5">
                    {/* Completed */}
                    <div
                      onClick={(e) => {
                        e.stopPropagation();
                        setPopupSearch("");
                        setDetailPopup({ mod, initialStatus: "Completed" });
                      }}
                      className="rounded-lg px-1.5 py-0.5 -mx-1.5 hover:bg-emerald-50/70 transition-colors"
                    >
                      <div className="flex items-center justify-between text-[11px] mb-1">
                        <span className="flex items-center gap-1.5 text-gray-500">
                          <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
                          Completed
                        </span>
                        <span className="font-bold text-emerald-700 tabular-nums">{completed}</span>
                      </div>
                      <div className="h-1.5 w-full rounded-full bg-gray-100 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-emerald-500 pa-bar-animate"
                          style={{ width: `${cPct}%` }}
                        />
                      </div>
                    </div>

                    {/* In Progress */}
                    <div
                      onClick={(e) => {
                        e.stopPropagation();
                        setPopupSearch("");
                        setDetailPopup({ mod, initialStatus: "In Progress" });
                      }}
                      className="rounded-lg px-1.5 py-0.5 -mx-1.5 hover:bg-amber-50/70 transition-colors"
                    >
                      <div className="flex items-center justify-between text-[11px] mb-1">
                        <span className="flex items-center gap-1.5 text-gray-500">
                          <span className="w-2 h-2 rounded-full bg-amber-500 shrink-0" />
                          In Progress
                        </span>
                        <span className="font-bold text-amber-600 tabular-nums">{inProgress}</span>
                      </div>
                      <div className="h-1.5 w-full rounded-full bg-gray-100 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-amber-500 pa-bar-animate"
                          style={{ width: `${iPct}%` }}
                        />
                      </div>
                    </div>

                    {/* Not Started */}
                    <div
                      onClick={(e) => {
                        e.stopPropagation();
                        setPopupSearch("");
                        setDetailPopup({ mod, initialStatus: "Not Started" });
                      }}
                      className="rounded-lg px-1.5 py-0.5 -mx-1.5 hover:bg-slate-100/80 transition-colors"
                    >
                      <div className="flex items-center justify-between text-[11px] mb-1">
                        <span className="flex items-center gap-1.5 text-gray-400">
                          <span className="w-2 h-2 rounded-full bg-gray-300 shrink-0" />
                          Not Started
                        </span>
                        <span className="font-bold text-gray-600 tabular-nums">{pending}</span>
                      </div>
                      <div className="h-1.5 w-full rounded-full bg-gray-100 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-gray-200 pa-bar-animate"
                          style={{ width: `${pPct}%` }}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Popup Detail Module Completion Overview (Completed / In Progress / Not Started) */}
      {detailPopup && (() => {
        const targetRow = rows.find((r) => r.mod === detailPopup.mod);
        if (!targetRow) return null;
        const activeTab = detailPopup.initialStatus;
        const q = popupSearch.trim().toLowerCase();
        const filteredItems = targetRow.items.filter((it) => {
          if (activeTab !== "ALL" && it.status !== activeTab) return false;
          if (!q) return true;
          return (
            it.user.name.toLowerCase().includes(q) ||
            it.user.employeeId.toLowerCase().includes(q) ||
            String(it.user.regNo ?? "").toLowerCase().includes(q) ||
            it.user.company.toLowerCase().includes(q) ||
            it.user.division.toLowerCase().includes(q) ||
            it.user.department.toLowerCase().includes(q)
          );
        });
        const statusTone: Record<ModuleUserStatus, string> = {
          Completed: "bg-emerald-50 text-emerald-700 border-emerald-200",
          "In Progress": "bg-amber-50 text-amber-700 border-amber-200",
          "Not Started": "bg-slate-100 text-slate-600 border-slate-200",
        };
        return (
          <div
            className="fixed inset-0 z-[90] flex items-center justify-center bg-black/50 backdrop-blur-xs p-4"
            onClick={() => setDetailPopup(null)}
          >
            <div
              className="bg-white rounded-2xl shadow-2xl border border-gray-100 w-full max-w-4xl max-h-[88vh] flex flex-col overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="px-6 py-4 bg-gradient-to-r from-[#1A284F] to-[#263B70] text-white flex items-center justify-between gap-3">
                <div>
                  <h3 className="text-base font-bold">
                    Detail Module Completion — {MODULE_SHORT[targetRow.mod] ?? targetRow.mod}
                  </h3>
                  <p className="text-xs text-blue-100 mt-0.5">
                    Total peserta dalam cakupan akses Anda: <strong>{targetRow.total}</strong> karyawan
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setDetailPopup(null)}
                  className="w-8 h-8 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center text-white transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="px-6 py-3.5 bg-slate-50 border-b border-gray-200 flex items-center justify-between gap-3 flex-wrap">
                <div className="flex items-center gap-2 flex-wrap">
                  {([
                    { key: "ALL" as const, label: "Semua", count: targetRow.total, activeCls: "bg-[#1A284F] text-white border-[#1A284F]" },
                    { key: "Completed" as const, label: "Completed", count: targetRow.completed, activeCls: "bg-emerald-600 text-white border-emerald-600" },
                    { key: "In Progress" as const, label: "In Progress", count: targetRow.inProgress, activeCls: "bg-amber-500 text-white border-amber-500" },
                    { key: "Not Started" as const, label: "Not Started", count: targetRow.pending, activeCls: "bg-slate-600 text-white border-slate-600" },
                  ]).map((tab) => (
                    <button
                      key={tab.key}
                      type="button"
                      onClick={() => setDetailPopup({ mod: targetRow.mod, initialStatus: tab.key })}
                      className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                        activeTab === tab.key
                          ? tab.activeCls
                          : "bg-white text-gray-600 border-gray-200 hover:bg-gray-100"
                      }`}
                    >
                      {tab.label} ({tab.count})
                    </button>
                  ))}
                </div>
                <div className="relative w-64">
                  <Search className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={popupSearch}
                    onChange={(e) => setPopupSearch(e.target.value)}
                    placeholder="Cari nama, ID, unit, divisi..."
                    className="w-full pl-8 pr-3 py-1.5 text-xs bg-white border border-gray-200 rounded-lg focus:outline-none focus:border-[#1A284F]"
                  />
                </div>
              </div>

              <div className="flex-1 overflow-y-auto">
                {filteredItems.length === 0 ? (
                  <div className="py-12 text-center text-xs text-gray-400">
                    Tidak ada karyawan yang cocok dengan filter status / pencarian saat ini.
                  </div>
                ) : (
                  <table className="w-full text-xs text-left border-collapse">
                    <thead className="bg-gray-50 sticky top-0 z-10 border-b border-gray-200 text-gray-600 font-bold uppercase tracking-wider">
                      <tr>
                        <th className="px-4 py-2.5 text-center w-12">No</th>
                        <th className="px-3 py-2.5">ID / Reg No</th>
                        <th className="px-4 py-2.5">Nama Karyawan</th>
                        <th className="px-3 py-2.5">Unit Usaha</th>
                        <th className="px-3 py-2.5">Divisi / Departemen</th>
                        <th className="px-3 py-2.5 text-center">Status</th>
                        {(activeTab === "In Progress" || activeTab === "ALL") && (
                          <th className="px-3 py-2.5">Modul In Progress &amp; Status Approval</th>
                        )}
                        <th className="px-4 py-2.5">Keterangan</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {filteredItems.map((it, idx) => (
                        <tr key={`${it.user.id}-${idx}`} className="hover:bg-sky-50/40">
                          <td className="px-4 py-2.5 text-center text-gray-500 font-semibold tabular-nums">{idx + 1}</td>
                          <td className="px-3 py-2.5 font-mono font-semibold text-[#1A284F] whitespace-nowrap">
                            {it.user.employeeId}
                            {it.user.regNo && it.user.regNo !== it.user.employeeId ? (
                              <span className="block text-[10px] text-gray-400 font-normal">Reg: {it.user.regNo}</span>
                            ) : null}
                          </td>
                          <td className="px-4 py-2.5">
                            <p className="font-semibold text-gray-900">{it.user.name}</p>
                            <p className="text-[11px] text-gray-400">{it.user.position}</p>
                          </td>
                          <td className="px-3 py-2.5 text-gray-700 whitespace-nowrap">{it.user.company}</td>
                          <td className="px-3 py-2.5 text-gray-600">
                            <p className="font-medium text-gray-700">{it.user.division}</p>
                            <p className="text-[11px] text-gray-400">{it.user.department}</p>
                          </td>
                          <td className="px-3 py-2.5 text-center whitespace-nowrap">
                            <span className={`inline-flex px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${statusTone[it.status]}`}>
                              {it.status}
                            </span>
                          </td>
                          {(activeTab === "In Progress" || activeTab === "ALL") && (
                            <td className="px-3 py-2.5">
                              {it.status === "In Progress" ? (
                                <div className="flex flex-col items-start gap-1">
                                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-sky-50 text-[#1A284F] border border-sky-200 text-[10.5px] font-bold">
                                    {MODULE_SHORT[it.moduleLabel] ?? it.moduleLabel}
                                  </span>
                                  <span
                                    className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
                                      it.approvalStatusLabel.startsWith("Revision")
                                        ? "bg-rose-50 text-rose-700 border-rose-200"
                                        : "bg-amber-50 text-amber-800 border-amber-200"
                                    }`}
                                  >
                                    {it.approvalStatusLabel}
                                  </span>
                                </div>
                              ) : (
                                <span className="text-[11px] text-gray-400">{it.approvalStatusLabel}</span>
                              )}
                            </td>
                          )}
                          <td className="px-4 py-2.5 text-gray-600">{it.detailNote}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
}

function ExpandHint({ expanded }: { expanded: boolean }) {
  return (
    <span
      className={`ml-auto shrink-0 inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-[10px] font-semibold transition-colors ${
        expanded ? "border-[#1A284F]/20 bg-[#1A284F]/5 text-[#1A284F]" : "border-gray-200 bg-gray-50 text-gray-500"
      }`}
    >
      {expanded ? "Perkecil" : "Perluas"}
    </span>
  );
}

const DIVISION_MODULES: Array<{ key: string; label: string; shortLabel: string; scoreKey?: keyof Employee }> = [
  { key: "KPI (Setting)", label: "KPI Setting", shortLabel: "KPI Setting", scoreKey: "kpi" },
  { key: "KPI (Tracking)", label: "KPI Tracking", shortLabel: "KPI Tracking", scoreKey: "kpi" },
  { key: "SMART Goals (Setting)", label: "SMART Goals Setting", shortLabel: "SMART Set.", scoreKey: "smartGoals" },
  { key: "SMART Goals (Tracking)", label: "SMART Goals Measurement", shortLabel: "SMART Meas.", scoreKey: "smartGoals" },
  { key: "Appraisal Form", label: "Appraisal Form", shortLabel: "Appraisal", scoreKey: "formA" },
  { key: "Managerial Skill", label: "Managerial Skill", shortLabel: "Managerial", scoreKey: "managerialSkill" },
  { key: "Project OJS", label: "Project Outside Job Scope", shortLabel: "Project OJS", scoreKey: "project" },
  { key: "Inter-Department Feedback", label: "Inter-Department Feedback", shortLabel: "IDF" },
];

function employeeModuleScore(emp: Employee, scoreKey?: keyof Employee): number | null {
  if (!scoreKey) return null;
  if (scoreKey === "formA") {
    return emp.appraisalForm?.score ?? 0;
  }
  const v = emp[scoreKey] as { score?: number } | null | undefined;
  return typeof v?.score === "number" ? v.score : 0;
}

// ── Multi-Module Breakdown & Division Scores (Gambar 1 Left) ───────────────────
function MultiModuleDivisionSection({
  scopedUsers,
  employees,
  workflows,
  year,
  motionKey,
  expanded,
  onToggleExpand,
}: {
  scopedUsers: ManagedUser[];
  employees: Employee[];
  workflows: WorkflowRecord[];
  year: string;
  motionKey: string;
  expanded: boolean;
  onToggleExpand: () => void;
}) {
  const [selectedModule, setSelectedModule] = useState<string | null>(null);
  const radarData = useMemo(() => {
    return DIVISION_MODULES.map(({ key, label, shortLabel }) => {
      const st = computeModuleStatsForUsers(scopedUsers, workflows, key, year);
      const pct = st.total > 0 ? Math.round((st.completed / st.total) * 1000) / 10 : 0;
      return {
        subject: shortLabel,
        key,
        fullLabel: MODULE_SHORT[key] ?? label,
        pct,
        completed: st.completed,
        total: st.total,
      };
    });
  }, [scopedUsers, workflows, year]);

  const selectedMeta = DIVISION_MODULES.find((m) => m.key === selectedModule) ?? null;
  const divisionScoreData = useMemo(() => {
    const divMap = new Map<string, { totalSum: number; kpiSum: number; count: number; users: ManagedUser[] }>();
    // Seed divisions from scopedUsers so divisions appear even when scores are 0
    for (const u of scopedUsers) {
      const div = (u.division || "Unassigned").trim();
      const cur = divMap.get(div) ?? { totalSum: 0, kpiSum: 0, count: 0, users: [] };
      cur.users.push(u);
      divMap.set(div, cur);
    }
    for (const emp of employees) {
      const div = (emp.division || "Unassigned").trim();
      const cur = divMap.get(div) ?? { totalSum: 0, kpiSum: 0, count: 0, users: [] };
      if (selectedMeta) {
        cur.kpiSum += employeeModuleScore(emp, selectedMeta.scoreKey) ?? 0;
      } else {
        cur.totalSum += emp.totalScore || 0;
        cur.kpiSum += emp.kpi?.score || 0;
      }
      cur.count += 1;
      divMap.set(div, cur);
    }
    return Array.from(divMap.entries())
      .map(([divName, agg]) => {
        const cleanLabel = divName.replace(/^Divisi\s+/i, "");
        const shortDiv = cleanLabel.length > 14 ? `${cleanLabel.slice(0, 13)}…` : cleanLabel;
        let overall = agg.count > 0 ? Math.round((agg.totalSum / agg.count) * 10) / 10 : 0;
        if (selectedMeta) {
          // Mode filter module: batang hijau = % completion module per divisi
          const st = computeModuleStatsForUsers(agg.users, workflows, selectedMeta.key, year);
          overall = st.total > 0 ? Math.round((st.completed / st.total) * 1000) / 10 : 0;
        }
        return {
          division: divName,
          shortDiv,
          overall,
          kpi: agg.count > 0 ? Math.round((agg.kpiSum / agg.count) * 10) / 10 : 0,
          headcount: agg.count || agg.users.length,
        };
      })
      .slice(0, 8);
  }, [scopedUsers, employees, workflows, year, selectedMeta]);
  const primaryLabel = selectedMeta ? "Completion" : "Overall";
  const secondaryLabel = selectedMeta ? (selectedMeta.scoreKey ? "Avg Score" : "Score n/a") : "KPI";

  return (
    <div className="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm flex flex-col h-full pa-infographic-surface">
      <button
        type="button"
        onClick={onToggleExpand}
        aria-expanded={expanded}
        className="w-full text-left flex items-start gap-3 pb-3.5 border-b border-gray-100 mb-4"
      >
        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-teal-400 to-cyan-600 text-white shadow-sm shadow-teal-200 flex items-center justify-center shrink-0">
          <BarChart3 className="w-4 h-4" />
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="font-bold text-gray-900 text-sm leading-snug">
            Multi-Module Breakdown &amp; Division Scores
          </h3>
          <p className="text-[11px] text-gray-500 mt-0.5">
            Completion health and average performance by division
          </p>
        </div>
        <ExpandHint expanded={expanded} />
      </button>

      <div key={`mm-${motionKey}`} className="grid grid-cols-1 sm:grid-cols-2 gap-4 flex-1 items-stretch pa-card-motion">
        {/* Left: Module Completion Spider Diagram (klik label/titik untuk filter divisi) */}
        <div className="flex flex-col rounded-xl bg-gradient-to-br from-sky-50/80 via-white to-violet-50/70 p-2.5 ring-1 ring-sky-100">
          <div className="flex items-center justify-between gap-2 mb-2">
            <p className="text-[10px] font-bold uppercase tracking-wider text-sky-700">MODULE COMPLETION</p>
            {selectedModule && (
              <button
                type="button"
                onClick={() => setSelectedModule(null)}
                className="text-[10px] font-semibold text-sky-700 hover:underline"
              >
                Semua Module
              </button>
            )}
          </div>
          <div className="flex-1 min-h-[225px]">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart
                cx="50%"
                cy="52%"
                outerRadius={expanded ? "72%" : "64%"}
                data={radarData}
                onClick={(state) => {
                  const lbl = (state as { activeLabel?: string } | null)?.activeLabel;
                  if (!lbl) return;
                  const hit = radarData.find((item) => item.subject === lbl);
                  if (hit) setSelectedModule((cur) => (cur === hit.key ? null : hit.key));
                }}
              >
                <PolarGrid stroke="#CBD5E1" strokeOpacity={0.7} />
                <PolarAngleAxis
                  dataKey="subject"
                  tick={(props: {
                    payload?: { value?: string };
                    x?: number | string;
                    y?: number | string;
                    textAnchor?: "start" | "middle" | "end" | "inherit";
                  }) => {
                    const val = String(props.payload?.value ?? "");
                    const hit = radarData.find((item) => item.subject === val);
                    const isActive = Boolean(hit && selectedModule === hit.key);
                    return (
                      <text
                        x={props.x}
                        y={props.y}
                        textAnchor={props.textAnchor}
                        dominantBaseline="central"
                        onClick={(e) => {
                          e.stopPropagation();
                          if (hit) setSelectedModule((cur) => (cur === hit.key ? null : hit.key));
                        }}
                        style={{ cursor: "pointer" }}
                        fontSize={9.5}
                        fontWeight={isActive ? 700 : 500}
                        fill={isActive ? "#0369A1" : "#475569"}
                      >
                        {val}
                      </text>
                    );
                  }}
                />
                <PolarRadiusAxis angle={90} domain={[0, 100]} tick={false} axisLine={false} />
                <Radar
                  name="Completion"
                  dataKey="pct"
                  stroke="#7C3AED"
                  strokeWidth={2}
                  fill="#A78BFA"
                  fillOpacity={0.22}
                  dot={(props: {
                    cx?: number;
                    cy?: number;
                    index?: number;
                    payload?: { payload?: { key?: string } };
                  }) => {
                    const rowKey =
                      (typeof props.index === "number" ? radarData[props.index]?.key : undefined) ??
                      props.payload?.payload?.key;
                    const isActive = Boolean(rowKey && selectedModule === rowKey);
                    return (
                      <circle
                        key={rowKey ?? `radar-dot-${props.index ?? 0}`}
                        cx={props.cx ?? 0}
                        cy={props.cy ?? 0}
                        r={isActive ? 5.5 : 3.5}
                        fill={isActive ? "#0369A1" : "#0284C7"}
                        stroke={isActive ? "#BAE6FD" : "#FFFFFF"}
                        strokeWidth={isActive ? 2.5 : 1}
                        style={{ cursor: "pointer" }}
                        onClick={(e) => {
                          e.stopPropagation();
                          if (rowKey) setSelectedModule((cur) => (cur === rowKey ? null : rowKey));
                        }}
                      />
                    );
                  }}
                  activeDot={{ r: 5.5, fill: "#0369A1" }}
                  isAnimationActive={true}
                  animationDuration={900}
                  animationEasing="ease-out"
                />
                <Tooltip
                  content={({ active, payload }) => {
                    if (!active || !payload?.length) return null;
                    const d = payload[0].payload as {
                      fullLabel: string;
                      pct: number;
                      completed: number;
                      total: number;
                    };
                    return (
                      <div className="bg-white border border-gray-200 rounded-xl px-3 py-2 shadow-lg text-xs">
                        <p className="font-bold text-[#1A284F] mb-0.5">{d.fullLabel}</p>
                        <p className="text-gray-600">
                          Completed: <span className="font-bold text-sky-700">{d.pct}%</span> ({d.completed}/{d.total})
                        </p>
                        <p className="text-[10px] text-slate-400 mt-0.5">Klik untuk filter divisi</p>
                      </div>
                    );
                  }}
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Right: Average Score by Division */}
        <div className="flex flex-col">
          <div className="flex items-center justify-between gap-2 mb-2 flex-wrap">
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
              AVERAGE SCORE BY DIVISION
              {selectedMeta && <span className="ml-1 normal-case tracking-normal text-sky-700">· {selectedMeta.label}</span>}
            </p>
            <div className="flex items-center gap-2.5 text-[10px] text-gray-600 font-medium">
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block" />
                {primaryLabel}
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-sky-500 inline-block" />
                {secondaryLabel}
              </span>
            </div>
          </div>
          <div className="flex-1 min-h-[215px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                layout="vertical"
                data={
                  divisionScoreData.length > 0
                    ? divisionScoreData
                    : [{ division: "No Division", shortDiv: "—", overall: 0, kpi: 0, headcount: 0 }]
                }
                margin={{ top: 4, right: 10, left: 0, bottom: 0 }}
                barGap={2}
                barSize={8}
              >
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#E2E8F0" />
                <XAxis
                  type="number"
                  domain={[0, 100]}
                  ticks={[0, 25, 50, 75, 100]}
                  tickLine={false}
                  axisLine={false}
                  tick={{ fontSize: 9.5, fill: "#64748B" }}
                />
                <YAxis
                  type="category"
                  dataKey="shortDiv"
                  width={74}
                  tickLine={false}
                  axisLine={false}
                  tick={{ fontSize: 9.5, fill: "#475569" }}
                />
                <Tooltip
                  content={({ active, payload }) => {
                    if (!active || !payload?.length) return null;
                    const d = payload[0].payload as {
                      division: string;
                      overall: number;
                      kpi: number;
                      headcount: number;
                    };
                    return (
                      <div className="bg-white border border-gray-200 rounded-xl px-3 py-2 shadow-lg text-xs">
                        <p className="font-bold text-gray-900 mb-1">{d.division}</p>
                        <p className="text-emerald-700 font-semibold">{primaryLabel}: {d.overall}%</p>
                        <p className="text-sky-700 font-semibold">{secondaryLabel}: {d.kpi}%</p>
                        <p className="text-gray-400 text-[10px] mt-0.5">{d.headcount} employee(s)</p>
                      </div>
                    );
                  }}
                />
                <Bar
                  dataKey="overall"
                  name={primaryLabel}
                  fill="#10B981"
                  radius={[0, 4, 4, 0]}
                  isAnimationActive={true}
                  animationDuration={850}
                  animationEasing="ease-out"
                />
                <Bar
                  dataKey="kpi"
                  name={secondaryLabel}
                  fill="#0EA5E9"
                  radius={[0, 4, 4, 0]}
                  isAnimationActive={true}
                  animationDuration={950}
                  animationEasing="ease-out"
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Approval Tracking & Bottleneck (Gambar 1 Right) ────────────────────────────
interface BottleneckDetailEntry {
  id: string;
  employeeId: string;
  employeeName: string;
  companyUnit: string;
  division: string;
  moduleDisplay: string;
  stageLabel: string;
  approverRoleLabel: string;
  approverName: string;
  incomingDate: string;
  status: "waiting" | "revision";
  revisionNote?: string;
}

const BOTTLENECK_MODULE_TAGS: Array<{
  key: string;
  short: string;
  dotCls: string;
  activeCls: string;
  idleCls: string;
  layers: 3 | 5;
}> = [
  {
    key: "KPI (Setting)",
    short: "KPI Setting",
    dotCls: "bg-sky-500",
    activeCls: "bg-sky-600 text-white border-sky-600 shadow-2xs",
    idleCls: "bg-sky-50/80 text-sky-800 border-sky-200 hover:bg-sky-100",
    layers: 5,
  },
  {
    key: "KPI (Tracking)",
    short: "KPI Tracking",
    dotCls: "bg-blue-600",
    activeCls: "bg-blue-700 text-white border-blue-700 shadow-2xs",
    idleCls: "bg-blue-50/80 text-blue-800 border-blue-200 hover:bg-blue-100",
    layers: 5,
  },
  {
    key: "SMART Goals (Setting)",
    short: "SMART Setting",
    dotCls: "bg-amber-500",
    activeCls: "bg-amber-600 text-white border-amber-600 shadow-2xs",
    idleCls: "bg-amber-50/80 text-amber-800 border-amber-200 hover:bg-amber-100",
    layers: 5,
  },
  {
    key: "SMART Goals (Tracking)",
    short: "SMART Tracking",
    dotCls: "bg-orange-500",
    activeCls: "bg-orange-600 text-white border-orange-600 shadow-2xs",
    idleCls: "bg-orange-50/80 text-orange-800 border-orange-200 hover:bg-orange-100",
    layers: 5,
  },
  {
    key: "Appraisal Form",
    short: "Appraisal Form",
    dotCls: "bg-emerald-500",
    activeCls: "bg-emerald-600 text-white border-emerald-600 shadow-2xs",
    idleCls: "bg-emerald-50/80 text-emerald-800 border-emerald-200 hover:bg-emerald-100",
    layers: 3,
  },
  {
    key: "Project OJS",
    short: "Project OJS",
    dotCls: "bg-teal-500",
    activeCls: "bg-teal-600 text-white border-teal-600 shadow-2xs",
    idleCls: "bg-teal-50/80 text-teal-800 border-teal-200 hover:bg-teal-100",
    layers: 3,
  },
  {
    key: "Managerial Skill",
    short: "Managerial Skill",
    dotCls: "bg-cyan-600",
    activeCls: "bg-cyan-700 text-white border-cyan-700 shadow-2xs",
    idleCls: "bg-cyan-50/80 text-cyan-800 border-cyan-200 hover:bg-cyan-100",
    layers: 3,
  },
  {
    key: "Management Interview",
    short: "Mgmt Interview",
    dotCls: "bg-[#1A284F]",
    activeCls: "bg-[#1A284F] text-white border-[#1A284F] shadow-2xs",
    idleCls: "bg-slate-100 text-[#1A284F] border-slate-300 hover:bg-slate-200/80",
    layers: 3,
  },
  {
    key: "Inter-Department Feedback",
    short: "Feedback",
    dotCls: "bg-slate-500",
    activeCls: "bg-slate-700 text-white border-slate-700 shadow-2xs",
    idleCls: "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100",
    layers: 3,
  },
];

function ApprovalTrackingBottleneckSection({
  scopedUsers,
  workflows,
  module,
  onSelectModule,
  year,
  month,
  motionKey,
  expanded,
  onToggleExpand,
}: {
  scopedUsers: ManagedUser[];
  workflows: WorkflowRecord[];
  module: string;
  onSelectModule?: (mod: string) => void;
  year: string;
  month: string;
  motionKey: string;
  expanded: boolean;
  onToggleExpand: () => void;
}) {
  const [cardModule, setCardModule] = useState<string>(module);
  useEffect(() => {
    setCardModule(module);
  }, [module]);

  const [bottleneckPopup, setBottleneckPopup] = useState<{
    stage: string;
    status: "waiting" | "revision";
    modFilter?: string;
  } | null>(null);
  const [bottleneckSearch, setBottleneckSearch] = useState("");

  const handleClickModuleTag = (targetMod: string) => {
    const nextMod = cardModule === targetMod ? "All Modules" : targetMod;
    setCardModule(nextMod);
    if (onSelectModule) onSelectModule(nextMod);
  };

  const chainStats = useMemo(() => {
    const allManaged = loadManagedUsers();
    const scopedByNormId = new Map<string, ManagedUser>();
    const scopedByRawLower = new Map<string, ManagedUser>();
    for (const u of scopedUsers) {
      scopedByNormId.set(normalizeEmployeeId(u.employeeId), u);
      scopedByRawLower.set(u.employeeId.trim().toLowerCase(), u);
    }
    const scopedIds = new Set(scopedUsers.map((u) => normalizeEmployeeId(u.employeeId)));
    const scopedRawIds = new Set(scopedUsers.map((u) => u.employeeId.toLowerCase()));

    const formatWorkflowModuleName = (w: WorkflowRecord): string => {
      if (w.module === "KPI") return w.phase === "setting" ? "KPI (Setting)" : "KPI (Tracking)";
      if (w.module === "SMART Goals") return w.phase === "setting" ? "SMART Goals (Setting)" : "SMART Goals (Measurement)";
      if (w.module === "Project") return "Project Outside Job Scope";
      return w.module;
    };

    const resolveApproverPerson = (
      owner: ManagedUser | undefined,
      stageKey: "Checking" | "Approval 1" | "Approval 2" | "Validate",
    ): { roleLabel: string; name: string } => {
      if (stageKey === "Checking") {
        const checkers = allManaged.filter(
          (u) =>
            u.status === "Active" &&
            u.employeeId.toLowerCase() !== (owner?.employeeId ?? "").toLowerCase() &&
            canCheckerHandleCompanyUnit(u, owner?.company ?? ""),
        );
        const sameUnitChecker = checkers.find((u) => owner && isSameCompanyUnit(u.company, owner.company));
        const chosen = sameUnitChecker ?? checkers[0];
        return {
          roleLabel: "Checker HR Unit",
          name: chosen ? chosen.name : "HR Unit",
        };
      }
      if (stageKey === "Approval 1") {
        const ref = owner?.regNoAp1 ?? "";
        const found = ref
          ? allManaged.find((u) => owner && isSameCompanyUnit(u.company, owner.company) && doesUserMatchApproverRef(u, ref, allManaged)) ??
            allManaged.find((u) => doesUserMatchApproverRef(u, ref, allManaged))
          : undefined;
        return {
          roleLabel: "Approver 1",
          name: found ? found.name : (ref || "Belum ditetapkan"),
        };
      }
      if (stageKey === "Approval 2") {
        const ref = owner?.regNoAp2 || owner?.regNoAp1 || "";
        const found = ref
          ? allManaged.find((u) => owner && isSameCompanyUnit(u.company, owner.company) && doesUserMatchApproverRef(u, ref, allManaged)) ??
            allManaged.find((u) => doesUserMatchApproverRef(u, ref, allManaged))
          : undefined;
        return {
          roleLabel: "Approver 2",
          name: found ? found.name : (ref || "Belum ditetapkan"),
        };
      }
      const validators = allManaged.filter(
        (u) => u.status === "Active" && canUserValidateHrIcf(u),
      );
      return {
        roleLabel: "Validator (HR ICF)",
        name: validators[0]?.name ?? "HR ICF",
      };
    };

    const matchesModuleKey = (w: WorkflowRecord, modKey: string): boolean => {
      if (modKey === "All Modules") return true;
      if (modKey === "KPI (Setting)") return w.module === "KPI" && w.phase === "setting";
      if (modKey === "KPI (Tracking)") return w.module === "KPI" && w.phase === "measurement";
      if (modKey === "SMART Goals (Setting)") return w.module === "SMART Goals" && w.phase === "setting";
      if (modKey === "SMART Goals (Tracking)") return w.module === "SMART Goals" && w.phase === "measurement";
      if (modKey === "Project OJS") return w.module === "Project";
      return w.module === modKey;
    };

    const buildChainForModule = (modKey: string) => {
      const isThreeLayer = modKey !== "All Modules" && !isFiveLayerAnalyticsModule(modKey);
      const relevant = workflows.filter(
        (w) =>
          w.year === year &&
          (scopedIds.has(w.employeeId) || scopedRawIds.has(w.employeeId.toLowerCase())) &&
          matchesModuleKey(w, modKey) &&
          matchesMonthFilter(w.submittedDate, month),
      );

      const stages = isThreeLayer
        ? [
            { stage: "Submitted", funnelLabel: "Submitted", completed: 0, waiting: 0, revision: 0, waitingItems: [] as BottleneckDetailEntry[], revisionItems: [] as BottleneckDetailEntry[] },
            { stage: "AP1", funnelLabel: "AP1", completed: 0, waiting: 0, revision: 0, waitingItems: [] as BottleneckDetailEntry[], revisionItems: [] as BottleneckDetailEntry[] },
            { stage: "AP2", funnelLabel: "AP2", completed: 0, waiting: 0, revision: 0, waitingItems: [] as BottleneckDetailEntry[], revisionItems: [] as BottleneckDetailEntry[] },
          ]
        : [
            { stage: "Submitted", funnelLabel: "Submitted", completed: 0, waiting: 0, revision: 0, waitingItems: [] as BottleneckDetailEntry[], revisionItems: [] as BottleneckDetailEntry[] },
            { stage: "Checking", funnelLabel: "Checking", completed: 0, waiting: 0, revision: 0, waitingItems: [] as BottleneckDetailEntry[], revisionItems: [] as BottleneckDetailEntry[] },
            { stage: "Approval 1", funnelLabel: "Approval 1", completed: 0, waiting: 0, revision: 0, waitingItems: [] as BottleneckDetailEntry[], revisionItems: [] as BottleneckDetailEntry[] },
            { stage: "Approval 2", funnelLabel: "Approval 2", completed: 0, waiting: 0, revision: 0, waitingItems: [] as BottleneckDetailEntry[], revisionItems: [] as BottleneckDetailEntry[] },
            { stage: "Validate", funnelLabel: "Validate", completed: 0, waiting: 0, revision: 0, waitingItems: [] as BottleneckDetailEntry[], revisionItems: [] as BottleneckDetailEntry[] },
          ];

      const idxCheck = isThreeLayer ? -1 : 1;
      const idxAp1 = isThreeLayer ? 1 : 2;
      const idxAp2 = isThreeLayer ? 2 : 3;
      const idxVal = isThreeLayer ? -1 : 4;
      const lblAp1 = isThreeLayer ? "AP1" : "Approval 1";
      const lblAp2 = isThreeLayer ? "AP2" : "Approval 2";

      for (const rec of relevant) {
        stages[0].completed += 1;
        const owner =
          scopedByNormId.get(normalizeEmployeeId(rec.employeeId)) ??
          scopedByRawLower.get(rec.employeeId.trim().toLowerCase());
        const empName = owner?.name || rec.employeeId;
        const empCompany = owner?.company || "-";
        const empDiv = owner?.division || "-";
        const modDisplay = formatWorkflowModuleName(rec);

        const isFourStep = rec.module === "KPI" || rec.module === "SMART Goals" || rec.module === "RCA";
        const bypassCheck = isFourStep && shouldBypassCheckerForSubmission(rec.employeeId);
        const chk = rec.decisions.checker?.status ?? "";
        const a1 = rec.decisions.approver1?.status ?? "";
        const a2 = rec.decisions.approver2?.status ?? "";
        const val = rec.decisions.validator?.status ?? "";

        const a1Done = a1 === "Approved" || a1.startsWith("Assessed") || a1 === "Validated";
        const a2Done = a2 === "Approved" || a2.startsWith("Assessed") || a2 === "Validated";
        const valDone = isFourStep ? val === "Validated" || a2 === "Validated" : a2Done;
        const chkDone = isFourStep
          ? Boolean(bypassCheck || a1Done || a2Done || valDone || (chk && chk !== "Revision"))
          : true;

        // Checking stage
        if (idxCheck >= 0 && isFourStep) {
          if (chk === "Revision") {
            stages[idxCheck].revision += 1;
            const ap = resolveApproverPerson(owner, "Checking");
            stages[idxCheck].revisionItems.push({
              id: `${rec.employeeId}-${rec.module}-${rec.phase}-chk-rev`,
              employeeId: owner?.employeeId || rec.employeeId,
              employeeName: empName,
              companyUnit: empCompany,
              division: empDiv,
              moduleDisplay: modDisplay,
              stageLabel: "Checking",
              approverRoleLabel: ap.roleLabel,
              approverName: rec.decisions.checker?.approverName || ap.name,
              incomingDate: normalizeDateDDMMYYYY(rec.decisions.checker?.date || rec.submittedDate),
              status: "revision",
              revisionNote: rec.decisions.checker?.note,
            });
          } else if (chkDone) {
            stages[idxCheck].completed += 1;
          } else {
            stages[idxCheck].waiting += 1;
            const ap = resolveApproverPerson(owner, "Checking");
            stages[idxCheck].waitingItems.push({
              id: `${rec.employeeId}-${rec.module}-${rec.phase}-chk-wait`,
              employeeId: owner?.employeeId || rec.employeeId,
              employeeName: empName,
              companyUnit: empCompany,
              division: empDiv,
              moduleDisplay: modDisplay,
              stageLabel: "Checking",
              approverRoleLabel: ap.roleLabel,
              approverName: ap.name,
              incomingDate: normalizeDateDDMMYYYY(rec.submittedDate),
              status: "waiting",
            });
          }
        }

        // Approval 1 / AP1 stage
        if (a1 === "Revision") {
          stages[idxAp1].revision += 1;
          const ap = resolveApproverPerson(owner, "Approval 1");
          stages[idxAp1].revisionItems.push({
            id: `${rec.employeeId}-${rec.module}-${rec.phase}-a1-rev`,
            employeeId: owner?.employeeId || rec.employeeId,
            employeeName: empName,
            companyUnit: empCompany,
            division: empDiv,
            moduleDisplay: modDisplay,
            stageLabel: lblAp1,
            approverRoleLabel: ap.roleLabel,
            approverName: rec.decisions.approver1?.approverName || ap.name,
            incomingDate: normalizeDateDDMMYYYY(rec.decisions.approver1?.date || rec.decisions.checker?.date || rec.submittedDate),
            status: "revision",
            revisionNote: rec.decisions.approver1?.note,
          });
        } else if (a1Done) {
          stages[idxAp1].completed += 1;
        } else if (chkDone && chk !== "Revision") {
          stages[idxAp1].waiting += 1;
          const ap = resolveApproverPerson(owner, "Approval 1");
          const enteredA1Date =
            isFourStep && !bypassCheck && rec.decisions.checker?.date
              ? rec.decisions.checker.date
              : rec.submittedDate;
          stages[idxAp1].waitingItems.push({
            id: `${rec.employeeId}-${rec.module}-${rec.phase}-a1-wait`,
            employeeId: owner?.employeeId || rec.employeeId,
            employeeName: empName,
            companyUnit: empCompany,
            division: empDiv,
            moduleDisplay: modDisplay,
            stageLabel: lblAp1,
            approverRoleLabel: ap.roleLabel,
            approverName: ap.name,
            incomingDate: normalizeDateDDMMYYYY(enteredA1Date),
            status: "waiting",
          });
        }

        // Approval 2 / AP2 stage
        if (a2 === "Revision") {
          stages[idxAp2].revision += 1;
          const ap = resolveApproverPerson(owner, "Approval 2");
          stages[idxAp2].revisionItems.push({
            id: `${rec.employeeId}-${rec.module}-${rec.phase}-a2-rev`,
            employeeId: owner?.employeeId || rec.employeeId,
            employeeName: empName,
            companyUnit: empCompany,
            division: empDiv,
            moduleDisplay: modDisplay,
            stageLabel: lblAp2,
            approverRoleLabel: ap.roleLabel,
            approverName: rec.decisions.approver2?.approverName || ap.name,
            incomingDate: normalizeDateDDMMYYYY(rec.decisions.approver2?.date || rec.decisions.approver1?.date || rec.submittedDate),
            status: "revision",
            revisionNote: rec.decisions.approver2?.note,
          });
        } else if (a2Done || (!owner?.regNoAp2 && !isFourStep && a1Done)) {
          stages[idxAp2].completed += 1;
        } else if (a1Done && a1 !== "Revision") {
          stages[idxAp2].waiting += 1;
          const ap = resolveApproverPerson(owner, "Approval 2");
          const enteredA2Date = rec.decisions.approver1?.date || rec.submittedDate;
          stages[idxAp2].waitingItems.push({
            id: `${rec.employeeId}-${rec.module}-${rec.phase}-a2-wait`,
            employeeId: owner?.employeeId || rec.employeeId,
            employeeName: empName,
            companyUnit: empCompany,
            division: empDiv,
            moduleDisplay: modDisplay,
            stageLabel: lblAp2,
            approverRoleLabel: ap.roleLabel,
            approverName: ap.name,
            incomingDate: normalizeDateDDMMYYYY(enteredA2Date),
            status: "waiting",
          });
        }

        // Validate stage
        if (idxVal >= 0 && isFourStep) {
          if (val === "Revision") {
            stages[idxVal].revision += 1;
            const ap = resolveApproverPerson(owner, "Validate");
            stages[idxVal].revisionItems.push({
              id: `${rec.employeeId}-${rec.module}-${rec.phase}-val-rev`,
              employeeId: owner?.employeeId || rec.employeeId,
              employeeName: empName,
              companyUnit: empCompany,
              division: empDiv,
              moduleDisplay: modDisplay,
              stageLabel: "Validate",
              approverRoleLabel: ap.roleLabel,
              approverName: rec.decisions.validator?.approverName || ap.name,
              incomingDate: normalizeDateDDMMYYYY(rec.decisions.validator?.date || rec.decisions.approver2?.date || rec.submittedDate),
              status: "revision",
              revisionNote: rec.decisions.validator?.note,
            });
          } else if (valDone) {
            stages[idxVal].completed += 1;
          } else if (a2Done && a2 !== "Revision") {
            stages[idxVal].waiting += 1;
            const ap = resolveApproverPerson(owner, "Validate");
            const enteredValDate = rec.decisions.approver2?.date || rec.decisions.approver1?.date || rec.submittedDate;
            stages[idxVal].waitingItems.push({
              id: `${rec.employeeId}-${rec.module}-${rec.phase}-val-wait`,
              employeeId: owner?.employeeId || rec.employeeId,
              employeeName: empName,
              companyUnit: empCompany,
              division: empDiv,
              moduleDisplay: modDisplay,
              stageLabel: "Validate",
              approverRoleLabel: ap.roleLabel,
              approverName: ap.name,
              incomingDate: normalizeDateDDMMYYYY(enteredValDate),
              status: "waiting",
            });
          }
        }
      }

      const maxTotal = Math.max(4, ...stages.map((s) => s.completed + s.waiting + s.revision));
      return { totalSubmissions: relevant.length, stages, maxTotal, isThreeLayer };
    };

    const activeChain = buildChainForModule(cardModule);
    const breakdownByModule = BOTTLENECK_MODULE_TAGS.map((tag) => ({
      tag,
      ...buildChainForModule(tag.key),
    }));

    return { ...activeChain, breakdownByModule };
  }, [scopedUsers, workflows, cardModule, year, month]);

  const funnelClipPaths5 = [
    "polygon(0% 0%, 100% 0%, 91% 100%, 9% 100%)",
    "polygon(9% 0%, 91% 0%, 83% 100%, 17% 100%)",
    "polygon(17% 0%, 83% 0%, 76% 100%, 24% 100%)",
    "polygon(24% 0%, 76% 0%, 69% 100%, 31% 100%)",
    "polygon(31% 0%, 69% 0%, 63% 100%, 37% 100%)",
  ];
  const funnelClipPaths3 = [
    "polygon(0% 0%, 100% 0%, 88% 100%, 12% 100%)",
    "polygon(12% 0%, 88% 0%, 76% 100%, 24% 100%)",
    "polygon(24% 0%, 76% 0%, 64% 100%, 36% 100%)",
  ];
  const funnelColors5 = ["#0284C7", "#0369A1", "#0EA5E9", "#0284C7", "#0EA5E9"];
  const funnelColors3 = ["#0284C7", "#0369A1", "#0F766E"];
  const activeFunnelClips = chainStats.isThreeLayer ? funnelClipPaths3 : funnelClipPaths5;
  const activeFunnelColors = chainStats.isThreeLayer ? funnelColors3 : funnelColors5;

  return (
    <div className="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm flex flex-col h-full pa-infographic-surface">
      <button
        type="button"
        onClick={onToggleExpand}
        aria-expanded={expanded}
        className="w-full text-left flex items-start justify-between gap-2 pb-3.5 border-b border-gray-100 mb-4"
      >
        <div className="flex items-start gap-3 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
            <GitPullRequest className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <h3 className="font-bold text-gray-900 text-sm leading-snug">
              Approval Tracking &amp; Bottleneck
            </h3>
            <p className="text-[11px] text-gray-500 mt-0.5">
              {cardModule === "All Modules"
                ? "Live progress across the full approval chain"
                : `${MODULE_SHORT[cardModule] ?? cardModule} · ${chainStats.isThreeLayer ? "3 Layer (Submitted · AP1 · AP2)" : "5 Layer (Submitted · Checking · AP1 · AP2 · Validate)"}`}
            </p>
          </div>
        </div>
        <span className="px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 text-[11px] font-bold whitespace-nowrap shrink-0">
          {chainStats.totalSubmissions} {chainStats.totalSubmissions === 1 ? "submission" : "submissions"}
        </span>
        <ExpandHint expanded={expanded} />
      </button>

      {/* Deretan Tag Modul Kecil Berwarna (Klik untuk filter sesuai modul & sesuaikan layer otomatis) */}
      <div className="flex items-center gap-1.5 flex-wrap mb-3.5 pb-3 border-b border-gray-100">
        <button
          type="button"
          onClick={() => handleClickModuleTag("All Modules")}
          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border transition-all cursor-pointer ${
            cardModule === "All Modules"
              ? "bg-[#1A284F] text-white border-[#1A284F] shadow-2xs"
              : "bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100"
          }`}
        >
          Semua Modul
        </button>
        {BOTTLENECK_MODULE_TAGS.map((tItem) => {
          const isSel = cardModule === tItem.key;
          return (
            <button
              key={tItem.key}
              type="button"
              onClick={() => handleClickModuleTag(tItem.key)}
              title={`${tItem.short} (${tItem.layers} Layer Approval)`}
              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold border transition-all cursor-pointer ${
                isSel ? tItem.activeCls : tItem.idleCls
              }`}
            >
              <span
                className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                  isSel ? "bg-white" : tItem.dotCls
                }`}
              />
              <span>{tItem.short}</span>
            </button>
          );
        })}
      </div>

      <div key={`ab-${motionKey}-${cardModule}`} className="grid grid-cols-1 sm:grid-cols-2 gap-4 flex-1 items-stretch pa-card-motion">
        {/* Left: Tapering Approval Funnel (5-layer or 3-layer) */}
        <div className="flex flex-col">
          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-2">
            APPROVAL FUNNEL ({chainStats.stages.length} LAYER)
          </p>
          <div className="flex-1 flex flex-col justify-center gap-1.5 py-1">
            {chainStats.stages.map((st, idx) => (
              <div
                key={st.stage}
                style={{
                  clipPath: activeFunnelClips[idx] ?? activeFunnelClips[activeFunnelClips.length - 1],
                  background: activeFunnelColors[idx] ?? activeFunnelColors[activeFunnelColors.length - 1],
                  animationDelay: `${idx * 65}ms`,
                }}
                title={`${st.stage} — Completed: ${st.completed} · Waiting: ${st.waiting} · Revision: ${st.revision}`}
                className={`${chainStats.isThreeLayer ? "h-11" : "h-9"} flex items-center justify-center px-3 text-white text-[10.5px] font-bold tracking-tight cursor-default select-none pa-funnel-tier`}
              >
                <span className="truncate">
                  {st.funnelLabel} · {st.completed}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Stage Progress stacked horizontal bar */}
        <div className="flex flex-col">
          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-2">
            STAGE PROGRESS
          </p>
          <div className="flex-1 min-h-[195px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                layout="vertical"
                data={chainStats.stages}
                margin={{ top: 2, right: 8, left: -4, bottom: 0 }}
                barSize={12}
              >
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#E2E8F0" />
                <XAxis
                  type="number"
                  domain={[0, chainStats.maxTotal]}
                  allowDecimals={false}
                  tickLine={false}
                  axisLine={false}
                  tick={{ fontSize: 9.5, fill: "#64748B" }}
                />
                <YAxis
                  type="category"
                  dataKey="stage"
                  width={68}
                  tickLine={false}
                  axisLine={false}
                  tick={{ fontSize: 9.5, fill: "#475569" }}
                />
                <Tooltip
                  content={({ active, payload }) => {
                    if (!active || !payload?.length) return null;
                    const d = payload[0].payload as {
                      stage: string;
                      completed: number;
                      waiting: number;
                      revision: number;
                    };
                    return (
                      <div className="bg-white border border-gray-200 rounded-xl px-3 py-2 shadow-lg text-xs space-y-0.5">
                        <p className="font-bold text-gray-900 mb-1">{d.stage}</p>
                        <p className="text-teal-700 font-semibold">Completed: {d.completed}</p>
                        <p className="text-amber-600 font-semibold">Waiting: {d.waiting} {d.waiting > 0 ? "(klik bar untuk detail)" : ""}</p>
                        <p className="text-rose-600 font-semibold">Revision: {d.revision} {d.revision > 0 ? "(klik bar untuk detail)" : ""}</p>
                      </div>
                    );
                  }}
                />
                <Bar
                  dataKey="completed"
                  stackId="a"
                  name="Completed"
                  fill="#0F766E"
                  radius={[0, 2, 2, 0]}
                  isAnimationActive={true}
                  animationDuration={800}
                />
                <Bar
                  dataKey="waiting"
                  stackId="a"
                  name="Waiting"
                  fill="#F59E0B"
                  radius={[0, 2, 2, 0]}
                  isAnimationActive={true}
                  animationDuration={900}
                  cursor="pointer"
                  onClick={(barData: { stage?: string; waiting?: number }) => {
                    if (barData?.stage && (barData.waiting ?? 0) > 0) {
                      setBottleneckSearch("");
                      setBottleneckPopup({ stage: barData.stage, status: "waiting", modFilter: cardModule });
                    }
                  }}
                />
                <Bar
                  dataKey="revision"
                  stackId="a"
                  name="Revision"
                  fill="#EF4444"
                  radius={[0, 4, 4, 0]}
                  isAnimationActive={true}
                  animationDuration={950}
                  cursor="pointer"
                  onClick={(barData: { stage?: string; revision?: number }) => {
                    if (barData?.stage && (barData.revision ?? 0) > 0) {
                      setBottleneckSearch("");
                      setBottleneckPopup({ stage: barData.stage, status: "revision", modFilter: cardModule });
                    }
                  }}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="flex items-center justify-center gap-3.5 pt-2 text-[10px] text-gray-600 font-medium flex-wrap">
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-teal-700 inline-block" />
              Completed
            </span>
            <button
              type="button"
              onClick={() => {
                const firstWait = chainStats.stages.find((s) => s.waiting > 0);
                if (firstWait) {
                  setBottleneckSearch("");
                  setBottleneckPopup({ stage: "ALL", status: "waiting", modFilter: cardModule });
                }
              }}
              className="flex items-center gap-1 hover:text-amber-700 cursor-pointer"
              title="Klik untuk melihat seluruh daftar Waiting"
            >
              <span className="w-2 h-2 rounded-full bg-amber-500 inline-block" />
              Waiting
            </button>
            <button
              type="button"
              onClick={() => {
                const firstRev = chainStats.stages.find((s) => s.revision > 0);
                if (firstRev) {
                  setBottleneckSearch("");
                  setBottleneckPopup({ stage: "ALL", status: "revision", modFilter: cardModule });
                }
              }}
              className="flex items-center gap-1 hover:text-rose-700 cursor-pointer"
              title="Klik untuk melihat seluruh daftar Revision"
            >
              <span className="w-2 h-2 rounded-full bg-rose-500 inline-block" />
              Revision
            </button>
          </div>
        </div>
      </div>

      {/* Saat di-expand: otomatis mem-breakdown semua status berdasarkan Modul & Layernya */}
      {expanded && (
        <div className="mt-5 pt-4 border-t border-gray-200 space-y-3">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div>
              <h4 className="text-xs font-bold text-[#1A284F] uppercase tracking-wider">
                Breakdown Status Berdasarkan Modul &amp; Layer Approval
              </h4>
              <p className="text-[11px] text-gray-500 mt-0.5">
                5 Layer untuk KPI &amp; SMART Goals (Submitted · Checking · Approval 1 · Approval 2 · Validate) dan 3 Layer untuk modul lainnya (Submitted · AP1 · AP2). Klik angka Wait / Rev untuk melihat detail.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
            {chainStats.breakdownByModule
              .filter((bm) => cardModule === "All Modules" || bm.tag.key === cardModule)
              .map((bm) => (
                <div
                  key={bm.tag.key}
                  className="rounded-xl border border-slate-200/90 bg-slate-50/55 p-3.5 space-y-2.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${bm.tag.dotCls}`} />
                      <span className="text-xs font-bold text-gray-900 truncate">
                        {bm.tag.short}
                      </span>
                      <span className="px-2 py-0.5 rounded-full bg-white border border-slate-200 text-[10px] font-semibold text-slate-600 shrink-0">
                        {bm.tag.layers} Layer
                      </span>
                    </div>
                    <span className="text-[11px] font-bold text-[#1A284F] shrink-0">
                      {bm.totalSubmissions} submit
                    </span>
                  </div>

                  <div
                    className={`grid gap-2 ${
                      bm.isThreeLayer ? "grid-cols-3" : "grid-cols-2 sm:grid-cols-5"
                    }`}
                  >
                    {bm.stages.map((st) => (
                      <div
                        key={`${bm.tag.key}-${st.stage}`}
                        className="rounded-lg bg-white border border-gray-200/80 px-2.5 py-2 flex flex-col gap-1"
                      >
                        <span className="text-[10px] font-bold text-[#1A284F] truncate" title={st.stage}>
                          {st.stage}
                        </span>
                        <div className="flex flex-col gap-0.5 text-[10px]">
                          <div className="flex items-center justify-between text-teal-700 font-semibold">
                            <span>Done</span>
                            <span className="tabular-nums font-bold">{st.completed}</span>
                          </div>
                          <button
                            type="button"
                            disabled={st.waiting === 0}
                            onClick={() => {
                              if (st.waiting > 0) {
                                setBottleneckSearch("");
                                setBottleneckPopup({
                                  stage: st.stage,
                                  status: "waiting",
                                  modFilter: bm.tag.key,
                                });
                              }
                            }}
                            className={`flex items-center justify-between text-left font-semibold rounded px-0.5 -mx-0.5 ${
                              st.waiting > 0
                                ? "text-amber-700 hover:bg-amber-50 cursor-pointer underline decoration-dotted"
                                : "text-gray-400 cursor-default"
                            }`}
                          >
                            <span>Wait</span>
                            <span className="tabular-nums font-bold">{st.waiting}</span>
                          </button>
                          <button
                            type="button"
                            disabled={st.revision === 0}
                            onClick={() => {
                              if (st.revision > 0) {
                                setBottleneckSearch("");
                                setBottleneckPopup({
                                  stage: st.stage,
                                  status: "revision",
                                  modFilter: bm.tag.key,
                                });
                              }
                            }}
                            className={`flex items-center justify-between text-left font-semibold rounded px-0.5 -mx-0.5 ${
                              st.revision > 0
                                ? "text-rose-700 hover:bg-rose-50 cursor-pointer underline decoration-dotted"
                                : "text-gray-400 cursor-default"
                            }`}
                          >
                            <span>Rev</span>
                            <span className="tabular-nums font-bold">{st.revision}</span>
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
          </div>
        </div>
      )}

      {/* Popup Detail Approval Tracking & Bottleneck (Waiting / Revision) */}
      {bottleneckPopup && (() => {
        const targetChainStages =
          bottleneckPopup.modFilter && bottleneckPopup.modFilter !== "All Modules"
            ? chainStats.breakdownByModule.find((b) => b.tag.key === bottleneckPopup.modFilter)?.stages ?? chainStats.stages
            : chainStats.stages;
        const sourceStages =
          bottleneckPopup.stage === "ALL"
            ? targetChainStages
            : targetChainStages.filter((s) => s.stage === bottleneckPopup.stage);
        const rawEntries = sourceStages.flatMap((s) =>
          bottleneckPopup.status === "waiting" ? s.waitingItems : s.revisionItems,
        );
        const q = bottleneckSearch.trim().toLowerCase();
        const filteredEntries = rawEntries.filter((e) => {
          if (!q) return true;
          return (
            e.employeeName.toLowerCase().includes(q) ||
            e.employeeId.toLowerCase().includes(q) ||
            e.moduleDisplay.toLowerCase().includes(q) ||
            e.approverName.toLowerCase().includes(q) ||
            e.companyUnit.toLowerCase().includes(q) ||
            e.division.toLowerCase().includes(q)
          );
        });
        const isWaitingMode = bottleneckPopup.status === "waiting";
        return (
          <div
            className="fixed inset-0 z-[90] flex items-center justify-center bg-black/50 backdrop-blur-xs p-4"
            onClick={() => setBottleneckPopup(null)}
          >
            <div
              className="bg-white rounded-2xl shadow-2xl border border-gray-100 w-full max-w-4xl max-h-[88vh] flex flex-col overflow-hidden"
              onClick={(ev) => ev.stopPropagation()}
            >
              <div className="px-6 py-4 bg-gradient-to-r from-[#1A284F] to-[#263B70] text-white flex items-center justify-between gap-3">
                <div>
                  <h3 className="text-base font-bold">
                    Detail Approval Tracking — Status {isWaitingMode ? "Waiting" : "Revision"}
                    {bottleneckPopup.stage !== "ALL" ? ` (${bottleneckPopup.stage})` : " (Semua Tahap)"}
                    {bottleneckPopup.modFilter && bottleneckPopup.modFilter !== "All Modules"
                      ? ` · ${MODULE_SHORT[bottleneckPopup.modFilter] ?? bottleneckPopup.modFilter}`
                      : ""}
                  </h3>
                  <p className="text-xs text-blue-100 mt-0.5">
                    Menampilkan <strong>{filteredEntries.length}</strong> pengajuan sesuai cakupan akses akun Anda
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setBottleneckPopup(null)}
                  className="w-8 h-8 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center text-white transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="px-6 py-3 bg-slate-50 border-b border-gray-200 flex items-center justify-between gap-3 flex-wrap">
                <div className="flex items-center gap-2 flex-wrap">
                  {(["waiting", "revision"] as const).map((stKey) => {
                    const cnt = (bottleneckPopup.stage === "ALL"
                      ? targetChainStages
                      : targetChainStages.filter((s) => s.stage === bottleneckPopup.stage)
                    ).reduce((acc, s) => acc + (stKey === "waiting" ? s.waitingItems.length : s.revisionItems.length), 0);
                    return (
                      <button
                        key={stKey}
                        type="button"
                        onClick={() => setBottleneckPopup((p) => (p ? { ...p, status: stKey } : p))}
                        className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                          bottleneckPopup.status === stKey
                            ? stKey === "waiting"
                              ? "bg-amber-500 text-white border-amber-500"
                              : "bg-rose-600 text-white border-rose-600"
                            : "bg-white text-gray-600 border-gray-200 hover:bg-gray-100"
                        }`}
                      >
                        {stKey === "waiting" ? "Waiting" : "Revision"} ({cnt})
                      </button>
                    );
                  })}
                </div>
                <div className="relative w-64">
                  <Search className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={bottleneckSearch}
                    onChange={(ev) => setBottleneckSearch(ev.target.value)}
                    placeholder="Cari karyawan, modul, approver..."
                    className="w-full pl-8 pr-3 py-1.5 text-xs bg-white border border-gray-200 rounded-lg focus:outline-none focus:border-[#1A284F]"
                  />
                </div>
              </div>

              <div className="flex-1 overflow-y-auto p-5 space-y-2.5">
                {filteredEntries.length === 0 ? (
                  <p className="py-10 text-center text-xs text-gray-400">
                    Tidak ada pengajuan berstatus {isWaitingMode ? "Waiting" : "Revision"} pada tahap ini.
                  </p>
                ) : (
                  filteredEntries.map((entry, idx) => (
                    <div
                      key={entry.id}
                      className={`rounded-xl border px-4 py-3 flex items-start justify-between gap-4 ${
                        isWaitingMode
                          ? "bg-amber-50/45 border-amber-200/80"
                          : "bg-rose-50/45 border-rose-200/80"
                      }`}
                    >
                      <div className="flex items-start gap-3 min-w-0">
                        <span className="w-6 h-6 rounded-full bg-[#1A284F] text-white text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                          {idx + 1}
                        </span>
                        <div className="min-w-0 space-y-1">
                          {isWaitingMode ? (
                            <p className="text-xs text-gray-800 leading-relaxed">
                              <strong className="text-[#1A284F]">{entry.employeeName}</strong> ({entry.employeeId}) menunggu approval{" "}
                              <strong className="text-sky-800">{entry.moduleDisplay}</strong> dari{" "}
                              <strong className="text-amber-800">
                                {entry.approverRoleLabel} {entry.approverName}
                              </strong>{" "}
                              yang disubmit tgl <strong className="text-gray-900">{entry.incomingDate || "—"}</strong>
                            </p>
                          ) : (
                            <p className="text-xs text-gray-800 leading-relaxed">
                              <strong className="text-[#1A284F]">{entry.employeeName}</strong> ({entry.employeeId}) diminta revisi pada modul{" "}
                              <strong className="text-sky-800">{entry.moduleDisplay}</strong> oleh{" "}
                              <strong className="text-rose-700">
                                {entry.approverRoleLabel} {entry.approverName}
                              </strong>{" "}
                              pada tgl <strong className="text-gray-900">{entry.incomingDate || "—"}</strong>
                              {entry.revisionNote ? (
                                <span className="block text-[11px] text-rose-700 mt-0.5">
                                  Catatan Revisi: “{entry.revisionNote}”
                                </span>
                              ) : null}
                            </p>
                          )}
                          <p className="text-[11px] text-gray-500">
                            {entry.companyUnit} · {entry.division}
                          </p>
                        </div>
                      </div>
                      <span
                        className={`shrink-0 px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                          isWaitingMode
                            ? "bg-amber-100 text-amber-800 border-amber-300"
                            : "bg-rose-100 text-rose-700 border-rose-300"
                        }`}
                      >
                        {entry.stageLabel}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
}

// ── Score / Grade Distribution (copied from /hr/summary) ──────────────────────
function ScoreGradeDistributionDashboard({
  employees,
  calibrationTargets,
  module,
}: {
  employees: Employee[];
  calibrationTargets: CalibrationTarget[];
  module: string;
}) {
  const [collapsed, setCollapsed] = useState(false);
  const [chartReady, setChartReady] = useState(false);
  const [selectedGradePopup, setSelectedGradePopup] = useState<string | null>(null);
  const [gradePopupSearch, setGradePopupSearch] = useState("");
  useEffect(() => {
    if (collapsed) return;
    setChartReady(false);
    const t = window.setTimeout(() => setChartReady(true), 120);
    return () => window.clearTimeout(t);
  }, [module, collapsed]);
  // Re-derive grade based on selected module's score field
  const derivedEmployees = useMemo(() => {
    if (module === "All Modules") return employees;
    return employees
      .map(emp => {
        const sg = getModuleScoreGrade(emp, module);
        if (!sg) return null;
        return { ...emp, totalScore: sg.score, grade: sg.grade };
      })
      .filter(Boolean) as Employee[];
  }, [employees, module]);

  const evaluatedEmployees = derivedEmployees.filter((e) => e.grade && e.grade !== "N/A" && e.grade !== "—");
  const total = evaluatedEmployees.length || 1;
  const gradeMap = Object.fromEntries(calibrationTargets.map(cg => [cg.grade, cg]));

  const bellData = GRADE_ORDER.map(g => {
    const cg          = gradeMap[g] ?? { target: 0, color: "#6B7280" };
    const actualCount = evaluatedEmployees.filter(e => e.grade === g).length;
    const actualPct   = evaluatedEmployees.length > 0 ? Math.round((actualCount / total) * 100) : 0;
    return {
      grade: g,
      areaTarget: cg.target,
      areaActual: actualPct,
      barTarget:  cg.target,
      barActual:  actualPct,
      actualCount,
      color: cg.color,
    };
  });
  const animatedBellData = chartReady
    ? bellData
    : bellData.map((d) => ({
        ...d,
        areaTarget: 0,
        areaActual: 0,
        barTarget: 0,
        barActual: 0,
      }));

  const actualCounts = calibrationTargets.map(cg => ({
    ...cg,
    actual:    evaluatedEmployees.filter(e => e.grade === cg.grade).length,
    actualPct: evaluatedEmployees.length > 0 ? Math.round((evaluatedEmployees.filter(e => e.grade === cg.grade).length / total) * 100) : 0,
  }));

  const moduleLabel = module !== "All Modules" ? ` — ${module}` : "";

  return (
    <div className="bg-white border border-gray-100 rounded-2xl shadow-sm p-6 pa-infographic-surface">
      <button
        type="button"
        onClick={() => setCollapsed((c) => !c)}
        className={`w-full flex items-center gap-3 text-left transition-all ${collapsed ? "" : "pb-3 border-b border-gray-100 mb-6"}`}
      >
        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-amber-400 to-rose-500 flex items-center justify-center text-white shadow-sm shadow-amber-200">
          <Award className="w-4 h-4" />
        </div>
        <div className="flex-1">
          <h3 className="font-bold text-gray-900 text-base">Score / Grade Distribution</h3>
          <p className="text-xs text-gray-500">
            Actual employee distribution vs Setting{moduleLabel}
          </p>
        </div>
        {module !== "All Modules" && (
          <span className="text-[10px] font-semibold bg-[#1A284F]/8 text-[#1A284F] px-2.5 py-1 rounded-full whitespace-nowrap">
            {module}
          </span>
        )}
        <div className="w-7 h-7 rounded-lg bg-gray-50 border border-gray-200 flex items-center justify-center text-gray-500 hover:bg-gray-100 transition-colors shrink-0">
          <ChevronDown className={`w-4 h-4 transition-transform duration-300 ${collapsed ? "-rotate-90" : "rotate-0"}`} />
        </div>
      </button>

      {!collapsed && (
      <div className="grid grid-cols-2 gap-8 pa-card-motion">
        {/* ── Bell Curve ─────────────────────────────────────────────────── */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        >
          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">
            Grade Distribution (Bell Curve)
          </p>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart
                key={`bell-${module}`}
                data={animatedBellData}
                margin={{ top: 8, right: 12, left: -20, bottom: 0 }}
                barSize={16}
                barGap={3}
                barCategoryGap="26%"
              >
                <CartesianGrid key="grid" strokeDasharray="3 3" vertical={false} stroke="#F3F4F6" />
                <XAxis
                  key="xaxis"
                  dataKey="grade"
                  tickLine={false}
                  axisLine={false}
                  tick={({ x, y, payload }) => {
                    const cg = gradeMap[payload.value];
                    return (
                      <g transform={`translate(${x},${y})`}>
                        <text x={0} y={0} dy={14} textAnchor="middle" fontSize={12} fontWeight={700} fill={cg?.color ?? "#6B7280"}>
                          {payload.value}
                        </text>
                      </g>
                    );
                  }}
                />
                <YAxis key="yaxis" tickLine={false} axisLine={false} tick={{ fontSize: 10, fill: "#9CA3AF" }} tickFormatter={v => `${v}%`} />
                <Tooltip
                  key="tooltip"
                  content={({ active, payload }) => {
                    if (!active || !payload?.length) return null;
                    const d = payload[0].payload;
                    const cg = gradeMap[d.grade];
                    return (
                      <div className="bg-white border border-gray-200 rounded-xl px-3 py-2.5 shadow-lg text-xs">
                        <p className="font-bold mb-1" style={{ color: cg?.color }}>{d.grade}</p>
                        <p className="text-gray-500">Setting: <span className="font-semibold text-gray-700">{d.areaTarget}%</span></p>
                        <p className="text-gray-500">Actual: <span className="font-semibold text-gray-700">{d.areaActual}%</span> ({d.actualCount} employees)</p>
                      </div>
                    );
                  }}
                />
                <Bar
                  key="bell-bar-target"
                  dataKey="areaTarget"
                  name="Setting"
                  fill="#6366F1"
                  fillOpacity={0.22}
                  radius={[4, 4, 0, 0]}
                  isAnimationActive={true}
                  animationDuration={820}
                  animationEasing="ease-out"
                />
                <Bar
                  key="bell-bar-actual"
                  dataKey="areaActual"
                  name="Actual"
                  fill="#06B6D4"
                  fillOpacity={0.28}
                  radius={[4, 4, 0, 0]}
                  isAnimationActive={true}
                  animationDuration={900}
                  animationEasing="ease-out"
                />
                <Line
                  key="line-target"
                  type="monotone"
                  dataKey="areaTarget"
                  name="Setting"
                  stroke="#6366F1"
                  strokeWidth={2}
                  strokeDasharray="5 3"
                  dot={{ r: 3.5, fill: "#6366F1", stroke: "#ffffff", strokeWidth: 1.5 }}
                  activeDot={{ r: 5, fill: "#6366F1" }}
                  isAnimationActive={true}
                  animationDuration={900}
                  animationEasing="ease-out"
                />
                <Line
                  key="line-actual"
                  type="monotone"
                  dataKey="areaActual"
                  name="Actual"
                  stroke="#06B6D4"
                  strokeWidth={2.5}
                  dot={{ r: 4, fill: "#06B6D4", stroke: "#ffffff", strokeWidth: 1.5 }}
                  activeDot={{ r: 5.5, fill: "#06B6D4" }}
                  isAnimationActive={true}
                  animationDuration={950}
                  animationEasing="ease-out"
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: 0.14, ease: [0.22, 1, 0.36, 1] }}
            className="flex items-center gap-5 mt-3 text-xs text-gray-500"
          >
            <div className="flex items-center gap-2">
              <svg width="24" height="8"><line x1="0" y1="4" x2="24" y2="4" stroke="#6366F1" strokeWidth="2" strokeDasharray="5 3" /></svg>
              <span>Setting</span>
            </div>
            <div className="flex items-center gap-2">
              <svg width="24" height="8"><line x1="0" y1="4" x2="24" y2="4" stroke="#06B6D4" strokeWidth="2.5" /></svg>
              <span>Actual</span>
            </div>
          </motion.div>
        </motion.div>

        {/* ── Setting vs Actual Proportion ────────────────────────────────── */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.06, ease: [0.22, 1, 0.36, 1] }}
        >
          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">
            Setting vs Actual Proportion (%)
          </p>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                key={`bars-${module}`}
                data={animatedBellData}
                margin={{ top: 8, right: 12, left: -20, bottom: 0 }}
                barSize={18}
                barGap={4}
                barCategoryGap="28%"
              >
                <CartesianGrid key="grid" strokeDasharray="3 3" vertical={false} stroke="#F3F4F6" />
                <XAxis
                  key="xaxis"
                  dataKey="grade"
                  tickLine={false}
                  axisLine={false}
                  tick={({ x, y, payload }) => {
                    const cg = gradeMap[payload.value];
                    return (
                      <g transform={`translate(${x},${y})`}>
                        <text x={0} y={0} dy={14} textAnchor="middle" fontSize={12} fontWeight={700} fill={cg?.color ?? "#6B7280"}>
                          {payload.value}
                        </text>
                      </g>
                    );
                  }}
                />
                <YAxis key="yaxis" tickLine={false} axisLine={false} tick={{ fontSize: 10, fill: "#9CA3AF" }} tickFormatter={v => `${v}%`} />
                <Tooltip key="tooltip" formatter={(v: number) => `${v}%`} />
                <Bar
                  key="bar-target"
                  dataKey="barTarget"
                  name="Setting"
                  radius={[4, 4, 0, 0]}
                  fill="#C7D2FE"
                  cursor="pointer"
                  onClick={(d: { grade?: string }) => {
                    if (d?.grade) {
                      setGradePopupSearch("");
                      setSelectedGradePopup(d.grade);
                    }
                  }}
                  isAnimationActive={true}
                  animationDuration={850}
                  animationEasing="ease-out"
                />
                <Bar
                  key="bar-actual"
                  dataKey="barActual"
                  name="Actual"
                  radius={[4, 4, 0, 0]}
                  cursor="pointer"
                  onClick={(d: { grade?: string }) => {
                    if (d?.grade) {
                      setGradePopupSearch("");
                      setSelectedGradePopup(d.grade);
                    }
                  }}
                  isAnimationActive={true}
                  animationDuration={950}
                  animationEasing="ease-out"
                >
                  {bellData.map((d, i) => (
                    <Cell key={`ad-bar-cell-${i}`} fill={d.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="flex gap-2 mt-3 flex-wrap">
            {actualCounts.map((cg, idx) => (
              <motion.div
                key={cg.grade}
                onClick={() => {
                  setGradePopupSearch("");
                  setSelectedGradePopup(cg.grade);
                }}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                whileHover={{ y: -1.5 }}
                transition={{ duration: 0.35, delay: 0.16 + idx * 0.05, ease: [0.22, 1, 0.36, 1] }}
                title={`Klik untuk melihat daftar karyawan Grade ${cg.grade}`}
                className="flex items-center gap-1.5 text-xs bg-gray-50 rounded-lg px-2.5 py-1.5 border border-gray-100 transition-shadow hover:shadow-xs hover:border-gray-300 cursor-pointer"
              >
                <span className="font-bold" style={{ color: cg.color }}>{cg.grade}</span>
                <span className="text-gray-400">{cg.actual} emp</span>
                <span className={`font-semibold ${cg.actualPct > cg.target ? "text-orange-500" : cg.actualPct < cg.target ? "text-blue-500" : "text-emerald-500"}`}>
                  {cg.actualPct}%<span className="text-gray-300 font-normal">/{cg.target}%</span>
                </span>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
      )}

      {/* Popup Detail Score / Grade Distribution (Setting vs Actual Proportion) */}
      {selectedGradePopup && (() => {
        const cgMeta = gradeMap[selectedGradePopup];
        const q = gradePopupSearch.trim().toLowerCase();
        const matchingEmployees = evaluatedEmployees
          .filter((e) => e.grade === selectedGradePopup)
          .filter((e) => {
            if (!q) return true;
            return (
              e.fullName.toLowerCase().includes(q) ||
              e.id.toLowerCase().includes(q) ||
              String(e.regNo ?? "").toLowerCase().includes(q) ||
              e.companyUnit.toLowerCase().includes(q) ||
              e.division.toLowerCase().includes(q) ||
              e.department.toLowerCase().includes(q)
            );
          })
          .sort((a, b) => b.totalScore - a.totalScore || a.fullName.localeCompare(b.fullName));

        return (
          <div
            className="fixed inset-0 z-[90] flex items-center justify-center bg-black/50 backdrop-blur-xs p-4"
            onClick={() => setSelectedGradePopup(null)}
          >
            <div
              className="bg-white rounded-2xl shadow-2xl border border-gray-100 w-full max-w-4xl max-h-[88vh] flex flex-col overflow-hidden"
              onClick={(ev) => ev.stopPropagation()}
            >
              <div className="px-6 py-4 bg-gradient-to-r from-[#1A284F] to-[#263B70] text-white flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span
                    className="inline-flex h-9 min-w-[36px] items-center justify-center rounded-xl px-2.5 text-sm font-black text-white shadow-sm"
                    style={{ backgroundColor: cgMeta?.color ?? "#10B981" }}
                  >
                    {selectedGradePopup}
                  </span>
                  <div>
                    <h3 className="text-base font-bold">
                      Detail Karyawan Grade Aktual {selectedGradePopup}{module !== "All Modules" ? ` — ${module}` : ""}
                    </h3>
                    <p className="text-xs text-blue-100 mt-0.5">
                      Menampilkan <strong>{matchingEmployees.length}</strong> karyawan dalam cakupan akses Anda (Target Setting: {cgMeta?.target ?? 0}%)
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedGradePopup(null)}
                  className="w-8 h-8 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center text-white transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="px-6 py-3 bg-slate-50 border-b border-gray-200 flex items-center justify-between gap-3 flex-wrap">
                <div className="flex items-center gap-1.5 flex-wrap">
                  {GRADE_ORDER.map((g) => {
                    const cnt = evaluatedEmployees.filter((e) => e.grade === g).length;
                    const gColor = gradeMap[g]?.color ?? "#1A284F";
                    const isAct = selectedGradePopup === g;
                    return (
                      <button
                        key={g}
                        type="button"
                        onClick={() => setSelectedGradePopup(g)}
                        className={`px-3 py-1 rounded-full text-xs font-bold border transition-colors cursor-pointer ${
                          isAct
                            ? "text-white shadow-2xs"
                            : "bg-white text-gray-700 border-gray-200 hover:bg-gray-100"
                        }`}
                        style={isAct ? { backgroundColor: gColor, borderColor: gColor } : undefined}
                      >
                        {g} ({cnt})
                      </button>
                    );
                  })}
                </div>
                <div className="relative w-64">
                  <Search className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={gradePopupSearch}
                    onChange={(ev) => setGradePopupSearch(ev.target.value)}
                    placeholder="Cari nama, ID, unit, divisi..."
                    className="w-full pl-8 pr-3 py-1.5 text-xs bg-white border border-gray-200 rounded-lg focus:outline-none focus:border-[#1A284F]"
                  />
                </div>
              </div>

              <div className="flex-1 overflow-y-auto">
                {matchingEmployees.length === 0 ? (
                  <div className="py-12 text-center text-xs text-gray-400">
                    Belum ada karyawan dengan Grade Aktual {selectedGradePopup} pada cakupan filter saat ini.
                  </div>
                ) : (
                  <table className="w-full text-xs text-left border-collapse">
                    <thead className="bg-gray-50 sticky top-0 z-10 border-b border-gray-200 text-gray-600 font-bold uppercase tracking-wider">
                      <tr>
                        <th className="px-4 py-2.5 text-center w-12">No</th>
                        <th className="px-3 py-2.5">ID / Reg No</th>
                        <th className="px-4 py-2.5">Nama Karyawan</th>
                        <th className="px-3 py-2.5">Unit Usaha</th>
                        <th className="px-3 py-2.5">Divisi / Departemen</th>
                        <th className="px-3 py-2.5 text-center">Score Aktual</th>
                        <th className="px-3 py-2.5 text-center">Grade Aktual</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {matchingEmployees.map((emp, idx) => (
                        <tr key={`${emp.id}-${idx}`} className="hover:bg-sky-50/40">
                          <td className="px-4 py-2.5 text-center text-gray-500 font-semibold tabular-nums">{idx + 1}</td>
                          <td className="px-3 py-2.5 font-mono font-semibold text-[#1A284F] whitespace-nowrap">
                            {emp.id}
                            {emp.regNo && emp.regNo !== emp.id ? (
                              <span className="block text-[10px] text-gray-400 font-normal">Reg: {emp.regNo}</span>
                            ) : null}
                          </td>
                          <td className="px-4 py-2.5">
                            <p className="font-semibold text-gray-900">{emp.fullName}</p>
                            <p className="text-[11px] text-gray-400">{emp.position}</p>
                          </td>
                          <td className="px-3 py-2.5 text-gray-700 whitespace-nowrap">{emp.companyUnit}</td>
                          <td className="px-3 py-2.5 text-gray-600">
                            <p className="font-medium text-gray-700">{emp.division}</p>
                            <p className="text-[11px] text-gray-400">{emp.department}</p>
                          </td>
                          <td className="px-3 py-2.5 text-center font-extrabold text-[#1A284F] tabular-nums">
                            {emp.totalScore.toFixed(1)}
                          </td>
                          <td className="px-3 py-2.5 text-center">
                            <span
                              className="inline-flex px-2.5 py-0.5 rounded-md text-[11px] font-black text-white"
                              style={{ backgroundColor: cgMeta?.color ?? "#10B981" }}
                            >
                              {emp.grade}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
}

// ── Helpers ────────────────────────────────────────────────────────────────────


const filterOptions = {
  get companyUnit(): string[] {
    return ["All Units", ...getMasterCompanyLocations().map((l) => l.company)];
  },
  module: ["All Modules", "KPI (Setting)", "SMART Goals (Setting)", "Appraisal Form", "KPI (Tracking)", "SMART Goals (Tracking)", "Project OJS", "Managerial Skill", "Management Interview", "Inter-Department Feedback"],
  year: ["2026"],
  month: ["All Months", "January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"],
};

function FilterSelect({ label, options, value, onChange, highlight }: { label: string; options: string[]; value: string; onChange: (v: string) => void; highlight?: boolean }) {
  return (
    <div className="flex flex-col gap-0.5 min-w-0">
      <label className={`text-[10px] font-semibold uppercase tracking-wider truncate ${highlight ? "text-[#1A284F]" : "text-gray-400"}`}>{label}</label>
      <div className="relative">
        <select value={value} onChange={e => onChange(e.target.value)}
          className={`w-full h-8 appearance-none bg-white border rounded-lg px-2.5 pr-7 text-xs font-medium focus:outline-none focus:ring-2 cursor-pointer transition-colors ${
            highlight && value !== options[0]
              ? "border-[#1A284F]/40 text-[#1A284F] ring-[#1A284F]/20 bg-[#1A284F]/5"
              : "border-gray-200 text-gray-800 focus:ring-[#1A284F]/20 focus:border-[#1A284F]/40 hover:border-gray-300"
          }`}>
          {options.map(opt => <option key={opt} value={opt}>{opt}</option>)}
        </select>
        <ChevronDown className={`pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 w-3 h-3 ${highlight && value !== options[0] ? "text-[#1A284F]" : "text-gray-400"}`} />
      </div>
    </div>
  );
}

// ── Main Component ─────────────────────────────────────────────────────────────
export function AnalyticsDashboard({ lockedUnits }: { lockedUnits?: string[] } = {}) {
  const { t } = useLanguage();
  const { lockedUnits: authLockedUnits } = useAuthStore();
  const location = useLocation();
  const navigate = useNavigate();
  const params = useParams<{ tab?: string }>();
  const [tick, setTick] = useState(0);
  const scopeUser = getActiveUserForScope();
  const isGlobalViewer = isAdminOrHrIcfRole(scopeUser.role) || scopeUser.role === "BOD";
  const isCheckerRole = !isGlobalViewer && Boolean(scopeUser.isHrUnitChecker || scopeUser.role === "HR Unit");

  const portalPrefix = useMemo(() => {
    const m = location.pathname.match(/^\/(hr|bod|supervisor|employee)(?=\/|$)/);
    return m ? `/${m[1]}` : "/hr";
  }, [location.pathname]);

  const canViewAppraisalTab = useMemo(() => {
    const r = scopeUser.role || "Employee";
    return (
      isMenuVisibleInMenuManagement("analytics") &&
      isMenuVisibleInMenuManagement("analytics_appraisal") &&
      (hasRolePermission(r, "analytics_appraisal", "view") ||
        hasRolePermission(r, "analytics", "view") ||
        Boolean(scopeUser.isHrUnitChecker))
    );
  }, [scopeUser.role, scopeUser.isHrUnitChecker, tick]);

  const canViewExecutiveTab = useMemo(() => {
    const r = scopeUser.role || "Employee";
    return (
      isMenuVisibleInMenuManagement("analytics") &&
      isMenuVisibleInMenuManagement("analytics_executive_summary") &&
      hasRolePermission(r, "analytics_executive_summary", "view")
    );
  }, [scopeUser.role, tick]);

  const wantsExecByUrl =
    params.tab === "executive-summary" || /\/executive-summary\/?$/i.test(location.pathname);
  const activeAnalyticsTab: "appraisal" | "executive" =
    wantsExecByUrl && canViewExecutiveTab
      ? "executive"
      : !canViewAppraisalTab && canViewExecutiveTab
      ? "executive"
      : "appraisal";

  useEffect(() => {
    if (wantsExecByUrl && !canViewExecutiveTab) {
      const fallbackPath =
        portalPrefix === "/hr" || portalPrefix === "/bod"
          ? portalPrefix
          : `${portalPrefix}/analytics`;
      navigate(fallbackPath, { replace: true });
    }
  }, [wantsExecByUrl, canViewExecutiveTab, portalPrefix, navigate]);

  const switchAnalyticsTab = (target: "appraisal" | "executive") => {
    if (target === "executive") {
      navigate(`${portalPrefix}/analytics/executive-summary`);
    } else {
      navigate(
        portalPrefix === "/hr" || portalPrefix === "/bod"
          ? portalPrefix
          : `${portalPrefix}/analytics`,
      );
    }
  };

  const checkerAllowedUnits = useMemo(
    () => (isCheckerRole ? getEffectiveCheckerUnits(scopeUser) : []),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [isCheckerRole, scopeUser.employeeId, scopeUser.company, (scopeUser.checkerUnits ?? []).join(","), (scopeUser.managedUnits ?? []).join(","), tick],
  );
  const isModuleScopedRole = scopeUser.role === "Supervisor";
  const globalLockedUnits = isGlobalViewer ? (lockedUnits ?? authLockedUnits) : undefined;

  const allManagedActiveUsers = useMemo(() => {
    const rawUsers = loadManagedUsers();
    const all = rawUsers.filter((u) => u.status === "Active" && !isExcludedFromAppraisalCalibration(u));
    if (isGlobalViewer) {
      return globalLockedUnits ? all.filter((u) => globalLockedUnits.includes(u.company)) : all;
    }
    const authorizedList = getAuthorizedSubordinates(scopeUser, rawUsers);
    const authorizedUnitRefs = new Set(
      authorizedList.map(
        (u) => `${canonicalizeCompanyUnitName(u.company).toLowerCase()}::${String(u.regNo || u.employeeId || u.id).trim().toLowerCase()}`,
      ),
    );
    const isAuthorizedUser = (u: (typeof all)[number]) =>
      authorizedUnitRefs.has(
        `${canonicalizeCompanyUnitName(u.company).toLowerCase()}::${String(u.regNo || u.employeeId || u.id).trim().toLowerCase()}`,
      );
    if (isCheckerRole) {
      // Checker: melihat seluruh karyawan di Company Unit yang di-allow pada konfigurasi Checker (Lintas Unit Usaha) + bawahan approver bila ada
      return all.filter(
        (u) =>
          canCheckerHandleCompanyUnit(scopeUser, u.company) ||
          isAuthorizedUser(u),
      );
    }
    return all.filter(isAuthorizedUser);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    isGlobalViewer,
    isCheckerRole,
    checkerAllowedUnits.join(","),
    (scopeUser.divisionRoleScopes ?? []).join(","),
    (scopeUser.managedUnits ?? []).join(","),
    (scopeUser.managedDivisions ?? []).join(","),
    (scopeUser.managedDepartments ?? []).join(","),
    (scopeUser.managedBagians ?? []).join(","),
    globalLockedUnits,
    scopeUser.id,
    scopeUser.employeeId,
    scopeUser.role,
    tick,
  ]);

  const moduleOptions = useMemo(() => {
    if (!isModuleScopedRole) return filterOptions.module;
    const allowed = resolveAllowedModulesForScope(scopeUser);
    const map: Record<string, string[]> = {
      "KPI (Setting/Measurement)": ["KPI (Setting)", "KPI (Tracking)"],
      "SMART Goals (Setting/Measurement)": ["SMART Goals (Setting)", "SMART Goals (Tracking)"],
      "Appraisals Form": ["Appraisal Form"],
      "Project Outside Job Scope": ["Project OJS"],
      "Managerial Skill": ["Managerial Skill"],
      "Management Interview": ["Management Interview"],
      "Inter-Departement Feedback": ["Inter-Department Feedback"],
    };
    const opts = new Set(allowed.flatMap((m) => map[m] ?? []));
    return ["All Modules", ...filterOptions.module.filter((m) => opts.has(m))];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isModuleScopedRole, scopeUser.employeeId, scopeUser.groupings]);

  const companyUnitOptions = useMemo(() => {
    if (isGlobalViewer) {
      if (!globalLockedUnits || globalLockedUnits.length === 0) {
        return filterOptions.companyUnit;
      }
      if (globalLockedUnits.length === 1) {
        return [globalLockedUnits[0]];
      }
      return ["All Units", ...globalLockedUnits];
    }
    if (isCheckerRole && checkerAllowedUnits.length > 0) {
      const orderedChecker = [
        ...filterOptions.companyUnit.slice(1).filter((u) => checkerAllowedUnits.some((cu) => isSameCompanyUnit(u, cu))),
        ...checkerAllowedUnits.filter((cu) => !filterOptions.companyUnit.some((u) => isSameCompanyUnit(u, cu))),
      ];
      if (orderedChecker.length === 1) return [orderedChecker[0]];
      if (orderedChecker.length > 1) return ["All Units", ...orderedChecker];
    }
    const unitSet = new Set(
      [
        ...allManagedActiveUsers.map((u) => canonicalizeCompanyUnitName(u.company)),
        ...(scopeUser.managedUnits ?? []).map((u) => canonicalizeCompanyUnitName(u)),
      ].filter(Boolean),
    );
    const orderedUnits = [
      ...filterOptions.companyUnit.slice(1).filter((u) => unitSet.has(u)),
      ...Array.from(unitSet).filter((u) => !filterOptions.companyUnit.includes(u)),
    ];
    if (orderedUnits.length === 0) {
      return [scopeUser.company || "All Units"];
    }
    if (orderedUnits.length === 1) {
      return [orderedUnits[0]];
    }
    return ["All Units", ...orderedUnits];
  }, [
    isGlobalViewer,
    isCheckerRole,
    checkerAllowedUnits,
    globalLockedUnits,
    allManagedActiveUsers,
    scopeUser.company,
    (scopeUser.managedUnits ?? []).join(","),
  ]);

  const defaultCompanyUnit = companyUnitOptions.length === 1 ? companyUnitOptions[0] : "All Units";

  const [expandedCard, setExpandedCard] = useState<"timeline" | "multi" | "approval" | null>(null);
  const toggleCard = (id: "timeline" | "multi" | "approval") => setExpandedCard((cur) => (cur === id ? null : id));
  const cardSpan = (id: "timeline" | "multi" | "approval") => (expandedCard === id ? "xl:col-span-3 xl:order-first" : "");
  const [companyUnit, setCompanyUnit] = useState(() => defaultCompanyUnit);
  const [division, setDivision] = useState("All Divisions");
  const [department, setDepartment] = useState("All Departments");
  const [module, setModule] = useState("All Modules");
  const [year, setYear] = useState("2026");
  const [month, setMonth] = useState("All Months");
  const [analyticsCardPopup, setAnalyticsCardPopup] = useState<"ALL" | ModuleUserStatus | null>(null);
  const [analyticsCardSearch, setAnalyticsCardSearch] = useState("");

  useEffect(() => {
    const onRefresh = () => setTick((v) => v + 1);
    window.addEventListener("pa-auth-updated", onRefresh);
    window.addEventListener("pa-employees-imported", onRefresh);
    window.addEventListener("appraisal-updated", onRefresh);
    window.addEventListener("pa-db-hydrated", onRefresh);
    window.addEventListener("pa-module-activation-updated", onRefresh);
    window.addEventListener("feedback-activation-changed", onRefresh);
    window.addEventListener(SCORE_WEIGHT_EVENT, onRefresh);
    window.addEventListener(ACCESS_UPDATED_EVENT, onRefresh);
    window.addEventListener(MENU_UPDATED_EVENT, onRefresh);
    window.addEventListener("storage", onRefresh);
    return () => {
      window.removeEventListener("pa-auth-updated", onRefresh);
      window.removeEventListener("pa-employees-imported", onRefresh);
      window.removeEventListener("appraisal-updated", onRefresh);
      window.removeEventListener("pa-db-hydrated", onRefresh);
      window.removeEventListener("pa-module-activation-updated", onRefresh);
      window.removeEventListener("feedback-activation-changed", onRefresh);
      window.removeEventListener(SCORE_WEIGHT_EVENT, onRefresh);
      window.removeEventListener(ACCESS_UPDATED_EVENT, onRefresh);
      window.removeEventListener(MENU_UPDATED_EVENT, onRefresh);
      window.removeEventListener("storage", onRefresh);
    };
  }, []);

  // Calibration targets (same source as /hr/summary)
  const [calibrationTargets, setCalibrationTargets] = useState<CalibrationTarget[]>(
    () => readCalibrationTargets("All Units")
  );
  useEffect(() => { setCalibrationTargets(readCalibrationTargets(companyUnit)); }, [companyUnit, tick]);

  // Employees filtered by company unit (for the grade distribution charts)
  const liveEmployees = useMemo(() => getLiveTransactionalEmployees(), [tick]);

  const divisionOptions = useMemo(() => {
    const exclusiveDivSet =
      scopeUser.role === "Division" && (scopeUser.divisionRoleScopes ?? []).length > 0
        ? new Set((scopeUser.divisionRoleScopes ?? []).map((d) => d.trim().toLowerCase()).filter(Boolean))
        : null;
    const pool = companyUnit === "All Units"
      ? allManagedActiveUsers
      : allManagedActiveUsers.filter((u) => u.company === companyUnit);
    const rawDivs = pool
      .filter((u) => {
        if (!exclusiveDivSet) return true;
        if (isSameCompanyUnit(u.company, scopeUser.company)) {
          return exclusiveDivSet.has((u.division || "").trim().toLowerCase());
        }
        return true;
      })
      .map((u) => (u.division || "").trim())
      .filter(Boolean);
    const divs = Array.from(
      new Set(
        exclusiveDivSet && (companyUnit === "All Units" || isSameCompanyUnit(companyUnit, scopeUser.company))
          ? [...(scopeUser.divisionRoleScopes ?? []).map((d) => d.trim()).filter(Boolean), ...rawDivs]
          : rawDivs,
      ),
    ).sort();
    if (!isGlobalViewer && !isCheckerRole && !exclusiveDivSet && divs.length === 1) return [divs[0]];
    return ["All Divisions", ...divs];
  }, [
    allManagedActiveUsers,
    companyUnit,
    isGlobalViewer,
    isCheckerRole,
    scopeUser.role,
    scopeUser.company,
    (scopeUser.divisionRoleScopes ?? []).join(","),
  ]);

  const departmentOptions = useMemo(() => {
    const pool = allManagedActiveUsers.filter(
      (u) =>
        (companyUnit === "All Units" || u.company === companyUnit) &&
        (division === "All Divisions" || u.division === division),
    );
    const depts = Array.from(new Set(pool.map((u) => (u.department || "").trim()).filter(Boolean))).sort();
    if (!isGlobalViewer && !isCheckerRole && depts.length === 1) return [depts[0]];
    return ["All Departments", ...depts];
  }, [allManagedActiveUsers, companyUnit, division, isGlobalViewer, isCheckerRole]);

  useEffect(() => {
    if (!companyUnitOptions.includes(companyUnit)) {
      setCompanyUnit(defaultCompanyUnit);
    }
  }, [companyUnitOptions, companyUnit, defaultCompanyUnit]);

  useEffect(() => {
    if (!divisionOptions.includes(division)) {
      setDivision(divisionOptions[0] ?? "All Divisions");
    }
  }, [divisionOptions, division]);

  useEffect(() => {
    if (!departmentOptions.includes(department)) {
      setDepartment(departmentOptions[0] ?? "All Departments");
    }
  }, [departmentOptions, department]);

  const filteredEmployees = useMemo(
    () => {
      const allowedUnitRefs = new Set(
        allManagedActiveUsers.map(
          (u) => `${canonicalizeCompanyUnitName(u.company).toLowerCase()}::${String(u.regNo || u.employeeId || u.id).trim().toLowerCase()}`,
        ),
      );
      const allowedEmpIds = new Set(allManagedActiveUsers.map((u) => u.employeeId.toLowerCase()));
      const unitEmployees = isGlobalViewer
        ? (globalLockedUnits ? liveEmployees.filter((e) => globalLockedUnits.includes(e.companyUnit)) : liveEmployees)
        : liveEmployees.filter((e) => {
            const refKey = `${canonicalizeCompanyUnitName(e.companyUnit).toLowerCase()}::${String(e.regNo || e.id || e.userId).trim().toLowerCase()}`;
            return allowedUnitRefs.has(refKey) || (!e.regNo && allowedEmpIds.has(e.id.toLowerCase()));
          });
      return unitEmployees.filter(
        (e) =>
          (companyUnit === "All Units" || isSameCompanyUnit(e.companyUnit, companyUnit)) &&
          (isCheckerRole || division === "All Divisions" || e.division === division) &&
          (isCheckerRole || department === "All Departments" || e.department === department),
      );
    },
    [companyUnit, division, department, isCheckerRole, isGlobalViewer, globalLockedUnits, allManagedActiveUsers, liveEmployees],
  );

  const scopedUsers = useMemo(() => {
    return allManagedActiveUsers.filter(
      (u) =>
        (companyUnit === "All Units" || isSameCompanyUnit(u.company, companyUnit)) &&
        (isCheckerRole || division === "All Divisions" || u.division === division) &&
        (isCheckerRole || department === "All Departments" || u.department === department),
    );
  }, [allManagedActiveUsers, companyUnit, division, department, isCheckerRole]);

  const workflows = useMemo(
    () => loadWorkflowRecords().filter((w) => matchesMonthFilter(w.submittedDate, month)),
    [month, tick],
  );

  // Live timeline rows built directly from /hr/modules (Module Activation)
  const { rows: liveTimelineRows, todayMonthSlot, todayLabel } = useMemo(
    () => buildLiveTimelineRowsFromActivation(year),
    [year, tick],
  );

  const activeTimelineInfo = useMemo(() => {
    if (module === "All Modules") return null;
    const idx = liveTimelineRows.findIndex((r) => r.filterModuleLabel === module);
    if (idx < 0) return null;
    return { rowIndex: idx, phase: liveTimelineRows[idx].status };
  }, [module, liveTimelineRows]);

  // Stats computed 100% from imported employees and live workflow transactions
  const stats = useMemo(() => {
    type UserInProgressModEntry = {
      modLabel: string;
      approvalStatus: string;
      detailNote: string;
    };
    type AnalyticsUserRow = {
      user: ManagedUser;
      status: ModuleUserStatus;
      inProgressModules: UserInProgressModEntry[];
      summaryNote: string;
    };

    if (module !== "All Modules") {
      const { total, completed, inProgress, pending, items } = computeModuleStatsForUsers(scopedUsers, workflows, module, year);
      const rows: AnalyticsUserRow[] = items.map((it) => ({
        user: it.user,
        status: it.status,
        inProgressModules:
          it.status === "In Progress"
            ? [{ modLabel: it.moduleLabel, approvalStatus: it.approvalStatusLabel, detailNote: it.detailNote }]
            : [],
        summaryNote: it.detailNote,
      }));
      return {
        total,
        completed,
        inProgress,
        pending,
        rate: total > 0 ? ((completed / total) * 100).toFixed(1) : "0.0",
        rows,
      };
    }

    const total = scopedUsers.length;
    let completed = 0;
    let inProgress = 0;
    let pending = 0;
    const rows: AnalyticsUserRow[] = [];

    const perModMap = new Map<string, Map<string, ModuleUserCompletionItem>>();
    for (const modKey of ALL_MODULES) {
      const res = computeModuleStatsForUsers(scopedUsers, workflows, modKey, year);
      const byUserId = new Map<string, ModuleUserCompletionItem>();
      for (const it of res.items) {
        byUserId.set(it.user.id, it);
      }
      perModMap.set(modKey, byUserId);
    }

    let projectByEmpAll: Record<string, { rows?: unknown[] }> = {};
    try {
      projectByEmpAll = JSON.parse(safeGetLocalRaw("pa_project_icf_by_emp_v1") ?? "{}");
    } catch {
      projectByEmpAll = {};
    }
    const wfByEmp = getWorkflowsByNormEmpMap(workflows);

    for (const u of scopedUsers) {
      const normId = normalizeEmployeeId(u.employeeId);
      const allowed = resolveUserAllowedModules(u);
      const userRecs = (wfByEmp.get(normId) ?? []).filter((w) => w.year === year);
      const evalKpi = evaluateEmployeeKPITracking(u.employeeId);
      const prj = projectByEmpAll[normId] ?? projectByEmpAll[u.employeeId];
      const hasPrjRows = Boolean(prj && Array.isArray(prj.rows) && prj.rows.length > 0);

      const isTwoStepDone = (modName: string) => {
        const rec = userRecs.find((r) => r.module === modName && r.phase === "measurement");
        if (!rec) return false;
        const a2 = rec.decisions.approver2?.status ?? "";
        const a1 = rec.decisions.approver1?.status ?? "";
        return (
          a2 === "Approved" ||
          a2 === "Validated" ||
          a2.startsWith("Assessed") ||
          (!u.regNoAp2 && (a1 === "Approved" || a1.startsWith("Assessed")))
        );
      };
      const wfKpiMeas = userRecs.find((r) => r.module === "KPI" && r.phase === "measurement");
      const kpiDone = Boolean(
        evalKpi.isFullYearMonthsComplete &&
          wfKpiMeas &&
          (wfKpiMeas.decisions.validator?.status === "Validated" ||
            wfKpiMeas.decisions.approver2?.status === "Validated"),
      );
      const wfSgMeas = userRecs.find((r) => r.module === "SMART Goals" && r.phase === "measurement");
      const sgDone = Boolean(
        wfSgMeas &&
          (wfSgMeas.decisions.validator?.status === "Validated" ||
            wfSgMeas.decisions.approver2?.status === "Validated"),
      );

      const allRequiredDone =
        (!allowed.includes("KPI (Setting/Measurement)") || kpiDone) &&
        (!allowed.includes("SMART Goals (Setting/Measurement)") || sgDone) &&
        (!allowed.includes("Appraisals Form") || isTwoStepDone("Appraisal Form")) &&
        (!allowed.includes("Project Outside Job Scope") || isTwoStepDone("Project")) &&
        (!allowed.includes("Managerial Skill") || isTwoStepDone("Managerial Skill"));

      const inProgMods: UserInProgressModEntry[] = [];
      const completedModNames: string[] = [];
      for (const modKey of ALL_MODULES) {
        const entry = perModMap.get(modKey)?.get(u.id);
        if (!entry) continue;
        if (entry.status === "In Progress") {
          inProgMods.push({
            modLabel: modKey,
            approvalStatus: entry.approvalStatusLabel,
            detailNote: entry.detailNote,
          });
        } else if (entry.status === "Completed") {
          completedModNames.push(MODULE_SHORT[modKey] ?? modKey);
        }
      }

      if (allRequiredDone) {
        completed++;
        rows.push({
          user: u,
          status: "Completed",
          inProgressModules: [],
          summaryNote: `Seluruh modul wajib selesai (${completedModNames.length} modul)`,
        });
      } else if (userRecs.length > 0 || evalKpi.hasAnyTrackingData || hasPrjRows || inProgMods.length > 0) {
        inProgress++;
        rows.push({
          user: u,
          status: "In Progress",
          inProgressModules: inProgMods,
          summaryNote:
            inProgMods.length > 0
              ? `${inProgMods.length} modul sedang berjalan${completedModNames.length > 0 ? ` · ${completedModNames.length} modul selesai` : ""}`
              : `${completedModNames.length} modul selesai, menunggu modul wajib lainnya`,
        });
      } else {
        pending++;
        rows.push({
          user: u,
          status: "Not Started",
          inProgressModules: [],
          summaryNote: "Belum ada modul yang dimulai",
        });
      }
    }

    return {
      total,
      completed,
      inProgress,
      pending,
      rate: total > 0 ? ((completed / total) * 100).toFixed(1) : "0.0",
      rows,
    };
  }, [module, scopedUsers, workflows, year]);

  const hasActiveFilters =
    companyUnit !== defaultCompanyUnit ||
    (!isCheckerRole && division !== (divisionOptions[0] ?? "All Divisions")) ||
    (!isCheckerRole && department !== (departmentOptions[0] ?? "All Departments")) ||
    module !== "All Modules" ||
    year !== "2026" ||
    month !== "All Months";

  const refreshMotionKey = `${companyUnit}|${division}|${department}|${module}|${year}|${month}|${tick}`;

  return (
    <div className="w-full flex flex-col gap-5">

      {/* ── Header ─────────────────────────────────────────────────────────── */}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 mb-0.5">
            {activeAnalyticsTab === "executive" ? "Executive Summary" : t("Appraisal Analytics")}
          </h2>
          <p className="text-sm text-gray-500">
            {activeAnalyticsTab === "executive"
              ? "Infografis pencapaian strategis KPI Business RSUP Group"
              : t("Track completion status and download final appraisal scores")}
          </p>
        </div>

        {/* 2-Tab Switcher: Appraisal Analytics | Executive Summary */}
        {canViewExecutiveTab && (
          <div className="flex items-center gap-1 rounded-xl bg-slate-100 p-1 border border-slate-200/80 shadow-2xs">
            {canViewAppraisalTab && (
              <button
                type="button"
                onClick={() => switchAnalyticsTab("appraisal")}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  activeAnalyticsTab === "appraisal"
                    ? "bg-[#1A284F] text-white shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <BarChart3 className="w-3.5 h-3.5" />
                Appraisal Analytics
              </button>
            )}
            <button
              type="button"
              onClick={() => switchAnalyticsTab("executive")}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                activeAnalyticsTab === "executive"
                  ? "bg-[#167267] text-white shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <TrendingUp className="w-3.5 h-3.5" />
              Executive Summary
            </button>
          </div>
        )}
      </div>

      {activeAnalyticsTab === "executive" ? (
        <ExecutiveSummaryInfographics lockedUnits={isGlobalViewer ? globalLockedUnits : (lockedUnits ?? authLockedUnits)} />
      ) : (
        <>
      {/* ── Slim Sticky Filter Bar ─────────────────────────────────────────── */}
      <div className="sticky top-0 z-20 bg-white/95 backdrop-blur-sm border border-gray-100 rounded-xl px-4 py-2.5 shadow-sm">
        <div
          className={
            isCheckerRole
              ? "grid gap-2.5 grid-cols-2 md:grid-cols-4 items-end"
              : "grid gap-2.5 grid-cols-2 md:grid-cols-3 xl:grid-cols-6 items-end"
          }
        >
          <FilterSelect
            label={t("Company Unit")}
            options={companyUnitOptions}
            value={companyUnit}
            onChange={(val) => {
              setCompanyUnit(val);
              setDivision("All Divisions");
              setDepartment("All Departments");
            }}
          />
          {!isCheckerRole && (
            <FilterSelect
              label="Division"
              options={divisionOptions}
              value={division}
              onChange={(val) => {
                setDivision(val);
                setDepartment("All Departments");
              }}
            />
          )}
          {!isCheckerRole && (
            <FilterSelect
              label="Department"
              options={departmentOptions}
              value={department}
              onChange={setDepartment}
            />
          )}
          <FilterSelect label={t("Module")}       options={moduleOptions}       value={module}       onChange={setModule} highlight />
          <FilterSelect label={t("Year")}         options={filterOptions.year}         value={year}         onChange={setYear} />
          <FilterSelect label={t("Month")}        options={filterOptions.month}        value={month}        onChange={setMonth} />
        </div>
        {(hasActiveFilters || (module !== "All Modules" && activeTimelineInfo)) && (
          <div className="flex items-center justify-between gap-3 mt-2 pt-2 border-t border-gray-100 flex-wrap">
            {module !== "All Modules" && activeTimelineInfo ? (
              <div className="flex items-center gap-2">
                <span className="text-[11px] text-gray-400">Module PA Status:</span>
                <span
                  className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-semibold"
                  style={{ background: PHASE_META[activeTimelineInfo.phase].bg, color: PHASE_META[activeTimelineInfo.phase].color }}
                >
                  <span className="w-1.5 h-1.5 rounded-full inline-block" style={{ background: PHASE_META[activeTimelineInfo.phase].dot }} />
                  {PHASE_META[activeTimelineInfo.phase].label}
                </span>
              </div>
            ) : <div />}
            {hasActiveFilters && (
              <button
                type="button"
                onClick={() => {
                  setCompanyUnit(defaultCompanyUnit);
                  setDivision("All Divisions");
                  setDepartment("All Departments");
                  setModule("All Modules");
                  setYear("2026");
                  setMonth("All Months");
                }}
                className="inline-flex items-center gap-1 text-[11px] font-medium text-rose-600 hover:text-rose-700"
              >
                <RotateCcw className="w-3 h-3" /> Reset filters
              </button>
            )}
          </div>
        )}
      </div>

      {/* ── Stat Cards (Urutan Pertama) ────────────────────────────────────── */}
      <div key={`stats-${refreshMotionKey}`} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
        <StatCard
          title={t("Total Employees")}
          value={String(stats.total)}
          subtitle="Active headcount in scope"
          icon={<Users className="w-5 h-5" />}
          gradient="from-[#EAEFF9] via-[#F6F8FD] to-white"
          border="border-[#DCE3F2]"
          accentHex="#1E3A6E"
          onClick={() => {
            setAnalyticsCardSearch("");
            setAnalyticsCardPopup("ALL");
          }}
        />
        <StatCard
          title={t("Completed Appraisals")}
          value={String(stats.completed)}
          subtitle="Verified & finalized"
          icon={<CheckCircle className="w-5 h-5" />}
          gradient="from-[#E6F4EE] via-[#F4FAF7] to-white"
          border="border-[#D3EBE1]"
          accentHex="#2D6A5B"
          onClick={() => {
            setAnalyticsCardSearch("");
            setAnalyticsCardPopup("Completed");
          }}
        />
        <StatCard
          title={t("In Progress")}
          value={String(stats.inProgress)}
          subtitle="Under review / approval"
          icon={<Clock className="w-5 h-5" />}
          gradient="from-[#FBECE5] via-[#FDF7F4] to-white"
          border="border-[#F2DCD2]"
          accentHex="#A85D43"
          onClick={() => {
            setAnalyticsCardSearch("");
            setAnalyticsCardPopup("In Progress");
          }}
        />
        <StatCard
          title={t("Not Started")}
          value={String(stats.pending)}
          subtitle="Pending submission"
          icon={<Clock className="w-5 h-5" />}
          gradient="from-[#ECEFF8] via-[#F7F8FC] to-white"
          border="border-[#DDE2F0]"
          accentHex="#142546"
          onClick={() => {
            setAnalyticsCardSearch("");
            setAnalyticsCardPopup("Not Started");
          }}
        />
        <StatCard
          title={t("Completion Rate")}
          value={`${stats.rate}%`}
          subtitle={`${stats.completed} of ${stats.total} completed`}
          icon={<TrendingUp className="w-5 h-5" />}
          gradient="from-[#E6F3F6] via-[#F4FAFB] to-white"
          border="border-[#CDE5EC]"
          accentHex="#0F627A"
          onClick={() => {
            setAnalyticsCardSearch("");
            setAnalyticsCardPopup("Completed");
          }}
        />
      </div>

      {/* Popup Detail Stat Card Appraisal Analytics (dengan kolom Modul In Progress & Status Approval) */}
      {analyticsCardPopup && (() => {
        const q = analyticsCardSearch.trim().toLowerCase();
        const filteredRows = stats.rows.filter((r) => {
          if (analyticsCardPopup !== "ALL" && r.status !== analyticsCardPopup) return false;
          if (!q) return true;
          return (
            r.user.name.toLowerCase().includes(q) ||
            r.user.employeeId.toLowerCase().includes(q) ||
            String(r.user.regNo ?? "").toLowerCase().includes(q) ||
            r.user.company.toLowerCase().includes(q) ||
            r.user.division.toLowerCase().includes(q) ||
            r.user.department.toLowerCase().includes(q) ||
            r.inProgressModules.some(
              (m) =>
                m.modLabel.toLowerCase().includes(q) ||
                (MODULE_SHORT[m.modLabel] ?? "").toLowerCase().includes(q) ||
                m.approvalStatus.toLowerCase().includes(q),
            )
          );
        });
        const statusTone: Record<ModuleUserStatus, string> = {
          Completed: "bg-emerald-50 text-emerald-700 border-emerald-200",
          "In Progress": "bg-amber-50 text-amber-700 border-amber-200",
          "Not Started": "bg-slate-100 text-slate-600 border-slate-200",
        };
        const showInProgressCol = analyticsCardPopup === "In Progress" || analyticsCardPopup === "ALL";
        return (
          <div
            className="fixed inset-0 z-[95] flex items-center justify-center bg-black/50 backdrop-blur-xs p-4"
            onClick={() => setAnalyticsCardPopup(null)}
          >
            <div
              className="bg-white rounded-2xl shadow-2xl border border-gray-100 w-full max-w-5xl max-h-[88vh] flex flex-col overflow-hidden"
              onClick={(ev) => ev.stopPropagation()}
            >
              <div className="px-6 py-4 bg-gradient-to-r from-[#1A284F] to-[#263B70] text-white flex items-center justify-between gap-3">
                <div>
                  <h3 className="text-base font-bold">
                    Detail Appraisal Analytics{module !== "All Modules" ? ` — ${MODULE_SHORT[module] ?? module}` : ""}
                  </h3>
                  <p className="text-xs text-blue-100 mt-0.5">
                    Total peserta aktif dalam cakupan akses: <strong>{stats.total}</strong> karyawan
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setAnalyticsCardPopup(null)}
                  className="w-8 h-8 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center text-white transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="px-6 py-3.5 bg-slate-50 border-b border-gray-200 flex items-center justify-between gap-3 flex-wrap">
                <div className="flex items-center gap-2 flex-wrap">
                  {([
                    { key: "ALL" as const, label: "Semua", count: stats.total, activeCls: "bg-[#1A284F] text-white border-[#1A284F]" },
                    { key: "Completed" as const, label: "Completed", count: stats.completed, activeCls: "bg-emerald-600 text-white border-emerald-600" },
                    { key: "In Progress" as const, label: "In Progress", count: stats.inProgress, activeCls: "bg-amber-500 text-white border-amber-500" },
                    { key: "Not Started" as const, label: "Not Started", count: stats.pending, activeCls: "bg-slate-600 text-white border-slate-600" },
                  ]).map((tab) => (
                    <button
                      key={tab.key}
                      type="button"
                      onClick={() => setAnalyticsCardPopup(tab.key)}
                      className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                        analyticsCardPopup === tab.key
                          ? tab.activeCls
                          : "bg-white text-gray-600 border-gray-200 hover:bg-gray-100"
                      }`}
                    >
                      {tab.label} ({tab.count})
                    </button>
                  ))}
                </div>
                <div className="relative w-64">
                  <Search className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={analyticsCardSearch}
                    onChange={(ev) => setAnalyticsCardSearch(ev.target.value)}
                    placeholder="Cari nama, ID, modul, approval..."
                    className="w-full pl-8 pr-3 py-1.5 text-xs bg-white border border-gray-200 rounded-lg focus:outline-none focus:border-[#1A284F]"
                  />
                </div>
              </div>

              <div className="flex-1 overflow-y-auto">
                {filteredRows.length === 0 ? (
                  <div className="py-12 text-center text-xs text-gray-400">
                    Tidak ada karyawan yang cocok dengan filter status / pencarian saat ini.
                  </div>
                ) : (
                  <table className="w-full text-xs text-left border-collapse">
                    <thead className="bg-gray-50 sticky top-0 z-10 border-b border-gray-200 text-gray-600 font-bold uppercase tracking-wider">
                      <tr>
                        <th className="px-4 py-2.5 text-center w-12">No</th>
                        <th className="px-3 py-2.5">ID / Reg No</th>
                        <th className="px-4 py-2.5">Nama Karyawan</th>
                        <th className="px-3 py-2.5">Unit Usaha</th>
                        <th className="px-3 py-2.5">Divisi / Departemen</th>
                        <th className="px-3 py-2.5 text-center">Status</th>
                        {showInProgressCol && (
                          <th className="px-4 py-2.5">Modul Sedang In Progress &amp; Status Approval</th>
                        )}
                        <th className="px-4 py-2.5">Ringkasan</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {filteredRows.map((row, idx) => (
                        <tr key={`${row.user.id}-${idx}`} className="hover:bg-sky-50/40 align-top">
                          <td className="px-4 py-2.5 text-center text-gray-500 font-semibold tabular-nums">{idx + 1}</td>
                          <td className="px-3 py-2.5 font-mono font-semibold text-[#1A284F] whitespace-nowrap">
                            {row.user.employeeId}
                            {row.user.regNo && row.user.regNo !== row.user.employeeId ? (
                              <span className="block text-[10px] text-gray-400 font-normal">Reg: {row.user.regNo}</span>
                            ) : null}
                          </td>
                          <td className="px-4 py-2.5">
                            <p className="font-semibold text-gray-900">{row.user.name}</p>
                            <p className="text-[11px] text-gray-400">{row.user.position}</p>
                          </td>
                          <td className="px-3 py-2.5 text-gray-700 whitespace-nowrap">{row.user.company}</td>
                          <td className="px-3 py-2.5 text-gray-600">
                            <p className="font-medium text-gray-700">{row.user.division}</p>
                            <p className="text-[11px] text-gray-400">{row.user.department}</p>
                          </td>
                          <td className="px-3 py-2.5 text-center whitespace-nowrap">
                            <span className={`inline-flex px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${statusTone[row.status]}`}>
                              {row.status}
                            </span>
                          </td>
                          {showInProgressCol && (
                            <td className="px-4 py-2.5 min-w-[260px]">
                              {row.inProgressModules.length > 0 ? (
                                <div className="flex flex-col gap-1.5">
                                  {row.inProgressModules.map((m) => (
                                    <div
                                      key={`${row.user.id}-${m.modLabel}`}
                                      className="flex flex-wrap items-center gap-1.5 rounded-lg bg-slate-50 border border-slate-200/80 px-2 py-1"
                                    >
                                      <span className="inline-flex items-center px-1.5 py-0.5 rounded bg-sky-100 text-[#1A284F] text-[10px] font-bold">
                                        {MODULE_SHORT[m.modLabel] ?? m.modLabel}
                                      </span>
                                      <span
                                        className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
                                          m.approvalStatus.startsWith("Revision")
                                            ? "bg-rose-50 text-rose-700 border-rose-200"
                                            : "bg-amber-50 text-amber-800 border-amber-200"
                                        }`}
                                      >
                                        {m.approvalStatus}
                                      </span>
                                    </div>
                                  ))}
                                </div>
                              ) : (
                                <span className="text-[11px] text-gray-400">—</span>
                              )}
                            </td>
                          )}
                          <td className="px-4 py-2.5 text-gray-600">{row.summaryNote}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </div>
          </div>
        );
      })()}

      {/* ── 2. One-Line Row: PA Cycle Timeline | Multi-Module & Division | Approval Tracking & Bottleneck ── */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5 items-stretch">
        {/* 2A. PA Cycle Timeline */}
        <motion.div layout transition={{ layout: { duration: 0.45, ease: [0.22, 1, 0.36, 1] } }} className={cardSpan("timeline")}>
        <div className="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm flex flex-col h-full pa-infographic-surface">
          <button
            type="button"
            onClick={() => toggleCard("timeline")}
            aria-expanded={expandedCard === "timeline"}
            className="w-full flex items-start gap-3 text-left pb-3.5 border-b border-gray-100 mb-4"
          >
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-violet-500 to-fuchsia-500 flex items-center justify-center text-white shadow-sm shadow-violet-200 shrink-0">
              <Clock className="w-4 h-4" />
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="font-bold text-gray-900 text-sm leading-snug">PA Cycle Timeline</h3>
              <p className="text-[11px] text-gray-500 mt-0.5 line-clamp-2">
                {module !== "All Modules" && activeTimelineInfo
                  ? `Showing: ${module} — ${PHASE_META[activeTimelineInfo.phase].label}`
                  : "Jadwal appraisal mengikuti SK Penilaian Kinerja yang sudah di tetapkan di masing-masing Unit Usaha."}
              </p>
            </div>
            <ExpandHint expanded={expandedCard === "timeline"} />
          </button>

          {(
            <div key={`tl-${refreshMotionKey}`} className="overflow-x-auto flex-1 flex flex-col justify-between pa-card-motion">
              <div className="min-w-[460px]">
                {/* Year band */}
                <div className="flex ml-28 mb-0">
                  <div className="text-center text-[9px] font-semibold text-gray-400 pb-0.5 border-b border-gray-200" style={{ flex: 12 }}>
                    {year}
                  </div>
                  <div className="text-center text-[9px] font-semibold pb-0.5 border-b border-[#1A284F]/30" style={{ flex: 2, color: "#1A284F99" }}>
                    {Number(year) + 1}
                  </div>
                </div>

                {/* Month headers */}
                <div className="flex mb-1 ml-28">
                  {MONTHS.map((m, i) => (
                    <div
                      key={i}
                      className={`flex-1 text-center text-[9px] font-semibold pb-1 ${
                        i === todayMonthSlot ? "text-[#1A284F] font-black" : i >= 12 ? "text-[#1A284F]/50" : "text-gray-400"
                      }`}
                    >
                      {m}
                    </div>
                  ))}
                </div>

                <div className="relative pt-5">
                  {/* Column shading */}
                  <div className="absolute inset-0 ml-28 flex pointer-events-none">
                    {MONTHS.map((_, i) => (
                      <div key={i} className={`flex-1 ${i % 2 === 0 ? "bg-gray-50/50" : ""} ${i === todayMonthSlot ? "bg-blue-50/50" : ""} ${i >= 12 ? "bg-indigo-50/20" : ""}`} />
                    ))}
                  </div>

                  {/* Today marker */}
                  <div
                    className="absolute top-0 bottom-0 pointer-events-none z-10"
                    style={{ left: `calc(7rem + (100% - 7rem) * ${((todayMonthSlot + 0.5) / TOTAL_MONTHS).toFixed(4)})` }}
                  >
                    <div className="absolute top-0 left-1/2 -translate-x-1/2 flex flex-col items-center">
                      <div className="bg-[#1A284F] text-white text-[8px] font-bold px-1.5 py-0.5 rounded-full whitespace-nowrap shadow-sm flex items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-amber-400 inline-block animate-pulse" />
                        {todayLabel}
                      </div>
                    </div>
                    <div className="absolute top-4 bottom-0 left-1/2 -translate-x-1/2 w-px bg-[#1A284F]/50" />
                  </div>

                  {/* Timeline rows */}
                  {liveTimelineRows.map((row, ri) => {
                    const isActiveRow = activeTimelineInfo?.rowIndex === ri;
                    const isInactiveRow = activeTimelineInfo !== null && !isActiveRow;
                    const dotColor = PHASE_META[row.status].dot;

                    return (
                      <div
                        key={row.id}
                        className={`flex items-center mb-1.5 rounded-lg transition-all duration-300 ${
                          isInactiveRow ? "opacity-25" : ""
                        } ${isActiveRow ? "-mx-1.5 px-1.5 py-0.5 border" : ""}`}
                        style={isActiveRow ? {
                          background: `${PHASE_META[activeTimelineInfo!.phase].bg}60`,
                          borderColor: `${PHASE_META[activeTimelineInfo!.phase].dot}99`,
                        } : undefined}
                      >
                        <div className="w-28 shrink-0 pr-2 flex items-center gap-1.5">
                          <span className="w-2 h-2 rounded-xs shrink-0" style={{ background: dotColor }} />
                          <span className="text-[10.5px] font-medium text-gray-700 leading-tight truncate" title={row.label}>
                            {row.label}
                          </span>
                        </div>

                        <div className="flex-1 relative flex h-6">
                          {MONTHS.map((_, mi) => (
                            <div key={mi} className="flex-1 h-6 relative" />
                          ))}
                          {row.segments.map((s, si) => {
                            const leftPct = (s.start / TOTAL_MONTHS) * 100;
                            const widthPct = ((s.end - s.start + 1) / TOTAL_MONTHS) * 100;
                            return (
                              <div
                                key={si}
                                className="absolute inset-y-1 rounded pa-bar-animate hover:brightness-110 flex items-center justify-center px-1.5 overflow-hidden cursor-default"
                                style={{
                                  left: `${leftPct}%`,
                                  width: `${widthPct}%`,
                                  background: s.color,
                                  opacity: 0.9,
                                }}
                                title={`${row.label}: ${s.phase}`}
                              >
                                <span className="text-[8.5px] font-bold text-white whitespace-nowrap truncate">
                                  {s.phase}
                                </span>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Legend */}
                <div className="flex items-center gap-3.5 mt-3 pt-2 border-t border-gray-100 text-[9.5px] text-gray-500 flex-wrap">
                  {[
                    { label: "Done", color: "#10b981" },
                    { label: "In Progress", color: "#f97316" },
                    { label: "Not Started", color: "#9ca3af" },
                  ].map((p) => (
                    <span key={p.label} className="flex items-center gap-1">
                      <span className="w-4 h-2 rounded-xs" style={{ background: p.color, opacity: 0.85 }} />
                      {p.label}
                    </span>
                  ))}
                  <span className="flex items-center gap-1 ml-auto">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-400 inline-block" />
                    Today ({todayLabel})
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>

        </motion.div>

        {/* 3B. Multi-Module Breakdown & Division Scores */}
        <motion.div layout transition={{ layout: { duration: 0.45, ease: [0.22, 1, 0.36, 1] } }} className={cardSpan("multi")}>
          <MultiModuleDivisionSection
            scopedUsers={scopedUsers}
            employees={filteredEmployees}
            workflows={workflows}
            year={year}
            motionKey={refreshMotionKey}
            expanded={expandedCard === "multi"}
            onToggleExpand={() => toggleCard("multi")}
          />
        </motion.div>

        {/* 3C. Approval Tracking & Bottleneck */}
        <motion.div layout transition={{ layout: { duration: 0.45, ease: [0.22, 1, 0.36, 1] } }} className={cardSpan("approval")}>
          <ApprovalTrackingBottleneckSection
            scopedUsers={scopedUsers}
            workflows={workflows}
            module={module}
            onSelectModule={setModule}
            year={year}
            month={month}
            motionKey={refreshMotionKey}
            expanded={expandedCard === "approval"}
            onToggleExpand={() => toggleCard("approval")}
          />
        </motion.div>
      </div>

      {/* ── Score / Grade Distribution (Dibawah PA Cycle Timeline; Multi-Module Breakdown & Division Scores; Approval Tracking & Bottleneck) ── */}
      <ScoreGradeDistributionDashboard
        key={`sgd-${refreshMotionKey}`}
        employees={filteredEmployees}
        calibrationTargets={calibrationTargets}
        module={module}
      />

      {/* ── 3. Module Completion Overview (9 Pie/Donut Cards — 3 per Line) ── */}
      <ModuleCompletionOverview
        companyUnit={companyUnit}
        module={module}
        onSelectModule={setModule}
        scopedUsers={scopedUsers}
        workflows={workflows}
        year={year}
        motionKey={refreshMotionKey}
      />
        </>
      )}

    </div>
  );
}

// ── StatCard ───────────────────────────────────────────────────────────────────
function StatCard({
  title,
  value,
  subtitle,
  icon,
  gradient,
  border,
  accentHex,
  onClick,
}: {
  title: string;
  value: string;
  subtitle: string;
  icon: React.ReactNode;
  gradient: string;
  border: string;
  accentHex: string;
  onClick?: () => void;
}) {
  return (
    <div
      onClick={onClick}
      role={onClick ? "button" : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={
        onClick
          ? (e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                onClick();
              }
            }
          : undefined
      }
      className={`group relative overflow-hidden bg-gradient-to-br ${gradient} border ${border} rounded-2xl p-4 flex flex-col justify-between min-h-[126px] shadow-sm transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-lg pa-card-motion ${
        onClick ? "cursor-pointer" : ""
      }`}
    >
      <div
        className="pointer-events-none absolute -right-5 -bottom-6 w-24 h-24 rounded-full transition-transform duration-500 ease-out group-hover:scale-125"
        style={{ backgroundColor: `${accentHex}0D` }}
      />
      <div className="flex items-start justify-between gap-2 relative z-10">
        <div className="min-w-0">
          <p className="text-xs font-medium text-gray-500 truncate">{title}</p>
          <p className="text-2xl font-extrabold text-[#111827] leading-tight mt-0.5">{value}</p>
        </div>
        <div
          className="w-10 h-10 rounded-xl text-white flex items-center justify-center shrink-0 shadow-sm transition-transform duration-300 ease-out group-hover:scale-110 group-hover:-rotate-3"
          style={{ backgroundColor: accentHex }}
        >
          {icon}
        </div>
      </div>
      <div className="flex items-end justify-between gap-2 mt-4 relative z-10">
        <p className="text-[11px] text-gray-500 font-medium truncate">{subtitle}</p>
        <svg
          className="w-14 h-5 shrink-0 transition-transform duration-300 ease-out group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
          viewBox="0 0 64 24"
          fill="none"
        >
          <path
            d="M2 20L16 14L26 17L40 9L50 12L62 5"
            stroke={accentHex}
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
    </div>
  );
}
