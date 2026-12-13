// Money helpers. All engine money is integer halalas.

/** SAR (as typed or listed) → halalas. */
export function sar(amount: number): number {
  return Math.round(amount * 100);
}

/** Halalas → "SAR 12.50" style string, for logs and tests only (the app formats for display). */
export function formatSar(halalas: number): string {
  return `SAR ${(halalas / 100).toFixed(2)}`;
}
