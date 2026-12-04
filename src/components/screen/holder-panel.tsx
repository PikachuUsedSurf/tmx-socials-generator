"use client";

import { ArrowLeft, ArrowRight, ChevronDown, ChevronUp, Trash2 } from "lucide-react";
import { itemLabel, type Item, type Slide, type SlideTransition } from "@/lib/screen/show";
import { AddMenu, ITEM_ICONS, type AddedItem } from "./add-menu";
import { ColorField, NumberField, SelectField, TextField } from "./fields";

const TRANSITION_LABELS: Record<SlideTransition, string> = {
  fade: "Fade",
  cut: "Straight cut",
  "push-left": "Push left",
  "push-right": "Push right",
  "push-up": "Push up",
  "push-down": "Push down",
  zoom: "Zoom in",
  wipe: "Wipe across",
  circle: "Opening circle",
};

/** What is on the selected slide (or always on), and how long the slide lasts */
export function HolderPanel({
  slide,
  number,
  count,
  items,
  selectedId,
  onSlide,
  onMoveSlide,
  onDeleteSlide,
  onSelect,
  onMoveItem,
  onDeleteItem,
  onAdd,
  onFiles,
}: {
  /** null for the always-on items */
  slide: Slide | null;
  number: number;
  count: number;
  items: Item[];
  selectedId: string | null;
  onSlide: (fields: Partial<Slide>) => void;
  onMoveSlide: (by: number) => void;
  onDeleteSlide: () => void;
  onSelect: (itemId: string) => void;
  onMoveItem: (itemId: string, by: number) => void;
  onDeleteItem: (itemId: string) => void;
  onAdd: (type: AddedItem) => void;
  onFiles: (files: File[]) => void;
}) {
  // the list reads like the screen: what is in front comes first
  const frontFirst = [...items].reverse();
  return (
    <section className="tc-card" data-guide="screen-slide" aria-labelledby="screen-holder">
      <div className="tc-card-head">
        <h2 id="screen-holder">{slide ? `Slide ${number}` : "Always on"}</h2>
        {slide && (
          <div style={{ display: "flex", marginRight: -12 }}>
            <button type="button" className="tc-btn" data-variant="icon" aria-label="Play this slide earlier" title="Play earlier" disabled={number === 1} onClick={() => onMoveSlide(-1)}>
              <ArrowLeft aria-hidden="true" />
            </button>
            <button type="button" className="tc-btn" data-variant="icon" aria-label="Play this slide later" title="Play later" disabled={number === count} onClick={() => onMoveSlide(1)}>
              <ArrowRight aria-hidden="true" />
            </button>
            <button type="button" className="tc-btn" data-variant="icon" aria-label="Delete this slide" title="Delete slide" onClick={onDeleteSlide}>
              <Trash2 aria-hidden="true" />
            </button>
          </div>
        )}
      </div>

      {slide && (
        <div className="tc-screen-pair">
          <TextField label="Name" value={slide.name} onChange={(name) => onSlide({ name })} />
          <NumberField label="Seconds on screen" min={1} max={86_400} value={slide.seconds} onChange={(seconds) => onSlide({ seconds })} />
          <SelectField label="Transition" value={slide.transition} options={TRANSITION_LABELS} onChange={(transition) => onSlide({ transition })} />
          {slide.transition !== "cut" && (
            <NumberField label="Takes (seconds)" min={0.1} max={10} step={0.1} value={slide.transitionSeconds} onChange={(transitionSeconds) => onSlide({ transitionSeconds })} />
          )}
          <ColorField label="Background" value={slide.background} onChange={(background) => onSlide({ background })} />
        </div>
      )}

      <div className={slide ? "tc-screen-group" : undefined}>
        {slide && <h3>On this slide</h3>}
        {items.length === 0 ? (
          <div className="tc-empty">{slide ? "This slide is empty." : "Nothing is always on yet."}</div>
        ) : (
          <ul className="tc-screen-items">
            {frontFirst.map((item, i) => {
              const Icon = ITEM_ICONS[item.type];
              const label = itemLabel(item);
              return (
                <li key={item.id} data-selected={item.id === selectedId}>
                  <button type="button" className="tc-screen-item" aria-pressed={item.id === selectedId} onClick={() => onSelect(item.id)}>
                    <Icon aria-hidden="true" />
                    <span>{label}</span>
                  </button>
                  {items.length > 1 && (
                    <>
                      <button type="button" className="tc-btn" data-variant="icon" aria-label={`Bring ${label} forward`} title="Bring forward" disabled={i === 0} onClick={() => onMoveItem(item.id, 1)}>
                        <ChevronUp aria-hidden="true" />
                      </button>
                      <button type="button" className="tc-btn" data-variant="icon" aria-label={`Send ${label} back`} title="Send back" disabled={i === items.length - 1} onClick={() => onMoveItem(item.id, -1)}>
                        <ChevronDown aria-hidden="true" />
                      </button>
                    </>
                  )}
                  <button type="button" className="tc-btn" data-variant="icon" aria-label={`Delete ${label}`} title="Delete" onClick={() => onDeleteItem(item.id)}>
                    <Trash2 aria-hidden="true" />
                  </button>
                </li>
              );
            })}
          </ul>
        )}
        <div style={{ marginTop: 8 }}>
          <AddMenu label={slide ? "Add to this slide" : "Add always-on content"} onAdd={onAdd} onFiles={onFiles} />
        </div>
      </div>
    </section>
  );
}
