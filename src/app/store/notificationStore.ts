import { useEffect, useMemo, useState } from "react";
import { getActiveDelegateIdsForDelegator } from "./delegationStore";
import {
  buildEmployeeIdMatchSet,
  loadPersistedState,
  refreshKvKeysFromBackend,
  safeGetLocalRaw,
  safeSetLocalJson,
  savePersistedState,
  syncToSupabase,
  PA_APP_API_BASE,
  SUPABASE_ANON_KEY,
} from "../services/supabaseClient";
import {
  canUserValidateHrIcf,
  findAllHrUnitCheckerUsersForCompany,
  getActiveUser,
  loadManagedUsers,
  resolveEffectiveUserGrouping,
  resolvePortalPathForRole,
  resolveUniqueUserByApproverRef,
  resolvePersonalFourStepProfile,
  resolveUserAllowedModules,
  type AppraisalModuleName,
  type ManagedUser,
} from "./authStore";
import { formatTodayDDMMYYYY } from "../utils/dateFormat";

export type NotificationCategory =
  | "Reminder"
  | "Approval"
  | "Info"
  | "Calibration"
  | "Warning"
  | "System"
  | "Announcement"
  | "Evaluation";

export type NotificationDeliveryChannel =
  | "Notifikasi Sistem"
  | "Telegram"
  | "WhatsApp"
  | "Email";

export const NOTIFICATION_CATEGORIES: NotificationCategory[] = [
  "Reminder",
  "Approval",
  "Info",
  "Calibration",
  "Warning",
  "System",
  "Announcement",
  "Evaluation",
];

export const NOTIFICATION_DELIVERY_CHANNELS: NotificationDeliveryChannel[] = [
  "Notifikasi Sistem",
  "Telegram",
  "WhatsApp",
  "Email",
];

export const NOTIFICATION_CATEGORY_META: Record<
  NotificationCategory,
  { label: string; badgeBg: string; badgeText: string; border: string }
> = {
  Reminder: {
    label: "Reminder",
    badgeBg: "bg-amber-50",
    badgeText: "text-amber-700",
    border: "border-amber-200",
  },
  Approval: {
    label: "Approval",
    badgeBg: "bg-indigo-50",
    badgeText: "text-indigo-700",
    border: "border-indigo-200",
  },
  Info: {
    label: "Info",
    badgeBg: "bg-sky-50",
    badgeText: "text-sky-700",
    border: "border-sky-200",
  },
  Calibration: {
    label: "Calibration",
    badgeBg: "bg-purple-50",
    badgeText: "text-purple-700",
    border: "border-purple-200",
  },
  Warning: {
    label: "Warning",
    badgeBg: "bg-rose-50",
    badgeText: "text-rose-700",
    border: "border-rose-200",
  },
  System: {
    label: "System",
    badgeBg: "bg-slate-100",
    badgeText: "text-slate-700",
    border: "border-slate-200",
  },
  Announcement: {
    label: "Announcement",
    badgeBg: "bg-emerald-50",
    badgeText: "text-emerald-700",
    border: "border-emerald-200",
  },
  Evaluation: {
    label: "Evaluation",
    badgeBg: "bg-teal-50",
    badgeText: "text-teal-700",
    border: "border-teal-200",
  },
};

export interface NotificationAttachment {
  id: string;
  name: string;
  size?: number;
  sizeLabel?: string;
  mimeType: string;
  dataUrl?: string;
  isImage?: boolean;
}

export interface AppNotificationItem {
  id: string;
  /** Explicit source for new broadcasts; absent on legacy and system notifications. */
  origin?: "broadcast" | "system";
  title: string;
  summary: string;
  body: string[];
  bodyHtml?: string;
  category: NotificationCategory;
  createdAt: string; // ISO string
  senderName: string;
  senderRole: string;
  moduleName?: string;
  approvalStatus?: string;
  approverName?: string;
  ctaLabel?: string;
  ctaRoute?: string;
  /** Target penerima: jika targetAll === true maka untuk semua user; jika false difilter berdasarkan unit/divisi/dept/employeeIds */
  targetAll: boolean;
  targetUnits?: string[];
  targetDivisions?: string[];
  targetDepartments?: string[];
  targetEmployeeIds?: string[];
  channels: NotificationDeliveryChannel[];
  attachments?: NotificationAttachment[];
  embeddedImages?: string[];
  readByEmployeeIds: string[];
  clearedByEmployeeIds: string[];
}

export type AutoNotificationTriggerType = "Scheduled" | "Transaction";

export type MasterApprovalTriggerStatus =
  | "All Approval Status"
  | "Submitted"
  | "Checked"
  | "Approved (Approval 1)"
  | "Approved (Approval 2)"
  | "Validated"
  | "Revision"
  | "Rejected";

export const MASTER_APPROVAL_TRIGGER_OPTIONS: MasterApprovalTriggerStatus[] = [
  "All Approval Status",
  "Submitted",
  "Checked",
  "Approved (Approval 1)",
  "Approved (Approval 2)",
  "Validated",
  "Revision",
  "Rejected",
];

export type ScheduledModuleChoice =
  | "KPI Setting"
  | "SMART Goals Setting"
  | "KPI Measurement"
  | "SMART Measurement"
  | "RCA"
  | "Appraisal Form"
  | "Managerial Skill"
  | "Project Outside Job Scope"
  | "Inter-Departement Feedback";

export const SCHEDULED_MODULE_OPTIONS: ScheduledModuleChoice[] = [
  "KPI Setting",
  "SMART Goals Setting",
  "KPI Measurement",
  "SMART Measurement",
  "RCA",
  "Appraisal Form",
  "Managerial Skill",
  "Project Outside Job Scope",
  "Inter-Departement Feedback",
];

export type ApprovalTransactionModuleChoice =
  | ScheduledModuleChoice
  | "Management Interview"
  | "KPI Business (KPI Group)"
  | "KPI Business (KPI Unit)"
  | "Calibration";

export const APPROVAL_TRANSACTION_MODULE_OPTIONS: ApprovalTransactionModuleChoice[] = [
  "KPI Setting",
  "SMART Goals Setting",
  "KPI Measurement",
  "SMART Measurement",
  "RCA",
  "Appraisal Form",
  "Managerial Skill",
  "Project Outside Job Scope",
  "Inter-Departement Feedback",
  "Management Interview",
  "KPI Business (KPI Group)",
  "KPI Business (KPI Unit)",
  "Calibration",
];

export const SCHEDULED_ELIGIBLE_MODULES: Array<{
  id: ScheduledModuleChoice;
  label: string;
}> = SCHEDULED_MODULE_OPTIONS.map((m) => ({ id: m, label: m }));

export function mapModuleChoiceToAllowedModule(choice?: string): AppraisalModuleName | null {
  if (!choice) return null;
  const c = choice.trim().toLowerCase();
  if (c.includes("kpi") || c === "rca") return "KPI (Setting/Measurement)";
  if (c.includes("smart")) return "SMART Goals (Setting/Measurement)";
  if (c.includes("appraisal")) return "Appraisals Form";
  if (c.includes("managerial")) return "Managerial Skill";
  if (c.includes("project")) return "Project Outside Job Scope";
  if (c.includes("feedback")) return "Inter-Departement Feedback";
  if (c.includes("interview")) return "Management Interview";
  return null;
}

export function resolveCanonicalModuleName(raw?: string): string {
  if (!raw) return "Performance Appraisal";
  const r = raw.trim();
  const lower = r.toLowerCase();
  if (lower === "kpi (setting)" || lower === "kpi setting") return "KPI Setting";
  if (lower === "kpi (measurement)" || lower === "kpi measurement" || lower === "kpi tracking") return "KPI Measurement";
  if (lower === "kpi (setting/measurement)") return "KPI Setting";
  if (lower === "smart goals (setting)" || lower === "smart goals setting") return "SMART Goals Setting";
  if (lower === "smart goals (measurement)" || lower === "smart measurement" || lower === "smart goals measurement") return "SMART Measurement";
  if (lower === "smart goals (setting/measurement)") return "SMART Goals Setting";
  if (lower.startsWith("rca")) return "RCA";
  if (lower.startsWith("appraisal form") || lower.startsWith("appraisals form")) return "Appraisal Form";
  if (lower.startsWith("managerial skill")) return "Managerial Skill";
  if (lower.startsWith("project")) return "Project Outside Job Scope";
  if (lower.includes("inter-depart") && lower.includes("feedback")) return "Inter-Departement Feedback";
  if (lower.startsWith("management interview")) return "Management Interview";
  if (lower.includes("kpi group")) return "KPI Business (KPI Group)";
  if (lower.includes("kpi unit")) return "KPI Business (KPI Unit)";
  if (lower.includes("calibration")) return "Calibration";
  return r;
}

