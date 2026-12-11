import { revisionNotePlainText } from "../utils/revisionNoteFormat";
import {
  mergeKvMapRecord,
  loadPersistedState,
  safeGetLocalRaw,
  safeSetLocalJson,
  savePersistedState,
  syncToSupabase,
} from "../services/supabaseClient";
import {
  canKpiBusinessCheckerHandleScope,
  canUserAccessKpiBusinessChecker,
  canUserCreateOrTrackKpiBusinessScope,
  canUserValidateHrIcf,
  canonicalizeCompanyGroupName,
  canonicalizeCompanyUnitName,
  doesUserMatchApproverRef,
  findAllKpiBusinessCheckerUsers,
  getActiveUser,
  isGmOrVgmRole,
  isSameCompanyUnit,
  loadManagedUsers,
  resolveUniqueUserByApproverRef,
  type ManagedUser,
} from "./authStore";
import {
  getActiveDelegateIdsForDelegator,
  getActiveTakenOverSubordinateIds,
  resolveActingApproverLabel,
  resolveApproverIdentities,
} from "./delegationStore";
import { pushEmployeeNotification } from "./notificationStore";
import { formatTodayDDMMYYYY } from "../utils/dateFormat";

export const KPI_BUSINESS_SETTING_STATUS_KEY = "pa_kpi_business_status_v1";
export const KPI_BUSINESS_TRACKING_STATUS_KEY = "pa_kpi_business_tracking_status_v1";
export const KPI_BUSINESS_TRACKING_MONTHS_KEY = "kpi_business_tracking_months_v1";
export const KPI_BUSINESS_TRACKING_CELLS_KEY = "kpi_business_tracking_cells_v2";

export type KpiBusinessPhase = "setting" | "measurement";
export type KpiBusinessScopeType = "group" | "unit";

export type KpiBusinessWorkflowStage =
  | "unsubmitted"
  | "pending_checker"
  | "pending_ap1"
  | "pending_ap2"
  | "pending_validator"
  | "validated"
  | "revision";

export interface KpiBusinessStatusRecord {
  submitted?: boolean;
  checked?: boolean;
  checkedBy?: string;
  checkedById?: string;
  checkedDate?: string;
  ap1Approved?: boolean;
  ap1ApprovedBy?: string;
  ap1ApprovedById?: string;
  ap1ApprovedDate?: string;
  ap2Approved?: boolean;
  ap2ApprovedBy?: string;
  ap2ApprovedById?: string;
  ap2ApprovedDate?: string;
  /** Legacy compatibility field */
  directorApproved?: boolean;
  directorApprovedBy?: string;
  /** Menandai tahap HR ICF Validate pada KPI Business telah selesai */
  hrValidated?: boolean;
  approved?: boolean;
  validatedBy?: string;
  validatedById?: string;
  validatedDate?: string;
  stage?: string;
  groupName?: string;
  companyUnit?: string;
  submittedDate?: string;
  submittedBy?: string;
  submittedById?: string;
  submittedRegNo?: string;
  submittedActorId?: string;
  revisionNote?: string;
  revisionBy?: string;
  revisionRole?: string;
  revisionDate?: string;
  /** Khusus Tracking: daftar label bulan yang sedang diajukan pada siklus submit saat ini */
  submittedMonths?: string[];
  /** Khusus Tracking: daftar label bulan yang sudah Validated (terkunci & selesai) */
  validatedMonths?: string[];
  /** Khusus Tracking: snapshot sel per bulan saat disubmit agar draft revisi tidak mengubah Nilai Akhir */
  submittedCellsByMonth?: Record<string, Record<string, string>>;
}

export interface KpiUnitApproverChain {
  owner?: ManagedUser;
  ap1User?: ManagedUser;
  ap2User?: ManagedUser;
  ap1Ref: string;
  ap2Ref: string;
  hasAp1: boolean;
  hasAp2: boolean;
  sameAp1Ap2: boolean;
}

export function makeKpiBusinessSettingScopeKey(scopeType: KpiBusinessScopeType, scopeName: string): string {
  if (scopeType === "group") {
    return `corporate-${canonicalizeCompanyGroupName(scopeName) || scopeName}`;
  }
  return `unit-${canonicalizeCompanyUnitName(scopeName) || scopeName}`;
}

export function makeKpiBusinessTrackingScopeKey(scopeType: KpiBusinessScopeType, scopeName: string): string {
  if (scopeType === "group") {
    return `group:${canonicalizeCompanyGroupName(scopeName) || scopeName}`;
  }
  return `unit:${canonicalizeCompanyUnitName(scopeName) || scopeName}`;
}

export function parseKpiBusinessSettingScopeKey(scopeKey: string): {
  scopeType: KpiBusinessScopeType;
  scopeName: string;
} {
  const clean = String(scopeKey ?? "").trim();
  if (clean.startsWith("unit-")) {
    const rawUnit = clean.slice("unit-".length);
    return { scopeType: "unit", scopeName: canonicalizeCompanyUnitName(rawUnit) || rawUnit };
  }
  if (clean.startsWith("corporate-unit-")) {
    const rawUnit = clean.slice("corporate-unit-".length);
    return { scopeType: "unit", scopeName: canonicalizeCompanyUnitName(rawUnit) || rawUnit };
  }
  const rawGroup = clean.replace(/^corporate-/, "") || "RSUP Group";
  return { scopeType: "group", scopeName: canonicalizeCompanyGroupName(rawGroup) || rawGroup };
}

export function loadAllKpiBusinessStatusMap(phase: KpiBusinessPhase): Record<string, KpiBusinessStatusRecord> {
  const stateKey = phase === "setting" ? KPI_BUSINESS_SETTING_STATUS_KEY : KPI_BUSINESS_TRACKING_STATUS_KEY;
  return loadPersistedState<Record<string, KpiBusinessStatusRecord>>(stateKey, {});
}

export function loadKpiBusinessStatus(
  phase: KpiBusinessPhase,
  settingScopeKey: string,
): KpiBusinessStatusRecord {
  const map = loadAllKpiBusinessStatusMap(phase);
  if (map[settingScopeKey]) return map[settingScopeKey];
  if (settingScopeKey === "unit-PT RSUP ASD" && map["unit-ASD"]) return map["unit-ASD"];
  return {};
}

