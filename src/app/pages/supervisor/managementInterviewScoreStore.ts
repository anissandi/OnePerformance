// Shared store: scores submitted by BOD assessment → visible in HR & BOD monitoring

import { loadPersistedState, mergeKvMapRecord, safeGetLocalRaw, savePersistedState } from "../../services/supabaseClient";
import { finalScorePercent, getMIResult, penilaiAvg, setMIPenilaiResult } from "./managementInterviewResultStore";
import { formatScheduleCreatedAtDisplay, getEntries, type ScheduleEntry } from "./interviewScheduleStore";
import { loadManagedUsers, type ManagedUser } from "../../store/authStore";
import { resolveApproverIdentities } from "../../store/delegationStore";

export const NAME_TO_EMP_ID: Record<string, string> = {
  "Siti Rahayu":  "E002",
  "Kartini Dewi": "E011",
  "Rini Susanti": "E013",
  "Dian Permana": "E014",
};

const MI_SCORES_KEY = "pa_mi_penilai1_scores_v1";
const MI_SUP_ASSESSMENTS_KEY = "pa_mi_supervisor_assessments_v1";
export const MI_MULTI_ASSESSMENTS_KEY = "pa_mi_assessments_by_interviewer_v1";

export interface MIIndividualParticipantScore {
  name: string;
  employeeId?: string;
  aspectScores: (number | null)[];
  comment: string;
}

export interface MIInterviewerSubmission {
  order: number; // 1 = A1, 2 = A2, ...
  orderTag: string; // "A1", "A2", ...
  interviewerName: string;
  interviewerId?: string;
  submittedAt: string;
  scores: MIIndividualParticipantScore[];
}
// penilai1Score per employeeId (average of aspect scores, scale 1–5)
const _scores: Record<string, number> = loadPersistedState(MI_SCORES_KEY, {});
const _listeners: (() => void)[] = [];
let _cachedMiScoresRaw: string | null | undefined = undefined;
let _cachedMiScoresByNorm = new Map<string, number>();
let _cachedSupAssessRaw: string | null | undefined = undefined;
let _cachedSupAssessByNormId = new Map<string, number>();
let _cachedSupAssessByNameLc = new Map<string, number>();

function normEmpKey(id: string): string {
  const clean = String(id ?? "").trim().replace(/^emp-mi-/i, "");
  const num = clean.match(/^(?:EMP-?|E)(\d+)$/i)?.[1];
  return num ? `EMP-${num.padStart(3, "0")}` : clean.toUpperCase();
}

if (typeof window !== "undefined") {
  const notifyAll = () => _listeners.forEach((fn) => fn());
  window.addEventListener("pa-db-hydrated", notifyAll);
  window.addEventListener("storage", notifyAll);
}

function lookupSupAssessmentAvg(employeeId: string, employeeName?: string): number | null {
  const raw = safeGetLocalRaw(MI_SUP_ASSESSMENTS_KEY);
  if (_cachedSupAssessRaw !== raw) {
    const byId = new Map<string, number>();
    const byName = new Map<string, number>();
    const allBySched = loadPersistedState<
      Record<string, Array<{ name?: string; employeeId?: string; aspectScores?: Array<number | null> }>>
    >(MI_SUP_ASSESSMENTS_KEY, {});
    if (allBySched && typeof allBySched === "object") {
      for (const list of Object.values(allBySched)) {
        if (!Array.isArray(list)) continue;
        for (const item of list) {
          const valid = (item.aspectScores ?? []).filter((v): v is number => typeof v === "number" && v > 0);
          if (valid.length === 0) continue;
          const avg = valid.reduce((a, b) => a + b, 0) / valid.length;
          if (item.employeeId) byId.set(normEmpKey(item.employeeId), avg);
          if (item.name) byName.set(item.name.trim().toLowerCase(), avg);
        }
      }
    }
    _cachedSupAssessRaw = raw;
    _cachedSupAssessByNormId = byId;
    _cachedSupAssessByNameLc = byName;
  }
  if (_cachedSupAssessByNormId.size === 0 && _cachedSupAssessByNameLc.size === 0) return null;
  const targetIdNorm = normEmpKey(employeeId);
  const idHit = _cachedSupAssessByNormId.get(targetIdNorm);
  if (idHit !== undefined) return idHit;
  const targetNameLc = String(employeeName ?? "").trim().toLowerCase();
  if (targetNameLc) {
    const nameHit = _cachedSupAssessByNameLc.get(targetNameLc);
    if (nameHit !== undefined) return nameHit;
  }
  return null;
}