export const SYSTEM_NOTIFICATION_VARIABLES: Array<{
  token: string;
  label: string;
}> = [
  { token: "{{nama_karyawan}}", label: "Nama Karyawan" },
  { token: "{{id_karyawan}}", label: "ID Karyawan" },
  { token: "{{reg_no}}", label: "Reg No" },
  { token: "{{jabatan}}", label: "Jabatan" },
  { token: "{{unit_usaha}}", label: "Company Unit" },
  { token: "{{divisi}}", label: "Divisi" },
  { token: "{{departemen}}", label: "Departemen" },
  { token: "{{bagian}}", label: "Bagian" },
  { token: "{{groupings}}", label: "User Groupings" },
  { token: "{{nama_modul}}", label: "Nama Modul" },
  { token: "{{status_approval}}", label: "Status Approval" },
  { token: "{{nama_approver}}", label: "Nama Approver" },
  { token: "{{tanggal}}", label: "Tanggal" },
  { token: "{{tahun_pa}}", label: "Tahun PA" },
];

export interface NotificationVariableContext {
  user?: Partial<ManagedUser>;
  moduleName?: string;
  approvalStatus?: string;
  approverName?: string;
  date?: string;
  year?: string;
}

export function interpolateNotificationTemplate(
  text: string,
  ctx: NotificationVariableContext = {},
): string {
  if (!text || !text.includes("{{")) return text;
  const u = ctx.user;
  const todayStr =
    ctx.date ||
    formatTodayDDMMYYYY();
  const replacements: Record<string, string> = {
    "{{nama_karyawan}}": u?.name || "Karyawan",
    "{{id_karyawan}}": u?.employeeId || "-",
    "{{reg_no}}": u?.regNo || "-",
    "{{jabatan}}": u?.position || "-",
    "{{unit_usaha}}": u?.company || "-",
    "{{divisi}}": u?.division || "-",
    "{{departemen}}": u?.department || "-",
    "{{bagian}}": u?.bagian || "-",
    "{{groupings}}": u ? resolveEffectiveUserGrouping(u as ManagedUser) : "-",
    "{{nama_modul}}": resolveCanonicalModuleName(ctx.moduleName),
    "{{status_approval}}": ctx.approvalStatus || "Updated",
    "{{nama_approver}}": ctx.approverName || "Approver",
    "{{tanggal}}": todayStr,
    "{{tahun_pa}}": ctx.year || "2026",
  };
  let out = text;
  for (const [token, val] of Object.entries(replacements)) {
    out = out.split(token).join(val);
  }
  return out;
}

export function getEligibleUsersForScheduledModule(
  companyUnits?: string[] | string,
  moduleChoice?: string,
): ManagedUser[] {
  const activeUsers = loadManagedUsers().filter((u) => u.status === "Active");
  const unitList = Array.isArray(companyUnits)
    ? companyUnits.filter(Boolean)
    : companyUnits
    ? [companyUnits]
    : [];
  const hasAllUnits =
    unitList.length === 0 ||
    unitList.some((x) => x.trim().toLowerCase() === "all units");
  const requiredAllowedMod = mapModuleChoiceToAllowedModule(moduleChoice);

  return activeUsers.filter((u) => {
    const unitMatch =
      hasAllUnits ||
      unitList.some((unit) => u.company.trim().toLowerCase() === unit.trim().toLowerCase());
    if (!unitMatch) return false;
    if (!requiredAllowedMod) return true;
    const allowed = resolveUserAllowedModules(u);
    return allowed.includes(requiredAllowedMod);
  });
}

export interface AutoNotificationTemplate {
  id: string;
  code?: string;
  name: string;
  description?: string;
  category: NotificationCategory;
  triggerType:
    | AutoNotificationTriggerType
    | "Scheduled (Jadwal Otomatis)"
    | "System Action (Aksi Sistem)"
    | "Schedule (H-7 Deadline)"
    | "Schedule (Monthly)"
    | "On Submission"
    | "On Approval / Revision"
    | "On Calibration Gate"
    | "On Password / Security Alert";
  scheduledCompanyUnit?: string;
  scheduledCompanyUnits?: string[];
  scheduledModule?: string;
  scheduledDates?: string[];
  recurringMonthly?: boolean;
  scheduledTime?: string;
  approvalModule?: string;
  approvalTriggerStatus?: MasterApprovalTriggerStatus;
  scheduleInfo?: string;
  triggerCondition?: string;
  subjectTemplate: string;
  bodyTemplate: string;
  channels: NotificationDeliveryChannel[];
  active: boolean;
  lastTriggeredAt?: string;
}

export const NOTIFICATIONS_LIST_KEY = "pa_system_notifications_v3_clean";
export const AUTO_NOTIFICATION_TEMPLATES_KEY = "pa_auto_notification_templates_v1";
export const NOTIFICATIONS_UPDATED_EVENT = "pa-notifications-updated";

const THIRTY_DAYS_MS = 30 * 24 * 60 * 60 * 1000;

const INITIAL_AUTO_TEMPLATES: AutoNotificationTemplate[] = [
  {
    id: "auto-1",
    code: "AUTO_KPI_MONTHLY",
    name: "Pengingat Bulanan KPI Tracking & RCA",
    description: "Mengirimkan pengingat otomatis bulanan kepada karyawan untuk mengisi realisasi KPI Tracking, evidence, dan RCA sebelum Date Lock.",
    category: "Reminder",
    triggerType: "Scheduled",
    scheduledCompanyUnit: "All Units",
    scheduledCompanyUnits: ["PT RSUP (Industry)", "PT RSUP (Perkebunan)", "PT Pulau Sambu (Jakarta)", "PT Pulau Sambu (Guntung)", "PT Pulau Sambu (Kuala Enok)", "PT RSTM", "PT GHS", "PT RSUP ASD"],
    scheduledModule: "KPI Measurement",
    scheduledDates: ["5", "25"],
    recurringMonthly: true,
    scheduledTime: "08:00",
    scheduleInfo: "Setiap tanggal 5 & H-3 sebelum Date Lock Per Month",
    triggerCondition: "Setiap tanggal 5 & H-3 sebelum Date Lock Per Month",
    subjectTemplate: "Pengingat Pengisian {{nama_modul}} Bulanan",
    bodyTemplate: "Halo {{nama_karyawan}}, sistem mendeteksi {{nama_modul}} Anda pada unit {{unit_usaha}} untuk periode berjalan belum disubmit. Mohon segera melengkapi realisasi dan dokumen evidence sebelum batas waktu penguncian.",
    channels: ["Notifikasi Sistem"],
    active: true,
    lastTriggeredAt: "2026-06-08 08:00",
  },
  {
    id: "auto-2",
    code: "AUTO_APPROVAL_SUBMIT",
    name: "Notifikasi Konfirmasi Pengajuan Berhasil Disubmit (Submitted)",
    description: "Memberitahukan karyawan bahwa pengajuan modul PA miliknya telah berhasil disubmit (Submitted).",
    category: "Approval",
    triggerType: "Transaction",
    approvalModule: "All Modules",
    approvalTriggerStatus: "Submitted",
    scheduleInfo: "Real-time saat karyawan melakukan Submit modul PA",
    triggerCondition: "Real-time saat karyawan melakukan Submit modul PA",
    subjectTemplate: "Pengajuan {{nama_modul}} Berhasil Disubmit (Submitted)",
    bodyTemplate: "Halo {{nama_karyawan}}, pengajuan {{nama_modul}} Anda pada unit {{unit_usaha}} telah berhasil disubmit (Submitted) pada {{tanggal}} dan saat ini sedang menunggu pemeriksaan/persetujuan Approver.",
    channels: ["Notifikasi Sistem"],
    active: true,
    lastTriggeredAt: "2026-06-08 09:15",
  },
  {
    id: "auto-3",
    code: "AUTO_APPROVAL_DECISION",
    name: "Notifikasi Hasil Review Approver / Permintaan Revisi",
    description: "Memberitahukan karyawan saat pengajuan KPI, SMART Goals, atau modul PA disetujui atau dikembalikan untuk revisi.",
    category: "Approval",
    triggerType: "Transaction",
    approvalModule: "KPI Measurement",
    approvalTriggerStatus: "All Approval Status",
    scheduleInfo: "Real-time saat Approver memberikan keputusan Approve / Revision",
    triggerCondition: "Real-time saat Approver memberikan keputusan Approve / Revision",
    subjectTemplate: "Update Status Pengajuan {{nama_modul}} — {{status_approval}}",
    bodyTemplate: "Halo {{nama_karyawan}}, pengajuan {{nama_modul}} Anda pada unit {{unit_usaha}} telah diperbarui dengan status {{status_approval}} oleh {{nama_approver}} pada {{tanggal}}.",
    channels: ["Notifikasi Sistem"],
    active: true,
    lastTriggeredAt: "2026-06-07 14:30",
  },
  {
    id: "auto-4",
    code: "AUTO_DEADLINE_WARN",
    name: "Peringatan Batas Akhir Pengisian Appraisal Form & SMART Goals",
    description: "Mengirimkan peringatan menjelang berakhirnya jadwal aktif modul di Module Activation (/hr/modules).",
    category: "Warning",
    triggerType: "Scheduled",
    scheduledCompanyUnit: "All Units",
    scheduledCompanyUnits: ["PT RSUP (Industry)", "PT RSUP (Perkebunan)", "PT Pulau Sambu (Jakarta)", "PT Pulau Sambu (Guntung)", "PT Pulau Sambu (Kuala Enok)", "PT RSTM", "PT GHS", "PT RSUP ASD"],
    scheduledModule: "Appraisal Form",
    scheduledDates: ["20", "28"],
    recurringMonthly: true,
    scheduledTime: "07:30",
    scheduleInfo: "H-7 dan H-1 sebelum End Date di Module Activation (/hr/modules)",
    triggerCondition: "H-7 dan H-1 sebelum End Date di Module Activation (/hr/modules)",
    subjectTemplate: "Batas Waktu Pengisian {{nama_modul}} Segera Berakhir",
    bodyTemplate: "Halo {{nama_karyawan}} ({{jabatan}} - {{departemen}}), masa aktif pengisian {{nama_modul}} akan segera berakhir sesuai jadwal Module Activation. Pastikan seluruh form telah disimpan dan disubmit.",
    channels: ["Notifikasi Sistem"],
    active: true,
    lastTriggeredAt: "2026-06-05 07:30",
  },
  {
    id: "auto-5",
    code: "AUTO_CALIBRATION_INVITE",
    name: "Undangan & Jadwal Management Interview / Calibration",
    description: "Mengirimkan undangan otomatis saat jadwal Management Interview atau Calibration diterbitkan.",
    category: "Calibration",
    triggerType: "Scheduled",
    scheduledCompanyUnits: ["PT RSUP (Industry)", "PT RSUP (Perkebunan)", "PT Pulau Sambu (Jakarta)", "PT Pulau Sambu (Guntung)", "PT Pulau Sambu (Kuala Enok)", "PT RSTM", "PT GHS", "PT RSUP ASD"],
    scheduledModule: "Managerial Skill",
    scheduledDates: ["15"],
    recurringMonthly: true,
    scheduledTime: "09:00",
    scheduleInfo: "Saat jadwal Management Interview atau Calibration diterbitkan",
    triggerCondition: "Saat jadwal Management Interview atau Calibration diterbitkan",
    subjectTemplate: "Jadwal Management Interview & Calibration 2026",
    bodyTemplate: "Halo {{nama_karyawan}}, jadwal Management Interview & Calibration tahun {{tahun_pa}} telah diterbitkan. Silakan periksa waktu dan informasi pelaksanaan pada sistem.",
    channels: ["Notifikasi Sistem"],
    active: true,
    lastTriggeredAt: "2026-06-04 10:00",
  },
];