/** Menemukan Owner KPI Unit berdasarkan `submittedById`/`submittedRegNo` atau user aktif yang diberi akses Create KPI Unit tsb. */
export function resolveKpiUnitOwnerUser(
  companyUnit: string,
  statusRec?: KpiBusinessStatusRecord,
  allUsers: ManagedUser[] = loadManagedUsers(),
): ManagedUser | undefined {
  const canonUnit = canonicalizeCompanyUnitName(companyUnit) || companyUnit;
  const cleanSubReg = String(statusRec?.submittedRegNo ?? "").trim().toLowerCase();
  const cleanSubId = String(statusRec?.submittedById ?? "").trim().toLowerCase();
  const hasExplicitOwnerIdentity = Boolean(cleanSubReg || cleanSubId);
  if (cleanSubReg) {
    const byRegInUnit = allUsers.find(
      (u) =>
        isSameCompanyUnit(u.company, canonUnit) &&
        String(u.regNo ?? "").trim().toLowerCase() === cleanSubReg,
    );
    if (byRegInUnit) return byRegInUnit;
  }
  if (cleanSubId) {
    const byIdInUnit = allUsers.find(
      (u) => isSameCompanyUnit(u.company, canonUnit) && u.employeeId.trim().toLowerCase() === cleanSubId,
    );
    if (byIdInUnit) return byIdInUnit;
    const byIdAny = allUsers.find((u) => u.employeeId.trim().toLowerCase() === cleanSubId);
    if (byIdAny) return byIdAny;
  }
  if (cleanSubReg) {
    const byRegAny = allUsers.find(
      (u) =>
        String(u.regNo ?? "").trim().toLowerCase() === cleanSubReg ||
        u.employeeId.trim().toLowerCase() === cleanSubReg,
    );
    if (byRegAny) return byRegAny;
  }
  if (hasExplicitOwnerIdentity) {
    return undefined;
  }
  const assignedCreator = allUsers.find(
    (u) => u.status === "Active" && canUserCreateOrTrackKpiBusinessScope(u, "unit", canonUnit),
  );
  if (assignedCreator) return assignedCreator;
  return allUsers.find(
    (u) => u.status === "Active" && isGmOrVgmRole(u) && isSameCompanyUnit(u.company, canonUnit),
  );
}

/** Menyusun rantai Approver AP1 & AP2 untuk KPI Unit sesuai aturan `Reg No AP1` & `Reg No AP2` pada Owner KPI Unit. */
export function resolveKpiUnitApproverChain(
  companyUnit: string,
  statusRec?: KpiBusinessStatusRecord,
  allUsers: ManagedUser[] = loadManagedUsers(),
): KpiUnitApproverChain {
  const owner = resolveKpiUnitOwnerUser(companyUnit, statusRec, allUsers);
  const ap1Ref = String(owner?.regNoAp1 ?? "").trim();
  const ap2Ref = String(owner?.regNoAp2 ?? "").trim();
  const ap1User = ap1Ref ? resolveUniqueUserByApproverRef(allUsers, ap1Ref, false) : undefined;
  const ap2User = ap2Ref ? resolveUniqueUserByApproverRef(allUsers, ap2Ref, false) : undefined;
  const hasAp1 = Boolean(ap1Ref);
  const hasAp2 = Boolean(ap2Ref);
  const sameAp1Ap2 = Boolean(
    (hasAp1 && hasAp2 && ap1Ref.toLowerCase() === ap2Ref.toLowerCase()) ||
      (ap1User && ap2User && ap1User.id === ap2User.id),
  );
  return {
    owner,
    ap1User,
    ap2User,
    ap1Ref,
    ap2Ref,
    hasAp1,
    hasAp2,
    sameAp1Ap2,
  };
}

/**
 * Menentukan stage kanonik KPI Business:
 * - KPI Group (Setting & Tracking): 2 step -> `Submitted -> Validated` (`pending_validator` -> `validated`)
 * - KPI Unit  (Setting & Tracking): 4 step -> `Submitted -> Checked -> AP1/AP2 -> Validated`
 */
export function resolveEffectiveKpiBusinessStage(
  scopeType: KpiBusinessScopeType,
  scopeName: string,
  rec?: KpiBusinessStatusRecord | null,
  allUsers: ManagedUser[] = loadManagedUsers(),
): KpiBusinessWorkflowStage {
  if (!rec) return "unsubmitted";
  if (rec.approved || rec.stage === "validated") {
    return "validated";
  }
  if (rec.stage === "revision") {
    return "revision";
  }
  if (!rec.submitted) {
    return "unsubmitted";
  }

  // KPI Group: HANYA 2 step (Submitted -> Validated oleh HR ICF Validator)
  if (scopeType === "group") {
    return "pending_validator";
  }

  // KPI Unit: 4 step (Submitted -> Checked -> AP1/AP2 -> Validated)
  // Urutan baru KPI Unit: GM Submit -> Approval Check KPI Business -> HR ICF Validate -> AP1 -> AP2 -> Done (Validated)
  const isCheckedDone = Boolean(
    rec.checked ||
      rec.hrValidated ||
      rec.validatedBy ||
      rec.ap1Approved ||
      rec.ap2Approved ||
      rec.directorApproved ||
      rec.stage === "pending_ap1" ||
      rec.stage === "pending_ap2" ||
      rec.stage === "pending_director" ||
      rec.stage === "pending_validator",
  );
  if (!isCheckedDone) {
    return "pending_checker";
  }

  const isHrValDone = Boolean(rec.hrValidated || rec.validatedBy);
  if (!isHrValDone) {
    return "pending_validator";
  }

  const chain = resolveKpiUnitApproverChain(scopeName, rec, allUsers);
  const ap1Done = Boolean(rec.ap1Approved || rec.directorApproved);
  const ap2Done = Boolean(
    rec.ap2Approved || rec.directorApproved || (chain.sameAp1Ap2 && ap1Done),
  );
  if (chain.hasAp1 && !ap1Done) {
    return "pending_ap1";
  }
  if (chain.hasAp2 && !chain.sameAp1Ap2 && !ap2Done) {
    return "pending_ap2";
  }
  return "validated";
}

