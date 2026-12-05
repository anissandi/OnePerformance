import { savePersistedState } from "../services/supabaseClient";
import { getActiveUser, isAdminOrHrIcfRole, loadManagedUsers } from "./authStore";
import { pushEmployeeNotification } from "./notificationStore";

export const APP_FEEDBACK_KEY = "pa_app_feedback_v1";
export const APP_FEEDBACK_EVENT = "pa-app-feedback-updated";

export const FEEDBACK_CATEGORIES = ["Bugs/Error Aplikasi", "Modul Penilaian", "Lainnya"] as const;
export type FeedbackCategory = (typeof FEEDBACK_CATEGORIES)[number];
export type FeedbackStatus = "Open" | "Closed" | "Cancel";
export type FollowUpDecision = "Done" | "Pending" | "Cancel";
export type FollowUpStatus = "Done" | "On Progress" | "Pending" | "Cancel";

export interface FeedbackAttachment {
  name: string;
  type: string;
  size: number;
  dataUrl: string;
}

export interface AppFeedback {
  id: string;
  createdAt: string; // ISO
  employeeId: string;
  employeeName: string;
  regNo?: string;
  company: string;
  division: string;
  department: string;
  bagian?: string;
  position: string;
  category: FeedbackCategory;
  content: string;
  attachments: FeedbackAttachment[];
  /** Dibatalkan oleh pembuat feedback sendiri. */
  cancelledByOwner?: boolean;
  followUp?: {
    decision: FollowUpDecision;
    note: string;
    attachments: FeedbackAttachment[];
    date: string; // ISO
    by: string;
  };
}

export function loadAppFeedback(): AppFeedback[] {
  try {
    const parsed = JSON.parse(localStorage.getItem(APP_FEEDBACK_KEY) ?? "[]");
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function save(list: AppFeedback[]) {
  savePersistedState(APP_FEEDBACK_KEY, list);
  window.dispatchEvent(new Event(APP_FEEDBACK_EVENT));
}

/** Status Feedback: Done → Closed, Cancel → Cancel, selain itu (Pending / belum ditindaklanjuti) → Open. */
export function feedbackStatusOf(f: AppFeedback): FeedbackStatus {
  if (f.cancelledByOwner) return "Cancel";
  if (f.followUp?.decision === "Done") return "Closed";
  if (f.followUp?.decision === "Cancel") return "Cancel";
  return "Open";
}

/** Status Follow-Up: belum ada tindakan → On Progress. */
export function followUpStatusOf(f: AppFeedback): FollowUpStatus {
  if (f.cancelledByOwner) return "Cancel";
  if (!f.followUp) return "On Progress";
  return f.followUp.decision;
}

export function createAppFeedback(input: { category: FeedbackCategory; content: string; attachments: FeedbackAttachment[] }): AppFeedback {
  const u = getActiveUser();
  const record: AppFeedback = {
    id: `fb-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    createdAt: new Date().toISOString(),
    employeeId: u.employeeId,
    employeeName: u.name,
    regNo: u.regNo,
    company: u.company,
    division: u.division,
    department: u.department,
    bagian: u.bagian,
    position: u.position,
    category: input.category,
    content: input.content.trim(),
    attachments: input.attachments,
  };
  save([record, ...loadAppFeedback()]);
  try {
    const adminAndHrIcfIds = loadManagedUsers()
      .filter(
        (usr) =>
          usr.status === "Active" &&
          Boolean(usr.employeeId) &&
          isAdminOrHrIcfRole(usr.role),
      )
      .map((usr) => usr.employeeId);
    if (adminAndHrIcfIds.length > 0) {
      const previewText =
        record.content.length > 110 ? `${record.content.slice(0, 110)}...` : record.content;
      pushEmployeeNotification({
        employeeIds: adminAndHrIcfIds,
        title: `Feedback Baru (${record.category}) — ${record.employeeName}`,
        summary: `${record.employeeName} (${record.employeeId} · ${record.company}) mengirim feedback baru: "${previewText}". Silakan tinjau & tindak lanjuti.`,
        body: [
          `Pengirim: ${record.employeeName} (${record.employeeId})`,
          `Unit Usaha: ${record.company}${record.division ? ` · ${record.division}` : ""}`,
          `Kategori: ${record.category}`,
          `Isi Feedback: ${record.content}`,
        ],
        category: "Info",
        moduleName: "Help & Feedback",
        ctaLabel: "Tindak Lanjuti Feedback",
        ctaRoute: `/help-feedback/follow-up?feedbackId=${encodeURIComponent(record.id)}`,
        senderName: record.employeeName || "Karyawan",
        senderRole: u.role || "Employee",
      });
    }
  } catch {
    // ignore notification dispatch errors
  }
  return record;
}

export function cancelOwnFeedback(id: string): void {
  save(loadAppFeedback().map((f) => (f.id === id ? { ...f, cancelledByOwner: true } : f)));
}

export function followUpFeedback(id: string, input: { decision: FollowUpDecision; note: string; attachments: FeedbackAttachment[] }): void {
  const u = getActiveUser();
  const prevList = loadAppFeedback();
  const target = prevList.find((f) => f.id === id);
  const actorLabel = u.name ? `${u.name}${u.role ? ` (${u.role})` : ""}` : "Administrator / HR ICF";
  const cleanNote = input.note.trim();
  save(
    prevList.map((f) =>
      f.id === id
        ? {
            ...f,
            followUp: {
              decision: input.decision,
              note: cleanNote,
              attachments: input.attachments,
              date: new Date().toISOString(),
              by: actorLabel,
            },
          }
        : f,
    ),
  );
  if (target?.employeeId) {
    try {
      const statusText =
        input.decision === "Done"
          ? "Selesai Ditindaklanjuti (Closed)"
          : input.decision === "Cancel"
          ? "Dibatalkan (Cancel)"
          : "Update Follow-Up (Pending)";
      pushEmployeeNotification({
        employeeIds: [target.employeeId],
        title: `Update Feedback (${target.category}) — ${statusText}`,
        summary: `Feedback Anda telah di-follow up oleh ${actorLabel} dengan status "${statusText}". Catatan: "${cleanNote}".`,
        body: [
          `Kategori Feedback: ${target.category}`,
          `Status Follow-Up: ${statusText}`,
          `Ditindaklanjuti Oleh: ${actorLabel}`,
          `Catatan Tindak Lanjut: ${cleanNote}`,
        ],
        category: "Info",
        moduleName: "Help & Feedback",
        ctaLabel: "Lihat Feedback Saya",
        ctaRoute: `/help-feedback/form?feedbackId=${encodeURIComponent(target.id)}`,
        senderName: u.name || "HR ICF / Administrator",
        senderRole: u.role || "HR ICF",
      });
    } catch {
      // ignore notification dispatch errors
    }
  }
}

export function readFeedbackAttachment(file: File): Promise<FeedbackAttachment | null> {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = () =>
      resolve({
        name: file.name,
        type: file.type || "application/octet-stream",
        size: file.size,
        dataUrl: typeof reader.result === "string" ? reader.result : "",
      });
    reader.onerror = () => resolve(null);
    reader.readAsDataURL(file);
  });
}