export function getPenilai1Score(employeeId: string, employeeName?: string): number | null {
  const raw = safeGetLocalRaw(MI_SCORES_KEY);
  if (_cachedMiScoresRaw !== raw) {
    const persisted = loadPersistedState<Record<string, number>>(MI_SCORES_KEY, {});
    Object.assign(_scores, persisted);
    const normMap = new Map<string, number>();
    for (const [k, v] of Object.entries(_scores)) {
      if (typeof v === "number") {
        normMap.set(k.trim().toUpperCase(), v);
        normMap.set(normEmpKey(k), v);
      }
    }
    _cachedMiScoresByNorm = normMap;
    _cachedMiScoresRaw = raw;
  }
  if (typeof _scores[employeeId] === "number") return _scores[employeeId];
  const targetNorm = normEmpKey(employeeId);
  const byNorm = _cachedMiScoresByNorm.get(employeeId.trim().toUpperCase()) ?? _cachedMiScoresByNorm.get(targetNorm);
  if (byNorm !== undefined) return byNorm;
  const supAvg = lookupSupAssessmentAvg(employeeId, employeeName);
  if (supAvg !== null) return supAvg;
  const resPct = finalScorePercent(getMIResult(employeeId));
  if (resPct !== null && resPct > 0) return (resPct / 100) * 5;
  return null;
}

// Returns score converted to 0–100 percentage (raw is 1–5 scale)
export function getPenilai1ScoreAsPercent(employeeId: string, employeeName?: string): number | null {
  const raw = getPenilai1Score(employeeId, employeeName);
  if (raw === null || raw === undefined) return null;
  return parseFloat(((raw / 5) * 100).toFixed(2));
}

export function setPenilai1Score(employeeId: string, score: number): void {
  const persisted = loadPersistedState<Record<string, number>>(MI_SCORES_KEY, {});
  Object.assign(_scores, persisted);
  _scores[employeeId] = score;
  const norm = normEmpKey(employeeId);
  if (norm && norm !== employeeId) {
    _scores[norm] = score;
  }
  savePersistedState(MI_SCORES_KEY, _scores, {
    kind: "interview-assessment",
    employeeId,
    period: "2026",
    penilai1Score: score,
  });
  void mergeKvMapRecord(MI_SCORES_KEY, employeeId, score);
  if (norm && norm !== employeeId) {
    void mergeKvMapRecord(MI_SCORES_KEY, norm, score);
  }
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event("appraisal-updated"));
  }
  _listeners.forEach(fn => fn());
}

export function subscribeScores(fn: () => void): () => void {
  _listeners.push(fn);
  return () => {
    const i = _listeners.indexOf(fn);
    if (i >= 0) _listeners.splice(i, 1);
  };
}

function sameEmpLoose(a?: string | null, b?: string | null): boolean {
  const ca = String(a ?? "").trim();
  const cb = String(b ?? "").trim();
  if (!ca || !cb) return false;
  return normEmpKey(ca) === normEmpKey(cb);
}

export function loadAllMultiInterviewerSubmissionsMap(): Record<string, MIInterviewerSubmission[]> {
  const raw = loadPersistedState<Record<string, MIInterviewerSubmission[]>>(MI_MULTI_ASSESSMENTS_KEY, {});
  return raw && typeof raw === "object" && !Array.isArray(raw) ? raw : {};
}

export function getScheduleInterviewerSubmissions(
  entry: Pick<ScheduleEntry, "id" | "interviewers" | "interviewerIds" | "createdAt">,
): MIInterviewerSubmission[] {
  const multiMap = loadAllMultiInterviewerSubmissionsMap();
  const list = Array.isArray(multiMap[entry.id]) ? multiMap[entry.id] : [];
  if (list.length > 0) {
    return [...list].sort((a, b) => a.order - b.order);
  }
  // Backward-compatible: baca penilaian lama di pa_mi_supervisor_assessments_v1 sebagai A1 bila ada
  const legacyMap = loadPersistedState<Record<string, MIIndividualParticipantScore[]>>(MI_SUP_ASSESSMENTS_KEY, {});
  const legacy = legacyMap?.[entry.id];
  if (Array.isArray(legacy) && legacy.length > 0) {
    return [
      {
        order: 1,
        orderTag: "A1",
        interviewerName: entry.interviewers?.[0] || "Interviewer 1",
        interviewerId: entry.interviewerIds?.[0],
        submittedAt: formatScheduleCreatedAtDisplay(entry.createdAt),
        scores: legacy,
      },
    ];
  }
  return [];
}

