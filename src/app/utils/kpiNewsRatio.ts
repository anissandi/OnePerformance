/** Original positive and negative counts for a single tracking period. */
export interface NewsRatioCounts {
  positive: number;
  negative: number;
}

/** Sanitizes input for single-field integer ratio (digits, colon, spaces). */
export function sanitizeNewsRatioInput(raw: string): string {
  return String(raw ?? "").replace(/[^0-9:\s]/g, "");
}

/** Returns an Indonesian validation error message for non-empty invalid ratio inputs, or null when valid/empty. */
export function validateNewsRatioInput(raw: string | null | undefined): string | null {
  const clean = String(raw ?? "").trim();
  if (!clean) return null;
  const colons = (clean.match(/:/g) ?? []).length;
  if (colons !== 1) {
    return "Format wajib angka bulat POSITIF:NEGATIF (contoh: 6:1).";
  }
  const [leftRaw, rightRaw] = clean.split(":").map((s) => s.trim());
  if (!leftRaw || !rightRaw) {
    return "Nilai positif dan negatif di kiri/kanan titik dua (:) wajib diisi.";
  }
  if (!/^\d+$/.test(leftRaw) || !/^\d+$/.test(rightRaw)) {
    return "Gunakan bilangan bulat non-negatif tanpa pecahan atau persen (contoh: 6:1).";
  }
  const pos = Number(leftRaw);
  const neg = Number(rightRaw);
  if (!Number.isSafeInteger(pos) || !Number.isSafeInteger(neg)) {
    return "Nilai rasio melebihi batas bilangan bulat yang valid.";
  }
  if (neg <= 0) {
    return "Penyebut (berita negatif) harus lebih besar dari 0.";
  }
  return null;
}

/** Sums positive and negative counts across filled months; returns null if empty or any filled month is invalid. */
export function sumValidNewsRatios(
  monthlyActuals: readonly (string | null | undefined)[],
): NewsRatioCounts | null {
  const filled = monthlyActuals.filter((raw) => String(raw ?? "").trim() !== "");
  if (!filled.length) return null;
  let positive = 0;
  let negative = 0;
  for (const raw of filled) {
    const counts = parseNewsRatio(raw);
    if (!counts) return null;
    positive += counts.positive;
    negative += counts.negative;
    if (!Number.isSafeInteger(positive) || !Number.isSafeInteger(negative)) return null;
  }
  return { positive, negative };
}

/** Strict integer-only single-field ratio; a zero denominator is invalid. */
export function parseNewsRatio(raw: string | null | undefined): NewsRatioCounts | null {
  const match = String(raw ?? "").trim().match(/^(\d+)\s*:\s*(\d+)$/);
  if (!match) return null;
  const positive = Number(match[1]);
  const negative = Number(match[2]);
  if (!Number.isSafeInteger(positive) || !Number.isSafeInteger(negative) || negative <= 0) return null;
  return { positive, negative };
}

/** Returns 1, 0, or null; baseline is required but does not affect the comparison. */
export function calculateNewsRatioAchievement(
  baseline: string | null | undefined,
  target: string | null | undefined,
  actual: string | null | undefined,
): number | null {
  if (!parseNewsRatio(baseline)) return null;
  const targetCounts = parseNewsRatio(target);
  const actualCounts = parseNewsRatio(actual);
  if (!targetCounts || !actualCounts) return null;
  const left = BigInt(actualCounts.positive) * BigInt(targetCounts.negative);
  const right = BigInt(targetCounts.positive) * BigInt(actualCounts.negative);
  return left >= right ? 1 : 0;
}

/** Blank months are omitted, but malformed filled months invalidate the cumulative result. */
export function calculateAnnualNewsRatio(
  baseline: string | null | undefined,
  target: string | null | undefined,
  monthlyActuals: readonly (string | null | undefined)[],
): { positive: number; negative: number; achievement: number } | null {
  const filled = monthlyActuals.filter((raw) => String(raw ?? "").trim() !== "");
  if (!filled.length) return null;
  let positive = 0;
  let negative = 0;
  for (const raw of filled) {
    const counts = parseNewsRatio(raw);
    if (!counts) return null;
    positive += counts.positive;
    negative += counts.negative;
    if (!Number.isSafeInteger(positive) || !Number.isSafeInteger(negative)) return null;
  }
  const achievement = calculateNewsRatioAchievement(baseline, target, `${positive}:${negative}`);
  return achievement === null ? null : { positive, negative, achievement };
}