function buildSeedNotifications(): AppNotificationItem[] {
  return [];
}

export function resolveModuleShortcutSubpath(
  moduleName?: string,
  options?: { forApprover?: boolean; approvalStatus?: string; title?: string },
): string | undefined {
  const canonical = resolveCanonicalModuleName(moduleName);
  const lower = canonical.toLowerCase();
  const statusLower = (options?.approvalStatus ?? "").toLowerCase();
  const titleLower = (options?.title ?? "").toLowerCase();
  const isForApprover =
    options?.forApprover ??
    (statusLower.startsWith("pending") ||
      titleLower.includes("menunggu pemeriksaan") ||
      titleLower.includes("menunggu persetujuan") ||
      titleLower.includes("menunggu validasi"));

  if (isForApprover) {
    if (lower === "kpi setting") return "/approvals/setting/kpi";
    if (lower === "smart goals setting") return "/approvals/setting/smart-goals";
    if (lower.includes("kpi business")) return "/approvals/settings/kpi";
    if (lower === "kpi measurement") return "/approvals/measurement/kpi";
    if (lower === "smart measurement") return "/approvals/measurement/smart-goals";
    if (lower === "rca") return "/approvals/measurement/kpi";
    if (lower === "appraisal form") return "/approvals/measurement/appraisal-form";
    if (lower === "managerial skill") return "/approvals/measurement/managerial-skill";
    if (lower === "project outside job scope") return "/approvals/measurement/project";
    if (lower === "inter-departement feedback") return "/approvals/measurement/inter-department-feedback";
    if (lower === "management interview") return "/approvals/management-interview";
    if (lower === "calibration") {
      if (titleLower.includes("soy") || titleLower.includes("setting") || titleLower.includes("awal tahun")) {
        return "/approvals/calibration/setting";
      }
      return "/approvals/calibration";
    }
    return "/approvals/measurement";
  }

  if (lower === "kpi setting" || lower.includes("kpi business")) return "/setting/kpi";
  if (lower === "smart goals setting") return "/setting/smart-goals";
  if (lower === "kpi measurement") return "/measurement/kpi-tracking";
  if (lower === "smart measurement") return "/measurement/smart-goals";
  if (lower === "rca") return "/measurement/rca";
  if (lower === "appraisal form") return "/measurement/appraisal-form";
  if (lower === "managerial skill") return "/measurement/managerial-skill";
  if (lower === "project outside job scope") return "/measurement/project-outside";
  if (lower === "inter-departement feedback") return "/measurement/inter-department-feedback";
  if (lower === "management interview") return "/calibration/management-interview";
  if (lower === "calibration") return "/calibration/team-performance";
  return undefined;
}

export function resolveNotificationRouteForUser(
  rawRoute?: string,
  user = getActiveUser(),
  item?: Pick<AppNotificationItem, "moduleName" | "approvalStatus" | "title">,
): string | undefined {
  const portal = resolvePortalPathForRole(
    user.role,
    user.position,
    resolveEffectiveUserGrouping(user),
  );

  // Strip existing portal prefix if present so we can normalize to the active user's portal
  let subpath = (rawRoute ?? "").trim();
  if (
    subpath.startsWith("/hr/") ||
    subpath.startsWith("/supervisor/") ||
    subpath.startsWith("/employee/") ||
    subpath.startsWith("/bod/")
  ) {
    subpath = "/" + subpath.split("/").slice(2).join("/");
  } else if (
    subpath === "/hr" ||
    subpath === "/supervisor" ||
    subpath === "/employee" ||
    subpath === "/bod"
  ) {
    subpath = "";
  }

  const isGenericRoute =
    !subpath ||
    subpath === "/appraisal" ||
    subpath === "/approvals" ||
    subpath === "/approvals/setting" ||
    subpath === "/approvals/measurement";

  if (isGenericRoute && item?.moduleName) {
    const forApprover =
      subpath.startsWith("/approvals") ||
      (item.approvalStatus ?? "").toLowerCase().startsWith("pending") ||
      (item.title ?? "").toLowerCase().includes("menunggu pemeriksaan") ||
      (item.title ?? "").toLowerCase().includes("menunggu persetujuan") ||
      (item.title ?? "").toLowerCase().includes("menunggu validasi");
    const derived = resolveModuleShortcutSubpath(item.moduleName, {
      forApprover,
      approvalStatus: item.approvalStatus,
      title: item.title,
    });
    if (derived) {
      subpath = derived;
    }
  }

  if (!subpath) return undefined;

  // Normalize legacy subpaths to registered router paths
  if (subpath === "/kpi-tracking") subpath = "/measurement/kpi-tracking";
  if (subpath === "/smart-goals") subpath = "/measurement/smart-goals";
  if (subpath === "/measurement/project") subpath = "/measurement/project-outside";
  if (subpath === "/appraisals/setting") subpath = "/approvals/setting";
  if (subpath.startsWith("/appraisals/setting/")) {
    subpath = subpath.replace(/^\/appraisals\/setting\//, "/approvals/setting/");
  }

  return `${portal}${subpath.startsWith("/") ? subpath : `/${subpath}`}`;
}

/**
 * Memuat seluruh notifikasi dan otomatis menghapus (auto-clear) notifikasi yang berusia > 30 hari.
 */
export function loadAllNotifications(): AppNotificationItem[] {
  const raw = loadPersistedState<AppNotificationItem[]>(NOTIFICATIONS_LIST_KEY, buildSeedNotifications());
  const now = Date.now();
  const sourceList = Array.isArray(raw) ? raw : buildSeedNotifications();
  const validList = sourceList.filter((item) => {
    if (item.id && item.id.startsWith("notif-seed-")) return false;
    const ts = new Date(item.createdAt).getTime();
    if (!Number.isFinite(ts)) return true;
    // Lebih dari 30 hari otomatis ter-clear (termasuk yang belum dibaca)
    return now - ts <= THIRTY_DAYS_MS;
  });
  if (validList.length !== sourceList.length) {
    // Pruning hanya pada cache lokal (tidak menimpa daftar backend yang mungkin berisi notifikasi baru pengguna lain)
    safeSetLocalJson(NOTIFICATIONS_LIST_KEY, validList);
  }
  return validList.sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );
}