export function computeAggregatedScheduleScores(
  entry: Pick<ScheduleEntry, "addedUsers" | "otherUsers" | "addedUserIds">,
  submissions: MIInterviewerSubmission[],
): MIIndividualParticipantScore[] {
  const participants =
    Array.isArray(entry.addedUsers) && entry.addedUsers.length > 0
      ? entry.addedUsers
      : (entry.otherUsers ?? []);
  if (submissions.length === 0) return [];
  return participants.map((pName, pIdx) => {
    const pNameLow = pName.trim().toLowerCase();
    const hintId = entry.addedUserIds?.[pIdx];
    const matchedFromSubs = submissions
      .map((sub) =>
        sub.scores.find(
          (sc) =>
            sc.name.trim().toLowerCase() === pNameLow ||
            (hintId && sc.employeeId && sameEmpLoose(sc.employeeId, hintId)),
        ),
      )
      .filter((x): x is MIIndividualParticipantScore => Boolean(x));

    const avgAspects: (number | null)[] = [0, 1, 2].map((aIdx) => {
      const vals = matchedFromSubs
        .map((m) => m.aspectScores?.[aIdx])
        .filter((v): v is number => typeof v === "number" && v > 0);
      if (vals.length === 0) return null;
      return parseFloat((vals.reduce((s, v) => s + v, 0) / vals.length).toFixed(2));
    });
    const combinedComments = submissions
      .map((sub) => {
        const sc = sub.scores.find((x) => x.name.trim().toLowerCase() === pNameLow);
        return sc?.comment?.trim() ? `[${sub.orderTag} - ${sub.interviewerName}]: ${sc.comment.trim()}` : "";
      })
      .filter(Boolean)
      .join("\n");

    return {
      name: pName,
      employeeId: matchedFromSubs.find((m) => m.employeeId)?.employeeId ?? hintId,
      aspectScores: avgAspects,
      comment: combinedComments,
    };
  });
}

export function resolveViewerInterviewerTurn(
  viewer: ManagedUser | null | undefined,
  entry: ScheduleEntry,
  submissions: MIInterviewerSubmission[] = getScheduleInterviewerSubmissions(entry),
  allUsers: ManagedUser[] = loadManagedUsers(),
): {
  totalInterviewers: number;
  completedCount: number;
  isFullyAssessed: boolean;
  nextRequiredOrder: number | null;
  matchedOrders: number[];
  activeOrder: number | null;
  canAssessNow: boolean;
  waitingForText: string | null;
  mySubmittedRecord?: MIInterviewerSubmission;
} {
  const totalInterviewers = Math.max(1, entry.interviewers?.length ?? 0);
  const completedByOrder = new Map<number, MIInterviewerSubmission>();
  for (const s of submissions) {
    if (s.order >= 1 && s.order <= totalInterviewers) {
      completedByOrder.set(s.order, s);
    }
  }
  const completedCount = completedByOrder.size;
  let nextRequiredOrder: number | null = null;
  for (let k = 1; k <= totalInterviewers; k++) {
    if (!completedByOrder.has(k)) {
      nextRequiredOrder = k;
      break;
    }
  }
  const isFullyAssessed = nextRequiredOrder === null && totalInterviewers > 0 && completedCount >= totalInterviewers;
  if (!viewer) {
    return {
      totalInterviewers,
      completedCount,
      isFullyAssessed,
      nextRequiredOrder,
      matchedOrders: [],
      activeOrder: null,
      canAssessNow: false,
      waitingForText: null,
    };
  }

  const identities = resolveApproverIdentities(viewer, "KPI", "measurement", allUsers);
  const cands = identities.length > 0 ? identities : [viewer];
  const matchedOrders: number[] = [];
  (entry.interviewers ?? []).forEach((ivName, idx) => {
    const ivClean = String(ivName ?? "").trim().toLowerCase();
    const ivId = entry.interviewerIds?.[idx];
    const matched = cands.some((u) => {
      if (ivId && (sameEmpLoose(ivId, u.employeeId) || sameEmpLoose(ivId, u.regNo))) return true;
      const uName = (u.name ?? "").trim().toLowerCase();
      const uEmp = (u.employeeId ?? "").trim().toLowerCase();
      if (uName && ivClean && (ivClean === uName || ivClean.includes(uName) || uName.includes(ivClean))) return true;
      if (uEmp && ivClean === uEmp) return true;
      return false;
    });
    if (matched) matchedOrders.push(idx + 1);
  });

  const canAssessNow = Boolean(nextRequiredOrder !== null && matchedOrders.includes(nextRequiredOrder));
  const activeOrder = canAssessNow
    ? nextRequiredOrder
    : matchedOrders.find((o) => !completedByOrder.has(o)) ?? matchedOrders[matchedOrders.length - 1] ?? null;
  const mySubmittedRecord =
    matchedOrders.map((o) => completedByOrder.get(o)).find((x): x is MIInterviewerSubmission => Boolean(x));

  let waitingForText: string | null = null;
  if (!canAssessNow && !isFullyAssessed && nextRequiredOrder !== null && matchedOrders.some((o) => o > nextRequiredOrder!)) {
    const prevName = entry.interviewers?.[nextRequiredOrder - 1] ?? `Interviewer ${nextRequiredOrder}`;
    waitingForText = prevName;
  }

  return {
    totalInterviewers,
    completedCount,
    isFullyAssessed,
    nextRequiredOrder,
    matchedOrders,
    activeOrder,
    canAssessNow,
    waitingForText,
    mySubmittedRecord,
  };
}

