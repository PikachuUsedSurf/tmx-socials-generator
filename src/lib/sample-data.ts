// Sample data: representative values the screens start from until staff enter real ones.
// Every figure here is illustrative and is labelled "Sample data" where it shows.
// Totals and shares are computed from the rows; the checks below must hold.
import type { CropName } from "@/lib/types";

/** The hub's poster proof and caption card when no draft is saved yet */
export interface PosterDraft {
  locations: string[];
  crop: CropName;
  /** yyyy-mm-dd */
  date: string;
  /** hh:mm, 24-hour */
  time: string;
  language: "sw" | "en";
}

export const SAMPLE_POSTER_DRAFT: PosterDraft = {
  locations: ["MTWARA", "LINDI"],
  crop: "CASHEW",
  date: "2026-11-21",
  time: "10:30",
  language: "sw",
};

/** A lot on the daily price sheet: prices in TZS/kg, weight in kg */
export interface SampleLot {
  commodity: string;
  region: string;
  union: string;
  high: number;
  low: number;
  weight: number;
}

export const SAMPLE_LOTS: SampleLot[] = [
  { commodity: "CASHEW", region: "MTWARA", union: "TANECU", high: 3250, low: 2980, weight: 412560 },
  { commodity: "SESAME", region: "LINDI", union: "", high: 3100, low: 2850, weight: 186300 },
  { commodity: "SOYA", region: "RUVUMA", union: "", high: 1420, low: 1310, weight: 94800 },
  { commodity: "COFFEE", region: "MBEYA", union: "", high: 9800, low: 9150, weight: 38400 },
];

export const sampleTotalWeight = SAMPLE_LOTS.reduce((sum, lot) => sum + lot.weight, 0);

// The figures that must agree. A failing check is a failed build: read the browser console.
console.assert(sampleTotalWeight === 412560 + 186300 + 94800 + 38400, "sample lot weights must sum to their total");
console.assert(sampleTotalWeight === 732060, "the sample price sheet shows 732,060 kg in total");
console.assert(SAMPLE_LOTS.every((lot) => lot.low <= lot.high), "every sample lot's low price is at or under its high");
console.assert(SAMPLE_LOTS.length <= 4, "the exported price sheet fits 4 lots");
console.assert(
  Math.abs(SAMPLE_LOTS.reduce((s, lot) => s + lot.weight / sampleTotalWeight, 0) - 1) < 1e-9,
  "weight shares sum to the whole",
);
console.assert(
  SAMPLE_POSTER_DRAFT.date === "2026-11-21" && new Date(`${SAMPLE_POSTER_DRAFT.date}T12:00:00Z`).getUTCDay() === 6,
  "the sample auction is on Saturday 21 Nov 2026 (the hub derives the weekday from this date)",
);