let _notifBackendSyncChain: Promise<void> = Promise.resolve();

function mergeNotificationsLists(
  localList: AppNotificationItem[],
  remoteList: AppNotificationItem[],
): AppNotificationItem[] {
  const now = Date.now();
  const byId = new Map<string, AppNotificationItem>();
  for (const item of [...localList, ...remoteList]) {
    if (!item || !item.id || item.id.startsWith("notif-seed-")) continue;
    const ts = new Date(item.createdAt).getTime();
    if (Number.isFinite(ts) && now - ts > THIRTY_DAYS_MS) continue;
    const prev = byId.get(item.id);
    if (!prev) {
      byId.set(item.id, item);
    } else {
      byId.set(item.id, {
        ...prev,
        readByEmployeeIds: Array.from(
          new Set([...(prev.readByEmployeeIds ?? []), ...(item.readByEmployeeIds ?? [])]),
        ),
        clearedByEmployeeIds: Array.from(
          new Set([...(prev.clearedByEmployeeIds ?? []), ...(item.clearedByEmployeeIds ?? [])]),
        ),
      });
    }
  }
  return Array.from(byId.values()).sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );
}

/**
 * Menarik daftar notifikasi terbaru dari Supabase (`pa_kv_state` -> `pa_notifications_v1`) secara merge-safe
 * tanpa menghapus notifikasi lokal yang baru saja dibuat, lalu memicu render realtime bila ada pembaruan.
 */
export async function syncNotificationsFromBackendRealtime(): Promise<void> {
  try {
    const localBefore = loadAllNotifications();
    const kvRes = await refreshKvKeysFromBackend([NOTIFICATIONS_LIST_KEY]);
    const remote = Array.isArray(kvRes[NOTIFICATIONS_LIST_KEY])
      ? (kvRes[NOTIFICATIONS_LIST_KEY] as AppNotificationItem[])
      : [];
    if (remote.length === 0 && localBefore.length === 0) return;
    const merged = mergeNotificationsLists(localBefore, remote);
    const prevSig = localBefore.map((n) => `${n.id}:${(n.readByEmployeeIds ?? []).length}:${(n.clearedByEmployeeIds ?? []).length}`).join("|");
    const nextSig = merged.map((n) => `${n.id}:${(n.readByEmployeeIds ?? []).length}:${(n.clearedByEmployeeIds ?? []).length}`).join("|");
    safeSetLocalJson(NOTIFICATIONS_LIST_KEY, merged);
    if (prevSig !== nextSig && typeof window !== "undefined") {
      window.dispatchEvent(new Event(NOTIFICATIONS_UPDATED_EVENT));
    }
  } catch {
    // ignore offline
  }
}

export function saveAllNotifications(list: AppNotificationItem[]): void {
  // Gabungkan dengan isi lokal terkini agar pemanggilan berurutan pada tick yang sama tidak saling menimpa
  const latestLocal = loadAllNotifications();
  const mergedImmediate = mergeNotificationsLists(list, latestLocal);
  safeSetLocalJson(NOTIFICATIONS_LIST_KEY, mergedImmediate);
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(NOTIFICATIONS_UPDATED_EVENT));
  }
  // Antrekan merge ke backend secara serial agar 2 notifikasi (karyawan + approver) tersimpan utuh keduanya
  _notifBackendSyncChain = _notifBackendSyncChain
    .then(async () => {
      const curLocal = loadAllNotifications();
      let remote: AppNotificationItem[] = [];
      try {
        const kvRes = await refreshKvKeysFromBackend([NOTIFICATIONS_LIST_KEY]);
        if (Array.isArray(kvRes[NOTIFICATIONS_LIST_KEY])) {
          remote = kvRes[NOTIFICATIONS_LIST_KEY] as AppNotificationItem[];
        }
      } catch {
        remote = [];
      }
      const finalMerged = mergeNotificationsLists(curLocal, remote);
      savePersistedState(NOTIFICATIONS_LIST_KEY, finalMerged);
      if (typeof window !== "undefined") {
        window.dispatchEvent(new Event(NOTIFICATIONS_UPDATED_EVENT));
      }
    })
    .catch(() => undefined);
}

/** Kirim notifikasi sistem ke daftar karyawan tertentu (tersimpan di backend). */
export function pushEmployeeNotification(params: {
  employeeIds: string[];
  title: string;
  summary: string;
  body?: string[];
  category?: NotificationCategory;
  moduleName?: string;
  ctaLabel?: string;
  ctaRoute?: string;
  senderName?: string;
  senderRole?: string;
  approvalStatus?: string;
  approverName?: string;
  attachments?: NotificationAttachment[];
}): void {
  const ids = Array.from(new Set(params.employeeIds.map((id) => id.trim().toUpperCase()).filter(Boolean)));
  if (ids.length === 0) return;
  const item: AppNotificationItem = {
    id: `notif-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    title: params.title,
    summary: params.summary,
    body: params.body ?? [params.summary],
    category: params.category ?? "Info",
    createdAt: new Date().toISOString(),
    senderName: params.senderName ?? "PA System",
    senderRole: params.senderRole ?? "System",
    moduleName: params.moduleName,
    approvalStatus: params.approvalStatus,
    approverName: params.approverName,
    ctaLabel: params.ctaLabel,
    ctaRoute: params.ctaRoute,
    targetAll: false,
    targetEmployeeIds: ids,
    channels: ["Notifikasi Sistem"],
    attachments: params.attachments,
    readByEmployeeIds: [],
    clearedByEmployeeIds: [],
  };
  saveAllNotifications([item, ...loadAllNotifications()]);
  void syncToSupabase({
    kind: "app-notification",
    notification: {
      employeeIds: ids,
      module: params.moduleName || "PA",
      status: params.approvalStatus || "Info",
      message: params.summary,
      link: params.ctaRoute || "/",
    },
  });
}

/**
 * Mengirim notifikasi otomatis saat karyawan mengirim nominasi 3 pemberi Inter-Department Feedback:
 * 1) 1 notifikasi ke pengaju sendiri yang menyebut ketiga nama pemberi feedback terpilih.
 * 2) Masing-masing 1 notifikasi ke setiap pemberi feedback terpilih (hanya menyebut dirinya & pengaju,
 *    tanpa menyebut kandidat lain) lengkap dengan tombol navigasi ke `/measurement/inter-department-feedback/tasks`.
 */
export function triggerInterDeptNominationNotifications(params: {
  recipient: {
    id: string;
    name: string;
    position: string;
    department: string;
    division: string;
    companyUnit: string;
  };
  givers: Array<{
    id: string;
    name: string;
    position: string;
    department: string;
    division: string;
    companyUnit: string;
  }>;
}): void {
  const { recipient, givers } = params;
  const createdAt = new Date().toISOString();
  const allNames = givers.map((g) => g.name).join(", ");

  const selfNotif: AppNotificationItem = {
    id: `notif-idf-self-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    title: "Nominasi Pemberi Feedback Berhasil Dikirim",
    summary: `Anda telah memilih ${givers.length} pemberi Inter-Department Feedback: ${allNames}.`,
    body: [
      `Nominasi pemberi Inter-Department Feedback Anda telah tercatat untuk ${givers.length} rekan kerja berikut: ${allNames}.`,
      ...givers.map(
        (g, idx) => `${idx + 1}. ${g.name} (${g.position || "—"} · ${g.department || g.division} · ${g.companyUnit})`,
      ),
    ],
    category: "Info",
    createdAt,
    senderName: "PA System",
    senderRole: "System",
    moduleName: "Inter-Departement Feedback",
    ctaLabel: "Lihat Status Feedback",
    ctaRoute: "/measurement/inter-department-feedback",
    targetAll: false,
    targetEmployeeIds: [recipient.id],
    channels: ["Notifikasi Sistem"],
    readByEmployeeIds: [],
    clearedByEmployeeIds: [],
  };

  const giverNotifs: AppNotificationItem[] = givers.map((giver, idx) => ({
    id: `notif-idf-giver-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 6)}`,
    title: "Tugas Pengisian Inter-Department Feedback",
    summary: `${recipient.name} memilih Anda sebagai pemberi Inter-Department Feedback.`,
    body: [
      `Halo ${giver.name}, Anda telah dipilih oleh ${recipient.name} (${recipient.position || "—"} · ${recipient.department || recipient.division} · ${recipient.companyUnit}) sebagai pemberi Inter-Department Feedback periode 2026.`,
      "Identitas Anda bersifat anonim bagi penerima dan approver. Silakan klik tombol di bawah untuk mengisi form feedback.",
    ],
    category: "Reminder",
    createdAt,
    senderName: recipient.name,
    senderRole: recipient.position || "Employee",
    moduleName: "Inter-Departement Feedback",
    ctaLabel: "Isi Tugas Feedback",
    ctaRoute: "/measurement/inter-department-feedback/tasks",
    targetAll: false,
    targetEmployeeIds: [giver.id],
    channels: ["Notifikasi Sistem"],
    readByEmployeeIds: [],
    clearedByEmployeeIds: [],
  }));

  const existing = loadAllNotifications();
  saveAllNotifications([selfNotif, ...giverNotifs, ...existing]);
}

