import {
  fetchInterviewSchedulesLive,
  loadPersistedState,
  savePersistedState,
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

function doesIdentityMatchInterviewerEntry(user: ManagedUser, entry: ScheduleEntry): boolean {
  if (!user || !entry) return false;
  if (Array.isArray(entry.interviewerIds) && entry.interviewerIds.some((id) => sameEmpKey(id, user.employeeId) || sameEmpKey(id, user.regNo))) {
    return true;
  }
  const uName = (user.name ?? "").trim().toLowerCase();
  const uId = (user.employeeId ?? "").trim().toLowerCase();
  const uReg = (user.regNo ?? "").trim().toLowerCase();
  return (entry.interviewers ?? []).some((raw) => {
    const item = String(raw ?? "").trim().toLowerCase();
    if (!item) return false;
    if (uName && (item === uName || item.includes(uName) || uName.includes(item))) return true;
    if (uId && (item === uId || sameEmpKey(item, uId))) return true;
    if (uReg && item === uReg) return true;
    return false;
  });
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

export function cancelEntry(id: string): void {
  updateEntry(id, { status: "Cancelled" });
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