function doesViewerMatchUnitApproverRef(
  viewer: ManagedUser,
  owner: ManagedUser | undefined,
  refValue: string,
  phase: KpiBusinessPhase,
  allUsers: ManagedUser[],
): boolean {
  if (!refValue) return false;
  const identities = resolveApproverIdentities(viewer, "KPI", phase, allUsers);
  if (identities.some((u) => doesUserMatchApproverRef(u, refValue, allUsers))) {
    return true;
  }
  if (owner) {
    const takenIds = getActiveTakenOverSubordinateIds(viewer.employeeId, "KPI", phase);
    if (takenIds.length > 0) {
      const takenUsers = allUsers.filter((u) =>
        takenIds.some((tid) => tid.trim().toLowerCase() === u.employeeId.trim().toLowerCase()),
      );
      if (takenUsers.some((u) => doesUserMatchApproverRef(u, refValue, allUsers))) {
        return true;
      }
    }
  }
  return false;
}

/** Mengecek apakah `viewer` (atau pemberi delegasi approve-nya) berhak melakukan Check pada KPI Unit. */
export function canViewerCheckKpiUnit(
  viewer: ManagedUser,
  companyUnit: string,
  phase: KpiBusinessPhase,
  allUsers: ManagedUser[] = loadManagedUsers(),
): boolean {
  const identities = resolveApproverIdentities(viewer, "KPI", phase, allUsers);
  return identities.some((u) => canKpiBusinessCheckerHandleScope(u, "unit", companyUnit));
}

/** Mengecek apakah `viewer` (atau pemberi delegasi approve-nya) berhak melakukan Validate HR ICF pada KPI Business. */
export function canViewerValidateKpiBusiness(
  viewer: ManagedUser,
  phase: KpiBusinessPhase,
  allUsers: ManagedUser[] = loadManagedUsers(),
): boolean {
  const identities = resolveApproverIdentities(viewer, "KPI", phase, allUsers);
  return identities.some((u) => canUserValidateHrIcf(u));
}

/** Mengecek apakah `viewer` berhak bertindak sebagai AP1 atau AP2 untuk KPI Unit pada `companyUnit`. */
export function canViewerApproveKpiUnitStage(
  viewer: ManagedUser,
  companyUnit: string,
  stage: "ap1" | "ap2",
  statusRec: KpiBusinessStatusRecord | undefined,
  phase: KpiBusinessPhase,
  allUsers: ManagedUser[] = loadManagedUsers(),
): boolean {
  const chain = resolveKpiUnitApproverChain(companyUnit, statusRec, allUsers);
  const ref = stage === "ap1" ? chain.ap1Ref : chain.ap2Ref;
  return doesViewerMatchUnitApproverRef(viewer, chain.owner, ref, phase, allUsers);
}

/** Mengecek apakah `viewer` terlibat dalam rantai approval KPI Business (untuk menampilkan menu `Approvals -> KPI Business` di Sidebar). */
export function canUserAccessKpiBusinessApprovalsMenu(
  viewer?: ManagedUser | null,
  allUsers: ManagedUser[] = loadManagedUsers(),
): boolean {
  if (!viewer) return false;
  if (canUserValidateHrIcf(viewer) || canUserAccessKpiBusinessChecker(viewer)) return true;
  if (
    canViewerValidateKpiBusiness(viewer, "setting", allUsers) ||
    canViewerValidateKpiBusiness(viewer, "measurement", allUsers)
  ) {
    return true;
  }
  // Cek apakah viewer (atau delegator approve-nya) adalah AP1/AP2 dari user pembuat KPI Unit atau dari pengajuan KPI Unit yang ada
  const unitCreators = allUsers.filter(
    (u) =>
      u.status === "Active" &&
      ((u.isKpiBusinessCreator && (u.kpiBusinessCreateUnits?.length ?? 0) > 0) || isGmOrVgmRole(u)),
  );
  for (const owner of unitCreators) {
    const r1 = String(owner.regNoAp1 ?? "").trim();
    const r2 = String(owner.regNoAp2 ?? "").trim();
    if (
      (r1 &&
        (doesViewerMatchUnitApproverRef(viewer, owner, r1, "setting", allUsers) ||
          doesViewerMatchUnitApproverRef(viewer, owner, r1, "measurement", allUsers))) ||
      (r2 &&
        (doesViewerMatchUnitApproverRef(viewer, owner, r2, "setting", allUsers) ||
          doesViewerMatchUnitApproverRef(viewer, owner, r2, "measurement", allUsers)))
    ) {
      return true;
    }
  }
  for (const ph of ["setting", "measurement"] as const) {
    const map = loadAllKpiBusinessStatusMap(ph);
    for (const [k, rec] of Object.entries(map)) {
      if (!k.startsWith("unit-")) continue;
      const unit = canonicalizeCompanyUnitName(k.slice("unit-".length));
      if (
        canViewerCheckKpiUnit(viewer, unit, ph, allUsers) ||
        canViewerApproveKpiUnitStage(viewer, unit, "ap1", rec, ph, allUsers) ||
        canViewerApproveKpiUnitStage(viewer, unit, "ap2", rec, ph, allUsers)
      ) {
        return true;
      }
    }
  }
  return false;
}

export function resolveActingBusinessLabelForViewer(
  viewer: ManagedUser,
  phase: KpiBusinessPhase,
  roleKind: "checker" | "ap1" | "ap2" | "validator",
  companyUnit?: string,
  statusRec?: KpiBusinessStatusRecord,
  allUsers: ManagedUser[] = loadManagedUsers(),
): string {
  if (roleKind === "ap1" || roleKind === "ap2") {
    const chain = companyUnit ? resolveKpiUnitApproverChain(companyUnit, statusRec, allUsers) : undefined;
    return resolveActingApproverLabel(
      viewer,
      chain?.owner,
      "KPI",
      phase,
      roleKind === "ap1" ? "approver1" : "approver2",
      allUsers,
    );
  }
  const identities = resolveApproverIdentities(viewer, "KPI", phase, allUsers);
  if (roleKind === "checker" && companyUnit) {
    if (canKpiBusinessCheckerHandleScope(viewer, "unit", companyUnit)) return viewer.name;
    const deleg = identities.find((u) => u.id !== viewer.id && canKpiBusinessCheckerHandleScope(u, "unit", companyUnit));
    if (deleg) return `${viewer.name} | atas nama ${deleg.name}`;
  }
  if (roleKind === "validator") {
    if (canUserValidateHrIcf(viewer)) return viewer.name;
    const deleg = identities.find((u) => u.id !== viewer.id && canUserValidateHrIcf(u));
    if (deleg) return `${viewer.name} | atas nama ${deleg.name}`;
  }
  return viewer.name;
}