export function isNotificationTargetedToUser(item: AppNotificationItem, user: ManagedUser): boolean {
  const empId = user.employeeId.trim().toUpperCase();
  const matchSet = buildEmployeeIdMatchSet(user.employeeId);
  const upperCandidates = new Set(Array.from(matchSet).map((x) => x.trim().toUpperCase()));
  upperCandidates.add(empId);
  if ((item.clearedByEmployeeIds ?? []).some((id) => upperCandidates.has(id.trim().toUpperCase()))) {
    return false;
  }
  if (item.targetAll) return true;
  if (item.targetEmployeeIds?.some((id) => upperCandidates.has(id.trim().toUpperCase()))) return true;
  const matchUnit =
    !item.targetUnits ||
    item.targetUnits.length === 0 ||
    item.targetUnits.some((u) => u.trim().toLowerCase() === (user.company ?? "").trim().toLowerCase());
  const matchDiv =
    !item.targetDivisions ||
    item.targetDivisions.length === 0 ||
    item.targetDivisions.some((d) => d.trim().toLowerCase() === (user.division ?? "").trim().toLowerCase());
  const matchDept =
    !item.targetDepartments ||
    item.targetDepartments.length === 0 ||
    item.targetDepartments.some((dep) => dep.trim().toLowerCase() === (user.department ?? "").trim().toLowerCase());

  const hasAnyOrgFilter =
    (item.targetUnits && item.targetUnits.length > 0) ||
    (item.targetDivisions && item.targetDivisions.length > 0) ||
    (item.targetDepartments && item.targetDepartments.length > 0);

  return Boolean(hasAnyOrgFilter && matchUnit && matchDiv && matchDept);
}

export function getNotificationsForUser(user = getActiveUser()): Array<
  AppNotificationItem & { isRead: boolean; ageDays: number }
> {
  const empId = user.employeeId.trim().toUpperCase();
  const now = Date.now();
  return loadAllNotifications()
    .filter((item) => isNotificationTargetedToUser(item, user))
    .map((item) => {
      const ts = new Date(item.createdAt).getTime();
      const ageDays = Number.isFinite(ts) ? Math.floor((now - ts) / (24 * 3600 * 1000)) : 0;
      const ctx: NotificationVariableContext = {
        user,
        moduleName: item.moduleName,
        approvalStatus: item.approvalStatus,
        approverName: item.approverName,
      };
      return {
        ...item,
        title: interpolateNotificationTemplate(item.title, ctx),
        summary: interpolateNotificationTemplate(item.summary, ctx),
        body: (item.body ?? []).map((line) => interpolateNotificationTemplate(line, ctx)),
        bodyHtml: item.bodyHtml
          ? interpolateNotificationTemplate(item.bodyHtml, ctx)
          : undefined,
        isRead: (item.readByEmployeeIds ?? []).some(
          (id) =>
            id.trim().toUpperCase() === empId ||
            buildEmployeeIdMatchSet(user.employeeId).has(id.trim()),
        ),
        ageDays,
      };
    });
}

export function markNotificationAsRead(notificationId: string, employeeId = getActiveUser().employeeId): void {
  const empId = employeeId.trim().toUpperCase();
  const all = loadAllNotifications();
  let changed = false;
  const next = all.map((item) => {
    if (item.id !== notificationId) return item;
    if ((item.readByEmployeeIds ?? []).includes(empId)) return item;
    changed = true;
    return {
      ...item,
      readByEmployeeIds: [...(item.readByEmployeeIds ?? []), empId],
    };
  });
  if (changed) {
    saveAllNotifications(next);
  }
}

export function markAllNotificationsAsRead(employeeId = getActiveUser().employeeId): void {
  const empId = employeeId.trim().toUpperCase();
  const all = loadAllNotifications();
  const next = all.map((item) => {
    if ((item.readByEmployeeIds ?? []).includes(empId)) return item;
    return {
      ...item,
      readByEmployeeIds: [...(item.readByEmployeeIds ?? []), empId],
    };
  });
  saveAllNotifications(next);
}

/**
 * Menghapus (clear) 1 notifikasi untuk user aktif.
 * Aturan: Notifikasi yang belum dibaca TIDAK BISA di-clear kecuali sudah >= 30 hari.
 */
export function clearSingleNotificationForUser(
  notificationId: string,
  employeeId = getActiveUser().employeeId,
): { ok: boolean; error?: string } {
  const empId = employeeId.trim().toUpperCase();
  const all = loadAllNotifications();
  const target = all.find((n) => n.id === notificationId);
  if (!target) return { ok: false, error: "Notifikasi tidak ditemukan." };

  const isRead = (target.readByEmployeeIds ?? []).includes(empId);
  const ageMs = Date.now() - new Date(target.createdAt).getTime();
  if (!isRead && ageMs < THIRTY_DAYS_MS) {
    return {
      ok: false,
      error: "Notifikasi yang belum dibaca tidak dapat di-clear. Silakan klik/baca notifikasi terlebih dahulu.",
    };
  }

  const next = all.map((item) =>
    item.id === notificationId
      ? {
          ...item,
          clearedByEmployeeIds: Array.from(new Set([...(item.clearedByEmployeeIds ?? []), empId])),
        }
      : item,
  );
  saveAllNotifications(next);
  return { ok: true };
}

/**
 * Clear seluruh notifikasi yang SUDAH DIBACA (atau yang sudah melewati 30 hari) untuk user aktif.
 * Notifikasi yang belum dibaca (< 30 hari) tetap dipertahankan sesuai aturan.
 */
export function clearReadNotificationsForUser(employeeId = getActiveUser().employeeId): {
  clearedCount: number;
  keptUnreadCount: number;
  skippedUnreadCount: number;
} {
  const empId = employeeId.trim().toUpperCase();
  const user = getActiveUser();
  const all = loadAllNotifications();
  let clearedCount = 0;
  let keptUnreadCount = 0;

  const next = all.map((item) => {
    if (!isNotificationTargetedToUser(item, user)) return item;
    const isRead = (item.readByEmployeeIds ?? []).includes(empId);
    const ageMs = Date.now() - new Date(item.createdAt).getTime();
    if (isRead || ageMs >= THIRTY_DAYS_MS) {
      clearedCount++;
      return {
        ...item,
        clearedByEmployeeIds: Array.from(new Set([...(item.clearedByEmployeeIds ?? []), empId])),
      };
    }
    keptUnreadCount++;
    return item;
  });

  saveAllNotifications(next);
  return { clearedCount, keptUnreadCount, skippedUnreadCount: keptUnreadCount };
}

