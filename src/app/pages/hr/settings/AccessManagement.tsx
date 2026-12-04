import { useState, useRef, useEffect } from "react";
import { RefreshCw, Search, X, Save, ChevronRight, Shield, Plus, Trash2, Layers, CheckCircle2, Edit2 } from "lucide-react";
import { loadPersistedState, safeGetLocalRaw, savePersistedState, syncToSupabase } from "../../../services/supabaseClient";
import { MASTER_COMPANY_UPDATED_EVENT, getMasterCompanyGroups } from "./masterCompanyStore";

export type BuiltinRole =
  | "Administrator"
  | "BOD"
  | "Director"
  | "DirectorNonOpr"
  | "GM"
  | "VGM"
  | "Coordinator"
  | "Division"
  | "Departement"
  | "HR Unit"
  | "HR ICF"
  | "Supervisor"
  | "Employee";
export type Role = BuiltinRole | string;

export interface AccessRoleMetadata {
  excludeFromCalibrationHC: boolean;
  excludeFromVerification: boolean;
  /** Daftar Unit Usaha yang diizinkan diakses (Data, Transaksi, Proses & Analytics Dashboard) */
  allowedCompanyUnits?: string[];
}

export interface HierarchicalCompanyGroupItem {
  groupName: string;
  units: string[];
}

export function getDynamicHierarchicalCompanyGroups(): HierarchicalCompanyGroupItem[] {
  const groups = getMasterCompanyGroups();
  if (groups.length > 0) {
    return groups.map((g) => ({
      groupName: g.name,
      units: [...g.unitNames],
    }));
  }
  return [
    {
      groupName: "RSUP Group",
      units: [
        "PT RSUP (Industry)",
        "PT RSUP (Perkebunan)",
        "PT GHS",
        "PT RSTM",
        "PT RSUP ASD",
      ],
    },
    {
      groupName: "Sambu Group",
      units: [
        "PT Pulau Sambu (Jakarta)",
        "PT Pulau Sambu (Guntung)",
        "PT Pulau Sambu (Kuala Enok)",
      ],
    },
  ];
}

export const HIERARCHICAL_COMPANY_GROUPS: readonly HierarchicalCompanyGroupItem[] = new Proxy(
  [] as HierarchicalCompanyGroupItem[],
  {
    get(_target, prop, receiver) {
      const list = getDynamicHierarchicalCompanyGroups();
      const value = Reflect.get(list, prop, receiver);
      return typeof value === "function" ? value.bind(list) : value;
    },
  },
);