export function saveInterviewerScheduleSubmission(
  entry: ScheduleEntry,
  params: {
    order: number;
    interviewerName: string;
    interviewerId?: string;
    scores: MIIndividualParticipantScore[];
  },
): {
  submissions: MIInterviewerSubmission[];
  aggregated: MIIndividualParticipantScore[];
  isFullyAssessed: boolean;
  nextOrder: number | null;
} {
  const existing = getScheduleInterviewerSubmissions(entry).filter((s) => s.order !== params.order);
  const newRec: MIInterviewerSubmission = {
    order: params.order,
    orderTag: `A${params.order}`,
    interviewerName: params.interviewerName,
    interviewerId: params.interviewerId,
    submittedAt: formatScheduleCreatedAtDisplay(new Date().toISOString()),
    scores: params.scores,
  };
  const submissions = [...existing, newRec].sort((a, b) => a.order - b.order);
  const allMulti = { ...loadAllMultiInterviewerSubmissionsMap(), [entry.id]: submissions };
  savePersistedState(MI_MULTI_ASSESSMENTS_KEY, allMulti, {
    kind: "kv-state",
    stateKey: MI_MULTI_ASSESSMENTS_KEY,
    stateValue: allMulti,
    audit: {
      action: "Approve",
      module: "Management Interview",
      subModule: `Assessment (${newRec.orderTag})`,
      description: `${params.interviewerName} (${newRec.orderTag}) submitted Management Interview assessment for schedule ${entry.id}`,
    },
  });
  void mergeKvMapRecord(MI_MULTI_ASSESSMENTS_KEY, entry.id, submissions, params.interviewerId);

  // Hitung rata-rata seluruh interviewer yang telah submit dan sinkronkan ke store skor utama
  const aggregated = computeAggregatedScheduleScores(entry, submissions);
  const legacySupMap = {
    ...loadPersistedState<Record<string, MIIndividualParticipantScore[]>>(MI_SUP_ASSESSMENTS_KEY, {}),
    [entry.id]: aggregated,
  };
  savePersistedState(MI_SUP_ASSESSMENTS_KEY, legacySupMap);
  void mergeKvMapRecord(MI_SUP_ASSESSMENTS_KEY, entry.id, aggregated, params.interviewerId);
  _cachedSupAssessRaw = undefined;

  const slotBounded = Math.min(4, Math.max(1, params.order)) as 1 | 2 | 3 | 4;
  aggregated.forEach((aggPs) => {
    const empId = aggPs.employeeId ?? NAME_TO_EMP_ID[aggPs.name];
    if (!empId) return;
    const validAvg = aggPs.aspectScores.filter((v): v is number => typeof v === "number" && v > 0);
    if (validAvg.length > 0) {
      const overallAvg1to5 = validAvg.reduce((a, b) => a + b, 0) / validAvg.length;
      setPenilai1Score(empId, overallAvg1to5);
    }
    const ownScoreItem = params.scores.find((s) => s.name.trim().toLowerCase() === aggPs.name.trim().toLowerCase());
    if (ownScoreItem) {
      const critMap: Record<number, number> = {};
      ownScoreItem.aspectScores.forEach((sc, i) => {
        if (sc !== null) critMap[i + 1] = sc;
      });
      setMIPenilaiResult(empId, slotBounded, critMap, "", ownScoreItem.comment);
    }
  });

  const totalInterviewers = Math.max(1, entry.interviewers?.length ?? 1);
  const completedOrders = new Set(submissions.map((s) => s.order));
  let nextOrder: number | null = null;
  for (let k = 1; k <= totalInterviewers; k++) {
    if (!completedOrders.has(k)) {
      nextOrder = k;
      break;
    }
  }
  const isFullyAssessed = nextOrder === null;
  _listeners.forEach((fn) => fn());
  return { submissions, aggregated, isFullyAssessed, nextOrder };
}