export async function createAndBroadcastNotification(
  payload: Omit<AppNotificationItem, "id" | "createdAt" | "readByEmployeeIds" | "clearedByEmployeeIds">,
): Promise<AppNotificationItem> {
  const newItem: AppNotificationItem = {
    ...payload,
    id: `notif-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    createdAt: new Date().toISOString(),
    readByEmployeeIds: [],
    clearedByEmployeeIds: [],
  };
  const current = loadAllNotifications();
  saveAllNotifications([newItem, ...current]);

  // Dispatch external channels (Telegram / WhatsApp / Email) to backend service
  const externalChannels = payload.channels.filter((c) => c !== "Notifikasi Sistem");
  if (externalChannels.length > 0) {
    try {
      const recipients = loadManagedUsers().filter((u) =>
        u.status === "Active" && isNotificationTargetedToUser(newItem, u),
      );
      await fetch(`${PA_APP_API_BASE}/notifications/dispatch`, {
        method: "POST",
        headers: {
          apikey: SUPABASE_ANON_KEY,
          Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          notification: newItem,
          recipientCount: recipients.length,
          channels: externalChannels,
        }),
      });
    } catch {
      // ignore network error in offline mode
    }
  }

  return newItem;
}

export function loadAutoNotificationTemplates(): AutoNotificationTemplate[] {
  const list = loadPersistedState<AutoNotificationTemplate[]>(
    AUTO_NOTIFICATION_TEMPLATES_KEY,
    INITIAL_AUTO_TEMPLATES,
  );
  return (Array.isArray(list) ? list : INITIAL_AUTO_TEMPLATES).map((tpl) => ({
    ...tpl,
    scheduledCompanyUnits: Array.isArray(tpl.scheduledCompanyUnits)
      ? Array.from(
          new Set(
            tpl.scheduledCompanyUnits
              .map((u) => (u.trim().toUpperCase() === "ASD" || u.trim().toUpperCase() === "RSUP ASD" ? "PT RSUP ASD" : u))
              .filter(Boolean),
          ),
        )
      : tpl.scheduledCompanyUnits,
  }));
}

export function saveAutoNotificationTemplates(templates: AutoNotificationTemplate[]): void {
  savePersistedState(AUTO_NOTIFICATION_TEMPLATES_KEY, templates, {
    kind: "kv-state",
    stateKey: AUTO_NOTIFICATION_TEMPLATES_KEY,
    stateValue: templates,
  });
  queueMicrotask(() => window.dispatchEvent(new Event(NOTIFICATIONS_UPDATED_EVENT)));
}

/**
 * Mengeksekusi Auto Notification bertipe Approval / Transaction ketika terjadi transaksi approval di sistem
 * (Submitted, Checked, Approved (Approval 1), Approved (Approval 2), Validated, Revision / Rejected),
 * dan otomatis menampilkannya ke daftar notifikasi karyawan terkait.
 */
export function triggerApprovalTransactionNotification(params: {
  employeeId: string;
  moduleName: string;
  rawStatus: string;
  approverRole?: string;
  approverName?: string;
  ctaRoute?: string;
}): void {
  const allUsers = loadManagedUsers();
  const empCandidates = buildEmployeeIdMatchSet(params.employeeId);
  const lowerEmpCandidates = new Set(Array.from(empCandidates).map((x) => x.trim().toLowerCase()));
  const targetUser = allUsers.find(
    (u) =>
      lowerEmpCandidates.has(u.employeeId.trim().toLowerCase()) ||
      u.employeeId.trim().toUpperCase() === params.employeeId.trim().toUpperCase() ||
      u.employeeId.replace(/-/g, "").toUpperCase() === params.employeeId.replace(/-/g, "").toUpperCase(),
  );

  const sLower = params.rawStatus.trim().toLowerCase();
  const isIntermediateIcfValidate = params.rawStatus.trim() === "Validated-ICF";
  let mappedStatus: MasterApprovalTriggerStatus = "Submitted";
  if (isIntermediateIcfValidate) {
    mappedStatus = "Checked";
  } else if (sLower.includes("valid")) {
    mappedStatus = "Validated";
  } else if (sLower.includes("check")) {
    mappedStatus = "Checked";
  } else if (sLower.includes("reject") || sLower.includes("tolak")) {
    mappedStatus = "Rejected";
  } else if (sLower.includes("revis")) {
    mappedStatus = "Revision";
  } else if (sLower.includes("approv") || sLower.startsWith("assessed")) {
    mappedStatus =
      params.approverRole === "approver2"
        ? "Approved (Approval 2)"
        : "Approved (Approval 1)";
  } else if (sLower.includes("submit")) {
    mappedStatus = "Submitted";
  }

  const canonicalMod = resolveCanonicalModuleName(params.moduleName);
  const ownerModuleRoute =
    params.ctaRoute ||
    resolveModuleShortcutSubpath(canonicalMod, { forApprover: false }) ||
    "/appraisal";

  const templates = loadAutoNotificationTemplates().filter((tpl) => {
    if (!tpl.active) return false;
    if (tpl.category !== "Approval") return false;
    if (tpl.approvalModule && tpl.approvalModule !== "All Modules") {
      const tplMod = resolveCanonicalModuleName(tpl.approvalModule);
      if (tplMod.toLowerCase() !== canonicalMod.toLowerCase()) {
        return false;
      }
    }
    if (!tpl.approvalTriggerStatus || tpl.approvalTriggerStatus === "All Approval Status") {
      return true;
    }
    return tpl.approvalTriggerStatus === mappedStatus;
  });

  const nowStr = new Date().toISOString().slice(0, 16).replace("T", " ");
  const ctx: NotificationVariableContext = {
    user: targetUser,
    moduleName: canonicalMod,
    approvalStatus: mappedStatus,
    approverName:
      params.approverName ||
      (params.approverRole === "validator"
        ? "HR ICF Validator"
        : params.approverRole === "checker"
        ? "HR Unit Checker"
        : params.approverRole === "approver2"
        ? "Approver 2"
        : params.approverRole === "approver1"
        ? "Approver 1"
        : "System"),
    year: "2026",
  };

  if (mappedStatus === "Submitted") {
    // Notifikasi untuk KARYAWAN yang melakukan Submit -> harus berstatus "Submitted", BUKAN "menunggu pemeriksaan/persetujuan Anda"!
    const empTitle = interpolateNotificationTemplate(
      "Pengajuan {{nama_modul}} Berhasil Disubmit (Submitted)",
      ctx,
    );
    const empBody = interpolateNotificationTemplate(
      "Halo {{nama_karyawan}}, pengajuan {{nama_modul}} Anda pada unit {{unit_usaha}} telah berhasil disubmit (Submitted) pada {{tanggal}} dan sedang menunggu pemeriksaan/persetujuan Approver.",
      ctx,
    );
    createAndBroadcastNotification({
      title: empTitle,
      summary: empBody,
      body: [empBody],
      category: "Approval",
      senderName: "Workflow Approval System",
      senderRole: "System",
      moduleName: canonicalMod,
      approvalStatus: "Submitted",
      approverName: ctx.approverName,
      ctaLabel: `Buka ${canonicalMod}`,
      ctaRoute: ownerModuleRoute,
      targetAll: !targetUser,
      targetEmployeeIds: targetUser ? [targetUser.employeeId] : undefined,
      channels: ["Notifikasi Sistem"],
    });
  } else if (templates.length === 0) {
    // Default automatic approval notification untuk karyawan saat di-Check / Approve / Validate / Revision
    const title = interpolateNotificationTemplate(
      "Update Status {{nama_modul}} — {{status_approval}}",
      ctx,
    );
    const bodyLine = interpolateNotificationTemplate(
      "Halo {{nama_karyawan}}, pengajuan {{nama_modul}} Anda telah berstatus {{status_approval}} oleh {{nama_approver}} pada {{tanggal}}.",
      ctx,
    );
    createAndBroadcastNotification({
      title,
      summary: bodyLine,
      body: [bodyLine],
      category: "Approval",
      senderName: ctx.approverName || "Workflow Approval System",
      senderRole: "System",
      moduleName: canonicalMod,
      approvalStatus: mappedStatus,
      approverName: ctx.approverName,
      ctaLabel: `Buka ${canonicalMod}`,
      ctaRoute: ownerModuleRoute,
      targetAll: !targetUser,
      targetEmployeeIds: targetUser ? [targetUser.employeeId] : undefined,
      channels: ["Notifikasi Sistem"],
    });
  } else {
    for (const tpl of templates) {
      const tplModuleName = resolveCanonicalModuleName(
        tpl.approvalModule || tpl.scheduledModule || canonicalMod,
      );
      const ruleCtx: NotificationVariableContext = {
        ...ctx,
        moduleName: tplModuleName,
      };
      let rawSubject = tpl.subjectTemplate || tpl.name;
      let rawBody = tpl.bodyTemplate || tpl.subjectTemplate;
      if (rawBody.includes("menunggu pemeriksaan/persetujuan Anda di menu Approvals")) {
        rawSubject = "Update Status Pengajuan {{nama_modul}} — {{status_approval}}";
        rawBody =
          "Halo {{nama_karyawan}}, pengajuan {{nama_modul}} Anda pada unit {{unit_usaha}} telah diperbarui dengan status {{status_approval}} oleh {{nama_approver}} pada {{tanggal}}.";
      }
      const title = interpolateNotificationTemplate(rawSubject, ruleCtx);
      const bodyLines = rawBody
        .split("\n")
        .map((line) => interpolateNotificationTemplate(line.trim(), ruleCtx))
        .filter(Boolean);
      createAndBroadcastNotification({
        title,
        summary: bodyLines[0] || title,
        body: bodyLines.length > 0 ? bodyLines : [title],
        category: tpl.category,
        senderName: `Auto Notification (${tpl.name})`,
        senderRole: "System",
        moduleName: tplModuleName,
        approvalStatus: mappedStatus,
        approverName: ruleCtx.approverName,
        ctaLabel: `Buka ${tplModuleName}`,
        ctaRoute:
          params.ctaRoute ||
          resolveModuleShortcutSubpath(tplModuleName, { forApprover: false }) ||
          ownerModuleRoute,
        targetAll: !targetUser,
        targetEmployeeIds: targetUser ? [targetUser.employeeId] : undefined,
        channels: tpl.channels?.length ? tpl.channels : ["Notifikasi Sistem"],
      });
    }
  }

  // Update lastTriggeredAt on matched templates
  const matchedIds = new Set(templates.map((t) => t.id));
  saveAutoNotificationTemplates(
    loadAutoNotificationTemplates().map((t) =>
      matchedIds.has(t.id) ? { ...t, lastTriggeredAt: nowStr } : t,
    ),
  );

  // Kirim notifikasi tindak lanjut ke Approver 1 (saat Submitted) atau Approver 2 (saat Approved oleh Approver 1)
  if (targetUser) {
    const isSettingPhase = canonicalMod.toLowerCase().includes("setting");
    const approvalRoute =
      resolveModuleShortcutSubpath(canonicalMod, { forApprover: true }) ||
      (isSettingPhase ? "/approvals/setting" : "/approvals/measurement");
    const isFourStepMod =
      canonicalMod.toLowerCase().includes("kpi") ||
      canonicalMod.toLowerCase().includes("smart") ||
      canonicalMod.toLowerCase().includes("rca");
    const modKeyForProfile = canonicalMod.toLowerCase().includes("kpi")
      ? "KPI"
      : canonicalMod.toLowerCase().includes("rca")
      ? "RCA"
      : canonicalMod.toLowerCase().includes("smart")
      ? "SMART Goals"
      : canonicalMod;
    const phaseForProfile: "setting" | "measurement" = isSettingPhase ? "setting" : "measurement";
    let existingWfFlowMode: import("./authStore").PersonalFourStepMode | undefined;
    let hasExistingWfRecord = false;
    if (isFourStepMod) {
      try {
        const wfRaw = safeGetLocalRaw("appraisal_workflow_v1");
        const wfArr = wfRaw ? (JSON.parse(wfRaw) as Array<{ employeeId?: string; module?: string; phase?: string; year?: string; flowMode?: import("./authStore").PersonalFourStepMode }>) : [];
        const normTargetId = targetUser.employeeId.trim().toUpperCase().replace(/^E(\d+)$/i, (_, d) => `EMP-${String(d).padStart(3, "0")}`);
        const matchedRec = Array.isArray(wfArr)
          ? wfArr.find(
              (r) =>
                r &&
                (r.year ?? "2026") === "2026" &&
                r.module === modKeyForProfile &&
                r.phase === phaseForProfile &&
                (String(r.employeeId ?? "").trim().toUpperCase() === normTargetId ||
                  String(r.employeeId ?? "").trim().toLowerCase() === targetUser.employeeId.trim().toLowerCase()),
            )
          : undefined;
        if (matchedRec) {
          hasExistingWfRecord = true;
          existingWfFlowMode = matchedRec.flowMode;
        }
      } catch {
        // ignore
      }
    }
    const targetProfile = resolvePersonalFourStepProfile(
      targetUser,
      modKeyForProfile,
      phaseForProfile,
      {
        flowMode: existingWfFlowMode,
        hasRecord: hasExistingWfRecord,
      },
    );

    const findApproverUser = (refValue?: string): ManagedUser | undefined => {
      const strictResolved = resolveUniqueUserByApproverRef(allUsers, refValue, true);
      if (strictResolved) return strictResolved;
      const ref = (refValue ?? "").trim().toLowerCase();
      if (!ref) return undefined;
      const refNum = ref.replace(/^(?:emp-?|e)0*/i, "");
      return allUsers.find(
        (u) =>
          (u.regNo ?? "").trim().toLowerCase() === ref ||
          u.employeeId.trim().toLowerCase() === ref ||
          u.name.trim().toLowerCase() === ref ||
          (refNum && u.employeeId.trim().toLowerCase().replace(/^(?:emp-?|e)0*/i, "") === refNum),
      );
    };

    const resolveApprover1Recipients = (): ManagedUser[] => {
      const direct = findApproverUser(targetUser.regNoAp1);
      if (direct && direct.employeeId.toUpperCase() !== targetUser.employeeId.toUpperCase()) {
        // Delegasi aktif milik approver juga menerima notifikasi approval
        const delegateIds = getActiveDelegateIdsForDelegator(
          direct.employeeId,
          canonicalMod,
          isSettingPhase ? "setting" : "measurement",
        );
        const delegates = allUsers.filter((u) => delegateIds.some((id) => id.toUpperCase() === u.employeeId.toUpperCase()));
        return [direct, ...delegates];
      }
      return allUsers.filter(
        (u) =>
          u.status === "Active" &&
          u.employeeId.toUpperCase() !== targetUser.employeeId.toUpperCase() &&
          u.company.trim().toLowerCase() === targetUser.company.trim().toLowerCase() &&
          (u.role === "Supervisor" || u.role === "GM") &&
          (!targetUser.division || u.division.trim().toLowerCase() === targetUser.division.trim().toLowerCase()),
      );
    };

    const resolveApprover2Recipients = (): ManagedUser[] => {
      const direct = findApproverUser(targetUser.regNoAp2);
      if (direct && direct.employeeId.toUpperCase() !== targetUser.employeeId.toUpperCase()) {
        // Delegasi aktif milik approver juga menerima notifikasi approval
        const delegateIds = getActiveDelegateIdsForDelegator(
          direct.employeeId,
          canonicalMod,
          isSettingPhase ? "setting" : "measurement",
        );
        const delegates = allUsers.filter((u) => delegateIds.some((id) => id.toUpperCase() === u.employeeId.toUpperCase()));
        return [direct, ...delegates];
      }
      return allUsers.filter(
        (u) =>
          u.status === "Active" &&
          u.employeeId.toUpperCase() !== targetUser.employeeId.toUpperCase() &&
          u.company.trim().toLowerCase() === targetUser.company.trim().toLowerCase() &&
          (u.role === "GM" || u.role === "Director"),
      );
    };

    const findUnitCheckerUsers = (companyName: string): ManagedUser[] => {
      return findAllHrUnitCheckerUsersForCompany(companyName, targetUser.employeeId, allUsers);
    };

    const findHrIcfValidators = (): ManagedUser[] => {
      const hrIcfRoleUsers = allUsers.filter(
        (u) => u.status === "Active" && u.role === "HR ICF" && canUserValidateHrIcf(u),
      );
      if (hrIcfRoleUsers.length > 0) return hrIcfRoleUsers;
      return allUsers.filter(
        (u) =>
          u.status === "Active" &&
          canUserValidateHrIcf(u),
      );
    };

    if (mappedStatus === "Submitted") {
      if (targetProfile.mode === "director_icf_only" || targetProfile.mode === "gm_vgm_icf_first") {
        const validators = findHrIcfValidators();
        if (validators.length > 0) {
          const valTitle = `Pengajuan ${canonicalMod} Menunggu Validasi HR ICF`;
          const valBody = `Terdapat pengajuan ${canonicalMod} baru dari ${targetUser.name} (${targetUser.role} — ${targetUser.company}) yang menunggu validasi (HR ICF Validate) Anda di menu Approvals.`;
          createAndBroadcastNotification({
            title: valTitle,
            summary: valBody,
            body: [valBody],
            category: "Approval",
            senderName: targetUser.name,
            senderRole: targetUser.role || "Employee",
            moduleName: canonicalMod,
            approvalStatus: "Pending HR ICF Validate",
            ctaLabel: "Validate Pengajuan",
            ctaRoute: approvalRoute,
            targetAll: false,
            targetEmployeeIds: validators.map((v) => v.employeeId),
            channels: ["Notifikasi Sistem"],
          });
        }
        return;
      }
      const isSelfChecker = Boolean(targetUser.role === "HR Unit" || targetUser.isHrUnitChecker);
      if (isFourStepMod && !isSelfChecker && targetProfile.mode !== "direct_ap_only") {
        // Untuk KPI & SMART Goals: saat baru Submit, masuk ke HR Unit Checker terlebih dahulu
        const checkers = findUnitCheckerUsers(targetUser.company);
        if (checkers.length > 0) {
          const chkTitle = `Pengajuan ${canonicalMod} Menunggu Pemeriksaan (Check) Anda`;
          const chkBody = `Terdapat pengajuan ${canonicalMod} baru dari ${targetUser.name} (${targetUser.company}) yang menunggu pemeriksaan/persetujuan Anda di menu Approvals.`;
          createAndBroadcastNotification({
            title: chkTitle,
            summary: chkBody,
            body: [chkBody],
            category: "Approval",
            senderName: targetUser.name,
            senderRole: targetUser.role || "Employee",
            moduleName: canonicalMod,
            approvalStatus: "Pending Check HR Unit",
            ctaLabel: "Buka Menu Approvals",
            ctaRoute: approvalRoute,
            targetAll: false,
            targetEmployeeIds: checkers.map((c) => c.employeeId),
            channels: ["Notifikasi Sistem"],
          });
        } else {
          const fallbackAp = resolveApprover1Recipients();
          const finalRecipients = fallbackAp.length > 0 ? fallbackAp : findHrIcfValidators();
          if (finalRecipients.length > 0) {
            const fbTitle = `Pengajuan ${canonicalMod} Menunggu Persetujuan Anda`;
            const fbBody = `Terdapat pengajuan ${canonicalMod} baru dari ${targetUser.name} (${targetUser.company}) yang menunggu pemeriksaan/persetujuan Anda di menu Approvals.`;
            createAndBroadcastNotification({
              title: fbTitle,
              summary: fbBody,
              body: [fbBody],
              category: "Approval",
              senderName: targetUser.name,
              senderRole: targetUser.role || "Employee",
              moduleName: canonicalMod,
              approvalStatus: "Pending Approval",
              ctaLabel: "Buka Menu Approvals",
              ctaRoute: approvalRoute,
              targetAll: false,
              targetEmployeeIds: finalRecipients.map((u) => u.employeeId),
              channels: ["Notifikasi Sistem"],
            });
          }
        }
      } else {
        // Untuk Appraisal Form, Managerial Skill, Project, Feedback (atau KPI/SMART Goals milik HR Unit yang bypass check):
        // Langsung kirim notifikasi ke Approver 1!
        const ap1Recipients = resolveApprover1Recipients();
        if (ap1Recipients.length > 0) {
          const ap1Title = `Pengajuan ${canonicalMod} Menunggu Persetujuan Anda`;
          const ap1Body = `Terdapat pengajuan ${canonicalMod} baru dari ${targetUser.name} (${targetUser.company}) yang menunggu pemeriksaan/persetujuan Anda di menu Approvals.`;
          createAndBroadcastNotification({
            title: ap1Title,
            summary: ap1Body,
            body: [ap1Body],
            category: "Approval",
            senderName: targetUser.name,
            senderRole: targetUser.role || "Employee",
            moduleName: canonicalMod,
            approvalStatus: "Pending Approval 1",
            approverName: ap1Recipients[0].name,
            ctaLabel: "Buka Menu Approvals",
            ctaRoute: approvalRoute,
            targetAll: false,
            targetEmployeeIds: ap1Recipients.map((u) => u.employeeId),
            channels: ["Notifikasi Sistem"],
          });
        }
      }
    } else if (mappedStatus === "Checked") {
      // Setelah HR Unit klik Tandai Checked (atau HR ICF Validate tahap awal pada GM/VGM) -> kirim notifikasi ke Approver 1 (atau Approver 2 jika tanpa AP1)
      const ap1Recipients =
        isIntermediateIcfValidate && !targetProfile.hasAp1 && targetProfile.hasAp2
          ? resolveApprover2Recipients()
          : resolveApprover1Recipients();
      if (ap1Recipients.length > 0) {
        const stageLabel =
          isIntermediateIcfValidate && !targetProfile.hasAp1 && targetProfile.hasAp2
            ? "Approval 2"
            : "Approval 1";
        const ap1Title = `Pengajuan ${canonicalMod} Menunggu Persetujuan Anda (${stageLabel})`;
        const ap1Body = isIntermediateIcfValidate
          ? `Pengajuan ${canonicalMod} dari ${targetUser.name} (${targetUser.role} — ${targetUser.company}) telah selesai divalidasi oleh HR ICF (${ctx.approverName}) dan kini menunggu persetujuan ${stageLabel} Anda di menu Approvals.`
          : `Terdapat pengajuan ${canonicalMod} baru dari ${targetUser.name} (${targetUser.company}) yang telah selesai di-Check oleh HR Unit dan kini menunggu pemeriksaan/persetujuan Anda di menu Approvals.`;
        createAndBroadcastNotification({
          title: ap1Title,
          summary: ap1Body,
          body: [ap1Body],
          category: "Approval",
          senderName: ctx.approverName || (isIntermediateIcfValidate ? "HR ICF Validator" : "HR Unit Checker"),
          senderRole: isIntermediateIcfValidate ? "HR ICF" : "HR Unit",
          moduleName: canonicalMod,
          approvalStatus: stageLabel === "Approval 2" ? "Pending-Approver 2" : "Pending-Approver 1",
          approverName: ap1Recipients[0].name,
          ctaLabel: "Buka Menu Approvals",
          ctaRoute: approvalRoute,
          targetAll: false,
          targetEmployeeIds: ap1Recipients.map((u) => u.employeeId),
          channels: ["Notifikasi Sistem"],
        });
      }
    } else if (mappedStatus === "Approved (Approval 1)") {
      const ap2Recipients = resolveApprover2Recipients();
      if (ap2Recipients.length > 0) {
        const ap2Title = `Pengajuan ${canonicalMod} Menunggu Persetujuan Anda (Approval 2)`;
        const ap2Body = `Terdapat pengajuan ${canonicalMod} dari ${targetUser.name} (${targetUser.company}) yang telah disetujui oleh Approver 1 (${ctx.approverName}) dan kini menunggu pemeriksaan/persetujuan Approval 2 Anda di menu Approvals.`;
        createAndBroadcastNotification({
          title: ap2Title,
          summary: ap2Body,
          body: [ap2Body],
          category: "Approval",
          senderName: ctx.approverName || "Approver 1",
          senderRole: "Approver 1",
          moduleName: canonicalMod,
          approvalStatus: "Pending-Approver 2",
          approverName: ap2Recipients[0].name,
          ctaLabel: "Tindak Lanjuti Approval 2",
          ctaRoute: approvalRoute,
          targetAll: false,
          targetEmployeeIds: ap2Recipients.map((u) => u.employeeId),
          channels: ["Notifikasi Sistem"],
        });
      }
    } else if (mappedStatus === "Approved (Approval 2)" && isFourStepMod && targetProfile.mode === "standard") {
      const validators = findHrIcfValidators();
      if (validators.length > 0) {
        const valTitle = `Pengajuan ${canonicalMod} Menunggu Validasi HR ICF`;
        const valBody = `Terdapat pengajuan ${canonicalMod} dari ${targetUser.name} (${targetUser.company}) yang telah disetujui oleh Approver 2 dan siap untuk divalidasi (Validate) di menu Approvals.`;
        createAndBroadcastNotification({
          title: valTitle,
          summary: valBody,
          body: [valBody],
          category: "Approval",
          senderName: ctx.approverName || "Approver 2",
          senderRole: "Approver 2",
          moduleName: canonicalMod,
          approvalStatus: "Pending Validation",
          ctaLabel: "Validate Pengajuan",
          ctaRoute: approvalRoute,
          targetAll: false,
          targetEmployeeIds: validators.map((v) => v.employeeId),
          channels: ["Notifikasi Sistem"],
        });
      }
    }
  }
}

export function useNotificationStore(userOverride?: ManagedUser) {
  const [tick, setTick] = useState(0);
  useEffect(() => {
    let rafId: number | null = null;
    const onUpdate = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = null;
        setTick((t) => t + 1);
      });
    };
    window.addEventListener(NOTIFICATIONS_UPDATED_EVENT, onUpdate);
    window.addEventListener("pa-auth-updated", onUpdate);
    window.addEventListener("pa-db-hydrated", onUpdate);
    window.addEventListener("storage", onUpdate);
    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.removeEventListener(NOTIFICATIONS_UPDATED_EVENT, onUpdate);
      window.removeEventListener("pa-auth-updated", onUpdate);
      window.removeEventListener("pa-db-hydrated", onUpdate);
      window.removeEventListener("storage", onUpdate);
    };
  }, []);

  const activeUser = userOverride ?? getActiveUser();
  const userNotifications = useMemo(
    () => getNotificationsForUser(activeUser),
    [tick, activeUser.employeeId, activeUser.role, activeUser.company],
  );
  const unreadCount = useMemo(
    () => userNotifications.filter((n) => !n.isRead).length,
    [userNotifications],
  );
  const allNotifications = useMemo(() => loadAllNotifications(), [tick]);
  const autoTemplates = useMemo(() => loadAutoNotificationTemplates(), [tick]);

  return {
    notifications: userNotifications,
    userNotifications,
    allNotifications,
    autoTemplates,
    unreadCount,
    markAsRead: (id: string) => markNotificationAsRead(id, activeUser.employeeId),
    markAllAsRead: () => markAllNotificationsAsRead(activeUser.employeeId),
    clearSingle: (id: string) => clearSingleNotificationForUser(id, activeUser.employeeId),
    clearOne: (id: string) => clearSingleNotificationForUser(id, activeUser.employeeId),
    clearAllRead: () => clearReadNotificationsForUser(activeUser.employeeId),
    updateAutoTemplates: (templates: AutoNotificationTemplate[]) =>
      saveAutoNotificationTemplates(templates),
    broadcastNotification: (
      payload: Omit<
        AppNotificationItem,
        "id" | "createdAt" | "readByEmployeeIds" | "clearedByEmployeeIds"
      >,
    ) => createAndBroadcastNotification(payload),
  };
}
