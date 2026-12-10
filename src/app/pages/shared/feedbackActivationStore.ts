import {
  refreshKvKeysFromBackend,
  safeGetLocalRaw,
  safeSetLocalJson,
  savePersistedState,
  SUPABASE_ANON_KEY,
  SUPABASE_REST_BASE,
} from "../../services/supabaseClient";
import { getActiveUser, getGroupNameForUnit } from "../../store/authStore";
import { getMasterCompanyGroups } from "../hr/settings/masterCompanyStore";

export interface FeedbackActivation {
  active: boolean;
  startDate: string;
  endDate: string;
}
const KEY = "feedback_activation_v1";
const GROUP_KEY = "feedback_activation_by_group_v1";
export const FEEDBACK_ACTIVATION_EVENT = "feedback-activation-changed";

export function resolveFeedbackActivationGroup(groupOrCompany?: string | null): string {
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

export function loadFeedbackActivation(year: string, groupOrCompany?: string | null): FeedbackActivation | null {
  const targetGroup = resolveFeedbackActivationGroup(groupOrCompany);
  try {
    const grpRaw = safeGetLocalRaw(GROUP_KEY);
    if (grpRaw) {
      const parsed = JSON.parse(grpRaw) as Record<string, Record<string, FeedbackActivation>> | null;
      const byGrp = parsed?.[year]?.[targetGroup];
      if (byGrp && typeof byGrp === "object") {
        return {
          active: Boolean(byGrp.active),
          startDate: String(byGrp.startDate ?? ""),
          endDate: String(byGrp.endDate ?? ""),
        };
      }
    }
  } catch {
    // ignore and check group module activation store below
  }
  try {
    const modGrpRaw = safeGetLocalRaw(`pa_module_activation_by_group_${year}`);
    if (modGrpRaw) {
      const modGrpMap = JSON.parse(modGrpRaw) as Record<string, Record<string, Partial<FeedbackActivation>>> | null;
      const idfGrp = modGrpMap?.[targetGroup]?.["inter-department-feedback"];
      if (idfGrp && typeof idfGrp === "object" && (idfGrp.startDate || idfGrp.endDate || typeof idfGrp.active === "boolean")) {
        return {
          active: Boolean(idfGrp.active),
          startDate: String(idfGrp.startDate ?? ""),
          endDate: String(idfGrp.endDate ?? ""),
        };
      }
    }
  } catch {
    // ignore
  }
  try {
    const raw = safeGetLocalRaw(KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Record<string, FeedbackActivation> | null;
      const byYear = parsed?.[year];
      if (byYear && typeof byYear === "object") {
        return {
          active: Boolean(byYear.active),
          startDate: String(byYear.startDate ?? ""),
          endDate: String(byYear.endDate ?? ""),
        };
      }
    }
  } catch {
    // ignore and check module activation store fallback below
  }
  try {
    const modRaw = safeGetLocalRaw(`pa_module_activation_${year}`);
    if (modRaw) {
      const modMap = JSON.parse(modRaw) as Record<string, Partial<FeedbackActivation>> | null;
      const idf = modMap?.["inter-department-feedback"];
      if (idf && typeof idf === "object" && (idf.startDate || idf.endDate || typeof idf.active === "boolean")) {
        return {
          active: Boolean(idf.active),
          startDate: String(idf.startDate ?? ""),
          endDate: String(idf.endDate ?? ""),
        };
      }
    }
  } catch {
    // ignore
  }
  return null;
}

export async function refreshFeedbackActivationFromBackend(
  year = "2026",
  groupOrCompany?: string | null,
): Promise<FeedbackActivation | null> {
  const targetGroup = resolveFeedbackActivationGroup(groupOrCompany);
  try {
    await refreshKvKeysFromBackend([
      GROUP_KEY,
      `pa_module_activation_by_group_${year}`,
      KEY,
      `pa_module_activation_${year}`,
    ]);
    let current = loadFeedbackActivation(year, targetGroup);
    if (!current) {
      const res = await fetch(
        `${SUPABASE_REST_BASE}/pa_module_windows?select=*&module_id=eq.inter-department-feedback&period=eq.${encodeURIComponent(year)}`,
        {
          headers: {
            apikey: SUPABASE_ANON_KEY,
            Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
          },
        },
      );
      if (res.ok) {
        const rows = (await res.json()) as Array<Record<string, unknown>>;
        const r =
          rows?.find((row) => String(row.unit_id ?? "").trim().toLowerCase() === targetGroup.toLowerCase()) ??
          rows?.find((row) => String(row.unit_id ?? "").trim().toUpperCase() === "ALL") ??
          rows?.[0];
        if (r) {
          const fromDb: FeedbackActivation = {
            active: Boolean(r.active),
            startDate: String(r.start_date ?? ""),
            endDate: String(r.end_date ?? ""),
          };
          const rowUnitId = String(r.unit_id ?? "ALL").trim();
          if (rowUnitId && rowUnitId.toUpperCase() !== "ALL") {
            let existingGrp: Record<string, Record<string, FeedbackActivation>> = {};
            try {
              existingGrp = JSON.parse(safeGetLocalRaw(GROUP_KEY) ?? "{}") ?? {};
            } catch {
              existingGrp = {};
            }
            safeSetLocalJson(GROUP_KEY, {
              ...existingGrp,
              [year]: { ...(existingGrp[year] ?? {}), [rowUnitId]: fromDb },
            });
          } else {
            let existing: Record<string, FeedbackActivation> = {};
            try {
              existing = JSON.parse(safeGetLocalRaw(KEY) ?? "{}") ?? {};
            } catch {
              existing = {};
            }
            safeSetLocalJson(KEY, { ...existing, [year]: fromDb });
          }
          current = fromDb;
        }
      }
    }
    if (typeof window !== "undefined") {
      window.dispatchEvent(new Event(FEEDBACK_ACTIVATION_EVENT));
    }
    return current;
  } catch {
    return loadFeedbackActivation(year, targetGroup);
  }
}

export function saveFeedbackActivation(year: string, value: FeedbackActivation, groupOrCompany?: string | null) {
  const targetGroup = resolveFeedbackActivationGroup(groupOrCompany);
  let grpRecords: Record<string, Record<string, FeedbackActivation>> = {};
  try {
    grpRecords = JSON.parse(safeGetLocalRaw(GROUP_KEY) ?? "{}") ?? {};
  } catch {
    grpRecords = {};
  }
  const nextGrpRecords = {
    ...grpRecords,
    [year]: {
      ...(grpRecords[year] ?? {}),
      [targetGroup]: value,
    },
  };
  safeSetLocalJson(GROUP_KEY, nextGrpRecords);
  savePersistedState(GROUP_KEY, nextGrpRecords, {
    kind: "module-window",
    window: {
      unitId: targetGroup,
      moduleId: "inter-department-feedback",
      period: year,
      active: value.active,
      startDate: value.startDate,
      endDate: value.endDate,
    },
  });
  window.dispatchEvent(new Event(FEEDBACK_ACTIVATION_EVENT));
}
export function feedbackActivationError(value: FeedbackActivation | null) {
  if (!value?.active) return "";
  if (!value.startDate || !value.endDate) return "Lengkapi Mulai Nominasi & Feedback serta Akhir Summary & Approval.";
  if (value.startDate > value.endDate) return "Akhir Summary & Approval harus pada atau setelah Mulai Nominasi & Feedback.";
  return "";
}
export function feedbackWindow(value: FeedbackActivation | null, date = new Date()) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Jakarta", year: "numeric", month: "2-digit", day: "2-digit",
  }).formatToParts(date);
  const part = (type: string) => parts.find((entry) => entry.type === type)!.value;
  const today = `${part("year")}-${part("month")}-${part("day")}`;
  const valid = !!value?.active && !feedbackActivationError(value);
  const open = valid && today >= value!.startDate && today <= value!.endDate;
  return {
    receiving: open,
    approval: open,
  };
}
