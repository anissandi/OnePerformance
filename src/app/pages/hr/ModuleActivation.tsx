import React, { useState, useRef, useEffect, useCallback } from "react";
import { useSearchParams } from "react-router";
import { feedbackActivationError, loadFeedbackActivation, saveFeedbackActivation } from "../shared/feedbackActivationStore";
import { DatePickerID } from "../../components/DatePickerID";
import { createPortal } from "react-dom";
import {
  ChevronDown, Calendar, Lock, CheckCircle2, TrendingUp, Lightbulb,
  ClipboardList, Briefcase, FolderKanban, MessageSquare, X, Check, ShieldCheck, Layers,
  ArrowLeft, ChevronRight, Building2, Users,
} from "lucide-react";
import { Dialog, DialogContent, DialogTitle } from "../../components/ui/dialog";
import { loadPersistedState, refreshKvKeysFromBackend, safeGetLocalRaw, safeSetLocalJson, savePersistedState } from "../../services/supabaseClient";
import { ANALYTICS_CARD_TONES, type AnalyticsCardTone } from "../../components/AnalyticsStatCard";
import {
  canonicalizeCompanyUnitName,
  getActiveUser,
  getGroupNameForUnit,
  isDirectorRoleOrGrouping,
  isExcludedFromAppraisalCalibration,
  loadManagedUsers,
  SAMBU_GROUP_COMPANIES,
  useAuthStore,
} from "../../store/authStore";
import {
  MASTER_COMPANY_UPDATED_EVENT,
  getMasterCompanyGroups,
  type DynamicCompanyGroup,
} from "./settings/masterCompanyStore";

export interface KpiHierarchyValidationChecklist {
  kpiGroupValidated: boolean;
  allowParallelKpiUnit: boolean;
  kpiUnitAndDirectorValidated: boolean;
  allowParallelKpiGm: boolean;
  kpiGmValidated: boolean;
  allowParallelKpiDivision: boolean;
  kpiDivisionValidated: boolean;
  allowParallelKpiDepartmentBelow: boolean;
}

export const DEFAULT_KPI_VALIDATION_CHECKLIST: KpiHierarchyValidationChecklist = {
  kpiGroupValidated: true,
  allowParallelKpiUnit: true,
  kpiUnitAndDirectorValidated: true,
  allowParallelKpiGm: true,
  kpiGmValidated: true,
  allowParallelKpiDivision: true,
  kpiDivisionValidated: true,
  allowParallelKpiDepartmentBelow: true,
};

export function resolveModuleActivationGroupName(groupOrCompany?: string | null): string {
  const raw = String(groupOrCompany ?? "").trim();
  const groups = getMasterCompanyGroups();
  if (raw) {
    const exactGrp = groups.find(
      (g) => g.name.toLowerCase() === raw.toLowerCase() || g.slug.toLowerCase() === raw.toLowerCase(),
    );
    if (exactGrp) return exactGrp.name;
    const byUnit = getGroupNameForUnit(raw);
    if (byUnit) return byUnit;
  }
  try {
    const activeComp = getActiveUser()?.company;
    if (activeComp) return getGroupNameForUnit(activeComp);
  } catch {
    // ignore
  }
  return groups[0]?.name ?? "RSUP Group";
}

export function loadKpiValidationChecklist(
  year = "2026",
  groupOrCompany?: string | null,
): KpiHierarchyValidationChecklist {
  const targetGroup = resolveModuleActivationGroupName(groupOrCompany);
  const legacy = loadPersistedState<Partial<KpiHierarchyValidationChecklist>>(
    `pa_kpi_validation_checklist_${year}`,
    DEFAULT_KPI_VALIDATION_CHECKLIST,
  );
  const byGroup = loadPersistedState<Record<string, Partial<KpiHierarchyValidationChecklist>>>(
    `pa_kpi_validation_checklist_by_group_${year}`,
    {},
  );
  const groupSlice =
    byGroup[targetGroup] ??
    Object.entries(byGroup).find(([k]) => k.toLowerCase() === targetGroup.toLowerCase())?.[1] ??
    {};
  return {
    ...DEFAULT_KPI_VALIDATION_CHECKLIST,
    ...legacy,
    ...groupSlice,
  };
}

export function saveKpiValidationChecklist(
  year: string,
  next: KpiHierarchyValidationChecklist,
  groupOrCompany?: string | null,
): void {
  const targetGroup = resolveModuleActivationGroupName(groupOrCompany);
  const existingByGroup = loadPersistedState<Record<string, KpiHierarchyValidationChecklist>>(
    `pa_kpi_validation_checklist_by_group_${year}`,
    {},
  );
  const updatedByGroup: Record<string, KpiHierarchyValidationChecklist> = {
    ...existingByGroup,
    [targetGroup]: next,
  };
  safeSetLocalJson(`pa_kpi_validation_checklist_by_group_${year}`, updatedByGroup);
  savePersistedState(`pa_kpi_validation_checklist_by_group_${year}`, updatedByGroup, {
    kind: "kv-state",
    stateKey: `pa_kpi_validation_checklist_by_group_${year}`,
    stateValue: updatedByGroup,
    audit: {
      action: "Update",
      module: "Module Activation",
      subModule: "KPI Hierarchy & Parallel Checklist",
      description: `Updated KPI Hierarchy Validation & Parallel Creation Checklist (${year}) for ${targetGroup}`,
    },
  });
  window.dispatchEvent(new Event("pa-module-activation-updated"));
}

export interface LiveTimelineSegment {
  start: number;
  end: number;
  color: string;
  phase: string;
  startDate: string;
  endDate: string;
  status: "done" | "in-progress" | "not-started";
}

export interface LiveTimelineRow {
  id: string;
  label: string;
  filterModuleLabel: string;
  status: "done" | "in-progress" | "not-started";
  segments: LiveTimelineSegment[];
}

const SHORT_MONTHS_ID = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];

function fmtShortRange(startIso: string, endIso: string): string {
  if (!startIso && !endIso) return "Belum diatur";
  const fmtOne = (iso: string) => {
    if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return iso || "—";
    const [y, m, d] = iso.split("-");
    return `${d}/${m}/${y}`;
  };
  if (startIso && endIso) return `${fmtOne(startIso)} - ${fmtOne(endIso)}`;
  return fmtOne(startIso || endIso);
}

function isoToMonthSlot(iso: string, baseYear: number): number | null {
  if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return null;
  const [yStr, mStr] = iso.split("-");
  const y = parseInt(yStr, 10);
  const m = parseInt(mStr, 10) - 1;
  if (!Number.isFinite(y) || !Number.isFinite(m)) return null;
  const offset = (y - baseYear) * 12 + m;
  return Math.max(0, Math.min(13, offset));
}

