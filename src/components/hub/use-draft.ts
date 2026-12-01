"use client";

import { useSyncExternalStore } from "react";
import { readPosterDraft, DRAFT_EVENT } from "@/lib/poster-draft";
import { SAMPLE_POSTER_DRAFT } from "@/lib/sample-data";
import type { CropName } from "@/lib/types";

export interface HubDraft {
  locations: string[];
  crop: CropName | "";
  date: string;
  time: string;
  language: "sw" | "en";
  /** true while the hub shows the sample auction, before any poster was started */
  isSample: boolean;
}

const KEY = "tmx.posterDraft";

// The server render and the first paint show the sample auction, so the poster proof, its rail and
// the captions are on screen at once; a saved draft replaces it as soon as the browser is read.
const SAMPLE: HubDraft = { ...SAMPLE_POSTER_DRAFT, isSample: true };

let cachedRaw: string | null | undefined;
let cachedDraft: HubDraft = SAMPLE;

function getSnapshot(): HubDraft {
  let raw: string | null = null;
  try {
    raw = window.localStorage.getItem(KEY);
  } catch {
    raw = null;
  }
  // one object per stored value, so React sees a stable snapshot between reads
  if (raw === cachedRaw) return cachedDraft;
  cachedRaw = raw;
  const saved = raw ? readPosterDraft() : null;
  cachedDraft = saved
    ? {
        locations: saved.locations ?? [],
        crop: saved.crop ?? "",
        date: saved.date ?? "",
        time: saved.time || SAMPLE_POSTER_DRAFT.time,
        language: saved.language ?? "sw",
        isSample: false,
      }
    : SAMPLE;
  return cachedDraft;
}

const getServerSnapshot = () => SAMPLE;

function subscribe(onChange: () => void) {
  const onStorage = (e: StorageEvent) => {
    if (e.key === null || e.key === KEY) onChange();
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener(DRAFT_EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(DRAFT_EVENT, onChange);
  };
}

/** The poster tool's saved auction, or the sample auction; never empty, so the first paint is the real card */
export function useHubDraft(): HubDraft {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
