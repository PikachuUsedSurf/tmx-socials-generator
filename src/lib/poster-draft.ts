// The poster tool saves its auction inputs here, so the hub can show the same poster and captions.
import type { CropName } from "@/lib/types";
import { CROPS } from "@/lib/constants/crops";
import type { PosterDraft } from "@/lib/sample-data";

const KEY = "tmx.posterDraft";
export const DRAFT_EVENT = "tmx:poster-draft";

export function readPosterDraft(): Partial<PosterDraft> | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return null;
    const value = JSON.parse(raw) as Partial<PosterDraft>;
    const crop = value.crop && (CROPS as string[]).includes(value.crop) ? (value.crop as CropName) : undefined;
    return {
      locations: Array.isArray(value.locations) ? value.locations.filter((l) => typeof l === "string") : [],
      crop,
      date: typeof value.date === "string" ? value.date : "",
      time: typeof value.time === "string" ? value.time : "",
      language: value.language === "en" ? "en" : "sw",
    };
  } catch {
    return null;
  }
}

export function writePosterDraft(draft: {
  locations: string[];
  crop: CropName | "";
  date: string;
  time: string;
  language: "sw" | "en";
}) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(KEY, JSON.stringify({ ...draft, crop: draft.crop || undefined }));
  } catch {
    // storage full or blocked: the hub falls back to the sample draft
  }
}
