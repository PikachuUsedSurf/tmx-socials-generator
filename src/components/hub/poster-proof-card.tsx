"use client";

import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { toPng } from "html-to-image";
import { ChevronRight, Download } from "lucide-react";
import { PosterCanvas } from "@/components/poster";
import { toast } from "@/hooks/use-toast";
import { POSTER_HEIGHT, POSTER_WIDTH } from "@/lib/types";
import { CROP_NAMES_EN, CROP_TRANSLATIONS_SW } from "@/lib/constants/crops";
import { toCamelCase } from "@/lib/utils/formatting";
import { buildPosterState, ScaledPoster } from "./poster-proof";
import { QuickPosterDialog, type QuickField } from "./quick-poster-dialog";
import { useHubDraft, type HubDraft } from "./use-draft";

type FieldKey = QuickField | "language" | "size";

/** Every download saves the poster in both languages, whichever one the card shows */
const DOWNLOAD_LANGUAGES = ["sw", "en"] as const;

const isQuickField = (key: FieldKey): key is QuickField => key !== "language" && key !== "size";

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
  const [editing, setEditing] = useState<QuickField | null>(null);
  const openedFrom = useRef<HTMLElement | null>(null);

  const state = useMemo(
    () => (draft ? buildPosterState(draft.locations, draft.crop, draft.date, draft.time, draft.language) : null),
    [draft],
  );

  const download = async () => {
    if (!draft || !draft.crop) return;
    setSaving(true);
    try {
      // the full-size copies below are rendered off screen while saving
      await new Promise((r) => setTimeout(r, 300));
      // capture both before saving either, so a failure never leaves half a pair
      const files: { name: string; url: string }[] = [];
      for (const lang of DOWNLOAD_LANGUAGES) {
        const el = document.getElementById(`hub-download-${lang}`);
        if (!el) throw new Error("poster not rendered");
        const url = await toPng(el, {
          width: POSTER_WIDTH,
          height: POSTER_HEIGHT,
          canvasWidth: POSTER_WIDTH,
          canvasHeight: POSTER_HEIGHT,
          pixelRatio: 1,
          skipAutoScale: true,
          cacheBust: true,
        });
        const crop = lang === "sw" ? CROP_TRANSLATIONS_SW[draft.crop] : CROP_NAMES_EN[draft.crop];
        files.push({ name: `poster_${crop.toLowerCase().replace(" ", "_")}_${lang}.png`, url });
      }
      for (const file of files) {
        const link = document.createElement("a");
        link.download = file.name;
        link.href = file.url;
        link.click();
      }
      toast({ title: "Swahili and English posters downloaded" });
    } catch {
      toast({ title: "Couldn't save the posters. Try again.", variant: "destructive" });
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
    <section className="tc-card tc-span-2" data-guide="hub-poster" aria-labelledby="hub-poster-title">
      <div className="tc-card-head">
        <h2 id="hub-poster-title">
          Quick Social media poster <span className="tc-pill" data-tone={st.tone}>{st.label}</span>
        </h2>
      </div>
      <div className="tc-proof">
        <ScaledPoster
          state={state}
          label={`Poster proof: ${fieldRows[0].value || "no crop yet"}, ${fieldRows[1].value || "no region yet"}`}
        />
        <div>
          <dl className="tc-kv">
            {fieldRows.map(({ key, label, value, missing }) => (
              <div key={key} className="tc-kv-row" data-active={key === activeKey}>
                <dt>{label}</dt>
                <dd className={value ? undefined : "tc-missing"}>
                  {isQuickField(key) ? (
                    <button
                      type="button"
                      className="tc-kv-edit"
                      aria-haspopup="dialog"
                      aria-label={`${label}: ${value || missing}`}
                      onClick={(e) => {
                        openedFrom.current = e.currentTarget;
                        setEditing(key);
                      }}
                    >
                      <span>{value || missing}</span>
                      <ChevronRight aria-hidden="true" />
                    </button>
                  ) : (
                    value
                  )}
                </dd>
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
              title={ready ? undefined : `${st.label}: add it in the list above`}
            >
              <Download aria-hidden="true" />
              {saving ? "Saving…" : "Download PNG"}
            </button>
          </div>
        </div>
      </div>
      <QuickPosterDialog draft={draft} field={editing} onClose={() => setEditing(null)} returnTo={openedFrom} />
      {saving && (
        <div style={{ position: "absolute", left: -9999, top: 0 }} aria-hidden="true">
          {DOWNLOAD_LANGUAGES.map((lang) => (
            <PosterCanvas
              key={lang}
              {...buildPosterState(draft.locations, draft.crop, draft.date, draft.time, lang)}
              id={`hub-download-${lang}`}
            />
          ))}
        </div>
      )}
    </section>
  );
}
