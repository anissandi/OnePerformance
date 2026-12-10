import {
  fetchInterviewSchedulesLive,
  loadPersistedState,
  safeSetLocalJson,
  savePersistedState,
  syncToSupabase,
} from "../../services/supabaseClient";
import { loadManagedUsers, type ManagedUser } from "../../store/authStore";
import { resolveApproverIdentities } from "../../store/delegationStore";

export interface ScheduleEntry {
  id: string;
  companyUnit: string;
  addedUsers: string[];
  interviewers: string[];
  otherUsers: string[];
  scheduledDate: string;
  scheduledTime: string;
  location: string;
  textNotifikasi: string;
  textLampiran: string;
  /** Lampiran tersimpan (URL storage backend) — dapat dilihat & di-download */
  attachments?: Array<{ name: string; url: string; mimeType: string; size: number }>;
  /** Employee ID peserta (untuk notifikasi & filter akses) */
  addedUserIds?: string[];
  /** Employee ID Interviewer yang ditunjuk (untuk pencocokan otorisasi tombol Assess yang akurat) */
  interviewerIds?: string[];
  /** Employee ID Other Users yang diundang */
  otherUserIds?: string[];
  createdBy?: string;
  /** Nama lengkap user yang membuat jadwal Management Interview */
  createdByName?: string;
  status: "Scheduled" | "Cancelled" | "Done";
  createdAt: string;
}

// Legacy single-schedule shape (kept for backward compat with supervisor check-in consumer)
export interface AttachedFile {
  name: string; size: number; type: string; dataUrl: string;
}
export interface InterviewSchedule {
  interviewerName: string; scheduledDate: string; scheduledTime: string;
  location: string; notes: string; attachments: AttachedFile[];
}

const SCHEDULES_STORAGE_KEY = "pa_interview_schedules_v1";
const SCHEDULES_DELETED_IDS_KEY = "pa_interview_schedules_deleted_ids_v1";

const SEED_ENTRIES: ScheduleEntry[] = [];

function loadStoredSchedules(): ScheduleEntry[] {
  const loaded = loadPersistedState<ScheduleEntry[]>(SCHEDULES_STORAGE_KEY, SEED_ENTRIES);
  return Array.isArray(loaded) ? loaded : [];
}

let _entries: ScheduleEntry[] = loadStoredSchedules();
const _listeners: (() => void)[] = [];

if (typeof window !== "undefined") {
  window.addEventListener("pa-db-hydrated", () => {
    const hydrated = loadPersistedState<ScheduleEntry[]>(SCHEDULES_STORAGE_KEY, _entries);
    if (Array.isArray(hydrated)) {
      _entries = hydrated;
      _listeners.forEach((fn) => fn());
    }
  });
}

export function getEntries(): ScheduleEntry[] {
  const persisted = loadPersistedState<ScheduleEntry[]>(SCHEDULES_STORAGE_KEY, _entries);
  if (Array.isArray(persisted)) {
    _entries = persisted;
  }
  return [..._entries];
}

export async function refreshSchedulesLive(): Promise<ScheduleEntry[]> {
  const live = await fetchInterviewSchedulesLive<ScheduleEntry>();
  if (Array.isArray(live)) {
    _entries = live;
    _listeners.forEach((fn) => fn());
  }
  return getEntries();
}

function sameEmpKey(a?: string | null, b?: string | null): boolean {
  const ca = String(a ?? "").trim().toUpperCase();
  const cb = String(b ?? "").trim().toUpperCase();
  if (!ca || !cb) return false;
  if (ca === cb) return true;
  const na = ca.replace(/^(?:EMP-?|E)0*/i, "");
  const nb = cb.replace(/^(?:EMP-?|E)0*/i, "");
  return Boolean(na && nb && na === nb && /^\d+$/.test(na));
}