export function persistKpiBusinessStatusRecord(params: {
  phase: KpiBusinessPhase;
  settingScopeKey: string;
  patch: Partial<KpiBusinessStatusRecord>;
  actor: ManagedUser;
  auditAction: "Create" | "Update" | "Approve" | "Reject";
  auditDescription: string;
  submittedSettingItems?: unknown[];
}): KpiBusinessStatusRecord {
  const { phase, settingScopeKey, patch, actor, auditAction, auditDescription, submittedSettingItems } = params;
  const stateKey = phase === "setting" ? KPI_BUSINESS_SETTING_STATUS_KEY : KPI_BUSINESS_TRACKING_STATUS_KEY;
  const prevAll = loadAllKpiBusinessStatusMap(phase);
  const mergedEntry: KpiBusinessStatusRecord = {
    ...(prevAll[settingScopeKey] ?? {}),
    ...patch,
  };
  const nextAll = { ...prevAll, [settingScopeKey]: mergedEntry };
  safeSetLocalJson(stateKey, nextAll);
  void syncToSupabase({
    kind: "kpi-business-status",
    stateKey,
    recordKey: settingScopeKey,
    record: mergedEntry,
    actorId: actor.employeeId,
    submittedSettingItems: phase === "setting" ? submittedSettingItems : undefined,
    audit: {
      userId: actor.employeeId,
      userName: actor.name,
      role: actor.role,
      action: auditAction,
      module: "KPI Business",
      subModule: `${settingScopeKey} (${phase === "setting" ? "Setting" : "Tracking"})`,
      description: auditDescription,
    },
  });

  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event("appraisal-updated"));
  }
  return mergedEntry;
}

export function collectKpiBusinessOwnerRecipientIds(
  scopeType: KpiBusinessScopeType,
  scopeName: string,
  statusRec?: KpiBusinessStatusRecord,
  allUsers: ManagedUser[] = loadManagedUsers(),
): string[] {
  const ids = new Set<string>();
  if (statusRec?.submittedById) ids.add(statusRec.submittedById);
  if (statusRec?.submittedActorId) ids.add(statusRec.submittedActorId);
  for (const u of allUsers) {
    if (u.status !== "Active") continue;
    if (canUserCreateOrTrackKpiBusinessScope(u, scopeType, scopeName)) {
      ids.add(u.employeeId);
    }
  }
  return Array.from(ids).filter(Boolean);
}

export function collectHrIcfValidatorRecipientIds(allUsers: ManagedUser[] = loadManagedUsers()): string[] {
  return Array.from(
    new Set(
      allUsers
        .filter((u) => u.status === "Active" && canUserValidateHrIcf(u))
        .map((u) => u.employeeId)
        .filter(Boolean),
    ),
  );
}

function collectUnitStageApproverRecipientIds(
  approverUser: ManagedUser | undefined,
  phase: KpiBusinessPhase,
  allUsers: ManagedUser[],
): string[] {
  if (!approverUser) return [];
  const ids = new Set<string>([approverUser.employeeId]);
  for (const delId of getActiveDelegateIdsForDelegator(approverUser.employeeId, "KPI", phase)) {
    const matched = allUsers.find((u) => u.employeeId.trim().toLowerCase() === delId.trim().toLowerCase());
    ids.add(matched?.employeeId || delId);
  }
  for (const sup of allUsers) {
    if (sup.status !== "Active") continue;
    const taken = getActiveTakenOverSubordinateIds(sup.employeeId, "KPI", phase);
    if (taken.some((tid) => tid.trim().toLowerCase() === approverUser.employeeId.trim().toLowerCase())) {
      ids.add(sup.employeeId);
    }
  }
  return Array.from(ids).filter(Boolean);
}

export function buildApprovalCtaRouteForKpiBusiness(
  scopeType: KpiBusinessScopeType,
  scopeName: string,
  phase: KpiBusinessPhase,
): string {
  const tab = scopeType === "group" ? "group" : "gm";
  const qs = new URLSearchParams();
  if (phase === "measurement") {
    qs.set("phase", "tracking");
  }
  if (scopeType === "group") {
    qs.set("group", scopeName);
  } else {
    qs.set("unit", scopeName);
  }
  const qStr = qs.toString();
  return `/approvals/settings/kpi/${tab}${qStr ? `?${qStr}` : ""}`;
}

/**
 * Submit pengajuan KPI Business (Setting maupun Tracking):
 * - KPI Group: langsung masuk `pending_validator` (2 step: Submitted -> Validated oleh HR ICF).
 * - KPI Unit:  masuk `pending_checker` (4 step: Submitted -> Checked -> AP1/AP2 -> Validated).
 */
