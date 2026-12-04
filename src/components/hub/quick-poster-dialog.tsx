"use client";

import { useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { format } from "date-fns";
import { Check, X } from "lucide-react";
import type { CropName } from "@/lib/types";
import { CROPS, CROP_NAMES_EN } from "@/lib/constants/crops";
import { AVAILABLE_LOCATIONS } from "@/lib/constants/locations";
import { DRAFT_EVENT, writePosterDraft } from "@/lib/poster-draft";
import { toCamelCase } from "@/lib/utils/formatting";
import type { HubDraft } from "./use-draft";

export type QuickField = "crop" | "locations" | "date" | "time";

function QuickPosterForm({ draft, onDone }: { draft: HubDraft; onDone: () => void }) {
  const [crop, setCrop] = useState<CropName | "">(draft.crop);
  const [locations, setLocations] = useState(draft.locations);
  // a poster announces an auction to come, so a date that has passed starts again from today
  const [date, setDate] = useState(() => {
    const today = format(new Date(), "yyyy-MM-dd");
    return draft.date < today ? today : draft.date;
  });
  const [time, setTime] = useState(draft.time);

  const missing = !crop
    ? "Pick a crop"
    : locations.length === 0
      ? "Pick a region"
      : !date
        ? "Add the auction date"
        : !time
          ? "Add the start time"
          : "";

  const toggleLocation = (location: string) =>
    setLocations((prev) => (prev.includes(location) ? prev.filter((l) => l !== location) : [...prev, location]));

  return (
    <form
      className="tc-dialog-form"
      onSubmit={(e) => {
        e.preventDefault();
        if (missing) return;
        writePosterDraft({ locations, crop, date, time, language: draft.language });
        window.dispatchEvent(new Event(DRAFT_EVENT));
        onDone();
      }}
    >
      <div className="tc-sheet-head">
        <Dialog.Title>Quick poster</Dialog.Title>
        <Dialog.Close type="button" className="tc-btn" data-variant="icon" aria-label="Close">
          <X aria-hidden="true" />
        </Dialog.Close>
      </div>

      <div className="tc-sheet-body">
        <div className="tc-field" data-field="crop">
          <span className="tc-label" id="quick-crop">Crop</span>
          <div className="tc-chips" role="group" aria-labelledby="quick-crop">
            {CROPS.map((name) => (
              <button
                key={name}
                type="button"
                className="tc-chip"
                aria-pressed={crop === name}
                onClick={() => setCrop(name)}
              >
                {crop === name && <Check aria-hidden="true" />}
                {CROP_NAMES_EN[name]}
              </button>
            ))}
          </div>
        </div>

        <div className="tc-field" data-field="locations">
          <span className="tc-label" id="quick-locations">Locations</span>
          <div className="tc-chips" role="group" aria-labelledby="quick-locations">
            {AVAILABLE_LOCATIONS.map((location) => (
              <button
                key={location}
                type="button"
                className="tc-chip"
                aria-pressed={locations.includes(location)}
                onClick={() => toggleLocation(location)}
              >
                {locations.includes(location) && <Check aria-hidden="true" />}
                {toCamelCase(location)}
              </button>
            ))}
          </div>
        </div>

        <div className="tc-field-pair">
          <div className="tc-field" data-field="date">
            <label htmlFor="quick-date">Date</label>
            <input id="quick-date" type="date" className="tc-input" value={date} onChange={(e) => setDate(e.target.value)} />
          </div>
          <div className="tc-field" data-field="time">
            <label htmlFor="quick-time">Time</label>
            <input id="quick-time" type="time" className="tc-input" value={time} onChange={(e) => setTime(e.target.value)} />
          </div>
        </div>
      </div>

      <div className="tc-sheet-foot">
        <span role="status" style={{ paddingLeft: 8, color: "var(--muted)" }}>{missing}</span>
        <button type="submit" className="tc-btn" data-variant="primary" disabled={!!missing}>
          Update poster
        </button>
      </div>
    </form>
  );
}

/** Sets the hub poster's auction in one place; `field` is the row it was opened from, null while closed */
export function QuickPosterDialog({
  draft,
  field,
  onClose,
  returnTo,
}: {
  draft: HubDraft;
  field: QuickField | null;
  onClose: () => void;
  /** the row that opened the dialog; focus goes back to it on close */
  returnTo: React.RefObject<HTMLElement | null>;
}) {
  return (
    <Dialog.Root open={field !== null} onOpenChange={(open) => !open && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="tc-scrim" />
        <Dialog.Content
          className="tc-dialog"
          aria-describedby={undefined}
          onOpenAutoFocus={(e) => {
            // start on the field that was clicked: its current choice, or its first option
            const group = (e.currentTarget as HTMLElement).querySelector(`[data-field="${field}"]`);
            const target = group?.querySelector<HTMLElement>('[aria-pressed="true"], input') ?? group?.querySelector("button");
            if (!target) return;
            e.preventDefault();
            target.focus();
          }}
          onCloseAutoFocus={(e) => {
            e.preventDefault();
            returnTo.current?.focus();
          }}
        >
          <QuickPosterForm draft={draft} onDone={onClose} />
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