export function doesIdentityMatchInterviewerEntry(user: ManagedUser, entry: ScheduleEntry): boolean {
  if (!user || !entry) return false;
  if (Array.isArray(entry.interviewerIds) && entry.interviewerIds.some((id) => sameEmpKey(id, user.employeeId) || sameEmpKey(id, user.regNo))) {
    return true;
  }
  const uName = (user.name ?? "").trim().toLowerCase();
  const uId = (user.employeeId ?? "").trim().toLowerCase();
  const uReg = (user.regNo ?? "").trim().toLowerCase();
  return (entry.interviewers ?? []).some((raw) => {
    const item = String(raw ?? "").replace(/\s*\(a\d+\)\s*$/i, "").trim().toLowerCase();
    if (!item) return false;
    if (uName && item === uName) return true;
    if (uId && (item === uId || sameEmpKey(item, uId))) return true;
    if (uReg && item === uReg) return true;
    return false;
  });
}

/** Mengecek apakah `user` langsung ditunjuk sebagai Interviewer pada minimal 1 jadwal Management Interview aktif (tidak Cancelled). */
export function isUserDirectInterviewerOnActiveSchedule(
  user: ManagedUser | null | undefined,
  entries: ScheduleEntry[] = getEntries(),
): boolean {
  if (!user) return false;
  return entries.some((e) => e.status !== "Cancelled" && doesIdentityMatchInterviewerEntry(user, e));
}

/** Mengecek apakah `viewer` (atau pemberi delegasi approve aktifnya) adalah Interviewer yang ditunjuk pada jadwal ini. */
export function isUserAppointedOnSchedule(
  viewer: ManagedUser | null | undefined,
  entry: ScheduleEntry,
  allUsers: ManagedUser[] = loadManagedUsers(),
): boolean {
  if (!viewer || !entry) return false;
  const identities = resolveApproverIdentities(viewer, "KPI", "measurement", allUsers);
  const candidates = identities.length > 0 ? identities : [viewer];
  return candidates.some((u) => doesIdentityMatchInterviewerEntry(u, entry));
}

/** Mengecek apakah `viewer` memiliki minimal 1 jadwal Management Interview aktif sebagai Interviewer (untuk menampilkan menu Approvals). */
export function hasUserAppointedManagementInterview(
  viewer: ManagedUser | null | undefined,
  allUsers: ManagedUser[] = loadManagedUsers(),
): boolean {
  if (!viewer) return false;
  return getEntries().some((e) => e.status !== "Cancelled" && isUserAppointedOnSchedule(viewer, e, allUsers));
}

export function formatInterviewerWithOrderList(interviewers?: string[] | null): string[] {
  if (!Array.isArray(interviewers)) return [];
  return interviewers
    .map((raw) => String(raw ?? "").trim())
    .filter(Boolean)
    .map((name, idx) => `${name} (A${idx + 1})`);
}

export function formatInterviewerOrderText(interviewers?: string[] | null): string {
  const list = formatInterviewerWithOrderList(interviewers);
  return list.length > 0 ? list.join("; ") : "—";
}

export function formatScheduleCreatedAtDisplay(isoOrRaw?: string | null): string {
  const raw = String(isoOrRaw ?? "").trim();
  if (!raw) return "—";
  if (/^\d{2}\/\d{2}\/\d{4}\s*\|\s*\d{2}:\d{2}$/.test(raw)) return raw;
  const d = new Date(raw);
  if (Number.isNaN(d.getTime())) return raw;
  const dd = String(d.getDate()).padStart(2, "0");
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const yyyy = d.getFullYear();
  const hh = String(d.getHours()).padStart(2, "0");
  const min = String(d.getMinutes()).padStart(2, "0");
  return `${dd}/${mm}/${yyyy} | ${hh}:${min}`;
}