function HierarchicalCompanyUnitChecklist({
  selectedUnits,
  onChange,
}: {
  selectedUnits: string[];
  onChange: (nextUnits: string[]) => void;
}) {
  const selectedSet = new Set(selectedUnits);

  function toggleGroup(units: readonly string[], checked: boolean) {
    const next = new Set(selectedSet);
    for (const u of units) {
      if (checked) next.add(u);
      else next.delete(u);
    }
    onChange(Array.from(next));
  }

  function toggleUnit(unit: string, checked: boolean) {
    const next = new Set(selectedSet);
    if (checked) next.add(unit);
    else next.delete(unit);
    onChange(Array.from(next));
  }

  return (
    <div className="rounded-xl border border-indigo-200 bg-indigo-50/40 p-3.5 space-y-3">
      <div>
        <p className="text-xs font-semibold text-[#1A284F]">
          Cakupan Akses Group &amp; Unit Usaha (Data, Transaksi, Proses &amp; Analytics Dashboard)
        </p>
        <p className="text-[11px] text-gray-500 mt-0.5">
          Ceklis Group untuk memilih seluruh unit usaha di dalamnya secara otomatis, atau pilih unit usaha tertentu (mis. untuk jabatan ganda Director &amp; GM lintas group).
        </p>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {HIERARCHICAL_COMPANY_GROUPS.map((grp, idx) => {
          const checkedCount = grp.units.filter((u) => selectedSet.has(u)).length;
          const groupState: "all" | "none" | "indeterminate" =
            checkedCount === 0
              ? "none"
              : checkedCount === grp.units.length
              ? "all"
              : "indeterminate";
          return (
            <div key={grp.groupName} className="bg-white rounded-lg border border-gray-200 p-3 space-y-2">
              <label className="flex items-center gap-2 cursor-pointer pb-1.5 border-b border-gray-100">
                <IndeterminateCheckbox
                  state={groupState}
                  onChange={(val) => toggleGroup(grp.units, val)}
                />
                <span className="text-xs font-bold text-[#1A284F]">
                  {idx + 1}. {grp.groupName}
                </span>
                <span className="ml-auto text-[10px] font-semibold text-indigo-600 bg-indigo-50 px-1.5 py-0.5 rounded">
                  {checkedCount}/{grp.units.length}
                </span>
              </label>
              <div className="pl-4 space-y-1.5">
                {grp.units.map((unit) => {
                  const isChecked = selectedSet.has(unit);
                  return (
                    <label key={unit} className="flex items-center gap-2 cursor-pointer text-xs text-gray-700 hover:text-gray-900">
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={(e) => toggleUnit(unit, e.target.checked)}
                        className="w-3.5 h-3.5 rounded accent-blue-600 cursor-pointer shrink-0"
                      />
                      <span className={isChecked ? "font-medium text-gray-900" : "text-gray-600"}>{unit}</span>
                    </label>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
export type BuiltinGroup =
  | "Operasional"
  | "Ka./Wa.Ka.Seksi"
  | "Ka./Wa.Ka.Bagian"
  | "Ka./Wa.Ka.Dept"
  | "Ka./Wa.Ka.Div ke atas"
  | "GM / VGM"
  | "Direktur / Director";
export type GroupName = BuiltinGroup | string;
export type GroupAuthorityTier = "operational" | "seksi" | "bagian" | "department" | "division" | "gm_unit" | "director_group";
export type AccessAppraisalModule =
  | "KPI (Setting/Measurement)"
  | "SMART Goals (Setting/Measurement)"
  | "Appraisals Form"
  | "Project Outside Job Scope"
  | "Managerial Skill"
  | "Inter-Departement Feedback"
  | "Management Interview";

export interface AccessGroupConfig {
  name: GroupName;
  description: string;
  authorityLevel: GroupAuthorityTier;
  allowedModules: AccessAppraisalModule[];
}

export const ALL_APPRAISAL_MODULES: AccessAppraisalModule[] = [
  "KPI (Setting/Measurement)",
  "SMART Goals (Setting/Measurement)",
  "Appraisals Form",
  "Project Outside Job Scope",
  "Managerial Skill",
  "Inter-Departement Feedback",
  "Management Interview",
];

export const BUILTIN_GROUPS: BuiltinGroup[] = [
  "Operasional",
  "Ka./Wa.Ka.Seksi",
  "Ka./Wa.Ka.Bagian",
  "Ka./Wa.Ka.Dept",
  "Ka./Wa.Ka.Div ke atas",
  "GM / VGM",
  "Direktur / Director",
];

export const BUILTIN_GROUP_DEFAULTS: Record<BuiltinGroup, AccessGroupConfig> = {
  "Operasional": {
    name: "Operasional",
    description: "Karyawan level operasional / pelaksana (Operator, Staff, Officer).",
    authorityLevel: "operational",
    allowedModules: [
      "KPI (Setting/Measurement)",
      "SMART Goals (Setting/Measurement)",
      "Appraisals Form",
      "Project Outside Job Scope",
    ],
  },
  "Ka./Wa.Ka.Seksi": {
    name: "Ka./Wa.Ka.Seksi",
    description: "Kepala / Wakil Kepala Seksi atau Shift.",
    authorityLevel: "seksi",
    allowedModules: [
      "KPI (Setting/Measurement)",
      "SMART Goals (Setting/Measurement)",
      "Appraisals Form",
      "Project Outside Job Scope",
    ],
  },
  "Ka./Wa.Ka.Bagian": {
    name: "Ka./Wa.Ka.Bagian",
    description: "Kepala / Wakil Kepala Bagian, Pengawas, Mandor, atau Supervisor.",
    authorityLevel: "bagian",
    allowedModules: [
      "KPI (Setting/Measurement)",
      "SMART Goals (Setting/Measurement)",
      "Appraisals Form",
      "Project Outside Job Scope",
      "Managerial Skill",
      "Inter-Departement Feedback",
    ],
  },
  "Ka./Wa.Ka.Dept": {
    name: "Ka./Wa.Ka.Dept",
    description: "Kepala / Wakil Kepala Departemen atau Manager / Wakil Manager Departemen.",
    authorityLevel: "department",
    allowedModules: [
      "KPI (Setting/Measurement)",
      "SMART Goals (Setting/Measurement)",
      "Appraisals Form",
      "Project Outside Job Scope",
      "Managerial Skill",
      "Inter-Departement Feedback",
    ],
  },
  "Ka./Wa.Ka.Div ke atas": {
    name: "Ka./Wa.Ka.Div ke atas",
    description: "Manager / Wakil Manager Divisi.",
    authorityLevel: "division",
    allowedModules: [
      "KPI (Setting/Measurement)",
      "SMART Goals (Setting/Measurement)",
      "Appraisals Form",
      "Project Outside Job Scope",
      "Managerial Skill",
      "Inter-Departement Feedback",
      "Management Interview",
    ],
  },
  "GM / VGM": {
    name: "GM / VGM",
    description: "General Manager (GM) dan Vice General Manager (VGM) Unit Usaha. Melihat seluruh data sesuai Unit Usaha, Divisi, Departemen, Bagian & All Posisi di Unit Usahanya.",
    authorityLevel: "gm_unit",
    allowedModules: [
      "KPI (Setting/Measurement)",
      "SMART Goals (Setting/Measurement)",
      "Appraisals Form",
      "Project Outside Job Scope",
      "Managerial Skill",
      "Inter-Departement Feedback",
      "Management Interview",
    ],
  },
  "Direktur / Director": {
    name: "Direktur / Director",
    description: "Level Direktur Group (RSUP Group / Sambu Group). Melihat seluruh Unit Usaha dalam Group, GM, Divisi, Departemen, Bagian & All Posisi. Secara default hanya memiliki modul KPI (Setting & Measurement: Business & Personal) dan tidak masuk dalam headcount kalibrasi.",
    authorityLevel: "director_group",
    allowedModules: [
      "KPI (Setting/Measurement)",
    ],
  },
};

const AUTHORITY_TIER_LABELS: Record<GroupAuthorityTier, string> = {
  operational: "Level Operasional / Individu (Hanya melihat data sendiri)",
  seksi: "Level Seksi / Shift (Melihat bawahan di Seksi/Shift)",
  bagian: "Level Bagian (Melihat semua posisi di dalam Bagiannya)",
  department: "Level Departemen (Melihat semua posisi & bagian di dalam Departemennya)",
  division: "Level Divisi ke atas (Melihat semua posisi, bagian & departemen di dalam Divisinya)",
  gm_unit: "Level GM/VGM (Melihat semua data sesuai Unit Usaha, Divisi, Departemen, Bagian & All Posisi di Unit Usahanya)",
  director_group: "Level Direktur Group (Melihat semua Unit Usaha dalam Group [RSUP / Sambu Group], GM, Divisi, Departemen, Bagian & All Posisi)",
};

export interface Permission {
  view: boolean;
  create: boolean;
  edit: boolean;
  delete: boolean;
  approve: boolean;
}

export interface MenuItem {
  id: string;
  label: string;
  children?: MenuItem[];
}

export interface RolePermissions {
  [menuId: string]: Permission;
}

export const ACCESS_UPDATED_EVENT = "pa-access-updated";

export const MENU_STRUCTURE: MenuItem[] = [
  {
    id: "analytics", label: "Appraisal Analytics",
    children: [
      { id: "analytics_appraisal",         label: "Appraisal Analytics" },
      { id: "analytics_executive_summary", label: "Executive Summary" },
    ],
  },
  {
    id: "dashboard", label: "Dashboard",
    children: [
      { id: "dashboard_my",       label: "My Dashboard" },
      { id: "dashboard_approval", label: "Approval Summary" },
    ],
  },
  {
    id: "profile", label: "My Profile",
    children: [
      { id: "profile_overview", label: "Overview" },
      { id: "profile_results",  label: "PA Results" },
      { id: "profile_kpi",      label: "KPI Summary" },
    ],
  },
  {
    id: "appraisal", label: "My Performance Appraisal",
    children: [
      { id: "appraisal_kpi",        label: "KPI" },
      { id: "appraisal_smart",      label: "SMART Goals" },
      { id: "appraisal_form",       label: "Appraisal Form" },
      { id: "appraisal_project",    label: "Project Outside Job Scope" },
      { id: "appraisal_managerial", label: "Managerial Skill" },
      { id: "appraisal_feedback",   label: "Inter-Department Feedback" },
      { id: "appraisal_interview",  label: "Management Interview" },
    ],
  },
  {
    id: "pa_setting", label: "Performance Appraisal Setting",
    children: [
      { id: "pa_setting_kpi",       label: "KPI" },
      { id: "pa_setting_smart",     label: "SMART Goals" },
      { id: "pa_setting_project",   label: "Project Outside Job Scope" },
    ]
  },
  {
    id: "pa_measurement", label: "Performance Appraisal Measurement",
    children: [
      { id: "pa_measurement_kpi",        label: "KPI Tracking" },
      { id: "pa_measurement_rca",        label: "RCA (Root Cause Analysis)" },
      { id: "pa_measurement_smart",      label: "SMART Goals" },
      { id: "pa_measurement_appraisal",  label: "Appraisal Form" },
      { id: "pa_measurement_project",    label: "Project Outside Job Scope" },
      { id: "pa_measurement_managerial", label: "Managerial Skill" },
      { id: "pa_measurement_feedback",   label: "Inter-Department Feedback" },
    ]
  },
  {
    id: "approvals", label: "Approvals",
    children: [
      {
        id: "approvals_kpi_business", label: "KPI Business",
        children: [
          { id: "approvals_kpi_business_group", label: "KPI Group" },
          { id: "approvals_kpi_business_unit",  label: "KPI Unit (GM)" },
        ],
      },
      { id: "approvals_pa_setting",      label: "Performance Appraisal Setting" },
      { id: "approvals_pa_measurement",  label: "Performance Appraisal Measurement" },
      { id: "approvals_feedback",        label: "Inter-Department Feedback Approvals" },
      { id: "approvals_mgmt_interview",  label: "Management Interview" },
      { id: "approvals_delegation",      label: "Delegation" },
      {
        id: "approvals_calibration", label: "Calibration",
        children: [
          { id: "approvals_calibration_soy", label: "Setting (SOY)" },
          { id: "approvals_calibration_eoy", label: "Adjustment (EOY)" },
        ],
      },
      { id: "approvals_open_lock",       label: "Open Lock" },
    ]
  },
  {
    id: "pa_monitoring", label: "Performance Appraisal Monitoring",
    children: [
      { id: "pa_monitoring_kpi",        label: "KPI" },
      { id: "pa_monitoring_smart",      label: "SMART Goals" },
      { id: "pa_monitoring_appraisal",  label: "Appraisal Form" },
      { id: "pa_monitoring_managerial", label: "Managerial Skill" },
      { id: "pa_monitoring_project",    label: "Project Outside Job Scope" },
      { id: "pa_monitoring_interview",  label: "Management Interview" },
      { id: "pa_monitoring_feedback",   label: "Inter-Department Feedback" },
    ]
  },
  { id: "pa_summary", label: "Performance Appraisal Summary" },
  {
    id: "calibration", label: "Calibration",
    children: [
      { id: "calibration_setting",          label: "Setting" },
      { id: "calibration_verification", label: "Verification" },
      { id: "calibration_adjustment",       label: "Adjustment" },
      { id: "calibration_interview",        label: "Management Interview" },
      { id: "calibration_team_performance", label: "Team Performance" },
    ]
  },
  { id: "history",   label: "PA Cycle History" },
  { id: "documents", label: "User Guide" },
  {
    id: "feedback", label: "Feedback",
    children: [
      { id: "feedback_form",     label: "Form Feedback" },
      { id: "feedback_followup", label: "Follow-Up Feedback" },
    ]
  },
  {
    id: "evidence", label: "Evidence",
    children: [
      { id: "evidence_kpi",       label: "KPI Tracking" },
      { id: "evidence_rca",       label: "RCA" },
      { id: "evidence_smart",     label: "SMART Goals" },
      { id: "evidence_interview", label: "Management Interview" },
    ]
  },
  { id: "override",  label: "Management Override" },
  {
    id: "setting", label: "Setting",
    children: [
      {
        id: "setting_master", label: "Master",
        children: [
          { id: "setting_master_company",    label: "Company" },
          { id: "setting_master_kpi",        label: "KPI" },
          { id: "setting_master_appraisal",  label: "Appraisal Form" },
          { id: "setting_master_managerial", label: "Managerial Skill" },
        ]
      },
      { id: "setting_scores",        label: "Scores Setting" },
      { id: "setting_modules",       label: "Module Activation" },
      { id: "setting_cycle",         label: "Cycle Management" },
      {
        id: "setting_approval_mgmt", label: "Approval Management",
        children: [
          { id: "setting_approval_mgmt_flow",       label: "Approval Flow" },
          { id: "setting_approval_mgmt_icf",        label: "Approval ICF" },
          { id: "setting_approval_mgmt_other",      label: "Approval Other" },
          { id: "setting_approval_mgmt_delegation", label: "Delegation" },
        ],
      },
      {
        id: "setting_user_mgmt", label: "User Management",
        children: [
          { id: "setting_user_mgmt_users",    label: "Users & Approval Checker/Validator" },
          { id: "setting_user_mgmt_grouping", label: "User Groupings" },
        ],
      },
      { id: "setting_access_mgmt",   label: "Access Management" },
      { id: "setting_menu_mgmt",     label: "Menu Management" },
      { id: "setting_login_mgmt",    label: "Login Management" },
      { id: "setting_notification",  label: "Notification Management" },
      { id: "setting_data_sync",     label: "Data Sync" },
      { id: "setting_archive",       label: "Archive" },
      { id: "setting_audit",         label: "Audit Trail" },
    ]
  },
];

const EMPTY_PERM: Permission = { view: false, create: false, edit: false, delete: false, approve: false };

function allMenuIds(): string[] {
  const ids: string[] = [];
  function walk(items: MenuItem[]) {
    for (const item of items) {
      ids.push(item.id);
      if (item.children) walk(item.children);
    }
  }
  walk(MENU_STRUCTURE);
  return ids;
}

function emptyPermissions(): RolePermissions {
  return Object.fromEntries(allMenuIds().map(id => [id, { ...EMPTY_PERM }]));
}

const T: Permission = { view: true,  create: true,  edit: true,  delete: true,  approve: true  };
const V: Permission = { view: true,  create: false, edit: false, delete: false, approve: false };
const VA: Permission= { view: true,  create: false, edit: false, delete: false, approve: true  };
const VE: Permission= { view: true,  create: false, edit: true,  delete: false, approve: false };
const VCE:Permission= { view: true,  create: true,  edit: true,  delete: false, approve: false };
const VCEA:Permission={ view: true,  create: true,  edit: true,  delete: false, approve: true  };
const VCET:Permission={ view: true,  create: true,  edit: true,  delete: true,  approve: false };
const N: Permission = { view: false, create: false, edit: false, delete: false, approve: false };

const DEFAULT_ADMIN: RolePermissions = {
  dashboard: N,
  dashboard_my: N,
  dashboard_approval: N,
  calibration_verification: VE,
  analytics: V,
  profile: VE,
  profile_overview: VE,
  profile_results: V,
  profile_kpi: V,
  approvals: VA,
  approvals_kpi_business:   T,
  approvals_kpi_business_group: T,
  approvals_kpi_business_unit:  T,
  approvals_pa_measurement: VA,
  approvals_feedback:       VA,
  approvals_pa_setting:     VA,
  approvals_mgmt_interview: VA,
  approvals_open_lock:      VCEA,
  pa_monitoring: V,
  pa_monitoring_kpi:        VE,
  pa_monitoring_smart:      VE,
  pa_monitoring_appraisal:  VE,
  pa_monitoring_managerial: VE,
  pa_monitoring_project:    VE,
  pa_monitoring_interview:  VE,
  pa_monitoring_feedback:   N,
  pa_summary: V,
  calibration: V,
  calibration_setting:    VE,
  calibration_adjustment: VE,
  calibration_interview:  VE,
  evidence: V,
  evidence_kpi:       V,
  evidence_rca:       V,
  evidence_smart:     V,
  evidence_interview: V,
  pa_setting: N,
  pa_setting_kpi:   N,
  pa_setting_smart: N,
  pa_measurement: N,
  pa_measurement_kpi:        N,
  pa_measurement_rca:        N,
  pa_measurement_smart:      N,
  pa_measurement_appraisal:  N,
  pa_measurement_project:    N,
  pa_measurement_managerial: N,
  pa_measurement_feedback:   N,
  pa_measurement_interview:  N,
  history: V,
  documents: T,
  override: N,
  setting: V,
  setting_master: V,
  setting_master_company:   T,
  setting_master_kpi:       T,
  setting_master_appraisal: T,
  setting_master_managerial:T,
  setting_scores:        VE,
  setting_modules:       VE,
  setting_approval_mgmt: T,
  setting_approval_mgmt_flow:       T,
  setting_approval_mgmt_icf:        T,
  setting_approval_mgmt_other:      T,
  setting_approval_mgmt_delegation: T,
  setting_user_mgmt:     T,
  setting_user_mgmt_users:    T,
  setting_user_mgmt_grouping: T,
  setting_user_mgmt_login:    T,
  setting_access_mgmt:   T,
  setting_menu_mgmt:     T,
  setting_login_mgmt:    T,
  setting_notification:  T,
  setting_data_sync:     VE,
  setting_cycle:         T,
  setting_audit:         V,
  appraisal:             N,
  appraisal_kpi:         N,
  appraisal_smart:       N,
  appraisal_form:        N,
  appraisal_project:     N,
  appraisal_managerial:  N,
  appraisal_feedback:    N,
  appraisal_interview:   N,
  approvals_calibration: VA,
  calibration_team_performance: N,
  pa_setting_project:    N,
  pa_setting_interview:  N,
  management_interview:  N,
  mgmt_interview_assessment: N,
  mgmt_interview_invitation: N,
};

const DEFAULT_DIRECTOR: RolePermissions = {
  dashboard: N,
  dashboard_my: N,
  dashboard_approval: N,
  calibration_verification: N,
  analytics: V,
  profile: VE,
  profile_overview: VE,
  profile_results: V,
  profile_kpi: V,
  approvals: VA,
  approvals_kpi_business:   VCEA,
  approvals_kpi_business_group: VCEA,
  approvals_kpi_business_unit:  VA,
  approvals_pa_measurement: VA,
  approvals_feedback:       VA,
  approvals_pa_setting:     VA,
  approvals_mgmt_interview: VA,
  approvals_open_lock:      N,
  pa_monitoring: V,
  pa_monitoring_kpi:        V,
  pa_monitoring_smart:      V,
  pa_monitoring_appraisal:  V,
  pa_monitoring_managerial: V,
  pa_monitoring_project:    V,
  pa_monitoring_interview:  V,
  pa_summary: V,
  calibration: V,
  calibration_setting:    N,
  calibration_adjustment: V,
  calibration_interview:  V,
  evidence: N,
  evidence_kpi:       N,
  evidence_rca:       N,
  evidence_smart:     N,
  evidence_interview: N,
  pa_setting: V,
  pa_setting_kpi:   VCET,
  pa_setting_smart: VCET,
  pa_measurement: V,
  pa_measurement_kpi:        VCET,
  pa_measurement_rca:        VCET,
  pa_measurement_smart:      VCET,
  pa_measurement_appraisal:  VCET,
  pa_measurement_project:    VCET,
  pa_measurement_managerial: VCET,
  pa_measurement_feedback:   VCET,
  pa_measurement_interview:  VCET,
  history: V,
  documents: V,
  override: N,
  setting: N,
  setting_master: N,
  setting_master_company:   N,
  setting_master_kpi:       N,
  setting_master_appraisal: N,
  setting_master_managerial:N,
  setting_scores:        N,
  setting_modules:       N,
  setting_approval_mgmt: N,
  setting_approval_mgmt_flow:       N,
  setting_approval_mgmt_icf:        N,
  setting_approval_mgmt_other:      N,
  setting_approval_mgmt_delegation: N,
  setting_user_mgmt:     N,
  setting_user_mgmt_users:    N,
  setting_user_mgmt_grouping: N,
  setting_user_mgmt_login:    N,
  setting_access_mgmt:   N,
  setting_menu_mgmt:     N,
  setting_login_mgmt:    N,
  setting_notification:  N,
  setting_data_sync:     N,
  setting_cycle:         N,
  setting_audit:         N,
  appraisal:             N,
  appraisal_kpi:         N,
  appraisal_smart:       N,
  appraisal_form:        N,
  appraisal_project:     N,
  appraisal_managerial:  N,
  appraisal_feedback:    N,
  appraisal_interview:   N,
  approvals_calibration: VA,
  pa_monitoring_feedback:    N,
  calibration_team_performance: N,
  pa_setting_project:    VCET,
  pa_setting_interview:  VCET,
  management_interview:  V,
  mgmt_interview_assessment: VCEA,
  mgmt_interview_invitation: N,
};

const DEFAULT_HR_UNIT: RolePermissions = {
  dashboard: V,
  dashboard_my: V,
  dashboard_approval: V,
  calibration_verification: N,
  analytics: N,
  profile: VE,
  profile_overview: VE,
  profile_results: V,
  profile_kpi: V,
  approvals: VA,
  approvals_kpi_business:   N,
  approvals_kpi_business_group: N,
  approvals_kpi_business_unit:  N,
  approvals_pa_measurement: VA,
  approvals_feedback:       VA,
  approvals_pa_setting:     VA,
  approvals_mgmt_interview: N,
  approvals_open_lock:      N,
  pa_monitoring: V,
  pa_monitoring_kpi:        VE,
  pa_monitoring_smart:      VE,
  pa_monitoring_appraisal:  VE,
  pa_monitoring_managerial: VE,
  pa_monitoring_project:    VE,
  pa_monitoring_interview:  VE,
  pa_monitoring_feedback:   V,
  pa_summary: V,
  calibration: N,
  calibration_setting:    N,
  calibration_adjustment: N,
  calibration_interview:  N,
  evidence: N,
  evidence_kpi:       N,
  evidence_rca:       N,
  evidence_smart:     N,
  evidence_interview: N,
  pa_setting: V,
  pa_setting_kpi:   VCET,
  pa_setting_smart: VCE,
  pa_measurement: V,
  pa_measurement_kpi:        VCET,
  pa_measurement_rca:        VCET,
  pa_measurement_smart:      VCET,
  pa_measurement_appraisal:  VCET,
  pa_measurement_project:    VCET,
  pa_measurement_managerial: VCET,
  pa_measurement_feedback:   VCET,
  pa_measurement_interview:  VE,
  history: V,
  documents: T,
  override: N,
  setting: N,
  setting_master: N,
  setting_master_company:   N,
  setting_master_kpi:       N,
  setting_master_appraisal: N,
  setting_master_managerial:N,
  setting_scores:        N,
  setting_modules:       N,
  setting_approval_mgmt: N,
  setting_approval_mgmt_flow:       N,
  setting_approval_mgmt_icf:        N,
  setting_approval_mgmt_other:      N,
  setting_approval_mgmt_delegation: N,
  setting_user_mgmt:     N,
  setting_user_mgmt_users:    N,
  setting_user_mgmt_grouping: N,
  setting_user_mgmt_login:    N,
  setting_access_mgmt:   N,
  setting_menu_mgmt:     N,
  setting_login_mgmt:    N,
  setting_notification:  N,
  setting_data_sync:     N,
  setting_cycle:         N,
  setting_audit:         N,
  appraisal:             V,
  appraisal_kpi:         V,
  appraisal_smart:       V,
  appraisal_form:        V,
  appraisal_project:     V,
  appraisal_managerial:  V,
  appraisal_feedback:    V,
  appraisal_interview:   V,
  approvals_calibration: N,
  calibration_team_performance: N,
  pa_setting_project:    N,
  pa_setting_interview:  N,
  management_interview:  N,
  mgmt_interview_assessment: N,
  mgmt_interview_invitation: N,
};

const DEFAULT_HR_ICF: RolePermissions = {
  ...DEFAULT_ADMIN,
  calibration_verification: VE,
  analytics: V,
  approvals: VA,
  approvals_kpi_business:   VCEA,
  approvals_kpi_business_group: VCEA,
  approvals_kpi_business_unit:  VCEA,
  approvals_pa_measurement: VA,
  approvals_feedback:       VA,
  approvals_pa_setting:     VA,
  approvals_mgmt_interview: VA,
  approvals_open_lock:      VCE,
  pa_monitoring: V,
  pa_monitoring_kpi:        V,
  pa_monitoring_smart:      V,
  pa_monitoring_appraisal:  V,
  pa_monitoring_managerial: V,
  pa_monitoring_project:    V,
  pa_monitoring_interview:  V,
  pa_monitoring_feedback:   N,
  pa_summary: V,
  calibration: V,
  calibration_setting:    VE,
  calibration_adjustment: VE,
  calibration_interview:  VE,
  evidence: V,
  evidence_kpi:       V,
  evidence_rca:       V,
  evidence_smart:     V,
  evidence_interview: V,
  pa_setting: N,
  pa_setting_kpi:   N,
  pa_setting_smart: N,
  pa_measurement: N,
  pa_measurement_kpi:        N,
  pa_measurement_rca:        N,
  pa_measurement_smart:      N,
  pa_measurement_appraisal:  N,
  pa_measurement_project:    N,
  pa_measurement_managerial: N,
  pa_measurement_feedback:   N,
  pa_measurement_interview:  N,
  history: V,
  documents: VCE,
  override: N,
  setting: V,
  setting_master: V,
  setting_master_company:   VCEA,
  setting_master_kpi:       VCEA,
  setting_master_appraisal: VCEA,
  setting_master_managerial:VCEA,
  setting_scores:        VE,
  setting_modules:       VE,
  setting_approval_mgmt: T,
  setting_approval_mgmt_flow:       T,
  setting_approval_mgmt_icf:        T,
  setting_approval_mgmt_other:      T,
  setting_approval_mgmt_delegation: T,
  setting_user_mgmt:     T,
  setting_user_mgmt_users:    T,
  setting_user_mgmt_grouping: T,
  setting_user_mgmt_login:    T,
  setting_access_mgmt:   V,
  setting_menu_mgmt:     VCE,
  setting_login_mgmt:    T,
  setting_notification:  T,
  setting_data_sync:     V,
  setting_cycle:         VCET,
  setting_audit:         V,
  appraisal:             N,
  approvals_calibration: N,
  calibration_team_performance: N,
  pa_setting_project:    N,
  pa_setting_interview:  N,
  management_interview:  N,
  mgmt_interview_assessment: N,
  mgmt_interview_invitation: N,
};

const DEFAULT_SUPERVISOR: RolePermissions = {
  dashboard: V,
  dashboard_my: V,
  dashboard_approval: V,
  calibration_verification: N,
  analytics: N,
  profile: VE,
  profile_overview: VE,
  profile_results: V,
  profile_kpi: V,
  approvals: VA,
  approvals_kpi_business:   N,
  approvals_kpi_business_group: N,
  approvals_kpi_business_unit:  N,
  approvals_pa_measurement: VA,
  approvals_feedback:       VA,
  approvals_pa_setting:     VA,
  approvals_mgmt_interview: N,
  approvals_open_lock:      N,
  pa_monitoring: V,
  pa_monitoring_kpi:        V,
  pa_monitoring_smart:      V,
  pa_monitoring_appraisal:  V,
  pa_monitoring_managerial: V,
  pa_monitoring_project:    V,
  pa_monitoring_interview:  N,
  pa_summary: V,
  calibration: V,
  calibration_setting:    N,
  calibration_adjustment: N,
  calibration_interview:  V,
  evidence: N,
  evidence_kpi:       N,
  evidence_rca:       N,
  evidence_smart:     N,
  evidence_interview: N,
  pa_setting: V,
  pa_setting_kpi:   VCET,
  pa_setting_smart: VCE,
  pa_measurement: V,
  pa_measurement_kpi:        VCET,
  pa_measurement_rca:        VCET,
  pa_measurement_smart:      VCET,
  pa_measurement_appraisal:  VCET,
  pa_measurement_project:    VCET,
  pa_measurement_managerial: VCET,
  pa_measurement_feedback:   VCET,
  pa_measurement_interview:  N,
  history: V,
  documents: VCE,
  override: N,
  setting: N,
  setting_master: N,
  setting_master_company:   N,
  setting_master_kpi:       N,
  setting_master_appraisal: N,
  setting_master_managerial:N,
  setting_scores:        N,
  setting_modules:       N,
  setting_approval_mgmt: N,
  setting_approval_mgmt_flow:       N,
  setting_approval_mgmt_icf:        N,
  setting_approval_mgmt_other:      N,
  setting_approval_mgmt_delegation: N,
  setting_user_mgmt:     N,
  setting_user_mgmt_users:    N,
  setting_user_mgmt_grouping: N,
  setting_user_mgmt_login:    N,
  setting_access_mgmt:   N,
  setting_menu_mgmt:     N,
  setting_login_mgmt:    N,
  setting_notification:  N,
  setting_data_sync:     N,
  setting_cycle:         N,
  setting_audit:         N,
  appraisal:             V,
  appraisal_kpi:         V,
  appraisal_smart:       V,
  appraisal_form:        V,
  appraisal_project:     V,
  appraisal_managerial:  V,
  appraisal_feedback:    V,
  appraisal_interview:   V,
  approvals_calibration: N,
  pa_monitoring_feedback:    V,
  calibration_team_performance: V,
  pa_setting_project:    N,
  pa_setting_interview:  N,
  management_interview:  N,
  mgmt_interview_assessment: N,
  mgmt_interview_invitation: N,
};

const DEFAULT_EMPLOYEE: RolePermissions = {
  dashboard: V,
  dashboard_my: V,
  dashboard_approval: N,
  calibration_verification: N,
  analytics: N,
  profile: VE,
  profile_overview: VE,
  profile_results: V,
  profile_kpi: V,
  approvals: N,
  approvals_kpi_business:   N,
  approvals_kpi_business_group: N,
  approvals_kpi_business_unit:  N,
  approvals_pa_measurement: N,
  approvals_feedback:       N,
  approvals_pa_setting:     N,
  approvals_mgmt_interview: N,
  approvals_open_lock:      N,
  pa_monitoring: N,
  pa_monitoring_kpi:        N,
  pa_monitoring_smart:      N,
  pa_monitoring_appraisal:  N,
  pa_monitoring_managerial: N,
  pa_monitoring_project:    N,
  pa_monitoring_interview:  N,
  pa_summary: N,
  calibration: N,
  calibration_setting:    N,
  calibration_adjustment: N,
  calibration_interview:  N,
  evidence: N,
  evidence_kpi:       N,
  evidence_rca:       N,
  evidence_smart:     N,
  evidence_interview: N,
  pa_setting: V,
  pa_setting_kpi:   VCET,
  pa_setting_smart: VCET,
  pa_measurement: V,
  pa_measurement_kpi:        VCET,
  pa_measurement_rca:        VCET,
  pa_measurement_smart:      VCET,
  pa_measurement_appraisal:  VCET,
  pa_measurement_project:    VCET,
  pa_measurement_managerial: N,
  pa_measurement_feedback:   VCET,
  pa_measurement_interview:  N,
  history: N,
  documents: V,
  override: N,
  setting: N,
  setting_master: N,
  setting_master_company:   N,
  setting_master_kpi:       N,
  setting_master_appraisal: N,
  setting_master_managerial:N,
  setting_scores:        N,
  setting_modules:       N,
  setting_approval_mgmt: N,
  setting_approval_mgmt_flow:       N,
  setting_approval_mgmt_icf:        N,
  setting_approval_mgmt_other:      N,
  setting_approval_mgmt_delegation: N,
  setting_user_mgmt:     N,
  setting_user_mgmt_users:    N,
  setting_user_mgmt_grouping: N,
  setting_user_mgmt_login:    N,
  setting_access_mgmt:   N,
  setting_menu_mgmt:     N,
  setting_login_mgmt:    N,
  setting_notification:  N,
  setting_data_sync:     N,
  setting_cycle:         N,
  setting_audit:         N,
  appraisal:             V,
  appraisal_kpi:         V,
  appraisal_smart:       V,
  appraisal_form:        V,
  appraisal_project:     V,
  appraisal_managerial:  N,
  appraisal_feedback:    V,
  appraisal_interview:   N,
  approvals_calibration: N,
  pa_monitoring_feedback:    N,
  calibration_team_performance: N,
  pa_setting_project:    N,
  pa_setting_interview:  N,
  management_interview:  N,
  mgmt_interview_assessment: N,
  mgmt_interview_invitation: N,
};

const DEFAULT_BOD: RolePermissions = {
  dashboard: N,
  dashboard_my: N,
  dashboard_approval: N,
  calibration_verification: N,
  analytics: V,
  profile: N,
  profile_overview: VE,
  profile_results: V,
  profile_kpi: V,
  appraisal: N,
  appraisal_kpi:         N,
  appraisal_smart:       N,
  appraisal_form:        N,
  appraisal_project:     N,
  appraisal_managerial:  N,
  appraisal_feedback:    N,
  appraisal_interview:   N,
  approvals: VA,
  approvals_kpi_business:    N,
  approvals_kpi_business_group: N,
  approvals_kpi_business_unit:  N,
  approvals_pa_measurement:  VA,
  approvals_feedback:        VA,
  approvals_pa_setting:      VA,
  approvals_mgmt_interview:  VA,
  approvals_open_lock:       N,
  approvals_calibration:     VA,
  pa_monitoring: V,
  pa_monitoring_kpi:        V,
  pa_monitoring_smart:      V,
  pa_monitoring_appraisal:  V,
  pa_monitoring_managerial: V,
  pa_monitoring_project:    V,
  pa_monitoring_interview:  V,
  pa_monitoring_feedback:   N,
  pa_summary: V,
  calibration: V,
  calibration_setting:          N,
  calibration_adjustment:       V,
  calibration_interview:        N,
  calibration_team_performance: N,
  evidence: N,
  evidence_kpi:       N,
  evidence_rca:       N,
  evidence_smart:     N,
  evidence_interview: N,
  pa_setting: N,
  pa_setting_kpi:       N,
  pa_setting_smart:     N,
  pa_setting_project:   N,
  pa_setting_interview: N,
  pa_measurement: N,
  pa_measurement_kpi:        N,
  pa_measurement_rca:        N,
  pa_measurement_smart:      N,
  pa_measurement_appraisal:  N,
  pa_measurement_project:    N,
  pa_measurement_managerial: N,
  pa_measurement_feedback:   N,
  pa_measurement_interview:  N,
  management_interview: V,
  mgmt_interview_assessment: VCEA,
  mgmt_interview_invitation: N,
  history: V,
  documents: V,
  override: N,
  setting: N,
  setting_master: N,
  setting_master_company:    N,
  setting_master_kpi:        N,
  setting_master_appraisal:  N,
  setting_master_managerial: N,
  setting_scores:        N,
  setting_modules:       N,
  setting_cycle:         N,
  setting_approval_mgmt: N,
  setting_approval_mgmt_flow:       N,
  setting_approval_mgmt_icf:        N,
  setting_approval_mgmt_other:      N,
  setting_approval_mgmt_delegation: N,
  setting_user_mgmt:     N,
  setting_user_mgmt_users:    N,
  setting_user_mgmt_grouping: N,
  setting_user_mgmt_login:    N,
  setting_access_mgmt:   N,
  setting_menu_mgmt:     N,
  setting_login_mgmt:    N,
  setting_notification:  N,
  setting_data_sync:     N,
  setting_audit:         N,
};

const DEFAULT_GM: RolePermissions = {
  ...DEFAULT_SUPERVISOR,
  dashboard: V,
  analytics: V,
  approvals_kpi_business: N,
  approvals_kpi_business_unit: N,
  pa_monitoring_interview: N,
  calibration: V,
  calibration_adjustment: N,
  calibration_team_performance: VE,
  pa_setting_interview: N,
};

// Default untuk menu baru (Feedback, Archive, Calibration Approval SOY/EOY):
// - Form Feedback: semua role
// - Follow-Up Feedback & Archive: Administrator & HR ICF (role lain via Access Management)
// - Calibration Approval SOY/EOY: mengikuti hak akses Calibration Approval masing-masing role
function applyNewMenuDefaults(role: BuiltinRole, perms: RolePermissions): RolePermissions {
  const isHrAdmin = role === "Administrator" || role === "HR ICF";
  const isDefaultExecSummaryRole =
    isHrAdmin || role === "BOD" || role === "Director" || role === "DirectorNonOpr";
  const isDefaultDelegationRole =
    isHrAdmin || role === "BOD" || role === "Director" || role === "DirectorNonOpr" || role === "GM" || role === "VGM" || role === "Coordinator";
  const calib = perms.approvals_calibration ?? N;
  const baseAnalytics = perms.analytics ?? N;
  return {
    ...perms,
    analytics_appraisal: perms.analytics_appraisal ?? baseAnalytics,
    analytics_executive_summary:
      perms.analytics_executive_summary ?? (isDefaultExecSummaryRole ? (isHrAdmin ? T : V) : N),
    setting_user_mgmt_login: perms.setting_user_mgmt_login ?? (isHrAdmin ? T : N),
    setting_login_mgmt: perms.setting_login_mgmt ?? (isHrAdmin ? T : N),
    feedback: perms.feedback ?? V,
    feedback_form: perms.feedback_form ?? VCE,
    feedback_followup: perms.feedback_followup ?? (isHrAdmin ? T : N),
    setting_archive: perms.setting_archive ?? (isHrAdmin ? T : N),
    approvals_delegation: perms.approvals_delegation ?? (isDefaultDelegationRole ? (isHrAdmin ? T : VCEA) : N),
    approvals_calibration_soy: perms.approvals_calibration_soy ?? calib,
    approvals_calibration_eoy: perms.approvals_calibration_eoy ?? calib,
  };
}

export const BUILTIN_DEFAULTS: Record<BuiltinRole, RolePermissions> = {
  "Administrator": applyNewMenuDefaults("Administrator", DEFAULT_ADMIN),
  "BOD":           applyNewMenuDefaults("BOD", DEFAULT_BOD),
  "Director":      applyNewMenuDefaults("Director", DEFAULT_DIRECTOR),
  "DirectorNonOpr": applyNewMenuDefaults("DirectorNonOpr", {
    ...DEFAULT_DIRECTOR,
  }),
  "GM":            applyNewMenuDefaults("GM", DEFAULT_GM),
  "VGM":           applyNewMenuDefaults("VGM", DEFAULT_GM),
  "Coordinator":   applyNewMenuDefaults("Coordinator", DEFAULT_GM),
  "Division":      applyNewMenuDefaults("Division", DEFAULT_SUPERVISOR),
  "Departement":   applyNewMenuDefaults("Departement", DEFAULT_SUPERVISOR),
  "HR Unit":       applyNewMenuDefaults("HR Unit", DEFAULT_HR_UNIT),
  "HR ICF":        applyNewMenuDefaults("HR ICF", DEFAULT_HR_ICF),
  "Supervisor":    applyNewMenuDefaults("Supervisor", DEFAULT_SUPERVISOR),
  "Employee":      applyNewMenuDefaults("Employee", DEFAULT_EMPLOYEE),
};

export const BUILTIN_ROLES: BuiltinRole[] = [
  "Administrator",
  "BOD",
  "Director",
  "DirectorNonOpr",
  "GM",
  "VGM",
  "Coordinator",
  "Division",
  "Departement",
  "HR Unit",
  "HR ICF",
  "Supervisor",
  "Employee",
];

const ROLE_COLORS: Record<string, string> = {
  "Administrator": "bg-slate-100 text-slate-700 border-slate-200",
  "BOD":           "bg-red-100 text-red-800 border-red-200",
  "Director":      "bg-rose-100 text-rose-700 border-rose-200",
  "DirectorNonOpr": "bg-pink-100 text-pink-800 border-pink-200",
  "GM":            "bg-indigo-100 text-indigo-700 border-indigo-200",
  "VGM":           "bg-teal-100 text-teal-800 border-teal-200",
  "vGM":           "bg-teal-100 text-teal-800 border-teal-200",
  "Coordinator":   "bg-teal-100 text-teal-800 border-teal-200",
  "Division":      "bg-sky-100 text-sky-700 border-sky-200",
  "Departement":   "bg-cyan-100 text-cyan-800 border-cyan-200",
  "HR Unit":       "bg-purple-100 text-purple-700 border-purple-200",
  "HR ICF":        "bg-amber-100 text-amber-700 border-amber-200",
  "Supervisor":    "bg-blue-100 text-blue-700 border-blue-200",
  "Employee":      "bg-emerald-100 text-emerald-700 border-emerald-200",
};

const PERM_KEYS: (keyof Permission)[] = ["view", "create", "edit", "delete", "approve"];
const PERM_LABELS: Record<keyof Permission, string> = { view: "View", create: "Create", edit: "Edit", delete: "Delete", approve: "Approve" };

function deepClone<T>(obj: T): T {
  return JSON.parse(JSON.stringify(obj));
}

interface PermRowProps {
  item: MenuItem;
  depth: number;
  selectedPermsList: RolePermissions[];
  onChange: (id: string, key: keyof Permission, val: boolean) => void;
  expanded: Set<string>;
  toggleExpand: (id: string) => void;
  search: string;
}

function matchSearch(item: MenuItem, q: string): boolean {
  if (item.label.toLowerCase().includes(q)) return true;
  return item.children?.some(c => matchSearch(c, q)) ?? false;
}

function PermRow({ item, depth, selectedPermsList, onChange, expanded, toggleExpand, search }: PermRowProps) {
  const q = search.toLowerCase();
  if (q && !matchSearch(item, q)) return null;

  const hasChildren = item.children && item.children.length > 0;
  const isExpanded = expanded.has(item.id);
  const getCellState = (key: keyof Permission): "all" | "none" | "indeterminate" => {
    if (selectedPermsList.length === 0) return "none";
    const checkedCount = selectedPermsList.filter(
      (rp) => (rp[item.id] ?? EMPTY_PERM)[key],
    ).length;
    if (checkedCount === 0) return "none";
    if (checkedCount === selectedPermsList.length) return "all";
    return "indeterminate";
  };

  return (
    <>
      <tr className={`border-b border-gray-50 hover:bg-gray-50/50 transition-colors ${depth === 0 ? "bg-gray-50/40" : ""}`}>
        <td className="px-4 py-2.5" style={{ paddingLeft: `${16 + depth * 20}px` }}>
          <div className="flex items-center gap-2">
            {hasChildren ? (
              <button onClick={() => toggleExpand(item.id)} className="text-gray-400 hover:text-gray-600">
                <ChevronRight size={14} className={`transition-transform ${isExpanded ? "rotate-90" : ""}`} />
              </button>
            ) : (
              <span className="w-3.5 h-3.5 inline-block" />
            )}
            <span className={`text-sm ${depth === 0 ? "font-semibold text-gray-700" : "text-gray-600"}`}>{item.label}</span>
          </div>
        </td>
        {PERM_KEYS.map(key => (
          <td key={key} className="px-4 py-2.5 text-center">
            <IndeterminateCheckbox
              state={getCellState(key)}
              onChange={val => onChange(item.id, key, val)}
            />
          </td>
        ))}
      </tr>
      {hasChildren && isExpanded && item.children!.map(child => (
        <PermRow
          key={child.id}
          item={child}
          depth={depth + 1}
          selectedPermsList={selectedPermsList}
          onChange={onChange}
          expanded={expanded}
          toggleExpand={toggleExpand}
          search={search}
        />
      ))}
    </>
  );
}

interface SaveModalProps {
  roles: Role[];
  onConfirm: () => void;
  onClose: () => void;
}

function SaveModal({ roles, onConfirm, onClose }: SaveModalProps) {
  const rolesLabel = roles.join(", ");
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40" onClick={onClose}>
      <div className="bg-white rounded-xl shadow-xl w-full max-w-md mx-4 p-6" onClick={e => e.stopPropagation()}>
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center">
            <Shield size={18} className="text-blue-600" />
          </div>
          <div>
            <h2 className="font-semibold text-gray-800">Save Changes</h2>
            <p className="text-sm text-gray-500">
              Update access for <span className="font-medium">{roles.length} Role{roles.length > 1 ? "s" : ""}</span>?
            </p>
          </div>
        </div>
        <p className="text-sm text-gray-600 mb-5 leading-relaxed">
          Perubahan hak akses akan disimpan sekaligus untuk role: <strong>{rolesLabel}</strong>.
        </p>
        <div className="flex justify-end gap-2">
          <button onClick={onClose} className="px-4 py-2 text-sm border border-gray-200 rounded-lg text-gray-600 hover:bg-gray-50">Cancel</button>
          <button onClick={() => { onConfirm(); onClose(); }} className="px-4 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-1.5">
            <Save size={14} /> Confirm Save
          </button>
        </div>
      </div>
    </div>
  );
}

interface AddAccessModalProps {
  existingRoles: Role[];
  onAdd: (name: string, baseRole?: Role, meta?: AccessRoleMetadata) => void;
  onClose: () => void;
}

function AddAccessModal({ existingRoles, onAdd, onClose }: AddAccessModalProps) {
  const [name, setName] = useState("");
  const [baseRole, setBaseRole] = useState<string>("");
  const [excludeFromCalibrationHC, setExcludeFromCalibrationHC] = useState(false);
  const [excludeFromVerification, setExcludeFromVerification] = useState(false);
  const [allowedCompanyUnits, setAllowedCompanyUnits] = useState<string[]>([]);
  const duplicate = name.trim() && existingRoles.map(r => r.toLowerCase()).includes(name.trim().toLowerCase());
  const valid = name.trim().length > 0 && !duplicate;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40" onClick={onClose}>
      <div className="bg-white rounded-xl shadow-xl w-full max-w-xl mx-4 p-6 max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-indigo-50 flex items-center justify-center">
              <Plus size={18} className="text-indigo-600" />
            </div>
            <div>
              <h2 className="font-semibold text-gray-800">Add New Access</h2>
              <p className="text-sm text-gray-500">Create a new custom role</p>
            </div>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 p-1">
            <X size={18} />
          </button>
        </div>
        <div className="mb-5 space-y-3.5">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Role Name</label>
            <input
              autoFocus
              value={name}
              onChange={e => setName(e.target.value)}
              onKeyDown={e => {
                if (e.key === "Enter" && valid) {
                  onAdd(name.trim(), baseRole || undefined, {
                    excludeFromCalibrationHC,
                    excludeFromVerification,
                    allowedCompanyUnits,
                  });
                  onClose();
                }
              }}
              placeholder="e.g. Finance Manager"
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
            />
            {duplicate && (
              <p className="text-xs text-red-500 mt-1">A role with this name already exists.</p>
            )}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Copy Initial Permissions From (Optional)</label>
            <select
              value={baseRole}
              onChange={e => setBaseRole(e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 bg-white"
            >
              <option value="">— Empty (All Permissions Disabled) —</option>
              {existingRoles.map(r => (
                <option key={r} value={r}>{r}</option>
              ))}
            </select>
          </div>
          <HierarchicalCompanyUnitChecklist
            selectedUnits={allowedCompanyUnits}
            onChange={setAllowedCompanyUnits}
          />
          <div className="rounded-xl border border-gray-200 bg-gray-50/70 p-3.5 space-y-2.5">
            <p className="text-xs font-semibold text-[#1A284F]">Pengaturan Headcount Kalibrasi &amp; Verification</p>
            <label className="flex items-start gap-2.5 cursor-pointer text-xs text-gray-700">
              <input
                type="checkbox"
                checked={excludeFromCalibrationHC}
                onChange={e => setExcludeFromCalibrationHC(e.target.checked)}
                className="mt-0.5 w-4 h-4 rounded accent-indigo-600 cursor-pointer shrink-0"
              />
              <span>
                <strong>Tidak masuk dalam Headcount</strong> pada Grade Distribution, Calibration Setting, &amp; Calibration Adjustment
              </span>
            </label>
            <label className="flex items-start gap-2.5 cursor-pointer text-xs text-gray-700">
              <input
                type="checkbox"
                checked={excludeFromVerification}
                onChange={e => setExcludeFromVerification(e.target.checked)}
                className="mt-0.5 w-4 h-4 rounded accent-indigo-600 cursor-pointer shrink-0"
              />
              <span>
                <strong>Tidak masuk dalam Verification</strong> (/calibration/verification)
              </span>
            </label>
            <p className="text-xs text-gray-400 mt-1.5">
              This role will immediately become available in User Management, Menu Management, and Data Sync.
            </p>
          </div>
        </div>
        <div className="flex justify-end gap-2">
          <button onClick={onClose} className="px-4 py-2 text-sm border border-gray-200 rounded-lg text-gray-600 hover:bg-gray-50">Cancel</button>
          <button
            disabled={!valid}
            onClick={() => {
              if (valid) {
                onAdd(name.trim(), baseRole || undefined, {
                  excludeFromCalibrationHC,
                  excludeFromVerification,
                  allowedCompanyUnits,
                });
                onClose();
              }
            }}
            className="px-4 py-2 text-sm bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 flex items-center gap-1.5 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <Plus size={14} /> Create Role
          </button>
        </div>
      </div>
    </div>
  );
}

interface EditRoleModalProps {
  role: Role;
  isBuiltin: boolean;
  existingRoles: Role[];
  initialMeta: AccessRoleMetadata;
  onSave: (oldRole: Role, newName: Role, meta: AccessRoleMetadata) => void;
  onClose: () => void;
}

function EditRoleModal({ role, isBuiltin, existingRoles, initialMeta, onSave, onClose }: EditRoleModalProps) {
  const [name, setName] = useState(role);
  const [excludeFromCalibrationHC, setExcludeFromCalibrationHC] = useState(initialMeta.excludeFromCalibrationHC);
  const [excludeFromVerification, setExcludeFromVerification] = useState(initialMeta.excludeFromVerification);
  const [allowedCompanyUnits, setAllowedCompanyUnits] = useState<string[]>(initialMeta.allowedCompanyUnits ?? []);
  const duplicate =
    name.trim().toLowerCase() !== role.toLowerCase() &&
    existingRoles.map(r => r.toLowerCase()).includes(name.trim().toLowerCase());
  const valid = name.trim().length > 0 && !duplicate;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40" onClick={onClose}>
      <div className="bg-white rounded-xl shadow-xl w-full max-w-xl mx-4 p-6 max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center">
              <Edit2 size={18} className="text-blue-600" />
            </div>
            <div>
              <h2 className="font-semibold text-gray-800">Edit Role Settings</h2>
              <p className="text-sm text-gray-500">Configure role settings for <span className="font-medium">{role}</span></p>
            </div>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 p-1">
            <X size={18} />
          </button>
        </div>
        <div className="mb-5 space-y-3.5">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Role Name</label>
            <input
              value={name}
              disabled={isBuiltin}
              onChange={e => setName(e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400 disabled:bg-gray-100 disabled:text-gray-500"
            />
            {isBuiltin && (
              <p className="text-[11px] text-gray-400 mt-1">Nama role sistem bawaan tidak dapat diubah, namun pengaturan Headcount &amp; Verification di bawah dapat disesuaikan.</p>
            )}
            {duplicate && (
              <p className="text-xs text-red-500 mt-1">A role with this name already exists.</p>
            )}
          </div>
          <HierarchicalCompanyUnitChecklist
            selectedUnits={allowedCompanyUnits}
            onChange={setAllowedCompanyUnits}
          />
          <div className="rounded-xl border border-gray-200 bg-gray-50/70 p-3.5 space-y-2.5">
            <p className="text-xs font-semibold text-[#1A284F]">Pengaturan Headcount Kalibrasi &amp; Verification</p>
            <label className="flex items-start gap-2.5 cursor-pointer text-xs text-gray-700">
              <input
                type="checkbox"
                checked={excludeFromCalibrationHC}
                onChange={e => setExcludeFromCalibrationHC(e.target.checked)}
                className="mt-0.5 w-4 h-4 rounded accent-blue-600 cursor-pointer shrink-0"
              />
              <span>
                <strong>Tidak masuk dalam Headcount</strong> pada Grade Distribution, Calibration Setting, &amp; Calibration Adjustment
              </span>
            </label>
            <label className="flex items-start gap-2.5 cursor-pointer text-xs text-gray-700">
              <input
                type="checkbox"
                checked={excludeFromVerification}
                onChange={e => setExcludeFromVerification(e.target.checked)}
                className="mt-0.5 w-4 h-4 rounded accent-blue-600 cursor-pointer shrink-0"
              />
              <span>
                <strong>Tidak masuk dalam Verification</strong> (/calibration/verification)
              </span>
            </label>
          </div>
        </div>
        <div className="flex justify-end gap-2">
          <button onClick={onClose} className="px-4 py-2 text-sm border border-gray-200 rounded-lg text-gray-600 hover:bg-gray-50">Cancel</button>
          <button
            disabled={!valid}
            onClick={() => {
              if (valid) {
                onSave(role, name.trim(), {
                  excludeFromCalibrationHC,
                  excludeFromVerification,
                  allowedCompanyUnits,
                });
                onClose();
              }
            }}
            className="px-4 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-1.5 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <Save size={14} /> Save Role Settings
          </button>
        </div>
      </div>
    </div>
  );
}

function IndeterminateCheckbox({ state, onChange }: { state: "all" | "none" | "indeterminate"; onChange: (val: boolean) => void }) {
  const ref = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (ref.current) {
      ref.current.indeterminate = state === "indeterminate";
      ref.current.checked = state === "all";
    }
  }, [state]);

  return (
    <input
      ref={ref}
      type="checkbox"
      className="w-4 h-4 rounded accent-blue-600 cursor-pointer"
      onChange={e => onChange(e.target.checked)}
    />
  );
}

const ACCESS_ROLES_KEY = "pa_access_roles_v1";
const ACCESS_PERMS_KEY = "pa_access_permissions_v3";
const ACCESS_ROLE_META_KEY = "pa_access_role_meta_v1";
const ACCESS_GROUPS_KEY = "pa_access_groups_v1";
const ACCESS_GROUP_CONFIGS_KEY = "pa_access_group_configs_v1";

let _cachedAccessRolesRaw: string | null | undefined = undefined;
let _cachedAccessRoles: Role[] = [...BUILTIN_ROLES];
let _cachedRoleMetaSig: string | undefined = undefined;
let _cachedRoleMetaMap: Record<Role, AccessRoleMetadata> = {};
let _cachedRolePermsSig: string | undefined = undefined;
let _cachedRolePermsMap: Record<Role, RolePermissions> = {};
let _cachedAccessGroupsRaw: string | null | undefined = undefined;
let _cachedAccessGroups: GroupName[] = [...BUILTIN_GROUPS];
let _cachedGroupConfigsSig: string | undefined = undefined;
let _cachedGroupConfigsMap: Record<GroupName, AccessGroupConfig> = {};
let _cachedGroupConfigsNormMap: Map<string, AccessGroupConfig> = new Map();

const EMPTY_ROLE_META: AccessRoleMetadata = { excludeFromCalibrationHC: false, excludeFromVerification: false };

function loadAccessRoleMetadataMapInternal(): Record<Role, AccessRoleMetadata> {
  const defaults: Record<string, AccessRoleMetadata> = {
    "Administrator": { excludeFromCalibrationHC: false, excludeFromVerification: false },
    "BOD":           { excludeFromCalibrationHC: true,  excludeFromVerification: true  },
    "Director":      { excludeFromCalibrationHC: true,  excludeFromVerification: true  },
    "DirectorNonOpr": { excludeFromCalibrationHC: true, excludeFromVerification: true  },
    "GM":            { excludeFromCalibrationHC: false, excludeFromVerification: false },
    "VGM":           { excludeFromCalibrationHC: false, excludeFromVerification: false },
    "Coordinator":   { excludeFromCalibrationHC: false, excludeFromVerification: false },
    "Division":      { excludeFromCalibrationHC: false, excludeFromVerification: false },
    "Departement":   { excludeFromCalibrationHC: false, excludeFromVerification: false },
    "HR Unit":       { excludeFromCalibrationHC: false, excludeFromVerification: false },
    "HR ICF":        { excludeFromCalibrationHC: false, excludeFromVerification: false },
    "Supervisor":    { excludeFromCalibrationHC: false, excludeFromVerification: false },
    "Employee":      { excludeFromCalibrationHC: false, excludeFromVerification: false },
  };
  const saved = loadPersistedState<Record<Role, AccessRoleMetadata>>(ACCESS_ROLE_META_KEY, {});
  const roles = loadAccessRoles();
  const result: Record<Role, AccessRoleMetadata> = {};
  for (const r of roles) {
    const base = defaults[r] ?? { excludeFromCalibrationHC: false, excludeFromVerification: false };
    const s =
      saved?.[r] ??
      (r === "VGM" ? saved?.["vGM"] : undefined) ??
      (r === "Coordinator" ? (saved?.["VGM"] ?? saved?.["vGM"]) : undefined);
    result[r] = s && typeof s === "object"
      ? {
          excludeFromCalibrationHC: Boolean(s.excludeFromCalibrationHC ?? base.excludeFromCalibrationHC),
          excludeFromVerification: Boolean(s.excludeFromVerification ?? base.excludeFromVerification),
          allowedCompanyUnits: Array.isArray(s.allowedCompanyUnits)
            ? Array.from(new Set(s.allowedCompanyUnits.map((u) => (u.trim().toUpperCase() === "ASD" || u.trim().toUpperCase() === "RSUP ASD" ? "PT RSUP ASD" : u)).filter(Boolean)))
            : base.allowedCompanyUnits ?? [],
        }
      : { ...base, allowedCompanyUnits: base.allowedCompanyUnits ?? [] };
  }
  return result;
}

export function loadAccessRoleMetadataMap(): Record<Role, AccessRoleMetadata> {
  const sig = `${safeGetLocalRaw(ACCESS_ROLES_KEY) ?? ""}::${safeGetLocalRaw(ACCESS_ROLE_META_KEY) ?? ""}`;
  if (_cachedRoleMetaSig === sig) {
    return _cachedRoleMetaMap;
  }
  const result = loadAccessRoleMetadataMapInternal();
  _cachedRoleMetaSig = sig;
  _cachedRoleMetaMap = result;
  return result;
}

export function getRoleMetadata(role: Role): AccessRoleMetadata {
  if (!role) return EMPTY_ROLE_META;
  const normRole = role.trim().toLowerCase() === "vgm" ? "VGM" : role;
  const map = loadAccessRoleMetadataMap();
  return map[normRole] ?? EMPTY_ROLE_META;
}
function getAllExpandableIds(items: MenuItem[] = MENU_STRUCTURE): string[] {
  const ids: string[] = [];
  function walk(list: MenuItem[]) {
    for (const item of list) {
      if (item.children && item.children.length > 0) {
        ids.push(item.id);
        walk(item.children);
      }
    }
  }
  walk(items);
  return ids;
}

function findDescendantIds(targetId: string, items: MenuItem[] = MENU_STRUCTURE): string[] {
  const result: string[] = [];
  function collect(list: MenuItem[]) {
    for (const item of list) {
      result.push(item.id);
      if (item.children) collect(item.children);
    }
  }
  function search(list: MenuItem[]): boolean {
    for (const item of list) {
      if (item.id === targetId) {
        if (item.children) collect(item.children);
        return true;
      }
      if (item.children && search(item.children)) return true;
    }
    return false;
  }
  search(items);
  return result;
}

function findAncestorIds(targetId: string, items: MenuItem[] = MENU_STRUCTURE): string[] {
  const path: string[] = [];
  function dfs(list: MenuItem[], ancestors: string[]): boolean {
    for (const item of list) {
      if (item.id === targetId) {
        path.push(...ancestors);
        return true;
      }
      if (item.children && dfs(item.children, [...ancestors, item.id])) {
        return true;
      }
    }
    return false;
  }
  dfs(items, []);
  return path;
}

function buildDefaultPermissionsMap(): Record<Role, RolePermissions> {
  return {
    "Administrator": deepClone(BUILTIN_DEFAULTS["Administrator"]),
    "BOD":           deepClone(BUILTIN_DEFAULTS["BOD"]),
    "Director":      deepClone(BUILTIN_DEFAULTS["Director"]),
    "DirectorNonOpr": deepClone(BUILTIN_DEFAULTS["DirectorNonOpr"]),
    "GM":            deepClone(BUILTIN_DEFAULTS["GM"]),
    "VGM":           deepClone(BUILTIN_DEFAULTS["VGM"]),
    "Coordinator":   deepClone(BUILTIN_DEFAULTS["Coordinator"]),
    "Division":      deepClone(BUILTIN_DEFAULTS["Division"]),
    "Departement":   deepClone(BUILTIN_DEFAULTS["Departement"]),
    "HR Unit":       deepClone(BUILTIN_DEFAULTS["HR Unit"]),
    "HR ICF":        deepClone(BUILTIN_DEFAULTS["HR ICF"]),
    "Supervisor":    deepClone(BUILTIN_DEFAULTS["Supervisor"]),
    "Employee":      deepClone(BUILTIN_DEFAULTS["Employee"]),
  };
}

export function loadAccessRoles(): Role[] {
  const raw = safeGetLocalRaw(ACCESS_ROLES_KEY);
  if (_cachedAccessRolesRaw === raw) {
    return _cachedAccessRoles;
  }
  const saved = loadPersistedState<Role[]>(ACCESS_ROLES_KEY, [...BUILTIN_ROLES]);
  const merged: Role[] = [...BUILTIN_ROLES];
  if (Array.isArray(saved)) {
    for (const r of saved) {
      if (!r || typeof r !== "string") continue;
      const canon = r.trim().toLowerCase() === "vgm" ? "VGM" : r.trim();
      if (canon && !merged.some((m) => m.toLowerCase() === canon.toLowerCase())) {
        merged.push(canon);
      }
    }
  }
  _cachedAccessRolesRaw = raw;
  _cachedAccessRoles = merged;
  return merged;
}

export function loadRolePermissionsMap(): Record<Role, RolePermissions> {
  const sig = `${safeGetLocalRaw(ACCESS_ROLES_KEY) ?? ""}::${safeGetLocalRaw(ACCESS_PERMS_KEY) ?? ""}`;
  if (_cachedRolePermsSig === sig) {
    return _cachedRolePermsMap;
  }
  const defaults = buildDefaultPermissionsMap();
  const saved = loadPersistedState<Record<Role, RolePermissions>>(ACCESS_PERMS_KEY, {});
  const roles = loadAccessRoles();
  const result: Record<Role, RolePermissions> = {};

  for (const role of roles) {
    const base = defaults[role] ? deepClone(defaults[role]) : emptyPermissions();
    const savedRole =
      saved?.[role] ??
      (role === "VGM" ? saved?.["vGM"] : undefined) ??
      (role === "Coordinator" ? (saved?.["VGM"] ?? saved?.["vGM"]) : undefined);
    if (savedRole && typeof savedRole === "object") {
      result[role] = { ...base, ...savedRole };
    } else {
      result[role] = base;
    }
    if (role === "HR Unit") {
      for (const measKey of ["pa_measurement_kpi", "pa_measurement_rca", "pa_measurement_smart"] as const) {
        const cur = result[role][measKey];
        if (cur?.view && cur?.edit && !cur.create) {
          result[role][measKey] = { ...cur, create: true };
        }
      }
    }
    // Form Feedback tersedia untuk semua role (termasuk role custom) kecuali dimatikan eksplisit
    if (!savedRole?.feedback) result[role].feedback = result[role].feedback?.view ? result[role].feedback : { ...V };
    if (!savedRole?.feedback_form) result[role].feedback_form = result[role].feedback_form?.view ? result[role].feedback_form : { ...VCE };
    // Approval Calibration (Setting SOY & Adjustment EOY) khusus untuk Director, DirectorNonOpr, BOD, Administrator, HR ICF
    const isCalApprovalAllowedRole =
      role === "Director" ||
      role === "DirectorNonOpr" ||
      role === "BOD" ||
      role === "Administrator" ||
      role === "HR ICF" ||
      role === "HR Admin";
    if (!isCalApprovalAllowedRole) {
      result[role].approvals_calibration = { ...N };
      result[role].approvals_calibration_soy = { ...N };
      result[role].approvals_calibration_eoy = { ...N };
    } else {
      if (!result[role].approvals?.view) result[role].approvals = { ...VA };
      if (!result[role].approvals_calibration?.view) result[role].approvals_calibration = { ...VA };
      if (!result[role].approvals_calibration_soy?.view) result[role].approvals_calibration_soy = { ...VA };
      if (!result[role].approvals_calibration_eoy?.view) result[role].approvals_calibration_eoy = { ...VA };
    }
  }
  _cachedRolePermsSig = sig;
  _cachedRolePermsMap = result;
  return result;
}

export function getRolePermissions(role: Role): RolePermissions {
  const normalized =
    role === "HR Admin"
      ? "Administrator"
      : role.trim().toLowerCase() === "vgm"
      ? "VGM"
      : role;
  const map = loadRolePermissionsMap();
  return map[normalized] ?? map["Employee"] ?? emptyPermissions();
}

export function hasRolePermission(
  role: Role,
  menuId: string,
  action: keyof Permission = "view",
): boolean {
  if (!role) return false;
  const perms = getRolePermissions(role);
  return Boolean(perms[menuId]?.[action]);
}

export function canRoleViewMenu(role: Role, menuId: string): boolean {
  if (!role) return false;
  const perms = getRolePermissions(role);
  if (perms[menuId]?.view) return true;
  // Also check if any descendant of menuId has view === true
  const descendants = findDescendantIds(menuId);
  if (descendants.length > 0) {
    return descendants.some((childId) => Boolean(perms[childId]?.view));
  }
  return false;
}

export function updateMenuViewRolesFromMenuManagement(
  menuId: string,
  allowedRoles: Role[],
): void {
  const currentMap = loadRolePermissionsMap();
  const allRoles = loadAccessRoles();
  const nextMap: Record<Role, RolePermissions> = { ...currentMap };
  const descendants = findDescendantIds(menuId);

  for (const role of allRoles) {
    const rolePerm = { ...(nextMap[role] ?? emptyPermissions()) };
    const shouldView = allowedRoles.includes(role);
    const prevPerm = rolePerm[menuId] ?? { ...EMPTY_PERM };
    rolePerm[menuId] = { ...prevPerm, view: shouldView };
    if (!shouldView) {
      // Jika parent di-nonaktifkan untuk role ini, matikan seluruh sub-item di bawahnya
      for (const descId of descendants) {
        const descPerm = rolePerm[descId] ?? { ...EMPTY_PERM };
        rolePerm[descId] = { ...descPerm, view: false };
      }
    } else if (descendants.length > 0) {
      // Jika parent diaktifkan dan belum ada satu pun sub-item yang aktif, aktifkan sub-itemnya
      const anyDescendantActive = descendants.some((dId) => Boolean(rolePerm[dId]?.view));
      if (!anyDescendantActive) {
        for (const descId of descendants) {
          const descPerm = rolePerm[descId] ?? { ...EMPTY_PERM };
          rolePerm[descId] = { ...descPerm, view: true };
        }
      }
    }
    if (shouldView) {
      for (const ancestorId of findAncestorIds(menuId)) {
        const ancPerm = rolePerm[ancestorId] ?? { ...EMPTY_PERM };
        rolePerm[ancestorId] = { ...ancPerm, view: true };
      }
    }
    nextMap[role] = rolePerm;
  }

  savePersistedState(ACCESS_PERMS_KEY, nextMap);
  queueMicrotask(() => window.dispatchEvent(new Event(ACCESS_UPDATED_EVENT)));
}

function normGroupLookupKey(val?: string | null): string {
  return String(val ?? "")
    .trim()
    .toLowerCase()
    .replace(/\s*\/\s*/g, "/")
    .replace(/\s+/g, " ");
}

export function loadAccessGroups(): GroupName[] {
  const raw = safeGetLocalRaw(ACCESS_GROUPS_KEY);
  if (_cachedAccessGroupsRaw === raw) {
    return _cachedAccessGroups;
  }
  const saved = loadPersistedState<GroupName[]>(ACCESS_GROUPS_KEY, [...BUILTIN_GROUPS]);
  const merged: GroupName[] = [...BUILTIN_GROUPS];
  const seenNorm = new Set(merged.map((m) => normGroupLookupKey(m)));
  if (Array.isArray(saved)) {
    for (const g of saved) {
      const nk = normGroupLookupKey(g);
      if (g && typeof g === "string" && nk && !seenNorm.has(nk)) {
        seenNorm.add(nk);
        merged.push(g);
      }
    }
  }
  _cachedAccessGroupsRaw = raw;
  _cachedAccessGroups = merged;
  return merged;
}

function buildDefaultGroupConfigsMap(): Record<GroupName, AccessGroupConfig> {
  return {
    "Operasional":           deepClone(BUILTIN_GROUP_DEFAULTS["Operasional"]),
    "Ka./Wa.Ka.Seksi":       deepClone(BUILTIN_GROUP_DEFAULTS["Ka./Wa.Ka.Seksi"]),
    "Ka./Wa.Ka.Bagian":      deepClone(BUILTIN_GROUP_DEFAULTS["Ka./Wa.Ka.Bagian"]),
    "Ka./Wa.Ka.Dept":        deepClone(BUILTIN_GROUP_DEFAULTS["Ka./Wa.Ka.Dept"]),
    "Ka./Wa.Ka.Div ke atas": deepClone(BUILTIN_GROUP_DEFAULTS["Ka./Wa.Ka.Div ke atas"]),
    "GM / VGM":              deepClone(BUILTIN_GROUP_DEFAULTS["GM / VGM"]),
    "Direktur / Director":   deepClone(BUILTIN_GROUP_DEFAULTS["Direktur / Director"]),
  };
}

export function loadAccessGroupConfigs(): Record<GroupName, AccessGroupConfig> {
  const sig = `${safeGetLocalRaw(ACCESS_GROUPS_KEY) ?? ""}::${safeGetLocalRaw(ACCESS_GROUP_CONFIGS_KEY) ?? ""}`;
  if (_cachedGroupConfigsSig === sig) {
    return _cachedGroupConfigsMap;
  }
  const defaults = buildDefaultGroupConfigsMap();
  const saved = loadPersistedState<Record<GroupName, AccessGroupConfig>>(ACCESS_GROUP_CONFIGS_KEY, {});
  const groups = loadAccessGroups();
  const result: Record<GroupName, AccessGroupConfig> = {};
  const normMap = new Map<string, AccessGroupConfig>();
  const savedEntries = saved && typeof saved === "object" ? Object.entries(saved) : [];

  for (const g of groups) {
    const gNorm = normGroupLookupKey(g);
    const base: AccessGroupConfig = defaults[g]
      ? deepClone(defaults[g])
      : {
          name: g,
          description: `Custom user grouping: ${g}`,
          authorityLevel: gNorm === "gm/vgm" || gNorm === "level gm/vgm" ? "gm_unit" : "operational",
          allowedModules: [
            "KPI (Setting/Measurement)",
            "SMART Goals (Setting/Measurement)",
            "Appraisals Form",
            "Project Outside Job Scope",
          ],
        };
    const savedCfg =
      saved?.[g] ??
      savedEntries.find(([k]) => normGroupLookupKey(k) === gNorm)?.[1];
    if (savedCfg && typeof savedCfg === "object") {
      result[g] = {
        ...base,
        ...savedCfg,
        name: g,
        allowedModules: Array.isArray(savedCfg.allowedModules)
          ? savedCfg.allowedModules.filter((m): m is AccessAppraisalModule =>
              ALL_APPRAISAL_MODULES.includes(m as AccessAppraisalModule),
            )
          : base.allowedModules,
      };
    } else {
      result[g] = base;
    }
    if (gNorm && !normMap.has(gNorm)) {
      normMap.set(gNorm, result[g]);
    }
  }
  _cachedGroupConfigsSig = sig;
  _cachedGroupConfigsMap = result;
  _cachedGroupConfigsNormMap = normMap;
  return result;
}

export function getGroupConfig(group: GroupName): AccessGroupConfig {
  const map = loadAccessGroupConfigs();
  const trimmed = (group ?? "").trim();
  const exact = map[trimmed];
  if (exact) return exact;
  const gNorm = normGroupLookupKey(trimmed);
  if ((gNorm === "gm/vgm" || gNorm === "level gm/vgm") && map["GM / VGM"]) {
    return map["GM / VGM"];
  }
  if (/^(direktur|director)$/i.test(trimmed) && map["Direktur / Director"]) {
    return map["Direktur / Director"];
  }
  const byNorm = _cachedGroupConfigsNormMap.get(gNorm);
  if (byNorm) return byNorm;
  return map["Operasional"] ?? BUILTIN_GROUP_DEFAULTS["Operasional"];
}

export function getGroupAllowedModules(group: GroupName): AccessAppraisalModule[] {
  if (group === "TEAM_DIV") {
    return [...BUILTIN_GROUP_DEFAULTS["Ka./Wa.Ka.Div ke atas"].allowedModules];
  }
  return [...getGroupConfig(group).allowedModules];
}

export function getGroupAuthorityLevel(group: GroupName): GroupAuthorityTier {
  return getGroupConfig(group).authorityLevel ?? "operational";
}

export function useAccessManagement() {
  const [, setTick] = useState(0);
  useEffect(() => {
    const onUpdate = () => setTick((t) => t + 1);
    window.addEventListener(ACCESS_UPDATED_EVENT, onUpdate);
    window.addEventListener(MASTER_COMPANY_UPDATED_EVENT, onUpdate);
    window.addEventListener("pa-db-hydrated", onUpdate);
    window.addEventListener("storage", onUpdate);
    return () => {
      window.removeEventListener(ACCESS_UPDATED_EVENT, onUpdate);
      window.removeEventListener(MASTER_COMPANY_UPDATED_EVENT, onUpdate);
      window.removeEventListener("pa-db-hydrated", onUpdate);
      window.removeEventListener("storage", onUpdate);
    };
  }, []);

  const roles = loadAccessRoles();
  const permissionsMap = loadRolePermissionsMap();
  const groups = loadAccessGroups();
  const groupConfigs = loadAccessGroupConfigs();

  return {
    roles,
    permissionsMap,
    groups,
    groupConfigs,
    getRolePermissions: (role: Role) => permissionsMap[role === "HR Admin" ? "Administrator" : role] ?? emptyPermissions(),
    canView: (role: Role, menuId: string) => canRoleViewMenu(role, menuId),
    hasPermission: (role: Role, menuId: string, action: keyof Permission = "view") =>
      hasRolePermission(role, menuId, action),
    getGroupConfig: (group: GroupName) => getGroupConfig(group),
    getGroupAllowedModules: (group: GroupName) => getGroupAllowedModules(group),
    getGroupAuthorityLevel: (group: GroupName) => getGroupAuthorityLevel(group),
  };
}

interface AddGroupModalProps {
  existingGroups: GroupName[];
  onAdd: (name: string, authorityLevel: GroupAuthorityTier, baseGroup?: GroupName, description?: string) => void;
  onClose: () => void;
}

function AddGroupModal({ existingGroups, onAdd, onClose }: AddGroupModalProps) {
  const [name, setName] = useState("");
  const [authorityLevel, setAuthorityLevel] = useState<GroupAuthorityTier>("operational");
  const [baseGroup, setBaseGroup] = useState<string>("Operasional");
  const [description, setDescription] = useState("");
  const duplicate = name.trim() && existingGroups.map((g) => g.toLowerCase()).includes(name.trim().toLowerCase());
  const valid = name.trim().length > 0 && !duplicate;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40" onClick={onClose}>
      <div className="bg-white rounded-xl shadow-xl w-full max-w-md mx-4 p-6" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-indigo-50 flex items-center justify-center">
              <Layers size={18} className="text-indigo-600" />
            </div>
            <div>
              <h2 className="font-semibold text-gray-800">Add New Group</h2>
              <p className="text-sm text-gray-500">Create a new User Grouping level</p>
            </div>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 p-1">
            <X size={18} />
          </button>
        </div>
        <div className="mb-5 space-y-3.5">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Group Name</label>
            <input
              autoFocus
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Specialist / Asisten Manager"
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
            />
            {duplicate && (
              <p className="text-xs text-red-500 mt-1">A group with this name already exists.</p>
            )}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Hierarchy Authority Level</label>
            <select
              value={authorityLevel}
              onChange={(e) => setAuthorityLevel(e.target.value as GroupAuthorityTier)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 bg-white"
            >
              {(Object.keys(AUTHORITY_TIER_LABELS) as GroupAuthorityTier[]).map((tier) => (
                <option key={tier} value={tier}>
                  {AUTHORITY_TIER_LABELS[tier]}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Copy Initial Module Access From</label>
            <select
              value={baseGroup}
              onChange={(e) => setBaseGroup(e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 bg-white"
            >
              {existingGroups.map((g) => (
                <option key={g} value={g}>
                  {g}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Description</label>
            <input
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Deskripsi singkat cakupan jabatan pada group ini..."
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
            />
            <p className="text-xs text-gray-400 mt-1.5">
              Group baru ini akan otomatis tersedia di User Management (User & User Groupings) serta Data Sync.
            </p>
          </div>
        </div>
        <div className="flex justify-end gap-2">
          <button onClick={onClose} className="px-4 py-2 text-sm border border-gray-200 rounded-lg text-gray-600 hover:bg-gray-50">
            Cancel
          </button>
          <button
            disabled={!valid}
            onClick={() => {
              if (valid) {
                onAdd(name.trim(), authorityLevel, baseGroup || undefined, description.trim() || undefined);
                onClose();
              }
            }}
            className="px-4 py-2 text-sm bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 flex items-center gap-1.5 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <Plus size={14} /> Create Group
          </button>
        </div>
      </div>
    </div>
  );
}

export function AccessManagementPage() {
  const [mainTab, setMainTab] = useState<"role" | "group">("role");
  const [roles, setRoles] = useState<Role[]>(() => loadAccessRoles());
  const [selectedRoles, setSelectedRoles] = useState<Role[]>(["Administrator"]);
  const activeRole: Role = selectedRoles[0] ?? roles[0] ?? "Administrator";
  const setActiveRole = (nextRole: Role) => {
    setSelectedRoles([nextRole]);
  };
  const toggleRoleChecked = (role: Role) => {
    setSaved(false);
    setSelectedRoles((prev) => {
      if (prev.includes(role)) {
        if (prev.length <= 1) return prev;
        return prev.filter((r) => r !== role);
      }
      return [...prev, role];
    });
  };
  const [permissions, setPermissions] = useState<Record<Role, RolePermissions>>(() => loadRolePermissionsMap());
  const [roleMetaMap, setRoleMetaMap] = useState<Record<Role, AccessRoleMetadata>>(() => loadAccessRoleMetadataMap());
  const [expanded, setExpanded] = useState<Set<string>>(() => new Set(getAllExpandableIds()));
  const [search, setSearch] = useState("");
  const [showSave, setShowSave] = useState(false);
  const [showAddAccess, setShowAddAccess] = useState(false);
  const [showEditRole, setShowEditRole] = useState(false);
  const [saved, setSaved] = useState(false);

  // Group tab states
  const [groups, setGroups] = useState<GroupName[]>(() => loadAccessGroups());
  const [activeGroup, setActiveGroup] = useState<GroupName>("Operasional");
  const [groupConfigs, setGroupConfigs] = useState<Record<GroupName, AccessGroupConfig>>(() => loadAccessGroupConfigs());
  const [showAddGroup, setShowAddGroup] = useState(false);
  const [groupSaved, setGroupSaved] = useState(false);

  useEffect(() => {
    const onHydrated = () => {
      setRoles(loadAccessRoles());
      setPermissions(loadRolePermissionsMap());
      setRoleMetaMap(loadAccessRoleMetadataMap());
      setGroups(loadAccessGroups());
      setGroupConfigs(loadAccessGroupConfigs());
    };
    window.addEventListener("pa-db-hydrated", onHydrated);
    window.addEventListener(ACCESS_UPDATED_EVENT, onHydrated);
    return () => {
      window.removeEventListener("pa-db-hydrated", onHydrated);
      window.removeEventListener(ACCESS_UPDATED_EVENT, onHydrated);
    };
  }, []);

  function toggleExpand(id: string) {
    setExpanded(prev => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  }

  function handleChange(menuId: string, key: keyof Permission, val: boolean) {
    setSaved(false);
    const descendants = findDescendantIds(menuId);
    const ancestors = val ? findAncestorIds(menuId) : [];
    setPermissions(prev => {
      const nextMap = { ...prev };
      const targets = selectedRoles.length > 0 ? selectedRoles : [activeRole];
      for (const r of targets) {
        const rolePerm = { ...(nextMap[r] ?? emptyPermissions()) };
        const currentItemPerm = rolePerm[menuId] ?? { ...EMPTY_PERM };
        rolePerm[menuId] = {
          ...currentItemPerm,
          [key]: val,
          ...(val && key !== "view" ? { view: true } : {}),
        };
        for (const descId of descendants) {
          const descPerm = rolePerm[descId] ?? { ...EMPTY_PERM };
          rolePerm[descId] = {
            ...descPerm,
            [key]: val,
            ...(val && key !== "view" ? { view: true } : {}),
          };
        }
        if (val) {
          for (const ancId of ancestors) {
            const ancPerm = rolePerm[ancId] ?? { ...EMPTY_PERM };
            rolePerm[ancId] = {
              ...ancPerm,
              view: true,
              ...(key === "view" ? { view: true } : {}),
            };
          }
        }
        nextMap[r] = rolePerm;
      }
      return nextMap;
    });
  }

  function handleReset() {
    setSaved(false);
    const targets = selectedRoles.length > 0 ? selectedRoles : [activeRole];
    setPermissions(prev => {
      const next = { ...prev };
      for (const r of targets) {
        const isBuiltin = (BUILTIN_ROLES as string[]).includes(r);
        next[r] = isBuiltin ? deepClone(BUILTIN_DEFAULTS[r as BuiltinRole]) : emptyPermissions();
      }
      for (const [idx, r] of targets.entries()) {
        savePersistedState(ACCESS_PERMS_KEY, next, {
          kind: "role-permissions",
          role: r,
          permissions: next[r],
          ...(idx === targets.length - 1
            ? {
                audit: {
                  action: "Update",
                  module: "HR Settings",
                  subModule: "Access Management",
                  description: `Reset access permissions for role(s): ${targets.join(", ")} to default`,
                },
              }
            : {}),
        });
      }
      queueMicrotask(() => window.dispatchEvent(new Event(ACCESS_UPDATED_EVENT)));
      return next;
    });
  }

  function handleSaveConfirm() {
    const targets = selectedRoles.length > 0 ? selectedRoles : [activeRole];
    savePersistedState(ACCESS_ROLES_KEY, roles);
    for (const [idx, r] of targets.entries()) {
      const rolePerm = permissions[r] ?? emptyPermissions();
      savePersistedState(ACCESS_PERMS_KEY, permissions, {
        kind: "role-permissions",
        role: r,
        permissions: rolePerm,
        ...(idx === targets.length - 1
          ? {
              audit: {
                action: "Update",
                module: "HR Settings",
                subModule: "Access Management",
                description: `Saved access permissions for role(s): ${targets.join(", ")}`,
              },
            }
          : {}),
      });
    }
    queueMicrotask(() => window.dispatchEvent(new Event(ACCESS_UPDATED_EVENT)));
    setSaved(true);
  }

  function handleCheckAllColumn(key: keyof Permission, val: boolean) {
    setSaved(false);
    const ids = allMenuIds();
    const targets = selectedRoles.length > 0 ? selectedRoles : [activeRole];
    setPermissions(prev => {
      const next = { ...prev };
      for (const r of targets) {
        const rolePerm = { ...(next[r] ?? emptyPermissions()) };
        ids.forEach(id => {
          rolePerm[id] = {
            ...(rolePerm[id] ?? { ...EMPTY_PERM }),
            [key]: val,
            ...(val && key !== "view" ? { view: true } : {}),
          };
        });
        next[r] = rolePerm;
      }
      return next;
    });
  }

  function getColumnCheckState(key: keyof Permission): "all" | "none" | "indeterminate" {
    const ids = allMenuIds();
    const targets = selectedRoles.length > 0 ? selectedRoles : [activeRole];
    const totalCells = ids.length * targets.length;
    if (totalCells === 0) return "none";
    let checkedCount = 0;
    for (const r of targets) {
      const rolePerm = permissions[r] ?? {};
      for (const id of ids) {
        if ((rolePerm[id] ?? EMPTY_PERM)[key]) checkedCount++;
      }
    }
    if (checkedCount === 0) return "none";
    if (checkedCount === totalCells) return "all";
    return "indeterminate";
  }

  function handleAddRole(name: string, baseRole?: Role, meta?: AccessRoleMetadata) {
    const nextRoles = [...roles, name];
    const initPerm = baseRole && permissions[baseRole]
      ? deepClone(permissions[baseRole])
      : emptyPermissions();
    const nextPerms = { ...permissions, [name]: initPerm };
    const initMeta: AccessRoleMetadata = meta ?? { excludeFromCalibrationHC: false, excludeFromVerification: false };
    const nextMeta = { ...roleMetaMap, [name]: initMeta };
    setRoles(nextRoles);
    setPermissions(nextPerms);
    setRoleMetaMap(nextMeta);
    savePersistedState(ACCESS_ROLES_KEY, nextRoles);
    savePersistedState(ACCESS_ROLE_META_KEY, nextMeta);
    savePersistedState(ACCESS_PERMS_KEY, nextPerms, {
      kind: "role-permissions",
      role: name,
      permissions: initPerm,
      audit: {
        action: "Create",
        module: "HR Settings",
        subModule: "Access Management",
        description: `Created custom access role ${name}`,
      },
    });
    queueMicrotask(() => window.dispatchEvent(new Event(ACCESS_UPDATED_EVENT)));
    queueMicrotask(() => window.dispatchEvent(new Event("pa-auth-updated")));
    setActiveRole(name);
    setSaved(false);
  }

  function handleEditRoleSave(oldRole: Role, newName: Role, meta: AccessRoleMetadata) {
    const nextRoles = roles.map(r => (r === oldRole ? newName : r));
    const nextPerms = { ...permissions };
    if (oldRole !== newName) {
      nextPerms[newName] = nextPerms[oldRole] ?? emptyPermissions();
      delete nextPerms[oldRole];
    }
    const nextMeta = { ...roleMetaMap };
    if (oldRole !== newName) {
      delete nextMeta[oldRole];
    }
    nextMeta[newName] = meta;
    setRoles(nextRoles);
    setPermissions(nextPerms);
    setRoleMetaMap(nextMeta);
    savePersistedState(ACCESS_ROLES_KEY, nextRoles);
    savePersistedState(ACCESS_PERMS_KEY, nextPerms);
    savePersistedState(ACCESS_ROLE_META_KEY, nextMeta, {
      kind: "kv-state",
      stateKey: ACCESS_ROLE_META_KEY,
      stateValue: nextMeta,
      audit: {
        action: "Update",
        module: "HR Settings",
        subModule: "Access Management",
        description: `Updated role settings for ${newName} (Exclude HC: ${meta.excludeFromCalibrationHC}, Exclude Verification: ${meta.excludeFromVerification})`,
      },
    });
    queueMicrotask(() => window.dispatchEvent(new Event(ACCESS_UPDATED_EVENT)));
    queueMicrotask(() => window.dispatchEvent(new Event("pa-auth-updated")));
    setActiveRole(newName);
    setSaved(true);
  }
  function handleDeleteRole(role: Role) {
    const idx = roles.indexOf(role);
    const next = roles.filter(r => r !== role);
    setRoles(next);
    savePersistedState(ACCESS_ROLES_KEY, next);
    setPermissions(prev => {
      const copy = { ...prev };
      delete copy[role];
      savePersistedState(ACCESS_PERMS_KEY, copy);
      return copy;
    });
    void syncToSupabase({
      kind: "kv-state",
      stateKey: ACCESS_ROLES_KEY,
      stateValue: next,
      audit: {
        action: "Delete",
        module: "HR Settings",
        subModule: "Access Management",
        description: `Deleted custom access role ${role}`,
      },
    });
    queueMicrotask(() => window.dispatchEvent(new Event(ACCESS_UPDATED_EVENT)));
    setActiveRole(next[Math.min(idx, next.length - 1)]);
    setSaved(false);
  }

  const isBuiltinActive = (BUILTIN_ROLES as string[]).includes(activeRole);
  const isBuiltinGroupActive = (BUILTIN_GROUPS as string[]).includes(activeGroup);
  const activeGroupCfg: AccessGroupConfig = groupConfigs[activeGroup] ?? {
    name: activeGroup,
    description: "",
    authorityLevel: "operational",
    allowedModules: [],
  };

  function handleToggleGroupModule(mod: AccessAppraisalModule) {
    setGroupSaved(false);
    setGroupConfigs((prev) => {
      const curr = prev[activeGroup] ?? activeGroupCfg;
      const exists = curr.allowedModules.includes(mod);
      const nextMods = exists
        ? curr.allowedModules.filter((m) => m !== mod)
        : [...curr.allowedModules, mod];
      return {
        ...prev,
        [activeGroup]: {
          ...curr,
          allowedModules: nextMods,
        },
      };
    });
  }

  function handleGroupFieldChange<K extends keyof AccessGroupConfig>(field: K, value: AccessGroupConfig[K]) {
    setGroupSaved(false);
    setGroupConfigs((prev) => ({
      ...prev,
      [activeGroup]: {
        ...(prev[activeGroup] ?? activeGroupCfg),
        [field]: value,
      },
    }));
  }

  function handleSaveGroupConfig() {
    savePersistedState(ACCESS_GROUPS_KEY, groups);
    savePersistedState(ACCESS_GROUP_CONFIGS_KEY, groupConfigs, {
      kind: "kv-state",
      stateKey: ACCESS_GROUP_CONFIGS_KEY,
      stateValue: groupConfigs,
      audit: {
        action: "Update",
        module: "HR Settings",
        subModule: "Access Management (Group)",
        description: `Updated group configuration and allowed modules for ${activeGroup}`,
      },
    });
    queueMicrotask(() => window.dispatchEvent(new Event(ACCESS_UPDATED_EVENT)));
    queueMicrotask(() => window.dispatchEvent(new Event("pa-auth-updated")));
    setGroupSaved(true);
  }

  function handleResetGroupConfig() {
    setGroupSaved(false);
    const resetCfg: AccessGroupConfig = isBuiltinGroupActive
      ? deepClone(BUILTIN_GROUP_DEFAULTS[activeGroup as BuiltinGroup])
      : {
          name: activeGroup,
          description: `Custom user grouping: ${activeGroup}`,
          authorityLevel: "operational",
          allowedModules: [
            "KPI (Setting/Measurement)",
            "SMART Goals (Setting/Measurement)",
            "Appraisals Form",
            "Project Outside Job Scope",
          ],
        };
    setGroupConfigs((prev) => {
      const next = { ...prev, [activeGroup]: resetCfg };
      savePersistedState(ACCESS_GROUP_CONFIGS_KEY, next);
      queueMicrotask(() => window.dispatchEvent(new Event(ACCESS_UPDATED_EVENT)));
      queueMicrotask(() => window.dispatchEvent(new Event("pa-auth-updated")));
      return next;
    });
  }

  function handleAddGroup(
    name: string,
    authorityLevel: GroupAuthorityTier,
    baseGroup?: GroupName,
    description?: string,
  ) {
    const nextGroups = [...groups, name];
    const baseMods = baseGroup && groupConfigs[baseGroup]
      ? [...groupConfigs[baseGroup].allowedModules]
      : [...BUILTIN_GROUP_DEFAULTS["Operasional"].allowedModules];
    const newCfg: AccessGroupConfig = {
      name,
      description: description || `Custom user grouping: ${name}`,
      authorityLevel,
      allowedModules: baseMods,
    };
    const nextConfigs = { ...groupConfigs, [name]: newCfg };
    setGroups(nextGroups);
    setGroupConfigs(nextConfigs);
    savePersistedState(ACCESS_GROUPS_KEY, nextGroups);
    savePersistedState(ACCESS_GROUP_CONFIGS_KEY, nextConfigs, {
      kind: "kv-state",
      stateKey: ACCESS_GROUP_CONFIGS_KEY,
      stateValue: nextConfigs,
      audit: {
        action: "Create",
        module: "HR Settings",
        subModule: "Access Management (Group)",
        description: `Created new user group ${name}`,
      },
    });
    queueMicrotask(() => window.dispatchEvent(new Event(ACCESS_UPDATED_EVENT)));
    queueMicrotask(() => window.dispatchEvent(new Event("pa-auth-updated")));
    setActiveGroup(name);
    setGroupSaved(false);
  }

  function handleDeleteGroup(group: GroupName) {
    const idx = groups.indexOf(group);
    const nextGroups = groups.filter((g) => g !== group);
    setGroups(nextGroups);
    savePersistedState(ACCESS_GROUPS_KEY, nextGroups);
    setGroupConfigs((prev) => {
      const copy = { ...prev };
      delete copy[group];
      savePersistedState(ACCESS_GROUP_CONFIGS_KEY, copy);
      return copy;
    });
    queueMicrotask(() => window.dispatchEvent(new Event(ACCESS_UPDATED_EVENT)));
    queueMicrotask(() => window.dispatchEvent(new Event("pa-auth-updated")));
    setActiveGroup(nextGroups[Math.min(idx, nextGroups.length - 1)] ?? "Operasional");
    setGroupSaved(false);
  }

  const roleColor = ROLE_COLORS[activeRole] ?? "bg-gray-100 text-gray-700 border-gray-200";

  return (
    <div className="p-6 max-w-screen-xl mx-auto">
      {/* Header */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm px-6 py-4 mb-4 flex items-center justify-between">
        <div>
          <h1 className="font-bold text-gray-800 text-xl">Access Management</h1>
          <p className="text-sm text-gray-500 mt-0.5">
            Configure system Roles (menu permissions) and User Groupings (module access & authority levels)
          </p>
        </div>
        <div className="text-sm text-gray-400 flex items-center gap-1">
          <span>&#8962;</span>
          <span>Home</span>
          <span className="mx-1">›</span>
          <span>Setting</span>
          <span className="mx-1">›</span>
          <span className="font-medium text-gray-700">Access Management</span>
        </div>
      </div>

      {/* Main Switcher: Role vs Group */}
      <div className="flex gap-1 border-b border-gray-200 mb-4">
        <button
          onClick={() => setMainTab("role")}
          className={`flex items-center gap-2 px-5 py-3 text-sm font-semibold border-b-2 transition-colors ${
            mainTab === "role"
              ? "border-[#1A284F] text-[#1A284F]"
              : "border-transparent text-gray-500 hover:text-gray-700"
          }`}
        >
          <Shield size={15} /> Role ({roles.length})
        </button>
        <button
          onClick={() => setMainTab("group")}
          className={`flex items-center gap-2 px-5 py-3 text-sm font-semibold border-b-2 transition-colors ${
            mainTab === "group"
              ? "border-[#1A284F] text-[#1A284F]"
              : "border-transparent text-gray-500 hover:text-gray-700"
          }`}
        >
          <Layers size={15} /> Group ({groups.length})
        </button>
      </div>

      {mainTab === "role" && (
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm mb-4">
        <div className="p-3.5 border-b border-gray-100 space-y-2.5">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div className="flex items-center gap-2 text-xs text-gray-500">
              <span className="font-semibold text-[#1A284F]">Pilih Satu atau Lebih Role (Checklist Multi-Role):</span>
              <span>Centang beberapa role sekaligus untuk menerapkan hak akses yang sama secara bersamaan.</span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setSaved(false);
                  setSelectedRoles([...roles]);
                }}
                className="px-2.5 py-1 rounded-lg border border-blue-200 bg-blue-50 text-blue-700 text-xs font-semibold hover:bg-blue-100 transition-colors cursor-pointer"
              >
                Pilih Semua Role
              </button>
              {selectedRoles.length > 1 && (
                <button
                  type="button"
                  onClick={() => {
                    setSaved(false);
                    setSelectedRoles([activeRole]);
                  }}
                  className="px-2.5 py-1 rounded-lg border border-gray-200 bg-white text-gray-600 text-xs font-semibold hover:bg-gray-50 transition-colors cursor-pointer"
                >
                  Reset ke 1 Role ({activeRole})
                </button>
              )}
              <button
                onClick={() => setShowAddAccess(true)}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border border-dashed border-indigo-300 text-indigo-600 hover:bg-indigo-50 transition-colors cursor-pointer"
              >
                <Plus size={13} />
                Add New Access
              </button>
            </div>
          </div>
          <div className="flex items-center gap-1.5 flex-wrap">
            {roles.map(role => {
              const isChecked = selectedRoles.includes(role);
              return (
                <label
                  key={role}
                  className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-medium border transition-colors cursor-pointer select-none ${
                    isChecked
                      ? "bg-[#1A284F] text-white border-[#1A284F] shadow-xs"
                      : "bg-white text-gray-600 border-gray-200 hover:bg-gray-50"
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={isChecked}
                    onChange={() => toggleRoleChecked(role)}
                    className="w-3.5 h-3.5 rounded accent-sky-500 cursor-pointer"
                  />
                  <span>{role}</span>
                </label>
              );
            })}
            <div className="flex-1" />
            <span className={`text-xs font-semibold px-3 py-1 rounded-full border ${selectedRoles.length > 1 ? "bg-sky-50 text-sky-800 border-sky-200" : roleColor}`}>
              Editing ({selectedRoles.length}): {selectedRoles.join(", ")}
            </span>
          </div>
        </div>

        {/* Toolbar */}
        <div className="flex items-center gap-3 px-4 py-3">
          <div className="relative flex-1 max-w-xs">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              className="w-full border border-gray-200 rounded-lg pl-9 pr-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Search menu..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
          <button
            onClick={() => setExpanded(new Set(getAllExpandableIds()))}
            className="px-3 py-1.5 text-sm border border-gray-200 rounded-lg text-gray-600 hover:bg-gray-50"
          >
            Expand All
          </button>
          <button
            onClick={() => setExpanded(new Set())}
            className="px-3 py-1.5 text-sm border border-gray-200 rounded-lg text-gray-600 hover:bg-gray-50"
          >
            Collapse All
          </button>
          <div className="flex-1" />
          <button
            onClick={() => setShowEditRole(true)}
            disabled={selectedRoles.length !== 1}
            className="flex items-center gap-1.5 px-3 py-1.5 text-sm border border-indigo-200 bg-indigo-50/60 rounded-lg text-indigo-700 hover:bg-indigo-100 disabled:opacity-45 disabled:cursor-not-allowed"
            title={selectedRoles.length === 1 ? "Edit Role Settings (Headcount & Verification)" : "Pilih 1 Role untuk mengubah metadata Headcount & Verification"}
          >
            <Edit2 size={13} /> Edit Role
          </button>
          {selectedRoles.length === 1 && !isBuiltinActive && (
            <button
              onClick={() => handleDeleteRole(activeRole)}
              className="flex items-center gap-1.5 px-3 py-1.5 text-sm border border-red-200 rounded-lg text-red-500 hover:bg-red-50"
            >
              <Trash2 size={13} /> Delete Role
            </button>
          )}
          <button
            onClick={handleReset}
            className="flex items-center gap-1.5 px-3 py-1.5 text-sm border border-gray-200 rounded-lg text-gray-600 hover:bg-gray-50"
          >
            <RefreshCw size={13} /> Reset to Default
          </button>
          <button
            onClick={() => setShowSave(true)}
            className="flex items-center gap-1.5 px-4 py-1.5 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            <Save size={13} /> Save Changes
          </button>
        </div>

        {saved && (
          <div className="mx-4 mb-3 px-4 py-2.5 bg-green-50 border border-green-200 rounded-lg text-sm text-green-700 flex items-center gap-2">
            <span className="font-medium">Saved!</span> Permissions for <strong>{selectedRoles.join(", ")}</strong> have been updated successfully.
          </div>
        )}

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50/60">
                <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide w-64">Menu / Module</th>
                {PERM_KEYS.map(key => (
                  <th key={key} className="text-center px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide w-24">
                    <div className="flex flex-col items-center gap-1.5">
                      <span>{PERM_LABELS[key]}</span>
                      <IndeterminateCheckbox
                        state={getColumnCheckState(key)}
                        onChange={val => handleCheckAllColumn(key, val)}
                      />
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {MENU_STRUCTURE.map(item => (
                <PermRow
                  key={item.id}
                  item={item}
                  depth={0}
                  selectedPermsList={(selectedRoles.length > 0 ? selectedRoles : [activeRole]).map(
                    (r) => permissions[r] ?? emptyPermissions(),
                  )}
                  onChange={handleChange}
                  expanded={expanded}
                  toggleExpand={toggleExpand}
                  search={search}
                />
              ))}
            </tbody>
          </table>
        </div>

        {/* Legend */}
        <div className="px-4 py-3 border-t border-gray-100 flex items-center gap-6 text-xs text-gray-500">
          <span className="font-medium text-gray-600">Legend:</span>
          {PERM_KEYS.map(key => (
            <span key={key} className="flex items-center gap-1.5">
              <input type="checkbox" readOnly checked className="w-3.5 h-3.5 accent-blue-600" />
              {PERM_LABELS[key]}
            </span>
          ))}
        </div>
      </div>
      )}

      {mainTab === "group" && (
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm mb-4">
          {/* Group selector bar */}
          <div className="flex items-center gap-1 p-3 border-b border-gray-100 flex-wrap">
            {groups.map((grp) => (
              <button
                key={grp}
                onClick={() => {
                  setActiveGroup(grp);
                  setGroupSaved(false);
                }}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  activeGroup === grp
                    ? "bg-[#1A284F] text-white shadow-sm"
                    : "text-gray-600 hover:bg-gray-50"
                }`}
              >
                <Layers size={14} />
                {grp}
              </button>
            ))}
            <div className="flex-1" />
            <button
              onClick={() => setShowAddGroup(true)}
              className="flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium rounded-lg border border-dashed border-indigo-300 text-indigo-600 hover:bg-indigo-50 transition-colors"
            >
              <Plus size={14} />
              Add New Group
            </button>
            <span className="ml-2 text-xs font-medium px-2.5 py-1 rounded-full border bg-blue-50 text-[#1A284F] border-blue-200">
              Editing Group: {activeGroup}
            </span>
          </div>

          {/* Group toolbar */}
          <div className="flex items-center justify-between gap-3 px-5 py-3 border-b border-gray-100 flex-wrap">
            <div className="text-xs text-gray-500">
              Atur modul appraisal default dan level kewenangan berjenjang untuk group <strong>{activeGroup}</strong>. Perubahan otomatis terhubung ke <strong>User Management</strong>, <strong>User Groupings</strong>, dan <strong>Data Sync</strong>.
            </div>
            <div className="flex items-center gap-2">
              {!isBuiltinGroupActive && (
                <button
                  onClick={() => handleDeleteGroup(activeGroup)}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-sm border border-red-200 rounded-lg text-red-500 hover:bg-red-50"
                >
                  <Trash2 size={13} /> Delete Group
                </button>
              )}
              <button
                onClick={handleResetGroupConfig}
                className="flex items-center gap-1.5 px-3 py-1.5 text-sm border border-gray-200 rounded-lg text-gray-600 hover:bg-gray-50"
              >
                <RefreshCw size={13} /> Reset to Default
              </button>
              <button
                onClick={handleSaveGroupConfig}
                className="flex items-center gap-1.5 px-4 py-1.5 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700"
              >
                <Save size={13} /> Save Group Changes
              </button>
            </div>
          </div>

          {groupSaved && (
            <div className="mx-5 mt-4 px-4 py-2.5 bg-green-50 border border-green-200 rounded-lg text-sm text-green-700 flex items-center gap-2">
              <CheckCircle2 size={16} />
              <span>
                <span className="font-medium">Saved!</span> Konfigurasi Group <strong>{activeGroup}</strong> berhasil diperbarui dan disinkronkan ke User Management.
              </span>
            </div>
          )}

          <div className="p-5 grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left column: Metadata & Authority Level */}
            <div className="lg:col-span-5 space-y-4">
              <div className="rounded-xl border border-gray-200 p-4 space-y-3.5 bg-gray-50/40">
                <h3 className="text-sm font-bold text-[#1A284F]">Informasi & Level Kewenangan Group</h3>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1">Nama Group</label>
                  <input
                    readOnly
                    value={activeGroupCfg.name}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm bg-gray-100 text-gray-600 cursor-not-allowed"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1">
                    Level Kewenangan Berjenjang (Data Visibility Scope)
                  </label>
                  <select
                    value={activeGroupCfg.authorityLevel}
                    onChange={(e) => handleGroupFieldChange("authorityLevel", e.target.value as GroupAuthorityTier)}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    {(Object.keys(AUTHORITY_TIER_LABELS) as GroupAuthorityTier[]).map((tier) => (
                      <option key={tier} value={tier}>
                        {AUTHORITY_TIER_LABELS[tier]}
                      </option>
                    ))}
                  </select>
                  <p className="text-[11px] text-gray-400 mt-1">
                    Menentukan cakupan otomatis data karyawan yang dapat dilihat oleh pejabat pada group ini (selain rantai Reg No AP1 / AP2).
                  </p>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1">Deskripsi Group</label>
                  <textarea
                    rows={3}
                    value={activeGroupCfg.description}
                    onChange={(e) => handleGroupFieldChange("description", e.target.value)}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Deskripsi jabatan yang masuk ke dalam group ini..."
                  />
                </div>
              </div>
            </div>

            {/* Right column: Allowed Appraisal Modules */}
            <div className="lg:col-span-7">
              <div className="rounded-xl border border-gray-200 overflow-hidden">
                <div className="px-4 py-3 bg-gray-50/70 border-b border-gray-200 flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-bold text-[#1A284F]">Default Appraisal Modules ({activeGroupCfg.allowedModules.length} / {ALL_APPRAISAL_MODULES.length})</h3>
                    <p className="text-xs text-gray-500">
                      Modul yang dicentang akan menjadi akses modul default bagi karyawan yang dipetakan ke group <strong>{activeGroup}</strong>.
                    </p>
                  </div>
                </div>
                <div className="divide-y divide-gray-100">
                  {ALL_APPRAISAL_MODULES.map((mod) => {
                    const checked = activeGroupCfg.allowedModules.includes(mod);
                    return (
                      <label
                        key={mod}
                        className="flex items-center justify-between px-4 py-3 hover:bg-gray-50/60 cursor-pointer transition-colors"
                      >
                        <div className="flex items-center gap-3">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => handleToggleGroupModule(mod)}
                            className="w-4 h-4 rounded accent-blue-600 cursor-pointer"
                          />
                          <div>
                            <p className="text-sm font-medium text-gray-800">{mod}</p>
                            <p className="text-xs text-gray-400">
                              {mod === "KPI (Setting/Measurement)" && "Mencakup KPI Setting, KPI Tracking, dan RCA (Root Cause Analysis)"}
                              {mod === "SMART Goals (Setting/Measurement)" && "Mencakup SMART Goals Setting dan SMART Goals Measurement"}
                              {mod === "Appraisals Form" && "Penilaian kompetensi perilaku tahunan"}
                              {mod === "Project Outside Job Scope" && "Penilaian kontribusi proyek SS / QCC / QCP"}
                              {mod === "Managerial Skill" && "Penilaian kepemimpinan & manajerial (umumnya Ka.Bagian ke atas)"}
                              {mod === "Inter-Departement Feedback" && "Umpan balik lintas departemen (tanpa bobot nilai)"}
                              {mod === "Management Interview" && "Wawancara manajemen (umumnya Ka.Divisi ke atas)"}
                            </p>
                          </div>
                        </div>
                        <span
                          className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${
                            checked
                              ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                              : "bg-gray-100 text-gray-400"
                          }`}
                        >
                          {checked ? "Active" : "Disabled"}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {showSave && (
        <SaveModal
          roles={selectedRoles.length > 0 ? selectedRoles : [activeRole]}
          onConfirm={handleSaveConfirm}
          onClose={() => setShowSave(false)}
        />
      )}

      {showAddAccess && (
        <AddAccessModal
          existingRoles={roles}
          onAdd={handleAddRole}
          onClose={() => setShowAddAccess(false)}
        />
      )}

      {showEditRole && (
        <EditRoleModal
          role={activeRole}
          isBuiltin={isBuiltinActive}
          existingRoles={roles}
          initialMeta={roleMetaMap[activeRole] ?? getRoleMetadata(activeRole)}
          onSave={handleEditRoleSave}
          onClose={() => setShowEditRole(false)}
        />
      )}

      {showAddGroup && (
        <AddGroupModal
          existingGroups={groups}
          onAdd={handleAddGroup}
          onClose={() => setShowAddGroup(false)}
        />
      )}
    </div>
  );
}