export function submitKpiBusinessWorkflow(params: {
  phase: KpiBusinessPhase;
  scopeType: KpiBusinessScopeType;
  scopeName: string;
  ownerUser: ManagedUser;
  actorUser: ManagedUser;
  actorLabel: string;
  submittedMonths?: string[];
  submittedCellsByMonth?: Record<string, Record<string, string>>;
  settingItems?: unknown[];
}): KpiBusinessStatusRecord {
  const {
    phase,
    scopeType,
    scopeName,
    ownerUser,
    actorUser,
    actorLabel,
    submittedMonths,
    submittedCellsByMonth,
    settingItems,
  } = params;
  const settingScopeKey = makeKpiBusinessSettingScopeKey(scopeType, scopeName);
  const trackingScopeKey = makeKpiBusinessTrackingScopeKey(scopeType, scopeName);
  const todayStr = formatTodayDDMMYYYY();
  const prev = loadKpiBusinessStatus(phase, settingScopeKey);
  const mergedSubmittedSnaps =
    phase === "measurement"
      ? saveSubmittedKpiTrackingSnapshotMap(
          trackingScopeKey,
          { ...(prev.submittedCellsByMonth ?? {}), ...(submittedCellsByMonth ?? {}) },
          actorUser.employeeId,
        )
      : undefined;
  const allUsers = loadManagedUsers();
  const phaseLabel = phase === "setting" ? "Setting" : `Tracking${submittedMonths?.length ? ` (${submittedMonths.join(", ")})` : ""}`;
  const scopeDisplay = scopeType === "group" ? `KPI (Group) — ${scopeName}` : `KPI (Unit) — ${scopeName}`;

  const nextStage: KpiBusinessWorkflowStage =
    scopeType === "group" ? "pending_validator" : "pending_checker";

  const record = persistKpiBusinessStatusRecord({
    phase,
    settingScopeKey,
    patch: {
      submitted: true,
      checked: scopeType === "group",
      checkedBy: undefined,
      checkedById: undefined,
      checkedDate: undefined,
      ap1Approved: false,
      ap1ApprovedBy: undefined,
      ap1ApprovedById: undefined,
      ap1ApprovedDate: undefined,
      ap2Approved: false,
      ap2ApprovedBy: undefined,
      ap2ApprovedById: undefined,
      ap2ApprovedDate: undefined,
      directorApproved: false,
      directorApprovedBy: undefined,
      hrValidated: false,
      approved: false,
      validatedBy: undefined,
      validatedById: undefined,
      validatedDate: undefined,
      stage: nextStage,
      groupName: scopeType === "group" ? scopeName : undefined,
      companyUnit: scopeType === "unit" ? scopeName : ownerUser.company,
      submittedDate: todayStr,
      submittedBy: actorLabel,
      submittedById: ownerUser.employeeId,
      submittedRegNo: ownerUser.regNo || ownerUser.employeeId,
      submittedActorId: actorUser.employeeId,
      revisionNote: undefined,
      revisionBy: undefined,
      revisionRole: undefined,
      revisionDate: undefined,
      ...(phase === "measurement"
        ? {
            submittedMonths: submittedMonths ?? [],
            validatedMonths: prev.validatedMonths ?? [],
            submittedCellsByMonth: mergedSubmittedSnaps,
          }
        : {}),
    },
    actor: actorUser,
    auditAction: "Create",
    auditDescription: `Submitted ${scopeDisplay} (${phaseLabel}) by ${actorLabel}`,
    submittedSettingItems: settingItems,
  });

  const ownerRecipients = collectKpiBusinessOwnerRecipientIds(scopeType, scopeName, record, allUsers);
  if (ownerRecipients.length > 0) {
    pushEmployeeNotification({
      employeeIds: ownerRecipients,
      title: `Pengajuan ${scopeDisplay} (${phase === "setting" ? "Setting" : "Tracking"}) Berhasil Disubmit`,
      summary:
        scopeType === "group"
          ? `Pengajuan ${scopeDisplay} (${phaseLabel}) telah disubmit pada ${todayStr} oleh ${actorLabel} dan diteruskan langsung ke HR ICF untuk tahap Validate.`
          : `Pengajuan ${scopeDisplay} (${phaseLabel}) telah disubmit pada ${todayStr} oleh ${actorLabel} dan sedang menunggu pemeriksaan Checker KPI Business.`,
      category: "Approval",
      moduleName: "KPI Business",
      approvalStatus: "Submitted",
      ctaLabel: phase === "setting" ? "Buka KPI Setting" : "Buka KPI Tracking",
      ctaRoute: phase === "setting" ? "/setting/kpi" : "/measurement/kpi-tracking",
      senderName: actorLabel,
    });
  }

  const ctaRoute = buildApprovalCtaRouteForKpiBusiness(scopeType, scopeName, phase);
  if (scopeType === "group") {
    const validatorIds = collectHrIcfValidatorRecipientIds(allUsers);
    if (validatorIds.length > 0) {
      pushEmployeeNotification({
        employeeIds: validatorIds,
        title: `${scopeDisplay} (${phase === "setting" ? "Setting" : "Tracking"}) Menunggu Validasi HR ICF`,
        summary: `${actorLabel} telah mensubmit ${scopeDisplay} (${phaseLabel}). Silakan review & Validate di menu Approvals → KPI Business.`,
        category: "Approval",
        moduleName: "KPI Business (KPI Group)",
        approvalStatus: "Pending",
        ctaLabel: "Validate KPI (Group)",
        ctaRoute,
        senderName: actorLabel,
        senderRole: ownerUser.role,
      });
    }
  } else {
    const checkerIds = findAllKpiBusinessCheckerUsers("unit", scopeName, allUsers).map((u) => u.employeeId);
    if (checkerIds.length > 0) {
      pushEmployeeNotification({
        employeeIds: checkerIds,
        title: `${scopeDisplay} (${phase === "setting" ? "Setting" : "Tracking"}) Menunggu Pemeriksaan Checker`,
        summary: `${actorLabel} telah mensubmit ${scopeDisplay} (${phaseLabel}). Silakan periksa (Checked / Revision) di menu Approvals → KPI Business.`,
        category: "Approval",
        moduleName: "KPI Business (KPI Unit)",
        approvalStatus: "Pending",
        ctaLabel: "Check KPI (Unit)",
        ctaRoute,
        senderName: actorLabel,
        senderRole: ownerUser.role,
      });
    }
  }

  return record;
}

export type KpiBusinessApprovalAction = "check" | "approve" | "validate" | "revision";

/**
 * Menjalankan satu transisi approval KPI Business dengan validasi stage dan actor.
 * Semua pemanggil UI wajib memakai helper ini agar status tidak dapat melompati
 * Checker/AP1/AP2/Validator atau memakai alur Director lama.
 */