export function resolveScheduleCreatorName(
  entry: Pick<ScheduleEntry, "createdBy" | "createdByName">,
  allUsers: ManagedUser[] = loadManagedUsers(),
): string {
  const explicit = String(entry.createdByName ?? "").trim();
  if (explicit) return explicit;
  const creatorId = String(entry.createdBy ?? "").trim();
  if (creatorId) {
    const found = allUsers.find((u) => sameEmpKey(u.employeeId, creatorId) || sameEmpKey(u.regNo, creatorId));
    if (found?.name) return found.name;
    return creatorId;
  }
  return "HR / Administrator";
}

export function addEntry(e: Omit<ScheduleEntry, "id" | "createdAt" | "status">): ScheduleEntry {
  const entry: ScheduleEntry = {
    ...e,
    id: `sch-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    status: "Scheduled",
    createdAt: new Date().toISOString(),
  };
  _entries = [entry, ...getEntries().filter((x) => x.id !== entry.id)];
  _listeners.forEach(fn => fn());
  savePersistedState(SCHEDULES_STORAGE_KEY, _entries, {
    kind: "interview-schedule",
    schedule: entry,
    audit: {
      action: "Schedule",
      module: "Management Interview",
      subModule: "Schedule",
      description: `Scheduled Management Interview for ${entry.companyUnit} (${entry.addedUsers.join(", ")}) on ${entry.scheduledDate} ${entry.scheduledTime}`,
    },
  });
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event("appraisal-updated"));
  }
  return entry;
}

export async function addEntryAsync(
  e: Omit<ScheduleEntry, "id" | "createdAt" | "status">,
): Promise<ScheduleEntry> {
  const entry: ScheduleEntry = {
    ...e,
    id: `sch-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    status: "Scheduled",
    createdAt: new Date().toISOString(),
  };
  _entries = [entry, ...getEntries().filter((x) => x.id !== entry.id)];
  safeSetLocalJson(SCHEDULES_STORAGE_KEY, _entries);
  _listeners.forEach((fn) => fn());
  await Promise.all([
    syncToSupabase({
      kind: "interview-schedule",
      schedule: entry,
      audit: {
        action: "Schedule",
        module: "Management Interview",
        subModule: "Schedule",
        description: `Scheduled Management Interview for ${entry.companyUnit} (${entry.addedUsers.join(", ")}) on ${entry.scheduledDate} ${entry.scheduledTime}`,
      },
    }),
    syncToSupabase({
      kind: "kv-state",
      stateKey: SCHEDULES_STORAGE_KEY,
      stateValue: _entries,
    }),
  ]);
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event("appraisal-updated"));
  }
  _listeners.forEach((fn) => fn());
  return entry;
}

export function updateEntry(id: string, patch: Partial<ScheduleEntry>): void {
  _entries = getEntries().map(e => e.id === id ? { ...e, ...patch } : e);
  _listeners.forEach(fn => fn());
  const updated = _entries.find(e => e.id === id);
  if (updated) {
    savePersistedState(SCHEDULES_STORAGE_KEY, _entries, {
      kind: "interview-schedule",
      schedule: updated,
      audit: {
        action: patch.status === "Cancelled" ? "Reject" : "Update",
        module: "Management Interview",
        subModule: "Schedule",
        description:
          patch.status === "Cancelled"
            ? `Cancelled Management Interview schedule for ${updated.companyUnit} (${updated.scheduledDate} ${updated.scheduledTime})`
            : `Updated Management Interview schedule for ${updated.companyUnit}`,
      },
    });
  }
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event("appraisal-updated"));
  }
}

