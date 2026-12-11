import { resolveGradeColorHex, resolveGradeForScore } from "./scoringWeightStore";
// @refresh reset
import { getKpiMonthVisuals, lastFullyApprovedMonth, monthNameId } from "../../components/KpiMonthlyApprovalBar";
import { RevisionNoteText } from "../../components/RevisionNoteText";
import React, { useState, useMemo, useEffect, useRef } from "react";
import { useRouteTab } from "../../utils/useRouteTab";
import {
  Briefcase, Building2, MapPin, Mail, Phone, Calendar,
  TrendingUp, Lightbulb, ClipboardList, FolderKanban,
  ChevronRight, Award,
  BarChart2, Star, Activity, MessageSquare, Clock, CheckCircle2, ChevronDown, Users,
  StickyNote, UserCheck, Target, ClipboardCheck, Sparkles, Trash2, IdCard, Layers, GitBranch, ShieldCheck,
  Pencil, X, Save, Upload, ZoomIn,
} from "lucide-react";
import { toast } from "sonner";
import { useLanguage } from "../../context/LangContext";
import {
  CYCLE_UPDATED_EVENT,
  getAvailableAppraisalYears,
  loadCycleManagementState,
  loadEmployeeCycleArchive,
} from "../../store/cycleStore";
import { DatePickerID } from "../../components/DatePickerID";
import { normalizeDateDDMMYYYY } from "../../utils/dateFormat";
import {
  KPI_ITEMS, computeKPIAchievement, parseBobotDecimal, loadKPITracking,
} from "../employee/KPIPage";
import {
  getUserProfilePhoto,
  PROFILE_PHOTO_EVENT,
  removeUserProfilePhoto,
  SUPERVISOR_PROFILE,
  uploadAndSaveUserProfilePhoto,
} from "../../store/profileStore";
import {
  getActiveUser,
  isSameCompanyUnit,
  loadManagedUsers,
  resolveEffectiveUserGrouping,
  resolveUniqueUserByApproverRef,
  resolveUserAllowedModules,
  saveManagedUsers,
  useAuthStore,
  type AppraisalModuleName,
} from "../../store/authStore";
import { getLiveTransactionalEmployeeById } from "../../data/mockEmployees";
import { loadUnitScoreWeights, SCORE_WEIGHT_EVENT, weightColumnFromGrouping } from "./scoringWeightStore";
import { ACCESS_UPDATED_EVENT } from "../hr/settings/AccessManagement";
import { getApproverNotesHistory, getRecordDecisionLog, loadWorkflowRecords, normalizeEmployeeId } from "./appraisalWorkflowStore";
import { AnalyticsStatCard, type AnalyticsCardTone } from "../../components/AnalyticsStatCard";
import { loadAllAppraisalApprovers } from "./appraisalFormStore";
import { loadApprovalDecisions } from "./smartGoalsStore";
import { loadAllMSApprovers } from "./msStore";
import { loadKPICommentsForEmployee } from "./kpiCommentsStore";
import { loadFeedbackSubmissions } from "./interDepartmentFeedbackStore";
import { loadRCAApprovalDecisions } from "./rcaApprovalStore";
import type { StoredAssessment } from "./approvalsStore";

// ─── User identity (from shared profile store) ─────────────────────────────────
const USER = SUPERVISOR_PROFILE;

// ─── Grade helpers ─────────────────────────────────────────────────────────────

function getGradeBadgePresentation(grade: string, companyName?: string): {
  className: string;
  style?: React.CSSProperties;
} {
  const hex = resolveGradeColorHex(grade, companyName);
  if (!hex) {
    return { className: "bg-gray-100 text-gray-400" };
  }
  return {
    className: "text-white shadow-2xs",
    style: { backgroundColor: hex },
  };
}

function getGradeBarPresentation(grade: string, companyName?: string): {
  className: string;
  style?: React.CSSProperties;
} {
  const hex = resolveGradeColorHex(grade, companyName);
  if (!hex) {
    return { className: "bg-gray-300" };
  }
  return {
    className: "",
    style: { backgroundColor: hex },
  };
}

function formatPctVal(val: number, decimals?: number): string {
  const n = Number.isFinite(val) ? val : 0;
  if (typeof decimals === "number") {
    return `${n.toFixed(decimals)}%`;
  }
  const rounded = Math.round(n * 10) / 10;
  return `${Number.isInteger(rounded) ? rounded : rounded.toFixed(1)}%`;
}

// ─── Module result types ───────────────────────────────────────────────────────

interface ModuleResult {
  id: string;
  module: string;
  submissionType: string;
  completedDate: string;
  score: number;
  grade: string;
  weight: number;
  weightedScore: number;
  icon: React.ElementType;
  color: string;
  bg: string;
  border: string;
  detail: string;
  subResults?: { label: string; score: number; grade: string }[];
}

type ModuleStatus = "approved" | "pending" | "in_review" | "not_applicable";

const STATUS_META: Record<ModuleStatus, { label: string; color: string; bg: string; border: string }> = {
  approved:       { label: "Approved",       color: "text-green-700",  bg: "bg-green-50",  border: "border-green-200"  },
  in_review:      { label: "In Review",      color: "text-blue-700",   bg: "bg-blue-50",   border: "border-blue-200"   },
  pending:        { label: "Pending",        color: "text-amber-700",  bg: "bg-amber-50",  border: "border-amber-200"  },
  not_applicable: { label: "N/A",            color: "text-gray-400",   bg: "bg-gray-100",  border: "border-gray-200"   },
};

const MODULE_RESULTS: (ModuleResult & { status: ModuleStatus; appraisalModuleKey: AppraisalModuleName; weightIndicatorKey?: string })[] = [
  {
    id: "m1",
    module: "KPI",
    appraisalModuleKey: "KPI (Setting/Measurement)",
    weightIndicatorKey: "KPI",
    submissionType: "KPI Tracking — Measurement",
    completedDate: "—",
    score: 0,
    grade: "N/A",
    weight: 40,
    weightedScore: 0,
    status: "pending",
    icon: TrendingUp,
    color: "text-blue-700",
    bg: "bg-blue-50",
    border: "border-blue-200",
    detail: "No completed KPI transactions for this period.",
  },
  {
    id: "m2",
    module: "SMART Goals",
    appraisalModuleKey: "SMART Goals (Setting/Measurement)",
    weightIndicatorKey: "SMART Goals",
    submissionType: "SMART Goals — Measurement",
    completedDate: "—",
    score: 0,
    grade: "N/A",
    weight: 15,
    weightedScore: 0,
    status: "pending",
    icon: Lightbulb,
    color: "text-amber-700",
    bg: "bg-amber-50",
    border: "border-amber-200",
    detail: "No completed SMART Goals transactions for this period.",
  },
  {
    id: "m3",
    module: "Appraisal Form",
    appraisalModuleKey: "Appraisals Form",
    weightIndicatorKey: "Appraisal Form",
    submissionType: "Appraisal Form — Measurement",
    completedDate: "—",
    score: 0,
    grade: "N/A",
    weight: 15,
    weightedScore: 0,
    status: "pending",
    icon: ClipboardList,
    color: "text-green-700",
    bg: "bg-green-50",
    border: "border-green-200",
    detail: "No completed Appraisal Form transactions for this period.",
  },
  {
    id: "m4",
    module: "Project Outside Job Scope",
    appraisalModuleKey: "Project Outside Job Scope",
    weightIndicatorKey: "Project Outside Job Scope",
    submissionType: "Project Measurement",
    completedDate: "—",
    score: 0,
    grade: "N/A",
    weight: 15,
    weightedScore: 0,
    status: "pending",
    icon: FolderKanban,
    color: "text-teal-700",
    bg: "bg-teal-50",
    border: "border-teal-200",
    detail: "No Project Outside Job Scope transactions for this period.",
  },
  {
    id: "m5",
    module: "Managerial Skill",
    appraisalModuleKey: "Managerial Skill",
    weightIndicatorKey: "Managerial Skill",
    submissionType: "Managerial Skill Assessment",
    completedDate: "—",
    score: 0,
    grade: "N/A",
    weight: 15,
    weightedScore: 0,
    status: "pending",
    icon: Award,
    color: "text-purple-700",
    bg: "bg-purple-50",
    border: "border-purple-200",
    detail: "No Managerial Skill transactions for this period.",
  },
  {
    id: "m6_idf",
    module: "Inter-Department Feedback",
    appraisalModuleKey: "Inter-Departement Feedback",
    weightIndicatorKey: "Inter-Departement Feedback",
    submissionType: "Inter-Department Feedback — Measurement",
    completedDate: "—",
    score: 0,
    grade: "N/A",
    weight: 0,
    weightedScore: 0,
    status: "pending",
    icon: Users,
    color: "text-indigo-700",
    bg: "bg-indigo-50",
    border: "border-indigo-200",
    detail: "Inter-Department Feedback has no score weight.",
  },
  {
    id: "m7",
    module: "Management Interview",
    appraisalModuleKey: "Management Interview",
    weightIndicatorKey: "Management Interview",
    submissionType: "Management Interview",
    completedDate: "—",
    score: 0,
    grade: "N/A",
    weight: 10,
    weightedScore: 0,
    status: "pending",
    icon: MessageSquare,
    color: "text-rose-700",
    bg: "bg-rose-50",
    border: "border-rose-200",
    detail: "No Management Interview transactions for this period.",
  },
];

// ─── KPI summary ───────────────────────────────────────────────────────────────

const KPI_SUMMARY = [
  { label: "Recruitment Cycle Time",   target: "≤ 30 days", achievement: "28 days", score: 95, grade: "A"  },
  { label: "Training Completion Rate", target: "≥ 90%",     achievement: "88%",     score: 82, grade: "B"  },
  { label: "Employee Retention Rate",  target: "≥ 95%",     achievement: "96%",     score: 96, grade: "A"  },
  { label: "Headcount Fulfilment",     target: "100%",       achievement: "80%",     score: 80, grade: "B"  },
];

// ─── Year-based data ──────────────────────────────────────────────────────────

const CURRENT_YEAR = 2026;
const AVAILABLE_YEARS = [2026];

interface SummaryNote {
  approver: string;
  role: string;
  date: string;
  module: string;
  note: string;
}

interface YearRecord {
  score: number;
  grade: string;
  isFinal: boolean;
  lastUpdated: string;
  modulesApproved: number;
  modulesTotal: number;
  kpiScore: number;
  kpiGrade: string;
  summaryNotes: SummaryNote[];
}