export function loadLiveModuleActivationList(
  selectedYear = "2026",
  groupOrCompany?: string | null,
): Module[] {
  const targetGroup = resolveModuleActivationGroupName(groupOrCompany);
  const legacySaved = loadPersistedState<Record<string, Partial<Module>>>(
    `pa_module_activation_${selectedYear}`,
    {},
  );
  const byGroupSaved = loadPersistedState<Record<string, Record<string, Partial<Module>>>>(
    `pa_module_activation_by_group_${selectedYear}`,
    {},
  );
  const groupSaved =
    byGroupSaved[targetGroup] ??
    Object.entries(byGroupSaved).find(([k]) => k.toLowerCase() === targetGroup.toLowerCase())?.[1] ??
    {};
  const saved: Record<string, Partial<Module>> = {
    ...legacySaved,
    ...groupSaved,
  };
  const validMonths = new Set(["1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "11", "12"]);
  return INITIAL_MODULES.map((module) => ({
    ...module,
    ...saved[module.id],
    ...(module.id === "smart-goals-setting"
      ? {
          minGoalsByUnit: (() => {
            const rawMap = saved[module.id]?.minGoalsByUnit;
            if (!rawMap || typeof rawMap !== "object" || Array.isArray(rawMap)) return undefined;
            const out: Record<string, number> = {};
            for (const [unitKey, countVal] of Object.entries(rawMap)) {
              const canon = canonicalizeCompanyUnitName(unitKey);
              if (!canon) continue;
              out[canon] = normalizeSmartGoalsMinCount(countVal, 3);
            }
            return Object.keys(out).length > 0 ? out : undefined;
          })(),
        }
      : {}),
    ...(module.id === "inter-department-feedback" ? loadFeedbackActivation(selectedYear, targetGroup) : {}),
    ...(module.id === "kpi-measurement"
      ? {
          backlogMonths: Array.isArray(saved[module.id]?.backlogMonths)
            ? Array.from(
                new Set(
                  saved[module.id]!.backlogMonths!
                    .map((m) => String(m).trim())
                    .filter((month) => validMonths.has(month)),
                ),
              ).sort((a, b) => Number(a) - Number(b))
            : [],
          dateLockPerMonth: /^(?:[1-9]|1[0-9]|2[0-8])$/.test(saved[module.id]?.dateLockPerMonth ?? "")
            ? saved[module.id]!.dateLockPerMonth
            : "",
        }
      : {}),
    id: module.id,
    label: module.label,
    icon: module.icon,
  }));
}

export function buildLiveTimelineRowsFromActivation(
  selectedYear = "2026",
  groupOrCompany?: string | null,
): {
  rows: LiveTimelineRow[];
  todayMonthSlot: number;
  todayLabel: string;
} {
  const baseYear = parseInt(selectedYear, 10) || 2026;
  const modules = loadLiveModuleActivationList(selectedYear, groupOrCompany);
  const now = new Date();
  const todayIso = now.toISOString().slice(0, 10);
  const todaySlot = isoToMonthSlot(todayIso, baseYear) ?? now.getMonth();
  const todayLabel = `${String(now.getDate()).padStart(2, "0")}/${String(now.getMonth() + 1).padStart(2, "0")}/${now.getFullYear()}`;

  const FILTER_LABEL_BY_ID: Record<string, string> = {
    "kpi-setting": "KPI (Setting)",
    "smart-goals-setting": "SMART Goals (Setting)",
    "kpi-measurement": "KPI (Tracking)",
    "smart-goals-measurement": "SMART Goals (Tracking)",
    "appraisal-form": "Appraisal Form",
    "managerial-skill": "Managerial Skill",
    "project": "Project OJS",
    "inter-department-feedback": "Inter-Department Feedback",
    "management-interview": "Management Interview",
  };

  const ORDER_IDS = [
    "kpi-setting",
    "smart-goals-setting",
    "kpi-measurement",
    "smart-goals-measurement",
    "appraisal-form",
    "managerial-skill",
    "project",
    "inter-department-feedback",
    "management-interview",
  ];

  const rows: LiveTimelineRow[] = ORDER_IDS.map((id) => {
    const mod = modules.find((m) => m.id === id);
    const startDate = mod?.startDate ?? "";
    const endDate = mod?.endDate ?? "";
    const active = Boolean(mod?.active);

    let status: "done" | "in-progress" | "not-started" = "not-started";
    if (startDate && endDate) {
      if (todayIso > endDate) {
        status = "done";
      } else if (active && todayIso >= startDate && todayIso <= endDate) {
        status = "in-progress";
      } else if (active) {
        status = "in-progress";
      }
    } else if (active) {
      status = "in-progress";
    }

    const sSlot = isoToMonthSlot(startDate, baseYear);
    const eSlot = isoToMonthSlot(endDate, baseYear);
    const start = sSlot ?? 0;
    const end = eSlot !== null ? Math.max(start, eSlot) : start;
    const color =
      status === "done"
        ? "#10b981"
        : status === "in-progress"
        ? "#f97316"
        : "#9ca3af";
    const phaseLabel =
      startDate && endDate
        ? fmtShortRange(startDate, endDate)
        : active
        ? "Active (Tanggal belum diatur)"
        : "Not Started";

    return {
      id,
      label: mod?.label ?? id,
      filterModuleLabel: FILTER_LABEL_BY_ID[id] ?? mod?.label ?? id,
      status,
      segments:
        startDate && endDate
          ? [
              {
                start,
                end,
                color,
                phase: phaseLabel,
                startDate,
                endDate,
                status,
              },
            ]
          : [],
    };
  });

  return { rows, todayMonthSlot: todaySlot, todayLabel };
}

export function getActiveAppraisalYear(): string {
  try {
    const raw = safeGetLocalRaw("pa_cycle_mgmt_v1");
    if (raw) {
      const parsed = JSON.parse(raw) as {
        activeCycleYear?: string | number;
        isCycleClosed?: boolean;
        initialized2027?: boolean;
      };
      if (parsed?.activeCycleYear && /^\d{4}$/.test(String(parsed.activeCycleYear).trim())) {
        return String(parsed.activeCycleYear).trim();
      }
      if (parsed?.isCycleClosed && parsed?.initialized2027) {
        return "2027";
      }
    }
  } catch {
    // ignore
  }
  const curYear = new Date().getFullYear();
  return String(Math.max(2026, curYear));
}

export function buildLiveCycleStepsFromActivation(
  selectedYear = getActiveAppraisalYear(),
  groupOrCompany?: string | null,
): Array<{
  label: string;
  date: string;
  dateRange: string;
  status: "Completed" | "On Progress" | "Not Started";
}> {
  const modules = loadLiveModuleActivationList(selectedYear, groupOrCompany);
  const byId = Object.fromEntries(modules.map((m) => [m.id, m]));
  const todayIso = new Date().toISOString().slice(0, 10);

  const evalStep = (modIds: string[], fallbackQuarter: string) => {
    const list = modIds.map((id) => byId[id]).filter(Boolean);
    const starts = list.map((m) => m.startDate).filter(Boolean).sort();
    const ends = list.map((m) => m.endDate).filter(Boolean).sort();
    const startIso = starts[0] ?? "";
    const endIso = ends[ends.length - 1] ?? "";
    const anyActive = list.some((m) => m.active);

    let status: "Completed" | "On Progress" | "Not Started" = "Not Started";
    if (endIso && todayIso > endIso) {
      status = "Completed";
    } else if (anyActive || (startIso && endIso && todayIso >= startIso && todayIso <= endIso)) {
      status = "On Progress";
    }

    return {
      date: fallbackQuarter,
      dateRange: fmtShortRange(startIso, endIso),
      status,
    };
  };

  const s1 = evalStep(["kpi-setting", "smart-goals-setting"], "Setting Phase");
  const s2 = evalStep(["kpi-measurement", "smart-goals-measurement", "project"], "Measurement Phase");
  const s3 = evalStep(["appraisal-form", "managerial-skill", "inter-department-feedback"], "Evaluation Phase");
  const s4 = evalStep(["management-interview"], "Year-End Dialogue");

  return [
    { label: "Setting (KPI & SMART Goals)", ...s1 },
    { label: "Measurement (Tracking KPI & SMART Goals)", ...s2 },
    { label: "Performance Evaluation & Feedback", ...s3 },
    { label: "Management Interview & Calibration", ...s4 },
  ];
}

// ─── Constants ────────────────────────────────────────────────────────────────

const POSITION_OPTIONS = [
  "Top Management",
  "General Manager",
  "Kepala/Wakil Kepala Divisi",
  "Kepala/Wakil Kepala Departemen",
  "Kepala/Wakil Kepala Bagian",
  "Kepala/Wakil Kepala Seksi Operational",
  "Operasional",
  "All",
];

const YEARS = ["2026"];

interface Module {
  id: string;
  label: string;
  icon: React.ElementType;
  description: string;
  active: boolean;
  startDate: string;
  endDate: string;
  dateLockPerMonth?: string;
  backlogMonths?: string[];
  backlogEndDate?: string;
  /** Khusus Sambu Group: jumlah minimal SMART Goals (1–5) per Unit Usaha */
  minGoalsByUnit?: Record<string, number>;
  activationFor: string[];
}

export function normalizeSmartGoalsMinCount(val: unknown, fallback = 3): number {
  const n = Math.round(Number(val));
  if (!Number.isFinite(n) || n < 1 || n > 5) return fallback;
  return n;
}

/**
 * Mengambil jumlah minimal SMART Goals untuk karyawan sesuai Unit Usahanya:
 * - Sambu Group: mengikuti setup "Jumlah Minimal SMART Goals" (1–5) per Unit Usaha di `/modules` (default 3 jika belum diatur).
 * - RSUP Group (dan group lainnya): tetap minimal 3 Goals sesuai aturan sistem.
 */
export function getMinimumSmartGoalsForCompanyUnit(
  companyUnit?: string | null,
  year = "2026",
): number {
  const cleanUnit = canonicalizeCompanyUnitName(companyUnit ?? "");
  if (!cleanUnit) return 3;
  const grpName = resolveModuleActivationGroupName(cleanUnit);
  const isSambuUnit =
    grpName.trim().toLowerCase() === "sambu group" ||
    (SAMBU_GROUP_COMPANIES as readonly string[]).some(
      (u) => canonicalizeCompanyUnitName(u).toLowerCase() === cleanUnit.toLowerCase(),
    );
  if (!isSambuUnit) return 3;
  const sambuModules = loadLiveModuleActivationList(year, "Sambu Group");
  const sgSetting = sambuModules.find((m) => m.id === "smart-goals-setting");
  const map = sgSetting?.minGoalsByUnit;
  if (!map || typeof map !== "object") return 3;
  if (typeof map[cleanUnit] === "number") {
    return normalizeSmartGoalsMinCount(map[cleanUnit], 3);
  }
  const hit = Object.entries(map).find(
    ([k]) => canonicalizeCompanyUnitName(k).toLowerCase() === cleanUnit.toLowerCase(),
  );
  return hit ? normalizeSmartGoalsMinCount(hit[1], 3) : 3;
}

const INITIAL_MODULES: Module[] = [
  {
    id: "kpi-setting",
    label: "KPI · Setting",
    icon: TrendingUp,
    description: "Jadwal penyusunan dan pengesahan KPI",
    active: true,
    startDate: "2026-01-02",
    endDate: "2026-01-31",
    activationFor: ["All"],
  },
  {
    id: "smart-goals-setting",
    label: "SMART Goals · Setting",
    icon: Lightbulb,
    description: "Jadwal penyusunan dan pengesahan SMART Goals",
    active: true,
    startDate: "2026-01-02",
    endDate: "2026-01-31",
    activationFor: ["All"],
  },
  {
    id: "kpi-measurement",
    label: "KPI · Measurement",
    icon: TrendingUp,
    description: "Jadwal KPI tracking dan pengesahan hasil pengukuran",
    active: false,
    startDate: "",
    endDate: "",
    dateLockPerMonth: "",
    activationFor: ["All"],
  },
  {
    id: "smart-goals-measurement",
    label: "SMART Goals · Measurement",
    icon: Lightbulb,
    description: "Jadwal evaluasi dan pengesahan SMART Goals",
    active: false,
    startDate: "",
    endDate: "",
    activationFor: ["All"],
  },
  {
    id: "appraisal-form",
    label: "Appraisal Form",
    icon: ClipboardList,
    description: "Behavioural competency self-assessment and supervisor evaluation",
    active: false,
    startDate: "2026-02-01",
    endDate: "2026-07-31",
    activationFor: [],
  },
  {
    id: "managerial-skill",
    label: "Managerial Skill",
    icon: Briefcase,
    description: "Managerial competency assessment for supervisor level and above",
    active: false,
    startDate: "2026-02-01",
    endDate: "2026-07-31",
    activationFor: [
      "Top Management",
      "General Manager",
      "Kepala/Wakil Kepala Divisi",
      "Kepala/Wakil Kepala Departemen",
    ],
  },
  {
    id: "project",
    label: "Project Outside Job Scope",
    icon: FolderKanban,
    description: "Project Outside Job Scope registration and measurement tracking",
    active: false,
    startDate: "2026-01-02",
    endDate: "2026-07-31",
    activationFor: [],
  },
  {
    id: "inter-department-feedback",
    label: "Inter-Department Feedback",
    icon: MessageSquare,
    description: "Nominasi 3 pemberi feedback, feedback anonim, summary, dan tindak lanjut approver",
    active: false,
    startDate: "",
    endDate: "",
    activationFor: ["All"],
  },
  {
    id: "management-interview",
    label: "Management Interview",
    icon: MessageSquare,
    description: "Final-stage management interview scheduling and scoring",
    active: false,
    startDate: "2026-09-01",
    endDate: "2026-11-30",
    activationFor: [],
  },
];

// ─── Multi-select dropdown ────────────────────────────────────────────────────

function MultiSelectDropdown({
  selected,
  onChange,
  disabled,
}: {
  selected: string[];
  onChange: (val: string[]) => void;
  disabled?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [dropdownStyle, setDropdownStyle] = useState<React.CSSProperties>({});
  const triggerRef = useRef<HTMLButtonElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Position the portal dropdown under the trigger button
  const updatePosition = useCallback(() => {
    if (!triggerRef.current) return;
    const rect = triggerRef.current.getBoundingClientRect();
    const spaceBelow = window.innerHeight - rect.bottom;
    const dropdownHeight = Math.min(POSITION_OPTIONS.length * 44, 360);
    const showAbove = spaceBelow < dropdownHeight + 8;
    setDropdownStyle({
      position: "fixed",
      left: rect.left,
      width: rect.width,
      zIndex: 9999,
      ...(showAbove
        ? { bottom: window.innerHeight - rect.top + 4 }
        : { top: rect.bottom + 4 }),
    });
  }, []);

  useEffect(() => {
    if (!open) return;
    updatePosition();
    window.addEventListener("scroll", updatePosition, true);
    window.addEventListener("resize", updatePosition);
    return () => {
      window.removeEventListener("scroll", updatePosition, true);
      window.removeEventListener("resize", updatePosition);
    };
  }, [open, updatePosition]);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      const target = e.target as Node;
      if (
        containerRef.current?.contains(target) ||
        (document.getElementById("ms-portal")?.contains(target))
      ) return;
      setOpen(false);
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  const toggle = (option: string) => {
    if (option === "All") {
      onChange(selected.includes("All") ? [] : ["All"]);
      return;
    }
    const without = selected.filter((s) => s !== "All");
    if (without.includes(option)) {
      onChange(without.filter((s) => s !== option));
    } else {
      const next = [...without, option];
      const nonAllOptions = POSITION_OPTIONS.filter((o) => o !== "All");
      onChange(next.length === nonAllOptions.length ? ["All"] : next);
    }
  };

  const displayText =
    selected.length === 0
      ? "Select positions…"
      : selected.includes("All")
      ? "All Positions"
      : selected.length === 1
      ? selected[0]
      : `${selected.length} positions selected`;

  const dropdownList = (
    <div
      id="ms-portal"
      style={{ ...dropdownStyle, maxHeight: 360, overflowY: "auto" }}
      className="bg-white border border-gray-200 rounded-xl shadow-xl"
    >
      {POSITION_OPTIONS.map((opt) => {
        const isChecked = selected.includes(opt) || (opt !== "All" && selected.includes("All"));
        return (
          <button
            key={opt}
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => toggle(opt)}
            className={`w-full flex items-center gap-3 px-4 py-3 text-sm text-left transition-colors ${
              isChecked ? "bg-[#1A284F]/5 text-[#1A284F] font-semibold" : "text-gray-700 hover:bg-gray-50"
            } ${opt === "All" ? "border-t border-gray-100" : ""}`}
          >
            <span
              className={`w-4 h-4 rounded border-2 flex items-center justify-center shrink-0 transition-colors ${
                isChecked ? "bg-[#1A284F] border-[#1A284F]" : "border-gray-300"
              }`}
            >
              {isChecked && <Check className="w-2.5 h-2.5 text-white" />}
            </span>
            {opt}
          </button>
        );
      })}
    </div>
  );

  return (
    <div ref={containerRef}>
      <button
        ref={triggerRef}
        type="button"
        disabled={disabled}
        onClick={() => { if (!disabled) { updatePosition(); setOpen((o) => !o); } }}
        className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-lg border text-sm transition-colors ${
          disabled
            ? "bg-gray-50 border-gray-200 text-gray-400 cursor-not-allowed"
            : open
            ? "bg-white border-[#1A284F] text-gray-700 cursor-pointer"
            : "bg-white border-gray-200 text-gray-700 hover:border-[#1A284F] cursor-pointer"
        }`}
      >
        <span className={selected.length === 0 ? "text-gray-400" : ""}>{displayText}</span>
        <ChevronDown className={`w-4 h-4 shrink-0 text-gray-400 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>

      {/* Selected chips */}
      {selected.length > 0 && !selected.includes("All") && (
        <div className="flex flex-wrap gap-1.5 mt-2">
          {selected.map((s) => (
            <span
              key={s}
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[#1A284F]/10 text-[#1A284F]"
            >
              {s}
              {!disabled && (
                <button
                  type="button"
                  onClick={(e) => { e.stopPropagation(); toggle(s); }}
                  className="hover:text-red-500 transition-colors"
                >
                  <X className="w-2.5 h-2.5" />
                </button>
              )}
            </span>
          ))}
        </div>
      )}

      {open && createPortal(dropdownList, document.body)}
    </div>
  );
}

// ─── Module Card ──────────────────────────────────────────────────────────────

const MODULE_SOFT_THEMES: Record<string, {
  cardBorder: string;
  headerBg: string;
  iconBg: string;
  iconText: string;
  topBar: string;
  bodyTint: string;
}> = {
  "kpi-setting": {
    cardBorder: "border-blue-100/90 hover:border-blue-200",
    headerBg: "bg-gradient-to-r from-blue-50/90 via-indigo-50/40 to-white",
    iconBg: "bg-blue-600",
    iconText: "text-white",
    topBar: "bg-gradient-to-r from-blue-500 to-indigo-500",
    bodyTint: "bg-gradient-to-b from-white to-blue-50/20",
  },
  "smart-goals-setting": {
    cardBorder: "border-amber-100/90 hover:border-amber-200",
    headerBg: "bg-gradient-to-r from-amber-50/90 via-orange-50/35 to-white",
    iconBg: "bg-amber-500",
    iconText: "text-white",
    topBar: "bg-gradient-to-r from-amber-400 to-orange-400",
    bodyTint: "bg-gradient-to-b from-white to-amber-50/20",
  },
  "kpi-measurement": {
    cardBorder: "border-sky-100/90 hover:border-sky-200",
    headerBg: "bg-gradient-to-r from-sky-50/90 via-cyan-50/40 to-white",
    iconBg: "bg-sky-600",
    iconText: "text-white",
    topBar: "bg-gradient-to-r from-sky-500 to-cyan-500",
    bodyTint: "bg-gradient-to-b from-white to-sky-50/20",
  },
  "smart-goals-measurement": {
    cardBorder: "border-emerald-100/90 hover:border-emerald-200",
    headerBg: "bg-gradient-to-r from-emerald-50/90 via-teal-50/40 to-white",
    iconBg: "bg-emerald-600",
    iconText: "text-white",
    topBar: "bg-gradient-to-r from-emerald-500 to-teal-500",
    bodyTint: "bg-gradient-to-b from-white to-emerald-50/20",
  },
  "appraisal-form": {
    cardBorder: "border-violet-100/90 hover:border-violet-200",
    headerBg: "bg-gradient-to-r from-violet-50/90 via-purple-50/40 to-white",
    iconBg: "bg-violet-600",
    iconText: "text-white",
    topBar: "bg-gradient-to-r from-violet-500 to-purple-500",
    bodyTint: "bg-gradient-to-b from-white to-violet-50/20",
  },
  "managerial-skill": {
    cardBorder: "border-rose-100/90 hover:border-rose-200",
    headerBg: "bg-gradient-to-r from-rose-50/85 via-pink-50/35 to-white",
    iconBg: "bg-rose-600",
    iconText: "text-white",
    topBar: "bg-gradient-to-r from-rose-500 to-pink-500",
    bodyTint: "bg-gradient-to-b from-white to-rose-50/20",
  },
  "project-ojs": {
    cardBorder: "border-teal-100/90 hover:border-teal-200",
    headerBg: "bg-gradient-to-r from-teal-50/90 via-emerald-50/35 to-white",
    iconBg: "bg-teal-600",
    iconText: "text-white",
    topBar: "bg-gradient-to-r from-teal-500 to-cyan-500",
    bodyTint: "bg-gradient-to-b from-white to-teal-50/20",
  },
  "inter-department-feedback": {
    cardBorder: "border-indigo-100/90 hover:border-indigo-200",
    headerBg: "bg-gradient-to-r from-indigo-50/90 via-slate-50/50 to-white",
    iconBg: "bg-indigo-600",
    iconText: "text-white",
    topBar: "bg-gradient-to-r from-indigo-500 to-blue-500",
    bodyTint: "bg-gradient-to-b from-white to-indigo-50/20",
  },
};

const DEFAULT_MODULE_THEME = MODULE_SOFT_THEMES["kpi-setting"];

function ModuleCard({
  module,
  groupName,
  groupUnitNames,
  onChange,
  onActivateClick,
  onDeactivateClick,
}: {
  module: Module;
  groupName?: string;
  groupUnitNames?: string[];
  onChange: (id: string, patch: Partial<Module>) => void;
  onActivateClick: (id: string) => void;
  onDeactivateClick: (id: string) => void;
}) {
  const Icon = module.icon;
  const feedbackDateError = module.id === "inter-department-feedback"
    ? feedbackActivationError({ active: module.active, startDate: module.startDate, endDate: module.endDate })
    : "";
  const theme = MODULE_SOFT_THEMES[module.id] ?? DEFAULT_MODULE_THEME;
  const isSambuSmartGoalsSetting =
    module.id === "smart-goals-setting" &&
    String(groupName ?? "").trim().toLowerCase() === "sambu group";
  const sambuUnitOptions = React.useMemo(() => {
    const rawUnits =
      groupUnitNames && groupUnitNames.length > 0
        ? groupUnitNames
        : [...SAMBU_GROUP_COMPANIES];
    return Array.from(new Set(rawUnits.map((u) => canonicalizeCompanyUnitName(u)).filter(Boolean)));
  }, [groupUnitNames]);
  const [selectedSambuUnit, setSelectedSambuUnit] = useState<string>(
    () => sambuUnitOptions[0] ?? "PT Pulau Sambu (Jakarta)",
  );
  useEffect(() => {
    if (sambuUnitOptions.length > 0 && !sambuUnitOptions.includes(selectedSambuUnit)) {
      setSelectedSambuUnit(sambuUnitOptions[0]);
    }
  }, [sambuUnitOptions, selectedSambuUnit]);

  return (
    <div className={`rounded-2xl shadow-sm border transition-all duration-200 overflow-hidden ${module.active ? `${theme.cardBorder} ${theme.bodyTint}` : "border-slate-200/80 bg-slate-50/40"}`}>
      <div className={`h-1 w-full ${module.active ? theme.topBar : "bg-slate-200"}`} />
      {/* Card header */}
      <div className={`flex items-center justify-between px-6 py-4 border-b border-gray-100/80 ${module.active ? theme.headerBg : "bg-slate-100/60"}`}>
        <div className="flex items-center gap-3">
          <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 shadow-sm ${module.active ? theme.iconBg : "bg-slate-200"}`}>
            <Icon className={`w-4.5 h-4.5 ${module.active ? theme.iconText : "text-slate-400"}`} style={{ width: 18, height: 18 }} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="font-bold text-[#1A284F] text-base">{module.label}</h2>
              <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                module.active ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-500"
              }`}>
                {module.active ? "Active" : "Inactive"}
              </span>
            </div>
            <p className="text-xs text-gray-400 mt-0.5">{module.description}</p>
          </div>
        </div>

        {module.active ? (
          <button
            onClick={() => onDeactivateClick(module.id)}
            className="px-4 py-1.5 rounded-lg border border-red-200 text-red-500 text-xs font-semibold hover:bg-red-50 transition-colors"
          >
            Deactivate
          </button>
        ) : (
          <button
            onClick={() => onActivateClick(module.id)}
            className="px-4 py-1.5 rounded-lg bg-green-50 border border-green-200 text-green-700 text-xs font-semibold hover:bg-green-100 transition-colors"
          >
            Activate
          </button>
        )}
      </div>

      {/* Card body */}
      <div className="px-6 py-5 flex flex-col gap-4">
        {/* Date row */}
        <div className="grid grid-cols-2 gap-4">
          <div className="flex flex-col gap-1.5">
            <label className="flex items-center gap-1.5 text-xs font-semibold text-gray-600">
              <Calendar className="w-3.5 h-3.5 text-gray-400" /> {module.id === "inter-department-feedback" ? "Mulai Nominasi & Feedback" : "Start Date"}
            </label>
            <DatePickerID value={module.startDate} onChange={(iso) => onChange(module.id, { startDate: iso })} disabled={!module.active} />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="flex items-center gap-1.5 text-xs font-semibold text-gray-600">
              <Calendar className="w-3.5 h-3.5 text-gray-400" /> {module.id === "inter-department-feedback" ? "Akhir Summary & Approval" : "End Date"}
            </label>
            <DatePickerID value={module.endDate} onChange={(iso) => onChange(module.id, { endDate: iso })} disabled={!module.active} />
          </div>
        </div>

        {isSambuSmartGoalsSetting && (
          <div className="flex flex-col gap-3 rounded-xl border border-amber-200/90 bg-amber-50/55 p-4">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <p className="text-xs font-bold text-[#1A284F]">Jumlah Minimal SMART Goals</p>
              <span className="px-2 py-0.5 rounded-full bg-white border border-amber-200 text-[10px] font-semibold text-amber-800">
                Tersinkron ke /setting/smart-goals
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="flex flex-col gap-1.5">
                <label className="flex items-center gap-1.5 text-xs font-semibold text-gray-600">
                  <Building2 className="w-3.5 h-3.5 text-gray-400" /> Unit Usaha (Sambu Group)
                </label>
                <select
                  value={selectedSambuUnit}
                  onChange={(e) => setSelectedSambuUnit(e.target.value)}
                  disabled={!module.active}
                  className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-700 focus:border-[#1A284F] focus:outline-none disabled:cursor-not-allowed disabled:bg-gray-50 disabled:text-gray-400"
                >
                  {sambuUnitOptions.map((unitName) => (
                    <option key={unitName} value={unitName}>
                      {unitName}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="flex items-center gap-1.5 text-xs font-semibold text-gray-600">
                  <Lightbulb className="w-3.5 h-3.5 text-gray-400" /> Pilihan Jumlah Goals (1–5)
                </label>
                <select
                  value={String(normalizeSmartGoalsMinCount(module.minGoalsByUnit?.[selectedSambuUnit], 3))}
                  onChange={(e) => {
                    const nextCount = normalizeSmartGoalsMinCount(e.target.value, 3);
                    const baseMap: Record<string, number> = {};
                    for (const u of sambuUnitOptions) {
                      baseMap[u] = normalizeSmartGoalsMinCount(module.minGoalsByUnit?.[u], 3);
                    }
                    baseMap[selectedSambuUnit] = nextCount;
                    onChange(module.id, { minGoalsByUnit: baseMap });
                  }}
                  disabled={!module.active}
                  className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm font-semibold text-[#1A284F] focus:border-[#1A284F] focus:outline-none disabled:cursor-not-allowed disabled:bg-gray-50 disabled:text-gray-400"
                >
                  {[1, 2, 3, 4, 5].map((num) => (
                    <option key={num} value={String(num)}>
                      {num} Goals
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="flex flex-wrap gap-1.5 pt-0.5">
              {sambuUnitOptions.map((unitName) => {
                const minVal = normalizeSmartGoalsMinCount(module.minGoalsByUnit?.[unitName], 3);
                const isSelected = unitName === selectedSambuUnit;
                return (
                  <button
                    key={unitName}
                    type="button"
                    disabled={!module.active}
                    onClick={() => setSelectedSambuUnit(unitName)}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold border transition-colors cursor-pointer disabled:cursor-not-allowed ${
                      isSelected
                        ? "bg-[#1A284F] text-white border-[#1A284F]"
                        : "bg-white text-gray-700 border-amber-200 hover:border-[#1A284F]/40"
                    }`}
                  >
                    <span>{unitName}:</span>
                    <span className={isSelected ? "text-amber-300 font-bold" : "text-[#1A284F] font-bold"}>
                      Min. {minVal} Goals
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {module.id === "inter-department-feedback" && (
          <div className="flex flex-col gap-1.5">
            <p className="text-xs leading-relaxed text-gray-500">
              Periode dari Mulai Nominasi & Feedback sampai Akhir Summary & Approval mencakup seluruh proses: pemilihan tepat 3 pemberi feedback, pengisian feedback anonim, penyusunan summary oleh penerima, serta tindak lanjut Approver 1 dan Approver 2.
            </p>
            <div className="rounded-lg border border-blue-100 bg-blue-50 p-3 text-xs leading-relaxed text-blue-900">
              Pilihan tiga pemberi feedback terkunci setelah dikirim. Summary hanya dapat disubmit setelah ketiga feedback anonim diterima.
            </div>
            {!!feedbackDateError && <div role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-xs leading-relaxed text-red-800">
              Konfigurasi jadwal belum valid: {feedbackDateError} Semua nominasi, feedback, dan summary akan diblokir sampai tanggal diperbaiki.
            </div>}
          </div>
        )}

        {module.id === "kpi-measurement" && (
          <div className="flex flex-col gap-1.5">
            <label htmlFor="kpi-monthly-lock-day" className="flex items-center gap-1.5 text-xs font-semibold text-gray-600">
              <Lock className="w-3.5 h-3.5 text-gray-400" /> Date Lock Per Month
            </label>
            <select
              id="kpi-monthly-lock-day"
              value={module.dateLockPerMonth ?? ""}
              onChange={(event) => onChange(module.id, { dateLockPerMonth: event.target.value })}
              disabled={!module.active}
              className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-700 focus:border-[#1A284F] focus:outline-none disabled:cursor-not-allowed disabled:bg-gray-50 disabled:text-gray-400"
            >
              <option value="">Pilih tanggal</option>
              {Array.from({ length: 28 }, (_, index) => index + 1).map((day) => (
                <option key={day} value={String(day)}>{day}</option>
              ))}
            </select>
            <p className="text-xs leading-relaxed text-gray-500">Pilih tanggal 1–28 sebagai batas submit tracking bulan sebelumnya pada bulan berikutnya, sampai akhir tanggal tersebut (WIB). Contoh tanggal 10: tracking September dapat disubmit sepanjang 10 Oktober dan terkunci mulai 11 Oktober pukul 00:00 WIB. Tracking Oktober juga dapat disubmit pada Oktober jika sudah selesai.</p>
          </div>
        )}

        {module.id === "kpi-measurement" && (
          <div className="flex flex-col gap-3 rounded-lg border border-amber-200 bg-amber-50 p-4">
            <fieldset disabled={!module.active} className="flex flex-col gap-2">
              <legend className="text-xs font-semibold text-gray-700">Bulan Tracking Tertinggal</legend>
              <div className="mt-2 grid grid-cols-3 gap-2 sm:grid-cols-4">
                {[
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
                ].map((month, index) => {
                  const monthValue = String(index + 1);
                  const selectedMonths = module.backlogMonths ?? [];
                  return (
                    <label key={monthValue} className="flex items-center gap-2 text-xs text-gray-700">
                      <input type="checkbox" checked={selectedMonths.includes(monthValue)}
                        onChange={(event) => onChange(module.id, { backlogMonths: event.target.checked
                          ? [...selectedMonths, monthValue].sort((first, second) => Number(first) - Number(second))
                          : selectedMonths.filter((value) => value !== monthValue) })}
                        className="h-4 w-4 accent-amber-700 disabled:cursor-not-allowed" />
                      {month}
                    </label>
                  );
                })}
              </div>
            </fieldset>
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-gray-700">Batas Submit Bulan Tertinggal</label>
              <DatePickerID value={module.backlogEndDate ?? ""}
                onChange={(iso) => onChange(module.id, { backlogEndDate: iso })}
                disabled={!module.active} />
            </div>
            <p className="text-xs leading-relaxed text-amber-900">Untuk bulan terpilih, pembukaan khusus mencakup submission awal, approval, dan submit ulang revisi sampai akhir tanggal batas (WIB), sesuai cakupan aktivasi. Contoh: Januari–Maret saat input dimulai April. Date Lock Per Month tetap berlaku untuk bulan lainnya; urutan approval dan penguncian hasil final tidak berubah.</p>
            {(module.backlogMonths ?? []).length > 0 && !module.backlogEndDate && (
              <p role="alert" className="text-xs font-semibold text-red-700">Lengkapi batas tanggal sebelum pembukaan bulan tertinggal dapat berlaku.</p>
            )}
          </div>
        )}

        {/* Access window info */}
        {module.active && module.startDate && module.endDate && (
          <div className="flex items-center gap-2 px-4 py-3 bg-[#F8F7F4] rounded-xl text-xs text-[#8C7B5D]">
            <Lock className="w-3.5 h-3.5 shrink-0" />
            <span>
              Modul aktif mulai {fmtShortRange(module.startDate, "")} s/d {fmtShortRange(module.endDate, "")}.
            </span>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export function HRModuleActivation() {
  const { activeUser } = useAuthStore();
  const [searchParams, setSearchParams] = useSearchParams();
  const [masterTick, setMasterTick] = useState(0);
  const [year, setYear] = useState("2026");

  const allGroups = React.useMemo<DynamicCompanyGroup[]>(() => {
    const list = getMasterCompanyGroups();
    if (isDirectorRoleOrGrouping(activeUser) && activeUser.role !== "Administrator" && activeUser.role !== "HR ICF") {
      const myGrp = getGroupNameForUnit(activeUser.company);
      const filtered = list.filter((g) => g.name.toLowerCase() === myGrp.toLowerCase());
      return filtered.length > 0 ? filtered : list;
    }
    return list;
  }, [activeUser, masterTick]);

  const groupSlugParam = searchParams.get("group") ?? "";
  const selectedGroupObj = React.useMemo<DynamicCompanyGroup | null>(() => {
    if (!groupSlugParam) return null;
    return (
      allGroups.find(
        (g) => g.slug.toLowerCase() === groupSlugParam.toLowerCase() || g.name.toLowerCase() === groupSlugParam.toLowerCase(),
      ) ?? null
    );
  }, [allGroups, groupSlugParam]);
  const activeGroupName = selectedGroupObj?.name ?? resolveModuleActivationGroupName(activeUser.company);

  const loadModules = useCallback(
    (selectedYear: string, grpName: string) => loadLiveModuleActivationList(selectedYear, grpName),
    [],
  );
  const [modules, setModules] = useState<Module[]>(() => loadModules("2026", activeGroupName));
  const [kpiChecklist, setKpiChecklist] = useState<KpiHierarchyValidationChecklist>(() =>
    loadKpiValidationChecklist("2026", activeGroupName),
  );

  useEffect(() => {
    void refreshKvKeysFromBackend([
      `pa_module_activation_by_group_${year}`,
      `pa_kpi_validation_checklist_by_group_${year}`,
      `pa_module_activation_${year}`,
      `pa_kpi_validation_checklist_${year}`,
      "feedback_activation_by_group_v1",
    ]).then(() => {
      setModules(loadModules(year, activeGroupName));
      setKpiChecklist(loadKpiValidationChecklist(year, activeGroupName));
      setMasterTick((t) => t + 1);
    });
  }, [year, activeGroupName, loadModules]);

  useEffect(() => {
    const refresh = () => {
      setModules(loadModules(year, activeGroupName));
      setKpiChecklist(loadKpiValidationChecklist(year, activeGroupName));
      setMasterTick((t) => t + 1);
    };
    refresh();
    window.addEventListener("pa-db-hydrated", refresh);
    window.addEventListener("pa-module-activation-updated", refresh);
    window.addEventListener(MASTER_COMPANY_UPDATED_EVENT, refresh);
    return () => {
      window.removeEventListener("pa-db-hydrated", refresh);
      window.removeEventListener("pa-module-activation-updated", refresh);
      window.removeEventListener(MASTER_COMPANY_UPDATED_EVENT, refresh);
    };
  }, [year, activeGroupName, loadModules]);

  const [pendingId, setPendingId] = useState<string | null>(null);
  const [pendingAction, setPendingAction] = useState<"activate" | "deactivate">("activate");
  const [showConfirm, setShowConfirm] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  const updateModule = (id: string, patch: Partial<Module>) => {
    const targetGroup = selectedGroupObj?.name ?? activeGroupName;
    const updated = { ...modules.find((module) => module.id === id)!, ...patch };
    if (id === "inter-department-feedback") {
      saveFeedbackActivation(
        year,
        {
          active: updated.active,
          startDate: updated.startDate,
          endDate: updated.endDate,
        },
        targetGroup,
      );
    }
    const settings = Object.fromEntries(modules.map((module) => {
      const value = module.id === id ? updated : module;
      return [value.id, { active: value.active, startDate: value.startDate, endDate: value.endDate,
        activationFor: value.activationFor,
        dateLockPerMonth: value.dateLockPerMonth,
        backlogMonths: value.backlogMonths, backlogEndDate: value.backlogEndDate,
        ...(value.minGoalsByUnit ? { minGoalsByUnit: value.minGoalsByUnit } : {}) }];
    }));
    const existingByGroup = loadPersistedState<Record<string, Record<string, Partial<Module>>>>(
      `pa_module_activation_by_group_${year}`,
      {},
    );
    const nextByGroup = {
      ...existingByGroup,
      [targetGroup]: settings,
    };
    safeSetLocalJson(`pa_module_activation_by_group_${year}`, nextByGroup);
    savePersistedState(`pa_module_activation_by_group_${year}`, nextByGroup, {
      kind: "module-window",
      window: {
        unitId: targetGroup,
        moduleId: id,
        period: year,
        active: updated.active,
        startDate: updated.startDate,
        endDate: updated.endDate,
        activationFor: updated.activationFor,
        updatedBy: activeUser.employeeId,
        extra: {
          dateLockPerMonth: updated.dateLockPerMonth,
          backlogMonths: updated.backlogMonths,
          backlogEndDate: updated.backlogEndDate,
          activationFor: updated.activationFor,
          ...(updated.minGoalsByUnit ? { minGoalsByUnit: updated.minGoalsByUnit } : {}),
        },
      },
      audit: {
        action: "Update",
        module: "Module Activation",
        subModule: `${targetGroup} · ${updated.label}`,
        description: `Updated module activation ${updated.label} for ${targetGroup} (${year}): active=${updated.active}, ${updated.startDate} to ${updated.endDate}`,
      },
    });
    window.dispatchEvent(new Event("pa-module-activation-updated"));
    setModules((prev) => prev.map((module) => module.id === id ? updated : module));
  };

  const toggleKpiChecklist = (key: keyof KpiHierarchyValidationChecklist) => {
    const targetGroup = selectedGroupObj?.name ?? activeGroupName;
    setKpiChecklist((prev) => {
      const next = { ...prev, [key]: !prev[key] };
      saveKpiValidationChecklist(year, next, targetGroup);
      return next;
    });
  };

  const handleActivateClick = (id: string) => {
    setPendingId(id);
    setPendingAction("activate");
    setShowConfirm(true);
  };

  const handleDeactivateClick = (id: string) => {
    setPendingId(id);
    setPendingAction("deactivate");
    setShowConfirm(true);
  };

  const handleConfirm = () => {
    if (pendingId) {
      updateModule(pendingId, { active: pendingAction === "activate" });
    }
    setShowConfirm(false);
    setTimeout(() => setShowSuccess(true), 250);
  };

  const activeCount = modules.filter((m) => m.active).length;

  // Hitung headcount aktif per Company Group untuk ditampilkan pada Card pilihan Group (identik dengan /calibration/setting)
  const activeUsersForHc = React.useMemo(() => {
    return loadManagedUsers().filter((u) => !isExcludedFromAppraisalCalibration(u));
  }, [masterTick]);

  if (!selectedGroupObj) {
    const groupTones: AnalyticsCardTone[] = ["navy", "teal", "emerald", "slate"];
    return (
      <div className="w-full flex flex-col gap-6">
        <div className="flex items-center justify-between gap-4 flex-wrap rounded-2xl border border-indigo-100/80 bg-gradient-to-r from-indigo-50/70 via-white to-sky-50/60 px-6 py-5 shadow-sm">
          <div>
            <h1 className="text-[28px] font-bold text-[#1A284F] mb-1">Module Activation</h1>
            <p className="text-gray-500 text-sm">
              Pilih Company Group untuk mengatur jadwal aktivasi modul yang berlaku secara live ke seluruh unit usaha di bawah group tersebut.
            </p>
          </div>
          <div className="flex items-center gap-2 bg-[#1A284F] text-white rounded-xl px-4 py-2.5 shadow-sm">
            <select
              value={year}
              onChange={(e) => setYear(e.target.value)}
              className="bg-transparent text-white text-sm font-semibold outline-none cursor-pointer"
            >
              {YEARS.map((y) => (
                <option key={y} value={y} className="text-gray-900">
                  {y}
                </option>
              ))}
            </select>
            <ChevronDown className="w-4 h-4 text-white/70" />
          </div>
        </div>

        <div className="flex flex-col gap-4">
          <p className="text-sm text-gray-500">
            Pilih Company Group (tersinkron otomatis dari Master Company) untuk melakukan setup jadwal dan status aktivasi modul secara terpisah per Group.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {allGroups.map((grp, idx) => {
              const spec = ANALYTICS_CARD_TONES[groupTones[idx % groupTones.length]];
              const grpModules = loadLiveModuleActivationList(year, grp.name);
              const grpActiveCount = grpModules.filter((m) => m.active).length;
              const canonicalMemberSet = new Set(grp.unitNames.map((u) => canonicalizeCompanyUnitName(u)));
              const groupHc = activeUsersForHc.filter((u) =>
                canonicalMemberSet.has(canonicalizeCompanyUnitName(u.company)),
              ).length;
              return (
                <button
                  key={grp.id}
                  type="button"
                  onClick={() => setSearchParams({ group: grp.slug })}
                  style={{ animationDelay: `${Math.min(idx, 8) * 50}ms` }}
                  className={`group relative overflow-hidden text-left bg-gradient-to-br ${spec.gradient} border ${spec.border} rounded-2xl p-4 min-h-[132px] flex flex-col justify-between shadow-sm transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-lg pa-card-motion cursor-pointer`}
                >
                  <div
                    className="pointer-events-none absolute -right-5 -bottom-6 w-24 h-24 rounded-full transition-transform duration-500 ease-out group-hover:scale-125"
                    style={{ backgroundColor: `${spec.accentHex}0D` }}
                  />
                  <div className="flex items-start justify-between gap-2 relative z-10">
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-semibold text-gray-500 truncate">
                        {grp.code} · {grp.unitNames.length} Unit Usaha
                      </p>
                      <p className="text-base font-extrabold text-[#111827] leading-snug mt-1">{grp.name}</p>
                    </div>
                    <div
                      className="w-10 h-10 rounded-xl text-white flex items-center justify-center shrink-0 shadow-sm transition-transform duration-300 ease-out group-hover:scale-110 group-hover:-rotate-3"
                      style={{ backgroundColor: spec.accentHex }}
                    >
                      <Layers className="w-5 h-5" />
                    </div>
                  </div>
                  <div className="flex items-center justify-between gap-2 mt-4 relative z-10">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#1A284F] tabular-nums">
                        <Users className="w-3 h-3" /> HC: {groupHc}
                      </span>
                      <span className="text-[10px] font-semibold text-emerald-700 bg-white/80 border border-emerald-200 px-2 py-0.5 rounded-full">
                        Active: {grpActiveCount}/{grpModules.length}
                      </span>
                    </div>
                    <ChevronRight className="w-4 h-4 text-gray-400 group-hover:text-[#1A284F] group-hover:translate-x-0.5 transition-all shrink-0" />
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full flex flex-col gap-6">
      {/* Back navigation + Group Unit Scope Banner */}
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <button
          type="button"
          onClick={() => setSearchParams({})}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-gray-200 bg-white text-xs font-semibold text-[#1A284F] hover:bg-gray-50 transition-colors shadow-xs cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Kembali ke Pilihan Company Group
        </button>
        <div className="flex items-center gap-1.5 flex-wrap">
          {selectedGroupObj.unitNames.map((unitName) => (
            <span
              key={unitName}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-[#EBF2FA] text-[#2F5597] border border-[#C9DCF0]"
            >
              <Building2 className="w-3 h-3 shrink-0" />
              {unitName}
            </span>
          ))}
        </div>
      </div>

      {/* Header */}
      <div className="flex items-center justify-between gap-4 flex-wrap rounded-2xl border border-indigo-100/80 bg-gradient-to-r from-indigo-50/70 via-white to-sky-50/60 px-6 py-5 shadow-sm">
        <div>
          <div className="flex items-center gap-2.5 flex-wrap mb-1">
            <h1 className="text-[28px] font-bold text-[#1A284F]">Module Activation</h1>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-[#1A284F] text-white">
              <Layers className="w-3.5 h-3.5" />
              {selectedGroupObj.name}
            </span>
          </div>
          <p className="text-gray-500 text-sm">
            Pengaturan jadwal aktivasi modul untuk <strong>{selectedGroupObj.name}</strong> ({selectedGroupObj.unitNames.length} Unit Usaha)
          </p>
        </div>
        <div className="flex items-center gap-3">
          {/* Summary pill */}
          <div className="flex items-center gap-2 px-4 py-2 bg-emerald-50/90 border border-emerald-200/80 rounded-xl shadow-xs">
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
            <span className="text-xs font-bold text-emerald-800 uppercase tracking-wide">Active</span>
            <span className="text-lg font-bold text-emerald-700">{activeCount}</span>
            <span className="text-xs text-emerald-600/70">/ {modules.length}</span>
          </div>
          {/* Year selector */}
          <div className="flex items-center gap-2 bg-[#1A284F] text-white rounded-xl px-4 py-2.5 shadow-sm">
            <select
              value={year}
              onChange={(e) => setYear(e.target.value)}
              className="bg-transparent text-white text-sm font-semibold outline-none cursor-pointer"
            >
              {YEARS.map((y) => <option key={y} value={y} className="text-gray-900">{y}</option>)}
            </select>
            <ChevronDown className="w-4 h-4 text-white/70" />
          </div>
        </div>
      </div>

      {/* Module grid */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {modules.map((mod) => (
          <ModuleCard
            key={mod.id}
            module={mod}
            groupName={selectedGroupObj.name}
            groupUnitNames={selectedGroupObj.unitNames}
            onChange={updateModule}
            onActivateClick={handleActivateClick}
            onDeactivateClick={handleDeactivateClick}
          />
        ))}
      </div>

      {/* ── Bagian IV & V: Checklist Validasi Berjenjang & Mode Paralel KPI ── */}
      <div className="bg-white rounded-2xl border border-indigo-100 shadow-sm overflow-hidden">
        <div className="h-1 w-full bg-gradient-to-r from-[#1A284F] via-indigo-500 to-emerald-500" />
        <div className="px-6 py-4 border-b border-indigo-100/70 bg-gradient-to-r from-indigo-50/80 via-sky-50/40 to-emerald-50/50 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#1A284F] text-white flex items-center justify-center shrink-0">
              <Layers className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-[#1A284F]">
                Checklist Validasi Berjenjang &amp; Mode Pembuatan KPI Paralel
              </h2>
            </div>
          </div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-semibold">
            <ShieldCheck className="w-3.5 h-3.5" />
            Tersinkron ke KPI Business & KPI Individu
          </span>
        </div>

        <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-4">
          {[
            {
              step: "1. KPI Group → KPI Unit & KPI Individu Direktur",
              desc: "KPI Group RSUP Group dibuat oleh Direktur Operasional PT RSUP (Industry). KPI Unit (GM PT RSUP Perkebunan, PT RSTM, PT GHS, PT RSUP ASD) & KPI Individu Direktur hanya bisa dibuat jika KPI Group sudah Validated atau Checklist Paralel aktif.",
              validatedKey: "kpiGroupValidated" as const,
              validatedLabel: "Status KPI Group: Validated",
              parallelKey: "allowParallelKpiUnit" as const,
              parallelLabel: "Izinkan Pembuatan KPI Unit & Direktur Paralel",
            },
            {
              step: "2. KPI Unit & KPI Direktur → KPI Individu Level GM",
              desc: "KPI Individu level GM hanya bisa dibuat jika KPI Unit & KPI Individu level Direktur sudah berstatus Validated atau Checklist Paralel diaktifkan.",
              validatedKey: "kpiUnitAndDirectorValidated" as const,
              validatedLabel: "Status KPI Unit & KPI Individu Direktur: Validated",
              parallelKey: "allowParallelKpiGm" as const,
              parallelLabel: "Izinkan Pembuatan KPI Individu Level GM Paralel",
            },
            {
              step: "3. KPI Individu GM → KPI Individu Level Divisi",
              desc: "KPI Individu level Divisi hanya bisa dibuat jika KPI Individu level GM sudah berstatus Validated atau Checklist Paralel diaktifkan.",
              validatedKey: "kpiGmValidated" as const,
              validatedLabel: "Status KPI Individu Level GM: Validated",
              parallelKey: "allowParallelKpiDivision" as const,
              parallelLabel: "Izinkan Pembuatan KPI Individu Level Divisi Paralel",
            },
            {
              step: "4. KPI Individu Divisi → KPI Individu Level Departemen ke Bawah",
              desc: "KPI Individu level Departemen ke bawah hanya bisa dibuat jika KPI Individu level Divisi sudah berstatus Validated atau Checklist Paralel diaktifkan.",
              validatedKey: "kpiDivisionValidated" as const,
              validatedLabel: "Status KPI Individu Level Divisi: Validated",
              parallelKey: "allowParallelKpiDepartmentBelow" as const,
              parallelLabel: "Izinkan Pembuatan KPI Level Departemen ke Bawah Paralel",
            },
          ].map((item, stepIdx) => {
            const stepPalettes = [
              "border-blue-100 bg-gradient-to-br from-blue-50/65 via-white to-indigo-50/30",
              "border-emerald-100 bg-gradient-to-br from-emerald-50/65 via-white to-teal-50/30",
              "border-violet-100 bg-gradient-to-br from-violet-50/65 via-white to-purple-50/30",
              "border-amber-100 bg-gradient-to-br from-amber-50/65 via-white to-orange-50/30",
            ];
            return (
            <div
              key={item.step}
              className={`rounded-xl border p-4 flex flex-col justify-between gap-3 shadow-xs transition-all hover:shadow-sm ${stepPalettes[stepIdx % stepPalettes.length]}`}
            >
              <div>
                <h3 className="text-sm font-bold text-[#1A284F]">{item.step}</h3>
                <p className="text-xs text-gray-500 mt-1 leading-relaxed">{item.desc}</p>
              </div>
              <div className="pt-2 border-t border-gray-200/80 flex flex-col gap-2">
                <label className="flex items-center gap-2.5 text-xs font-medium text-gray-800 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={kpiChecklist[item.validatedKey]}
                    onChange={() => toggleKpiChecklist(item.validatedKey)}
                    className="h-4 w-4 rounded accent-[#1A284F]"
                  />
                  <span>{item.validatedLabel}</span>
                </label>
                <label className="flex items-center gap-2.5 text-xs font-semibold text-blue-800 cursor-pointer bg-blue-50/80 px-2.5 py-1.5 rounded-lg border border-blue-100">
                  <input
                    type="checkbox"
                    checked={kpiChecklist[item.parallelKey]}
                    onChange={() => toggleKpiChecklist(item.parallelKey)}
                    className="h-4 w-4 rounded accent-blue-700"
                  />
                  <span>{item.parallelLabel}</span>
                </label>
              </div>
            </div>
            );
          })}
        </div>
      </div>

      {/* Confirm dialog */}
      <Dialog open={showConfirm} onOpenChange={setShowConfirm}>
        <DialogContent className="sm:max-w-md border-0 p-0 rounded-2xl overflow-hidden shadow-2xl" aria-describedby={undefined}>
          <div className="p-8">
            <DialogTitle className="text-xl font-bold text-[#1A284F] mb-2">Action Confirmation</DialogTitle>
            <p className="text-gray-600 text-sm mb-8">
              Are you sure you want to{" "}
              <span className={`font-bold ${pendingAction === "activate" ? "text-green-600" : "text-red-500"}`}>
                {pendingAction}
              </span>{" "}
              the <span className="font-bold text-[#1A284F]">
                {modules.find((m) => m.id === pendingId)?.label}
              </span> module?
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowConfirm(false)}
                className="flex-1 py-2.5 rounded-full border border-[#1A284F] text-[#1A284F] text-sm font-semibold hover:bg-[#1A284F]/5 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirm}
                className="flex-1 py-2.5 rounded-full bg-[#1A284F] text-white text-sm font-semibold hover:bg-[#131d3b] transition-colors"
              >
                Confirm
              </button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Success dialog */}
      <Dialog open={showSuccess} onOpenChange={setShowSuccess}>
        <DialogContent className="sm:max-w-md border-0 p-0 rounded-2xl overflow-hidden shadow-2xl" aria-describedby={undefined}>
          <DialogTitle className="sr-only">Module {pendingAction === "activate" ? "Activated" : "Deactivated"}</DialogTitle>
          <div className="p-12 flex flex-col items-center text-center">
            <div className="w-16 h-16 bg-[#FDF9F1] rounded-full flex items-center justify-center mb-5">
              <CheckCircle2 className="w-8 h-8 text-[#C69A45]" />
            </div>
            <p className="text-[#1A284F] font-bold text-lg mb-1">
              Module {pendingAction === "activate" ? "Activated" : "Deactivated"}
            </p>
            <p className="text-gray-500 text-sm mb-6">
              The change has been applied successfully.
            </p>
            <button
              onClick={() => setShowSuccess(false)}
              className="px-8 py-2.5 rounded-full bg-[#1A284F] text-white text-sm font-semibold hover:bg-[#131d3b] transition-colors"
            >
              Done
            </button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