export function transitionKpiBusinessWorkflow(params: {
  phase: KpiBusinessPhase;
  scopeType: KpiBusinessScopeType;
  scopeName: string;
  actor: ManagedUser;
  action: KpiBusinessApprovalAction;
  revisionNote?: string;
  settingItems?: unknown[];
}): KpiBusinessStatusRecord {
  const { phase, scopeType, scopeName, actor, action, revisionNote, settingItems } = params;
  const allUsers = loadManagedUsers();
  const settingScopeKey = makeKpiBusinessSettingScopeKey(scopeType, scopeName);
  const current = loadKpiBusinessStatus(phase, settingScopeKey);
  const stage = resolveEffectiveKpiBusinessStage(scopeType, scopeName, current, allUsers);
  const today = formatTodayDDMMYYYY();
  const chain = scopeType === "unit"
    ? resolveKpiUnitApproverChain(scopeName, current, allUsers)
    : undefined;

  const canActAtCurrentStage =
    (stage === "pending_checker" && canViewerCheckKpiUnit(actor, scopeName, phase, allUsers)) ||
    (stage === "pending_ap1" &&
      canViewerApproveKpiUnitStage(actor, scopeName, "ap1", current, phase, allUsers)) ||
    (stage === "pending_ap2" &&
      canViewerApproveKpiUnitStage(actor, scopeName, "ap2", current, phase, allUsers)) ||
    (stage === "pending_validator" && canViewerValidateKpiBusiness(actor, phase, allUsers));

  if (!current.submitted || stage === "unsubmitted" || stage === "validated" || stage === "revision") {
    throw new Error("Pengajuan KPI Business tidak berada pada tahap approval aktif.");
  }
  if (!canActAtCurrentStage) {
    throw new Error("Anda tidak memiliki kewenangan untuk memproses tahap approval ini.");
  }

  if (action === "revision") {
    const note = String(revisionNote ?? "").trim();
    if (!note) throw new Error("Catatan revisi wajib diisi.");
    const plainNote = revisionNotePlainText(note);
    const roleLabel =
      stage === "pending_checker"
        ? "Checker KPI Business"
        : stage === "pending_ap1"
        ? "Approver 1"
        : stage === "pending_ap2"
        ? "Approver 2"
        : "HR ICF Validator";
    const record = persistKpiBusinessStatusRecord({
      phase,
      settingScopeKey,
      patch: {
        submitted: false,
        checked: false,
        ap1Approved: false,
        ap2Approved: false,
        directorApproved: false,
        hrValidated: false,
        approved: false,
        stage: "revision",
        revisionNote: note,
        revisionBy: actor.name,
        revisionRole: roleLabel,
        revisionDate: today,
      },
      actor,
      auditAction: "Reject",
      auditDescription: `${actor.name} requested revision for ${settingScopeKey} (${phase}): ${plainNote}`,
      submittedSettingItems: settingItems,
    });
    const ownerIds = collectKpiBusinessOwnerRecipientIds(scopeType, scopeName, current, allUsers);
    if (ownerIds.length > 0) {
      pushEmployeeNotification({
        employeeIds: ownerIds,
        title: `Revisi Diminta pada ${scopeType === "group" ? "KPI (Group)" : `KPI (Unit) — ${scopeName}`}`,
        summary: `${actor.name} (${roleLabel}) meminta revisi.${plainNote ? ` Catatan: ${plainNote}` : ""}`,
        category: "Approval",
        moduleName: "KPI Business",
        approvalStatus: "Revision",
        ctaLabel: phase === "setting" ? "Perbaiki KPI Setting" : "Perbaiki KPI Tracking",
        ctaRoute: phase === "setting" ? "/setting/kpi" : "/measurement/kpi-tracking",
        senderName: actor.name,
        senderRole: roleLabel,
      });
    }
    return record;
  }

  let patch: Partial<KpiBusinessStatusRecord>;
  let actionLabel: string;
  if (stage === "pending_checker") {
    if (action !== "check") throw new Error("Tahap ini hanya dapat diproses dengan aksi Checked.");
    patch = {
      submitted: true,
      checked: true,
      checkedBy: resolveActingBusinessLabelForViewer(actor, phase, "checker", scopeName, current, allUsers),
      checkedById: actor.employeeId,
      checkedDate: today,
      stage: "pending_validator",
    };
    actionLabel = "Checked";
  } else if (stage === "pending_ap1") {
    if (action !== "approve") throw new Error("Tahap ini hanya dapat diproses oleh Approver 1.");
    const completesBoth = Boolean(chain?.sameAp1Ap2);
    const ap2AlreadyDone = Boolean(
      completesBoth || !chain?.hasAp2 || current.ap2Approved || current.directorApproved,
    );
    const hrAlreadyDone = Boolean(current.hrValidated || current.validatedBy);
    const completesAll = Boolean(ap2AlreadyDone && hrAlreadyDone);
    const nextStageAfterAp1: KpiBusinessWorkflowStage = !ap2AlreadyDone
      ? "pending_ap2"
      : completesAll
      ? "validated"
      : "pending_validator";
    patch = {
      ap1Approved: true,
      ap1ApprovedBy: resolveActingBusinessLabelForViewer(actor, phase, "ap1", scopeName, current, allUsers),
      ap1ApprovedById: actor.employeeId,
      ap1ApprovedDate: today,
      ...(completesBoth
        ? {
            ap2Approved: true,
            ap2ApprovedBy: resolveActingBusinessLabelForViewer(actor, phase, "ap2", scopeName, current, allUsers),
            ap2ApprovedById: actor.employeeId,
            ap2ApprovedDate: today,
          }
        : {}),
      approved: completesAll,
      stage: nextStageAfterAp1,
      ...(completesAll && phase === "measurement"
        ? {
            validatedMonths: Array.from(
              new Set([...(current.validatedMonths ?? []), ...(current.submittedMonths ?? [])]),
            ),
            submittedMonths: [],
          }
        : {}),
    };
    actionLabel = completesAll
      ? "Validated"
      : completesBoth
      ? "Approved AP1/AP2"
      : "Approved AP1";
  } else if (stage === "pending_ap2") {
    if (action !== "approve") throw new Error("Tahap ini hanya dapat diproses oleh Approver 2.");
    const hrAlreadyDone = Boolean(current.hrValidated || current.validatedBy);
    const completesAll = hrAlreadyDone;
    patch = {
      ap2Approved: true,
      ap2ApprovedBy: resolveActingBusinessLabelForViewer(actor, phase, "ap2", scopeName, current, allUsers),
      ap2ApprovedById: actor.employeeId,
      ap2ApprovedDate: today,
      approved: completesAll,
      stage: completesAll ? "validated" : "pending_validator",
      ...(completesAll && phase === "measurement"
        ? {
            validatedMonths: Array.from(
              new Set([...(current.validatedMonths ?? []), ...(current.submittedMonths ?? [])]),
            ),
            submittedMonths: [],
          }
        : {}),
    };
    actionLabel = completesAll ? "Validated" : "Approved AP2";
  } else {
    if (action !== "validate") throw new Error("Tahap ini hanya dapat diproses dengan aksi Validate.");
    if (scopeType === "unit") {
      const ap1Done = Boolean(current.ap1Approved || current.directorApproved);
      const ap2Done = Boolean(
        current.ap2Approved || current.directorApproved || (chain?.sameAp1Ap2 && ap1Done),
      );
      const nextUnitStage: KpiBusinessWorkflowStage =
        chain?.hasAp1 && !ap1Done
          ? "pending_ap1"
          : chain?.hasAp2 && !chain.sameAp1Ap2 && !ap2Done
          ? "pending_ap2"
          : "validated";
      const completesAll = nextUnitStage === "validated";
      patch = {
        submitted: true,
        hrValidated: true,
        approved: completesAll,
        validatedBy: resolveActingBusinessLabelForViewer(actor, phase, "validator", scopeName, current, allUsers),
        validatedById: actor.employeeId,
        validatedDate: today,
        stage: nextUnitStage,
        ...(completesAll && phase === "measurement"
          ? {
              validatedMonths: Array.from(
                new Set([...(current.validatedMonths ?? []), ...(current.submittedMonths ?? [])]),
              ),
              submittedMonths: [],
            }
          : {}),
      };
      actionLabel = completesAll ? "Validated" : "HR ICF Validated";
    } else {
      patch = {
        submitted: true,
        hrValidated: true,
        approved: true,
        validatedBy: resolveActingBusinessLabelForViewer(actor, phase, "validator", scopeName, current, allUsers),
        validatedById: actor.employeeId,
        validatedDate: today,
        stage: "validated",
        ...(phase === "measurement"
          ? {
              validatedMonths: Array.from(
                new Set([...(current.validatedMonths ?? []), ...(current.submittedMonths ?? [])]),
              ),
              submittedMonths: [],
            }
          : {}),
      };
      actionLabel = "Validated";
    }
  }

  const record = persistKpiBusinessStatusRecord({
    phase,
    settingScopeKey,
    patch,
    actor,
    auditAction: "Approve",
    auditDescription: `${actionLabel} ${settingScopeKey} (${phase}) by ${actor.name}`,
    submittedSettingItems: settingItems,
  });

  const ownerIds = collectKpiBusinessOwnerRecipientIds(scopeType, scopeName, current, allUsers);
  if (ownerIds.length > 0) {
    pushEmployeeNotification({
      employeeIds: ownerIds,
      title: `${scopeType === "group" ? "KPI (Group)" : `KPI (Unit) — ${scopeName}`} ${actionLabel}`,
      summary: `${actor.name} telah memproses pengajuan ${phase === "setting" ? "Setting" : "Tracking"} pada tahap ${actionLabel}.`,
      category: "Approval",
      moduleName: "KPI Business",
      approvalStatus: actionLabel,
      ctaLabel: phase === "setting" ? "Lihat KPI Setting" : "Lihat KPI Tracking",
      ctaRoute: phase === "setting" ? "/setting/kpi" : "/measurement/kpi-tracking",
      senderName: actor.name,
    });
  }

  const nextStage = resolveEffectiveKpiBusinessStage(scopeType, scopeName, record, allUsers);
  const nextRoute = buildApprovalCtaRouteForKpiBusiness(scopeType, scopeName, phase);
  const nextRecipientIds =
    nextStage === "pending_ap1"
      ? collectUnitStageApproverRecipientIds(chain?.ap1User, phase, allUsers)
      : nextStage === "pending_ap2"
      ? collectUnitStageApproverRecipientIds(chain?.ap2User, phase, allUsers)
      : nextStage === "pending_validator"
      ? collectHrIcfValidatorRecipientIds(allUsers)
      : [];
  if (nextRecipientIds.length > 0) {
    const nextLabel =
      nextStage === "pending_ap1"
        ? "Approval 1"
        : nextStage === "pending_ap2"
        ? "Approval 2"
        : "Validasi HR ICF";
    pushEmployeeNotification({
      employeeIds: nextRecipientIds,
      title: `${scopeType === "group" ? "KPI (Group)" : `KPI (Unit) — ${scopeName}`} Menunggu ${nextLabel}`,
      summary: `${actionLabel} telah selesai. Silakan lanjutkan ${nextLabel} pada menu Approvals → KPI Business.`,
      category: "Approval",
      moduleName: "KPI Business",
      approvalStatus: "Pending",
      ctaLabel: nextLabel,
      ctaRoute: nextRoute,
      senderName: actor.name,
    });
  }

  return record;
}