/** Bernilai true apabila karyawan memiliki jadwal Management Interview yang sudah dinilai sebagian (mis. A1 selesai namun masih menunggu A2 dst.). */
export function isEmployeeManagementInterviewInProgress(employeeId: string, employeeName?: string): boolean {
  const targetNameLc = String(employeeName ?? "").trim().toLowerCase();
  for (const entry of getEntries()) {
    if (entry.status === "Cancelled") continue;
    const inAddedById = (entry.addedUserIds ?? []).some((id) => sameEmpLoose(id, employeeId));
    const inAddedByName =
      Boolean(targetNameLc) &&
      [...(entry.addedUsers ?? []), ...(entry.otherUsers ?? [])].some(
        (n) => String(n ?? "").trim().toLowerCase() === targetNameLc,
      );
    if (!inAddedById && !inAddedByName) continue;
    const totalIv = Math.max(1, entry.interviewers?.length ?? 1);
    const subs = getScheduleInterviewerSubmissions(entry);
    const doneCount = new Set(subs.filter((s) => s.order >= 1 && s.order <= totalIv).map((s) => s.order)).size;
    if (doneCount > 0 && doneCount < totalIv) {
      return true;
    }
  }
  return false;
}

export interface EmployeeMIMonitoringResolved {
  scheduledDate: string | null;
  interviewerNames: string[];
  interviewerCount: number;
  status: "Selesai" | "Dijadwalkan" | "Cancel" | "Belum Dijadwalkan";
  penilai1Score: number | null;
  penilai2Score: number | null;
  penilai2Skipped: boolean;
  finalScorePct: number | null;
}

function avgAspectScore1to5(scores?: (number | null)[]): number | null {
  if (!Array.isArray(scores)) return null;
  const valid = scores.filter((v): v is number => typeof v === "number" && v > 0);
  if (valid.length === 0) return null;
  return valid.reduce((a, b) => a + b, 0) / valid.length;
}

/**
 * Menyelesaikan status & skor per penilai untuk tabel `/monitoring/management-interview`:
 * - Menyesuaikan jumlah Interviewer pada jadwal peserta.
 * - Jika hanya 1 Interviewer, `penilai2Skipped = true` dan `Score Penilai 2` tidak diikutkan pada `Score (%)` maupun `Nilai Akhir (× Bobot)`.
 */
