"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { toPng } from "html-to-image";
import { Download } from "lucide-react";
import { PosterCanvas } from "@/components/poster";
import { toast } from "@/hooks/use-toast";
import { POSTER_HEIGHT, POSTER_WIDTH } from "@/lib/types";
import { CROP_NAMES_EN, CROP_TRANSLATIONS_SW } from "@/lib/constants/crops";
import { toCamelCase } from "@/lib/utils/formatting";
import { buildPosterState, ScaledPoster } from "./poster-proof";
import { useHubDraft, type HubDraft } from "./use-draft";

type FieldKey = "crop" | "locations" | "date" | "time" | "language" | "size";

function formatDate(iso: string) {
  if (!iso) return "";
  return new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

function rows(draft: HubDraft): { key: FieldKey; label: string; value: string; missing: string }[] {
  return [
    {
      key: "crop",
      label: "Crop",
      value: draft.crop ? `${toCamelCase(CROP_TRANSLATIONS_SW[draft.crop])} (${CROP_NAMES_EN[draft.crop]})` : "",
      missing: "Pick a crop",
    },
    {
      key: "locations",
      label: "Locations",
      value: draft.locations.map(toCamelCase).join(", "),
      missing: "Pick a region",
    },
    { key: "date", label: "Date", value: formatDate(draft.date), missing: "Add the auction date" },
    { key: "time", label: "Time", value: draft.time, missing: "Add the start time" },
    { key: "language", label: "Language", value: draft.language === "sw" ? "Kiswahili" : "English", missing: "" },
    { key: "size", label: "Size", value: `${POSTER_WIDTH} × ${POSTER_HEIGHT} px`, missing: "" },
  ];
}

function status(draft: HubDraft): { tone: "positive" | "warning"; label: string } {
  if (!draft.crop) return { tone: "warning", label: "Needs crop" };
  if (draft.locations.length === 0) return { tone: "warning", label: "Needs region" };
  if (!draft.date) return { tone: "warning", label: "Needs date" };
  return { tone: "positive", label: "Ready to download" };
}

export function PosterProofCard() {
  const draft = useHubDraft();
  const [saving, setSaving] = useState(false);

  const state = useMemo(
    () => (draft ? buildPosterState(draft.locations, draft.crop, draft.date, draft.time, draft.language) : null),
    [draft],
  );

  const download = async () => {
    if (!draft || !draft.crop) return;
    setSaving(true);
    const name = draft.language === "sw" ? CROP_TRANSLATIONS_SW[draft.crop] : CROP_NAMES_EN[draft.crop];
    const filename = `poster_${name.toLowerCase().replace(" ", "_")}_${draft.language}.png`;
    try {
      // the full-size copy below is rendered off screen while saving
      await new Promise((r) => setTimeout(r, 300));
      const el = document.getElementById("hub-download-poster");
      if (!el) throw new Error("poster not rendered");
      const dataUrl = await toPng(el, {
        width: POSTER_WIDTH,
        height: POSTER_HEIGHT,
        canvasWidth: POSTER_WIDTH,
        canvasHeight: POSTER_HEIGHT,
        pixelRatio: 1,
        skipAutoScale: true,
        cacheBust: true,
      });
      const link = document.createElement("a");
      link.download = filename;
      link.href = dataUrl;
      link.click();
      toast({ title: `${filename} downloaded` });
    } catch {
      toast({ title: "Couldn't save the poster. Try again.", variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  if (!draft || !state) {
    return (
      <section className="tc-card tc-span-2" aria-busy="true" aria-label="Social media poster">
        <div className="tc-card-head">
          <h2>Social media poster</h2>
        </div>
        <div className="tc-proof">
          <div className="tc-proof-well" />
          <div className="tc-kv">
            {Array.from({ length: 6 }, (_, i) => (
              <div key={i} className="tc-kv-row">
                <span className="tc-skel" style={{ width: 64, height: 14 }} />
                <span className="tc-skel" style={{ width: 120, height: 14 }} />
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  const fieldRows = rows(draft);
  const firstMissing = fieldRows.find((r) => !r.value && r.missing);
  // the green edge marks the field to look at: the first one missing, otherwise the auction date
  const activeKey: FieldKey = firstMissing?.key ?? "date";
  const st = status(draft);
  const ready = st.tone === "positive";

  return (
    <section className="tc-card tc-span-2" aria-labelledby="hub-poster-title">
      <div className="tc-card-head">
        <h2 id="hub-poster-title">
          Social media poster <span className="tc-pill" data-tone={st.tone}>{st.label}</span>
        </h2>
        <Link href="/social-media-poster" className="tc-btn">
          Open poster
        </Link>
      </div>
      <div className="tc-proof">
        <ScaledPoster
          state={state}
          label={`Poster proof: ${fieldRows[0].value || "no crop yet"}, ${fieldRows[1].value || "no region yet"}`}
        />
        <div>
          <dl className="tc-kv">
            {fieldRows.map((row) => (
              <div key={row.key} className="tc-kv-row" data-active={row.key === activeKey}>
                <dt>{row.label}</dt>
                <dd className={row.value ? undefined : "tc-missing"}>{row.value || row.missing}</dd>
              </div>
            ))}
          </dl>
          <div className="tc-card-foot" style={{ justifyContent: "flex-end", marginTop: 0 }}>
            <button
              type="button"
              className="tc-btn"
              data-variant="ghost"
              onClick={download}
              disabled={!ready || saving}
              title={ready ? undefined : `${st.label}: open the poster to finish it`}
            >
              <Download aria-hidden="true" />
              {saving ? "Saving…" : "Download PNG"}
            </button>
          </div>
        </div>
      </div>
      {saving && (
        <div style={{ position: "absolute", left: -9999, top: 0 }} aria-hidden="true">
          <PosterCanvas {...state} id="hub-download-poster" />
        </div>
      )}
    </section>
  );
}
