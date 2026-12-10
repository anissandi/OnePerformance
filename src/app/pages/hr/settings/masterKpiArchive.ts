import type { ArchivedCycleSnapshot } from "../../../store/cycleStore";
import type { MasterKpiFormatsStore } from "./masterKpiStore";

/** Uses only captured records; never substitutes the current format for missing history. */
export function resolveArchivedBusinessFormat<T>(
  archive: ArchivedCycleSnapshot | undefined,
  scopeKey: string,
): { items: T[]; available: boolean } {
  if (!archive) return { items: [], available: false };
  const business = archive.kpiBusinessSettingByScope ?? {};
  const aliases = scopeKey === "unit-PT RSUP ASD" ? [scopeKey, "unit-ASD"] : [scopeKey];
  for (const key of aliases) {
    if (Object.prototype.hasOwnProperty.call(business, key) && Array.isArray(business[key])) {
      return { items: business[key] as T[], available: true };
    }
  }
  const formats = archive.masterKpiFormats as MasterKpiFormatsStore<T> | undefined;
  if (!formats) return { items: [], available: false };
  if (scopeKey.startsWith("corporate-")) {
    const name = scopeKey.slice("corporate-".length);
    const items = formats.groupByName?.[name] ?? (name === "RSUP Group" ? formats.group : undefined);
    return Array.isArray(items) ? { items, available: true } : { items: [], available: false };
  }
  if (scopeKey.startsWith("unit-")) {
    const name = scopeKey.slice("unit-".length);
    const items = formats.unitByCompany?.[name] ?? (name === "PT RSUP (Industry)" ? formats.unit : undefined);
    return Array.isArray(items) ? { items, available: true } : { items: [], available: false };
  }
  return { items: [], available: false };
}