const YEAR_DATA: Record<number, YearRecord> = {
  2026: {
    score: 0,
    grade: "N/A",
    isFinal: false,
    lastUpdated: "—",
    modulesApproved: 0,
    modulesTotal: 4,
    kpiScore: 0,
    kpiGrade: "N/A",
    summaryNotes: [],
  },
  2025: {
    score: 0,
    grade: "N/A",
    isFinal: true,
    lastUpdated: "—",
    modulesApproved: 0,
    modulesTotal: 4,
    kpiScore: 0,
    kpiGrade: "N/A",
    summaryNotes: [],
  },
  2024: {
    score: 0,
    grade: "N/A",
    isFinal: true,
    lastUpdated: "—",
    modulesApproved: 0,
    modulesTotal: 4,
    kpiScore: 0,
    kpiGrade: "N/A",
    summaryNotes: [],
  },
};

const HIST_SCORES_2025: Record<string, number> = {};
const HIST_SCORES_2024: Record<string, number> = {};

const FINAL_MODULE_RESULTS_2025: (typeof MODULE_RESULTS[0])[] = MODULE_RESULTS.map((m) => {
  const s = HIST_SCORES_2025[m.module] ?? m.score;
  return { ...m, status: "approved" as const, score: s, grade: s === 0 ? "N/A" : resolveGradeForScore(s), weightedScore: parseFloat((s * m.weight / 100).toFixed(2)), completedDate: "2025-12-30" };
});

const FINAL_MODULE_RESULTS_2024: (typeof MODULE_RESULTS[0])[] = MODULE_RESULTS.map((m) => {
  const s = HIST_SCORES_2024[m.module] ?? m.score;
  return { ...m, status: "approved" as const, score: s, grade: s === 0 ? "N/A" : resolveGradeForScore(s), weightedScore: parseFloat((s * m.weight / 100).toFixed(2)), completedDate: "2024-12-28" };
});

function getModuleResults(year: number) {
  if (year === 2025) return FINAL_MODULE_RESULTS_2025;
  if (year === 2024) return FINAL_MODULE_RESULTS_2024;
  return MODULE_RESULTS;
}

// ─── Helpers ───────────────────────────────────────────────────────────────────
const PROFILE_AVATAR_COLORS = [
  "bg-[#1A284F]",
  "bg-[#244B8A]",
  "bg-sky-700",
  "bg-teal-700",
  "bg-emerald-700",
  "bg-slate-700",
  "bg-cyan-700",
  "bg-amber-700",
  "bg-blue-700",
  "bg-[#1E5668]",
];

function profileAvatarColor(seed: string, fallbackName = ""): string {
  const str = String(seed || fallbackName || "user").trim();
  if (/^\d+$/.test(str)) {
    return PROFILE_AVATAR_COLORS[Math.abs(parseInt(str, 10)) % PROFILE_AVATAR_COLORS.length] || "bg-[#1A284F]";
  }
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = (hash * 31 + str.charCodeAt(i)) >>> 0;
  }
  return PROFILE_AVATAR_COLORS[hash % PROFILE_AVATAR_COLORS.length] || "bg-[#1A284F]";
}

function computeTenureFromJoinDate(rawJoinDate: string | null | undefined, t: (text: string) => string): string {
  const raw = String(rawJoinDate ?? "").trim();
  if (!raw || raw === "-" || raw === "—") return "-";
  let parsed: Date | null = null;
  const norm = normalizeDateDDMMYYYY(raw);
  const dmy = (norm !== "—" ? norm : raw).match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/);
  if (dmy) {
    parsed = new Date(Number(dmy[3]), Number(dmy[2]) - 1, Number(dmy[1]));
  } else {
    const d = new Date(raw);
    if (!Number.isNaN(d.getTime())) parsed = d;
  }
  if (!parsed || Number.isNaN(parsed.getTime())) return "-";
  const now = new Date();
  let totalMonths = (now.getFullYear() - parsed.getFullYear()) * 12 + (now.getMonth() - parsed.getMonth());
  if (now.getDate() < parsed.getDate()) totalMonths -= 1;
  totalMonths = Math.max(0, totalMonths);
  const yrs = Math.floor(totalMonths / 12);
  const mos = totalMonths % 12;
  const years = `${yrs} ${t(yrs === 1 ? "year" : "years")}`;
  const months = `${mos} ${t(mos === 1 ? "month" : "months")}`;
  return yrs > 0 ? (mos > 0 ? `${years} ${months}` : years) : months;
}


type Tab = "overview" | "results";

// ─── Page ─────────────────────────────────────────────────────────────────────

