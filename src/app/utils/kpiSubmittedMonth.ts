import { getMonthIndexFromLabel, isMonthBlockedForKpi, type KpiPeriodBlockSpec } from "./kpiNumberAndPeriod";

export const KPI_SUBMITTED_SNAPSHOTS_KEY = "pa_kpi_tracking_submitted_snapshots_v1";
export const KPI_ACHIEVEMENT_RATIOS_KEY = "pa_kpi_achievement_ratios_v1";

export interface SubmittedKpiMonth {
  id: string;
  label: string;
}

export interface KpiSubmittedTrackingContext {
  /** Union of submitted (pending/approved/revision) and validated month labels */
  submittedMonthLabels: ReadonlySet<string>;
  /** Month labels currently in Revision (must read from submittedCellsByMonthLabel so draft edits do not alter Nilai Akhir) */
  revisionMonthLabels?: ReadonlySet<string>;
  /** Snapshot of cell key/value pairs captured at submission time per month label */
  submittedCellsByMonthLabel?: Record<string, Record<string, string>>;
  year?: number;
}

/**
 * Select a submitted month in the requested year without relying on array order.
 * submittedLabels must come from the applicable workflow/snapshot, not the draft table.
 */
export function latestSubmittedActiveMonth<T extends SubmittedKpiMonth>(
  months: readonly T[],
  submittedLabels: ReadonlySet<string>,
  year: number,
  period: KpiPeriodBlockSpec,
): T | undefined {
  let latest: T | undefined;
  let latestIndex = -1;
  for (const month of months) {
    if (!submittedLabels.has(month.label) || isMonthBlockedForKpi(period, month.label)) continue;
    const match = month.label.trim().match(/[-/\s](\d{2}|\d{4})$/);
    if (!match) continue;
    const monthYear = match[1].length === 2 ? 2000 + Number(match[1]) : Number(match[1]);
    if (monthYear !== year) continue;
    const index = getMonthIndexFromLabel(month.label);
    if (index > latestIndex) {
      latest = month;
      latestIndex = index;
    }
  }
  return latest;
}
