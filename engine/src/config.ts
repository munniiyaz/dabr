// Calibration anchors [D20]. These guide judgment; tune them with real data.
// Money in halalas.

export const CONFIG = {
  /** Freshness tiers in hours [D28]. Fresh items get tighter limits [D37]. */
  freshness: {
    freshItems: { freshHours: 24, agingHours: 72 },
    longLifeItems: { freshHours: 72, agingHours: 168 },
  },
  /** Long-life: don't step up to a pack costing more than this × the common pack [D24]. */
  stepUpCostCap: 2,
  /** A multi-buy bundle's total may be at most this × the largest normal pack [D27 rule 2]. */
  multiBuyMaxRangeFactor: 3,
  /** Fresh items: show a bigger-size tip when the per-unit price is at least this much lower [D24]. */
  freshSizeTipMinSaving: 0.15,
  /** Two stores within this share of each other on value → the lower real total wins [D25]. */
  valueTieShare: 0.03,
  /** No tiny splits [D32]: a split where the smaller side has ≤ this many items… */
  tinySplitMaxItems: 2,
  /** …must be at least this much better (halalas) … */
  tinySplitMinGain: 1500,
  /** …or this share of the best single store. */
  tinySplitMinGainShare: 0.05,
  /** Mention a 3-store split only when it beats the best 2-option by at least this (halalas) … */
  threeStoreMinGain: 3000,
  /** …and this share. */
  threeStoreMinGainShare: 0.1,
  /** Drive-time tiers in minutes [D17]. */
  driveNearMinutes: 15,
  driveFarMinutes: 30,
} as const;