export function ViewProfile() {
  const { activeUser } = useAuthStore();
  const { lang, t } = useLanguage();
  const [photoLightboxOpen, setPhotoLightboxOpen] = useState(false);
  const [tab, setTab] = useRouteTab<Tab>(["overview", "results"], "overview");
  const [expandedModule, setExpandedModule] = useState<string | null>(null);
  const activeCycleYearNum = Number(loadCycleManagementState().activeCycleYear) || CURRENT_YEAR;
  const availableYearsNum = useMemo(
    () => getAvailableAppraisalYears().map((y) => Number(y)).filter(Number.isFinite),
    [activeCycleYearNum],
  );
  const [selectedYear, setSelectedYear] = useState<number>(activeCycleYearNum);
  const [yearOpen, setYearOpen] = useState(false);
  const [tick, setTick] = useState(0);
  const [summaryNoteOpen, setSummaryNoteOpen] = useState(false);
  const modalPhotoInputRef = useRef<HTMLInputElement>(null);
  const [profilePhotoUrl, setProfilePhotoUrl] = useState<string | undefined>(() =>
    getUserProfilePhoto(activeUser.employeeId),
  );
  const [editProfileOpen, setEditProfileOpen] = useState(false);
  const [editPhone, setEditPhone] = useState("");
  const [editEmail, setEditEmail] = useState("");
  const [editJoinDate, setEditJoinDate] = useState("");
  const [pendingPhotoFile, setPendingPhotoFile] = useState<File | null>(null);
  const [pendingPhotoPreview, setPendingPhotoPreview] = useState<string | undefined>(undefined);
  const [removePhotoRequested, setRemovePhotoRequested] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);

  useEffect(() => {
    if (!photoLightboxOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setPhotoLightboxOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [photoLightboxOpen]);

  const openEditProfileModal = () => {
    setEditPhone(String(activeUser.telegramNo ?? "").trim());
    setEditEmail(String(activeUser.email ?? "").trim());
    const normJd = activeUser.joinDate ? normalizeDateDDMMYYYY(activeUser.joinDate) : "";
    setEditJoinDate(normJd === "—" ? "" : normJd);
    setPendingPhotoFile(null);
    setPendingPhotoPreview(profilePhotoUrl);
    setRemovePhotoRequested(false);
    setEditProfileOpen(true);
  };

  const handleSaveProfileEdits = async () => {
    if (savingProfile) return;
    const cleanPhone = editPhone.trim();
    const cleanEmail = editEmail.trim();
    const cleanJoinDateRaw = editJoinDate.trim();
    if (cleanEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      toast.error(t("Invalid email format."));
      return;
    }
    const cleanJoinDate =
      cleanJoinDateRaw && cleanJoinDateRaw !== "-" && cleanJoinDateRaw !== "—"
        ? (() => {
            const n = normalizeDateDDMMYYYY(cleanJoinDateRaw);
            return n === "—" ? cleanJoinDateRaw : n;
          })()
        : "";

    setSavingProfile(true);
    try {
      if (pendingPhotoFile) {
        const uploadedUrl = await uploadAndSaveUserProfilePhoto(pendingPhotoFile, activeUser);
        if (uploadedUrl) {
          setProfilePhotoUrl(uploadedUrl);
        } else {
          toast.error(t("Failed to upload profile photo."));
          return;
        }
      } else if (removePhotoRequested && profilePhotoUrl) {
        removeUserProfilePhoto(activeUser.employeeId);
        setProfilePhotoUrl(undefined);
      }

      const currentList = loadManagedUsers();
      const targetIdx = currentList.findIndex((u) => {
        if (activeUser.id && u.id === activeUser.id && isSameCompanyUnit(u.company, activeUser.company)) {
          return true;
        }
        if (!isSameCompanyUnit(u.company, activeUser.company)) return false;
        const uReg = String(u.regNo ?? "").trim().toLowerCase();
        const actReg = String(activeUser.regNo ?? "").trim().toLowerCase();
        if (uReg && actReg) return uReg === actReg;
        return u.employeeId.trim().toLowerCase() === activeUser.employeeId.trim().toLowerCase();
      });

      const baseTarget = targetIdx >= 0 ? currentList[targetIdx] : activeUser;
      const updatedTarget = {
        ...baseTarget,
        telegramNo: cleanPhone,
        email: cleanEmail,
        joinDate: cleanJoinDate,
      };
      const nextList =
        targetIdx >= 0
          ? currentList.map((u, i) => (i === targetIdx ? updatedTarget : u))
          : [...currentList, updatedTarget];

      saveManagedUsers(nextList, updatedTarget, undefined, baseTarget);
      setTick((v) => v + 1);
      setEditProfileOpen(false);
      toast.success(t("Profile updated and saved to the database."));
    } finally {
      setSavingProfile(false);
    }
  };

  useEffect(() => {
    setProfilePhotoUrl(getUserProfilePhoto(activeUser.employeeId));
  }, [activeUser.employeeId, tick]);

  useEffect(() => {
    const onRefresh = () => setTick((v) => v + 1);
    window.addEventListener("appraisal-updated", onRefresh);
    window.addEventListener("pa-auth-updated", onRefresh);
    window.addEventListener("pa-db-hydrated", onRefresh);
    window.addEventListener("feedback-updated", onRefresh);
    window.addEventListener(SCORE_WEIGHT_EVENT, onRefresh);
    window.addEventListener(ACCESS_UPDATED_EVENT, onRefresh);
    window.addEventListener(PROFILE_PHOTO_EVENT, onRefresh);
    window.addEventListener("storage", onRefresh);
    return () => {
      window.removeEventListener("appraisal-updated", onRefresh);
      window.removeEventListener("pa-auth-updated", onRefresh);
      window.removeEventListener("pa-db-hydrated", onRefresh);
      window.removeEventListener("feedback-updated", onRefresh);
      window.removeEventListener(SCORE_WEIGHT_EVENT, onRefresh);
      window.removeEventListener(ACCESS_UPDATED_EVENT, onRefresh);
      window.removeEventListener(PROFILE_PHOTO_EVENT, onRefresh);
      window.removeEventListener(CYCLE_UPDATED_EVENT, onRefresh);
      window.removeEventListener("storage", onRefresh);
    };
  }, []);

  const isCurrent = selectedYear === activeCycleYearNum;
  const archivedMe = useMemo(
    () => (!isCurrent ? loadEmployeeCycleArchive(selectedYear, activeUser.employeeId) : undefined),
    [isCurrent, selectedYear, activeUser.employeeId, tick],
  );
  const yearData: YearRecord = archivedMe
    ? {
        score: archivedMe.totalScore,
        grade: archivedMe.grade,
        isFinal: true,
        lastUpdated: "Archived",
        modulesApproved: archivedMe.modulesCompletedCount,
        modulesTotal: archivedMe.modulesTotalCount,
        kpiScore: archivedMe.kpiScore,
        kpiGrade: archivedMe.kpiScore > 0 ? resolveGradeForScore(archivedMe.kpiScore, activeUser.company) : "N/A",
        summaryNotes: [],
      }
    : YEAR_DATA[selectedYear] ?? YEAR_DATA[2026];

  // Live 2026 KPI score — same computation as My Appraisal page
  // Inject live KPI score into 2026 module results
  const liveMe = useMemo(
    () => (isCurrent ? getLiveTransactionalEmployeeById(activeUser.employeeId) : null),
    [isCurrent, activeUser.employeeId, tick],
  );

  const activeModules = useMemo(() => {
    const allowed = resolveUserAllowedModules(activeUser);
    const grouping = resolveEffectiveUserGrouping(activeUser);
    const unitWeights = loadUnitScoreWeights(activeUser.company);
    const weightCol = weightColumnFromGrouping(grouping, activeUser.company);

    const resolveWeight = (indicatorKey?: string, fallback = 0): number => {
      if (!indicatorKey) return 0;
      const raw = unitWeights[indicatorKey]?.[weightCol];
      if (!raw || raw === "-") return 0;
      const num = parseFloat(String(raw).replace("%", "").trim());
      return Number.isFinite(num) ? num : fallback;
    };

    const liveEmp = liveMe;
    const normEmpId = normalizeEmployeeId(activeUser.employeeId);
    const myWorkflows = loadWorkflowRecords().filter(
      (w) =>
        w.year === String(selectedYear) &&
        (w.employeeId === normEmpId || w.employeeId.toLowerCase() === activeUser.employeeId.toLowerCase()),
    );
    const isModuleWorkflowDone = (modLabel: string): boolean => {
      if (modLabel === "Inter-Department Feedback") {
        const myFb = loadFeedbackSubmissions().find(
          (s) =>
            normalizeEmployeeId(s.row.employeeId) === normEmpId ||
            s.row.employeeId.trim().toLowerCase() === activeUser.employeeId.trim().toLowerCase(),
        );
        const hasSecondAp = Boolean((activeUser.regNoAp2 ?? "").trim());
        if (
          myFb &&
          Boolean(myFb.followUps.approver1?.length) &&
          (!hasSecondAp || Boolean(myFb.followUps.approver2?.length))
        ) {
          return true;
        }
      }
      const wfKey =
        modLabel === "Project Outside Job Scope"
          ? "Project"
          : modLabel;
      const recs = myWorkflows.filter((w) => w.module === wfKey);
      if (recs.length === 0) return false;
      if (wfKey === "KPI" || wfKey === "SMART Goals") {
        return recs.some(
          (r) =>
            r.decisions.validator?.status === "Validated" ||
            r.decisions.approver2?.status === "Validated",
        );
      }
      return recs.some((r) => {
        const a2 = r.decisions.approver2?.status ?? "";
        return a2 === "Approved" || a2 === "Validated" || a2.startsWith("Assessed");
      });
    };
    // Hanya tampilkan modul yang di-allow pada setup Groupings masing-masing karyawan
    const base = getModuleResults(selectedYear).filter((m) =>
      allowed.includes(m.appraisalModuleKey),
    );
    return base.map((m) => {
      const weight = resolveWeight(m.weightIndicatorKey, m.weight);
      if (!isCurrent) {
        const archScore =
          m.module === "KPI"
            ? archivedMe?.kpiScore ?? m.score
            : m.module === "SMART Goals"
            ? archivedMe?.smartGoalsScore ?? m.score
            : m.module === "Appraisal Form"
            ? archivedMe?.appraisalFormScore ?? m.score
            : m.module === "Project Outside Job Scope"
            ? archivedMe?.projectScore ?? m.score
            : m.module === "Managerial Skill"
            ? archivedMe?.managerialSkillScore ?? m.score
            : m.module === "Management Interview"
            ? archivedMe?.managementInterviewScore ?? m.score
            : m.score;
        const archGrade = archScore <= 0 ? "N/A" : resolveGradeForScore(archScore, activeUser.company);
        return {
          ...m,
          score: archScore,
          grade: archGrade,
          status: "approved" as const,
          weight,
          weightedScore: parseFloat(((archScore * weight) / 100).toFixed(2)),
        };
      }
      let score = 0;
      if (m.module === "KPI") score = liveEmp?.kpi.score ?? 0;
      else if (m.module === "SMART Goals") score = liveEmp?.smartGoals.score ?? 0;
      else if (m.module === "Appraisal Form") score = liveEmp?.appraisalForm.score ?? 0;
      else if (m.module === "Project Outside Job Scope") score = liveEmp?.project.score ?? 0;
      else if (m.module === "Managerial Skill") score = liveEmp?.managerialSkill?.score ?? 0;
      else if (m.module === "Management Interview") score = liveEmp?.managementInterview?.score ?? 0;
      const grade = score <= 0 ? "N/A" : resolveGradeForScore(score, activeUser.company);
      const isFullApproved = score > 0 || isModuleWorkflowDone(m.module);
      const status: ModuleStatus = isFullApproved ? "approved" : "pending";
      return { ...m, weight, score, grade, status, weightedScore: parseFloat(((score * weight) / 100).toFixed(2)) };
    });
  }, [activeUser, selectedYear, isCurrent, liveMe, tick]);

  const allManagedUsersForProfile = useMemo(() => loadManagedUsers(), [tick]);
  const profileAp1User = useMemo(
    () => resolveUniqueUserByApproverRef(allManagedUsersForProfile, activeUser.regNoAp1),
    [allManagedUsersForProfile, activeUser.regNoAp1],
  );
  const profileAp2User = useMemo(
    () => resolveUniqueUserByApproverRef(allManagedUsersForProfile, activeUser.regNoAp2),
    [allManagedUsersForProfile, activeUser.regNoAp2],
  );
  const computedLamaBekerja = useMemo(
    () => computeTenureFromJoinDate(activeUser.joinDate, t),
    [activeUser.joinDate, t],
  );

  const valOrDash = (v?: string | null): string => {
    const s = String(v ?? "").trim();
    return s && s !== "—" ? s : "-";
  };
  const formatApproverDisplay = (u: typeof profileAp1User, rawRef?: string): string => {
    const ref = String(rawRef ?? "").trim();
    if (u) {
      const posTag = String(u.position ?? "").trim();
      return posTag ? `${u.name} (${posTag})` : u.name;
    }
    return ref && ref !== "—" ? ref : "-";
  };
  const profileInitials =
    (activeUser.name || USER.name)
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w.charAt(0).toUpperCase())
      .join("") || USER.initials;
  const profileAvatarBg = profileAvatarColor(
    activeUser.id || activeUser.regNo || activeUser.employeeId,
    activeUser.name || USER.name,
  );
  const totalWeighted = activeModules.reduce((s, m) => s + m.weightedScore, 0);
  const dynamicModulesTotal = activeModules.length;
  const dynamicModulesApproved = activeModules.filter((m) => m.status === "approved").length;
  const kpiModuleWeight = activeModules.find((m) => m.module === "KPI")?.weight ?? 40;

  // For current year, derive display score/grade from live module scores
  function scoreToGrade(s: number) {
    if (s <= 0) return "N/A";
    return resolveGradeForScore(s, activeUser.company);
  }
  const displayScore    = isCurrent ? (liveMe?.totalScore ?? parseFloat(totalWeighted.toFixed(1))) : yearData.score;
  const displayGrade    = isCurrent ? scoreToGrade(displayScore) : yearData.grade;
  const displayKPIScore = isCurrent ? (liveMe?.kpi.score ?? 0) : yearData.kpiScore;
  const displayKPIGrade = scoreToGrade(displayKPIScore ?? 0);
  void displayKPIGrade;
  const displayGradeBadge = getGradeBadgePresentation(displayGrade, activeUser.company);
  const displayGradeHex   = resolveGradeColorHex(displayGrade, activeUser.company);

  // Rekapan komentar/note dari Approver 1 (AP1) & Approver 2 (AP2) sesuai modul yang disubmit
  // (TIDAK termasuk komentar dari HR Unit Checked & HR ICF Validated)
  const liveSummaryNotes = useMemo(() => {
    if (!isCurrent) return yearData.summaryNotes;
    const normId = normalizeEmployeeId(activeUser.employeeId);
    const managedUsers = loadManagedUsers();
    const findUserByRef = (ref?: string) => resolveUniqueUserByApproverRef(managedUsers, ref);
    const ap1User = findUserByRef(activeUser.regNoAp1);
    const ap2User = findUserByRef(activeUser.regNoAp2);

    type SummaryNoteItem = {
      approver: string;
      role: "Approver 1" | "Approver 2";
      positionLabel: string;
      module: string;
      date: string;
      note: string;
    };
    const notes: SummaryNoteItem[] = [];
    const seen = new Set<string>();
    const pushNote = (item: SummaryNoteItem) => {
      const text = item.note.trim();
      if (!text) return;
      const approverUser = findUserByRef(item.approver);
      if (
        approverUser &&
        (approverUser.role === "HR ICF" || approverUser.role === "HR Unit") &&
        approverUser.employeeId !== ap1User?.employeeId &&
        approverUser.employeeId !== ap2User?.employeeId
      ) {
        return;
      }
      const dedup = `${item.role}::${item.module}::${text.toLowerCase()}`;
      if (seen.has(dedup)) return;
      seen.add(dedup);
      notes.push({ ...item, note: text });
    };

    const formatModDisplay = (mod: string, phase: "setting" | "measurement" = "measurement") => {
      if (phase === "setting") return `${mod} (Setting)`;
      if (mod === "KPI") return "KPI Tracking";
      if (mod === "SMART Goals") return "SMART Goals (Measurement)";
      if (mod === "Project") return "Project Outside Job Scope";
      return mod;
    };

    // 1. WorkflowRecord (mencakup semua modul Setting & Measurement: KPI, SMART Goals, Appraisal Form, Managerial Skill, Project, RCA, Inter-Department Feedback)
    const wfRecords = loadWorkflowRecords().filter(
      (r) =>
        r.year === String(selectedYear) &&
        (r.employeeId === normId || r.employeeId.toLowerCase() === activeUser.employeeId.toLowerCase()),
    );

    for (const rec of wfRecords) {
      // Khusus KPI Measurement (KPI Tracking), ditangani terpusat dengan format "KPI Tracking ({{date}})" di bawah agar tidak double
      if (rec.module === "KPI" && rec.phase === "measurement") {
        for (const rev of rec.revisionHistory ?? []) {
          if (rev.role === "Approver 1" || rev.role === "Approver 2") {
            pushNote({
              approver: rev.approverName || (rev.role === "Approver 1" ? ap1User?.name || "Approver 1" : ap2User?.name || "Approver 2"),
              role: rev.role,
              positionLabel: rev.role === "Approver 1" ? ap1User?.position || "Atasan Langsung (AP1)" : ap2User?.position || "Atasan Langsung (AP2)",
              module: `KPI Tracking (${rev.date || "-"})`,
              date: rev.date || "-",
              note: rev.note,
            });
          }
        }
        continue;
      }
      const modDisplay = formatModDisplay(rec.module, rec.phase);

      const a1Comment =
        rec.assessments.approver1?.comments?.["0"] ||
        rec.decisions.approver1?.note ||
        "";
      if (a1Comment.trim()) {
        pushNote({
          approver: rec.decisions.approver1?.approverName || ap1User?.name || activeUser.regNoAp1 || "Approver 1",
          role: "Approver 1",
          positionLabel: ap1User?.position || "Atasan Langsung (AP1)",
          module: modDisplay,
          date: rec.decisions.approver1?.date || rec.assessments.approver1?.date || rec.submittedDate || "-",
          note: a1Comment,
        });
      }

      const a2Comment =
        rec.assessments.approver2?.comments?.["0"] ||
        rec.decisions.approver2?.note ||
        "";
      if (a2Comment.trim()) {
        pushNote({
          approver: rec.decisions.approver2?.approverName || ap2User?.name || activeUser.regNoAp2 || "Approver 2",
          role: "Approver 2",
          positionLabel: ap2User?.position || "Atasan Langsung (AP2)",
          module: modDisplay,
          date: rec.decisions.approver2?.date || rec.assessments.approver2?.date || rec.submittedDate || "-",
          note: a2Comment,
        });
      }

      // Sertakan juga catatan revisi dari Approver 1 & Approver 2 jika ada
      for (const rev of rec.revisionHistory ?? []) {
        if (rev.role === "Approver 1" || rev.role === "Approver 2") {
          pushNote({
            approver: rev.approverName || (rev.role === "Approver 1" ? ap1User?.name || "Approver 1" : ap2User?.name || "Approver 2"),
            role: rev.role,
            positionLabel: rev.role === "Approver 1" ? ap1User?.position || "Atasan Langsung (AP1)" : ap2User?.position || "Atasan Langsung (AP2)",
            module: `${modDisplay} (Catatan Revisi)`,
            date: rev.date || "-",
            note: rev.note,
          });
        }
      }
    }

    // 2. Stored Assessments (all_assessments_v2) untuk karyawan ini sebagai fallback lintas modul
    try {
      const rawAss = localStorage.getItem("all_assessments_v2");
      const assList: StoredAssessment[] = rawAss ? JSON.parse(rawAss) : [];
      for (const item of assList) {
        if (!item.rowNo.includes(`-${normId}-`)) continue;
        if (item.type === "KPI" && !item.rowNo.includes("ST-")) continue;
        const commentTxt = item.comments?.["0"] ?? "";
        if (!commentTxt.trim()) continue;
        const isA1 = item.approverRole === "approver1";
        pushNote({
          approver: isA1 ? ap1User?.name || activeUser.regNoAp1 || "Approver 1" : ap2User?.name || activeUser.regNoAp2 || "Approver 2",
          role: isA1 ? "Approver 1" : "Approver 2",
          positionLabel: isA1 ? ap1User?.position || "Atasan Langsung (AP1)" : ap2User?.position || "Atasan Langsung (AP2)",
          module: formatModDisplay(item.type, item.rowNo.includes("ST-") ? "setting" : "measurement"),
          date: item.assessedDate || "-",
          note: commentTxt,
        });
      }
    } catch {
      // ignore
    }

    // 3. KPI Tracking — hanya tampilkan format "KPI Tracking ({{date}})" agar tidak double
    const kpiLogNotes = getApproverNotesHistory(activeUser.employeeId, "KPI", "measurement").filter(
      (entry) => Boolean(entry.note?.trim()) && (entry.stage === "approver1" || entry.stage === "approver2"),
    );
    const seenKpiRoleNotes = new Set<string>();
    for (const entry of kpiLogNotes) {
      const isA1 = entry.stage === "approver1";
      const roleLbl: "Approver 1" | "Approver 2" = isA1 ? "Approver 1" : "Approver 2";
      const displayDate = entry.date && entry.date !== "-" ? entry.date : entry.months?.join(", ") || "-";
      seenKpiRoleNotes.add(`${roleLbl}:${entry.note!.trim().toLowerCase()}`);
      pushNote({
        approver: entry.approverName || entry.stageLabel,
        role: roleLbl,
        positionLabel: isA1 ? ap1User?.position || "Atasan Langsung (AP1)" : ap2User?.position || "Atasan Langsung (AP2)",
        module: `KPI Tracking (${displayDate})`,
        date: entry.date || "-",
        note: entry.note!,
      });
    }
    const kpiComments = loadKPICommentsForEmployee(activeUser.employeeId);
    const kpiMeasRec = wfRecords.find((r) => r.module === "KPI" && r.phase === "measurement");
    const fallbackA1Note =
      kpiComments.approver1?.text?.trim() ||
      kpiMeasRec?.assessments.approver1?.comments?.["0"]?.trim() ||
      kpiMeasRec?.decisions.approver1?.note?.trim() ||
      "";
    if (fallbackA1Note && !seenKpiRoleNotes.has(`Approver 1:${fallbackA1Note.toLowerCase()}`)) {
      const a1Date =
        kpiComments.approver1?.date ||
        kpiMeasRec?.decisions.approver1?.date ||
        kpiMeasRec?.assessments.approver1?.date ||
        kpiMeasRec?.submittedDate ||
        "-";
      pushNote({
        approver: kpiComments.approver1?.approverName || kpiMeasRec?.decisions.approver1?.approverName || ap1User?.name || activeUser.regNoAp1 || "Approver 1",
        role: "Approver 1",
        positionLabel: ap1User?.position || "Atasan Langsung (AP1)",
        module: `KPI Tracking (${a1Date})`,
        date: a1Date,
        note: fallbackA1Note,
      });
    }
    const fallbackA2Note =
      kpiComments.approver2?.text?.trim() ||
      kpiMeasRec?.assessments.approver2?.comments?.["0"]?.trim() ||
      kpiMeasRec?.decisions.approver2?.note?.trim() ||
      "";
    if (fallbackA2Note && !seenKpiRoleNotes.has(`Approver 2:${fallbackA2Note.toLowerCase()}`)) {
      const a2Date =
        kpiComments.approver2?.date ||
        kpiMeasRec?.decisions.approver2?.date ||
        kpiMeasRec?.assessments.approver2?.date ||
        kpiMeasRec?.submittedDate ||
        "-";
      pushNote({
        approver: kpiComments.approver2?.approverName || kpiMeasRec?.decisions.approver2?.approverName || ap2User?.name || activeUser.regNoAp2 || "Approver 2",
        role: "Approver 2",
        positionLabel: ap2User?.position || "Atasan Langsung (AP2)",
        module: `KPI Tracking (${a2Date})`,
        date: a2Date,
        note: fallbackA2Note,
      });
    }

    // 4. Appraisal Form
    for (const af of loadAllAppraisalApprovers(activeUser.employeeId)) {
      if (af.overallComment?.trim() && (af.approverLevel === 1 || af.approverLevel === 2)) {
        pushNote({
          approver: af.approverName || (af.approverLevel === 1 ? ap1User?.name || "Approver 1" : ap2User?.name || "Approver 2"),
          role: af.approverLevel === 1 ? "Approver 1" : "Approver 2",
          positionLabel: af.approverLevel === 1 ? ap1User?.position || "Atasan Langsung (AP1)" : ap2User?.position || "Atasan Langsung (AP2)",
          module: "Appraisal Form",
          date: af.reviewedDate || "-",
          note: af.overallComment,
        });
      }
    }

    // 5. SMART Goals
    for (const sgDec of loadApprovalDecisions(activeUser.employeeId)) {
      if (sgDec.feedback?.trim() && (sgDec.approverLevel === 1 || sgDec.approverLevel === 2)) {
        pushNote({
          approver: sgDec.approverName || (sgDec.approverLevel === 1 ? ap1User?.name || "Approver 1" : ap2User?.name || "Approver 2"),
          role: sgDec.approverLevel === 1 ? "Approver 1" : "Approver 2",
          positionLabel: sgDec.approverLevel === 1 ? ap1User?.position || "Atasan Langsung (AP1)" : ap2User?.position || "Atasan Langsung (AP2)",
          module: "SMART Goals (Measurement)",
          date: sgDec.reviewedDate || "-",
          note: sgDec.feedback,
        });
      }
    }

    // 6. Managerial Skill
    for (const ms of loadAllMSApprovers(activeUser.employeeId)) {
      if (ms.comment?.trim() && (ms.approverLevel === 1 || ms.approverLevel === 2)) {
        pushNote({
          approver: ms.approverName || (ms.approverLevel === 1 ? ap1User?.name || "Approver 1" : ap2User?.name || "Approver 2"),
          role: ms.approverLevel === 1 ? "Approver 1" : "Approver 2",
          positionLabel: ms.approverLevel === 1 ? ap1User?.position || "Atasan Langsung (AP1)" : ap2User?.position || "Atasan Langsung (AP2)",
          module: "Managerial Skill",
          date: ms.reviewedDate || "-",
          note: ms.comment,
        });
      }
    }

    // 7. RCA Approval Notes (bila karyawan memiliki workflow RCA)
    const hasMyRcaWf = wfRecords.some((r) => r.module === "RCA");
    if (hasMyRcaWf) {
      for (const rcaDec of loadRCAApprovalDecisions()) {
        if (rcaDec.comment?.trim() && (rcaDec.approverLevel === 1 || rcaDec.approverLevel === 2)) {
          pushNote({
            approver: rcaDec.approverName || (rcaDec.approverLevel === 1 ? ap1User?.name || "Approver 1" : ap2User?.name || "Approver 2"),
            role: rcaDec.approverLevel === 1 ? "Approver 1" : "Approver 2",
            positionLabel: rcaDec.approverLevel === 1 ? ap1User?.position || "Atasan Langsung (AP1)" : ap2User?.position || "Atasan Langsung (AP2)",
            module: "RCA",
            date: rcaDec.reviewedDate || "-",
            note: rcaDec.comment,
          });
        }
      }
    }

    // 8. Inter-Department Feedback Follow-Ups dari Approver 1 & Approver 2
    const myFeedbackSub = loadFeedbackSubmissions().find(
      (s) =>
        normalizeEmployeeId(s.row.employeeId) === normId ||
        s.row.employeeId.trim().toLowerCase() === activeUser.employeeId.trim().toLowerCase(),
    );
    if (myFeedbackSub) {
      const summarizeFollowUps = (items?: Array<Record<string, string>>) =>
        (items ?? [])
          .map((it) =>
            [it["Aspek Perbaikan"], it["Rencana Pengembangan"], it["Tindak Lanjut"]]
              .filter((v) => v?.trim())
              .join(" — "),
          )
          .filter(Boolean)
          .join("; ");

      const fbA1Text = summarizeFollowUps(myFeedbackSub.followUps.approver1);
      if (fbA1Text) {
        pushNote({
          approver: ap1User?.name || activeUser.regNoAp1 || "Approver 1",
          role: "Approver 1",
          positionLabel: ap1User?.position || "Atasan Langsung (AP1)",
          module: "Inter-Department Feedback",
          date: myFeedbackSub.row.approvalDate !== "-" ? myFeedbackSub.row.approvalDate : myFeedbackSub.row.submittedDate || "-",
          note: fbA1Text,
        });
      }
      const fbA2Text = summarizeFollowUps(myFeedbackSub.followUps.approver2);
      if (fbA2Text) {
        pushNote({
          approver: ap2User?.name || activeUser.regNoAp2 || "Approver 2",
          role: "Approver 2",
          positionLabel: ap2User?.position || "Atasan Langsung (AP2)",
          module: "Inter-Department Feedback",
          date: myFeedbackSub.row.approvalDate !== "-" ? myFeedbackSub.row.approvalDate : myFeedbackSub.row.submittedDate || "-",
          note: fbA2Text,
        });
      }
    }

    return notes;
  }, [activeUser, selectedYear, isCurrent, yearData.summaryNotes, tick]);

  // Tanggal transaksi terakhir milik user yang login (submit/approval pada workflow miliknya)
  const ownerLastUpdated = (() => {
    if (!isCurrent) return yearData.lastUpdated;
    const own = normalizeEmployeeId(activeUser.employeeId);
    const toTs = (d?: string) => {
      const m = String(d ?? "").match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
      return m ? new Date(Number(m[3]), Number(m[2]) - 1, Number(m[1])).getTime() : 0;
    };
    let best = 0;
    let bestLabel = "";
    const consider = (d?: string) => {
      const t = toTs(d);
      if (t > best) { best = t; bestLabel = String(d); }
    };
    void tick;
    for (const rec of loadWorkflowRecords()) {
      if (normalizeEmployeeId(rec.employeeId) !== own || rec.year !== String(selectedYear)) continue;
      consider(rec.submittedDate);
      Object.values(rec.decisions).forEach((d) => consider(d?.date));
      getRecordDecisionLog(rec).forEach((e) => consider(e.date));
    }
    if (!best) return "—";
    const bd = new Date(best);
    return !Number.isNaN(bd.getTime())
      ? `${String(bd.getDate()).padStart(2, "0")}/${String(bd.getMonth() + 1).padStart(2, "0")}/${bd.getFullYear()}`
      : bestLabel;
  })();

  const softModuleTagClass = (moduleName: string) => {
    const m = moduleName.toLowerCase();
    if (m.includes("kpi")) return "bg-sky-50 text-sky-700 border-sky-200";
    if (m.includes("smart")) return "bg-amber-50 text-amber-700 border-amber-200";
    if (m.includes("appraisal")) return "bg-emerald-50 text-emerald-700 border-emerald-200";
    if (m.includes("managerial")) return "bg-indigo-50 text-indigo-700 border-indigo-200";
    if (m.includes("project")) return "bg-teal-50 text-teal-700 border-teal-200";
    if (m.includes("feedback")) return "bg-rose-50 text-rose-700 border-rose-200";
    return "bg-blue-50 text-blue-700 border-blue-200";
  };

  return (
    <div className="w-full flex flex-col gap-6">

      {/* ── Profile hero ── */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="h-24 bg-gradient-to-r from-[#1A284F] to-[#2d4a8f]">
          {/* Year filter — top right of banner */}
          <div className="flex justify-end px-6 pt-4">
            <div className="relative">
              <button
                onClick={() => setYearOpen((o) => !o)}
                className="flex items-center gap-2 bg-white/15 hover:bg-white/25 text-white text-xs font-bold px-3 py-1.5 rounded-lg backdrop-blur-sm transition-colors border border-white/20"
              >
                <Calendar className="w-3.5 h-3.5" />
                {selectedYear}
                {isCurrent && <span className="text-[9px] bg-amber-400 text-white px-1.5 py-0.5 rounded-full font-bold ml-0.5">Current</span>}
                {!isCurrent && <span className="text-[9px] bg-green-400 text-white px-1.5 py-0.5 rounded-full font-bold ml-0.5">Final</span>}
                <ChevronDown className={`w-3.5 h-3.5 transition-transform ${yearOpen ? "rotate-180" : ""}`} />
              </button>
              {yearOpen && (
                <div className="absolute right-0 top-full mt-1 bg-white rounded-xl shadow-xl border border-gray-100 py-1 z-50 min-w-[140px]">
                  {(availableYearsNum.length > 0 ? availableYearsNum : AVAILABLE_YEARS).map((yr) => (
                    <button
                      key={yr}
                      onClick={() => { setSelectedYear(yr); setYearOpen(false); setExpandedModule(null); }}
                      className={`w-full flex items-center justify-between px-4 py-2.5 text-xs font-semibold hover:bg-gray-50 transition-colors ${selectedYear === yr ? "text-[#1A284F]" : "text-gray-600"}`}
                    >
                      <span>{yr}</span>
                      <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded-full ${yr === activeCycleYearNum ? "bg-amber-100 text-amber-600" : "bg-green-100 text-green-600"}`}>
                        {yr === activeCycleYearNum ? "Current" : "Final"}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
        <div className="px-8 pb-6">
          <div className="flex items-end gap-5 -mt-10 mb-4 flex-wrap">
            <div className="relative shrink-0">
              <button
                type="button"
                onClick={() => setPhotoLightboxOpen(true)}
                title={lang === "EN" ? "Click to enlarge profile photo" : "Klik untuk memperbesar foto profil"}
                className={`group/avatar relative w-20 h-20 rounded-2xl border-4 border-white flex items-center justify-center shadow-md overflow-hidden cursor-pointer transition-transform duration-200 hover:scale-[1.03] focus:outline-none focus:ring-2 focus:ring-[#1A284F]/40 ${
                  profilePhotoUrl ? "bg-gray-100" : profileAvatarBg
                }`}
              >
                {profilePhotoUrl ? (
                  <img
                    src={profilePhotoUrl}
                    alt={activeUser.name || USER.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span className="text-2xl font-bold text-white tracking-wider">{profileInitials}</span>
                )}
                <span className="pointer-events-none absolute inset-0 bg-black/0 group-hover/avatar:bg-black/25 transition-colors flex items-center justify-center">
                  <ZoomIn className="w-5 h-5 text-white opacity-0 group-hover/avatar:opacity-100 transition-opacity drop-shadow" />
                </span>
              </button>
            </div>
            <div className="flex-1 min-w-0 pt-12">
              <div className="flex items-center justify-between gap-4 flex-wrap">
                <div>
                  <h1 className="text-xl font-bold text-gray-900">{activeUser.name || USER.name}</h1>
                  <p className="text-sm text-gray-500">
                    {valOrDash(activeUser.position)}
                  </p>
                  <div className="flex items-center gap-2 mt-1.5">
                    <span
                      className={`inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold ${displayGradeBadge.className}`}
                      style={displayGradeBadge.style}
                    >
                      Grade {displayGrade}
                    </span>
                    <span className="text-xs text-gray-400">
                      {isCurrent ? "Current" : "Final"} Score:{" "}
                      <span className="font-bold text-gray-700">{formatPctVal(displayScore)}</span>
                    </span>
                    <span className="text-xs text-gray-300">·</span>
                    {isCurrent ? (
                      <span className="text-xs text-amber-600 font-medium flex items-center gap-1"><Clock className="w-3 h-3" /> In Progress</span>
                    ) : (
                      <span className="text-xs text-green-600 font-medium flex items-center gap-1"><CheckCircle2 className="w-3 h-3" /> Finalized</span>
                    )}
                  </div>
                </div>
                <div className="ml-auto flex items-center gap-2.5 flex-wrap shrink-0">
                  <button
                    type="button"
                    onClick={openEditProfileModal}
                    title={t("Edit profile photo, phone number, email, and join date")}
                    className="inline-flex items-center gap-2.5 px-3.5 py-2 rounded-xl bg-amber-50/80 hover:bg-amber-100/90 border border-amber-200/90 shadow-xs hover:shadow transition-all cursor-pointer group/editbtn"
                  >
                    <span className="w-7 h-7 rounded-lg bg-gradient-to-br from-amber-500 to-orange-500 text-white flex items-center justify-center shadow-xs transition-transform group-hover/editbtn:scale-105">
                      <Pencil className="w-3.5 h-3.5" />
                    </span>
                    <span className="text-xs font-bold text-[#1A284F]">{t("Edit Profile")}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 mt-4 pt-4 border-t border-slate-100">
            {[
              {
                icon: IdCard,
                title: t("Employee ID"),
                value: valOrDash(activeUser.employeeId),
                iconCls: "bg-blue-50 text-blue-600 border-blue-100",
              },
              {
                icon: Building2,
                title: t("Company Unit Name"),
                value: valOrDash(activeUser.company),
                iconCls: "bg-indigo-50 text-indigo-600 border-indigo-100",
              },
              {
                icon: Layers,
                title: t("Division"),
                value: valOrDash(activeUser.division),
                iconCls: "bg-slate-100 text-slate-700 border-slate-200",
              },
              {
                icon: Briefcase,
                title: t("Department"),
                value: valOrDash(activeUser.department),
                iconCls: "bg-sky-50 text-sky-600 border-sky-100",
              },
              {
                icon: GitBranch,
                title: t("Organization Section"),
                value: valOrDash(activeUser.bagian),
                iconCls: "bg-teal-50 text-teal-600 border-teal-100",
              },
              {
                icon: UserCheck,
                title: "Approver 1",
                value: formatApproverDisplay(profileAp1User, activeUser.regNoAp1),
                iconCls: "bg-emerald-50 text-emerald-600 border-emerald-100",
              },
              {
                icon: ShieldCheck,
                title: "Approver 2",
                value: formatApproverDisplay(profileAp2User, activeUser.regNoAp2),
                iconCls: "bg-cyan-50 text-cyan-700 border-cyan-100",
              },
              {
                icon: Phone,
                title: t("Phone Number"),
                value: valOrDash(activeUser.telegramNo),
                iconCls: "bg-amber-50 text-amber-600 border-amber-100",
              },
              {
                icon: Mail,
                title: "Email",
                value: valOrDash(activeUser.email),
                iconCls: "bg-rose-50 text-rose-600 border-rose-100",
              },
              {
                icon: Calendar,
                title: t("Length of Service"),
                value:
                  activeUser.joinDate && normalizeDateDDMMYYYY(activeUser.joinDate) !== "—"
                    ? `${computedLamaBekerja} (${normalizeDateDDMMYYYY(activeUser.joinDate)})`
                    : computedLamaBekerja,
                iconCls: "bg-emerald-50 text-emerald-700 border-emerald-200",
              },
            ].map(({ icon: Icon, title, value, iconCls }) => (
              <div
                key={title}
                className="flex items-start gap-2.5 rounded-xl border border-slate-100 bg-slate-50/55 px-3 py-2.5 transition-colors hover:bg-slate-50"
              >
                <div className={`w-8 h-8 rounded-lg border flex items-center justify-center shrink-0 mt-0.5 ${iconCls}`}>
                  <Icon className="w-4 h-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 leading-tight">
                    {title}
                  </p>
                  <p className="text-xs font-bold text-slate-800 truncate mt-0.5" title={value}>
                    {value}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Stat cards ── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        {/* Current / Final Score */}
        <div className="group relative overflow-hidden bg-gradient-to-br from-[#EAEFF9] via-[#F6F8FD] to-white border border-[#DCE3F2] rounded-2xl p-4 flex flex-col justify-between min-h-[126px] shadow-sm transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-lg">
          <div className="pointer-events-none absolute -right-5 -bottom-6 w-24 h-24 rounded-full bg-[#1E3A6E]/[0.05] transition-transform duration-500 ease-out group-hover:scale-125" />
          <div className="flex items-start justify-between gap-2 relative z-10">
            <div>
              <p className="text-xs font-medium text-gray-500">{isCurrent ? "Current Score" : "Final Score"}</p>
              <p className="text-2xl font-extrabold text-[#111827] leading-tight mt-0.5 tabular-nums">{formatPctVal(displayScore)}</p>
            </div>
            <div className="w-10 h-10 rounded-xl bg-[#1E3A6E] text-white flex items-center justify-center shrink-0 shadow-sm transition-transform duration-300 ease-out group-hover:scale-110 group-hover:-rotate-3">
              <Target className="w-5 h-5" />
            </div>
          </div>
          <div className="flex items-end justify-between gap-2 mt-4 relative z-10">
            <p className="text-[11px] text-gray-500 font-medium">Appraisal {selectedYear}</p>
            <svg className="w-14 h-5 shrink-0 transition-transform duration-300 ease-out group-hover:translate-x-0.5 group-hover:-translate-y-0.5" viewBox="0 0 64 24" fill="none">
              <path d="M2 20L16 14L26 17L40 9L50 12L62 5" stroke="#1E3A6E" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
        </div>

        {/* Current / Final Grade */}
        <div className="group relative overflow-hidden bg-gradient-to-br from-[#E6F4EE] via-[#F4FAF7] to-white border border-[#D3EBE1] rounded-2xl p-4 flex flex-col justify-between min-h-[126px] shadow-sm transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-lg">
          <div className="pointer-events-none absolute -right-5 -bottom-6 w-24 h-24 rounded-full bg-[#2D6A5B]/[0.05] transition-transform duration-500 ease-out group-hover:scale-125" />
          <div className="flex items-start justify-between gap-2 relative z-10">
            <div>
              <p className="text-xs font-medium text-gray-500">{isCurrent ? "Current Grade" : "Final Grade"}</p>
              <div className="mt-1">
                <span
                  className={`inline-flex items-center justify-center px-3 py-0.5 rounded-lg text-xl font-extrabold leading-tight ${displayGradeBadge.className}`}
                  style={displayGradeBadge.style}
                >
                  {displayGrade}
                </span>
              </div>
            </div>
            <div
              className="w-10 h-10 rounded-xl text-white flex items-center justify-center shrink-0 shadow-sm transition-transform duration-300 ease-out group-hover:scale-110 group-hover:-rotate-3"
              style={{ backgroundColor: displayGradeHex ?? "#2D6A5B" }}
            >
              <ClipboardCheck className="w-5 h-5" />
            </div>
          </div>
          <div className="flex items-end justify-between gap-2 mt-4 relative z-10">
            {isCurrent ? (
              <p className="text-[11px] text-gray-500 font-medium flex items-center gap-1"><Clock className="w-3 h-3 text-[#2D6A5B]" /> In Progress</p>
            ) : (
              <p className="text-[11px] text-gray-500 font-medium flex items-center gap-1"><CheckCircle2 className="w-3 h-3 text-[#2D6A5B]" /> Finalized</p>
            )}
            <svg className="w-14 h-5 shrink-0 transition-transform duration-300 ease-out group-hover:translate-x-0.5 group-hover:-translate-y-0.5" viewBox="0 0 64 24" fill="none">
              <path d="M2 20L16 14L26 17L40 9L50 12L62 5" stroke="#2D6A5B" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
        </div>

        {/* Modules Approved */}
        <div className="group relative overflow-hidden bg-gradient-to-br from-[#ECEFF8] via-[#F7F8FC] to-white border border-[#DDE2F0] rounded-2xl p-4 flex flex-col justify-between min-h-[126px] shadow-sm transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-lg">
          <div className="pointer-events-none absolute -right-5 -bottom-6 w-24 h-24 rounded-full bg-[#142546]/[0.05] transition-transform duration-500 ease-out group-hover:scale-125" />
          <div className="flex items-start justify-between gap-2 relative z-10">
            <div>
              <p className="text-xs font-medium text-gray-500">Modules</p>
              <p className="text-2xl font-extrabold text-[#111827] leading-tight mt-0.5">
                {dynamicModulesApproved}<span className="text-lg font-bold text-gray-400">/{dynamicModulesTotal}</span>
              </p>
            </div>
            <div className="w-10 h-10 rounded-xl bg-[#142546] text-white flex items-center justify-center shrink-0 shadow-sm transition-transform duration-300 ease-out group-hover:scale-110 group-hover:-rotate-3">
              <Users className="w-5 h-5" />
            </div>
          </div>
          <div className="flex items-end justify-between gap-2 mt-4 relative z-10">
            <p className="text-[11px] text-gray-500 font-medium">
              {isCurrent ? `${Math.max(0, dynamicModulesTotal - dynamicModulesApproved)} In Progress | ${dynamicModulesApproved} Done` : "All modules finalized"}
            </p>
            <svg className="w-14 h-5 shrink-0 transition-transform duration-300 ease-out group-hover:translate-x-0.5 group-hover:-translate-y-0.5" viewBox="0 0 64 24" fill="none">
              <path d="M2 20L16 14L26 17L40 9L50 12L62 5" stroke="#142546" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
        </div>

        {/* Last Updated */}
        <div className="group relative overflow-hidden bg-gradient-to-br from-[#FBECE5] via-[#FDF7F4] to-white border border-[#F2DCD2] rounded-2xl p-4 flex flex-col justify-between min-h-[126px] shadow-sm transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-lg">
          <div className="pointer-events-none absolute -right-5 -bottom-6 w-24 h-24 rounded-full bg-[#A85D43]/[0.05] transition-transform duration-500 ease-out group-hover:scale-125" />
          <div className="flex items-start justify-between gap-2 relative z-10">
            <div>
              <p className="text-xs font-medium text-gray-500">Last Updated</p>
              <p className="text-xl font-extrabold text-[#111827] leading-tight mt-0.5">{ownerLastUpdated}</p>
            </div>
            <div className="w-10 h-10 rounded-xl bg-[#A85D43] text-white flex items-center justify-center shrink-0 shadow-sm transition-transform duration-300 ease-out group-hover:scale-110 group-hover:-rotate-3">
              <Sparkles className="w-5 h-5" />
            </div>
          </div>
          <div className="flex items-end justify-between gap-2 mt-4 relative z-10">
            {isCurrent ? (
              <p className="text-[11px] text-gray-500 font-medium">Year-end: Dec {selectedYear}</p>
            ) : (
              <p className="text-[11px] text-gray-500 font-medium flex items-center gap-1"><CheckCircle2 className="w-3 h-3 text-[#A85D43]" /> Score locked</p>
            )}
            <svg className="w-14 h-5 shrink-0 transition-transform duration-300 ease-out group-hover:translate-x-0.5 group-hover:-translate-y-0.5" viewBox="0 0 64 24" fill="none">
              <path d="M2 20L16 14L26 17L40 9L50 12L62 5" stroke="#A85D43" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
        </div>
      </div>

      {/* ── Tabs ── */}
      <div className="flex gap-1 bg-gray-100 rounded-xl p-1 w-fit">
        {([
          { id: "overview", label: "Overview",         icon: Activity  },
          { id: "results",  label: "Module Results",   icon: Star      },
        ] as { id: Tab; label: string; icon: React.ElementType }[]).map(({ id, label, icon: Icon }) => (
          <button key={id} onClick={() => setTab(id)}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold transition-all ${
              tab === id ? "bg-white text-[#1A284F] shadow-sm" : "text-gray-500 hover:text-gray-700"
            }`}>
            <Icon className="w-3.5 h-3.5" />
            {t(label)}
          </button>
        ))}
      </div>

      {/* ── Tab: Overview ── */}
      {tab === "overview" && (
        <div className="flex flex-col gap-4">
          {/* Module score bars */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm px-6 py-5">
            <div className="flex items-center justify-between mb-5">
              <p className="text-xs font-bold text-gray-500 uppercase tracking-wide">Score by Module</p>
              {isCurrent ? (
                <span className="text-[10px] text-amber-600 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-full flex items-center gap-1"><Clock className="w-2.5 h-2.5" />In Progress — {selectedYear}</span>
              ) : (
                <span className="text-[10px] text-green-600 bg-green-50 border border-green-200 px-2 py-0.5 rounded-full flex items-center gap-1"><CheckCircle2 className="w-2.5 h-2.5" />Final Score — {selectedYear}</span>
              )}
            </div>
            <div className="flex flex-col gap-4">
              {activeModules.map(m => {
                const isIdfUnweighted =
                  m.module === "Inter-Department Feedback" && m.weight <= 0;
                const isIdfFullApproved =
                  m.module === "Inter-Department Feedback" && m.status === "approved";
                const modBarPres =
                  isIdfFullApproved && isIdfUnweighted
                    ? { className: "bg-gray-600", style: undefined }
                    : getGradeBarPresentation(m.grade, activeUser.company);
                const modGradeBadge = getGradeBadgePresentation(m.grade, activeUser.company);
                const barWidth =
                  isIdfFullApproved && isIdfUnweighted ? 100 : m.score;
                const isKpiModule = m.module === "KPI";
                const kpiProgress = isKpiModule && isCurrent ? lastFullyApprovedMonth(getKpiMonthVisuals(activeUser.employeeId)) : null;
                const kpiYtd = Boolean(kpiProgress && kpiProgress.count < 12);
                const idfTooltip = isIdfUnweighted
                  ? t("Inter-Department Feedback is not scored")
                  : kpiYtd && kpiProgress
                  ? kpiProgress.label
                    ? `${t("KPI YTD score — KPI Tracking fully approved through")} ${lang === "ID" ? monthNameId(kpiProgress.label) : kpiProgress.label} (${kpiProgress.count}/12 ${t("months")})`
                    : `${t("KPI YTD score — no fully approved KPI Tracking months")} (0/12 ${t("months")})`
                  : undefined;

                return (
                  <div
                    key={m.id}
                    title={idfTooltip}
                    className="relative group flex items-center gap-4"
                  >
                    <div className="flex items-center gap-2 w-52 shrink-0">
                      <m.icon className={`w-4 h-4 shrink-0 ${m.color}`} />
                      <span className="text-xs text-gray-700 font-medium truncate">{m.module}</span>
                      {kpiYtd && (
                        <span className="shrink-0 rounded-full border border-sky-200 bg-sky-50 px-1.5 py-0.5 text-[9px] font-bold text-sky-700">
                          YTD {kpiProgress?.count ?? 0}/12
                        </span>
                      )}
                    </div>
                    <div className="flex-1 bg-gray-100 rounded-full h-2.5 overflow-hidden">
                      <div
                        className={`${modBarPres.className} h-2.5 rounded-full transition-all`}
                        style={{ width: `${barWidth}%`, ...(modBarPres.style ?? {}) }}
                      />
                    </div>
                    <span className="text-xs font-bold text-gray-800 w-12 text-right tabular-nums">
                      {isIdfUnweighted ? "—" : formatPctVal(m.score)}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-md text-[10px] font-bold w-10 text-center ${modGradeBadge.className}`}
                      style={modGradeBadge.style}
                    >
                      {m.grade}
                    </span>
                    <span className="text-[10px] text-gray-400 w-24 text-right tabular-nums">
                      {isIdfUnweighted ? "—" : <>×{m.weight}% = <span className="font-semibold text-gray-600">{formatPctVal(m.weightedScore, 1)}</span></>}
                    </span>
                    {idfTooltip && (
                      <div
                        role="tooltip"
                        className="pointer-events-none invisible opacity-0 group-hover:visible group-hover:opacity-100 transition-opacity duration-150 absolute -top-9 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-lg bg-gray-800 px-3 py-1.5 text-[11px] font-medium text-white shadow-lg z-20"
                      >
                        {idfTooltip}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
            {/* Total */}
            <div className="mt-5 pt-4 border-t border-gray-100 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Star className="w-4 h-4 text-[#B88645]" />
                <span className="text-sm font-bold text-gray-700">{isCurrent ? "Current" : "Final"} Weighted Score</span>
                {isCurrent ? (
                  <span className="text-[10px] text-amber-600 font-medium bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-full flex items-center gap-1"><Clock className="w-2.5 h-2.5" />In Progress</span>
                ) : (
                  <span className="text-[10px] text-green-600 font-medium bg-green-50 border border-green-200 px-2 py-0.5 rounded-full flex items-center gap-1"><CheckCircle2 className="w-2.5 h-2.5" />Finalized</span>
                )}
              </div>
              <div className="flex items-center gap-3">
                <span className="text-2xl font-bold text-[#1A284F] tabular-nums">{formatPctVal(totalWeighted, 1)}</span>
                <span
                  className={`px-3 py-1 rounded-lg text-sm font-bold ${displayGradeBadge.className}`}
                  style={displayGradeBadge.style}
                >
                  {displayGrade}
                </span>
              </div>
            </div>
          </div>

          {/* Result summary cards */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm px-6 py-5">
            <p className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-4">Appraisal Result Summary</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {activeModules.map((m, idx) => {
                const tones: AnalyticsCardTone[] = ["navy", "terracotta", "emerald", "plum", "teal", "slate", "rose"];
                const tone = tones[idx % tones.length];
                const isIdfUnweighted = m.module === "Inter-Department Feedback" && m.weight <= 0;
                const cardGradeBadge = getGradeBadgePresentation(m.grade, activeUser.company);
                return (
                  <AnalyticsStatCard
                    key={m.id}
                    index={idx}
                    tone={tone}
                    title={m.module}
                    value={
                      <span className="inline-flex items-center gap-2">
                        <span className="tabular-nums">{isIdfUnweighted ? "—" : formatPctVal(m.score)}</span>
                        <span
                          className={`px-2 py-0.5 rounded-md text-xs font-bold ${cardGradeBadge.className}`}
                          style={cardGradeBadge.style}
                        >
                          {m.grade}
                        </span>
                      </span>
                    }
                    subtitle={isIdfUnweighted ? t("No score weight") : `Weight ${m.weight}% · Weighted ${formatPctVal(m.weightedScore, 1)}`}
                    icon={<m.icon className="w-4 h-4" />}
                  />
                );
              })}
            </div>
          </div>

          {/* Summary Note */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm px-6 py-5">
            <button
              type="button"
              onClick={() => setSummaryNoteOpen((v) => !v)}
              className={`w-full flex items-center gap-2 text-left ${summaryNoteOpen ? "mb-4" : ""}`}
              aria-expanded={summaryNoteOpen}
            >
              <StickyNote className="w-4 h-4 text-[#1A284F]" />
              <p className="text-xs font-bold text-gray-500 uppercase tracking-wide">Summary Note</p>
              <span className="text-[10px] font-semibold text-gray-500 bg-gray-100 px-2 py-0.5 rounded-full">
                {liveSummaryNotes.length}
              </span>
              <span className="ml-auto text-[10px] font-semibold text-gray-400 bg-gray-50 border border-gray-200 px-2 py-0.5 rounded-full">
                Appraisal {selectedYear}
              </span>
              <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform duration-200 ${summaryNoteOpen ? "rotate-180" : ""}`} />
            </button>
            {!summaryNoteOpen ? null : liveSummaryNotes.length === 0 ? (
              <div className="flex flex-col items-center gap-2 py-8 text-gray-300">
                <StickyNote className="w-8 h-8" />
                <p className="text-xs text-gray-400">{t("No Approver 1 or Approver 2 notes or comments for this period:")} {selectedYear}.</p>
              </div>
            ) : (
              <div className="flex flex-col gap-4">
                {liveSummaryNotes.map((note, i) => (
                  <div key={i} className="rounded-xl border border-slate-100 bg-slate-50/60 p-4">
                    <div className="flex items-start justify-between gap-3 mb-3 flex-wrap">
                      <div className="flex items-center gap-2.5 flex-wrap">
                        <div className="w-8 h-8 rounded-full bg-[#1A284F] flex items-center justify-center shrink-0">
                          <UserCheck className="w-4 h-4 text-white" />
                        </div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-200">
                            {note.approver}
                          </span>
                          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold bg-purple-50 text-purple-700 border border-purple-200">
                            {note.role}
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className={`text-[10px] font-semibold px-2.5 py-0.5 rounded-full border ${softModuleTagClass(note.module)}`}>
                          {note.module}
                        </span>
                        <span className="text-[10px] text-gray-400">{note.date}</span>
                      </div>
                    </div>
                    <p className="text-xs text-gray-700 leading-relaxed whitespace-pre-wrap"><RevisionNoteText value={note.note} /></p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ── Tab: Module Results ── */}
      {tab === "results" && (
        <div className="flex flex-col gap-3">
          {/* Module result cards */}
          {activeModules.map((m, idx) => {
            const expanded = expandedModule === m.id;
            const isIdfUnweighted = m.module === "Inter-Department Feedback" && m.weight <= 0;
            const modBarPres = getGradeBarPresentation(m.grade, activeUser.company);
            const modGradeBadge = getGradeBadgePresentation(m.grade, activeUser.company);
            return (
              <div key={m.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                <button
                  onClick={() => setExpandedModule(expanded ? null : m.id)}
                  className="w-full flex items-center gap-4 px-6 py-4 hover:bg-gray-50/50 transition-colors text-left"
                >
                  {/* Module index */}
                  <span className="w-6 h-6 rounded-full bg-gray-100 text-gray-500 text-xs font-bold flex items-center justify-center shrink-0">{idx + 1}</span>

                  {/* Icon */}
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border ${m.bg} ${m.border}`}>
                    <m.icon className={`w-5 h-5 ${m.color}`} />
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-bold text-gray-900">{m.module}</p>
                    <p className="text-xs text-gray-400">{m.submissionType} · Completed {m.completedDate}</p>
                  </div>

                  {/* Score bar */}
                  <div className="w-44 shrink-0 hidden md:block">
                    <div className="flex items-center gap-2">
                      <div className="flex-1 bg-gray-100 rounded-full h-2 overflow-hidden">
                        <div
                          className={`${modBarPres.className} h-2 rounded-full`}
                          style={{ width: `${m.score}%`, ...(modBarPres.style ?? {}) }}
                        />
                      </div>
                      <span className="text-xs font-bold text-gray-700 w-11 text-right tabular-nums">
                        {isIdfUnweighted ? "—" : formatPctVal(m.score)}
                      </span>
                    </div>
                  </div>

                  {/* Weight */}
                  <div className="text-right shrink-0 hidden lg:block w-24">
                    <p className="text-[10px] text-gray-400">Weight {m.weight}%</p>
                    <p className="text-xs font-semibold text-gray-600 tabular-nums">
                      {isIdfUnweighted ? "—" : `+${formatPctVal(m.weightedScore, 1)}`}
                    </p>
                  </div>

                  {/* Grade badge */}
                  <span
                    className={`px-3 py-1.5 rounded-lg text-sm font-bold shrink-0 ${modGradeBadge.className}`}
                    style={modGradeBadge.style}
                  >
                    {m.grade}
                  </span>

                  {/* Status + chevron */}
                  <div className="flex items-center gap-2 shrink-0">
                    {(() => {
                      const s = STATUS_META[m.status];
                      return (
                        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full border text-[10px] font-semibold ${s.bg} ${s.color} ${s.border}`}>
                          <Clock className="w-2.5 h-2.5" />
                          {t(s.label)}
                        </span>
                      );
                    })()}
                    <ChevronRight className={`w-4 h-4 text-gray-400 transition-transform ${expanded ? "rotate-90" : ""}`} />
                  </div>
                </button>

                {/* Expanded detail */}
                {expanded && (
                  <div className="px-6 pb-5 border-t border-gray-50">
                    <div className="pt-4 grid grid-cols-2 gap-6">
                      <div>
                        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Detail</p>
                        <p className="text-xs text-gray-600 leading-relaxed">{t(m.detail)}</p>

                        {m.subResults && (
                          <div className="mt-4 flex flex-col gap-2">
                            {m.subResults.map(sub => {
                              const subBarPres = getGradeBarPresentation(sub.grade, activeUser.company);
                              const subGradeBadge = getGradeBadgePresentation(sub.grade, activeUser.company);
                              return (
                                <div key={sub.label} className="flex items-center gap-3">
                                  <span className="text-xs text-gray-600 w-40 shrink-0">{sub.label}</span>
                                  <div className="flex-1 bg-gray-100 rounded-full h-1.5 overflow-hidden">
                                    <div
                                      className={`${subBarPres.className} h-1.5 rounded-full`}
                                      style={{ width: `${sub.score}%`, ...(subBarPres.style ?? {}) }}
                                    />
                                  </div>
                                  <span className="text-xs font-bold text-gray-700 w-11 text-right tabular-nums">{formatPctVal(sub.score)}</span>
                                  <span
                                    className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${subGradeBadge.className}`}
                                    style={subGradeBadge.style}
                                  >
                                    {sub.grade}
                                  </span>
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>

                      <div className="flex flex-col gap-3">
                        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Score Summary</p>
                        <div className="bg-gray-50 rounded-xl p-4 flex flex-col gap-2">
                          {[
                            ["Raw Score",       isIdfUnweighted ? "—" : formatPctVal(m.score)],
                            ["Grade",           m.grade],
                            ["Weight",          `${m.weight}%`],
                            ["Weighted Score",  isIdfUnweighted ? "—" : formatPctVal(m.weightedScore, 1)],
                            ["Completed Date",  m.completedDate],
                          ].map(([label, value]) => (
                            <div key={label} className="flex items-center justify-between text-xs">
                              <span className="text-gray-500">{label}</span>
                              <span
                                className={`font-semibold tabular-nums ${label === "Grade" ? `${modGradeBadge.className} px-2 py-0.5 rounded` : "text-gray-800"}`}
                                style={label === "Grade" ? modGradeBadge.style : undefined}
                              >
                                {value}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}

          {/* Weighted total */}
          <div className={`bg-white rounded-2xl border shadow-sm px-6 py-4 flex items-center justify-between ${isCurrent ? "border-amber-100" : "border-green-100"}`}>
            <div className="flex items-center gap-3">
              <Star className="w-5 h-5 text-[#B88645]" />
              <div>
                <p className="text-sm font-bold text-gray-800">{isCurrent ? "Current" : "Final"} Weighted Score</p>
                {isCurrent ? (
                  <p className="text-xs text-amber-500 flex items-center gap-1"><Clock className="w-3 h-3" /> Score updates as approvals complete</p>
                ) : (
                  <p className="text-xs text-green-600 flex items-center gap-1"><CheckCircle2 className="w-3 h-3" /> Score locked — {selectedYear} appraisal finalized</p>
                )}
              </div>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-3xl font-bold text-[#1A284F] tabular-nums">{formatPctVal(totalWeighted, 1)}</span>
              <span
                className={`px-4 py-2 rounded-xl text-lg font-black ${displayGradeBadge.className}`}
                style={displayGradeBadge.style}
              >
                {displayGrade}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* ── Modal Edit Profile (Foto Profile, No. Handphone, Email, Tanggal Masuk / Lama Bekerja) ── */}
      {editProfileOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4"
          onClick={() => {
            if (!savingProfile) setEditProfileOpen(false);
          }}
        >
          <div
            className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden border border-gray-100"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="px-6 py-4 bg-gradient-to-r from-[#1A284F] to-[#2a4580] text-white flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="w-9 h-9 rounded-xl bg-gradient-to-br from-amber-400 to-orange-500 text-white flex items-center justify-center shadow-sm shrink-0">
                  <Pencil className="w-4 h-4" />
                </span>
                <div>
                  <h3 className="text-sm sm:text-base font-bold leading-tight">{t("Edit Profile")}</h3>
                  <p className="text-[11px] text-blue-100 mt-0.5">
                    {activeUser.name} · {activeUser.position || "—"}
                  </p>
                </div>
              </div>
              <button
                type="button"
                disabled={savingProfile}
                onClick={() => setEditProfileOpen(false)}
                className="text-white/75 hover:text-white p-1"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Body */}
            <div className="p-6 space-y-4">
              {/* 1. Foto Profile */}
              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 flex items-center gap-4 flex-wrap">
                <div
                  className={`w-16 h-16 rounded-2xl border-2 border-white shadow flex items-center justify-center overflow-hidden shrink-0 ${
                    pendingPhotoPreview && !removePhotoRequested ? "bg-gray-100" : profileAvatarBg
                  }`}
                >
                  {pendingPhotoPreview && !removePhotoRequested ? (
                    <img
                      src={pendingPhotoPreview}
                      alt={activeUser.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span className="text-xl font-bold text-white tracking-wide">{profileInitials}</span>
                  )}
                </div>
                <div className="flex-1 min-w-[180px] space-y-2">
                  <div>
                    <p className="text-xs font-bold text-slate-800">{t("Profile Photo")}</p>
                    <p className="text-[11px] text-slate-500">{t("JPG, PNG, or WEBP format")}</p>
                  </div>
                  <input
                    ref={modalPhotoInputRef}
                    type="file"
                    accept="image/png,image/jpeg,image/webp,image/gif"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      e.target.value = "";
                      if (!file) return;
                      if (!file.type.startsWith("image/")) {
                        toast.error(t("Select an image file (JPG, PNG, or WEBP)."));
                        return;
                      }
                      setPendingPhotoFile(file);
                      setRemovePhotoRequested(false);
                      const reader = new FileReader();
                      reader.onload = () => {
                        if (typeof reader.result === "string") {
                          setPendingPhotoPreview(reader.result);
                        }
                      };
                      reader.readAsDataURL(file);
                    }}
                  />
                  <div className="flex items-center gap-2 flex-wrap">
                    <button
                      type="button"
                      onClick={() => modalPhotoInputRef.current?.click()}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#1A284F] hover:bg-[#131d3b] text-white text-xs font-semibold transition-colors cursor-pointer"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      {t(pendingPhotoPreview && !removePhotoRequested ? "Change Photo" : "Upload Photo")}
                    </button>
                    {pendingPhotoPreview && !removePhotoRequested && (
                      <button
                        type="button"
                        onClick={() => {
                          setPendingPhotoFile(null);
                          setPendingPhotoPreview(undefined);
                          setRemovePhotoRequested(true);
                        }}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white hover:bg-rose-50 text-rose-600 border border-rose-200 text-xs font-semibold transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        {t("Delete Photo")}
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* 2. No. Handphone */}
              <div>
                <label className="flex items-center gap-1.5 text-xs font-semibold text-gray-700 mb-1.5">
                  <Phone className="w-3.5 h-3.5 text-amber-600" />
                  {t("Phone Number")}
                </label>
                <input
                  type="text"
                  value={editPhone}
                  onChange={(e) => setEditPhone(e.target.value)}
                  placeholder={t("Example: +6281234567890 or 081234567890")}
                  className="w-full border border-gray-200 rounded-xl px-3.5 py-2 text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#1A284F]/20 focus:border-[#1A284F]"
                />
              </div>

              {/* 3. Email */}
              <div>
                <label className="flex items-center gap-1.5 text-xs font-semibold text-gray-700 mb-1.5">
                  <Mail className="w-3.5 h-3.5 text-rose-600" />
                  Email
                </label>
                <input
                  type="email"
                  value={editEmail}
                  onChange={(e) => setEditEmail(e.target.value)}
                  placeholder="nama@perusahaan.com"
                  className="w-full border border-gray-200 rounded-xl px-3.5 py-2 text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#1A284F]/20 focus:border-[#1A284F]"
                />
              </div>

              {/* 4. Lama Bekerja (Edit Tanggal Masuk) */}
              <div>
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <label className="flex items-center gap-1.5 text-xs font-semibold text-gray-700">
                    <Calendar className="w-3.5 h-3.5 text-emerald-700" />
                    {t("Join Date (Length of Service)")}
                  </label>
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[11px] font-bold">
                    {t("Length of Service")}: {computeTenureFromJoinDate(editJoinDate, t)}
                  </span>
                </div>
                <DatePickerID
                  value={editJoinDate}
                  onChange={(val) => setEditJoinDate(val)}
                  placeholder="DD/MM/YYYY"
                />
              </div>
            </div>

            {/* Footer */}
            <div className="px-6 py-4 border-t border-gray-100 bg-gray-50/70 flex items-center justify-end gap-2.5">
              <button
                type="button"
                disabled={savingProfile}
                onClick={() => setEditProfileOpen(false)}
                className="px-4 py-2 rounded-xl border border-gray-200 bg-white text-xs font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-50"
              >
                {t("Cancel")}
              </button>
              <button
                type="button"
                disabled={savingProfile}
                onClick={() => void handleSaveProfileEdits()}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#1A284F] hover:bg-[#131d3b] text-white text-xs font-semibold disabled:opacity-50"
              >
                <Save className="w-3.5 h-3.5" />
                {t(savingProfile ? "Saving..." : "Save Changes")}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Framed Profile Photo Lightbox Popup ── */}
      {photoLightboxOpen && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/75 backdrop-blur-xs p-4 sm:p-6"
          onClick={() => setPhotoLightboxOpen(false)}
        >
          <div
            className="relative w-full max-w-md rounded-3xl bg-white p-3.5 shadow-2xl ring-1 ring-white/20 animate-in fade-in zoom-in-95 duration-150"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setPhotoLightboxOpen(false)}
              aria-label={t("Close photo preview")}
              className="absolute -top-3 -right-3 z-10 w-9 h-9 rounded-full bg-[#1A284F] hover:bg-[#131d3b] text-white border-2 border-white shadow-lg flex items-center justify-center transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="rounded-2xl border-4 border-slate-100 bg-gradient-to-b from-slate-50 to-slate-100/80 p-2.5 shadow-inner">
              <div
                className={`relative w-full aspect-square max-h-[68vh] rounded-xl overflow-hidden flex items-center justify-center border border-slate-200/80 shadow-sm ${
                  profilePhotoUrl ? "bg-slate-900/5" : profileAvatarBg
                }`}
              >
                {profilePhotoUrl ? (
                  <img
                    src={profilePhotoUrl}
                    alt={activeUser.name || USER.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span className="text-7xl font-extrabold text-white tracking-wider select-none">
                    {profileInitials}
                  </span>
                )}
              </div>
            </div>

            <div className="px-2 pt-3.5 pb-1 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-sm font-bold text-[#1A284F] truncate">
                  {activeUser.name || USER.name}
                </p>
                <p className="text-xs text-slate-500 truncate">
                  {valOrDash(activeUser.position)} · {valOrDash(activeUser.company)}
                </p>
              </div>
              <span className="shrink-0 px-2.5 py-1 rounded-lg bg-slate-100 border border-slate-200 text-[11px] font-mono font-bold text-[#1A284F]">
                {valOrDash(activeUser.employeeId)}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
