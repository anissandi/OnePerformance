export interface SubKpiTagLike {
  id?: string;
  name?: string;
  targetPerMonth?: string;
  satuan?: string;
  monthlyTargets?: Record<string, string>;
}

/**
 * Menghasilkan teks tag Sub KPI bernomor urut (tersusun ke bawah):
 * Contoh: "1. Biaya Listrik 320 Kwh/Bulan", "2. Biaya Steam 120 Pa/Bulan"
 */
export function formatSubKpiNumberedTag(
  sub: SubKpiTagLike,
  index: number,
  periodOverride?: string,
): string {
  const num = index + 1;
  const cleanName = String(sub?.name ?? "").trim() || `Sub KPI ${num}`;
  let targetVal = String(sub?.targetPerMonth ?? "").trim();
  if (!targetVal && sub?.monthlyTargets && typeof sub.monthlyTargets === "object") {
    const nonEmpty = Object.values(sub.monthlyTargets)
      .map((v) => String(v ?? "").trim())
      .filter(Boolean);
    if (nonEmpty.length > 0 && nonEmpty.every((v) => v === nonEmpty[0])) {
      targetVal = nonEmpty[0];
    }
  }
  const rawUnit = String(sub?.satuan ?? "").trim();
  const periodText = String(periodOverride ?? "").trim() || "Bulan";

  if (targetVal) {
    if (rawUnit === "%") {
      const normalizedPct = targetVal.endsWith("%") ? targetVal : `${targetVal}%`;
      return `${num}. ${cleanName} ${normalizedPct}/${periodText}`;
    }
    const unitSuffix = rawUnit ? ` ${rawUnit}` : "";
    return `${num}. ${cleanName} ${targetVal}${unitSuffix}/${periodText}`;
  }
  if (rawUnit) {
    return `${num}. ${cleanName} (${rawUnit}/${periodText})`;
  }
  return `${num}. ${cleanName}`;
}