/** Cancel Submit KPI Business (ketika baru Submitted dan belum ada 1 pun approver/checker yang memproses). */
export function cancelSubmittedKpiBusinessWorkflow(params: {
  phase: KpiBusinessPhase;
  scopeType: KpiBusinessScopeType;
  scopeName: string;
  actor: ManagedUser;
  settingItems?: unknown[];
}): KpiBusinessStatusRecord {
  const { phase, scopeType, scopeName, actor, settingItems } = params;
  const settingScopeKey = makeKpiBusinessSettingScopeKey(scopeType, scopeName);
  const trackingScopeKey = makeKpiBusinessTrackingScopeKey(scopeType, scopeName);
  const prev = loadKpiBusinessStatus(phase, settingScopeKey);
  const prunedBizSnaps =
    phase === "measurement"
      ? pruneSubmittedKpiTrackingSnapshotMap(trackingScopeKey, prev.validatedMonths ?? [], actor.employeeId)
      : undefined;
  return persistKpiBusinessStatusRecord({
    phase,
    settingScopeKey,
    patch: {
      submitted: false,
      checked: false,
      ap1Approved: false,
      ap2Approved: false,
      directorApproved: false,
      hrValidated: false,
      validatedBy: undefined,
      validatedById: undefined,
      validatedDate: undefined,
      approved: false,
      stage: "unsubmitted",
      ...(phase === "measurement"
        ? {
            submittedMonths: [],
            validatedMonths: prev.validatedMonths ?? [],
            submittedCellsByMonth: prunedBizSnaps,
          }
        : {}),
    },
    actor,
    auditAction: "Update",
    auditDescription: `Cancelled submit for ${settingScopeKey} (${phase}) by ${actor.name}`,
    submittedSettingItems: settingItems,
  });
}