export async function updateEntryAsync(id: string, patch: Partial<ScheduleEntry>): Promise<ScheduleEntry | undefined> {
  _entries = getEntries().map((e) => (e.id === id ? { ...e, ...patch } : e));
  safeSetLocalJson(SCHEDULES_STORAGE_KEY, _entries);
  _listeners.forEach((fn) => fn());
  const updated = _entries.find((e) => e.id === id);
  if (updated) {
    await Promise.all([
      syncToSupabase({
        kind: "interview-schedule",
        schedule: updated,
        audit: {
          action: patch.status === "Cancelled" ? "Reject" : "Update",
          module: "Management Interview",
          subModule: "Schedule",
          description:
            patch.status === "Cancelled"
              ? `Cancelled Management Interview schedule for ${updated.companyUnit} (${updated.scheduledDate} ${updated.scheduledTime})`
              : `Updated Management Interview schedule for ${updated.companyUnit}`,
        },
      }),
      syncToSupabase({
        kind: "kv-state",
        stateKey: SCHEDULES_STORAGE_KEY,
        stateValue: _entries,
      }),
    ]);
  }
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event("appraisal-updated"));
  }
  _listeners.forEach((fn) => fn());
  return updated;
}

export function cancelEntry(id: string): void {
  updateEntry(id, { status: "Cancelled" });
}

export async function cancelEntryAsync(id: string): Promise<void> {
  await updateEntryAsync(id, { status: "Cancelled" });
}

export function deleteEntry(id: string): boolean {
  const target = getEntries().find((e) => e.id === id);
  if (!target || target.status !== "Cancelled") return false;
  _entries = getEntries().filter((e) => e.id !== id);
  const prevDel = loadPersistedState<string[]>(SCHEDULES_DELETED_IDS_KEY, []);
  const nextDel = Array.from(new Set([id, ...(Array.isArray(prevDel) ? prevDel : [])])).slice(0, 500);
  safeSetLocalJson(SCHEDULES_DELETED_IDS_KEY, nextDel);
  _listeners.forEach((fn) => fn());
  savePersistedState(SCHEDULES_STORAGE_KEY, _entries, {
    kind: "interview-schedule-delete",
    scheduleId: id,
    audit: {
      action: "Delete",
      module: "Management Interview",
      subModule: "Schedule",
      description: `Deleted Cancelled Management Interview schedule for ${target.companyUnit} (${target.scheduledDate} ${target.scheduledTime})`,
    },
  });
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event("appraisal-updated"));
  }
  return true;
}

export async function deleteEntryAsync(id: string): Promise<boolean> {
  const target = getEntries().find((e) => e.id === id);
  if (!target || target.status !== "Cancelled") return false;
  _entries = getEntries().filter((e) => e.id !== id);
  const prevDel = loadPersistedState<string[]>(SCHEDULES_DELETED_IDS_KEY, []);
  const nextDel = Array.from(new Set([id, ...(Array.isArray(prevDel) ? prevDel : [])])).slice(0, 500);
  safeSetLocalJson(SCHEDULES_STORAGE_KEY, _entries);
  safeSetLocalJson(SCHEDULES_DELETED_IDS_KEY, nextDel);
  _listeners.forEach((fn) => fn());
  await Promise.all([
    syncToSupabase({
      kind: "interview-schedule-delete",
      scheduleId: id,
      audit: {
        action: "Delete",
        module: "Management Interview",
        subModule: "Schedule",
        description: `Deleted Cancelled Management Interview schedule for ${target.companyUnit} (${target.scheduledDate} ${target.scheduledTime})`,
      },
    }),
    syncToSupabase({
      kind: "kv-state",
      stateKey: SCHEDULES_STORAGE_KEY,
      stateValue: _entries,
    }),
    syncToSupabase({
      kind: "kv-state",
      stateKey: SCHEDULES_DELETED_IDS_KEY,
      stateValue: nextDel,
    }),
  ]);
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event("appraisal-updated"));
  }
  _listeners.forEach((fn) => fn());
  return true;
}

export function subscribe(fn: () => void): () => void {
  _listeners.push(fn);
  return () => {
    const i = _listeners.indexOf(fn);
    if (i >= 0) _listeners.splice(i, 1);
  };
}

// Legacy API — keep so old imports still compile
export function getSchedule(): InterviewSchedule | null { return null; }
export function saveSchedule(_s: InterviewSchedule): void {}
export function clearSchedule(): void {}