export function resolveEmployeeManagementInterviewMonitoring(
  employeeId: string,
  employeeName?: string,
  schedules: ScheduleEntry[] = getEntries(),
  allUsers: ManagedUser[] = loadManagedUsers(),
): EmployeeMIMonitoringResolved {
  const cleanNameLc = String(employeeName ?? "").trim().toLowerCase();
  const matchesParticipant = (s: ScheduleEntry) =>
    (s.addedUserIds ?? []).some((id) => sameEmpLoose(id, employeeId)) ||
    (Boolean(cleanNameLc) &&
      (s.addedUsers ?? []).some((nm) => String(nm ?? "").trim().toLowerCase() === cleanNameLc));

  const activeSched = schedules.find((s) => s.status !== "Cancelled" && matchesParticipant(s));
  const cancelledSched = !activeSched
    ? schedules.find((s) => s.status === "Cancelled" && matchesParticipant(s))
    : undefined;
  const refSched = activeSched ?? cancelledSched;

  const cleanInterviewerNames = refSched
    ? (refSched.interviewers ?? [])
        .map((raw, idx) => {
          const cleaned = String(raw ?? "").replace(/\s*\(A\d+\)\s*$/i, "").trim();
          const hintId = refSched.interviewerIds?.[idx];
          if (hintId) {
            const byId = allUsers.find(
              (u) => sameEmpLoose(u.employeeId, hintId) || sameEmpLoose(u.regNo, hintId),
            );
            if (byId?.name) return byId.name;
          }
          return cleaned;
        })
        .filter(Boolean)
    : [];

  if (activeSched) {
    const interviewerCount = Math.max(1, cleanInterviewerNames.length);
    const subs = getScheduleInterviewerSubmissions(activeSched);
    const scoreForOrder = (orderNum: number): number | null => {
      const sub = subs.find((s) => s.order === orderNum);
      if (!sub) return null;
      const item = sub.scores.find(
        (sc) =>
          (sc.employeeId && sameEmpLoose(sc.employeeId, employeeId)) ||
          (Boolean(cleanNameLc) && sc.name.trim().toLowerCase() === cleanNameLc),
      );
      return item ? avgAspectScore1to5(item.aspectScores) : null;
    };

    let p1 = scoreForOrder(1);
    let p2 = interviewerCount >= 2 ? scoreForOrder(2) : null;

    // Backward-compatible fallback untuk hasil penilaian lama bila belum tercatat di multiMap jadwal ini
    if (subs.length === 0) {
      const miRes = getMIResult(employeeId);
      const slot1 = miRes.penilai.find((p) => p.slot === 1 && p.status === "Completed");
      const slot2 = miRes.penilai.find((p) => p.slot === 2 && p.status === "Completed");
      if (p1 === null && slot1) p1 = penilaiAvg(slot1);
      if (interviewerCount >= 2 && p2 === null && slot2) p2 = penilaiAvg(slot2);
      if (p1 === null) {
        const legacyP1 = getPenilai1Score(employeeId, employeeName);
        if (legacyP1 !== null) p1 = legacyP1;
      }
    }

    const activeInterviewerScores: number[] = [];
    for (let ord = 1; ord <= interviewerCount; ord++) {
      const sc = ord === 1 ? p1 : ord === 2 ? p2 : scoreForOrder(ord);
      if (sc !== null) activeInterviewerScores.push(sc);
    }

    const finalScorePct =
      activeInterviewerScores.length > 0
        ? Math.round(
            ((activeInterviewerScores.reduce((a, b) => a + b, 0) / activeInterviewerScores.length) / 5) *
              100 *
              100,
          ) / 100
        : null;
    const isDone =
      activeSched.status === "Done" || activeInterviewerScores.length >= interviewerCount;

    return {
      scheduledDate: activeSched.scheduledDate || null,
      interviewerNames: cleanInterviewerNames,
      interviewerCount,
      status: isDone ? "Selesai" : "Dijadwalkan",
      penilai1Score: p1,
      penilai2Score: interviewerCount >= 2 ? p2 : null,
      penilai2Skipped: interviewerCount === 1,
      finalScorePct,
    };
  }

  // Tidak memiliki jadwal aktif: cek apakah memiliki skor legacy atau jadwal Cancelled
  const legacyLive = getPenilai1Score(employeeId, employeeName);
  if (legacyLive !== null) {
    const pct = Math.round((legacyLive / 5) * 100 * 100) / 100;
    return {
      scheduledDate: cancelledSched?.scheduledDate ?? null,
      interviewerNames: cleanInterviewerNames,
      interviewerCount: 1,
      status: "Selesai",
      penilai1Score: legacyLive,
      penilai2Score: null,
      penilai2Skipped: true,
      finalScorePct: pct,
    };
  }

  if (cancelledSched) {
    return {
      scheduledDate: cancelledSched.scheduledDate || null,
      interviewerNames: cleanInterviewerNames,
      interviewerCount: cleanInterviewerNames.length,
      status: "Cancel",
      penilai1Score: null,
      penilai2Score: null,
      penilai2Skipped: false,
    finalScorePct: null,
    };
  }

  return {
    scheduledDate: null,
    interviewerNames: [],
    interviewerCount: 0,
    status: "Belum Dijadwalkan",
    penilai1Score: null,
    penilai2Score: null,
    penilai2Skipped: false,
    finalScorePct: null,
  };
}