/** Helper baca/tulis KPI Business Tracking (`months` + `cellsMap`) terisolasi per `trackingScopeKey`. */
export function loadBusinessKpiTrackingSnapshot<TMonth = { id: string; label: string; cells?: Record<string, string> }>(
  trackingScopeKey: string,
): { months: TMonth[]; cellsMap: Record<string, Record<string, string>> } {
  let months: TMonth[] = [];
  let cellsMap: Record<string, Record<string, string>> = {};
  try {
    const rawM = safeGetLocalRaw(KPI_BUSINESS_TRACKING_MONTHS_KEY);
    const byScopeM = rawM ? (JSON.parse(rawM) as Record<string, TMonth[]>) : {};
    if (Array.isArray(byScopeM[trackingScopeKey])) {
      months = byScopeM[trackingScopeKey];
    }
  } catch {
    // ignore
  }
  try {
    const rawC = safeGetLocalRaw(KPI_BUSINESS_TRACKING_CELLS_KEY);
    const byScopeC = rawC ? (JSON.parse(rawC) as Record<string, Record<string, Record<string, string>>>) : {};
    if (byScopeC[trackingScopeKey] && typeof byScopeC[trackingScopeKey] === "object") {
      cellsMap = byScopeC[trackingScopeKey];
    }
  } catch {
    // ignore
  }
  return { months, cellsMap };
}

export function saveBusinessKpiTrackingSnapshot<TMonth = { id: string; label: string; cells?: Record<string, string> }>(params: {
  trackingScopeKey: string;
  months: TMonth[];
  cellsMap: Record<string, Record<string, string>>;
  actorId: string;
  actorLabel: string;
  monthlyNotes?: Record<string, unknown>;
  comments?: Record<string, unknown>;
}): void {
  const { trackingScopeKey, months, cellsMap, actorId, actorLabel, monthlyNotes, comments } = params;
  if (!trackingScopeKey) return;
  try {
    const rawM = safeGetLocalRaw(KPI_BUSINESS_TRACKING_MONTHS_KEY);
    const byScopeM = rawM ? (JSON.parse(rawM) as Record<string, TMonth[]>) : {};
    byScopeM[trackingScopeKey] = months;
    safeSetLocalJson(KPI_BUSINESS_TRACKING_MONTHS_KEY, byScopeM);
  } catch {
    // ignore
  }
  try {
    const rawC = safeGetLocalRaw(KPI_BUSINESS_TRACKING_CELLS_KEY);
    const byScopeC = rawC ? (JSON.parse(rawC) as Record<string, Record<string, Record<string, string>>>) : {};
    byScopeC[trackingScopeKey] = cellsMap;
    safeSetLocalJson(KPI_BUSINESS_TRACKING_CELLS_KEY, byScopeC);
  } catch {
    // ignore
  }
  void mergeKvMapRecord(KPI_BUSINESS_TRACKING_MONTHS_KEY, trackingScopeKey, months, actorId);
  void mergeKvMapRecord(KPI_BUSINESS_TRACKING_CELLS_KEY, trackingScopeKey, cellsMap, actorId);
  void syncToSupabase({
    kind: "kpi-tracking",
    docKey: `business:${trackingScopeKey}:2026`,
    employeeId: trackingScopeKey,
    actorId,
    period: "2026",
    months,
    cellsMap,
    monthlyNotes: monthlyNotes ?? {},
    comments: comments ?? {},
    audit: {
      userId: actorId,
      userName: actorLabel,
      action: "Update",
      module: "KPI Business",
      subModule: `KPI Business Tracking (${trackingScopeKey})`,
      description: `Updated KPI Business Tracking (${trackingScopeKey}) by ${actorLabel}`,
    },
  });
}

export function getBusinessKpiMonthStatuses(
  settingScopeKey: string,
  months: Array<{ id: string; label: string }>,
): Array<{ label: string; state: "validated" | "pending" | "revision" | "not_submitted" }> {
  const rec = loadKpiBusinessStatus("measurement", settingScopeKey);
  const valSet = new Set(rec.validatedMonths ?? []);
  const subSet = new Set(rec.submittedMonths ?? []);
  const isRevision = rec.stage === "revision";
  const isSubmittedPending = Boolean(rec.submitted && !rec.approved && rec.stage !== "revision");
  return months.map((m) => {
    if (valSet.has(m.label)) return { label: m.label, state: "validated" };
    if (isRevision && (subSet.size === 0 || subSet.has(m.label))) {
      return { label: m.label, state: "revision" };
    }
    if (isSubmittedPending && (subSet.size === 0 || subSet.has(m.label))) {
      return { label: m.label, state: "pending" };
    }
    return { label: m.label, state: "not_submitted" };
  });
}

export function resolveBusinessKpiSubmittedContext(
  settingScopeKey: string,
  trackingScopeKey: string,
  months: Array<{ id: string; label: string }>,
  year = 2026,
): KpiSubmittedTrackingContext {
  const statuses = getBusinessKpiMonthStatuses(settingScopeKey, months);
  const submittedSet = new Set<string>();
  const revisionSet = new Set<string>();
  for (const st of statuses) {
    if (st.state === "validated" || st.state === "pending" || st.state === "revision") {
      submittedSet.add(st.label);
    }
    if (st.state === "revision") {
      revisionSet.add(st.label);
    }
  }
  const rec = loadKpiBusinessStatus("measurement", settingScopeKey);
  const fromKv = readSubmittedKpiTrackingSnapshotMap(trackingScopeKey);
  return {
    submittedMonthLabels: submittedSet,
    revisionMonthLabels: revisionSet,
    submittedCellsByMonthLabel: {
      ...(rec.submittedCellsByMonth ?? {}),
      ...fromKv,
    },
    year,
  };
}
import {
  pruneSubmittedKpiTrackingSnapshotMap,
  readSubmittedKpiTrackingSnapshotMap,
  saveSubmittedKpiTrackingSnapshotMap,
} from "../pages/shared/appraisalWorkflowStore";
import type { KpiSubmittedTrackingContext } from "../utils/kpiSubmittedMonth";
